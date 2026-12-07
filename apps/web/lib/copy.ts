/**
 * All user-facing copy. One source of truth.
 *
 * Text is used exactly as written. `{name}` tokens are filled by code from the same
 * data the code acts on (see `fill`). Do not reword strings here; change the copy
 * where it is decided and then paste it in.
 */

export type Vars = Record<string, string | number>;

/** Fill `{name}` tokens. An unknown token is left visible rather than hidden. */
export function fill(template: string, vars: Vars): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const v = vars[key];
    return v === undefined ? whole : String(v);
  });
}

export const copy = {
  name: "Loanbrake",
  oneLiner:
    "Loanbrake repays part of your Aave loan on Celo before it is liquidated, from a separate wallet with a daily limit you set and can cancel.",
  browserTitle: "Loanbrake: automatic partial repayment for Aave loans on Celo",

  landing: {
    heading: "Your Aave loan on Celo, repaid in part before it gets liquidated",
    sub: "If your health factor drops to the line you choose, Loanbrake repays just enough to bring it back. It uses USD₮ you put in a separate rescue wallet. Your loan and collateral stay in your own wallet, and Loanbrake gets no approval from it.",
    inputLabel: "Wallet address with the loan",
    primaryButton: "Check my loan",
    secondaryLink: "How the limits work",
    steps: [
      "Make a rescue wallet with your fingerprint or face, and add spare USD₮.",
      "Choose when to repay, how far, and the most per day.",
      "Loanbrake watches. If it repays, you get a message with the proof. Press Stop whenever you like.",
    ],
    honestBox:
      "What it can't do: it can't help if the rescue wallet is empty, if the price falls faster than a transaction can land, or if Aave or Celo is paused. If its key were stolen, up to your daily limit could be taken each day until you press Stop.",
    liveStrip:
      "{rules} loans watched ({independent} not ours) · {rescues} repayments made · last check {seconds}s ago",
    footer:
      "Built on Celo, Aave V3 and Altana. New software with an unaudited contract. Use amounts you can afford to lose.",
    footerLinks: { proof: "Proof", status: "Status", github: "GitHub" },
    invalidInput: "That is not a Celo address.",
  },

  loan: {
    heading: "Loan {shortAddress}",
    healthFactor: "Health factor {hf}",
    collateral: "Collateral ${collateral}",
    debt: "Debt ${debt} ({debtList})",
    liqOneAsset:
      "Your loan can be liquidated if {asset} falls to about ${liqPrice}. It is ${price} now, so that is a {dropPct}% fall.",
    liqSeveral:
      "Your loan can be liquidated if your collateral as a whole loses about {dropPct}% of its value.",
    repairLine:
      "To get back to health factor {target} today you would repay about {amount} {asset}.",
    primaryButton: "Protect this loan",
    loading: "Reading your loan from Celo...",
    empty:
      "This address has no loan on Aave on Celo. If you borrowed on another chain, Loanbrake can't help yet.",
    safeByStructure:
      "Your collateral and debt move together (stablecoin against stablecoin). Price risk is low. Interest can still lower your health factor slowly.",
    unsupportedDebt:
      "Loanbrake can repay USD₮, USDC, EURm or USDm debt. Your debt is in {asset}.",
    error: "Can't reach Celo right now. Nothing has changed. Try again.",
    // Section 10.5 names this state and gives its sentence in quotes.
    liquidatableNow: "This loan can be liquidated right now",
  },

  wallet: {
    heading: "Make your rescue wallet",
    body: "This is a new wallet that only you own. Its key is a passkey on this device. It holds only the money set aside for repaying.",
    button: "Create with fingerprint or face",
    waiting: "Waiting for your device...",
    success:
      "Rescue wallet created: {address}. Do not send money until the next screen says it is saved.",
    saved:
      "Saved on this device and backed up to your Loanbrake page. You can send money now.",
    cancelled: "You closed the fingerprint prompt. Nothing was created.",
    unsupported:
      "This browser can't make a passkey. Open this page in Chrome or Safari on your phone or laptop.",
    relayDown:
      "The wallet service is not answering right now. Nothing was created and nothing was spent.",
  },

  verify: {
    heading: "Confirm this is your loan",
    body: "Sign a free message with the wallet that holds the loan. It moves nothing and approves nothing. It stops you from protecting a mistyped address.",
    button: "Sign with my loan wallet",
    mismatch: "That signature came from {signer}, not {loanAddress}.",
  },

  fund: {
    heading: "Add money to the rescue wallet",
    assetRow: "{asset} for repayments: {amount}",
    celoRow: "CELO for one-time setup: about {celoQuote} (about ${usd})",
    explainer:
      "Altana records your key in a public registry on Celo and charges about $1 for the first setup, paid in CELO. Each new key later is about $0.50.",
    sendAsset: "Send {asset}",
    sendCelo: "Send CELO",
    pending: "Sent. Waiting for Celo...",
    done: "Rescue wallet holds {balance} {asset} and {celo} CELO.",
    short: "You need {missing} more CELO before setup.",
  },

  rule: {
    heading: "When should Loanbrake repay?",
    fields: {
      line: "Repay when health factor falls below",
      target: "Bring it back to",
      perRepayment: "Most in one repayment",
      perDay: "Most per day",
      perDayHelp: "Resets at 01:00 WAT (00:00 UTC).",
      expiry: "Stop automatically after",
    },
    defaults: { line: 1.2, target: 1.4 },
    lineRange: { min: 1.05, max: 3.0 },
    expiryDays: [7, 14, 30] as const,
    preview:
      "Today: health factor {hf}. Your line is reached if {asset} falls about {dropToLine}%. The first repayment would be about {firstRepay} {asset}.",
    lineAboveHf:
      "Your line {line} is above your health factor now ({hf}). Loanbrake will repay about {amount} {asset} as soon as you turn it on.",
    lineAboveHfCheckbox: "I want that.",
    lineCloseToOne:
      "A line under 1.10 leaves little room. On 4 December 2026 WETH fell 8% in five minutes.",
    notEnoughMoney:
      "{balance} {asset} covers a repayment up to about health factor {reachable}, below your target of {target}.",
    summary: [
      "Loanbrake's key can call one thing: repay your loan through the Loanbrake contract.",
      "It can spend up to {cap} {asset} a day from the rescue wallet. Nothing else in any other wallet.",
      "The contract refuses unless your health factor is below {line}, and refuses to repay past {target}.",
      "The key ends on {expiry}. You can end it sooner with Stop.",
      "If the key were stolen, the thief could take up to {cap} {asset} a day until you press Stop or it ends.",
    ],
    setRule: "Set my rule",
    allow: "Allow Loanbrake",
    progress: {
      saving: "1 of 2: saving your rule on Celo...",
      granting: "2 of 2: granting the key...",
      checking: "Checking the permissions onchain...",
    },
    success: "Loanbrake is watching. Health factor {hf}, line {line}.",
    mismatch:
      "The permissions on Celo don't match what you chose, so Loanbrake has not started. Press Stop to remove the key.",
    errors: {
      notEnoughCelo: "Not enough CELO for setup: needs {need}, has {have}.",
      closedPrompt: "You closed the prompt. Nothing changed.",
      refused: "The wallet service refused: {sdkSentence}.",
    },
  },

  dashboard: {
    states: {
      watching: "Watching",
      closeToLine: "Close to your line",
      repayingNow: "Repaying now",
      repaid: "Repaid",
      needsMoney: "Needs money",
      dailyLimitUsed: "Daily limit used",
      expired: "Expired",
      stopped: "Stopped",
      paused: "Paused: can't read Celo",
    },
    cards: {
      healthFactor: "health factor now and line",
      balance: "rescue wallet balance",
      usedToday: "used today of {cap}",
      keyEnds: "key ends {date}",
      lastCheck: "last check {seconds}s ago",
    },
    buttons: {
      stop: "Stop Loanbrake",
      addMoney: "Add money",
      changeRule: "Change rule",
      renew: "Renew",
      withdraw: "Withdraw",
      connectTelegram: "Connect Telegram",
    },
    stopConfirm:
      "Stop Loanbrake? Its key is cancelled on Celo. Your loan and your money stay as they are. Your loan will no longer be protected.",
    stopYes: "Yes, stop",
    stopKeep: "Keep it on",
    stopping: "Cancelling the key...",
    stopped: "Stopped. The key is cancelled. Transaction {link}.",
    stopFailed:
      "The cancel did not go through: {reason}. Try again. The key is still active.",
    withdraw: "Send {amount} {asset} back to {loanAddress}",
    withdrawReserve: "Keep {reserve} {asset} for the Stop button.",
    empty: "No protection yet. Check a loan to start.",
  },

  alerts: {
    connected: "Loanbrake is connected for loan {short}. Health factor {hf}, line {line}.",
    closeToLine:
      "Health factor {hf}. Your line is {line}. Rescue wallet holds {balance} {asset}.",
    repaying: "Health factor {hf} is below {line}. Repaying {amount} {asset} now.",
    repaid: "Repaid {repaid} {asset}. Health factor {before} to {after}. {txLink}",
    partlyRepaid:
      "Repaid {repaid} {asset}, all that was available. Health factor {before} to {after}, still below your target {target}. Add money: {link}",
    walletEmpty:
      "Health factor {hf} is below your line and the rescue wallet is empty. Nothing was repaid. Repay or add money now: {link}",
    dailyLimitUsed:
      "Today's limit of {cap} {asset} is used. Health factor {hf}. The limit resets at 01:00 WAT.",
    failed:
      "The repayment did not go through: {plainReason}. Nothing was taken. Trying again.",
    notConfirmed:
      "The repayment was sent and Celo has not confirmed it. Loanbrake will not send a second one until it knows.",
    liquidated: "Your loan was liquidated before Loanbrake could act. {txLink}",
    lowMoney:
      "Rescue wallet holds {balance} {asset}. That covers only about {coverPct}% of a repayment at your line.",
    expiring: "Loanbrake's key ends in {days} days. Renew: {link}",
    expired: "Loanbrake's key has ended. Your loan is not protected.",
    stopped: "Loanbrake is stopped. Your loan is not protected.",
    cantReadCelo: "Loanbrake can't read Celo right now. Check your loan yourself: {aaveLink}",
    recovered: "Watching again.",
  },

  proof: {
    heading: "Every repayment, checked on Celo",
    sub: "Each row links to the transaction. Ours and other people's are counted separately. Refusals and failures are listed too.",
    columns: [
      "Time (WAT)",
      "Loan",
      "Whose (team or independent)",
      "Health factor before",
      "Repaid",
      "Health factor after",
      "Line set",
      "Transaction",
      "Tag check",
    ],
    lineSetAboveHf: "set above health factor",
    empty:
      "No repayments yet. {checks} checks made since {date}. The loans watched have not reached their lines.",
    // Section 10.5: a missing tag is shown as "not verified".
    tagNotVerified: "not verified",
  },
} as const;

/** Section 9.2 link targets for the footer. */
export const REPO_URL = "https://github.com/TheWeirdDee/loanbrake";
