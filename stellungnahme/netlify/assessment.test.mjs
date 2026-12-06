import test from 'node:test';
import assert from 'node:assert/strict';
import assess, { config } from './functions/assess.mjs';

const origin = 'https://nikokapp-sys.github.io';
const essay = 'Liebe Redaktion, soziale Medien helfen beim Kontakt mit Freunden. Ich bin für eine bewusste Nutzung. Erstens halten sie Freundschaften lebendig, denn Nachrichten überwinden Entfernungen. Zum Beispiel schreibe ich meiner Freundin aus einer anderen Stadt. Zwar lenken soziale Medien ab, doch feste Zeiten helfen beim Lernen. Außerdem können Nachrichten stressen. Deshalb sollten wir Benachrichtigungen beim Lernen ausschalten.';
const scores = { intro: { points: 3, reason: 'Position vorhanden.' }, body: { points: 9, reason: 'Ein vollständiges Argument; ein weiteres bleibt ohne Beleg.' }, end: { points: 2, reason: 'Ein Vorschlag ist vorhanden.' }, language: { points: 5, reason: 'Verständlich.' }, spelling: { points: 1, reason: 'Zeichensetzung prüfen.' }, form: { points: null, reason: 'Nur am Original prüfbar.' } };
const result = { essayId: 'text-1234abcd', scores, marks: [{ role: 'Behauptung', quote: 'Erstens halten sie Freundschaften lebendig', why: 'Die Aussage des Arguments.' }], strengths: [], improvements: [{ issue: 'Zweites Beispiel fehlt', why: 'Es bleibt allgemein.', suggestion: 'Eine konkrete Situation ergänzen.' }], nextStep: 'Ergänze einen Beleg.', general: 'Übungsbewertung.' };

test('Netlify-Route nutzt AI Gateway und gibt konsistente Teilpunkte zurück', async () => {
  const oldFetch = globalThis.fetch;
  const oldEnv = { OPENAI_BASE_URL: process.env.OPENAI_BASE_URL, OPENAI_API_KEY: process.env.OPENAI_API_KEY, ASSESSMENT_ACCESS_CODE: process.env.ASSESSMENT_ACCESS_CODE };
  process.env.OPENAI_BASE_URL = 'https://gateway.example/openai';
  process.env.OPENAI_API_KEY = 'test-gateway-key';
  process.env.ASSESSMENT_ACCESS_CODE = 'test-code';
  let upstreamUrl, upstreamBody;
  globalThis.fetch = async (url, opts) => { upstreamUrl = String(url); upstreamBody = JSON.parse(opts.body); return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] }] }); };
  try {
    assert.equal(config.path, '/assess');
    assert.equal(config.rateLimit.windowLimit, 12);
    const request = new Request('https://example.netlify.app/assess', { method: 'POST', headers: { Origin: origin, 'X-Class-Code': 'test-code', 'Content-Type': 'application/json' }, body: JSON.stringify({ essay, task: 'Übung', materials: '', essayId: 'text-1234abcd', customTask: false, dictated: false, proofread: true }) });
    const response = await assess(request);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(Object.values(data.scores).reduce((sum, item) => sum + (item.points ?? 0), 0), 20);
    assert.equal(data.scores.form.points, null);
    assert.equal(data.marks[0].quote, 'Erstens halten sie Freundschaften lebendig');
    assert.equal(upstreamUrl, 'https://gateway.example/openai/v1/responses');
    assert.equal(upstreamBody.store, false);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  } finally {
    globalThis.fetch = oldFetch;
    for (const [k,v] of Object.entries(oldEnv)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
});

test('CORS-Vorabprüfung klappt auch vor Aktivierung des KI-Zugangs', async () => {
  const oldBase = process.env.OPENAI_BASE_URL;
  delete process.env.OPENAI_BASE_URL;
  try {
    const preflight = await assess(new Request('https://example.netlify.app/assess', { method: 'OPTIONS', headers: { Origin: origin } }));
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
    const response = await assess(new Request('https://example.netlify.app/assess', { method: 'POST', headers: { Origin: origin } }));
    assert.equal(response.status, 503);
  } finally { if (oldBase === undefined) delete process.env.OPENAI_BASE_URL; else process.env.OPENAI_BASE_URL = oldBase; }
});
