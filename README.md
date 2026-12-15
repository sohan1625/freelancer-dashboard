# FreelancerOS Dashboard

FreelancerOS helps freelancers manage clients, projects and billing from one workspace. This repository contains the React and TypeScript dashboard. The [Spring Boot API](https://github.com/sohan1625/freelancer-os) runs separately.

## Run locally

Start the [backend](https://github.com/sohan1625/freelancer-os#run-locally) first. Install Node.js 22.12 or newer and npm. From this repository root, run these commands in PowerShell.

~~~powershell
npm ci
$env:VITE_API_BASE_URL = "http://127.0.0.1:8081"
npm run dev
~~~

Open [the dashboard](http://127.0.0.1:8083) and register a local account. Vite requires port 8083. To persist the API URL across sessions, set `VITE_API_BASE_URL=http://127.0.0.1:8081` in `.env.local` and restart Vite. The example environment file defaults to `localhost`. Use the same hostname throughout to keep sessions and OAuth redirects consistent.

## Explore the workspace

| Area | What you can do |
| --- | --- |
| Dashboard | Review collected revenue, outstanding invoices, expenses and active projects. |
| Clients and projects | Maintain client details, track deadlines and share client portal links. |
| Invoices → All invoices | Create one-time invoices, download PDFs and track payments for individual bills. |
| Invoices → Recurring schedules | Schedule weekly, monthly or yearly invoices, change the send time or stop a schedule. |
| Expenses and analytics | Record spending and review financial trends. |
| Settings → Email Integration | Connect or disconnect a Gmail sender for client email. |

Press **Ctrl+K** or **Cmd+K** to search pages and actions. Use the sidebar toggle for more working space.

### Recurring billing and email

A schedule creates a separate invoice each time it runs. Stopping a schedule keeps existing invoices. Times are shown in IST (Asia/Kolkata). The visible schedules page checks for updates every 15 seconds and refreshes on focus. The backend must be running for invoices to be generated.

You can sign in with a personal address and connect a different business Gmail account. Follow the [backend Gmail setup](https://github.com/sohan1625/freelancer-os/blob/main/freelancer-os/GMAIL.md). The local redirect URI is `http://127.0.0.1:8083/settings`. **Send test email** sends a real message to the connected address.

Keep OAuth credentials, encryption keys and database passwords on the server. Values prefixed with `VITE_` are visible to the browser.

## Checks

~~~powershell
npm run lint
npx tsc -p tsconfig.app.json --noEmit
npm test
npm run build
~~~

The build writes to `dist/`. For desktop smoke tests, keep Vite running and use a second terminal with Google Chrome installed.

~~~powershell
node checks/desktop.cjs
node checks/schedules.cjs
~~~

These checks use simulated API responses. The desktop check saves screenshots in the parent directory. The schedule check verifies date rollover, draft preservation and refresh on focus. Neither check verifies real email delivery.
