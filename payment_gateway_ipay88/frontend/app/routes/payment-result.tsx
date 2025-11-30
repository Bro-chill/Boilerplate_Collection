import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router";
import { getPaymentStatus, type PaymentStatusResponse } from "../services/api";

export function meta() {
  return [
    { title: "Payment Result" },
    { name: "description", content: "Payment result" },
  ];
}

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const [payment, setPayment] = useState<PaymentStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refNo = searchParams.get("ref_no");
  const status = searchParams.get("status");
  const transId = searchParams.get("trans_id");

  useEffect(() => {
    if (refNo) {
      getPaymentStatus(refNo)
        .then(setPayment)
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [refNo]);

  const isSuccess = status === "success";

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full" />
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <div
          className={`w-20 h-20 ${
            isSuccess ? "bg-green-100 dark:bg-green-900" : "bg-red-100 dark:bg-red-900"
          } rounded-full flex items-center justify-center mx-auto mb-6`}
        >
          {isSuccess ? (
            <svg
              className="w-10 h-10 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
            <svg
              className="w-10 h-10 text-red-600 dark:text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {isSuccess ? "Payment Successful!" : "Payment Failed"}
        </h1>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {isSuccess
            ? "Thank you for your payment. Your transaction has been completed."
            : "Unfortunately, your payment could not be processed."}
        </p>

        {payment && (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-3">
              Transaction Details
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-gray-400">Reference No:</dt>
                <dd className="font-medium text-gray-900 dark:text-white">{payment.ref_no}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-gray-400">Amount:</dt>
                <dd className="font-medium text-gray-900 dark:text-white">
                  {payment.currency} {payment.amount}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-gray-400">Product:</dt>
                <dd className="font-medium text-gray-900 dark:text-white">{payment.prod_desc}</dd>
              </div>
              {transId && (
                <div className="flex justify-between">
                  <dt className="text-gray-500 dark:text-gray-400">Transaction ID:</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{transId}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-500 dark:text-gray-400">Status:</dt>
                <dd
                  className={`font-medium ${
                    isSuccess ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {payment.status.toUpperCase()}
                </dd>
              </div>
            </dl>
          </div>
        )}

        <Link
          to="/"
          className="inline-block w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          {isSuccess ? "Back to Home" : "Try Again"}
        </Link>
      </div>
    </main>
  );
}
