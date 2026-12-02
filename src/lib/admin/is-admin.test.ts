/** Only the listed addresses are admins, whatever their capital letters. */
import { afterEach, describe, expect, it } from "vitest";
import { isAdmin } from "./is-admin";

describe("isAdmin", () => {
  afterEach(() => { delete process.env.ADMIN_EMAILS; });
  it("accepts listed addresses, ignoring case and spaces", () => {
    process.env.ADMIN_EMAILS = "tom@example.com, other@example.com";
    expect(isAdmin("Tom@Example.com")).toBe(true);
    expect(isAdmin("other@example.com")).toBe(true);
  });
  it("refuses everyone else, and everyone when the list is empty", () => {
    process.env.ADMIN_EMAILS = "tom@example.com";
    expect(isAdmin("someone@example.com")).toBe(false);
    expect(isAdmin(null)).toBe(false);
    delete process.env.ADMIN_EMAILS;
    expect(isAdmin("")).toBe(false);
    expect(isAdmin("tom@example.com")).toBe(false);
  });
});
