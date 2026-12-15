const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({channel: "chrome", headless: true});
  try {
    const page = await browser.newPage({viewport: {width: 1320, height: 860}});
    page.setDefaultTimeout(6000);
    await page.addInitScript(() => sessionStorage.setItem("signedIn", "1"));
    const client = {id: 1, name: "Studio North", email: "studio@example.com"};
    let nextRunDate = "2026-12-15";
    await page.route("**/api/**", route => {
      const path = new URL(route.request().url()).pathname;
      const data = {
        "/api/auth/refresh": {accessToken: "fixture"},
        "/api/settings/profile": {name: "Alex"},
        "/api/settings/gmail": {configured: true, email: "alex@example.com"},
        "/api/clients": [client],
        "/api/clients/invoices": [],
        "/api/recurring-invoices": [{id:1, client, active:true, frequency:"MONTHLY",
          amount:5000, scheduledTime:"22:10:00", description:"Monthly retainer", nextRunDate}]
      };
      return route.fulfill({json: data[path] ?? {}});
    });
    await page.goto("http://127.0.0.1:8083/recurring-invoices");
    await page.getByText(/15 Dec 2026/).waitFor();
    await page.getByText("New schedule").click();
    const amount = page.getByPlaceholder("5000");
    await amount.fill("7500");
    nextRunDate = "2027-01-15";
    await page.getByText(/15 Jan 2027/).waitFor({timeout: 20000});
    assert.equal(await amount.inputValue(), "7500");
    await page.getByText("Close form").click();
    nextRunDate = "2027-02-15";
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await page.getByText(/15 Feb 2027/).waitFor();
    await page.getByText("All invoices", {exact:true}).click();
    await page.getByText("New Invoice",{exact:true}).waitFor();
    await page.getByText("Recurring schedules",{exact:true}).click();
    await page.getByText(/15 Feb 2027/).waitFor();
    console.log("Passed rollover, draft preservation, focus refresh and invoice navigation");
  } finally {
    await browser.close();
  }
})();
