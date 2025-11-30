import type { Route } from "./+types/home";
import { PaymentForm } from "../components/PaymentForm";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "iPay88 Payment Gateway" },
    { name: "description", content: "Secure payment processing with iPay88" },
  ];
}

export default function Home() {
  return (
    <main className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 py-12">
      <div className="container mx-auto px-4">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            🇲🇾 iPay88 Payment Gateway
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Malaysia's leading payment gateway
          </p>
        </header>
        <PaymentForm />
      </div>
    </main>
  );
}
