import type { Route } from "./+types/home";
import { useAuth } from "~/context/AuthContext";
import { LoginButtons } from "~/components/LoginButtons";
import { UserProfile } from "~/components/UserProfile";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Social Auth Demo" },
    { name: "description", content: "OAuth authentication with Google and Facebook" },
  ];
}

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="flex flex-col items-center gap-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Social Authentication
        </h1>
        {isLoading ? (
          <div className="text-gray-600 dark:text-gray-400">Loading...</div>
        ) : isAuthenticated ? (
          <UserProfile />
        ) : (
          <div className="flex flex-col items-center gap-6">
            <p className="text-gray-600 dark:text-gray-400">
              Sign in to continue
            </p>
            <LoginButtons />
          </div>
        )}
      </div>
    </main>
  );
}
