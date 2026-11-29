import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthState } from '@/features/auth/useAuth';
import {
  fetchCreditPolicy,
  fetchCreditTransactions,
  fetchCreditWallet,
} from '@/services/creditService';
import type { ListCreditTransactionsParams } from '@/types/credit.types';

export const creditKeys = {
  all: ['credits'] as const,
  policy: () => ['credits', 'policy'] as const,
  wallet: (userId: string | undefined) => ['credits', 'wallet', userId] as const,
  transactions: (userId: string | undefined, params: ListCreditTransactionsParams) =>
    ['credits', 'transactions', userId, params] as const,
};

export function useCreditPolicyQuery() {
  return useQuery({
    queryKey: creditKeys.policy(),
    queryFn: fetchCreditPolicy,
    staleTime: 1000 * 60 * 10,
  });
}

export function useCreditWalletQuery(enabledOverride = true) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: creditKeys.wallet(user?.id),
    queryFn: fetchCreditWallet,
    enabled: isAuthenticated && enabledOverride,
  });
}

export function useCreditTransactionsQuery(
  params: ListCreditTransactionsParams = {},
  enabledOverride = true
) {
  const { user, accessToken } = useAuthState();
  const isAuthenticated = Boolean(user && accessToken);

  return useQuery({
    queryKey: creditKeys.transactions(user?.id, params),
    queryFn: () => fetchCreditTransactions(params),
    enabled: isAuthenticated && enabledOverride,
    placeholderData: keepPreviousData,
  });
}

