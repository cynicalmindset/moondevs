const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    p = await b.newPage({ viewport: { width: 1360, height: 900 } });
  p.setDefaultTimeout(7000);
  await p.goto("http://localhost:3210", { timeout: 60000 });
  await p.waitForTimeout(1600);
  console.log((await p.locator("body").innerText()).slice(0, 400));
  await p.screenshot({ path: ".next/test.png" });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(600);
  await p.screenshot({ path: ".next/mobile.png" });
  const click = (t) => p.getByText(t, { exact: true }).first().click();
  await p.mouse.move(300, 340);
  await p.mouse.down();
  await p.mouse.move(90, 340, { steps: 12 });
  await p.mouse.up();
  await p.locator(".feature h2").getByText("The Quiet North").waitFor();
  await p.mouse.wheel(0, 900);
  await p.waitForFunction(() => scrollY > 300);
  await p.locator(".feature h2").getByText("The Quiet North").waitFor();
  await p.locator("#releases .card").first().waitFor();
  await p.locator("#releases").getByText("Upcoming", { exact: true }).click();
  await p
    .locator("#releases")
    .getByText("All releases", { exact: true })
    .click();
  await click("New release");
  await p.locator("form select").first().selectOption("Berlin");
  await p.locator("input[type=text]").fill("Demo");
  await click("Create release");
  await p.locator("#releases .card").filter({ hasText: "Demo" }).waitFor();
  await p.reload();
  await click("Releases");
  await p
    .locator("#releases .card")
    .filter({ hasText: "Demo" })
    .first()
    .click();
  await p.keyboard.press("Escape");
  await click("Calendar");
  await p.waitForTimeout(850);
  await p.screenshot({ path: ".next/cal.png" });
  await p.locator(".agenda button").filter({ hasText: "Demo" }).click();
  await p.locator("dialog[open]").waitFor();

  await p.keyboard.press("Escape");
  for (const part of [0, 0.46, 1]) {
    await p.evaluate((part) => {
      const el = document.querySelector(".md-track");
      window.scrollTo({
        top:
          scrollY +
          el.getBoundingClientRect().top +
          part * (el.offsetHeight - innerHeight),
        behavior: "instant",
      });
    }, part);
    await p.waitForTimeout(500);
    await p.screenshot({ path: ".next/p" + part + ".jpg" });
  }

  await p.getByLabel("Open navigation").click();
  await p.locator(".md-menu").getByText("Client feedback").click();
  await p.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#feedback").getBoundingClientRect().top,
      ) < 10,
  );
  await p
    .locator(".md-results blockquote")
    .getByText(/Minimatch/)
    .waitFor();
  await p.goto("http://localhost:3210/moondevs");
  await p.waitForTimeout(800);
  await p.getByLabel("Open navigation").click();
  await p.getByLabel("Close navigation").click();
  console.log("passed");
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
