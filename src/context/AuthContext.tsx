import { Session } from "@supabase/supabase-js";
import { createContext, ReactNode, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Profile } from "../types";

interface IAuthContext {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  register: (email: string, password: string, username: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<IAuthContext>({
  session: null,
  profile: null,
  loading: true,
  signIn: async () => null,
  register: async () => null,
  signOut: async () => {},
});

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      console.log("Sessie veranderd:", newSession?.user.email ?? "uitgelogd");
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) {
      setProfile(null);
      return;
    }
    const loadProfile = async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
      console.log("Profiel geladen:", data?.username);
      setProfile(data);
    };
    loadProfile();
  }, [session?.user.id]);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const register = async (email: string, password: string, username: string): Promise<string | null> => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return error.message;
    if (!data.session || !data.user) {
      return "Bevestig eerst je e-mailadres via de mail die je kreeg.";
    }
    
    const { error: profileError } = await supabase
      .from("profiles")
      .insert({ id: data.user.id, username, avatar_url: null });
    if (profileError) return profileError.message;
    setProfile({ id: data.user.id, username, avatar_url: null });
    return null;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, profile, loading, signIn, register, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;