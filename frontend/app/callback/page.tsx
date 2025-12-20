import { useEffect } from "react";
import { useNavigate } from "next/navigation";
import { enoki } from "@/lib/enoki";

export default function CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const finishLogin = async () => {
      try {
        const result = await enoki.completeLogin();

        /**
         * result contains:
         * - address
         * - jwt
         * - ephemeralPublicKey
         * - expiresAt
         */

        // ✅ Store temporarily (demo-safe)
        localStorage.setItem(
          "enoki_auth",
          JSON.stringify(result)
        );

        // Redirect back to claim page
        navigate("/", { replace: true });
      } catch (err) {
        console.error("Enoki login failed", err);
        navigate("/", { replace: true });
      }
    };

    finishLogin();
  }, [navigate]);

  return (
    <div className="p-2 text-center">
      <h2>Authorizing with Google…</h2>
      <p>Please wait</p>
    </div>
  );
}
