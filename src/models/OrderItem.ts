// OrderItem.ts
export interface OrderItem {
  id: number;
  order_id: string;
  order_date: string;
  order_day: string;
  time_slot: string;
  order_amount: string;
  payment_status: string;
  payment_method: string;
  confirmation_status: string;
  order_reference: string;
  transaction_date: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_otp: string;
  business_name: string;
  business_phone: string;
  approval_status: string;
  approval_type: string;
  order_items: any[]; // Can refine this type later
  business_listing_id: number; // Make sure this field exists in your data
}
