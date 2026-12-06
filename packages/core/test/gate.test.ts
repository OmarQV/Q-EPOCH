import { describe, expect, it } from "vitest";
import { allowedPayees, syncPlan } from "../src/gate.ts";

const A = "0x0959CEfa1B8CBa8799CF0160A8E0F3Be2d07CAd8";
const B = "0x1A1a2925d88da10eBfC3696323978E9f09495020";
const R = "0x5C18Cb1245bdca02289e1c1f209846D245d4135C";

describe("gate policy", () => {
  it("allows only Q-READY names that resolve to an address", () => {
    const allowed = allowedPayees([
      { name: "alice", address: A, qready: true },
      { name: "bob", address: B, qready: false },
      { name: "ghost", address: null, qready: true },
      { name: "radar", address: R.toLowerCase() as `0x${string}`, qready: true },
      { name: "radar-dup", address: R, qready: true },
    ]);
    expect(allowed).toEqual([A, R]);
  });

  it("plans adds and removes against the on-chain list, case-insensitively", () => {
    expect(syncPlan([A, R], [R.toLowerCase() as `0x${string}`, B])).toEqual({ add: [A], remove: [B] });
    expect(syncPlan([A], [A])).toEqual({ add: [], remove: [] });
  });

  it("rotating a key replaces the old signer", () => {
    const oldKey = "0x85a2F8D08B0491EB74E26d8fc67B67cf284AB6A7";
    expect(syncPlan([A], [oldKey])).toEqual({ add: [A], remove: [oldKey] });
  });
});
