const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

async function run() {
  for (let i = 1; i <= 30; i++) {
    const key = `RP-${i}`;
    await fetch(`${domain}/rest/api/2/issue/${key}/transitions`, {
      method: 'POST',
      headers: { 'Authorization': authHeader, 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ transition: { id: "11" } }) // 11 is 'To Do'
    });
  }
}
run();
