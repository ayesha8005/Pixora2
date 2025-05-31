import React, { createContext, useContext, useState, useEffect } from "react";
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";


/* type definition */
interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  /** 👇 add */
  refreshLogin: (password: string) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /* auth-state listener */
  useEffect(() => onAuthStateChanged(auth, u => { setCurrentUser(u); setIsLoading(false); }), []);

  /* helper functions */
  const signup  = (e: string, p: string) => createUserWithEmailAndPassword(auth, e, p).then(c => c.user);
  const login   = (e: string, p: string) => signInWithEmailAndPassword(auth, e, p).then(c => c.user);
  const logout  = () => signOut(auth);

  
  const refreshLogin = async (password: string) => {
    if (!currentUser?.email) throw new Error("No logged-in email user");
    // throws auth/wrong-password if the pwd is wrong
    const credential = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, credential);
  };

  /* context value */
  const value: AuthContextType = {
    currentUser,
    login,
    signup,
    logout,
    refreshLogin,     
    isLoading,
  };

  return <AuthContext.Provider value={value}>{!isLoading && children}</AuthContext.Provider>;
};
