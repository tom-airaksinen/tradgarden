/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Brevlåda för Apple Hälsa. iPhonens genväg lämnar prover här med en egen nyckel, trädgården hämtar dagssummorna.
// Flippa lämnar vilka dagar det flippats (1) och vilka ett pass blev klart (2), med en egen nyckel, och vilka språk det var.
// Bara sömn i timmar, motion i minuter och om man gjort Andas sparas, i högst 60 dagar. Tider och källor kastas direkt.
const PROJEKT = 'tradgarden-58857';
const JWK = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const TTL = 60 * 86400;
const MAN = { jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12 };
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

// Klockan som den stod på telefonen, i minuter. Tidszonen spelar ingen roll: det är dagen man upplevde som räknas.
export function tid(s) {
  let m = /(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(s);
  if (m) return Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]) / 6e4;
  m = /(\d{1,2})\.? ([a-zåäö]{3})[a-z.]*,? (\d{4})\D+?(\d{1,2})[:.](\d\d)(?::\d\d)?\s*([ap]\.?m)?/i.exec(s);
  if (!m || !MAN[m[2].toLowerCase()]) return null;
  let h = +m[4]; if (m[6]) h = h % 12 + (/p/i.test(m[6]) ? 12 : 0);
  return Date.UTC(m[3], MAN[m[2].toLowerCase()] - 1, m[1], h, m[5]) / 6e4;
}
const dag = min => new Date(min * 6e4).toISOString().slice(0, 10);
const rader = s => typeof s === 'string' ? s.split('\n').map(r => r.trim()).filter(Boolean) : [];
const VAKEN = /awake|in ?bed|vaken|i sängen|^0$|^2$/i;

// Räknar om proverna till summor för i dag och i går. Äldre dagar kan vara ofullständiga och hoppas över.
// Med manad (från historikgenvägen) räknas alla dagar i den månaden. Äldre historikgenvägar skickar fran, första dagen, högst 400 dagar bakåt.
export function rakna(b) {
  const nu = tid(b.nu || ''); if (nu == null) throw Error('Datumet gick inte att läsa: ' + String(b.nu).slice(0, 40));
  const hist = b.manad !== undefined || b.fran !== undefined; let dagar;
  if (b.manad !== undefined) {
    const m = tid(b.manad || ''); if (m == null) throw Error('Månaden gick inte att läsa: ' + String(b.manad).slice(0, 40));
    const M = dag(m).slice(0, 7), sist = dag(nu); dagar = Array.from({ length: 31 }, (_, i) => dag(Date.parse(M + '-01') / 6e4 + i * 1440)).filter(d => d.startsWith(M) && d <= sist);
    if (!dagar.length) throw Error('Den månaden har inte börjat än.');
  }
  const bak = b.fran === undefined ? 1 : /^\d{4}-\d\d-\d\d$/.test(b.fran) ? Math.min(400, Math.floor((nu - Date.parse(b.fran) / 6e4) / 1440)) : -1;
  if (bak < 0) throw Error('Startdatumet gick inte att läsa: ' + String(b.fran).slice(0, 40));
  dagar ??= Array.from({ length: bak + 1 }, (_, i) => dag(nu - i * 1440)); const ut = Object.fromEntries(dagar.map(d => [d, {}]));
  const kolla = (n, ...l) => { if (l.some(x => x.length !== l[0].length)) throw Error(`${n}: listorna är olika långa (${l.map(x => x.length).join(', ')})`); };
  const tider = (n, l) => l.map(s => { const t = tid(s); if (t == null) throw Error(`${n}: tiden gick inte att läsa: ${s.slice(0, 40)}`); return t; });
  if ('somnStart' in b) {
    const v = rader(b.somnVarde), A = rader(b.somnStart), B = rader(b.somnSlut); kolla('Sömn', A, B, v);
    const a = tider('Sömn', A), e = tider('Sömn', B), natt = {};
    // Sömn som börjar efter klockan 18 hör till nästa morgon
    a.forEach((s, i) => { if (!VAKEN.test(v[i]) && e[i] > s) (natt[dag(s + 360)] ??= []).push([s, e[i]]); });
    // Klocka och telefon kan ha mätt samma natt: överlapp räknas en gång
    for (const d of dagar) if (natt[d]) { let slut = -1, sum = 0; for (const [s, t] of natt[d].sort((x, y) => x[0] - y[0])) { sum += Math.max(0, t - Math.max(s, slut)); slut = Math.max(slut, t); } if (sum) ut[d].somn = Math.min(24, Math.round(sum / 6) / 10); }
  }
  if ('motionStart' in b) {
    const A = rader(b.motionStart), v = rader(b.motionVarde); kolla('Motion', A, v);
    tider('Motion', A).forEach((s, i) => { const n = parseFloat(v[i].replace(',', '.')), d = dag(s); if (ut[d] && n > 0) ut[d].traning = (ut[d].traning || 0) + n; });
    for (const d of dagar) if (ut[d].traning) ut[d].traning = Math.min(600, Math.round(ut[d].traning));
  }
  if ('andasStart' in b) {
    const A = rader(b.andasStart), k = rader(b.andasKalla);
    // iPhone lämnar ofta ut posterna utan källa. Till vardags räknas de ändå som Andas. I historiken kan de vara från Journal och hoppas över.
    // Apples Journal loggar också medveten närvaro, men att skriva dagbok är inte Andas
    const vet = k.length === A.length;
    if (vet || !hist) tider('Andas', A).forEach((s, i) => { const d = dag(s); if (ut[d] && !(vet && /journal|dagbok/i.test(k[i]))) ut[d].andas = 1; });
  }
  return ut;
}

let jwk = null, jwkTill = 0;
export async function vem(biljett, projekt = PROJEKT) {
  const [h, p, s] = (biljett || '').split('.'); if (!s) return null;
  try {
    const H = JSON.parse(new TextDecoder().decode(b64(h))), P = JSON.parse(new TextDecoder().decode(b64(p))), nu = Date.now() / 1000;
    if (H.alg !== 'RS256' || P.aud !== projekt || P.iss !== 'https://securetoken.google.com/' + projekt || !(P.exp > nu) || P.iat > nu + 300 || !P.sub) return null;
    if (!jwk || Date.now() > jwkTill || !jwk.some(k => k.kid === H.kid)) { const r = await fetch(JWK); if (!r.ok) return null; jwk = (await r.json()).keys; jwkTill = Date.now() + 36e5; }
    const k = jwk.find(k => k.kid === H.kid); if (!k) return null;
    const n = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', n, b64(s), new TextEncoder().encode(h + '.' + p)) ? P.sub : null;
  } catch { return null; }
}

// Till februari 2027 kan dagar ligga kvar en och en, från den första versionen
async function flippan(env) {
  const a = await env.KV.get('flippan', 'json'); if (a) return a;
  const ut = {}; await Promise.all((await env.KV.list({ prefix: 'flippa:' })).keys.map(async k => { ut[k.name.slice(7)] = +await env.KV.get(k.name); })); return ut;
}

export default { async fetch(req, env) {
  const cors = { 'Access-Control-Allow-Origin': new URL(req.url).pathname === '/flippa' ? env.FLIPPA_ORIGIN : env.TILLATEN_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' };
  const svar = (o, status = 200) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status, headers: { 'Content-Type': typeof o === 'string' ? 'text/plain; charset=utf-8' : 'application/json', 'Cache-Control': 'no-store', ...cors } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  // Genvägen som riktig nedladdning: utan de här rubrikerna visar iPhone filen som text
  if (req.method === 'GET' && new URL(req.url).pathname.match(/^\/Tradgarden(-historik)?\.shortcut$/)) {
    const fil = new URL(req.url).pathname;
    const r = await fetch(env.TILLATEN_ORIGIN + '/tradgarden' + fil); if (!r.ok) return svar('Genvägen kunde inte hämtas just nu.', 502);
    return new Response(r.body, { headers: { 'Content-Type': 'application/x-apple-shortcut', 'Content-Disposition': 'attachment; filename="' + fil.slice(1) + '"', 'X-Content-Type-Options': 'nosniff' } });
  }
  if (req.method !== 'POST') return svar('Bara POST', 405);
  const vag = new URL(req.url).pathname, bevis = (req.headers.get('Authorization') || '').replace(/^Bearer /, '').trim();
  if (vag === '/lamna') { // från genvägen
    const ratt = await env.KV.get('nyckel');
    if (!ratt || !bevis || await hash(bevis) !== ratt) return svar('Nyckeln stämmer inte. Skapa en ny i Trädgården.', 403);
    const t = await req.text(); if (t.length > 3e6) return svar('För mycket data', 413);
    let nya, hist, b; try { b = JSON.parse(t); hist = b.fran !== undefined || b.manad !== undefined; nya = rakna(b); } catch (e) { return svar('Trädgården kunde inte läsa det. ' + (e instanceof SyntaxError ? 'Ogiltig JSON.' : e.message), 400); }
    const idag = Object.keys(nya)[0];
    // En egen post per månad och sort: KV kan ge ett gammalt svar i en minut, så en gemensam post skulle kunna tappa det förra som skickades
    if (b.manad !== undefined) { const h = Object.fromEntries(Object.entries(nya).filter(([, q]) => Object.keys(q).length)), sort = ['somnStart', 'motionStart', 'andasStart'].filter(k => k in b).join('+');
      if (Object.keys(h).length) await env.KV.put(`hist:${idag.slice(0, 7)}:${sort}`, JSON.stringify(h), { expirationTtl: TTL });
    } else if (hist) { // allt i en post, som Flippa: en skrivning i stället för en per dag
      const h = await env.KV.get('historik', 'json') || {}; for (const d in nya) if (Object.keys(nya[d]).length) h[d] = { ...h[d], ...nya[d] };
      await env.KV.put('historik', JSON.stringify(h), { expirationTtl: TTL });
    } else for (const d in nya) if (Object.keys(nya[d]).length) { const f = await env.KV.get('dag:' + d, 'json') || {}, n = { ...f, ...nya[d] }; if (JSON.stringify(n) !== JSON.stringify(f)) await env.KV.put('dag:' + d, JSON.stringify(n), { expirationTtl: TTL }); }
    if (hist) { const k = v => Object.values(nya).filter(d => d[v]).length; const l = []; // bara det som den här omgången gällde
      if ('somnStart' in b) l.push(`sömn ${k('somn')} nätter`); if ('motionStart' in b) l.push(`motion ${k('traning')} dagar`); if ('andasStart' in b) l.push(b.andasStart && !b.andasKalla ? 'Andas hoppades över, iPhone sa inte vilken app det var' : `Andas ${k('andas')} dagar`); return svar((b.manad === undefined ? 'Historik' : new Date(idag).toLocaleDateString('sv-SE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).replace(/^./, c => c.toUpperCase())) + ' till trädgården: ' + l.join(', ')); }
    const n = nya[idag], l = []; if (n.somn) l.push(`sömn ${String(n.somn).replace('.', ',')} tim`); if (n.traning) l.push(`motion ${n.traning} min`); if (n.andas) l.push('Andas');
    // Äldre genvägar skickar Andas för sig, i en egen notis efter sömnen och motionen
    return svar(l.length ? 'Till trädgården i dag: ' + l.join(', ') : 'andasStart' in b && !('somnStart' in b) ? 'Ingen Andas i dag.' : 'Inget nytt i Hälsa i dag.');
  }
  if (vag === '/flippa') {
    const ratt = await env.KV.get('nyckel-flippa');
    if (!ratt || !bevis || await hash(bevis) !== ratt) return svar({ fel: 'nyckel' }, 403);
    const t = await req.text(); if (t.length > 1e5) return svar({ fel: 'för mycket data' }, 413);
    let l, sp; try { const b = JSON.parse(t); l = Object.entries(b.dagar); sp = Object.entries(b.sprak || {}); } catch { return svar({ fel: 'ogiltig JSON' }, 400); }
    const sist = dag(Date.now() / 6e4 + 1440);
    if (l.length > 4000 || l.some(([d, n]) => !/^\d{4}-\d\d-\d\d$/.test(d) || (n !== 1 && n !== 2))) return svar({ fel: 'ogiltiga dagar' }, 400);
    if (sp.length > 4000 || sp.some(([d, a]) => !/^\d{4}-\d\d-\d\d$/.test(d) || !Array.isArray(a) || a.length > 20 || a.some(k => typeof k !== 'string' || !/^[a-z]{2,3}(-[A-Za-z]{2,4})*$/.test(k)))) return svar({ fel: 'ogiltiga språk' }, 400);
    const rimlig = ([d]) => d >= '2020-01-01' && d <= sist; l = l.filter(rimlig); sp = sp.filter(rimlig);
    // Alla dagar ligger i en enda post. Ett klart pass blir aldrig oklart igen, även om flera enheter lämnar.
    const alla = await flippan(env); let nytt = 0; for (const [d, n] of l) if (n > (alla[d] || 0)) { alla[d] = n; nytt = 1; }
    if (nytt) await env.KV.put('flippan', JSON.stringify(alla), { expirationTtl: TTL });
    if (sp.length) { // egen post, språken läggs ihop om flera enheter lämnar
      const s = await env.KV.get('flippan-sprak', 'json') || {}; let mer = 0; for (const [d, a] of sp) { const n = [...new Set([...(s[d] || []), ...a])]; if (n.length > (s[d]?.length || 0)) { s[d] = n; mer = 1; } }
      if (mer) await env.KV.put('flippan-sprak', JSON.stringify(s), { expirationTtl: TTL });
    }
    return svar({ ok: l.length });
  }
  // Resten är bara för den som är inloggad i trädgården
  if (req.headers.get('Origin') !== env.TILLATEN_ORIGIN || !env.UID || await vem(bevis) !== env.UID) return svar({ fel: 'inte behörig' }, 403);
  if (vag === '/nyckel' || vag === '/flippa-nyckel') { const n = [...crypto.getRandomValues(new Uint8Array(20))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); await env.KV.put(vag === '/nyckel' ? 'nyckel' : 'nyckel-flippa', await hash(n)); return svar({ nyckel: n }); }
  if (vag === '/hamta') { const l = (await env.KV.list({ prefix: 'dag:' })).keys, ut = await env.KV.get('historik', 'json') || {};
    for (const h of await Promise.all((await env.KV.list({ prefix: 'hist:' })).keys.map(k => env.KV.get(k.name, 'json')))) for (const d in h) ut[d] = { ...ut[d], ...h[d] };
    await Promise.all(l.map(async k => { const d = k.name.slice(4); ut[d] = { ...ut[d], ...await env.KV.get(k.name, 'json') }; }));
    const f = await flippan(env); for (const d in f) (ut[d] ??= {}).flippa = f[d];
    const s = await env.KV.get('flippan-sprak', 'json') || {}; for (const d in s) if (ut[d]?.flippa) ut[d].sprak = s[d]; return svar({ dagar: ut }); }
  return svar({ fel: 'okänd väg' }, 404);
} };
