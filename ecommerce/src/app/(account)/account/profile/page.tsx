"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/stores/auth.store";

interface SavedAddress {
  _id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const INPUT_CLASS =
  "w-full border border-line bg-canvas px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-ink disabled:border-line disabled:bg-surface disabled:text-muted";
const LABEL_CLASS =
  "mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted";
const BUTTON_CLASS =
  "bg-brand px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-brand-soft disabled:opacity-60";
const PANEL_CLASS = "border border-line bg-surface p-6 lg:p-8";

const EMPTY_ADDRESS_FORM = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  isDefault: false,
};

export default function AccountProfilePage() {
  const { user, fetchUser, setUser } = useAuthStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addrForm, setAddrForm] = useState({ ...EMPTY_ADDRESS_FORM });
  const [addrErr, setAddrErr] = useState("");

  useEffect(() => {
    void fetchUser().then((u) => {
      if (u) {
        setName(u.name);
        setPhone(u.phone);
      }
    });

    fetch("/api/account/addresses", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { addresses?: SavedAddress[] } | null) => {
        if (d?.addresses) setAddresses(d.addresses);
      })
      .catch(() => undefined);
  }, [fetchUser]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, phone }),
      });
      const data = (await res.json()) as {
        message?: string;
        user?: typeof user;
      };
      if (!res.ok || !data.user) {
        setProfileErr(data.message || "Unable to update profile.");
        return;
      }
      setUser(data.user);
      setProfileMsg("Profile updated successfully.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    setSavingPw(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setPwErr(data.message || "Unable to update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated successfully.");
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrErr("");
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(addrForm),
    });
    const data = (await res.json()) as {
      message?: string;
      addresses?: SavedAddress[];
    };
    if (!res.ok || !data.addresses) {
      setAddrErr(data.message || "Unable to add address.");
      return;
    }
    setAddresses(data.addresses);
    setAddrForm({ ...EMPTY_ADDRESS_FORM });
  };

  const handleSetDefault = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ isDefault: true }),
    });
    const data = (await res.json()) as { addresses?: SavedAddress[] };
    if (res.ok && data.addresses) setAddresses(data.addresses);
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = (await res.json()) as { addresses?: SavedAddress[] };
    if (res.ok && data.addresses) setAddresses(data.addresses);
  };

  return (
    <div className="space-y-12">
      <div>
        <p className="eyebrow">Your Details</p>
        <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink md:text-4xl">
          Profile & Addresses
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
          Manage your personal details, password and saved delivery addresses.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile Info */}
        <form onSubmit={handleProfileSave} className={PANEL_CLASS}>
          <h2 className="font-display text-xl font-medium text-ink">
            Personal Information
          </h2>
          <p className="mt-1 text-xs text-muted">
            Used on your orders and receipts.
          </p>

          {profileErr && (
            <p className="mt-5 border border-danger/30 bg-danger/5 px-4 py-3 text-xs text-danger">
              {profileErr}
            </p>
          )}
          {profileMsg && (
            <p className="mt-5 border border-success/30 bg-success/5 px-4 py-3 text-xs text-success">
              {profileMsg}
            </p>
          )}

          <div className="mt-6 space-y-5">
            <div>
              <label className={LABEL_CLASS} htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="profile-email">
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={user?.email ?? ""}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="profile-phone">
                Phone (10-digit Indian mobile)
              </label>
              <input
                id="profile-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className={`mt-7 ${BUTTON_CLASS}`}>
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className={PANEL_CLASS}>
          <h2 className="font-display text-xl font-medium text-ink">
            Change Password
          </h2>
          <p className="mt-1 text-xs text-muted">
            Keep your account secure with a strong password.
          </p>

          {pwErr && (
            <p className="mt-5 border border-danger/30 bg-danger/5 px-4 py-3 text-xs text-danger">
              {pwErr}
            </p>
          )}
          {pwMsg && (
            <p className="mt-5 border border-success/30 bg-success/5 px-4 py-3 text-xs text-success">
              {pwMsg}
            </p>
          )}

          <div className="mt-6 space-y-5">
            <div>
              <label className={LABEL_CLASS} htmlFor="pw-current">
                Current Password
              </label>
              <input
                id="pw-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="pw-new">
                New Password
              </label>
              <input
                id="pw-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="pw-confirm">
                Confirm New Password
              </label>
              <input
                id="pw-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <button type="submit" disabled={savingPw} className={`mt-7 ${BUTTON_CLASS}`}>
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* Saved Addresses */}
      <section className="space-y-6 border-t border-line pt-12">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Saved Addresses
          </h2>
          <p className="mt-1 text-sm text-muted">
            Reuse a saved address at checkout, or add a new delivery location.
          </p>
        </div>

        {addresses.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="flex flex-col justify-between border border-line bg-canvas p-5 text-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-ink">{addr.fullName}</p>
                    {addr.isDefault && (
                      <span className="shrink-0 bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-3 leading-6 text-muted">{addr.addressLine}</p>
                  <p className="leading-6 text-muted">
                    {addr.city}, {addr.state} - {addr.postalCode}
                  </p>
                  <p className="mt-2 text-muted">{addr.phone}</p>
                </div>

                <div className="mt-5 flex gap-5 border-t border-line pt-4 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => void handleSetDefault(addr._id)}
                      className="text-gold transition hover:text-ink"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDeleteAddress(addr._id)}
                    className="text-danger transition hover:opacity-70"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleAddAddress}
          className="grid gap-5 border border-line bg-surface p-6 sm:grid-cols-2 lg:grid-cols-3 lg:p-8"
        >
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted sm:col-span-2 lg:col-span-3">
            Add New Address
          </h3>
          {addrErr && (
            <p className="border border-danger/30 bg-danger/5 px-4 py-3 text-xs text-danger sm:col-span-2 lg:col-span-3">
              {addrErr}
            </p>
          )}
          <input
            required
            placeholder="Full Name"
            value={addrForm.fullName}
            onChange={(e) =>
              setAddrForm({ ...addrForm, fullName: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Phone (10-digit mobile)"
            value={addrForm.phone}
            onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Address Line"
            value={addrForm.addressLine}
            onChange={(e) =>
              setAddrForm({ ...addrForm, addressLine: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="City"
            value={addrForm.city}
            onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="State"
            value={addrForm.state}
            onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
            className={INPUT_CLASS}
          />
          <input
            required
            placeholder="Pincode (6 digits)"
            value={addrForm.pincode}
            onChange={(e) =>
              setAddrForm({ ...addrForm, pincode: e.target.value })
            }
            className={INPUT_CLASS}
          />
          <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2 lg:col-span-3">
            <label className="inline-flex items-center gap-2.5 text-sm text-muted">
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, isDefault: e.target.checked })
                }
                className="h-4 w-4 accent-brand"
              />
              Set as default address
            </label>
            <button type="submit" className={BUTTON_CLASS}>
              Add Address
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
