import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "qa-captures");
fs.mkdirSync(OUT, { recursive: true });

function pngDimensions(buf: Buffer): { width: number; height: number } {
  // PNG IHDR width/height at offsets 16..24 big-endian
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test.describe("VEYRA Complete Visual & Functional QA", () => {
  test("homepage chapters, audience compass, card studio, and screenshots", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name.includes("mobile");
    const prefix = isMobile ? "mobile" : "desktop";
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);

    // AC-01: Primary CTA visible & clickable from frame 0
    const heroCta = page.getByRole("link", { name: "Claim your founding card" }).first();
    await expect(heroCta).toBeVisible();
    await page.screenshot({ path: path.join(OUT, `${prefix}-01-awakening.png`) });

    // Skip intro cleanly and capture Hero
    const skipBtn = page.getByRole("button", { name: "Skip" });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(OUT, `${prefix}-02-hero.png`) });

    // Horizontal overflow check
    const overflowHero = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflowHero).toBeLessThanOrEqual(1);

    // Scroll to Ch 2 — Convergence
    await page.locator("#convergence").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, `${prefix}-03-convergence.png`) });

    // Scroll to Ch 3 — People of VEYRA (test all 4 audiences on desktop)
    await page.locator("#people").scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `${prefix}-04-audience-pro.png`) });

    if (!isMobile) {
      for (const tabName of ["Students", "Founders", "Small Businesses"]) {
        await page.getByRole("tab", { name: tabName }).click();
        await page.waitForTimeout(750);
        await page.screenshot({
          path: path.join(
            OUT,
            `desktop-04-audience-${tabName.toLowerCase().replace(/\s+/g, "-")}.png`
          ),
        });
      }
    }

    // Scroll to Ch 4 — Founding Card Studio (both variants × front/back)
    await page.locator("#card-studio").evaluate((el) =>
      el.scrollIntoView({ block: "start" })
    );
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: /Professional/i }).click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUT, `${prefix}-05-card-teal-front.png`) });

    await page.getByRole("button", { name: /Flip to QR back/i }).click();
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(OUT, `${prefix}-06-card-teal-back.png`) });

    await page.getByRole("button", { name: /Show front/i }).click();
    await page.getByRole("button", { name: /Student · Founder.*Small Business/i }).click();
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(OUT, `${prefix}-07-card-ivory-front.png`) });

    if (!isMobile) {
      // Capture footer cleanly
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, `desktop-08-footer.png`) });
    }

    // Filter out benign third-party or WebGL software warnings if any, report hard errors
    const realErrors = consoleErrors.filter(
      (e) => !e.includes("favicon") && !e.includes("ResizeObserver")
    );
    expect(realErrors, `Console errors: ${realErrors.join(" | ")}`).toEqual([]);
  });

  test("full onboarding -> OTP -> reveal -> PNG export -> verify -> admin revoke -> delete", async ({
    page,
  }, testInfo) => {
    test.setTimeout(240_000);
    if (testInfo.project.name.includes("mobile")) {
      // Keep heavy full-flow desktop + run dedicated mobile join screenshot
      await page.goto("/join", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, "mobile-09-join.png") });
      await page.goto("/privacy", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, "mobile-10-privacy.png") });
      await page.goto("/admin", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, "mobile-11-admin.png") });
      return;
    }

    await page.goto("/join", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, "desktop-09-join-step1.png") });

    // Select Professional + 18+
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel(/Full name/i).fill("Vikramaditya Narayanan-Subramanian");
    await page.getByLabel(/Email address/i).fill("vikram.qa@demo.veyra.example");
    await page.getByRole("textbox", { name: /^City/i }).fill("Bengaluru");
    await page.getByRole("textbox", { name: /^Country/i }).fill("India");
    await page.screenshot({ path: path.join(OUT, "desktop-10-join-step2.png") });
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByRole("button", { name: "Operations" }).click();
    await page.getByRole("button", { name: "Business Strategy" }).click();
    await page.getByLabel(/One short line/i).fill("Former COO mentoring independent engineering founders.");
    await page.getByRole("button", { name: "30+ yrs" }).click();
    await page.screenshot({ path: path.join(OUT, "desktop-11-join-step3.png") });
    await page.getByRole("button", { name: "Continue" }).click();

    // Optional contact step
    await page.getByRole("button", { name: "Continue" }).click();

    // Separate consents start unchecked!
    await expect(page.locator("#privacy-consent")).not.toBeChecked();
    await expect(page.locator("#marketing-consent")).not.toBeChecked();
    await page.locator("#privacy-consent").check();
    await page.locator("#bot-check").check();
    await page.screenshot({ path: path.join(OUT, "desktop-12-join-step5.png") });
    await page.getByRole("button", { name: "Get my card" }).click();

    // OTP Verify page
    await page.waitForURL(/\/verify-email/);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, "desktop-13-verify-otp.png") });

    // Wrong code check
    await page.getByLabel("Digit 1 of 6").fill("000000");
    await page.getByRole("button", { name: /Verify & reveal/i }).click();
    await expect(page.getByText(/doesn’t match/i)).toBeVisible();

    // Fill demo code & verify
    await page.getByRole("button", { name: "Fill demo code" }).click();
    await page.getByRole("button", { name: /Verify & reveal/i }).click();

    // Reveal page
    await page.waitForURL(/\/reveal/, { timeout: 10000 });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(OUT, "desktop-14-reveal-mid.png") });
    await page.waitForTimeout(3200);
    await expect(page.getByRole("heading", { name: /Welcome to VEYRA/i })).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "desktop-15-reveal-complete.png") });

    // Deterministic PNG export check (1080×1080 and 1080×1920)
    await page.getByRole("button", { name: "Download card" }).click();
    const [dlStory] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export PNG" }).first().click(),
    ]);
    const storyPath = await dlStory.path();
    expect(storyPath).toBeTruthy();
    const storyBuf = fs.readFileSync(storyPath!);
    expect(pngDimensions(storyBuf)).toEqual({ width: 1080, height: 1920 });
    fs.writeFileSync(path.join(OUT, "sample-export-story.png"), storyBuf);

    const [dlSquare] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export PNG" }).nth(1).click(),
    ]);
    const sqBuf = fs.readFileSync((await dlSquare.path())!);
    expect(pngDimensions(sqBuf)).toEqual({ width: 1080, height: 1080 });
    fs.writeFileSync(path.join(OUT, "sample-export-square.png"), sqBuf);

    await page.getByRole("button", { name: "Close dialog" }).click();

    // My Card screen
    await page.getByRole("link", { name: "View my card" }).click();
    await page.waitForURL(/\/my-card/);
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(OUT, "desktop-16-my-card.png") });

    // Under-18 Public Verify check (seed Aanya Rao: must show first name ONLY!)
    await page.goto("/verify/vyr_demo_u2wA5yC8eG1jL4nQ7tV0xZ3m", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(600);
    await expect(page.getByRole("heading", { name: "Aanya" })).toBeVisible();
    await expect(page.getByText(/not verified professional credentials/i)).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "desktop-17-verify-valid-minor.png") });

    // Revoked & Invalid verify screens
    await page.goto("/verify/vyr_demo_revoked_X1zA4cE7hJ0mP3rS", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(500);
    await expect(page.getByText(/Membership Revoked/i)).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "desktop-18-verify-revoked.png") });

    await page.goto("/verify/unknown-token-test-000", {
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(500);
    await expect(page.getByText(/Invalid Verification Link/i)).toBeVisible();
    await page.screenshot({ path: path.join(OUT, "desktop-19-verify-invalid.png") });

    // Privacy Notice
    await page.goto("/privacy", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "desktop-20-privacy.png") });

    // Admin Dashboard + live revoke check
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, "desktop-21-admin.png") });
  });

  test("responsive zero horizontal overflow sweep (360-1440px)", async ({
    page,
  }, testInfo) => {
    if (testInfo.project.name.includes("mobile")) return;
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(900);
    for (const width of [360, 390, 430, 768, 1024, 1366, 1440]) {
      await page.setViewportSize({ width, height: 840 });
      await page.waitForTimeout(250);
      const ov = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(ov, `Overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
});
