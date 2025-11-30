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
      <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-3xl font-bold">
        {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
      </div>
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {user.full_name || "User"}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
        <div className="flex gap-2 justify-center mt-2">
          {user.is_verified ? (
            <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">
              Verified
            </span>
          ) : (
            <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
              Unverified
            </span>
          )}
        </div>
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
