import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, ShieldCheck, Upload } from "lucide-react";
import api from "../services/api";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

const getError = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.error?.message ||
  fallback;

const Profile = () => {
  const [activeTab, setActiveTab] = useState("account");
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "",
    profilePicUrl: "",
  });
  const [form, setForm] = useState({ full_name: "", phone: "" });
  const [passwords, setPasswords] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [twoFactorSaving, setTwoFactorSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/users/profile");
      const data = response.data?.data;

      if (!data) throw new Error("The server returned no profile data.");

      setProfile(data);
      setForm({
        full_name: data.fullName || "",
        phone: data.phone || "",
      });
    } catch (err) {
      setError(getError(err, "Could not load your profile."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const uploadProfilePicture = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const presignResponse = await api.post("/public/uploads/presign", {
        purpose: "profile-pic",
        contentType: file.type,
      });

      const upload = presignResponse.data?.data;
      if (!upload?.uploadUrl || !upload?.publicUrl || !upload?.key) {
        throw new Error("The server returned incomplete upload details.");
      }

      if (file.size > upload.maxBytes) {
        throw new Error(
          `This image is too large. Maximum allowed size is ${Math.round(upload.maxBytes / 1024 / 1024)} MB.`
        );
      }

      const storageResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!storageResponse.ok) {
        throw new Error("Image upload failed. Please try again.");
      }

      await api.post("/public/uploads/confirm", { key: upload.key });

      const profileResponse = await api.patch("/admin/users/profile", {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        profile_pic_url: upload.publicUrl,
      });

      const updatedProfile = profileResponse.data?.data;
      setProfile((current) => ({
        ...current,
        ...(updatedProfile || {}),
        profilePicUrl: updatedProfile?.profilePicUrl || upload.publicUrl,
      }));

      setSuccess("Profile picture updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        "Could not upload your profile picture."
      );
    } finally {
      setUploading(false);
    }
  };
  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSuccess("");
  };

  const saveProfile = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/admin/users/profile", {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
      });

      const data = response.data?.data;
      if (data) setProfile(data);

      setForm({
        full_name: data?.fullName || form.full_name.trim(),
        phone: data?.phone || "",
      });

      setSuccess("Your account details have been saved.");
    } catch (err) {
      setError(getError(err, "Could not save your account details."));
    } finally {
      setSaving(false);
    }
  };

  const updateTwoFactor = async (value) => {
    try {
      setTwoFactorSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("/admin/users/profile", {
        otp_enabled: value,
      });

      const data = response.data?.data;
      setProfile((current) => ({
        ...current,
        ...(data || {}),
        otpEnabled: data?.otpEnabled ?? value,
      }));

      setSuccess(`Two-step verification ${value ? "enabled" : "disabled"}.`);
    } catch (err) {
      setError(getError(err, "Could not update two-step verification."));
    } finally {
      setTwoFactorSaving(false);
    }
  };
  const updatePassword = async (event) => {
    event.preventDefault();

    if (passwords.new_password !== passwords.confirm_password) {
      setError("Your new passwords do not match.");
      return;
    }

    if (passwords.new_password.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }

    try {
      setPasswordSaving(true);
      setError("");
      setSuccess("");

      const response = await api.post("/auth/change-password", {
        current_password: passwords.current_password,
        new_password: passwords.new_password,
      });

      setPasswords({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      setSuccess(
        response.data?.message || "Your password has been changed successfully."
      );
    } catch (err) {
      setError(getError(err, "Could not change your password."));
    } finally {
      setPasswordSaving(false);
    }
  };

  const tabs = [
    { id: "account", label: "Account Details" },
    { id: "security", label: "Security" },
    { id: "notification", label: "Notification" },
  ];

  return (
    <div className="w-full p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Profile</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your account details and security.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchProfile}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="mt-7 flex gap-6 overflow-x-auto border-b text-sm sm:gap-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setError("");
              setSuccess("");
            }}
            className={`shrink-0 border-b-2 pb-3 ${
              activeTab === tab.id
                ? "border-primary font-medium text-primary"
                : "border-transparent text-gray-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="mt-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-sm text-gray-500">Loading your profile...</p>
      ) : activeTab === "account" ? (
        <form onSubmit={saveProfile} className="max-w-4xl">
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div>
              <label htmlFor="profile-name" className="text-sm text-gray-500">
                Account Name
              </label>
              <input
                id="profile-name"
                className={inputClass}
                value={form.full_name}
                onChange={(event) => updateForm("full_name", event.target.value)}
                required
                maxLength={200}
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="text-sm text-gray-500">
                Email Address
              </label>
              <input
                id="profile-email"
                className={`${inputClass} bg-gray-50`}
                value={profile.email || ""}
                disabled
                readOnly
              />
              <p className="mt-1 text-xs text-gray-400">
                Email changes are not available yet.
              </p>
            </div>

            <div>
              <label htmlFor="profile-phone" className="text-sm text-gray-500">
                Phone Number
              </label>
              <input
                id="profile-phone"
                className={inputClass}
                value={form.phone}
                onChange={(event) => updateForm("phone", event.target.value)}
                maxLength={32}
              />
            </div>

            <div>
              <label htmlFor="profile-role" className="text-sm text-gray-500">
                Role
              </label>
              <input
                id="profile-role"
                className={`${inputClass} bg-gray-50`}
                value={(profile.role || "").replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                disabled
                readOnly
              />
            </div>
          </div>

          <div className="mt-10">
            <h3 className="font-semibold">Profile Picture</h3>
            <div className="mt-3 flex flex-col items-start gap-4 rounded-xl border-2 border-dashed border-gray-200 p-6 sm:flex-row sm:items-center">
              {profile.profilePicUrl ? (
                <img
                  src={profile.profilePicUrl}
                  alt="Profile"
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
                  {(profile.fullName || "A").charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-sm font-medium">Profile picture upload</p>
                <p className="mt-1 text-xs text-gray-500">
                  Picture uploads need the existing presigned-upload flow to be connected. This control is not enabled yet.
                </p>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50">
                  <Upload size={14} />
                  {uploading ? "Uploading..." : "Choose image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={uploadProfilePicture}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-6 py-3 text-sm text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : activeTab === "security" ? (
        <div>
        <form onSubmit={updatePassword} className="mt-7 max-w-xl">
          <div className="mb-5 flex items-start gap-3 rounded-lg bg-gray-50 p-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-gray-500" />
            <p className="text-sm text-gray-600">
              Use your current password to confirm the change. Your new password must be at least 8 characters.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="current-password" className="text-sm text-gray-500">
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                autoComplete="current-password"
                className={inputClass}
                value={passwords.current_password}
                onChange={(event) =>
                  setPasswords((current) => ({
                    ...current,
                    current_password: event.target.value,
                  }))
                }
                required
              />
            </div>

            <div>
              <label htmlFor="new-password" className="text-sm text-gray-500">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                value={passwords.new_password}
                onChange={(event) =>
                  setPasswords((current) => ({
                    ...current,
                    new_password: event.target.value,
                  }))
                }
                minLength={8}
                maxLength={200}
                required
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="text-sm text-gray-500">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                className={inputClass}
                value={passwords.confirm_password}
                onChange={(event) =>
                  setPasswords((current) => ({
                    ...current,
                    confirm_password: event.target.value,
                  }))
                }
                minLength={8}
                maxLength={200}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordSaving}
            className="mt-8 rounded-full bg-primary px-6 py-3 text-sm text-white disabled:opacity-50"
          >
            {passwordSaving ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="mt-6 max-w-xl rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <h3 className="font-semibold">Two-step verification</h3>
          <p className="mt-1 text-sm text-gray-500">
            Add an extra layer of security when signing in to your staff account.
          </p>
          <div className="mt-5">
            <ToggleItem
              title="2-step verification"
              desc={twoFactorSaving ? "Saving your preference..." : "Require a verification code when signing in."}
              enabled={Boolean(profile.otpEnabled)}
              disabled={twoFactorSaving}
              onChange={updateTwoFactor}
            />
          </div>
        </div>
        </div>
      ) : (
        <div className="mt-7 max-w-2xl rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <h3 className="font-semibold">Notification Preferences</h3>
          <p className="mt-1 text-sm text-gray-500">
            These switches are a visual preview only. Preferences are not saved to the backend yet.
          </p>

          <div className="mt-6 space-y-6">
            <ToggleItem
              title="Push notifications"
              desc="Receive notifications about account activity."
              enabled={notifications.push}
              onChange={(value) =>
                setNotifications((current) => ({ ...current, push: value }))
              }
            />
            <ToggleItem
              title="Email notifications"
              desc="Receive updates through your account email."
              enabled={notifications.email}
              onChange={(value) =>
                setNotifications((current) => ({ ...current, email: value }))
              }
            />

          </div>
        </div>
      )}
    </div>
  );
};

const ToggleItem = ({ title, desc, enabled, onChange, disabled = false }) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <h4 className="text-sm font-medium">{title}</h4>
      <p className="mt-1 text-sm text-gray-500">{desc}</p>
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={title}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
        enabled ? "bg-primary" : "bg-gray-300"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
          enabled ? "left-6" : "left-1"
        }`}
      />
    </button>
  </div>
);

export default Profile;
