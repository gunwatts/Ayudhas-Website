import Link from "next/link";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { Logo } from "@/components/logo";
import { DayPreview, Icon } from "@/components/day-preview";
import { Dawn } from "@/components/dawn";
import { SITE } from "@/content/site";
import "./scenes.css";
import "./home.css";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "Ayudhas",
      url: SITE.url,
      logo: `${SITE.url}/icon.svg`,
      email: SITE.email,
    },
    { "@type": "WebSite", name: "Ayudhas", url: SITE.url },
    {
      "@type": "MobileApplication",
      name: "Ayudhas",
      operatingSystem: "Android",
      applicationCategory: "ProductivityApplication",
      installUrl: SITE.playUrl,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@type": "MobileApplication",
      name: "Ayudhas Pro",
      operatingSystem: "Android",
      applicationCategory: "ProductivityApplication",
      installUrl: SITE.proPlayUrl,
    },
  ],
};

const features = [
  [
    "Alarms",
    "Wake with the sun",
    "Follow sunrise or sunset in your city, or set a fixed time. Choose music, gradual volume and vibration. Try a QR scan, photo match, maths, typing, memory, steps or shakes to dismiss the alarm.",
  ],
  [
    "Tasks",
    "Keep a routine",
    "Plan a single task or repeat it daily, weekly or monthly. Mark it done or snooze from a reminder. Review your calendar, streaks and Dedication Score.",
  ],
  [
    "Time",
    "See where time goes",
    "Start a timer from a home screen widget, correct a missed start and compare activities across dates. A stopwatch, countdown and world clocks are built in.",
  ],
  [
    "Finance",
    "Know what’s left",
    "Log income and expenses, review account balances and plan budgets. Track loans, EMIs and repayments alongside business records, even offline.",
  ],
  [
    "Panchang",
    "Read the sky",
    "See tithi, nakshatra, lunar phases and rise and set times offline in an Indian time zone. Tap the Moon for live 3D Solar Vision with internet access.",
  ],
  [
    "Water",
    "Remember the little things",
    "Set water reminders, check your daily intake and jot down a quick note while it’s still fresh. Rearrange the tabs to put your most-used tools first.",
  ],
] as const;

function StoreLink({ free = false }: { free?: boolean }) {
  return (
    <a className="store" href={free ? SITE.playUrl : SITE.proPlayUrl}>
      <svg
        width="21"
        height="23"
        viewBox="0 0 22 24"
        aria-hidden
        fill="currentColor"
      >
        <path d="M1 2v20l10-10ZM2.5 1l10 10 3-3ZM2.5 23l10-10 3 3ZM13.5 12l3.4 3.3 4-2.3q1-1 0-2l-4-2.3Z" />
      </svg>
      {free ? "Get Ayudhas" : "Get Ayudhas Pro"} on Google Play
    </a>
  );
}

export default function Home() {
  return (
    <div className="home" id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main">
        <section id="pro" className="opening">
          <Dawn />
          <header className="wrap mast">
            <a href="#top" className="brand">
              <Logo size={38} />
              Ayudhas
            </a>
            <nav aria-label="Main">
              <a href="#tools">Features</a>
              <a href="#privacy">Privacy</a>
              <Link href="/solar-vision/">Solar Vision</Link>
              <a href="#contact">Contact</a>
            </nav>
            <a className="buy" href={SITE.proPlayUrl}>
              Get Pro{" "}
              <svg aria-hidden width="15" height="15" viewBox="0 0 16 16">
                <path
                  d="M3 13 13 3M4 3h9v9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
            </a>
          </header>
          <div className="wrap intro">
            <div className="pitch">
              <div className="kicker">
                <Icon name="Sun" /> Ayudhas Pro
              </div>
              <h1>
                Your day, <br />
                <em>in one place.</em>
              </h1>
              <p>
                Wake up with the sun, plan your tasks and see where your time
                and money go. Your everyday tools work offline on Android.
              </p>
              <StoreLink />
              <div className="terms">
                One-time purchase <span>·</span> No ads <span>·</span> No
                subscription
              </div>
            </div>
            <DayPreview />
          </div>
        </section>
        <section id="tools" className="paper">
          <div className="wrap pad">
            <div className="kicker">Inside Ayudhas Pro</div>
            <h2>
              From your first alarm <em>to your last note.</em>
            </h2>
            <div className="toolbox">
              {features.map(([icon, title, description]) => (
                <article key={icon}>
                  <Icon name={icon} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                  {icon === "Panchang" && (
                    <Link href="/solar-vision/">Explore Solar Vision</Link>
                  )}
                </article>
              ))}
            </div>
            <details className="secret">
              <summary>One more thing to discover</summary>
              <p>
                There’s a hidden feature in Ayudhas Pro. Explore the app to
                uncover it, then choose when to show or hide it.
              </p>
            </details>
          </div>
        </section>
        <section id="privacy" className="private">
          <div className="wrap pad duo">
            <div>
              <div className="kicker">
                <Icon name="Lock" /> Privacy
              </div>
              <h2>
                Your finances <em>stay on your phone.</em>
              </h2>
              <p>
                Track your spending without signing in or linking a bank
                account. Your entries stay on your device. Live Solar Vision
                uses the internet to load its sky view.
              </p>
              <Link href="/privacypolicy/ayudhaspro/">
                Read the Pro privacy policy
              </Link>
            </div>
            <div className="vault">
              <Icon name="Backup" />
              <h3>Take your records with you</h3>
              <p>
                Export a full backup, protect it with a password and save it
                somewhere safe. Restore the file when you change phones. Keep
                the password safe too, because we can’t recover it.
              </p>
            </div>
          </div>
        </section>
        <section id="editions" className="paper">
          <div className="wrap pad">
            <div className="kicker">Choose your edition</div>
            <h2>
              Pay once. <em>Keep the tools.</em>
            </h2>
            <div className="choices">
              <article>
                <h3>Ayudhas Pro</h3>
                <p>
                  Get the full set of everyday tools plus alarms that follow the
                  sun, live Solar Vision inside Panchang and a hidden extra.
                  Google Play shows your local one-time price.
                </p>
                <StoreLink />
              </article>
              <article>
                <h3>Ayudhas · Free</h3>
                <p>
                  Prefer to start free? Keep tasks, time tracking, finances,
                  fixed-time alarms, offline Panchang and optional daily backups
                  with five recent copies. Formerly Life Tracker.
                </p>
                <StoreLink free />
              </article>
            </div>
            <p className="transfer">
              Moving to Pro? Export a password-protected backup from Ayudhas and
              import it in Pro. Installing Pro alone won’t copy your data.
            </p>
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
