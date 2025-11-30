import { useState } from "react";
import { createCheckoutSession } from "../services/api";

interface Product {
  id: string;
  name: string;
  price: number; // in cents
  description: string;
}

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "prod_1",
    name: "Basic Plan",
    price: 999,
    description: "Perfect for getting started",
  },
  {
    id: "prod_2",
    name: "Pro Plan",
    price: 2999,
    description: "Best for professionals",
  },
  {
    id: "prod_3",
    name: "Enterprise Plan",
    price: 9999,
    description: "For large organizations",
  },
];

export function PaymentForm() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async (product: Product) => {
    setLoading(product.id);
    setError(null);

    try {
      const { url } = await createCheckoutSession(product.name, product.price);
      // Redirect to Stripe Checkout
      window.location.href = url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(null);
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-center mb-8 text-gray-800 dark:text-white">
        Choose Your Plan
      </h2>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SAMPLE_PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 flex flex-col border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow"
          >
            <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
              {product.name}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4 flex-1">
              {product.description}
            </p>
            <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-6">
              {formatPrice(product.price)}
              <span className="text-sm font-normal text-gray-500">/month</span>
            </div>
            <button
              onClick={() => handleCheckout(product)}
              disabled={loading !== null}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold rounded-lg transition-colors disabled:cursor-not-allowed"
            >
              {loading === product.id ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processing...
                </span>
              ) : (
                "Subscribe Now"
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
