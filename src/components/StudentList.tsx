"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isValidDisplayName } from "@/lib/validateDisplayName";
import { deriveNameFromEmail } from "@/lib/deriveDisplayName";

interface Spot {
  id: string;
  name: string;
  termId: string;
  _count: { entries: number };
}

interface Enrollment {
  term: { id: string; name: string; status: string };
}

interface Student {
  id: string;
  username: string;
  email: string;
  displayName: string;
  createdAt: Date;
  spots: Spot[];
  enrollments: Enrollment[];
}

interface Term {
  id: string;
  name: string;
  status: string;
}

interface Props {
  users: Student[];
  activeTerm: Term | null;
}

export default function StudentList({ users, activeTerm }: Props) {
  const router = useRouter();
  const [removing, setRemoving] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [onlyBad, setOnlyBad] = useState(false);

  const badCount = users.filter((u) => !isValidDisplayName(u.displayName)).length;

  function startEdit(s: Student) {
    const suggestion = deriveNameFromEmail(s.email).display;
    setEditing(s.id);
    setDraft(
      isValidDisplayName(s.displayName) ? s.displayName : suggestion || s.displayName
    );
    setEditError("");
  }

  async function saveName(id: string) {
    if (!isValidDisplayName(draft)) {
      setEditError("Enter a first and last name (2+ letters each).");
      return;
    }
    setSaving(true);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: draft }),
    });
    setSaving(false);
    if (!res.ok) {
      setEditError((await res.json().catch(() => null))?.error ?? "Could not save.");
      return;
    }
    setEditing(null);
    router.refresh();
  }

  const filtered = users.filter(
    (u) =>
      (!onlyBad || !isValidDisplayName(u.displayName)) &&
      (u.displayName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.username.toLowerCase().includes(search.toLowerCase()))
  );

  async function removeUser(id: string, name: string) {
    if (!confirm(`Remove ${name}? This will delete their account, spot, and all entries permanently.`)) return;
    setRemoving(id);
    await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    setRemoving(null);
    router.refresh();
  }

  const activeSpotCount = activeTerm
    ? users.filter((u) => u.spots.some((s) => s.termId === activeTerm.id)).length
    : 0;

  return (
    <section style={{ marginBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500 }}>Students</h2>
        {activeTerm && (
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
            {activeSpotCount} of {users.length} have claimed a spot this term
          </span>
        )}
      </div>

      <input
        type="text"
        placeholder="Search by name, email, or username…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ fontSize: 13, marginBottom: 12, width: "100%" }}
      />

      {badCount > 0 && (
        <label style={{ display: "block", fontSize: 12, marginBottom: 12, color: "#B45309" }}>
          <input type="checkbox" checked={onlyBad} onChange={(e) => setOnlyBad(e.target.checked)} style={{ marginRight: 6 }} />
          {badCount} student{badCount !== 1 ? "s" : ""} need a full first and last name — show only those
        </label>
      )}

      {filtered.length === 0 && (
        <p style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
          {users.length === 0 ? "No students registered yet." : "No results."}
        </p>
      )}

      <div style={{ border: "0.5px solid var(--color-border-tertiary)", borderRadius: 8, overflow: "hidden" }}>
        {filtered.map((student, i) => {
          const activeSpot = activeTerm
            ? student.spots.find((s) => s.termId === activeTerm.id)
            : null;

          return (
            <div key={student.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", padding: "11px 14px", borderTop: i === 0 ? "none" : "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", gap: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  {editing === student.id ? (
                    <>
                      <input
                        type="text"
                        value={draft}
                        autoFocus
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") saveName(student.id); if (e.key === "Escape") setEditing(null); }}
                        style={{ fontSize: 13, width: 200 }}
                      />
                      <button onClick={() => saveName(student.id)} disabled={saving} style={{ fontSize: 12, cursor: "pointer" }}>{saving ? "…" : "save"}</button>
                      <button onClick={() => setEditing(null)} style={{ fontSize: 12, background: "none", border: "none", cursor: "pointer" }}>cancel</button>
                    </>
                  ) : (
                    <>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{student.displayName}</span>
                      {!isValidDisplayName(student.displayName) && (
                        <span style={{ fontSize: 10, color: "#B45309", border: "0.5px solid #B45309", borderRadius: 4, padding: "0 5px" }}>needs full name</span>
                      )}
                      <button onClick={() => startEdit(student)} style={{ fontSize: 11, color: "var(--color-text-tertiary)", background: "none", border: "none", cursor: "pointer", padding: 0 }}>edit</button>
                    </>
                  )}
                  <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)" }}>@{student.username}</span>
                </div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{student.email}</div>
                {editing === student.id && editError && (
                  <div style={{ fontSize: 11, color: "#B91C1C", marginTop: 2 }}>{editError}</div>
                )}
                {activeSpot ? (
                  <div style={{ fontSize: 11, color: "#0F6E56", marginTop: 2 }}>
                    <Link href={`/spot/${activeSpot.id}`} style={{ color: "#0F6E56", textDecoration: "none" }}>
                      {activeSpot.name}
                    </Link>
                    {" "}· {activeSpot._count.entries} entries
                  </div>
                ) : activeTerm ? (
                  <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginTop: 2 }}>no spot claimed yet</div>
                ) : null}
              </div>
              <button onClick={() => removeUser(student.id, student.displayName)} disabled={removing === student.id} style={{ fontSize: 12, color: "var(--color-text-tertiary)", background: "none", border: "none", cursor: "pointer", padding: "2px 6px", flexShrink: 0 }}>
                {removing === student.id ? "…" : "remove"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
