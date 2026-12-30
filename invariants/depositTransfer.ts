/**
 * Educational transfer a user signs TO a deposit account the host already fetched.
 * Does not call the bridge API. Does not invent deposit addresses. Does not broadcast.
 *
 * Deposit memos in this lab are 1–64 of A-Za-z0-9._-: and must NOT contain `|`.
 * Telos payout parsing (read only up to the first `|`) is a different string.
 * Pasting that payout string into a WAX / XPR / Vaulta deposit loses the credit.
 */

export type PayoutChain = "wax" | "xpr" | "vaulta" | "telos";

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const MEMO = /^[A-Za-z0-9._:-]{1,64}$/;
const QTY = /^[0-9]+\.[0-9]{8} [A-Z]{1,7}$/;
const KEY =
  /PVT_|BEGIN (EC |RSA )?PRIVATE KEY|^5[HJK][1-9A-HJ-NP-Za-km-z]{49}$/i;

export function depositMemoOk(memo: string): boolean {
  return MEMO.test(memo) && !memo.includes("|");
}

/** Telos payout viewers stop at `|`. Deposit memos in this lab never include it. */
export function payoutPrefix(raw: string): string {
  const i = raw.indexOf("|");
  return i === -1 ? raw : raw.slice(0, i);
}

export function buildBridgeDepositTransfer(input: {
  chain: PayoutChain;
  from: string;
  /** Account the bridge API returned. This lab does not look one up. */
  depositAccount: string;
  quantity: string;
  memo: string;
  tokenContract?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false; notes: string[] } {
  const token = input.tokenContract ?? "eosio.token";
  if (!NAME.test(input.from) || !NAME.test(input.depositAccount) || !NAME.test(token)) {
    return { ok: false, reason: "from, deposit account, and token contract must be Antelope names" };
  }
  if (input.from === input.depositAccount) {
    return { ok: false, reason: "refuses a deposit to yourself" };
  }
  if (KEY.test(input.memo)) {
    return { ok: false, reason: "memo must not look like a private key" };
  }
  if (input.memo.includes("|")) {
    return {
      ok: false,
      reason:
        "refuses a payout string that contains |. Deposit memos are exact; only Telos payout reads strip at |",
    };
  }
  if (!depositMemoOk(input.memo)) {
    return {
      ok: false,
      reason: "deposit memo must be 1-64 of A-Za-z0-9._-:",
    };
  }
  if (!QTY.test(input.quantity) || input.quantity.startsWith("0.00000000")) {
    return { ok: false, reason: "quantity must be a positive 8-decimal symbol string" };
  }

  const notes = [
    "Not broadcast. Deposit account came from the host, not from this file.",
    input.chain === "telos"
      ? "On Telos, a later payout viewer may ignore text after |. Do not add a | to the deposit memo."
      : `${input.chain} does not strip |. The memo you send is the memo that must match exactly.`,
  ];

  return {
    ok: true,
    executed: false,
    notes,
    actions: [
      {
        account: token,
        name: "transfer",
        authorization: [{ actor: input.from, permission: input.permission ?? "active" }],
        data: {
          from: input.from,
          to: input.depositAccount,
          quantity: input.quantity,
          memo: input.memo,
        },
      },
    ],
  };
}
