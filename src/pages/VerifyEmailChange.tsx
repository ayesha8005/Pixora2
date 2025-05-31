import { useEffect } from "react";
import { auth } from "@/lib/firebase"; 
import { updateEmail, signInWithEmailLink, isSignInWithEmailLink } from "firebase/auth";
import { useSearchParams } from "react-router-dom";

const VerifyEmailChange = () => {
  const [params] = useSearchParams();

  useEffect(() => {
    const newEmail = params.get("newEmail");
    const uid = params.get("uid");

    if (!newEmail || !isSignInWithEmailLink(auth, window.location.href)) {
      alert("Invalid or expired verification link.");
      return;
    }

    (async () => {
      try {
        // this signs in the user using the link, required by Firebase)
        const result = await signInWithEmailLink(auth, newEmail, window.location.href);
        console.log("Signed in:", result.user);

        // optional update email in firebase auth
        await updateEmail(result.user, newEmail);

        alert("Email updated successfully.");
        window.location.href = "/dashboard"; // redirect
      } catch (error) {
        console.error("Verification failed:", error);
        alert("Failed to verify email change.");
      }
    })();
  }, []);

  return <p>Verifying email...</p>;
};

export default VerifyEmailChange;
