import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  User,
  Bell,
  Shield,
  Palette,
  Download,
  Mail,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { updateEmail, updatePassword, EmailAuthProvider, reauthenticateWithCredential, sendSignInLinkToEmail, } from "firebase/auth";
import { useAuth } from "@/contexts/AuthContext";          
import { db, auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

// settings component 
const Settings: React.FC = () => {
  // refreshLogin comes from context
  const { currentUser, logout, refreshLogin } = useAuth();
  const navigate = useNavigate();

  // local state //
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [autoSave, setAutoSave] = useState(true);

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  // firestore – load existing prefs 
  useEffect(() => {
    const load = async () => {
      if (!currentUser) return;
      const snap = await getDoc(doc(db, "users", currentUser.uid));
      const s = snap.data()?.settings;
      if (s) {
        setNotifications(s.notifications ?? true);
        setEmailNotifications(s.emailNotifications ?? false);
        setAutoSave(s.autoSave ?? true);
      }
    };
    load();
  }, [currentUser]);

  const saveSettingsDoc = (extra: object = {}) =>
    currentUser &&
    setDoc(
      doc(db, "users", currentUser.uid),
      {
        email: currentUser.email,
        settings: { notifications, emailNotifications, autoSave },
        ...extra,
      },
      { merge: true }
    );

  // update e-mail 
  const handleEmailChange = async () => {
    if (!currentUser) return;
    if (!newEmail.includes("@")) return window.alert("Enter a valid email");
    if (!currentPwd) return window.alert("Enter your current password");

    if (currentUser.providerData[0]?.providerId !== "password") {
      return window.alert(
        "Email update is only allowed for email/password accounts."
      );
    }

    try {
     
      // re-authenticate so firebase proceeds  
      const cred = EmailAuthProvider.credential(currentUser.email!, currentPwd);
      await reauthenticateWithCredential(currentUser, cred);
    
      // tell firebase to e-mail the new address 
      await sendSignInLinkToEmail(auth, newEmail, {
        handleCodeInApp: true,
        url: `${window.location.origin}/verify-email-change`
            + `?uid=${currentUser.uid}`
            + `&newEmail=${encodeURIComponent(newEmail)}`,
        });
        // optional keep track of the pending change
        await saveSettingsDoc({ pendingEmail: newEmail });

        window.alert(
        "We’ve emailed a verification link to your new address. " +
          "Open it to finish the update."
       );

      // reset UI
      setShowEmailForm(false);
      setNewEmail("");
      setCurrentPwd("");
      
    } catch (err: any) {
      console.error("Email update failed:", err);
      window.alert(err.message || "Failed to update email");
    }
  };

  // update password 
  const handlePasswordChange = async () => {
    if (!currentUser) return;
    if (newPwd.length < 6) return window.alert("Password too short");
    if (newPwd !== confirmPwd) return window.alert("Passwords do not match");

    if (currentUser.providerData[0]?.providerId !== "password") {
      return window.alert(
        "Password update is only allowed for email/password accounts."
      );
    }

    try {
      // re-authenticate once
      await refreshLogin(currentPwd);

      await updatePassword(currentUser, newPwd);

      window.alert("Password updated!");
      setShowPasswordForm(false);
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
    } catch (err: any) {
      console.error("Password update failed:", err);
      window.alert(err.message || "Failed to update password");
    }
  };

  // misc 
  const handleExportData = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            email: currentUser?.email,
            settings: { notifications, emailNotifications, autoSave },
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), {
      href: url,
      download: "photobooth-data.json",
    }).click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAccount = async () => {
    if (!currentUser) return;
  
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This cannot be undone."
    );
    if (!confirmed) return;
  
    try {
      // opptionally delete user data from Firestore
      await setDoc(doc(db, "users", currentUser.uid), {}, { merge: false });
  
      // delete Firebase Auth user
      await currentUser.delete();
  
      window.alert("Your account has been deleted.");
      await logout(); // from AuthContext
      navigate("/");
  
    } catch (err: any) {
      if (err.code === "auth/requires-recent-login") {
        window.alert(
          "Please log out and log in again before deleting your account, as this is a sensitive operation."
        );
      } else {
        console.error("Delete account failed:", err);
        window.alert(err.message || "Failed to delete account.");
      }
    }
  };
  
  

  /* UI */
  return (
    <div className="min-h-screen bg-gradient-to-br via-white to-photobooth-accent">
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="flex items-center mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mr-4">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        </div>

        <div className="grid gap-6">
          {/* Account card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Account
              </CardTitle>
              <CardDescription>Manage your login credentials</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* email */}
              <Row
                label="Email"
                value={currentUser?.email ?? ""}
                onEdit={() => setShowEmailForm(!showEmailForm)}
                icon={<Mail className="mr-2 h-4 w-4" />}
              />

              {showEmailForm && (
                <EditBox>
                  <Input
                    placeholder="New email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                  <Input
                    placeholder="Current password"
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                  />
                  <ActionBtns
                    onSave={handleEmailChange}
                    onCancel={() => setShowEmailForm(false)}
                  />
                </EditBox>
              )}

              <Separator />

              {/* password */}
              <Row
                label="Password"
                value="••••••••"
                onEdit={() => setShowPasswordForm(!showPasswordForm)}
                icon={<Lock className="mr-2 h-4 w-4" />}
              />

              {showPasswordForm && (
                <EditBox>
                  <Input
                    placeholder="Current password"
                    type="password"
                    value={currentPwd}
                    onChange={(e) => setCurrentPwd(e.target.value)}
                  />
                  <Input
                    placeholder="New password"
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                  />
                  <Input
                    placeholder="Confirm password"
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                  />
                  <ActionBtns
                    onSave={handlePasswordChange}
                    onCancel={() => setShowPasswordForm(false)}
                  />
                </EditBox>
              )}
            </CardContent>
          </Card>

          {/* notifications */}
          <PrefCard
            icon={<Bell className="h-5 w-5" />}
            title="Notifications"
            rows={[
              {
                label: "Push Notifications",
                desc: "Receive browser push notifications",
                checked: notifications,
                onChange: (v) => {
                  setNotifications(v);
                  saveSettingsDoc({ "settings.notifications": v });
                },
              },
              {
                label: "Email Notifications",
                desc: "Receive updates via email",
                checked: emailNotifications,
                onChange: (v) => {
                  setEmailNotifications(v);
                  saveSettingsDoc({ "settings.emailNotifications": v });
                },
              },
            ]}
          />

          {/* preferences */}
          <PrefCard
            icon={<Palette className="h-5 w-5" />}
            title="Preferences"
            rows={[
              {
                label: "Auto-save photos",
                desc: "Automatically save photos to gallery",
                checked: autoSave,
                onChange: (v) => {
                  setAutoSave(v);
                  saveSettingsDoc({ "settings.autoSave": v });
                },
              },
            ]}
          />

          {/* privacy */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy &amp; Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" onClick={handleExportData}>
                <Download className="mr-2 h-4 w-4" />
                Export my data
              </Button>
              <Separator />
              <Button variant="destructive" onClick={handleDeleteAccount}>
                Delete account
              </Button>
            </CardContent>
          </Card>

          {/* save-all */}
          <div className="flex justify-end">
            <Button
              onClick={() =>
                saveSettingsDoc().then(() => alert("Settings saved!"))
              }
            >
              Save All
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* tiny helpers for cleaner JSX */
const Row = ({
  label,
  value,
  onEdit,
  icon,
}: {
  label: string;
  value: string;
  onEdit: () => void;
  icon: React.ReactNode;
}) => (
  <div className="flex items-center justify-between">
    <div>
      <Label>{label}</Label>
      <p className="text-sm text-gray-500">{value}</p>
    </div>
    <Button variant="outline" size="sm" onClick={onEdit}>
      {icon}
      Change
    </Button>
  </div>
);

const EditBox: React.FC<React.PropsWithChildren> = ({ children }) => (
  <div className="space-y-2 mt-2">{children}</div>
);

const ActionBtns = ({
  onSave,
  onCancel,
}: {
  onSave: () => void;
  onCancel: () => void;
}) => (
  <div className="flex gap-2 mt-2">
    <Button onClick={onSave}>Save</Button>
    <Button variant="outline" onClick={onCancel}>
      Cancel
    </Button>
  </div>
);

const PrefCard = ({
  icon,
  title,
  rows,
}: {
  icon: React.ReactNode;
  title: string;
  rows: {
    label: string;
    desc: string;
    checked: boolean;
    onChange: (v: boolean) => void;
  }[];
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent>
      {rows.map(({ label, desc, checked, onChange }, i) => (
        <div
          key={i}
          className="flex items-center justify-between py-2 border-b last:border-b-0"
        >
          <div>
            <Label>{label}</Label>
            <p className="text-sm text-gray-500">{desc}</p>
          </div>
          <Switch checked={checked} onCheckedChange={onChange} />
        </div>
      ))}
    </CardContent>
  </Card>
);

export default Settings;
