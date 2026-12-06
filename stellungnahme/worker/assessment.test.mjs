import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './assessment.mjs';

const origin = 'https://nikokapp-sys.github.io';
const essay = 'Liebe Redaktion, soziale Medien sind ein wichtiges Thema. Ich bin für eine bewusste Nutzung.\n\nErstens halten sie Freundschaften lebendig, denn Nachrichten überwinden Entfernungen. Zum Beispiel schreibe ich meiner Freundin aus einer anderen Stadt. Zwar lenken soziale Medien ab, doch feste Zeiten helfen beim Lernen. Außerdem können Nachrichten stressen.\n\nDeshalb sollten wir Benachrichtigungen beim Lernen ausschalten.';
const id = 'text-1234abcd';
const env = { OPENAI_API_KEY: 'test-key', ASSESSMENT_ACCESS_CODE: 'test-code', OPENAI_MODEL: 'gpt-4.1-mini', ASSESS_RATE_LIMITER: { limit: async () => ({ success: true }) } };
const scores = { intro: { points: 3, reason: 'Position vorhanden.' }, body: { points: 9, reason: 'Ein ausgearbeitetes Argument; für das zweite fehlt ein Beleg.' }, end: { points: 2, reason: 'Vorschlag vorhanden.' }, language: { points: 5, reason: 'Verständlich.' }, spelling: { points: 1, reason: 'Zeichensetzung prüfen.' }, form: { points: 2, reason: 'Am Original prüfen.' } };
const assessment = { essayId: id, scores, marks: [
  { role: 'Behauptung', quote: 'Erstens halten sie Freundschaften lebendig', why: 'Aussage.' },
  { role: 'Begründung', quote: 'denn Nachrichten überwinden Entfernungen', why: 'Grund.' },
  { role: 'Beispiel/Beleg', quote: 'Zum Beispiel schreibe ich meiner Freundin aus einer anderen Stadt', why: 'Beispiel.' },
  { role: 'Gegenargument', quote: 'Zwar lenken soziale Medien ab', why: 'Andere Sicht.' },
  { role: 'Entkräftung', quote: 'doch feste Zeiten helfen beim Lernen', why: 'Einschränkung.' },
  { role: 'Schluss', quote: 'Deshalb sollten wir Benachrichtigungen beim Lernen ausschalten', why: 'Appell.' },
  { role: 'Behauptung', quote: 'Erfundener Beleg', why: 'Ungültig.' }
], strengths: [{ point: 'Anschaulich', quote: 'Zum Beispiel schreibe ich meiner Freundin aus einer anderen Stadt', why: 'Beleg.' }, { point: 'Erfunden', quote: 'Falsches Zitat', why: 'Weg.' }], improvements: [{ issue: 'Zweites Beispiel fehlt', why: 'Bleibt allgemein.', suggestion: 'Eine konkrete Situation ergänzen.' }], nextStep: 'Ergänze einen Beleg.', general: 'Unverbindliche Übung.' };

function request(extra = {}) { return new Request('https://worker.example/assess', { method: 'POST', headers: { Origin: origin, 'X-Class-Code': 'test-code', 'Content-Type': 'application/json' }, body: JSON.stringify({ essay, task: 'Übungsaufgabe', materials: '', essayId: id, customTask: false, dictated: false, proofread: true, ...extra }) }); }

test('vollständiger Durchlauf: Grenzen, Belege und fünf Teilpunkte', async () => {
  const previous = globalThis.fetch;
  let upstreamBody;
  globalThis.fetch = async (_, options) => { upstreamBody = JSON.parse(options.body); return Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(assessment) }] }] }); };
  try {
    const response = await worker.fetch(request(), env);
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(Object.entries(result.scores).reduce((n, [, item]) => n + (item.points ?? 0), 0), 20);
    assert.equal(result.scores.form.points, null);
    assert.equal(result.marks.length, 6);
    assert.equal(result.strengths.length, 1);
    assert.match(result.scores.body.reason, /zweite/);
    assert.equal(upstreamBody.store, false);
    assert.match(upstreamBody.input, /M6/);
    assert.equal(upstreamBody.text.format.type, 'json_schema');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  } finally { globalThis.fetch = previous; }
});

test('fehlende Grundlage und unkorrigiertes Diktat bleiben offen', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(assessment) }] }] });
  try {
    const response = await worker.fetch(request({ customTask: true, dictated: true, proofread: false }), env);
    const result = await response.json();
    assert.equal(result.scores.body.points, null);
    assert.equal(result.scores.spelling.points, null);
    assert.match(result.scores.spelling.reason, /Diktat/);
  } finally { globalThis.fetch = previous; }
});

test('ungültige KI-Punkte und falscher Klassen-Code werden abgewiesen', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async () => Response.json({ status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ ...assessment, scores: { ...scores, body: { points: 17, reason: 'Falsch' } } }) }] }] });
  try { assert.equal((await worker.fetch(request(), env)).status, 502); }
  finally { globalThis.fetch = previous; }
  const wrong = new Request('https://worker.example/assess', { method: 'POST', headers: { Origin: origin, 'X-Class-Code': 'wrong' }, body: '{}' });
  assert.equal((await worker.fetch(wrong, env)).status, 401);
  const preflight = await worker.fetch(new Request('https://worker.example/assess', { method: 'OPTIONS', headers: { Origin: origin } }), env);
  assert.equal(preflight.status, 204);
  assert.equal((await worker.fetch(request(), { ...env, ASSESS_RATE_LIMITER: { limit: async () => ({ success: false }) } })).status, 429);
});
