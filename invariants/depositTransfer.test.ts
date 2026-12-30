import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildBridgeDepositTransfer,
  depositMemoOk,
  payoutPrefix,
} from "./depositTransfer.ts";

describe("depositTransfer", () => {
  it("builds a WAX deposit and refuses a Telos payout string", () => {
    const ok = buildBridgeDepositTransfer({
      chain: "wax",
      from: "alice",
      depositAccount: "bridge.alcor",
      quantity: "1.00000000 WAX",
      memo: "abc.user_1",
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.executed, false);
      assert.equal(ok.actions[0].data.memo, "abc.user_1");
      assert.equal(ok.actions[0].data.to, "bridge.alcor");
    }

    const piped = buildBridgeDepositTransfer({
      chain: "wax",
      from: "alice",
      depositAccount: "bridge.alcor",
      quantity: "1.00000000 WAX",
      memo: "user|extra",
    });
    assert.equal(piped.ok, false);

    assert.equal(payoutPrefix("user|extra"), "user");
    assert.equal(depositMemoOk("user|extra"), false);
    assert.equal(depositMemoOk("ok_1"), true);
  });
});
