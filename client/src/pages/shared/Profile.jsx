import { useRef, useState } from "react";
import { User, Lock, Sun, Moon, Loader2, Save, Camera } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../lib/useTheme.js";
import api from "../../lib/api.js";
import { avatarUrl } from "../../lib/uploads.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, SectionTitle, Field, Button, Badge, useToast } from "../../components/ui/index.jsx";
import { initials, roleLabel } from "../../lib/format.js";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { theme, toggle } = useTheme();
  const { push } = useToast();
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(user.name);
  const [savingName, setSavingName] = useState(false);
  const avatarRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const onAvatar = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) return push("Please choose an image", "destructive");
    setAvatarBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", f);
      const { data } = await api.post("/me/avatar", fd);
      updateUser({ avatarFileId: data.avatarFileId });
      push("Photo updated");
    } catch (e2) {
      push(e2.response?.data?.error || "Failed", "destructive");
    } finally {
      setAvatarBusy(false);
      e.target.value = "";
    }
  };

  const saveName = async (e) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const { data } = await api.patch("/me", { name });
      updateUser({ name: data.user.name });
      push("Profile updated");
    } catch (e2) {
      push(e2.response?.data?.error || "Failed", "destructive");
    } finally {
      setSavingName(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) return push("New passwords do not match", "destructive");
    setBusy(true);
    try {
      await api.post("/me/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      push("Password changed");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (e2) {
      push(e2.response?.data?.error || "Failed", "destructive");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader title="Profile & Settings" subtitle="Manage your account and preferences." />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* identity */}
        <Card className="lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <button type="button" onClick={() => avatarRef.current?.click()}
              className="group relative grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-secondary/15 text-secondary text-2xl font-bold focus-ring cursor-pointer"
              title="Change photo" aria-label="Change profile photo">
              {user.avatarFileId ? (
                <img src={avatarUrl(user.avatarFileId)} alt="" className="h-full w-full object-cover" />
              ) : initials(user.name)}
              <span className="absolute inset-0 hidden place-items-center bg-black/50 text-white group-hover:grid">
                {avatarBusy ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
              </span>
            </button>
            <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={onAvatar} />
            <h2 className="mt-3 text-lg font-semibold">{user.name}</h2>
            <p className="text-sm text-muted-fg">{user.email}</p>
            <div className="mt-3"><Badge tone="primary">{roleLabel[user.role]}</Badge></div>
            {(user.collegeName || user.departmentName) && (
              <p className="mt-3 text-xs text-muted-fg">
                {user.departmentName ? `${user.departmentName} · ` : ""}{user.collegeName}
              </p>
            )}
          </div>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          {/* account */}
          <Card>
            <SectionTitle title="Account" subtitle="Your display name and email." />
            <form onSubmit={saveName} className="space-y-4">
              <Field label="Full name" id="pname" value={name} onChange={(e) => setName(e.target.value)} />
              <Field label="Email" id="pemail" value={user.email} disabled readOnly hint="Email is your login and can't be changed here." />
              <Button type="submit" disabled={savingName || !name.trim() || name === user.name}>
                {savingName ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save changes
              </Button>
            </form>
          </Card>

          {/* appearance */}
          <Card>
            <SectionTitle title="Appearance" subtitle="Switch between light and dark mode." />
            <button
              onClick={toggle}
              className="flex w-full items-center justify-between rounded-lg border border-border px-4 py-3 hover:bg-muted focus-ring cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />} {theme === "dark" ? "Dark" : "Light"} mode
              </span>
              <span className="text-xs text-muted-fg">Tap to toggle</span>
            </button>
          </Card>

          {/* password */}
          <Card>
            <SectionTitle title="Change Password" subtitle="Use at least 6 characters." />
            <form onSubmit={changePassword} className="space-y-4">
              <Field label="Current password" id="cpw" type="password" autoComplete="current-password"
                value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" id="npw" type="password" autoComplete="new-password"
                  value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
                <Field label="Confirm new password" id="cnpw" type="password" autoComplete="new-password"
                  value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              </div>
              <Button type="submit" disabled={busy || !pw.currentPassword || !pw.newPassword}>
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />} Update password
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
