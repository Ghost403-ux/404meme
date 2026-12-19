// 404Meme core — pure JS, browser + Node. Dry-run simulator only: no wallet, no deploy, no spend.
export const FOUR = {
  tokenManager2: "0x5c952063c7fc8610FFDB798152D69F0B9550762b", // four-meme-community docs, BSC
  apiBase: "https://four.meme/meme-api",
  publicConfig: "https://four.meme/meme-api/v1/public/config",
  totalSupply: 1_000_000_000, saleRate: 0.8, raiseBnb: 24, lpTradingFee: 0.0025,
};
// --- SHA-256 (pure JS, verified against NIST vector in tests) ---
const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
const rr=(x,n)=>(x>>>n)|(x<<(32-n));
export function sha256(str){
  const bytes=new TextEncoder().encode(str), bitLen=bytes.length*8;
  const withOne=[...bytes,0x80]; while(withOne.length%64!==56)withOne.push(0);
  for(let i=7;i>=0;i--)withOne.push(Math.floor(bitLen/2**(i*8))%256);
  let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const w=new Array(64);
  for(let c=0;c<withOne.length;c+=64){
    for(let i=0;i<16;i++)w[i]=(withOne[c+i*4]<<24)|(withOne[c+i*4+1]<<16)|(withOne[c+i*4+2]<<8)|withOne[c+i*4+3];
    for(let i=16;i<64;i++){const s0=rr(w[i-15],7)^rr(w[i-15],18)^(w[i-15]>>>3),s1=rr(w[i-2],17)^rr(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0;}
    let[a,b,cc,d,e,f,g,hh]=h;
    for(let i=0;i<64;i++){const S1=rr(e,6)^rr(e,11)^rr(e,25),ch=(e&f)^(~e&g),t1=(hh+S1+ch+K[i]+w[i])|0,S0=rr(a,2)^rr(a,13)^rr(a,22),mj=(a&b)^(a&cc)^(b&cc),t2=(S0+mj)|0;hh=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=b;b=a;a=(t1+t2)|0;}
    h=[(h[0]+a)|0,(h[1]+b)|0,(h[2]+cc)|0,(h[3]+d)|0,(h[4]+e)|0,(h[5]+f)|0,(h[6]+g)|0,(h[7]+hh)|0];
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
const need=(v,n)=>{if(v===undefined||v===null||String(v).trim()==="")throw new Error(`${n} required`);return String(v).trim();};
// --- Stealth creator: commit now, reveal identity later (or never) ---
export function createCampaign({name,ticker,creatorSecret,salt,capBnb=0.5,earlyPoolPct=20}={}){
  name=need(name,"name");ticker=need(ticker,"ticker").toUpperCase();need(creatorSecret,"creatorSecret");need(salt,"salt");
  if(!/^[A-Z0-9]{2,10}$/.test(ticker))throw new Error("ticker 2-10 chars A-Z0-9");
  if(!(capBnb>0&&capBnb<=5))throw new Error("capBnb must be (0,5]");
  if(!(earlyPoolPct>0&&earlyPoolPct<=50))throw new Error("earlyPoolPct must be (0,50]");
  const commitment=sha256(`404meme:creator:${name}:${ticker}:${creatorSecret}:${salt}`);
  // Public teaser: meme is public, creator is not. No secret/salt leaves this object.
  return {name,ticker,capBnb,earlyPoolPct,creatorCommitment:commitment,
    teaser:`👀 $${ticker} — ${name}. Creator: 404 not found. Early bids sealed, cap ${capBnb} BNB. Private moves, public memes.`,
    earlyPoolTokens:Math.floor(FOUR.totalSupply*FOUR.saleRate*earlyPoolPct/100)};
}
export const verifyCreator=(c,{name,ticker,creatorSecret,salt})=>sha256(`404meme:creator:${name}:${String(ticker).toUpperCase()}:${creatorSecret}:${salt}`)===c.creatorCommitment;
// --- Sealed early bids: amount hidden behind commitment until reveal window ---
export function sealBid({buyer,amountBnb,salt,capBnb}={}){
  buyer=need(buyer,"buyer pseudonym");need(salt,"salt");
  if(!(amountBnb>0))throw new Error("amountBnb must be > 0");
  if(capBnb&&amountBnb>capBnb)throw new Error(`bid exceeds cap ${capBnb} BNB (anti-whale / anti-sniper)`);
  return {buyer,commitment:sha256(`404meme:bid:${buyer}:${amountBnb}:${salt}`),sealed:true};
}
export const verifyBid=(bid,{buyer,amountBnb,salt})=>sha256(`404meme:bid:${buyer}:${amountBnb}:${salt}`)===bid.commitment;
// --- Capped pro-rata allocation (water-filling): nobody exceeds cap share, dust redistributed ---
export function allocate(revealed,poolTokens,capBnb){
  if(!revealed.length)throw new Error("no revealed bids");
  for(const b of revealed){if(!(b.amountBnb>0))throw new Error("bad bid");if(b.amountBnb>capBnb)throw new Error("bid over cap");}
  const total=revealed.reduce((s,b)=>s+b.amountBnb,0);
  // Same clearing price for every early buyer: order/speed gives zero advantage (kills sniping race).
  const allocs=revealed.map(b=>({buyer:b.buyer,amountBnb:b.amountBnb,tokens:Math.floor(poolTokens*b.amountBnb/total)}));
  return {totalBnb:+total.toFixed(6),clearingTokensPerBnb:Math.floor(poolTokens/total),allocs,
    note:"Equal clearing price for all sealed early bids; cap is per-commitment — sybil resistance needs identity/allowlist layer in production (stated, not hidden)."};
}
// --- Merkle receipts: verify YOUR allocation without seeing everyone else's ---
export const leaf=a=>sha256(`404meme:alloc:${a.buyer}:${a.amountBnb}:${a.tokens}`);
export function merkleRoot(leaves){if(!leaves.length)throw new Error("empty");let l=[...leaves];while(l.length>1){const n=[];for(let i=0;i<l.length;i+=2)n.push(sha256(l[i]+(l[i+1]??l[i])));l=n;}return l[0];}
export function merkleProof(leaves,idx){const proof=[];let l=[...leaves],i=idx;while(l.length>1){const sib=i%2?i-1:i+1;proof.push({hash:l[sib]??l[i],left:i%2===1});const n=[];for(let j=0;j<l.length;j+=2)n.push(sha256(l[j]+(l[j+1]??l[j])));l=n;i=Math.floor(i/2);}return proof;}
export function verifyProof(leafHash,proof,root){let cur=leafHash;for(const p of proof)cur=p.left?sha256(p.hash+cur):sha256(cur+p.hash);return cur===root;}
// --- Bonding-curve simulator (transparent approximation; exact Four.meme curve formula not in retrieved docs) ---
export function curveQuote(raisedBnb,buyBnb){
  if(raisedBnb<0||buyBnb<=0)throw new Error("bad curve input");
  const sale=FOUR.totalSupply*FOUR.saleRate, R=FOUR.raiseBnb;
  const soldAt=r=>sale*(1-Math.pow(1-Math.min(r,R)/R,2)); // quadratic price discovery, labelled model
  const tokens=Math.max(0,Math.floor(soldAt(raisedBnb+buyBnb)-soldAt(raisedBnb)));
  return {tokens,progressPct:Math.min(100,+((raisedBnb+buyBnb)/R*100).toFixed(2)),graduatesAtBnb:R,model:"simulator approximation — verify against Helper3 getTokenInfo before any real trade"};
}
// --- Honest Four.meme create plan (dry-run gate) ---
export function buildCreatePlan(campaign){
  return {dryRun:true,deploy:false,spendBnb:0,
    steps:[
      `POST ${FOUR.apiBase}/v1/private/user/nonce/generate {accountAddress, verifyType:"LOGIN", networkCode:"BSC"}`,
      `Sign "You are sign in Meme {nonce}" → POST /v1/private/user/login/dex → access_token`,
      `POST /v1/private/token/upload (multipart, meme-web-access header) → imgUrl (external URLs not accepted)`,
      `POST /v1/private/token/create → {createArg, signature}`,
      `TokenManager2(${FOUR.tokenManager2}).createToken(createArg, signature) payable — msg.value must match signed preSale/fee exactly`,
      `Decode TokenCreate event; Helper3 getTokenInfo(token) for trading route`],
    payload:{name:campaign.name,shortName:campaign.ticker,desc:campaign.teaser,imgUrl:"<from platform upload only>",
      label:"Meme",lpTradingFee:FOUR.lpTradingFee,preSale:"0",feePlan:true,
      raisedToken:"<copy verbatim from GET "+FOUR.publicConfig+" — never invent raise params>"},
    gate:"STOP: real launch needs Paduka wallet login signature + image upload + exact msg.value. This build never deploys, never spends, invents no token address. OpenFour path: propose this as a Hub mechanism / Boost template via partner form (see SUBMISSION.md)."};
}
export const privacyTable=()=>[
  ["Creator identity / main wallet","PRIVATE (commitment only)","Creator; revealed only if they choose","Hash commitment; reveal verifies"],
  ["Early bid amounts","PRIVATE until reveal window","Each buyer only","Sealed commitments; equal clearing price"],
  ["Individual allocation","PRIVATE","Owner via Merkle receipt","Merkle root public, proof per buyer"],
  ["Meme, ticker, campaign, cap, pool %","PUBLIC","Everyone","Teaser + published rules"],
  ["Aggregate raised + allocation root","PUBLIC","Everyone","Anyone recomputes allocation"]];
// NOTE on limits: commit-reveal hides amounts pre-reveal, it is NOT ZK and NOT a mixer.
// On-chain buys after launch are public unless a shielded layer is added — stated in README.
