// Bitcoin Price Tomorrow: One Number, One Reason
// Entry program for make.fun competition
// u-jackxyz72-bitcoin-price-tomorrow-one-number-one-b65aaf2f
//
// Target: Binance BTC/USDT daily close at 00:00 UTC on 7 Dec 2026
// (the day after the 6 Dec 2026 entry deadline).
//
// ---- Price context at build time (5 Dec 2026 ~16:47 UTC) ----
// CoinGecko simple price: BTC $42,831, -15.32% in 24h.
// Kraken XBT/USD 24h tape: open $45,432.70, high $46,172.30,
// low $40,702.60, last ~$42,973. Binance's own ticker is
// geo-blocked from this machine, so CoinGecko + Kraken are the
// live sources. The tape tells one story: a -15% liquidation
// cascade washed the price down to $40,700 and buyers stepped
// in there immediately — the low held and the price is already
// clawing back toward $43,000. A crash that finds buyers at a
// round intraday low rarely keeps falling in a straight line
// into the next daily close; the base case is a choppy bounce
// that stalls under the breakdown shelf, not a fresh leg down
// through a level that just absorbed the panic.
//
// ---- Levels that frame the call ----
//   supportLow   $40,700  intraday low of the crash day (Kraken 24h low)
//   supportRound $42,000  round-number shelf the price is sitting on now
//   resistance   $44,500  breakdown shelf / top of the bounce zone
//   call         $43,250  close: bounce continues, stalls under resistance
//
// The call sits between the round-number shelf and resistance:
// high enough to say the low held and dip buyers won the day,
// low enough to admit the bounce runs out of fuel before $44,500.

import { mkdirSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The call, as data. Exactly one price, exactly one reasoning sentence.
// ---------------------------------------------------------------------------

interface PriceCall {
  /** Single exact USD price for the 7 Dec 2026 00:00 UTC daily close. */
  priceUsd: number;
  /** One sentence naming a concrete level / catalyst / flow / pattern. */
  reason: string;
}

const LEVELS = {
  intradayLow: 40700,
  roundSupport: 42000,
  breakdownResistance: 44500,
} as const;

const CALL: PriceCall = {
  priceUsd: 43250,
  reason:
    `Bitcoin defends its $${LEVELS.intradayLow.toLocaleString("en-US")} intraday low ` +
    `after the -15% liquidation cascade, and dip-buying carries it back toward ` +
    `the $${LEVELS.breakdownResistance.toLocaleString("en-US")} breakdown level by the close.`,
};

// ---------------------------------------------------------------------------
// Validation: the gate only accepts 1-280 UTF-8 chars, not only whitespace,
// with exactly one call price and at most two sentences of reasoning.
// Enforce every part of that here so a bad entry can never be written.
// ---------------------------------------------------------------------------

// Words that would turn a single call into a range or a hedge. The reason
// deliberately contains none of them; the "-" in "-15%" is a minus sign on
// a percentage move, not a price range, so it is not on this list.
const BANNED_RANGE_WORDS = ["between", "range", "either", "or around"];

function formatPrice(usd: number): string {
  if (!Number.isInteger(usd) || usd <= 0) {
    throw new Error(`call price must be a positive integer, got ${usd}`);
  }
  return `$${usd.toLocaleString("en-US")}`;
}

function countSentences(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function validateCall(call: PriceCall): void {
  // The call must sit inside the frame the levels draw: above the
  // intraday low that held, below the breakdown shelf that caps the
  // bounce. A call outside that frame would contradict its own reason.
  if (call.priceUsd <= LEVELS.intradayLow) {
    throw new Error(
      `call ${call.priceUsd} is at/below the intraday low ${LEVELS.intradayLow} ` +
        `it claims held`,
    );
  }
  if (call.priceUsd >= LEVELS.breakdownResistance) {
    throw new Error(
      `call ${call.priceUsd} is at/above the resistance ${LEVELS.breakdownResistance} ` +
        `it claims caps the bounce`,
    );
  }
  const sentences = countSentences(call.reason);
  if (sentences < 1 || sentences > 2) {
    throw new Error(`reason must be 1-2 sentences, got ${sentences}`);
  }
  for (const word of BANNED_RANGE_WORDS) {
    if (call.reason.toLowerCase().includes(word)) {
      throw new Error(`reason must not contain a range/hedge word: ${word}`);
    }
  }
}

function validateEntry(text: string, call: PriceCall): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 280) {
    throw new Error(`entry is ${chars} chars, must be 1-280`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  // The entry must open with the single call price. The "$<number>" tokens
  // after it are the levels named in the reasoning sentence (support and
  // resistance), which the rules explicitly ask the reason to name — they
  // are levels, not additional price calls, and the call price is first
  // and unambiguous.
  const priceTokens = text.match(/\$\d[\d,]*/g) ?? [];
  if (priceTokens.length === 0 || priceTokens[0] !== formatPrice(call.priceUsd)) {
    throw new Error(`entry must open with the single call price ${formatPrice(call.priceUsd)}`);
  }
}

function buildEntry(call: PriceCall): string {
  return `${formatPrice(call.priceUsd)} \u2014 ${call.reason}`;
}

// ---------------------------------------------------------------------------
// Run: validate the call, build the entry, validate the text, write it.
// ---------------------------------------------------------------------------

validateCall(CALL);
const ENTRY = buildEntry(CALL);
validateEntry(ENTRY, CALL);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Human-readable report so the run log shows the whole thesis at a glance.
console.log("Bitcoin Price Tomorrow — entry written to /output/entry.txt");
console.log(`  call price : ${formatPrice(CALL.priceUsd)} (Binance BTC/USDT daily close, 00:00 UTC 7 Dec 2026)`);
console.log(`  support    : ${formatPrice(LEVELS.intradayLow)} intraday low (crash day) / ${formatPrice(LEVELS.roundSupport)} round number`);
console.log(`  resistance : ${formatPrice(LEVELS.breakdownResistance)} breakdown shelf`);
console.log(`  length     : ${[...ENTRY].length} chars (limit 280), ${countSentences(CALL.reason)} sentence(s) of reasoning`);
console.log(`  entry      : ${ENTRY}`);


