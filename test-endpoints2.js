import fs from 'fs';

const key = 'f778a38567mshbb4c504d4cfa2efp16b36ajsn8eadd9355d49';
const host = 'linkedin-data-api.p.rapidapi.com';

const results = [];

const testEndpoint = async (url) => {
  try {
    const res = await fetch(url, { headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': host }});
    const data = await res.json().catch(() => null);
    results.push({ url, status: res.status, data });
  } catch (e) {
    results.push({ url, error: e.message });
  }
};

await testEndpoint(`https://${host}/search-people?keyword=software`);
await testEndpoint(`https://${host}/get-profile-data-by-url?url=${encodeURIComponent('https://www.linkedin.com/in/williamhgates/')}`);
fs.writeFileSync('api-test-results.json', JSON.stringify(results, null, 2));
console.log('Done writing api-test-results.json');
