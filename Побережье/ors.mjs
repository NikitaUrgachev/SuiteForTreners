export async function requestORS(path, body) {
  const key = process.env.ORS_API_KEY;
  if (!key) throw new Error('Missing ORS_API_KEY');

  const response = await fetch('https://api.openrouteservice.org' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: key,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('openrouteservice unavailable');
  return response.json();
}

export function validLocation(point) {
  return Array.isArray(point) && point.length === 2 &&
    point.every(Number.isFinite) && Math.abs(point[0]) <= 180 && Math.abs(point[1]) <= 90;
}
