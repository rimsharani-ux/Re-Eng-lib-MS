const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const projectKey = 'RP';
const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

const newStories = [
  "As a librarian, I want to scan book barcodes so that I can process checkouts instantly.",
  "As a member, I want to receive SMS alerts so that I never forget my due dates.",
  "As an admin, I want to export monthly reports to CSV so that I can analyze library usage.",
  "As a member, I want to renew my books online so that I don't have to visit the branch.",
  "As a librarian, I want to see a list of lost books so that I can order replacements."
];

async function run() {
  console.log("Creating strict User Stories...");
  for (const title of newStories) {
    const payload = {
      fields: {
        project: { key: projectKey },
        summary: title,
        description: "User Story generated automatically.",
        issuetype: { id: "10003" }, // EXPLICITLY 10003 WHICH IS 'Story'
        labels: ["UserStory"]
      }
    };
    const res = await fetch(`${domain}/rest/api/2/issue`, {
      method: 'POST',
      headers: { 'Authorization': authHeader, 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    console.log(`Created Story: ${data.key}`);
  }
  console.log("Done!");
}
run();
