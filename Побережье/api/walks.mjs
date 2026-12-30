import { requestORS, validLocation } from '../ors.mjs';

// OpenStreetMap: выходы на тропы у Сен-Гирек, мыса Ра и маяка Фреэль.
const starts = {
  guirec: [-3.4862359, 48.8327277],
  raz: [-4.7170293, 48.0370616],
  frehel: [-2.3175334, 48.6821589]
};

export default {
  async fetch(request) {
    if (request.method !== 'POST') return new Response(null, { status: 405 });
    const point = await request.json().catch(() => null);
    if (!validLocation(point)) return new Response(null, { status: 400 });

    try {
      const { durations } = await requestORS('/v2/matrix/foot-walking', {
        locations: [point, ...Object.values(starts)],
        sources: [0],
        destinations: [1, 2, 3],
        metrics: ['duration']
      });
      const times = Object.fromEntries(Object.keys(starts).map((id, index) => {
        const seconds = durations[0][index];
        return [id, Number.isFinite(seconds) && seconds >= 0 ? seconds : null];
      }));
      return Response.json(times, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return new Response(null, { status: 503 });
    }
  }
};
