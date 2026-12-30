import { requestORS, validLocation } from '../ors.mjs';

export default {
  async fetch(request) {
    if (request.method !== 'GET') return new Response(null, { status: 405 });
    const text = new URL(request.url).searchParams.get('q')?.trim() ?? '';
    if (text.length < 3 || text.length > 150) return new Response(null, { status: 400 });

    const params = new URLSearchParams({ text, 'boundary.country': 'FR', size: '5' });
    try {
      const { features } = await requestORS('/geocode/autocomplete?' + params);
      const places = features
        .filter(place => place.properties?.label && validLocation(place.geometry?.coordinates))
        .map(place => ({ label: place.properties.label, point: place.geometry.coordinates }));
      return Response.json(places, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
      return new Response(null, { status: 503 });
    }
  }
};
