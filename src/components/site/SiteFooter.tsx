import { Link } from "@tanstack/react-router";
import wordmarkWhite from "@/assets/veep-wordmark-white.png.asset.json";
import wordmarkNavy from "@/assets/veep-wordmark-navy.png.asset.json";

type FooterLink =
  | { kind: "hash"; hash: string; label: string }
  | {
      kind: "route";
      to: "/pricing" | "/faq" | "/contact" | "/privacy" | "/terms" | "/join" | "/about" | "/for-portfolios" | "/agent-teams" | "/feeds";
      label: string;
    }
  | { kind: "href"; href: string; label: string };

const cols: readonly { title: string; links: readonly FooterLink[] }[] = [
  {
    title: "Explore",
    links: [
      { kind: "hash", hash: "how", label: "How It Works" },
      { kind: "hash", hash: "offer", label: "Engagements" },
      { kind: "hash", hash: "proof", label: "Proof" },
      { kind: "hash", hash: "faq", label: "Straight Answers" },
      { kind: "route", to: "/feeds", label: "Feeds" },
    ],
  },
  {
    title: "Details",
    links: [
      { kind: "route", to: "/about", label: "About" },
      { kind: "route", to: "/for-portfolios", label: "For Funds" },
      { kind: "route", to: "/pricing", label: "Pricing" },
      { kind: "route", to: "/agent-teams", label: "Agent Teams" },
      { kind: "route", to: "/faq", label: "Full FAQ" },
      { kind: "route", to: "/contact", label: "Contact" },
      { kind: "href", href: "https://www.linkedin.com/company/veep/", label: "LinkedIn" },
    ],
  },
  {
    title: "Operators",
    links: [
      { kind: "route", to: "/join", label: "Join Veep" },
    ],
  },
  {
    title: "Legal",
    links: [
      { kind: "route", to: "/privacy", label: "Privacy Policy" },
      { kind: "route", to: "/terms", label: "Terms of Service" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-background text-cream">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-9 md:gap-5">
          <div className="col-span-2 md:col-span-4">
            <Link to="/" viewTransition className="flex items-center" aria-label="Veep home">
              <img src={wordmarkWhite.url} alt="Veep wordmark" loading="lazy" decoding="async" className="h-6 w-auto block light:hidden" />
              <img src={wordmarkNavy.url} alt="Veep wordmark" loading="lazy" decoding="async" className="h-6 w-auto hidden light:block" />
            </Link>
            <p className="mt-5 text-base text-cream/85 max-w-[20.4rem] leading-relaxed">
              Run today's business. Build what's next. Stand up to tomorrow's scrutiny.
            </p>
              <a
                href="mailto:hey@veep.work"
                className="motion-link mt-6 inline-block text-lg text-cream hover:text-accent underline underline-offset-8 hover:underline-offset-4 decoration-white/25 hover:decoration-accent"
              >
              hey@veep.work
            </a>
          </div>
          {cols.map((c, i) => (
            <div key={c.title} className={`min-w-0 md:col-span-2 ${i === 0 ? 'md:pl-6 lg:pl-8' : ''}`}>
              <div className="mono-label text-cream/70">
                {c.title}
              </div>
              {/* 44px link rows (a11y target size); mt trimmed so the column
                  rhythm reads the same as the old 20px rows + space-y. */}
              <ul className="mt-1.5 md:mt-2">
                {c.links.map((l) => (
                  <li key={l.label}>
                     {l.kind === "hash" ? (
                      <Link to="/" hash={l.hash} activeOptions={{ includeHash: true }} className="group motion-link inline-flex items-center min-h-11 text-sm text-cream/90 hover:text-cream">
                        <span className="motion-underline">{l.label}</span>
                      </Link>
                    ) : l.kind === "href" ? (
                      <a
                        href={l.href}
                        {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="group motion-link inline-flex items-center min-h-11 text-sm text-cream/90 hover:text-cream"
                      >
                        <span className="motion-underline">{l.label}</span>
                        {l.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    ) : (
                      <Link to={l.to} viewTransition className="group motion-link inline-flex items-center min-h-11 text-sm text-cream/90 hover:text-cream">
                        <span className="motion-underline">{l.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 md:mt-12 pt-5 border-t border-white/10 flex flex-col-reverse md:flex-row md:items-center justify-between gap-2 md:gap-3 text-xs leading-relaxed text-cream/70">
          <div className="text-balance">© {new Date().getFullYear()}&nbsp;The Veep Group,&nbsp;LLC. All rights reserved.</div>
          <div className="text-balance">Operate like a market leader without an institutional backer.</div>
        </div>
      </div>
    </footer>
  );
}
