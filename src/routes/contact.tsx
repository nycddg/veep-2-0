import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { PageHero } from "@/components/site/PageHero";
import { Check, Loader2 } from "lucide-react";
import { submitContactInquiry } from "@/lib/wix-contact.functions";
import { CONTACT_SOURCE_OPTIONS, CONTACT_SOURCE_VALUES } from "@/lib/contact-source";
import { ogImageMeta } from "@/lib/seo";

const searchSchema = z.object({
  // Optional so the canonical /contact URL does not 307-redirect to add a
  // default search param. Absent intent is treated as "call".
  intent: z.string().optional(),
  outcome: z.string().optional(),
});

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Veep" },
      { name: "description", content: "Bring Veep the job that matters most. Reply within one business day. Operating engagements scoped in 72 hours and started in under 10 days." },
      { property: "og:title", content: "Contact | Veep" },
      { property: "og:description", content: "Bring Veep the job that matters most. Reply within one business day. Operating engagements scoped in 72 hours and started in under 10 days." },
      { property: "og:url", content: "https://www.veep.work/contact" },
      ...ogImageMeta(),
    ],
    links: [{ rel: "canonical", href: "https://www.veep.work/contact" }],
  }),
  validateSearch: searchSchema,
  component: Page,
});

const outcomeLabels: Record<string, string> = {
  "close-the-raise": "Close the raise",
  "fix-the-forecast": "Fix the forecast",
  "integrate-the-acquisition": "Integrate the acquisition",
  "unblock-gtm": "Unblock GTM",
  "ship-the-platform": "Ship the platform",
  "expand-margins": "Expand margins",
  "cover-the-seat": "Cover the seat",
  "prep-for-exit": "Prep for exit",
};

function Page() {
  const { intent, outcome } = Route.useSearch();
  const isAudit = intent === "audit";
  const preselected = outcome ? outcomeLabels[outcome] ?? outcome : undefined;
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const successHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    if (submitted) successHeadingRef.current?.focus();
  }, [submitted]);

  const contactSchema = z.object({
    name: z.string().trim().min(1, "Please enter your name.").max(100),
    email: z.string().trim().email("Please enter a valid email.").max(255),
    context: z.string().trim().min(1, "Please describe what needs to move.").max(2000),
    company: z.string().trim().max(200).optional(),
    role: z.string().trim().max(200).optional(),
    timing: z.string().trim().max(50).optional(),
    source: z.enum(CONTACT_SOURCE_VALUES).optional().or(z.literal("")),
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setErrors({});
    setSubmitError(null);

    const fd = new FormData(e.currentTarget);
    // Honeypot: real users leave this blank. Bots fill every field.
    if ((fd.get("company_website") as string)?.trim()) {
      setSubmitted(true);
      return;
    }
    const parsed = contactSchema.safeParse({
      name: fd.get("name"),
      email: fd.get("email"),
      context: fd.get("context"),
      company: fd.get("company") ?? undefined,
      role: fd.get("role") ?? undefined,
      timing: fd.get("timing") ?? undefined,
      source: fd.get("source") ?? undefined,
    });
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      // Focus the first invalid field for keyboard/screen-reader users.
      const firstKey = Object.keys(fieldErrors)[0];
      if (firstKey) {
        const el = e.currentTarget.elements.namedItem(firstKey) as HTMLElement | null;
        el?.focus();
      }
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    try {
      await submitContactInquiry({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          message: parsed.data.context,
          company: parsed.data.company ?? "",
          role: parsed.data.role ?? "",
          timing: parsed.data.timing ?? "",
          source: parsed.data.source || undefined,
          intent: isAudit ? "audit" : "call",
          outcome: preselected ?? "",
        },
      });
      setSubmitted(true);
    } catch (err) {
      console.error("Contact form submission failed:", err);
      setSubmitError("Something went wrong sending your message. Email hey@veep.work or try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <>
      <PageHero
        eyebrow={isAudit ? "Capacity audit" : "Bring us the job"}
        title={isAudit ? "Find portfolio gaps before they become urgent." : "What move needs to happen next?"}
        sub={
          isAudit
            ? "A 2 to 3 week audit mapping leadership, functional, and workflow capacity across your portfolio, with recommended coverage by company."
            : "30-minute founder call. Reply within one business day. Operating engagements scoped in 72 hours and started in under 10 days."
        }
        primaryLabel={isAudit ? "Request the audit" : "Send inquiry"}
        primaryTo="/contact"
        primaryHash="contact-form"
        secondaryLabel="See how it works"
        secondaryTo="/"
        secondaryHash="how"
      />

      <section id="contact-form" className="bg-surface-raised py-14 sm:py-16 md:py-28 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-10 lg:gap-14">
            {/* Left: promise */}
            <div className="lg:col-span-2 space-y-8">
              <div className="eyebrow">
                {isAudit ? "What the audit delivers" : "What happens next"}
              </div>
              <ul className="space-y-4">
                {(isAudit
                  ? [
                      "Portfolio-wide operating capacity map",
                      "Finance, GTM, ops, product, tech, and people assessment",
                      "Recommended mandate shape per company",
                      "Emergency interim coverage path",
                    ]
                  : [
                      "Reply within 1 business day",
                      "30-minute scoping call with a Veep founder",
                      "Written scope and lead partner recommendation within 72 hours",
                    ]
                ).map((i, idx) => (
                  <li key={i} className="flex items-baseline gap-4">
                    <span className="font-mono text-sm text-accent w-6 shrink-0 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-cream/85 text-base leading-relaxed">{i}</span>
                  </li>
                ))}
              </ul>
              {preselected && (
                <div className="rounded-[6px] bg-accent/5 p-4 light:bg-foreground/5">
                  <div className="eyebrow">
                    Outcome
                  </div>
                  <div className="mt-2 text-cream font-medium">{preselected}</div>
                </div>
              )}
            </div>

            {/* Right: form */}
            <div className="lg:col-span-3">
              {submitted ? (
                <div
                  className="py-8 sm:py-10 text-center"
                  role="status"
                  aria-live="polite"
                >
                  <Check strokeWidth={2.5} className="mx-auto h-8 w-8 text-accent" />
                  <h3
                    ref={successHeadingRef}
                    tabIndex={-1}
                    className="mt-6 font-serif font-medium text-xl text-cream tracking-tight focus:outline-none"
                  >
                    Received. We'll be in touch.
                  </h3>
                  <p className="mt-3 text-cream/80 text-sm">
                    A Veep partner will follow up within one business day.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-describedby={submitError ? "contact-form-error" : undefined}
                  className="glass-card rounded-[6px] p-5 sm:p-8 grid gap-5"
                >
                  {/* Honeypot — hidden from users and screen readers */}
                  <div aria-hidden="true" className="hidden">
                    <label>
                      Company website
                      <input
                        type="text"
                        name="company_website"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </label>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field label="Name" required error={errors.name} errorId="err-name">
                      <input
                        required
                        name="name"
                        maxLength={100}
                        autoComplete="name"
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={errors.name ? "err-name" : undefined}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Work email" required error={errors.email} errorId="err-email">
                      <input
                        required
                        type="email"
                        name="email"
                        maxLength={255}
                        autoComplete="email"
                        aria-invalid={errors.email ? true : undefined}
                        aria-describedby={errors.email ? "err-email" : undefined}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                  <Field
                    label={isAudit ? "Portfolio size or context" : "What outcome needs to move next?"}
                    required
                    error={errors.context}
                    errorId="err-context"
                  >
                    <textarea
                      required
                      name="context"
                      rows={5}
                      maxLength={2000}
                      defaultValue={preselected ? `Interested in: ${preselected}\n\n` : ""}
                      aria-invalid={errors.context ? true : undefined}
                      aria-describedby={errors.context ? "err-context" : undefined}
                      className={inputCls}
                    />
                  </Field>
                  <details className="text-sm text-cream/80">
                    <summary className="cursor-pointer hover:text-cream transition list-none marker:hidden select-none inline-flex items-center gap-2 min-h-11">
                      <span aria-hidden className="text-cream/50">+</span>
                      Add company, role, or timing (optional)
                    </summary>
                    <div className="mt-4 grid gap-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <Field label="Company"><input name="company" maxLength={200} autoComplete="organization" className={inputCls} /></Field>
                        <Field label="Role"><input name="role" maxLength={200} autoComplete="organization-title" className={inputCls} /></Field>
                      </div>
                      <Field label="Timing">
                        <select name="timing" className={inputCls} defaultValue="now">
                          <option value="now">Immediate, start in weeks</option>
                          <option value="30-60">Inside 30 to 60 days</option>
                          <option value="90">Inside 90 days</option>
                          <option value="explore">Exploring</option>
                        </select>
                      </Field>
                      <Field label="How did you hear about Veep?">
                        <select name="source" className={inputCls} defaultValue="">
                          <option value="">Select one (optional)</option>
                          {CONTACT_SOURCE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </details>
                  {submitError && (
                    <p
                      id="contact-form-error"
                      role="alert"
                      className="text-sm text-accent-coral bg-accent-coral/10 rounded-[6px] px-4 py-3"
                    >
                      {submitError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="motion-cta cta-accent mt-2 rounded-[6px] whitespace-nowrap px-7 py-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-11 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <><Loader2 className="h-4 w-4 animate-spin" />Sending…</>
                    ) : (
                      isAudit ? "Request the audit" : "Send inquiry"
                    )}
                  </button>
                  <p className="text-xs text-stone-soft">
                    By submitting, you agree to be contacted by Veep about your inquiry.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

const inputCls =
  "motion-field w-full rounded-[6px] border border-white/12 bg-white/[0.03] px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60 aria-invalid:border-accent-coral aria-invalid:ring-1 aria-invalid:ring-accent-coral/40 min-h-11";

function Field({
  label,
  required,
  error,
  errorId,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  errorId?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mono-label">
        {label}{required && " *"}
      </span>
      <div className="mt-2">{children}</div>
      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-accent-coral">
          {error}
        </p>
      )}
    </label>
  );
}
