"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { AuthAlert, PasswordChecklist } from "@/components/auth/auth-ui";
import { authClient } from "@/lib/auth-client";
import {
  PASSWORD_HINT,
  ROLE_LABELS,
  asRole,
  formatMemberSince,
  friendlyAuthError,
  getInitials,
  isStrongPassword,
} from "@/lib/auth";

const PHONE_PATTERN = /^[0-9+\-\s()]{6,20}$/;
const UPLOAD_PATH_PATTERN = /^\/api\/uploads\/[a-f\d]{24}$/i;
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
  phone?: string | null;
  address?: string | null;
  createdAt?: string | Date | null;
};

type FieldErrors = {
  name?: string;
  image?: string;
  phone?: string;
  address?: string;
};

type PasswordErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

function validateImageUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (UPLOAD_PATH_PATTERN.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "Photo URL must start with http:// or https://.";
    }
    return null;
  } catch {
    return "Enter a valid image URL or upload a photo file.";
  }
}

function mapPasswordError(message?: string | null): string {
  const raw = (message ?? "").trim();
  const normalized = raw.toLowerCase();
  if (normalized.includes("invalid password") || normalized.includes("incorrect password")) {
    return "Your current password is incorrect. Please check it and try again.";
  }
  if (normalized.includes("credential") && normalized.includes("not found")) {
    return "This account doesn't have a password login yet (for example, Google sign-in). Use Forgot password to set one.";
  }
  return friendlyAuthError(raw);
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  autoComplete: string;
  error?: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-forest">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
        <KeyRound className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder={placeholder}
          className="h-12 w-full bg-transparent text-sm text-forest outline-none placeholder:text-muted/70 disabled:cursor-not-allowed"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-cream hover:text-forest"
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [changed, setChanged] = useState(false);

  function validate(): boolean {
    const nextErrors: PasswordErrors = {};

    if (!currentPassword) {
      nextErrors.currentPassword = "Enter your current password.";
    }
    if (!isStrongPassword(newPassword)) {
      nextErrors.newPassword = PASSWORD_HINT;
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword = "Choose a new password that differs from your current one.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Confirm your new password.";
    } else if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "New passwords don't match.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the password fields and try again.");
      return false;
    }
    return true;
  }

  async function handlePasswordSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);
    setChanged(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      });

      if (error) {
        throw new Error(mapPasswordError(error.message));
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
      setChanged(true);
      toast.success("Password updated securely.");
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Couldn't change your password right now.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handlePasswordSubmit}
      noValidate
      className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange-soft text-forest">
          <KeyRound className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
            Security &amp; password
          </h2>
          <p className="mt-0.5 text-xs text-muted">
            Change your sign-in password while keeping your current session active.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}
        {changed && !formError ? (
          <AuthAlert variant="success">
            Your password has been updated. Use your new password next time you sign in.
          </AuthAlert>
        ) : null}

        <PasswordInput
          id="profile-current-password"
          label="Current password"
          value={currentPassword}
          onChange={(value) => {
            setCurrentPassword(value);
            setChanged(false);
            if (errors.currentPassword) setErrors((prev) => ({ ...prev, currentPassword: undefined }));
          }}
          placeholder="Enter current password"
          autoComplete="current-password"
          error={errors.currentPassword}
          disabled={submitting}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            id="profile-new-password"
            label="New password"
            value={newPassword}
            onChange={(value) => {
              setNewPassword(value);
              setChanged(false);
              if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: undefined }));
            }}
            placeholder="At least 6 characters"
            autoComplete="new-password"
            error={errors.newPassword}
            disabled={submitting}
          />

          <PasswordInput
            id="profile-confirm-password"
            label="Confirm new password"
            value={confirmPassword}
            onChange={(value) => {
              setConfirmPassword(value);
              setChanged(false);
              if (errors.confirmPassword) {
                setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }
            }}
            placeholder="Re-enter new password"
            autoComplete="new-password"
            error={errors.confirmPassword}
            disabled={submitting}
          />
        </div>

        <PasswordChecklist password={newPassword} />

        <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-xs font-medium text-muted">
          <input
            type="checkbox"
            checked={revokeOtherSessions}
            onChange={(event) => setRevokeOtherSessions(event.target.checked)}
            disabled={submitting}
            className="h-4 w-4 rounded border-line accent-[#174b32]"
          />
          Sign out other active devices after updating password
        </label>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          Protected by GreenBasket authentication.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-forest/20 bg-cream px-6 text-sm font-semibold text-forest shadow-soft transition-all hover:-translate-y-0.5 hover:bg-fresh-soft disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <KeyRound className="h-4 w-4" aria-hidden />
          )}
          {submitting ? "Updating password…" : "Update password"}
        </button>
      </div>
    </form>
  );
}

function ProfileForm({
  user,
  onProfileUpdated,
}: {
  user: ProfileUser;
  onProfileUpdated: () => Promise<void>;
}) {
  const [name, setName] = useState(user.name ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const role = asRole(user.role);
  const previewImage = image.trim();
  const showPreviewImage = Boolean(previewImage) && failedImageUrl !== previewImage;

  function validate(): boolean {
    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      nextErrors.name = "Enter your full name (2 to 80 characters).";
    }

    const imageError = validateImageUrl(image);
    if (imageError) nextErrors.image = imageError;

    const cleanPhone = phone.trim();
    if (cleanPhone && !PHONE_PATTERN.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid phone number (6–20 digits, may include +, -, spaces or brackets).";
    }

    if (address.trim().length > 300) {
      nextErrors.address = "Address must be 300 characters or fewer.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields and try again.");
      return false;
    }
    return true;
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setErrors((prev) => ({ ...prev, image: "Choose a JPEG, PNG, or WebP image file." }));
      toast.error("Choose a JPEG, PNG, or WebP image file.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setErrors((prev) => ({ ...prev, image: "Profile photo must be 5 MB or smaller." }));
      toast.error("Profile photo must be 5 MB or smaller.");
      return;
    }

    setUploadingPhoto(true);
    setFormError(null);
    setErrors((prev) => ({ ...prev, image: undefined }));
    try {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch("/api/uploads/avatar", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const payload = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      };
      if (!response.ok || !payload.success || !payload.data?.url) {
        throw new Error(payload.message || "Couldn't upload your profile photo.");
      }

      const uploadedUrl = payload.data.url;
      setImage(uploadedUrl);
      setFailedImageUrl(null);
      setSaved(false);
      toast.success("Photo uploaded! Click Save changes to apply it to your profile.");
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Couldn't upload your profile photo.";
      setErrors((prev) => ({ ...prev, image: message }));
      toast.error(message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || uploadingPhoto) return;

    setSaved(false);
    setFormError(null);
    if (!validate()) return;

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || null,
        phone: phone.trim(),
        address: address.trim(),
      });

      if (error) {
        throw new Error(error.message || "Your profile couldn't be updated.");
      }

      await onProfileUpdated();
      setSaved(true);
      toast.success("Profile updated successfully.");
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Your profile couldn't be updated. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="rounded-[1.6rem] border border-line/80 bg-cream/60 p-5 shadow-soft lg:sticky lg:top-24">
        <div className="flex items-center gap-4">
          {showPreviewImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewImage}
              alt="Profile photo preview"
              onError={() => setFailedImageUrl(previewImage)}
              className="h-16 w-16 shrink-0 rounded-2xl border border-line bg-white object-cover"
            />
          ) : (
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-forest font-display text-xl font-extrabold text-cream">
              {getInitials(name || user.name)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold tracking-[-0.02em] text-forest">
              {name.trim() || user.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-forest">
              <ShieldCheck className="h-3 w-3 text-orange" aria-hidden />
              {ROLE_LABELS[role]}
            </span>
          </div>
        </div>

        <dl className="mt-5 space-y-3 border-t border-line/70 pt-4 text-xs">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange" aria-hidden />
            <div className="min-w-0">
              <dt className="font-semibold text-muted">Email address</dt>
              <dd className="mt-0.5 break-all font-semibold text-forest">{user.email}</dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange" aria-hidden />
            <div className="min-w-0">
              <dt className="font-semibold text-muted">Phone number</dt>
              <dd className="mt-0.5 break-words font-semibold text-forest">
                {phone.trim() || "Not added yet"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange" aria-hidden />
            <div className="min-w-0">
              <dt className="font-semibold text-muted">
                {role === "user" ? "Delivery address" : "Address"}
              </dt>
              <dd className="mt-0.5 break-words font-semibold leading-relaxed text-forest">
                {address.trim() || "Not added yet"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UserRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange" aria-hidden />
            <div className="min-w-0">
              <dt className="font-semibold text-muted">Member since</dt>
              <dd className="mt-0.5 font-semibold text-forest">
                {formatMemberSince(user.createdAt)}
              </dd>
            </div>
          </div>
        </dl>

        <p className="mt-5 rounded-2xl bg-white px-4 py-3 text-xs leading-relaxed text-muted">
          Your email address and account role are locked for security and cannot be changed from profile settings.
        </p>
      </aside>

      <div className="space-y-6">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-[1.6rem] border border-line/80 bg-white p-5 shadow-soft sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-fresh-soft text-forest">
              <UserRound className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-forest">
                Personal information
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Update how your name, photo and contact details appear across GreenBasket.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5">
            {formError ? <AuthAlert variant="error">{formError}</AuthAlert> : null}

            <div>
              <label htmlFor="profile-name" className="text-sm font-semibold text-forest">
                Full name
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
                <UserRound className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSaved(false);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "profile-name-error" : undefined}
                  className="h-12 w-full bg-transparent text-sm text-forest outline-none placeholder:text-muted/70"
                  placeholder="Your full name"
                />
              </div>
              {errors.name ? (
                <p id="profile-name-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="profile-image" className="text-sm font-semibold text-forest">
                  Profile photo <span className="font-normal text-muted">(optional)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                    aria-label="Upload profile photo"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto || saving}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-cream px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-fresh-soft disabled:opacity-60"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    ) : (
                      <Upload className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {uploadingPhoto ? "Uploading…" : "Upload photo"}
                  </button>
                  {previewImage ? (
                    <button
                      type="button"
                      disabled={uploadingPhoto || saving}
                      onClick={() => {
                        setImage("");
                        setFailedImageUrl(null);
                        setSaved(false);
                        setErrors((prev) => ({ ...prev, image: undefined }));
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-coral/25 bg-coral-soft px-3 py-1.5 text-xs font-semibold text-coral transition-colors hover:border-coral/40 disabled:opacity-60"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden />
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
                <Camera className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                <input
                  id="profile-image"
                  name="image"
                  type="text"
                  inputMode="url"
                  autoComplete="photo"
                  value={image}
                  onChange={(event) => {
                    setImage(event.target.value);
                    setFailedImageUrl(null);
                    setSaved(false);
                    if (errors.image) setErrors((prev) => ({ ...prev, image: undefined }));
                  }}
                  aria-invalid={Boolean(errors.image)}
                  aria-describedby={errors.image ? "profile-image-error" : "profile-image-hint"}
                  className="h-12 w-full bg-transparent text-sm text-forest outline-none placeholder:text-muted/70"
                  placeholder="https://example.com/photo.jpg or upload an image"
                />
              </div>
              {errors.image ? (
                <p id="profile-image-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  {errors.image}
                </p>
              ) : (
                <p id="profile-image-hint" className="mt-1.5 text-xs text-muted">
                  Upload a JPEG, PNG, or WebP photo (up to 5 MB) or paste a public image link.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-phone" className="text-sm font-semibold text-forest">
                Phone number <span className="font-normal text-muted">(optional)</span>
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
                <Phone className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setSaved(false);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "profile-phone-error" : undefined}
                  className="h-12 w-full bg-transparent text-sm text-forest outline-none placeholder:text-muted/70"
                  placeholder="+880 1712 345678"
                />
              </div>
              {errors.phone ? (
                <p id="profile-phone-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  {errors.phone}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="profile-address" className="text-sm font-semibold text-forest">
                {role === "user" ? "Delivery address" : "Address"}{" "}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <div className="mt-1.5 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
                <textarea
                  id="profile-address"
                  name="address"
                  rows={3}
                  autoComplete="street-address"
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    setSaved(false);
                    if (errors.address) setErrors((prev) => ({ ...prev, address: undefined }));
                  }}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? "profile-address-error" : undefined}
                  className="w-full resize-y bg-transparent py-3 text-sm leading-relaxed text-forest outline-none placeholder:text-muted/70"
                  placeholder="House, road, area, city"
                />
              </div>
              {errors.address ? (
                <p id="profile-address-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  {errors.address}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-line/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted" aria-live="polite">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-forest">
                  <Check className="h-3.5 w-3.5 text-fresh" aria-hidden />
                  Saved to your account
                </span>
              ) : (
                "Changes are saved securely to your GreenBasket account."
              )}
            </p>
            <button
              type="submit"
              disabled={saving || uploadingPhoto}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest px-6 text-sm font-semibold text-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-forest-deep disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Save className="h-4 w-4" aria-hidden />
              )}
              {saving ? "Saving changes…" : "Save changes"}
            </button>
          </div>
        </form>

        <ChangePasswordCard />
      </div>
    </div>
  );
}

export function ProfilePanel() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();

  if (isPending) {
    return (
      <div aria-hidden className="animate-pulse">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="h-96 rounded-[1.6rem] bg-cream-deep/60" />
          <div className="space-y-6">
            <div className="h-96 rounded-[1.6rem] bg-cream-deep/60" />
            <div className="h-72 rounded-[1.6rem] bg-cream-deep/60" />
          </div>
        </div>
        <span className="sr-only" role="status">
          Loading your profile…
        </span>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-[1.6rem] border border-coral/25 bg-coral-soft p-5 text-sm text-[#7a2f1d]"
      >
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden />
        <div>
          <p className="font-display font-bold">Your profile is unavailable</p>
          <p className="mt-1">
            Reload the page or sign in again to view and update your personal information.
          </p>
        </div>
      </div>
    );
  }

  const user = session.user as typeof session.user & {
    phone?: string | null;
    address?: string | null;
  };
  const formKey = [user.id, user.name, user.image ?? "", user.phone ?? "", user.address ?? ""].join("|");

  async function handleProfileUpdated() {
    await refetch();
    router.refresh();
  }

  return <ProfileForm key={formKey} user={user} onProfileUpdated={handleProfileUpdated} />;
}
