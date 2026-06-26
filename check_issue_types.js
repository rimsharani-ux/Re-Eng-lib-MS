const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

async function run() {
  const meta = await fetch(`${domain}/rest/api/2/issue/createmeta?projectKeys=RP`, {
      headers: { 'Authorization': authHeader, 'Accept': 'application/json'}
  }).then(r => r.json());
  console.log("Available types:", meta.projects[0].issuetypes.map(i => ({ id: i.id, name: i.name })));
}
run();
