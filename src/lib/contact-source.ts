export const CONTACT_SOURCE_VALUES = [
  "chatgpt-ai",
  "google-search",
  "founder-referral",
  "investor-advisor",
  "linkedin",
  "veep-operator",
  "event-podcast",
  "other",
] as const;

export type ContactSourceValue = (typeof CONTACT_SOURCE_VALUES)[number];

export const CONTACT_SOURCE_LABELS: Record<ContactSourceValue, string> = {
  "chatgpt-ai": "ChatGPT / AI assistant",
  "google-search": "Google search",
  "founder-referral": "Founder or peer referral",
  "investor-advisor": "Investor or advisor",
  linkedin: "LinkedIn",
  "veep-operator": "Veep operating partner",
  "event-podcast": "Event or podcast",
  other: "Other",
};

export const CONTACT_SOURCE_OPTIONS = CONTACT_SOURCE_VALUES.map((value) => ({
  value,
  label: CONTACT_SOURCE_LABELS[value],
}));

export function isContactSourceValue(value: unknown): value is ContactSourceValue {
  return typeof value === "string" && (CONTACT_SOURCE_VALUES as readonly string[]).includes(value);
}
