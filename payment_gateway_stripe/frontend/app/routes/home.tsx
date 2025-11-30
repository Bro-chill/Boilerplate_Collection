import type { Route } from "./+types/home";
import { PaymentForm } from "../components/PaymentForm";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Stripe Payment Gateway" },
    { name: "description", content: "Secure payment processing with Stripe" },
  ];
}

export default function Home() {
  return (
    <main className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-4">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            💳 Stripe Payment Gateway
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Secure, fast, and reliable payment processing
          </p>
        </header>
        <PaymentForm />
      </div>
    </main>
  );
}
