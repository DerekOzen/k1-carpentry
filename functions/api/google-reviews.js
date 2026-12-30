// Nifty live Google reviews (Build Flow v4.32, M79).
// Save as functions/api/google-reviews.js at the TOP of the site's repository, beside package.json.
// Cloudflare > Workers & Pages > the site > Settings > Variables and Secrets (Production):
//   GOOGLE_PLACES_KEY  secret, typed in by a person, never by Claude and never in the repository
//   GOOGLE_PLACE_ID    the client's Google Place ID
// Nothing is stored: Google's Places policy does not allow saving reviews or ratings.
const FIELDS = 'rating,userRatingCount,googleMapsUri,reviews';
const reply = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' }
});
const web = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : '');

export async function onRequestGet({ request, env }) {
  if (!env.GOOGLE_PLACES_KEY || !env.GOOGLE_PLACE_ID) return reply(503, { ok: false, why: 'not set up' });
  // Only this site's own pages may use up the lookups.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return reply(403, { ok: false, why: 'not allowed' });
  try {
    const r = await fetch('https://places.googleapis.com/v1/places/' + encodeURIComponent(env.GOOGLE_PLACE_ID) + '?languageCode=' + (env.GOOGLE_REVIEWS_LANGUAGE || 'en-AU'), {
      headers: { 'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': FIELDS }
    });
    if (!r.ok) return reply(502, { ok: false, why: 'google ' + r.status });
    const p = await r.json();
    if (typeof p.rating !== 'number' || !p.userRatingCount) return reply(200, { ok: false, why: 'no reviews yet' });
    return reply(200, {
      ok: true, rating: p.rating, count: p.userRatingCount, url: web(p.googleMapsUri),
      // Every review Google returns is passed on, in Google's order. Never filter by stars.
      reviews: (p.reviews || []).map((v) => ({
        stars: v.rating, text: (v.text && v.text.text) || '',
        translated: !!(v.text && v.originalText && v.text.languageCode !== v.originalText.languageCode),
        when: v.relativePublishTimeDescription || '', url: web(v.googleMapsUri),
        name: (v.authorAttribution && v.authorAttribution.displayName) || 'Google user',
        profile: web(v.authorAttribution && v.authorAttribution.uri), photo: web(v.authorAttribution && v.authorAttribution.photoUri)
      }))
    });
  } catch (e) {
    return reply(502, { ok: false, why: 'no answer' });
  }
}
