import { apiClient } from '@/lib/apiClient';
import type { ApiSuccessResponse, PaginationMeta } from '@/types/api.types';
import type {
  CreditPolicy,
  CreditTransaction,
  CreditWallet,
  ListCreditTransactionsParams,
} from '@/types/credit.types';

export async function fetchCreditPolicy(): Promise<CreditPolicy> {
  const res = await apiClient.get<ApiSuccessResponse<CreditPolicy>>('/credits/policy');
  return res.data.data;
}

export async function fetchCreditWallet(): Promise<CreditWallet> {
  const res = await apiClient.get<ApiSuccessResponse<CreditWallet>>('/credits/wallet');
  return res.data.data;
}

export async function fetchCreditTransactions(
  params: ListCreditTransactionsParams = {}
): Promise<{
  transactions: CreditTransaction[];
  meta: PaginationMeta;
}> {
  const cleanParams: Record<string, string | number> = {};
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;
  if (params.type) cleanParams.type = params.type;
  if (params.fromDate) cleanParams.fromDate = params.fromDate;
  if (params.toDate) cleanParams.toDate = params.toDate;
  if (params.sortBy) cleanParams.sortBy = params.sortBy;

  const res = await apiClient.get<ApiSuccessResponse<CreditTransaction[], PaginationMeta>>(
    '/credits/transactions',
    { params: cleanParams }
  );

  return {
    transactions: res.data.data,
    meta: res.data.meta ?? {
      page: 1,
      limit: 12,
      total: res.data.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

