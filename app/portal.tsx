"use client";

import { useEffect, useState, type FormEvent } from "react";
import { site } from "./site-content";

type Account = { email: string; role: "admin" | "user" };
type Member = { email: string; name: string; suspended: boolean };
type Item = { id: string; owner: string; title: string; detail: string; status: string };
type Result = { error?: string; user?: Account | null; users?: Member[]; next?: string | null; records?: Item[] };

async function request(operation: string, fields?: Record<string, string | boolean>): Promise<Result> {
  const response = await fetch("/api/site/" + operation, fields ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields),
  } : undefined);
  const result = await response.json() as Result;
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result;
}

export default function Portal({ admin = false }: { admin?: boolean }) {
  const [user, setUser] = useState<Account | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [records, setRecords] = useState<Item[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [signup, setSignup] = useState(false);
  const [pending, setPending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");

  async function refresh(account: Account | null) {
    if (!account || (admin && account.role !== "admin")) return;
    if (admin) {
      const result = await request("users");
      setMembers(result.users ?? []);
      setCursor(result.next ?? null);
    }
    setRecords((await request("records")).records ?? []);
  }

  useEffect(() => {
    let mounted = true;
    request("session").then(async ({ user: account }) => {
      if (!mounted) return;
      setUser(account ?? null);
      await refresh(account ?? null);
    }).catch((error: unknown) => {
      if (mounted && error instanceof Error) setMessage(error.message);
    }).finally(() => { if (mounted) setLoaded(true); });
    return () => { mounted = false; };
  }, [admin]);

  async function action(fn: () => Promise<void>) {
    setPending(true);
    setMessage("");
    try { await fn(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "The request failed."); }
    finally { setPending(false); }
  }

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void action(async () => {
      const result = await request(signup ? "signup" : "login", {
        email: String(fields.get("email") ?? ""), password: String(fields.get("password") ?? ""),
        name: String(fields.get("name") ?? ""),
      });
      setUser(result.user ?? null);
      await refresh(result.user ?? null);
    });
  }

  function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void action(async () => {
      await request("records", { title: String(fields.get("title") ?? ""), detail: String(fields.get("detail") ?? "") });
      await refresh(user);
      form.reset();
      setMessage("Record saved.");
    });
  }

  return <main className="portal">
    <h1>{admin ? "Administration" : "Your workspace"}</h1>
    <p className="feedback" role="status">{message || (!loaded ? "Loading…" : "")}</p>
    {loaded && !user && <form onSubmit={signIn} className="form">
      {signup && <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>}
      <label>Email<input type="email" name="email" autoComplete="username" required /></label>
      <label>Password<input type="password" name="password" autoComplete={signup ? "new-password" : "current-password"} required /></label>
      <button className="button primary" disabled={pending}>{signup ? "Create account" : "Sign in"}</button>
      {!admin && <button type="button" className="button outline" onClick={() => setSignup(!signup)}>
        {signup ? "Already have an account?" : "Create an account"}
      </button>}
    </form>}
    {user && <>
      <div className="account-line"><p>{user.email}</p><button className="button outline" disabled={pending} onClick={() => {
        void action(async () => { await request("logout", {}); setUser(null); setRecords([]); setMembers([]); });
      }}>Sign out</button></div>
      {admin && user.role !== "admin" && <p>Administrator access is required.</p>}
      {admin && user.role === "admin" && <section className="panel"><h2>User accounts</h2>
        {members.length === 0 && <p>No user accounts yet.</p>}
        <ul className="record-list">{members.map((member) => <li key={member.email}>
          <div><strong>{member.name}</strong><span>{member.email}</span></div>
          <button className="button outline" disabled={pending} onClick={() => {
            void action(async () => {
              await request("users", { email: member.email, suspended: !member.suspended });
              await refresh(user);
            });
          }}>{member.suspended ? "Restore access" : "Suspend access"}</button>
        </li>)}</ul>
        {cursor && <button className="button outline" disabled={pending} onClick={() => {
          void action(async () => {
            const result = await request("users?after=" + encodeURIComponent(cursor));
            setMembers([...members, ...(result.users ?? [])]);
            setCursor(result.next ?? null);
          });
        }}>Load more users</button>}
      </section>}
      {!admin && <form onSubmit={createRecord} className="form panel">
        <h2>New {site.record.toLowerCase()}</h2>
        <label>Title<input name="title" required maxLength={120} /></label>
        <label>Details<textarea name="detail" required rows={4} maxLength={2000} /></label>
        <button className="button primary" disabled={pending}>Save record</button>
      </form>}
      {(!admin || user.role === "admin") && <section className="panel"><h2>{admin ? "Submitted records" : "Saved records"}</h2>
        {records.length === 0 && <p>No records yet.</p>}
        <ul className="record-list">{records.map((record) => <li key={record.id}>
          <div><strong>{record.title}</strong><span>{record.detail}</span><span>{record.status}{admin && " · " + record.owner}</span></div>
          {admin && record.status !== "Reviewed" && <button className="button outline" disabled={pending} onClick={() => {
            void action(async () => { await request("review-record", { id: record.id }); await refresh(user); });
          }}>Mark reviewed</button>}
        </li>)}</ul>
      </section>}
    </>}
  </main>;
}
