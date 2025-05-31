// ChangeEmail.tsx
import React, { useState } from "react";
import { sendSignInLinkToEmail } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase"; // firebase auth and firestore imports

const ChangeEmail = () => {
  const [newEmail, setNewEmail] = useState(""); // store new email input


  const handleEmailChange = async () => {
    const currentUser = auth.currentUser;

    // ensure user is logged in before proceeding
    if (!currentUser) {
      alert("No user is currently signed in.");
      return;
    }

    try {

      // create action code settings for the email verification link
      const actionCodeSettings = {
        handleCodeInApp: true,
        url: `${window.location.origin}/verify-email-change?uid=${currentUser.uid}&newEmail=${encodeURIComponent(newEmail)}`
      };

      // send verification link to the new email
      await sendSignInLinkToEmail(auth, newEmail, actionCodeSettings);

      // update email field in the users collection for reference
      const userDocRef = doc(db, "users", currentUser.uid);
      await setDoc(userDocRef, { email: newEmail }, { merge: true });

      alert("Verification email sent to new address. Please check your inbox.");
    } catch (error) {
      console.error("Email change failed:", error);
      alert("Error sending email link: " + error.message);
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-4">Change Email</h1>
      <input
        type="email"
        placeholder="Enter new email"
        value={newEmail}
        onChange={(e) => setNewEmail(e.target.value)}
        className="border px-3 py-2 w-full mb-4"
      />
      <button
        onClick={handleEmailChange}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Send Verification Link
      </button>
    </div>
  );
};

export default ChangeEmail;
