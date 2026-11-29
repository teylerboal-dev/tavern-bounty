# TavernBounty — On-Chain Milestone Quest Escrow & Guild Reputation on Gno.land

![TavernBounty Banner](docs/tavernbounty-banner.png)

> Built for the **Gnome Tavern Hackathon | Gno.land** (`onyx-1` Testnet, Gno `v1.8.0`).
>
> - **Live Onyx `gnoweb` Realm:** https://onyx.testnets.gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty
> - **Live Quest Detail (`0000001`, Completed):** https://onyx.testnets.gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty:quest/0000001
> - **Live Guild Crest (`Journeyman`, 100 XP):** https://onyx.testnets.gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty:guild/g1j73gzjdweqahuty80fas5p70zjh7q2kghsne4t
> - **Live Hall of Fame:** https://onyx.testnets.gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty:leaderboard
> - **Live Companion Web App (Reads `onyx-1` via `vm/qrender`):** https://teylerboal-dev.github.io/tavern-bounty/
> - **HD Demo Video (MP4):** https://cdn.jsdelivr.net/gh/teylerboal-dev/tavern-bounty@main/docs/tavernbounty-demo.mp4

---

## Live Onyx (`onyx-1`) Deployment & Verified Transaction Ledger

Deployed and exercised end-to-end on **`onyx-1`** (`https://rpc.onyx.testnets.gno.land:443`) on Nov 29, 2026 (`3` live quests, `2.25 GNOT` escrowed, `1.5 GNOT` atomically paid out, `Journeyman` rank unlocked):

| Action | Block Height | Transaction Hash |
| :--- | :---: | :--- |
| **`addpkg` (`tavernbounty` realm)** | `1,497,032` | `e6uT+QXsbRX3W00nRgUDQg6DW+mT0g5xu4SUDjvt09I=` |
| `PostQuest` #1 (`1.0 GNOT`, 2 milestones) | `1,497,077` | `8/iupWKgZHqrSSpw/ss1CWHjI7Il8Hun8ZjAN9YWG3I=` |
| `SponsorQuest` #1 (`+0.5 GNOT` pro-rata top-up) | `1,497,079` | `7Ex18wDSj3he4l8bn1nKlLH1fGnW2WdVY/zO0rtivSY=` |
| `ClaimQuest` #1 (by `g1j73gzj...sne4t`) | `1,497,081` | `xts/uvDiMhTIjVPN/2qT9t3woQr8JBfvPNK/I6nrtxU=` |
| `SubmitMilestone` #1 M0 & M1 | `1,497,086` / `1,497,090` | `zbfaU5XQEcBygs+EfJexel4EE9FtPu0bi0ZA2F6oYTQ=` / `o0ksp3afu0CFP2a41Qo99XnuVADnuipxrAcy67QnSGo=` |
| `ApproveMilestone` #1 M0 & M1 (`1.5 GNOT` paid → `COMPLETED` + `100 XP`) | `1,497,093` / `1,497,095` | `Q0DcOr6Ktt45cK/yiaPFXcSPnGNhtkdEVzqqYUGRRXc=` / `k0eWMj2tYJSOQNHCNlUUvXJ0i52hx2NvbVh8q2tKmhk=` |
| `PostQuest` #2 (`1.25 GNOT`, `OPEN`) | `1,497,097` | `Tb7JI5Unx7hN5iCpcGh0xQjqR8zuvRJXqfG1qLft4JI=` |
| `PostQuest` #3 (`1.0 GNOT`, `ACTIVE` + M0 `SUBMITTED`) | `1,497,099`–`1,497,105` | `rkCFCmWH4OvWiokbpRI/xKlZM/k18kVwa2NJ+USsml4=` / `R7AFH4P5MQV0JKxqIC7XLNqq5m+aX/tJ5sStP5izGo4=` / `I6/XAljIsTBKD8v7TJ5JvT1tnQyNOVG/GQgKDIMQmlU=` |

---

## What is TavernBounty?

**TavernBounty** is a trustless, on-chain **Milestone Quest & Bounty Escrow Realm** for Gno.land guilds, DAOs, and open-source contributors.

Instead of lump-sum promises or off-chain spreadsheets, patrons lock `ugnot` into deterministic **multi-milestone escrows** (up to 8 milestones per quest). Community members can crowd-sponsor any open or active quest (`SponsorQuest`), builders claim quests under anti-squatting deadlines (`ClaimQuest` / `ReclaimStaleQuest`), submit verifiable `https://` deliverables (`SubmitMilestone`), receive atomic milestone payouts (`ApproveMilestone`), resolve contested work through a designated `arbiter` (`OpenDispute` / `ResolveDispute`), and level up **On-Chain SVG Guild Rank Crests** (`Apprentice → Journeyman → Master → Grandmaster`) rendered directly inside `gnoweb`.

---

## Architecture & Gno `v1.8.0` Technical Highlights

```text
+-----------------------------------------------------------------------+
|  gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty     |
+-----------------------------------------------------------------------+
|  realm/tavernbounty.gno  |  Multi-milestone ugnot escrow, pro-rata    |
|                          |  SponsorQuest top-ups, anti-squatting      |
|                          |  reclaim, arbiter disputes, chain.Emit     |
+--------------------------+--------------------------------------------+
|  realm/svg.gno           |  Native p/nt/svg/v0 telemetry banner,      |
|                          |  quest progress bars & Guild Rank Crests   |
+--------------------------+--------------------------------------------+
|  realm/render.gno        |  p/nt/mux/v0 multi-page gnoweb UI +        |
|                          |  p/nt/markdown/sanitize/v0 XSS hardening   |
|                          |  + machine-readable :api/state JSON route  |
+--------------------------+--------------------------------------------+
                                       |
                      ABCI vm/qrender (:api/state)
                                       v
+-----------------------------------------------------------------------+
|  web/ (React 19 + TypeScript + Vite -> GitHub Pages)                  |
|  Live onyx-1 block telemetry, live Quest Board, PostQuest CLI builder |
+-----------------------------------------------------------------------+
```

### Security Invariants Enforced

1. **Cross-Realm Phantom-Payment Defense (`Gno v1.8.0`):** Both payable entrypoints (`PostQuest`, `SponsorQuest`) require `cur.Previous().IsUserCall()` before reading `unsafe.OriginSend()`, eliminating phantom-envelope drain vectors from intermediate code realms or ephemeral `maketx run` frames.
2. **Ephemeral Banker Capability Discipline:** `banker.NewBanker(banker.BankerTypeRealmSend, cur)` is constructed only inside payout/refund helpers and never retained in package-level storage.
3. **Checks-Effects-Interactions & Exact Escrow Conservation:** All quest/milestone state transitions occur prior to `banker.SendCoins`. `SponsorQuest` distributes top-ups pro-rata across unpaid milestones with remainder assigned to the final unpaid milestone so **zero `ugnot` dust** is ever stranded. `CancelAndRefundQuest` atomically refunds every contributor (patron + all crowd-sponsors) their exact deposit.
4. **Full `p/nt/markdown/sanitize/v0` Hardening:** Every user-supplied title, category, brief, note, and deliverable URL is sanitized (`InlineText`, `TableCell`, `Block`, `URL`) to neutralize Markdown/table/HTML/`javascript:` injection in `gnoweb`.

---

## On-Chain `gnoweb` Routes (`p/nt/mux/v0`)

| Route | Description |
| :--- | :--- |
| `""` | Tavern Quest Board with live on-chain SVG telemetry banner, status filters (`?status=open\|active\|completed`), and CLI reference |
| `"quest/{id}"` | Quest detail view with live SVG milestone progress bar, escrow contributor ledger, and deliverable links |
| `"guild/{addr}"` | Adventurer / Patron reputation profile with color-tiered SVG Guild Rank Crest (`Apprentice` → `Grandmaster`) |
| `"leaderboard"` | Ranked Guild Hall of Fame sorted by XP, earnings, and sponsorships |
| `"api/state"` | Compact JSON snapshot queried directly by the companion web app via Onyx `vm/qrender` |

---

## Verification (`gno lint` & `gno test`)

All **7 test suites** execute and pass against `gnolang/gno v1.8.0` (`gno lint` reports 0 warnings/errors):

```text
=== GNO LINT ===
(0 errors, 0 warnings)
=== GNO TEST ===
=== RUN   TestFullMilestoneLifecycleAndCrowdSponsor   --- PASS (0.04s)
=== RUN   TestDisputeResolutionBothBranches           --- PASS (0.00s)
=== RUN   TestCancelAndRefundMultiSponsor             --- PASS (0.00s)
=== RUN   TestAntiSquattingReclaimAndAbandon          --- PASS (0.00s)
=== RUN   TestSecurityGuardsAndSanitization           --- PASS (0.01s)
=== RUN   TestStatusFilterLeaderboardAndEdgeCases     --- PASS (0.03s)
=== RUN   TestSponsorProRataRoundingConservation      --- PASS (0.00s)
ok      .       0.93s
```

---

## Quick Start (Local Test & Onyx `onyx-1` Deployment)

### 1. Run Realm Lint & Unit Tests

```bash
cd realm
gno lint .
gno test -v .
```

### 2. Deploy to Gno.land Onyx Testnet (`onyx-1`)

```bash
# Fund your deployer address via https://faucet.gno.land/ (select Onyx onyx-1)
gnokey maketx addpkg <your-key> \
  -pkgpath "gno.land/r/<your-address>/tavernbounty" \
  -pkgdir "./realm" \
  -gas-fee "1000000ugnot" \
  -gas-wanted "15000000" \
  -broadcast \
  -chainid "onyx-1" \
  -remote "https://rpc.onyx.testnets.gno.land:443"
```

### 3. Run the Companion Web App Locally

```bash
cd web
npm install
npm run dev
```

---

## License

MIT
