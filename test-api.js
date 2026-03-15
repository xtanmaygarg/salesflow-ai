const options = {
  method: 'GET',
  headers: {
    'x-rapidapi-key': 'f778a38567mshbb4c504d4cfa2efp16b36ajsn8eadd9355d49',
    'x-rapidapi-host': 'linkedin-data-api.p.rapidapi.com'
  }
};

fetch('https://linkedin-data-api.p.rapidapi.com/search-profiles?keyword=software%20engineer', options)
  .then(res => res.json().then(data => ({ status: res.status, data })))
  .then(console.log)
  .catch(console.error);

fetch('https://fresh-linkedin-profile-data.p.rapidapi.com/get-linkedin-profile?linkedin_url=https://www.linkedin.com/in/williamhgates/', {
  method: 'GET',
  headers: {
    'x-rapidapi-key': 'f778a38567mshbb4c504d4cfa2efp16b36ajsn8eadd9355d49',
    'x-rapidapi-host': 'fresh-linkedin-profile-data.p.rapidapi.com'
  }
})
  .then(res => res.json().then(data => ({ status: res.status, data })))
  .then(console.log)
  .catch(console.error);
