type WhatsappMessage = Record<string, unknown>;

type WhatsappWebhookBody = {
  entry?: Array<{
    changes?: Array<{
      value?: { messages?: Array<WhatsappMessage> };
    }>;
  }>;
};

export type IncomingMessage = { phone: string; rawInput: string };

export function parseIncomingMessage(body: unknown): IncomingMessage | null {
  const msg = (body as WhatsappWebhookBody | null)?.entry?.[0]?.changes?.[0]
    ?.value?.messages?.[0];
  if (!msg) return null;

  const phone = String(msg.from ?? "");
  if (!phone) return null;

  return { phone, rawInput: extractRawInput(msg) };
}

function extractRawInput(msg: WhatsappMessage): string {
  const type = msg.type as string;
  if (type === "text") {
    return String((msg.text as { body?: string })?.body ?? "");
  }
  if (type === "interactive") {
    const interactive = msg.interactive as {
      type?: string;
      list_reply?: { id?: string };
      button_reply?: { id?: string };
    };
    if (interactive.type === "list_reply") {
      return interactive.list_reply?.id ?? "";
    }
    if (interactive.type === "button_reply") {
      return interactive.button_reply?.id ?? "";
    }
    return "";
  }
  return String((msg[type] as { body?: string })?.body ?? "");
}
