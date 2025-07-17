// jobs/alertScheduler.js
const cron = require("node-cron");
const { generateAlerts } = require("../services/alertService");

const task = cron.schedule("0 * * * *", async () => {
  try {
    console.log("[Cron] Running hourly alert generation...");
    const alerts = await generateAlerts();
    console.log(`[Cron] Created ${alerts.length} new alerts`);
  } catch (err) {
    console.error("[Cron] Failed to generate alerts:", err);
  }
});

module.exports = task;