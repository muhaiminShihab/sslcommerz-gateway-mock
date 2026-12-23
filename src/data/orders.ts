import type { Customer, OrderTemplate } from '@/types';

const DEMO_CUSTOMER: Customer = {
  name: 'Rahim Uddin',
  email: 'rahim.uddin@example.com',
  phone: '01700000000',
  address: 'House 12, Road 5, Dhanmondi, Dhaka 1205',
};

export const ORDER_TEMPLATES: OrderTemplate[] = [
  {
    id: 'hosting',
    merchantId: 'demo-hosting',
    productName: 'Premium Web Hosting',
    productDescription: '1 year plan with 50 GB SSD storage, free SSL and daily backups',
    unitPrice: 2400,
    quantity: 1,
    charges: [{ label: 'Setup and service charge', amount: 100 }],
    customer: DEMO_CUSTOMER,
  },
  {
    id: 'headphones',
    merchantId: 'demo-gadgets',
    productName: 'Wireless Headphones',
    productDescription: 'Over-ear, noise cancelling, with 1 year official warranty',
    unitPrice: 12490,
    quantity: 1,
    charges: [{ label: 'Home delivery', amount: 120 }],
    customer: DEMO_CUSTOMER,
  },
  {
    id: 'flight',
    merchantId: 'demo-travels',
    productName: "Dhaka to Cox's Bazar return ticket",
    productDescription: 'Economy class, 20 kg checked baggage per passenger',
    unitPrice: 10800,
    quantity: 2,
    charges: [{ label: 'Convenience fee', amount: 150 }],
    customer: DEMO_CUSTOMER,
  },
];

export function getOrderTemplate(id: string): OrderTemplate {
  return ORDER_TEMPLATES.find((template) => template.id === id) ?? ORDER_TEMPLATES[0];
}
