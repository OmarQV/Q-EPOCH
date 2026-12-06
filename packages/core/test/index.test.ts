import { describe, expect, it } from "vitest";
import { PROTOCOL_ID, PROTOCOL_VERSION } from "../src/index.js";

describe("@qepoch/core", () => {
  it("exposes the protocol identity", () => {
    expect(PROTOCOL_ID).toBe("q-epoch");
    expect(PROTOCOL_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
