import { deliverContribution, validateContribution } from "@/lib/contributions";

const JSON_HEADERS = { "Content-Type": "application/json" };

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) {
    return Response.json(
      { ok: false, message: "That message is too long. Please shorten it and try again." },
      { status: 413, headers: JSON_HEADERS },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, message: "The form could not be read. Please try again." },
      { status: 400, headers: JSON_HEADERS },
    );
  }

  const result = validateContribution(body);
  if (!result.ok) {
    return Response.json(
      { ok: false, message: result.message },
      { status: 400, headers: JSON_HEADERS },
    );
  }

  // A filled honeypot is accepted without forwarding its contents. This keeps
  // automated spam out of the delivery provider without tracking visitors.
  if (result.value.website) {
    return Response.json({ ok: true }, { headers: JSON_HEADERS });
  }

  try {
    await deliverContribution(result.value);
    return Response.json({ ok: true }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Contribution delivery failed", error);
    return Response.json(
      {
        ok: false,
        message: "Your contribution could not be sent right now. Please try again or use the email option below.",
      },
      { status: 503, headers: JSON_HEADERS },
    );
  }
}
