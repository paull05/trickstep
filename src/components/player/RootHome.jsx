import { Navigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Welcome from "@/pages/Welcome";

export default function RootHome() {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#efe0c8]">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  if (!user) return <Welcome />;

  return <Navigate to="/play" replace />;
}