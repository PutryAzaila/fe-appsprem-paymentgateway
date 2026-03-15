import { apiClient, unwrapData } from '../http/api-client';

export interface CreatePublicOrderPayload {
  productId: string | number;
  name: string;
  email: string;
  phone: string;
}

export interface PublicOrder {
  orderCode: string;
  amount: number;
  status: string;
  product: string;
}

function mapOrder(raw: any): PublicOrder {
  return {
    orderCode: raw?.order_code || '',
    amount: Number(raw?.amount || 0),
    status: raw?.status || 'pending',
    product: raw?.product || '',
  };
}

export const ordersService = {
  async createPublic(payload: CreatePublicOrderPayload): Promise<PublicOrder> {
    const response = await apiClient.post<any>('/public/orders', {
      product_id: Number(payload.productId),
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
    });

    return mapOrder(unwrapData<any>(response));
  },
};
