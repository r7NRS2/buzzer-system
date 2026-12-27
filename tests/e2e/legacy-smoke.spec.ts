import { test, expect } from "@playwright/test";
test("legacy client, login, account and judge pages remain reachable", async ({ page }) => {
  for (const path of ["/", "/login", "/account", "/admin", "/master.html", "/health"]) {
    const response = await page.goto(path);
    expect(response?.ok(), `${path} should respond successfully`).toBeTruthy();
  }
});
