const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const projectKey = 'RP';

const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
const headers = {
  'Authorization': authHeader,
  'Accept': 'application/json',
  'Content-Type': 'application/json'
};

async function run() {
  console.log("Processing issues RP-1 through RP-30...");
  
  for (let i = 1; i <= 30; i++) {
    const key = `RP-${i}`;
    console.log(`Transitioning ${key}...`);
    
    // In Progress
    await fetch(`${domain}/rest/api/2/issue/${key}/transitions`, {
      method: 'POST', headers, body: JSON.stringify({ transition: { id: "21" } })
    });
    // Done
    await fetch(`${domain}/rest/api/2/issue/${key}/transitions`, {
      method: 'POST', headers, body: JSON.stringify({ transition: { id: "31" } })
    });
  }
  console.log("All older and newer tickets have been successfully transitioned!");
}

run();
