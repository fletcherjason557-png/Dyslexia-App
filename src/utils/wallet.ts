export type TransactionType = 'earned' | 'withdrawn' | 'bonus';

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  amountPence: number;
  dateLabel: string;
  note: string;
}

export interface WalletState {
  balancePence: number;
  totalEarnedPence: number;
  totalWithdrawnPence: number;
  savingsGoalName: string;
  savingsGoalPence: number;
  transactions: WalletTransaction[];
}

export interface RewardSettings {
  minutesPerReward: number;
  rewardPence: number;
  parentPin: string;
}

export const DEFAULT_MINUTES_PER_REWARD = 10;
export const DEFAULT_REWARD_PENCE = 100; // £1.00

export function formatPounds(pence: number): string {
  const safe = Math.max(0, Math.round(pence));
  return `£${(safe / 100).toFixed(2)}`;
}

export function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDefaultWalletState(): WalletState {
  return {
    balancePence: 0,
    totalEarnedPence: 0,
    totalWithdrawnPence: 0,
    savingsGoalName: 'A special treat with Daddy',
    savingsGoalPence: 500, // £5.00 default wish
    transactions: [],
  };
}

export function getDefaultRewardSettings(): RewardSettings {
  return {
    minutesPerReward: DEFAULT_MINUTES_PER_REWARD,
    rewardPence: DEFAULT_REWARD_PENCE,
    parentPin: '1234',
  };
}

export function creditLearningReward(
  wallet: WalletState,
  rewardPence: number,
  note: string,
  dateLabel: string = formatTodayLabel()
): WalletState {
  const safeAmount = Math.max(0, Math.round(rewardPence));
  if (safeAmount <= 0) return wallet;

  const entry: WalletTransaction = {
    id: `tx-earn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'earned',
    amountPence: safeAmount,
    dateLabel,
    note,
  };

  return {
    ...wallet,
    balancePence: wallet.balancePence + safeAmount,
    totalEarnedPence: wallet.totalEarnedPence + safeAmount,
    transactions: [entry, ...wallet.transactions].slice(0, 60),
  };
}

export function creditParentBonus(
  wallet: WalletState,
  bonusPence: number,
  note: string,
  dateLabel: string = formatTodayLabel()
): WalletState {
  const safeAmount = Math.max(0, Math.round(bonusPence));
  if (safeAmount <= 0) return wallet;

  const entry: WalletTransaction = {
    id: `tx-bonus-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'bonus',
    amountPence: safeAmount,
    dateLabel,
    note: note.trim() || 'Bonus from Daddy for great effort',
  };

  return {
    ...wallet,
    balancePence: wallet.balancePence + safeAmount,
    totalEarnedPence: wallet.totalEarnedPence + safeAmount,
    transactions: [entry, ...wallet.transactions].slice(0, 60),
  };
}

export function withdrawPocketMoney(
  wallet: WalletState,
  amountPence: number,
  note: string,
  dateLabel: string = formatTodayLabel()
): { ok: boolean; wallet: WalletState; error?: string } {
  const safeAmount = Math.round(amountPence);
  if (!Number.isFinite(safeAmount) || safeAmount <= 0) {
    return { ok: false, wallet, error: 'Please choose an amount greater than £0.00.' };
  }
  if (safeAmount > wallet.balancePence) {
    return {
      ok: false,
      wallet,
      error: `You currently have ${formatPounds(wallet.balancePence)} available to withdraw.`,
    };
  }

  const entry: WalletTransaction = {
    id: `tx-withdraw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'withdrawn',
    amountPence: safeAmount,
    dateLabel,
    note: note.trim() || 'Spent with Daddy',
  };

  return {
    ok: true,
    wallet: {
      ...wallet,
      balancePence: wallet.balancePence - safeAmount,
      totalWithdrawnPence: wallet.totalWithdrawnPence + safeAmount,
      transactions: [entry, ...wallet.transactions].slice(0, 60),
    },
  };
}

export function computeSessionProgress(
  activeSeconds: number,
  minutesPerReward: number = DEFAULT_MINUTES_PER_REWARD
): {
  targetSeconds: number;
  clampedSeconds: number;
  minutesDone: number;
  secondsRemainder: number;
  percent: number;
  timeDisplay: string;
} {
  const targetSeconds = Math.max(60, Math.round(minutesPerReward * 60));
  const clampedSeconds = Math.max(0, Math.min(targetSeconds, Math.floor(activeSeconds)));
  const minutesDone = Math.floor(clampedSeconds / 60);
  const secondsRemainder = clampedSeconds % 60;
  const percent = Math.min(100, Math.round((clampedSeconds / targetSeconds) * 100));
  const timeDisplay = `${minutesDone}m ${String(secondsRemainder).padStart(2, '0')}s`;

  return {
    targetSeconds,
    clampedSeconds,
    minutesDone,
    secondsRemainder,
    percent,
    timeDisplay,
  };
}
