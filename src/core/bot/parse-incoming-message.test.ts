import { describe, it, expect } from "vitest";
import { parseIncomingMessage } from "./parse-incoming-message";

function webhookBody(message: Record<string, unknown>) {
  return {
    entry: [{ changes: [{ value: { messages: [message] } }] }],
  };
}

describe("parseIncomingMessage", () => {
  it("mensaje de texto → rawInput es el body del texto", () => {
    const result = parseIncomingMessage(
      webhookBody({ from: "5215551234567", type: "text", text: { body: "hola" } }),
    );
    expect(result).toEqual({ phone: "5215551234567", rawInput: "hola" });
  });

  it("interactive list_reply → rawInput es el id seleccionado", () => {
    const result = parseIncomingMessage(
      webhookBody({
        from: "5215551234567",
        type: "interactive",
        interactive: { type: "list_reply", list_reply: { id: "cat:123" } },
      }),
    );
    expect(result).toEqual({ phone: "5215551234567", rawInput: "cat:123" });
  });

  it("interactive button_reply → rawInput es el id del botón", () => {
    const result = parseIncomingMessage(
      webhookBody({
        from: "5215551234567",
        type: "interactive",
        interactive: { type: "button_reply", button_reply: { id: "svc:local" } },
      }),
    );
    expect(result).toEqual({ phone: "5215551234567", rawInput: "svc:local" });
  });

  it("interactive sin list_reply ni button_reply → rawInput vacío", () => {
    const result = parseIncomingMessage(
      webhookBody({
        from: "5215551234567",
        type: "interactive",
        interactive: { type: "nfm_reply" },
      }),
    );
    expect(result).toEqual({ phone: "5215551234567", rawInput: "" });
  });

  it("tipo desconocido con body anidado → lo usa como fallback", () => {
    const result = parseIncomingMessage(
      webhookBody({ from: "5215551234567", type: "sticker", sticker: { body: "👍" } }),
    );
    expect(result).toEqual({ phone: "5215551234567", rawInput: "👍" });
  });

  it("sin mensajes en el payload → null", () => {
    const result = parseIncomingMessage({ entry: [{ changes: [{ value: {} }] }] });
    expect(result).toBeNull();
  });

  it("mensaje sin remitente (from vacío) → null", () => {
    const result = parseIncomingMessage(
      webhookBody({ type: "text", text: { body: "hola" } }),
    );
    expect(result).toBeNull();
  });

  it("payload con forma inesperada → null", () => {
    expect(parseIncomingMessage({ foo: "bar" })).toBeNull();
    expect(parseIncomingMessage(null)).toBeNull();
    expect(parseIncomingMessage("not an object")).toBeNull();
  });
});
