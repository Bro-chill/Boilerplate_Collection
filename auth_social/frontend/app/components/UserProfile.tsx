import { useAuth } from "~/context/AuthContext";

export function UserProfile() {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return <div className="text-center">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg max-w-sm w-full">
      {user.avatar_url && (
        <img
          src={user.avatar_url}
          alt={user.full_name || "User avatar"}
          className="w-20 h-20 rounded-full border-4 border-blue-500"
        />
      )}
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {user.full_name || "User"}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
          Signed in with {user.provider}
        </p>
      </div>
      <button
        onClick={logout}
        className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
      >
        Sign Out
      </button>
    </div>
  );
}
