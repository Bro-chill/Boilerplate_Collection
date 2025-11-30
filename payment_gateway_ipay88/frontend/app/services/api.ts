const API_BASE_URL = "http://localhost:8000";

export interface PaymentMethod {
  id: number;
  name: string;
}

export interface PaymentFormData {
  MerchantCode: string;
  PaymentId: string;
  RefNo: string;
  Amount: string;
  Currency: string;
  ProdDesc: string;
  UserName: string;
  UserEmail: string;
  UserContact: string;
  Remark: string;
  Lang: string;
  Signature: string;
  ResponseURL: string;
  BackendURL: string;
}

export interface CreatePaymentResponse {
  payment_url: string;
  form_data: PaymentFormData;
}

export interface PaymentStatusResponse {
  ref_no: string;
  amount: string;
  currency: string;
  prod_desc: string;
  user_name: string;
  user_email: string;
  status: string;
  created_at: string;
  trans_id?: string;
  auth_code?: string;
  error_desc?: string;
}

export async function createPayment(
  refNo: string,
  amount: number,
  prodDesc: string,
  userName: string,
  userEmail: string,
  userContact: string,
  paymentId: number = 2,
  currency: string = "MYR"
): Promise<CreatePaymentResponse> {
  const response = await fetch(`${API_BASE_URL}/api/create-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ref_no: refNo,
      amount,
      currency,
      prod_desc: prodDesc,
      user_name: userName,
      user_email: userEmail,
      user_contact: userContact,
      payment_id: paymentId,
    }),
  });
  if (!response.ok) throw new Error("Failed to create payment");
  return response.json();
}

export async function getPaymentStatus(refNo: string): Promise<PaymentStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/payment-status/${refNo}`);
  if (!response.ok) throw new Error("Failed to get payment status");
  return response.json();
}

export async function getPaymentMethods(): Promise<{ methods: PaymentMethod[] }> {
  const response = await fetch(`${API_BASE_URL}/api/payment-methods`);
  if (!response.ok) throw new Error("Failed to get payment methods");
  return response.json();
}

export function generateRefNo(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `ORD-${timestamp}-${random}`.toUpperCase();
}
