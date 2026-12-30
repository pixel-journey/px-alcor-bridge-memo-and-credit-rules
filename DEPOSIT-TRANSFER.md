# Deposit transfer the wallet signs

> **Trust:** `educational-reference`. `invariants/depositTransfer.ts` does not call the bridge and does not broadcast.

The host fetches a deposit **account** and **memo** from the bridge API. This file only builds `eosio.token::transfer` to that account.

| Rule | Result |
| --- | --- |
| Memo charset | 1–64 of `A-Za-z0-9._-:` |
| Memo contains `\|` | **Refused** on every chain in this lab |
| Telos payout `user\|extra` | Credit viewers may read `user`. That string is **not** a deposit memo. |
| WAX / XPR / Vaulta | Do not strip `\|`. An exact mismatch is a missed credit. |
| Deposit to yourself | **Refused** |
| Quantity | Positive 8-decimal symbol string |

```ts
const built = buildBridgeDepositTransfer({
  chain: "wax",
  from: "alice",
  depositAccount, // from the API, never invented here
  quantity: "1.00000000 WAX",
  memo, // exact API memo
});
```

Credit rules after the transfer lands stay in [README.md](README.md) (`decideUserCredit`).

## What this page will not claim

- A live deposit address.
- That `bridge.alcor` is today's deposit account for every asset.
- A broadcast from this repository.
