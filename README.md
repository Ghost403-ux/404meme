# 404Meme 👀 — Private Moves, Public Memes
Stealth-creator, sealed-bid fair launch mechanism for Four.meme / OpenFour on BNB Chain.
Creator behind a hash commitment · early bids sealed under a cap · one clearing price for all (sniping buys nothing) · Merkle allocation receipts · public meme campaign.
## Run
Open `index.html` (serve folder: `python3 -m http.server`) · Tests: `node --test` (9/9)
## Honest gate
Dry-run simulator. No wallet, no token deploy, no spend, no fake addresses. Real launch needs wallet login signature + platform image upload + exact msg.value (see RESEARCH.md / lib.mjs buildCreatePlan). Commit-reveal != ZK/mixer; sybil + post-launch privacy limits stated in UI.
Built by Ghost404 (Indonesia) for BNB Privacy Hackathon, Four.meme track ($5,000).
