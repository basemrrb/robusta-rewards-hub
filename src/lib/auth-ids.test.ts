import { describe, it, expect } from "vitest";
import { phoneToEmail, isValidPhone, usernameToEmail } from "./auth-ids";
describe("auth ids", () => {
  it("same phone typed differently maps to one account", () => {
    expect(phoneToEmail("+970 599-123 456")).toBe(phoneToEmail("00970599123456"));
  });
  it("rejects short phones", () => { expect(isValidPhone("1234")).toBe(false); });
  it("staff usernames are case-insensitive", () => { expect(usernameToEmail("Sara")).toBe("sara@staff.robusta.app"); });
});

import { isStrongPassword as strong } from "./auth-ids";
describe("password rule", () => {
  it("accepts 8+ chars with letters and digits", () => expect(strong("Baselzeid24")).toBe(true));
  it("rejects under 8 chars", () => expect(strong("abc1234")).toBe(false));
  it("rejects digits only", () => expect(strong("12345678")).toBe(false));
  it("rejects letters only", () => expect(strong("abcdefgh")).toBe(false));
});
