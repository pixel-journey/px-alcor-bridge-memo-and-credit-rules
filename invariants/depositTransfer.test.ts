import { describe, expect, it } from "vitest";
import {
  buildBridgeDepositTransfer,
  depositMemoOk,
  payoutPrefix,
} from "./depositTransfer";

describe("depositTransfer", () => {
  it("builds a WAX deposit and refuses a Telos payout string", () => {
    const ok = buildBridgeDepositTransfer({
      chain: "wax",
      from: "alice",
      depositAccount: "bridge.alcor",
      quantity: "1.00000000 WAX",
      memo: "abc.user_1",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.actions[0].data.memo).toBe("abc.user_1");
      expect(ok.actions[0].data.to).toBe("bridge.alcor");
    }

    const piped = buildBridgeDepositTransfer({
      chain: "wax",
      from: "alice",
      depositAccount: "bridge.alcor",
      quantity: "1.00000000 WAX",
      memo: "user|extra",
    });
    expect(piped.ok).toBe(false);

    expect(payoutPrefix("user|extra")).toBe("user");
    expect(depositMemoOk("user|extra")).toBe(false);
    expect(depositMemoOk("ok_1")).toBe(true);
  });
});
