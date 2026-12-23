export interface Merchant {
  id: string;
  name: string;
  tagline: string;
  initials: string;
  accent: string;
}

export interface Customer {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface OrderCharge {
  label: string;
  amount: number;
}

export interface OrderTemplate {
  id: string;
  merchantId: string;
  productName: string;
  productDescription: string;
  unitPrice: number;
  quantity: number;
  charges: OrderCharge[];
  customer: Customer;
}

export interface Order {
  id: string;
  templateId: string;
  merchant: Merchant;
  productName: string;
  productDescription: string;
  unitPrice: number;
  quantity: number;
  charges: OrderCharge[];
  customer: Customer;
  paid: boolean;
}
