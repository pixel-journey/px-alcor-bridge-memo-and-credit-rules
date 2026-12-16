# Worked examples

Every number here is what `npm test` locks. None of them is a live fee, a live minimum, or a deposit address.

## 1. Credit one user on WAX

Incoming transfer:

- from `bridge.alcor`
- token contract `wrap.alcor` (also the first receiver)
- symbol `USDT`
- memo `user-42`

`decideUserCredit("wax", "user-42", tx)` returns ok. The same transfer with memo `other` does not.

`decideBridgeCredit("wax", null, tx)` returns ok even when the memo is `other`. That is a catch-all. Use it only if this account is not splitting deposits between people. A missing memo is not "credit the last user."

## 2. The bar is a Telos thing

Telos payout memo `user-42|bsc:0xdep` credits `user-42`.

The same string on WAX does **not** credit `user-42`. WAX, XPR, and Vaulta compare the whole memo. If you strip the bar on every chain, a user can append `|anything` and still match.

## 3. Legacy USDT is a different asset

`USDT` from `usdt.alcor` is refused, even when the memo matches and `from` is `bridge.alcor`. Bridged USDT in this lab is `USDT` from `wrap.alcor`.

## 4. A route is not a single hop

`routeHops("bsc", "wax")` is `["bsc", "telos", "wax"]`. Telos is the hub in this teaching model. The function does not ask the bridge whether that route is open today.

## 5. Forward fee ceiling

On 10,000 units, a fee of 100 is inside the 1% cap. 101 is not. `feeWithinCap(0, 0)` throws. The cap is the documented ceiling, not the fee your user will pay. Read the live response for the actual fee.

## 6. Factory, per chain

| Chain | Contract | A name this lab accepts | A name it refuses |
| --- | --- | --- | --- |
| Telos | `ac` | `vasya.ac` | `vasya` (no suffix), `Vasya.ac`, `v0sya.ac` |
| WAX | `al` | `vasya.al` | a name longer than 12 characters |
| XPR | `ac.alcor` | `vasya` | `abc` (shorter than 4), `ab.cd` |

Vaulta is a payout chain in `PAYOUT_CHAINS`. It is not in `FACTORY_BY_CHAIN`. Do not invent a Vaulta factory suffix.

`topup` creates nothing. A numeric memo must be exactly 108 digits. `12345` is refused. A key that starts with `EOS` is refused. `PUB_K1_`, `PUB_R1_`, and `PUB_WA_` are accepted as prefixes only. This file does not check the base58 checksum.

## 7. Under the factory fee

Teaching amounts, 8 decimal places, not a published price:

- quantity `300000000`, fee `200000000` → remainder `100000000`
- quantity equal to the fee → remainder `0` (the account can still be created; it receives nothing extra)
- quantity `199999999` → `null` (nothing is created)

Production code reads the `fees` table. Do not paste these integers into a transfer.

## 8. What still is not in this repo

A `POST` to the deposit-address API, a signature, a base58 checksum, an SSE stream, or a proof that a vault address is the one Alcor is using today. Those stay on [the bridge docs](https://docs.alcor.exchange/api/bridge).
