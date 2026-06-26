# Automation Workflow Explanation

## 1. Purpose
The automation workflow reduces manual overhead for project managers and developers by dynamically syncing project requirements, backlog generation, and status updates directly to Jira Software via Node.js scripts.

## 2. Core Automation Scripts

### A. Backlog Seeding (`jira_script.js`)
This script executes an automated bootstrap of the project workspace.
- **Epic Creation**: Creates the root "Legacy System Modernization" Epic.
- **Story Generation**: Iterates through an array of structured JSON objects to generate 6 comprehensive User Stories.
- **Test Case Linking**: Automatically generates QA Test Cases and utilizes the Jira `/rest/api/2/issueLink` endpoint to tie them directly to their parent User Stories.

### B. Workflow Simulation (`jira_status_automation.js`)
This script handles active lifecycle management and simulates a continuous integration workflow.
- **Fetch & Evaluate**: Retrieves all tickets assigned to the project.
- **Iterative Transitions**: For each ticket, it simulates a developer's lifecycle:
  - `To Do` → `In Progress`
  - `In Progress` → `Code Review`
  - `Code Review` → `Testing`
  - `Testing` → `Done`
- **Dynamic Blocker Handling**: The script has logic to simulate API failures. If a specific ticket (e.g., "Payment Gateway") fails during the `Testing` phase, the script:
  1. Aborts the transition to `Done`.
  2. Applies a `Blocked` label/comment.
  3. Automatically generates a high-priority **Bug Ticket**.
  4. Links the Bug Ticket to the Story using a "Blocks" relationship.
- **Reporting**: Automatically outputs a Markdown file (`status_transition_report.md`) detailing the final state of all manipulated tickets.

## 3. Technology Stack Used
- **Node.js**: Execution environment.
- **Native Fetch API**: Handles all HTTP requests (no external Axios dependencies required).
- **Basic Auth (Base64)**: Authenticates using the user's Atlassian Email and API Token.

## 4. Execution
These scripts are designed to be run locally via standard terminal commands (`node jira_script.js`) and can be integrated into GitHub Actions or Jenkins for broader CI/CD automation.
