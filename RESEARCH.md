# RESEARCH — 404Meme (Four.meme / OpenFour track)
Verified 2026-12-20 WIB via web. No token deployed, no BNB spent.

## Track
- BNB Chain Privacy Hackathon 15 Dec 2026–15 Jan 2027 23:59 UTC; Fourmeme "Private Moves, Public Memes" $5,000: privacy app/tool/mechanism for launching/trading/owning memecoins; must explain what stays private, who can see it, how others verify rules. Submit: codebase + app + X post + video pitch.
  Source: https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes
- Four.meme hackathon call: fairer launches, privacy trading, anonymous token-gated communities, private portfolios; "Build with @OpenFour_dev". Source: https://tree.news/news/memes-are-public-your-moves-dont-have-to-be-is-joining-the-bnbchain-privacy-g7ci899am87i
- Partner-form note: OpenFour mechanism/builder proposals use Google Forms linked from @OpenFour_dev (mechanism proposal + builder support). Treat partner form as possibly required IN ADDITION to HackQuest; confirm organizer instructions before submitting — deadline/form requirement pending organizer confirmation (per task brief). Do not submit either without Paduka tap.

## Four.meme token creation (official community docs)
Source: https://github.com/four-meme-community/fourmeme-docs/blob/HEAD/docs/create-guide.md
- TokenManager2 (BSC): 0x5c952063c7fc8610FFDB798152D69F0B9550762b ; new tokens V2 only.
- Flow: POST /v1/private/user/nonce/generate -> sign "You are sign in Meme {nonce}" -> POST /v1/private/user/login/dex (access_token) -> POST /v1/private/token/upload (imgUrl; external URLs not accepted) -> POST /v1/private/token/create -> {createArg, signature} -> TokenManager2.createToken(createArg, signature) payable -> TokenCreate event. Base: https://four.meme/meme-api
- Customizable: name, shortName, desc, imgUrl, launchTime, label (Meme/AI/...), links, preSale (creator pre-buy, "0" none), feePlan (AntiSniperFeeMode dynamic opening fee), tokenTaxInfo (feeRate 1/3/5/10, splits sum 100).
- Fixed: total supply 1,000,000,000; raised 24 BNB; saleRate 0.8; lpTradingFee 0.0025. Raised-token presets from GET https://four.meme/meme-api/v1/public/config — copy verbatim, never invent.
- Creation fee reference 0.00 BNB in docs (may change; msg.value must match signed payload). After creation: Helper3 getTokenInfo(token).
- Secondary corroboration (bonding curve, graduation to PancakeSwap, signed create bound to wallet): https://www.tokenbundle.app/blog/fourmeme-explained-bonding-curve-graduation-fees — note its ~18 BNB graduation figure differs from docs' 24 BNB totalBAmount; we cite docs (24) and label our curve a simulator approximation. Exact curve formula not in retrieved docs [TIDAK DAPAT DIVERIFIKASI].

## OpenFour
- "The Meme Launchpad OS": modular launch mechanisms (Token/Vault/Curve/Trade/Migration/CustomData), Hub (mechanism listed for others) + Boost (branded launchpad front/back end). Sources: https://www.openfour.dev/ ; https://bsc.news/post/openfour-fourmeme-bnb-chain
- 404Meme fit: propose sealed-bid fair launch as an OpenFour Hub mechanism (Curve/Trade modules) or Boost template; mechanism review/audit required before listing.

## Design choice + honest limits
Commit-reveal (SHA-256) hides creator identity + bid amounts pre-reveal; equal clearing price removes sniper speed advantage; cap limits whales per commitment; Merkle root lets each buyer verify own allocation. NOT ZK, NOT a mixer, sybil resistance needs identity/allowlist, post-launch trades public without shielded layer. Distinct from 404Swap (NEAR payroll), 404Agent (Hinkal agent payments), 404Till (Privacy Pools checkout).
