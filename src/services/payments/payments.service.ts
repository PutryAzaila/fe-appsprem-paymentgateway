import { apiClient, unwrapData } from '../http/api-client';

export interface CreatePaymentPayload {
  orderCode: string;
}

export interface PaymentSession {
  orderCode: string;
  snapToken: string | null;
  redirectUrl: string | null;
  clientKey: string | null;
}

function mapPayment(raw: any): PaymentSession {
  return {
    orderCode: raw?.order_code || '',
    snapToken: raw?.snap_token || null,
    redirectUrl: raw?.redirect_url || null,
    clientKey: raw?.client_key || null,
  };
}

export const paymentsService = {
  async createPublic(payload: CreatePaymentPayload): Promise<PaymentSession> {
    const response = await apiClient.post<any>('/public/payments/create', {
      order_code: payload.orderCode,
    });

    return mapPayment(unwrapData<any>(response));
  },
};
