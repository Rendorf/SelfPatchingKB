export const contributionTypes = [
  "feedback",
  "resource",
  "collaboration",
  "other",
] as const;

export type ContributionType = (typeof contributionTypes)[number];

export type ContributionInput = {
  type: ContributionType;
  message: string;
  name?: string;
  email?: string;
  resourceTitle?: string;
  resourceLink?: string;
  website?: string;
};

type DeliveryEnvironment = Record<string, string | undefined>;

type ValidationResult =
  | { ok: true; value: ContributionInput }
  | { ok: false; message: string };

const typeLabels: Record<ContributionType, string> = {
  feedback: "Feedback on the approach",
  resource: "Suggest a resource",
  collaboration: "Research / collaboration",
  other: "Other",
};

function cleanOptional(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim();
  return cleaned ? cleaned.slice(0, maxLength) : undefined;
}

export function validateContribution(value: unknown): ValidationResult {
  if (!value || typeof value !== "object") {
    return { ok: false, message: "Please complete the form and try again." };
  }

  const input = value as Record<string, unknown>;
  const type = input.type;
  const message = cleanOptional(input.message, 5000);
  const name = cleanOptional(input.name, 120);
  const email = cleanOptional(input.email, 254);
  const resourceTitle = cleanOptional(input.resourceTitle, 240);
  const resourceLink = cleanOptional(input.resourceLink, 1000);
  const website = cleanOptional(input.website, 240);

  if (typeof type !== "string" || !contributionTypes.includes(type as ContributionType)) {
    return { ok: false, message: "Please choose what you would like to share." };
  }

  if (!message || message.length < 3) {
    return { ok: false, message: "Please add a little more detail to your message." };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Please enter a valid email address or leave it blank." };
  }

  if (resourceLink) {
    try {
      const url = new URL(resourceLink);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Unsupported protocol");
    } catch {
      return { ok: false, message: "Please enter a complete resource link beginning with http:// or https://." };
    }
  }

  return {
    ok: true,
    value: {
      type: type as ContributionType,
      message,
      name,
      email,
      resourceTitle,
      resourceLink,
      website,
    },
  };
}

function formatContribution(input: ContributionInput): string {
  return [
    `Type: ${typeLabels[input.type]}`,
    input.name ? `Name: ${input.name}` : "Name: Not provided",
    input.email ? `Email: ${input.email}` : "Email: Not provided",
    input.resourceTitle ? `Resource title: ${input.resourceTitle}` : null,
    input.resourceLink ? `Resource link: ${input.resourceLink}` : null,
    "",
    "Message:",
    input.message,
  ].filter((line): line is string => line !== null).join("\n");
}

export async function deliverContribution(
  input: ContributionInput,
  environment: DeliveryEnvironment = process.env,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const isDevelopment = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV
    || environment.NODE_ENV === "development";
  const provider = environment.CONTRIBUTION_PROVIDER
    ?? (isDevelopment ? "console" : "");
  const content = formatContribution(input);

  if (provider === "console") {
    console.info("[Self-Patching contribution]\n" + content);
    return;
  }

  if (provider !== "resend") {
    throw new Error("Contribution delivery is not configured.");
  }

  const apiKey = environment.RESEND_API_KEY;
  const from = environment.CONTRIBUTION_FROM_EMAIL;
  const recipients = environment.CONTRIBUTION_TO_EMAIL
    ?.split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  if (!apiKey || !from || !recipients?.length) {
    throw new Error("Contribution delivery is incomplete.");
  }

  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: recipients,
      reply_to: input.email,
      subject: `[Self-Patching] ${typeLabels[input.type]}`,
      text: content,
    }),
  });

  if (!response.ok) {
    throw new Error(`Contribution provider returned ${response.status}.`);
  }
}
