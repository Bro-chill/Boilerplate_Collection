import { useState } from "react";
import type { Route } from "./+types/home";
import { useAuth } from "~/context/AuthContext";
import { LoginForm } from "~/components/LoginForm";
import { RegisterForm } from "~/components/RegisterForm";
import { UserProfile } from "~/components/UserProfile";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Traditional Auth Demo" },
    { name: "description", content: "Email/Password authentication" },
  ];
}

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="flex flex-col items-center gap-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Traditional Authentication
        </h1>
        {isLoading ? (
          <div className="text-gray-600 dark:text-gray-400">Loading...</div>
        ) : isAuthenticated ? (
          <UserProfile />
        ) : showRegister ? (
          <RegisterForm onSwitchToLogin={() => setShowRegister(false)} />
        ) : (
          <LoginForm onSwitchToRegister={() => setShowRegister(true)} />
        )}
      </div>
    </main>
  );
}
