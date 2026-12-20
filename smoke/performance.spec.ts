import { test, expect } from "@playwright/test";
for (const phone of [false, true]) {
  test(
    "Windowed combo catalog " + (phone ? "phone" : "desktop"),
    async ({ page: p }) => {
      if (phone) await p.setViewportSize({ width: 390, height: 844 });
      await p.goto("/");
      await p.click("#go17");
      if (phone) await p.click("#pick");
      await p.click("[data-category=comboPane]");
      const list = p.locator("#list"),
        cards = list.locator(".recipe");
      for (const rows of [false, true]) {
        if (rows) await p.click("#grid");
        await expect(list.locator(".comboGroup")).toHaveAttribute(
          "data-count",
          "200",
        );
        expect(await cards.count()).toBeLessThan(60);
        await list.locator(".comboGroup").press("End");
        await expect(cards.last()).toBeInViewport();
        await expect(list.locator(".comboGroup")).toHaveCount(0);
        await p.keyboard.press("Home");
        await expect(list.locator(".comboGroup")).toBeInViewport();
        await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
        await expect(list.locator(".comboGroup")).toHaveCount(0);
        await expect(cards.last()).toBeInViewport();
        await p.fill("#cq", "HC502");
        await expect(cards).toHaveCount(1);
        await p.fill("#cq", "");
        await expect(list.locator(".comboGroup")).toBeInViewport();
      }
    },
  );
}
test("Performance overrides survive reload", async ({ page: p }) => {
  await p.goto("/");
  await p.click("#go17");
  await p.click("#openPrefs10");
  await p
    .locator("#cats10")
    .getByText("Performance", { exact: true })
    .first()
    .click({ timeout: 2500 });
  await p.selectOption("#opt-profile", "Performance");
  await expect(p.locator("body")).toHaveClass(/noGlow/);
  await p.selectOption("#opt-glow", "Enabled");
  await p.check("#opt-diagnostics");
  await p.keyboard.press("Escape");
  await p.reload();
  await expect(p.locator("#performanceReadout")).toBeVisible();
  await expect(p.locator("body")).not.toHaveClass(/noGlow/);
  await expect(p.locator("body")).toHaveClass(/noShadows/);
});
test("Independent undo records survive switching hives and reloading", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.click("#go17");
  const slot = p.locator('[data-cell="45"]');
  await p.click("[data-tool=e]");
  await slot.click();
  await expect(slot).toHaveAttribute("aria-label", /Empty/);
  await p.click("#tabs6 [data-op=new]");
  await p.click("[data-tool=q]");
  await slot.click();
  await expect(slot).not.toHaveAttribute("aria-label", /Empty/);
  await expect(p.locator("#saveState")).toHaveAttribute("data-saved", "true");
  await p.reload();
  await p.click("#undo");
  await expect(slot).toHaveAttribute("aria-label", /Empty/);
  await p.click(".doc6:first-child [data-op=switch]");
  await p.click("#undo");
  await expect(slot).not.toHaveAttribute("aria-label", /Empty/);
});
