import { getMerchant } from '@/data/merchants';
import { getOrderTemplate } from '@/data/orders';
import type { Order } from '@/types';
import { createOrderId } from './ids';

export const MAX_QUANTITY = 10;

export function createOrder(templateId: string, sequence: number): Order {
  const template = getOrderTemplate(templateId);
  return {
    id: createOrderId(sequence),
    templateId: template.id,
    merchant: getMerchant(template.merchantId),
    productName: template.productName,
    productDescription: template.productDescription,
    unitPrice: template.unitPrice,
    quantity: template.quantity,
    charges: template.charges,
    customer: template.customer,
    paid: false,
  };
}

export function getOrderSubtotal(order: Order): number {
  return order.unitPrice * order.quantity;
}

export function getOrderTotal(order: Order): number {
  return order.charges.reduce((sum, charge) => sum + charge.amount, getOrderSubtotal(order));
}
