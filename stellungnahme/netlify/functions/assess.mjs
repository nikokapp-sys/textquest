import worker from '../../worker/assessment.mjs';

// Netlify supplies the AI Gateway credentials to functions on credit-based plans.
// Rate limiting is enforced at Netlify's edge by the function config below.
export default async function assess(request) {
  if (request.method !== 'OPTIONS' && (!process.env.OPENAI_BASE_URL || !process.env.OPENAI_API_KEY)) {
    return Response.json({ error: 'Der Netlify-KI-Zugang ist noch nicht aktiv.' }, { status: 503, headers: { 'Access-Control-Allow-Origin': 'https://nikokapp-sys.github.io', 'Cache-Control': 'no-store' } });
  }
  return worker.fetch(request, {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,
    ASSESSMENT_ACCESS_CODE: process.env.ASSESSMENT_ACCESS_CODE,
    OPENAI_MODEL: 'gpt-6.2-sol',
    REQUEST_TIMEOUT_MS: 48000,
    ASSESS_RATE_LIMITER: { limit: async () => ({ success: true }) },
  });
}

export const config = {
  path: '/assess',
  rateLimit: {
    windowLimit: 12,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
