"use client";

import { useCallback, useEffect, useState } from "react";

interface AdminUserDTO {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "USER" | "ADMIN";
  isBlocked: boolean;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserDTO[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    const query = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : "";
    try {
      const res = await fetch(`/api/admin/users${query}`, {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Unable to load users.");
        return;
      }
      const data = (await res.json()) as { users?: AdminUserDTO[] };
      setUsers(data.users ?? []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    let active = true;
    const query = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : "";
    fetch(`/api/admin/users${query}`, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load users.");
          return;
        }
        const data = (await res.json()) as { users?: AdminUserDTO[] };
        if (active) setUsers(data.users ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  const toggleBlock = async (user: AdminUserDTO) => {
    setError("");
    const res = await fetch(`/api/admin/users/${user._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isBlocked: !user.isBlocked }),
    });
    const data = (await res.json()) as { message?: string };
    if (!res.ok) {
      setError(data.message || "Unable to update user.");
      return;
    }
    await loadUsers();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">People</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink">
          Customer Management
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          View registered customers and manage account access.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 border border-line bg-canvas p-4">
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand placeholder:text-muted"
        />
      </div>

      {error && (
        <div className="border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse bg-line/40" />
      ) : users.length === 0 ? (
        <div className="border border-dashed border-line-strong bg-canvas p-12 text-center text-sm text-muted">
          No customers found.
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-canvas">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-muted">
                <th className="px-6 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-6 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-surface/60">
                  <td className="px-6 py-3">
                    <p className="font-medium text-ink">{u.name}</p>
                    <p className="text-xs text-muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{u.phone || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        u.role === "ADMIN"
                          ? "border-gold/40 bg-gold/10 text-gold"
                          : "border-line-strong bg-surface text-muted"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                        u.isBlocked
                          ? "border-danger/30 bg-danger/10 text-danger"
                          : "border-success/30 bg-success/10 text-success"
                      }`}
                    >
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(u.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-6 py-3 text-right">
                    {u.role !== "ADMIN" && (
                      <button
                        type="button"
                        onClick={() => void toggleBlock(u)}
                        className={`border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                          u.isBlocked
                            ? "border-line text-ink hover:border-ink"
                            : "border-danger/40 text-danger hover:bg-danger/5"
                        }`}
                      >
                        {u.isBlocked ? "Unblock" : "Block"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
