import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { authAPI } from "~/lib/api";
import { useAuth } from "~/context/AuthContext";

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");

      if (accessToken && refreshToken) {
        authAPI.setTokens({ access_token: accessToken, refresh_token: refreshToken });
        await refreshUser();
        navigate("/");
      } else {
        // Handle error
        navigate("/?error=auth_failed");
      }
    };

    handleCallback();
  }, [searchParams, navigate, refreshUser]);

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Completing sign in...</p>
      </div>
    </main>
  );
}
