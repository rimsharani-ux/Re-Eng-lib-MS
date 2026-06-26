const email = 'rimrani890@gmail.com';
const token = process.env.JIRA_API_TOKEN || 'YOUR_API_TOKEN';
const domain = 'https://rimrani890-1781959688530.atlassian.net';
const projectKey = 'RP';

const authHeader = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;

async function apiCall(method, endpoint, body = null) {
  const options = {
    method: method,
    headers: {
      'Authorization': authHeader,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${domain}${endpoint}`, options);
  const data = await res.json().catch(() => null);
  
  if (!res.ok) {
    console.error(`API Error: ${method} ${endpoint}`, data);
    throw new Error(`Jira API failed: ${res.status} ${res.statusText}`);
  }
  return data;
}

const stories = [
  {
    title: "Setup Modern MERN Stack Infrastructure",
    description: `*Description*: As a developer, I need to configure the foundational Node.js/Express backend and React/Vite frontend so that subsequent features can be built on a robust architecture.\n\n*Timeline*: Week 1\n*QA Requirements*: Ensure servers run on correct ports and DB connects.\n\n*Acceptance Criteria*:\n- Backend server runs on port 5000.\n- MongoDB connection is successfully established.\n- Frontend Vite server runs on port 5173.`,
    labels: ["Infrastructure", "Backend", "Frontend"],
    tests: [
      {
        title: "TC-01: Verify Express and Vite startup sequence",
        description: "*Preconditions*: Node.js and MongoDB installed locally.\n*Test Steps*: Run 'npm run dev' in both folders.\n*Expected Results*: Backend logs 'MongoDB Connected', frontend opens at localhost:5173 without errors."
      }
    ]
  },
  {
    title: "Implement Secure Administrator Authentication",
    description: `*Description*: As a system administrator, I need to log in securely so that unauthorized users cannot access the library dashboard.\n\n*Timeline*: Week 1\n*QA Requirements*: Verify JWT tokens and password hashing.\n\n*Acceptance Criteria*:\n- The system auto-seeds an admin123@gmail.com account.\n- Passwords must be hashed using bcrypt.\n- Login provides a JWT token for session management.`,
    labels: ["Security", "Authentication"],
    tests: [
      {
        title: "TC-02: Verify JWT Token generation and protected routes",
        description: "*Preconditions*: Backend is running.\n*Test Steps*: Post credentials to /api/auth/login. Access a protected route.\n*Expected Results*: Login succeeds returning a JWT. Authenticated requests succeed."
      }
    ]
  },
  {
    title: "Build Book Management CRUD",
    description: `*Description*: As a librarian, I need to add, update, view, and delete books so I can manage the library's catalog.\n\n*Timeline*: Week 2\n*QA Requirements*: Test edge cases for deleting books that are currently issued.\n\n*Acceptance Criteria*:\n- RESTful endpoints for GET, POST, PUT, DELETE /api/books.\n- Frontend table displays books with available vs total copies.\n- Add Book Modal with form validation.`,
    labels: ["Feature", "Books", "UI"],
    tests: [
      {
        title: "TC-03: Verify Book auto-increment logic and UI tables",
        description: "*Preconditions*: Logged in as Admin.\n*Test Steps*: Submit the 'Add New Book' form. Verify the book appears in the table.\n*Expected Results*: Book is added successfully and UI updates."
      }
    ]
  },
  {
    title: "Build Member Management CRUD",
    description: `*Description*: As a librarian, I need to register new library members and track their contact information.\n\n*Timeline*: Week 2\n*QA Requirements*: Test validation for duplicate emails.\n\n*Acceptance Criteria*:\n- Members require Name, Email, Phone, and Address.\n- New members automatically default to 'Active'.\n- Frontend displays an active/inactive status badge.`,
    labels: ["Feature", "Members", "UI"],
    tests: [
      {
        title: "TC-04: Verify Member registration and default Active status",
        description: "*Preconditions*: Logged in as Admin.\n*Test Steps*: Add a new member via the frontend modal.\n*Expected Results*: Member is created with the current timestamp and displayed as Active."
      }
    ]
  },
  {
    title: "Implement Borrowing & Fine Calculation Logic",
    description: `*Description*: As a librarian, I need to issue and return books so that I can track inventory and automatically calculate overdue fines.\n\n*Timeline*: Week 3\n*QA Requirements*: Crucial: Must accurately trigger fines based on simulated date manipulations.\n\n*Acceptance Criteria*:\n- A member cannot borrow more than 3 books at a time.\n- availableCopies on Book decreases on issue and increases on return.\n- Fines are calculated automatically at $1.00 per day after a 14-day period.`,
    labels: ["BusinessLogic", "CoreFeature", "Fines"],
    tests: [
      {
        title: "TC-05: Verify 3-book max limit and fine calculation",
        description: "*Preconditions*: An active member and an available book exist.\n*Test Steps*: Issue 3 books. Try to issue a 4th. Return an overdue book.\n*Expected Results*: 4th book issue is rejected. Overdue return calculates correct $1.00/day fine."
      }
    ]
  },
  {
    title: "Build Interactive Dashboard Analytics",
    description: `*Description*: As a librarian, I want to see an overview of total books, active members, active borrows, and total fines so I can analyze library usage.\n\n*Timeline*: Week 3\n*QA Requirements*: Visual UI testing on different screen sizes.\n\n*Acceptance Criteria*:\n- Four dynamic stat cards at the top of the dashboard.\n- A Recharts area graph tracking fine accumulation over the last 10 records.\n- A recent activity feed showing active borrows and their statuses.`,
    labels: ["Analytics", "UI", "Dashboard"],
    tests: [
      {
        title: "TC-06: Verify Recharts rendering and aggregated data",
        description: "*Preconditions*: Database is seeded with historical records.\n*Test Steps*: Navigate to the Overview tab.\n*Expected Results*: Graph renders without crashing, totals match database exactly."
      }
    ]
  }
];

async function run() {
  console.log("Starting Jira Integration...");

  // Get Issue Types available in the project
  const meta = await apiCall('GET', `/rest/api/2/issue/createmeta?projectKeys=${projectKey}`);
  const projectMeta = meta.projects[0];
  if (!projectMeta) {
    throw new Error(`Project ${projectKey} not found or you don't have permission to create issues.`);
  }

  const issueTypes = projectMeta.issuetypes;
  console.log("Available Issue Types:", issueTypes.map(i => i.name).join(', '));

  // Determine available issue types
  let epicTypeId = issueTypes.find(i => i.name.toLowerCase() === 'epic')?.id;
  let storyTypeId = issueTypes.find(i => i.name.toLowerCase() === 'story')?.id;
  let taskTypeId = issueTypes.find(i => i.name.toLowerCase() === 'task')?.id;
  
  // Fallbacks
  if (!storyTypeId) storyTypeId = taskTypeId; 
  if (!epicTypeId) epicTypeId = taskTypeId; // fallback to task if epic is missing

  if (!storyTypeId) {
    throw new Error("Could not find Story or Task issue type in the project.");
  }

  // 1. Create the Epic
  console.log(`Creating Epic...`);
  const epicPayload = {
    fields: {
      project: { key: projectKey },
      summary: "Legacy System Modernization",
      description: "Migrate the legacy C++ console-based library management system to a modern, scalable MERN stack web application with an interactive dashboard and automated fine calculation.",
      issuetype: { id: epicTypeId },
      labels: ["Modernization", "Epic"]
    }
  };

  // For next-gen projects or standard Jira, Epic Name might be required if it's truly an Epic issue type.
  // We'll try without custom Epic Name first. If it fails, we catch and retry as a standard Task.
  let epicKey = null;
  try {
    const epicRes = await apiCall('POST', '/rest/api/2/issue', epicPayload);
    epicKey = epicRes.key;
    console.log(`Epic created successfully: ${epicKey}`);
  } catch (err) {
    console.log("Failed to create Epic issue type (likely missing custom fields like Epic Name). Falling back to Task...");
    epicPayload.fields.issuetype = { id: taskTypeId };
    const epicRes = await apiCall('POST', '/rest/api/2/issue', epicPayload);
    epicKey = epicRes.key;
    console.log(`Epic (Task) created successfully: ${epicKey}`);
  }

  // 2. Create Stories and linked Test Cases
  for (const story of stories) {
    console.log(`Creating Story: ${story.title}`);
    const storyPayload = {
      fields: {
        project: { key: projectKey },
        summary: story.title,
        description: story.description,
        issuetype: { id: storyTypeId },
        labels: story.labels
      }
    };

    // Try linking to Epic using parent (works for Next-Gen / Team-managed)
    if (epicKey && storyTypeId !== epicTypeId) {
      storyPayload.fields.parent = { key: epicKey };
    }

    let storyRes;
    try {
       storyRes = await apiCall('POST', '/rest/api/2/issue', storyPayload);
    } catch (err) {
       // if parent link fails, retry without parent
       delete storyPayload.fields.parent;
       storyRes = await apiCall('POST', '/rest/api/2/issue', storyPayload);
       
       // Link via issueLink instead
       await apiCall('POST', '/rest/api/2/issueLink', {
         type: { name: "Relates" }, // Standard link type
         inwardIssue: { key: epicKey },
         outwardIssue: { key: storyRes.key }
       }).catch(() => console.log("Could not relate Story to Epic via issueLink."));
    }
    
    console.log(`  -> Created Story: ${storyRes.key}`);

    // Create Test Cases
    for (const test of story.tests) {
      console.log(`  Creating Test Case: ${test.title}`);
      const testPayload = {
        fields: {
          project: { key: projectKey },
          summary: test.title,
          description: test.description,
          issuetype: { id: taskTypeId }, // using task for test cases to be safe
          labels: ["QA", "TestCase"]
        }
      };

      const testRes = await apiCall('POST', '/rest/api/2/issue', testPayload);
      console.log(`    -> Created Test: ${testRes.key}`);

      // Link test to story
      await apiCall('POST', '/rest/api/2/issueLink', {
         type: { name: "Relates" },
         inwardIssue: { key: storyRes.key },
         outwardIssue: { key: testRes.key }
      }).catch(e => console.log("    -> Could not link Test to Story."));
    }
  }

  console.log("All done! Successfully seeded Jira backlog.");
}

run();
