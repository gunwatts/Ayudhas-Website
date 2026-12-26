import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

test("homepage 1 • Pro first and free at the end with distinct packages", async ({
  page,
}) => {
  await page.goto("/");
  const links = page.locator("main a.store");
  const base =
    "https://play.google.com/store/apps/details?id=com.gunwatts.lifetracker";
  await expect(links).toHaveCount(3);
  for (const i of [0, 1, 2])
    await expect(links.nth(i)).toHaveAttribute(
      "href",
      base + (i === 2 ? "" : "pro"),
    );
  await expect(page.locator("#pro")).toContainText("One-time purchase");
  await expect(page.locator("#pro")).not.toContainText("daily backups");
});
test("homepage 2 • five working previews and alarm missions", async ({
  page,
}) => {
  await page.goto("/");
  for (const name of ["Tasks", "Time", "Finance", "Panchang", "Alarms"]) {
    const tab = page.getByRole("button", {
      name: "Preview " + name,
      exact: true,
    });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".topline strong")).toHaveText(name);
    await expect(page.locator(".readout")).toHaveCount(3);
  }
  await expect(page.locator("#tools")).toContainText("QR scan");
});
test("homepage 3 • private offline records and backup differences", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#privacy")).toContainText("internet");
  await expect(page.locator("#privacy")).toContainText("password");
  await expect(page.locator(".choices article").last()).toContainText(
    "five recent copies",
  );
  await expect(page.locator(".transfer")).toContainText("import it in Pro");
});
test("homepage 4 • keyboard discovery without revealing the secret", async ({
  page,
}) => {
  await page.goto("/");
  const disclosure = page.locator(".secret summary");
  await disclosure.press("Enter");
  await expect(page.locator(".secret p")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/vows/i);
  await disclosure.press("Space");
  await expect(page.locator(".secret p")).toBeHidden();
});
test("homepage 5 • navigation targets and external tools", async ({ page }) => {
  await page.goto("/");
  for (const id of await page
    .locator('a[href^="#"]')
    .evaluateAll((links) => links.map((l) => l.getAttribute("href")!))) {
    await expect(page.locator(id)).toHaveCount(1);
  }
  await expect(
    page.getByRole("link", { name: "Ayudhas Finance", exact: true }),
  ).toHaveAttribute("href", "https://finance.ayudhas.com");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByText("Features")
    .click();
  await expect(page).toHaveURL(/#tools$/);
});
test("homepage 6 • no clipping from small phones to ultrawide", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [390, 844],
    [430, 932],
    [568, 320],
    [760, 900],
    [768, 1024],
    [844, 390],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    const bad = await page
      .locator(
        ".mast a, .store, .handset, .dock button, .dial, .readout, .toolbox article, .choices article, h1,h2,h3, .footer-col, .contact-form",
      )
      .evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.left < -1 ||
              r.right > innerWidth + 1 ||
              el.scrollWidth > el.clientWidth + 2 ||
              el.scrollHeight > el.clientHeight + 2
            );
          })
          .map((e) => e.className || e.tagName),
      );
    expect(bad, String(width)).toEqual([]);
  }
});
test("homepage 7 • reduced motion keeps previews readable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".pitch")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".sunrise")).toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Preview Tasks" }).click();
  await expect(page.locator(".face")).toHaveCSS("animation-name", "none");
});
test("homepage 8 • large text and landscape navigation", async ({ page }) => {
  await page.setViewportSize({ width: 812, height: 375 });
  await page.goto("/");
  await page.addStyleTag({ content: "html{font-size:125%}" });
  await expect(page.locator(".mast")).toBeVisible();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
  await page.locator(".mast a[href='#contact']").click();
  await expect(page.locator("#contact-title")).toBeInViewport();
  await page.getByLabel("Your name").scrollIntoViewIfNeeded();
  await expect(page.getByLabel("Your name")).toBeInViewport();
});
test("contact form validates, then sends to the API", async ({ page }) => {
  let sent: unknown = null;
  await page.route("**/api/v1/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: '{"status":"received"}',
    });
  });
  await page.goto("/#contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter your name")).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await page.getByLabel("Your name").fill("Asha");
  await page.getByLabel("Email").fill("asha@example.com");
  await page.getByLabel("What is it about?").selectOption("suggestion");
  await page.getByLabel("Message").fill("Please add a habit tracker one day.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status")).toContainText("Message received.");
  expect(sent).toMatchObject({
    name: "Asha",
    email: "asha@example.com",
    topic: "suggestion",
    website: "",
  });
});

test("contact form explains a server failure", async ({ page }) => {
  await page.route("**/api/v1/contact", (route) =>
    route.fulfill({ status: 429, body: "{}" }),
  );
  await page.goto("/#contact");
  await page.getByLabel("Your name").fill("Asha");
  await page.getByLabel("Email").fill("asha@example.com");
  await page.getByLabel("What is it about?").selectOption("bug");
  await page.getByLabel("Message").fill("The widget froze once today.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.locator(".form-error")).toContainText("Too many messages");
});

test("old finance links forward to finance.ayudhas.com, keeping the query", async ({
  page,
}) => {
  await page.route("https://finance.ayudhas.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<h1>finance</h1>",
    }),
  );
  await page.goto("/loans/view/?id=7");
  await page.waitForURL("https://finance.ayudhas.com/loans/view/?id=7");
});

test("SEO files and metadata point at ayudhas.com", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://ayudhas.com/",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /https:\/\/ayudhas\.com\/og\.png/,
  );
  expect(await (await request.get("/robots.txt")).text()).toContain(
    "Sitemap: https://ayudhas.com/sitemap.xml",
  );
  expect(await (await request.get("/sitemap.xml")).text()).toContain(
    "<loc>https://ayudhas.com/</loc>",
  );
  const legacy = await (await request.get("/login/")).text();
  expect(legacy).toContain('content="noindex');
});

test("Solar Vision opens from the menu and shows the live Sun and Moon for a place", async ({
  browser,
  isMobile,
  baseURL,
}) => {
  const ctx = await browser.newContext({
    baseURL,
    ...(isMobile
      ? {
          viewport: { width: 412, height: 915 },
          isMobile: true,
          hasTouch: true,
        }
      : {}),
    geolocation: { latitude: 51.5074, longitude: -0.1278 },
    permissions: ["geolocation"],
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/");
  await page
    .getByRole("link", { name: "Solar Vision", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/solar-vision\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Solar Vision" }),
  ).toBeAttached();
  await expect(page.getByRole("tab", { name: "Rooftop sky" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  // The numbers run without the 3D view: phase, lit fraction, and rise and set times.
  const panel = page.getByRole("complementary", { name: "Live data" });
  await expect(panel).toContainText(/% lit/, { timeout: 20_000 });
  await expect(panel).toContainText("Sunrise");
  await expect(page.locator(".sv-place small")).toContainText(
    "51.51°N 0.13°W",
    { timeout: 20_000 },
  );
  await page.getByRole("tab", { name: "From space" }).click();
  await expect(page.getByRole("tab", { name: "From space" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await ctx.close();
});

test("Solar Vision finds a city by name and shows its local time", async ({
  page,
}) => {
  await page.route("https://nominatim.openstreetmap.org/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          lat: "51.5074",
          lon: "-0.1278",
          name: "London",
          display_name: "London, England, United Kingdom",
          address: {
            city: "London",
            state: "England",
            country: "United Kingdom",
          },
        },
      ]),
    }),
  );
  await page.goto("/solar-vision/");
  await page.locator(".sv-place").click();
  const dialog = page.getByRole("dialog", { name: "Choose a place" });
  await dialog.getByLabel("Or search a city").fill("London");
  await dialog.getByRole("button", { name: "Search" }).click();
  await dialog.getByRole("button", { name: /London/ }).click();
  await expect(page.locator(".sv-place-name")).toHaveText("London");
  await expect(
    page.getByRole("complementary", { name: "Live data" }),
  ).toContainText("Europe/London", { timeout: 20_000 });
  await expect(page.locator(".sv-clock time")).toContainText(/GMT|BST/);
});

test("Solar Vision can pause, rewind and jump to a chosen date and time", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ baseURL, timezoneId: "Asia/Kolkata" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/solar-vision/");
  const status = page.locator(".sv-live");
  const clock = page.locator(".sv-time time");
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(status).toHaveText(/Paused/i);
  const held = await clock.innerText();
  await page.waitForTimeout(1500);
  await expect(clock).toHaveText(held);
  await page.getByRole("button", { name: /^Rewind/ }).click();
  await expect(status).toHaveText(/Rewind/i);
  // Phones keep the date box behind a calendar button.
  const toggle = page.getByRole("button", { name: "Go to a date and time" });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByLabel("Go to date & time").fill("2027-01-01T21:30");
  await expect(status).toHaveText(/Paused/i);
  await expect(clock).toContainText("1 Jan, 2027");
  await expect(clock).toContainText("09:30");
  await page.getByRole("button", { name: "Back to now" }).click();
  await expect(status).toHaveText(/Live/i);
  await ctx.close();
});

test("Solar Vision's full screen hides every control and brings them back", async ({
  page,
}) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/solar-vision/");
  const bars = page.locator(".sv-head, .sv-time");
  await expect(bars.first()).toBeVisible();
  await page.getByRole("button", { name: /Full screen/ }).click();
  await expect(page.locator(".sv-head")).toBeHidden();
  await expect(page.locator(".sv-time")).toBeHidden();
  await page.getByRole("button", { name: "Show the controls again" }).click();
  await expect(page.locator(".sv-head")).toBeVisible();
  await expect(page.locator(".sv-time")).toBeVisible();
});

test("the ceiling view is built from Solar Vision and shows only the sky", async ({
  page,
}) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("/solar-vision/");
  await page.getByRole("button", { name: "Ceiling" }).click();
  const dialog = page.getByRole("dialog", { name: "Ceiling view" });
  await dialog.getByRole("radio", { name: "हिंदी" }).click();
  await dialog.getByLabel("Red night light").check();
  const link = await dialog
    .getByRole("link", { name: "Open ceiling view" })
    .getAttribute("href");
  expect(link).toMatch(
    /\?ceiling&lat=17\.3850&lon=78\.4867&name=Hyderabad[^&]*&tz=Asia%2FKolkata&names=hi&bright=0\.85&red$/,
  );
  await page.goto(link!);
  await expect(page.locator(".sv.sv-ceiling")).toBeVisible();
  await expect(page.locator(".sv-head")).toBeHidden();
  await expect(page.locator(".sv-time")).toBeHidden();
  await expect(page.locator(".sv-canvas")).toHaveCSS("filter", /sepia/);
});

test("Solar Vision in the Ayudhas Pro app uses the app's city and never the device location", async ({
  browser,
  baseURL,
}) => {
  const ctx = await browser.newContext({ baseURL });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => {
    throw e;
  });
  // Stand in for the app's WebView bridge, and watch for anything that could use or send a location.
  await page.addInitScript(() => {
    const w = window as unknown as {
      appMessages: string[];
      geoCalls: number;
      ReactNativeWebView: { postMessage: (m: string) => void };
    };
    w.appMessages = [];
    w.geoCalls = 0;
    w.ReactNativeWebView = {
      postMessage: (m) => {
        w.appMessages.push(JSON.parse(m).type);
      },
    };
    const count = () => {
      w.geoCalls += 1;
    };
    navigator.geolocation.getCurrentPosition = count;
    navigator.geolocation.watchPosition = () => {
      count();
      return 0;
    };
  });
  const lookups: string[] = [];
  page.on("request", (r) => {
    if (/bigdatacloud|nominatim/.test(r.url())) lookups.push(r.url());
  });

  await page.goto(
    "/solar-vision/#app&lat=51.5074&lon=-0.1278&name=London&tz=Europe%2FLondon",
  );
  await expect(page.locator(".sv-place-name")).toHaveText("London");
  await expect(page.locator(".sv-clock time")).toContainText(/GMT|BST/);
  await expect(
    page.getByRole("complementary", { name: "Live data" }),
  ).toContainText("never sent to a server");
  await expect(page.getByRole("button", { name: "Ceiling" })).toHaveCount(0);

  await page.getByRole("button", { name: /Choose another city/ }).click();
  await expect(
    page.getByRole("dialog", { name: "Choose a place" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Close Solar Vision" }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { appMessages: string[] }).appMessages,
    ),
  ).toEqual(["hello", "place", "close"]);

  // The app changes city by changing the fragment.
  await page.evaluate(() => {
    window.location.hash =
      "app&lat=-33.8688&lon=151.2093&name=Sydney&tz=Australia%2FSydney";
  });
  await expect(page.locator(".sv-place-name")).toHaveText("Sydney");
  await expect(page.locator(".sv-clock time")).toContainText(
    /AEST|AEDT|GMT\+1[01]/,
  );

  expect(
    await page.evaluate(
      () => (window as unknown as { geoCalls: number }).geoCalls,
    ),
  ).toBe(0);
  expect(lookups).toEqual([]);
  await ctx.close();
});

test("privacy policies for both apps are published at their Play Store addresses", async ({
  page,
}) => {
  for (const [path, app, pkg] of [
    ["/privacypolicy/ayudhasapp/", "Ayudhas", "com.gunwatts.lifetracker"],
    [
      "/privacypolicy/ayudhaspro/",
      "Ayudhas Pro",
      "com.gunwatts.lifetrackerpro",
    ],
  ]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { level: 1, name: `${app} privacy policy` }),
    ).toBeVisible();
    await expect(page.getByText(pkg, { exact: true })).toBeVisible();
  }
  await page.goto("/privacypolicy/");
  await expect(page.getByRole("link", { name: "Ayudhas Pro" })).toHaveAttribute(
    "href",
    "/privacypolicy/ayudhaspro/",
  );
});
