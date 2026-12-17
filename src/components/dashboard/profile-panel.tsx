"use client";

import { useState } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS, asRole, formatMemberSince, getInitials } from "@/lib/auth";

const PHONE_PATTERN = /^[0-9+\-\s()]{6,20}$/;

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

function validateImageUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "Photo URL must start with http:// or https://.";
    }
    return null;
  } catch {
    return "Enter a full image URL, e.g. https://example.com/photo.jpg";
  }
}

function ProfileForm({ user }: { user: ProfileUser }) {
  const [name, setName] = useState(user.name ?? "");
  const [image, setImage] = useState(user.image ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [address, setAddress] = useState(user.address ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const previewImage = image.trim();

  function validate(): boolean {
    const nextErrors: FieldErrors = {};

    if (name.trim().length < 2) nextErrors.name = "Enter your full name (at least 2 characters).";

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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaved(false);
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

      setSaved(true);
      toast.success("Profile updated successfully.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Your profile couldn't be updated. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <aside className="rounded-[1.6rem] border border-line/80 bg-cream/60 p-5">
        <div className="flex items-center gap-4">
          {previewImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewImage}
              alt="Profile photo preview"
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
              {ROLE_LABELS[asRole(user.role)]}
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
              <dt className="font-semibold text-muted">Delivery address</dt>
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
          Your email address is used to sign in and can&apos;t be changed here. Contact an
          administrator if you need to update it.
        </p>
      </aside>

      <div className="rounded-[1.6rem] border border-line/80 bg-white p-5 sm:p-6">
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
            <label htmlFor="profile-image" className="text-sm font-semibold text-forest">
              Photo URL <span className="font-normal text-muted">(optional)</span>
            </label>
            <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line bg-cream/40 px-4 transition-colors focus-within:border-forest/40 focus-within:bg-white">
              <Camera className="h-4 w-4 shrink-0 text-muted" aria-hidden />
              <input
                id="profile-image"
                name="image"
                type="url"
                inputMode="url"
                autoComplete="photo"
                value={image}
                onChange={(event) => {
                  setImage(event.target.value);
                  setSaved(false);
                }}
                aria-invalid={Boolean(errors.image)}
                aria-describedby={errors.image ? "profile-image-error" : "profile-image-hint"}
                className="h-12 w-full bg-transparent text-sm text-forest outline-none placeholder:text-muted/70"
                placeholder="https://example.com/photo.jpg"
              />
            </div>
            {errors.image ? (
              <p id="profile-image-error" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-coral">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                {errors.image}
              </p>
            ) : (
              <p id="profile-image-hint" className="mt-1.5 text-xs text-muted">
                Paste a public image link. Leave it blank to use your initials.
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
              Delivery address <span className="font-normal text-muted">(optional)</span>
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
            disabled={saving}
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
      </div>
    </form>
  );
}

export function ProfilePanel() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div aria-hidden className="animate-pulse">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="h-96 rounded-[1.6rem] bg-cream-deep/60" />
          <div className="h-96 rounded-[1.6rem] bg-cream-deep/60" />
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

  return <ProfileForm key={formKey} user={user} />;
}
