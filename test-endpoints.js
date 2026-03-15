const key = 'f778a38567mshbb4c504d4cfa2efp16b36ajsn8eadd9355d49';
const host = 'linkedin-data-api.p.rapidapi.com';

const testEndpoint = async (url) => {
  try {
    const res = await fetch(url, { headers: { 'x-rapidapi-key': key, 'x-rapidapi-host': host }});
    const data = await res.json().catch(() => null);
    console.log(`[${res.status}] ${url}`);
    if (res.status === 200) console.log(JSON.stringify(data).substring(0, 150));
    else if (data && data.message) console.log('  ->', data.message);
  } catch (e) {
    console.log(`[ERROR] ${url}`, e.message);
  }
};

(async () => {
  await testEndpoint(`https://${host}/search-people?keyword=software`);
  await testEndpoint(`https://${host}/search-people?query=software`);
  await testEndpoint(`https://${host}/search?keyword=software`);
  await testEndpoint(`https://${host}/get-profile-data-by-url?url=${encodeURIComponent('https://www.linkedin.com/in/williamhgates/')}`);
  await testEndpoint(`https://${host}/get-linkedin-profile?url=${encodeURIComponent('https://www.linkedin.com/in/williamhgates/')}`);
  await testEndpoint(`https://${host}/api/search-people?keyword=software`);
})();
