const API_BASE_URL = "http://localhost:8000";

export interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
}

export interface PaymentIntentResponse {
  clientSecret: string;
}

export interface SessionStatusResponse {
  status: string;
  payment_status: string;
  customer_email: string | null;
}

export async function getStripeConfig(): Promise<{ publishableKey: string }> {
  const response = await fetch(`${API_BASE_URL}/api/config`);
  if (!response.ok) throw new Error("Failed to get Stripe config");
  return response.json();
}

export async function createCheckoutSession(
  productName: string,
  amount: number,
  currency: string = "usd",
  quantity: number = 1
): Promise<CheckoutSessionResponse> {
  const response = await fetch(`${API_BASE_URL}/api/create-checkout-session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product_name: productName,
      amount,
      currency,
      quantity,
    }),
  });
  if (!response.ok) throw new Error("Failed to create checkout session");
  return response.json();
}

export async function createPaymentIntent(
  amount: number,
  currency: string = "usd"
): Promise<PaymentIntentResponse> {
  const response = await fetch(`${API_BASE_URL}/api/create-payment-intent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, currency }),
  });
  if (!response.ok) throw new Error("Failed to create payment intent");
  return response.json();
}

export async function getSessionStatus(sessionId: string): Promise<SessionStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/session-status?session_id=${sessionId}`);
  if (!response.ok) throw new Error("Failed to get session status");
  return response.json();
}
