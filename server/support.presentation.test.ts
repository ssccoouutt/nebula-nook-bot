import { describe, expect, it } from "vitest";
import {
  formatSupportPrompt,
  parseTelegramCallbackAction,
  supportAdminUsername,
  supportKeyboard,
} from "./telegram";

describe("contact-admin support screen", () => {
  it("tells users to message the admin in private chat with one full message", () => {
    const prompt = formatSupportPrompt();
    expect(prompt).toContain("Message our admin in private chat");
    expect(prompt).toContain("explain your full issue in a <b>single message</b>");
    expect(prompt).toContain("screenshot or video recording");
    expect(prompt).not.toContain("ticket");
  });

  it("links the message button to the configured admin username", () => {
    const previous = process.env.TELEGRAM_ADMIN_USERNAME;
    process.env.TELEGRAM_ADMIN_USERNAME = "@ToolsManiaAdmin";
    try {
      expect(supportAdminUsername()).toBe("ToolsManiaAdmin");
      const rows = supportKeyboard().inline_keyboard;
      expect(rows[0][0]).toMatchObject({ text: "💬 Message @ToolsManiaAdmin", url: "https://t.me/ToolsManiaAdmin" });
      expect(rows[1][0]).toMatchObject({ text: "⬅️ Back", callback_data: "home" });
    } finally {
      if (previous === undefined) delete process.env.TELEGRAM_ADMIN_USERNAME;
      else process.env.TELEGRAM_ADMIN_USERNAME = previous;
    }
  });

  it("only recognizes the support callback, not old ticket callbacks", () => {
    expect(parseTelegramCallbackAction("support")).toEqual({ kind: "support" });
    expect(parseTelegramCallbackAction("support_category:other")).toBeNull();
    expect(parseTelegramCallbackAction("ticket_detail:42")).toBeNull();
    expect(parseTelegramCallbackAction("tickets_page:2")).toBeNull();
  });
});
