import type { LearningRequestStatus, LearningRequestType } from './learningRequest.types';

export type CreditTransactionType =
  | 'WELCOME_BONUS'
  | 'CREDIT_RESERVED'
  | 'CREDIT_RELEASED'
  | 'LEARNING_SPENT'
  | 'TEACHING_EARNED'
  | 'ADMIN_ADJUSTMENT';

export type CreditDirection = 'CREDIT' | 'DEBIT' | 'HOLD' | 'RELEASE';

export interface CreditPolicy {
  welcomeCredits: number;
  standardRequestCost: number;
  standardProviderReward: number;
  minimumWalletBalance: number;
  skillPostingCost: number;
  requestSubmissionCost: number;
  matchAcceptanceCost: number;
  currencyMode: string;
  monetaryPaymentsEnabled: boolean;
  cancellationPolicySummary: string;
}

export interface CreditTransactionRequestSummary {
  id: string;
  requestType: LearningRequestType;
  status: LearningRequestStatus;
  skillTitle: string;
}

export interface CreditTransaction {
  id: string;
  userId: string;
  learningRequestId: string | null;
  learningRequest: CreditTransactionRequestSummary | null;
  transactionType: CreditTransactionType;
  direction: CreditDirection;
  amount: number;
  availableBalanceBefore: number;
  availableBalanceAfter: number;
  reservedBalanceBefore: number;
  reservedBalanceAfter: number;
  description: string;
  createdAt: string;
}

export interface CreditWallet {
  availableCredits: number;
  reservedCredits: number;
  totalCreditsOwned: number;
  lifetimeEarned: number;
  lifetimeSpent: number;
  recentTransactions: CreditTransaction[];
  policy: CreditPolicy;
}

export interface ListCreditTransactionsParams {
  page?: number;
  limit?: number;
  type?: CreditTransactionType | '';
  fromDate?: string;
  toDate?: string;
  sortBy?: 'newest' | 'oldest';
}

