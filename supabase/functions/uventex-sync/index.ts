import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { firstNameMatches, indexSchedule, scheduleTime } from './schedule.ts';

const schema = z.object({ competitionId: z.string().uuid() }).strict();
const API = 'https://sportshub-analytics-api.uventex.com/api/public/competitors/participant-report/competitors';
const SCHEDULE_API = 'https://sportshub-analytics-api.uventex.com/api/statistics/rings/public';
const norm = (s: string) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').trim();
const isOurs = (club?: string) => /seiken/i.test(club ?? '');
const discOf = (name: string) => norm(name).split(' ')[0]; // kata / kumite / kobudo

type Div = { code: string; title: string; day: string; tatami: number | null; order: number; time: string | null; team: boolean; participants: any[]; raw: any };

function samePerson(member: { meno: string; priezvisko: string }, p: any) {
  const last = norm(member.priezvisko);
  const pl = norm(p.lastName);
  return firstNameMatches(member.meno, p.firstName) && pl.slice(0, 4) === last.slice(0, 4);
}
function stripTitle(t: string) {
  return t.replace(/^(KOBUDO \| )/, '').replace(/^(Kata|Kumite)( Individual| Team)?( Rotation)? - /, '').replace(/\|(\d)/g, '| $1').trim();
}

Deno.serve(async (req) => {
  const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return reply({});
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return reply({ error: 'Unavailable' }, 503);
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return reply({ error: 'Unauthorized' }, 401);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: who, error: ae } = await db.auth.getUser(auth.slice(7));
  if (ae || !who.user) return reply({ error: 'Unauthorized' }, 401);
  const { data: roles } = await db.from('user_roles').select('role').eq('user_id', who.user.id).eq('role', 'admin');
  if (!roles?.length) return reply({ error: 'Forbidden' }, 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply({ error: 'Invalid input' }, 400);
  const { competitionId } = parsed.data;

  const { data: comp } = await db.from('competitions').select('id, uventex_event_id').eq('id', competitionId).single();
  if (!comp?.uventex_event_id) return reply({ error: 'Súťaž nemá prepojenie na Uventex' }, 400);
  const [res, scheduleRes] = await Promise.all([
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eventId: comp.uventex_event_id }) }),
    fetch(SCHEDULE_API, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ excludeIds: [0], eventId: comp.uventex_event_id }) }),
  ]);
  if (!res.ok || !scheduleRes.ok) {
    const failed = !res.ok ? res : scheduleRes;
    return reply({ error: 'Uventex neodpovedá', status: failed.status, details: await failed.text() }, 502);
  }
  const [rings, scheduleRings] = await Promise.all([res.json(), scheduleRes.json()]);
  const schedule = indexSchedule(scheduleRings);

  const divs: Div[] = [];
  for (const r of rings) {
    (r.divisions ?? []).forEach((d: any, i: number) => {
      const scheduled = schedule.get(d.divisionCode);
      const ringName = scheduled?.ringName ?? r.ringName ?? '';
      const m = /^(\S+)\s*#(\d+)/.exec(ringName);
      const day = m ? (/^s/i.test(norm(m[1])) ? 'Sobota' : 'Nedeľa') : ringName;
      const team = !!d.isTeamDivision;
      const participants = team
        ? (d.teams ?? []).map((t: any) => ({ name: t.name, club: t.clubName, country: t.countryCode, age: null }))
        : (d.persons ?? []).map((p: any) => ({ name: `${p.lastName} ${p.firstName}`.trim(), age: p.age, club: p.clubName, country: p.countryCode }));
      divs.push({ code: d.divisionCode, title: (d.divisionName ?? '').trim(), day, tatami: m ? Number(m[2]) : null, order: scheduled?.orderNumber ?? i + 1, time: scheduleTime(scheduled?.timeStarted), team, participants, raw: d });
    });
  }

  const { data: indiv } = await db.from('member_competition_categories').select('id, member_id, discipline, category, category_code, members(meno, priezvisko)').eq('competition_id', competitionId);
  const { data: teams } = await db.from('team_competition_results').select('id, team_name, discipline, category, category_code').eq('competition_id', competitionId);
  let updated = 0; const missing: string[] = []; const claimed = new Set<string>();

  const patch = (d: Div, withCat: boolean) => ({
    num_competitors: d.participants.length, participants: d.participants, schedule_day: d.day, tatami: d.tatami,
    start_order: d.order, start_time: d.time, category_code: d.code, ...(withCat ? { category: stripTitle(d.title) } : {}),
  });

  for (const row of (indiv ?? []) as any[]) {
    const mem = row.members; if (!mem) continue;
    const has = (d: Div) => !d.team && (d.raw.persons ?? []).some((p: any) => samePerson(mem, p));
    let d = divs.find((x) => x.code === row.category_code && has(x))
      ?? divs.find((x) => has(x) && x.title.toLowerCase().includes((row.category ?? '').toLowerCase()) && !claimed.has(x.code + row.member_id))
      ?? divs.find((x) => has(x) && discOf(x.title) === discOf(row.discipline) && (discOf(row.discipline) !== 'kobudo' || /long/i.test(row.discipline) === /long/i.test(x.title)) && !claimed.has(x.code + row.member_id));
    if (!d) { missing.push(`${mem.meno} ${mem.priezvisko} – ${row.category}`); continue; }
    claimed.add(d.code + row.member_id);
    const { error } = await db.from('member_competition_categories').update(patch(d, d.code !== row.category_code)).eq('id', row.id);
    if (!error) updated++;
  }
  for (const row of (teams ?? []) as any[]) {
    const has = (d: Div) => d.team && d.participants.some((p) => norm(p.name) === norm(row.team_name ?? ''));
    const d = divs.find((x) => x.code === row.category_code && has(x)) ?? divs.find(has);
    if (!d) { missing.push(`${row.team_name} – ${row.category}`); continue; }
    const { error } = await db.from('team_competition_results').update(patch(d, d.code !== row.category_code)).eq('id', row.id);
    if (!error) updated++;
  }

  // Our entries on Uventex that the app does not have yet
  const known = new Set<string>();
  for (const row of (indiv ?? []) as any[]) for (const d of divs) if (!d.team && row.members && (d.raw.persons ?? []).some((p: any) => samePerson(row.members, p)) && claimed.has(d.code + row.member_id)) known.add(d.code + norm(row.members.priezvisko).slice(0, 4));
  const newEntries: string[] = [];
  for (const d of divs) {
    if (d.team) { for (const t of d.raw.teams ?? []) if (isOurs(t.clubName) && !(teams ?? []).some((r: any) => norm(r.team_name) === norm(t.name))) newEntries.push(`${t.name} – ${d.code}`); }
    else for (const p of d.raw.persons ?? []) if (isOurs(p.clubName) && !known.has(d.code + norm(p.lastName).slice(0, 4))) newEntries.push(`${p.lastName} ${p.firstName} – ${d.code}`);
  }
  await db.from('competitions').update({ uventex_synced_at: new Date().toISOString() }).eq('id', competitionId);
  return reply({ success: true, updated, missing, newEntries, timesPublished: divs.some((d) => d.time) });
});
