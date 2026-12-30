import { Speaker } from "./Guidance";
import { useLanguage, LanguageSwitch } from "./language";
import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import { initial, type State } from "./model";

import {
  Route,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Compass,
} from "lucide-react";
import { Valley } from "./Valley";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const db =
  url && key?.startsWith("sb_publishable_")
    ? createClient(url, key, { auth: { flowType: "pkce" } })
    : null;
export type AccountStore = {
  start: State;
  write: (s: State) => Promise<void>;
  logout: (scope: "global" | "local") => Promise<void>;
};
function store(
  owner: string,
  body: State,
  revision: string | null,
): AccountStore {
  return {
    start: body,
    logout: async (scope) => {
      const { error } = await db!.auth.signOut({ scope });
      if (error) throw error;
      window.location.reload();
    },
    write: async (body) => {
      const next = crypto.randomUUID();
      const table = db!.from("diaries");
      const q = revision
        ? table
            .update({ body, revision: next })
            .eq("owner", owner)
            .eq("revision", revision)
        : table.insert({ owner, body, revision: next });
      const { data, error } = await q.select("revision").maybeSingle();
      if (error?.code === "23505" || (!error && !data))
        throw Error(
          "Another device changed this diary. Reload and re-enter this change.",
        );
      if (error)
        throw Error(
          "Could not confirm the save. Check your connection and reload before retrying.",
        );
      revision = next;
    },
  };
}
export function Cloud({
  children,
}: {
  children: (a?: AccountStore, leave?: () => void) => React.ReactNode;
}) {
  const { tr } = useLanguage();
  const [sync, set] = useState<AccountStore>(),
    [pending, busy] = useState(true),
    [note, msg] = useState(""),
    [preview, local] = useState(false),
    [register, signup] = useState(false);
  const current = useRef("");
  const [visible, reveal] = useState(false);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, session) => {
      const uid = session?.user.id || "";
      if (!uid) {
        current.current = "";
        set(undefined);
        busy(false);
        return;
      }
      if (uid === current.current) return;
      current.current = uid;
      set(undefined);
      busy(true);
      local(false);
      setTimeout(async () => {
        try {
          const { data, error } = await db!
            .from("diaries")
            .select("body,revision")
            .eq("owner", uid)
            .maybeSingle();
          if (current.current !== uid) return;
          if (error) throw error;
          set(store(uid, data?.body ?? initial(false), data?.revision ?? null));
          msg("");
        } catch {
          if (current.current === uid) {
            msg("Could not load the diary. Check your connection and reload.");
            current.current = "";
          }
        } finally {
          if (!current.current || current.current === uid) busy(false);
        }
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function auth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const credentials = {
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    };
    busy(true);
    msg("");
    try {
      const { data, error } = register
        ? await db!.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: "https://lifelekka.netlify.app/" },
          })
        : await db!.auth.signInWithPassword(credentials);
      if (error) throw error;
      if (!data.session) {
        msg(
          "Check your inbox. Confirm your email, then return here to sign in.",
        );
        signup(false);
        busy(false);
      }
    } catch {
      msg(
        "Unable to continue. Check your details, email verification and connection.",
      );
      busy(false);
    }
  }
  if (!url && !key) return children();
  if (!db)
    return (
      <p role="alert">
        {tr(
          "Incomplete Supabase configuration. Check the project URL and publishable key.",
        )}
      </p>
    );
  if (sync) return children(sync);
  if (preview)
    return children(undefined, () => {
      signup(false);
      reveal(false);
      msg("");
      local(false);
      window.scrollTo(0, 0);
    });
  return (
    <div className="auth">
      <div className="scene">
        <Valley />
        <div className="brand">
          <i>
            <Route />
          </i>
          {tr("LifeLekka")}
        </div>
        <div className="motto">
          {tr("Every rupee.")}
          <br />
          <em>{tr("Every turn.")}</em>
        </div>
      </div>
      <div className="entryPanel">
        <div className="welcome">
          <div className="prefs">
            <Speaker screen={register ? "register" : "login"} />
            <LanguageSwitch />
          </div>
          <h1>{register ? tr("Start your diary") : tr("Welcome back")}</h1>
          <p>
            {register
              ? tr("Keep your spending and favourite routes in one place.")
              : tr("Sign in to see your expenses, budgets and routes.")}
          </p>
          <form onSubmit={auth}>
            <label>
              {tr("Email address")}
              <div className="authField">
                <Mail />
                <input
                  name="email"
                  type="email"
                  placeholder={tr("you@example.com")}
                  required
                  autoComplete="email"
                />
              </div>
            </label>
            <label>
              {tr("Password")}
              <div className="authField">
                <LockKeyhole />
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  placeholder={
                    register
                      ? tr("At least 8 characters")
                      : tr("Enter your password")
                  }
                  autoComplete={register ? "new-password" : "current-password"}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  aria-label={
                    visible ? tr("Hide password") : tr("Show password")
                  }
                  onClick={() => reveal(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {note && (
              <small className="notice" role="status">
                {tr(note)}
              </small>
            )}
            <button className="primary" disabled={pending}>
              {pending
                ? tr("Connecting…")
                : register
                  ? tr("Create account")
                  : tr("Sign in")}
              <ArrowRight size={19} />
            </button>
          </form>
          <div className="swap">
            {register
              ? tr("Already have an account?")
              : tr("New to LifeLekka?")}{" "}
            <button
              className="link"
              disabled={pending}
              onClick={() => {
                signup(!register);
                reveal(false);
                msg("");
              }}
            >
              {register ? tr("Sign in") : tr("Create account")}
            </button>
          </div>
          <div className="divider">{tr("or")}</div>
          <button
            className="try"
            disabled={pending}
            onClick={() => local(true)}
          >
            <Compass size={20} />
            {tr("Explore a local diary")}
          </button>
          <small>{tr("Try sample entries without signing in.")}</small>
        </div>
      </div>
    </div>
  );
}
