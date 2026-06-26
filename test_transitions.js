const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

async function run() {
  const res = await fetch(`${domain}/rest/api/2/issue/RP-14/transitions`, {
    headers: { 'Authorization': authHeader, 'Accept': 'application/json' }
  });
  const data = await res.json();
  console.log("AVAILABLE TRANSITIONS:");
  console.log(JSON.stringify(data.transitions, null, 2));
}
run();
