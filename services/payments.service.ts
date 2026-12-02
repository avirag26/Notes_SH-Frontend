import { api } from "@/lib/api";
import type { ApiEnvelope, CreatorSummary, Paginated, Transaction } from "@/types";

export interface CreatePaymentResult {
  transaction: Transaction;
  creator: CreatorSummary;
}

export const paymentsService = {
  async create(payload: { noteId: string; chocolateQuantity: number; amount: number; message?: string }) {
    const { data } = await api.post<ApiEnvelope<CreatePaymentResult>>("/payments/create", payload);
    return data.data;
  },
  async simulateSuccess(id: string) {
    const { data } = await api.post<ApiEnvelope<{ transaction: Transaction }>>(`/payments/${id}/simulate-success`);
    return data;
  },
  async simulateFailure(id: string, reason?: string) {
    const { data } = await api.post<ApiEnvelope<{ transaction: Transaction }>>(`/payments/${id}/simulate-failure`, { reason });
    return data;
  },
  async cancel(id: string) {
    const { data } = await api.post<ApiEnvelope<{ transaction: Transaction }>>(`/payments/${id}/cancel`);
    return data;
  },
  async myTransactions(params: { page?: number; limit?: number; status?: string }): Promise<Paginated<Transaction>> {
    const { data } = await api.get<ApiEnvelope<{ transactions: Transaction[] }>>("/payments/my-transactions", { params });
    return { items: data.data.transactions, meta: data.meta! };
  },
  async received(params: { page?: number; limit?: number }): Promise<Paginated<Transaction>> {
    const { data } = await api.get<ApiEnvelope<{ transactions: Transaction[] }>>("/payments/received", { params });
    return { items: data.data.transactions, meta: data.meta! };
  },
};
