"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { authKeys } from "@/hooks/use-auth";
import { SELLER_TYPE_LABELS, initials } from "@/lib/format";
import { errorMessage, ApiError } from "@/services/api";
import { authService } from "@/services/auth";
import { uploadFile } from "@/services/uploads";
import { Field } from "./field";

const schema = z.object({
  firstName: z.string().trim().min(1, "Required").max(100),
  lastName: z.string().trim().min(1, "Required").max(100),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{7,15}$/, "Use digits only, e.g. +254712345678")
    .or(z.literal("")),
});

type Values = z.infer<typeof schema>;

export function ProfileForm() {
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: authKeys.profile, queryFn: authService.profile });
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", lastName: "", phoneNumber: "" },
  });
  const { errors, isDirty } = form.formState;

  useEffect(() => {
    if (profile.data) {
      form.reset({
        firstName: profile.data.firstName ?? "",
        lastName: profile.data.lastName ?? "",
        phoneNumber: profile.data.phoneNumber ?? "",
      });
    }
  }, [profile.data, form]);

  const save = useMutation({
    mutationFn: (v: Partial<Values> & { avatarUrl?: string }) =>
      authService.updateProfile({ ...v, phoneNumber: v.phoneNumber || undefined }),
    onSuccess: (updated) => {
      queryClient.setQueryData(authKeys.profile, updated);
      queryClient.invalidateQueries({ queryKey: authKeys.me });
      toast.success("Profile saved");
    },
    onError: (e) => {
      if (e instanceof ApiError) {
        for (const [field, message] of Object.entries(e.fieldErrors)) {
          form.setError(field as keyof Values, { message });
        }
      }
      toast.error(errorMessage(e));
    },
  });

  const onAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, "AVATAR");
      await save.mutateAsync({ avatarUrl: url });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  if (profile.isPending) return <Skeleton className="h-72 rounded-2xl" />;
  const p = profile.data;
  const name = p ? `${p.firstName} ${p.lastName}` : "";

  return (
    <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-6" noValidate>
      <div className="flex items-center gap-5">
        <div className="relative">
          <Avatar className="size-20">
            {p?.avatarUrl && <AvatarImage src={p.avatarUrl} alt="" />}
            <AvatarFallback className="bg-forest text-xl text-white">{initials(name)}</AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-card bg-gold text-forest-deep"
            aria-label="Change photo"
          >
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => onAvatar(e.target.files?.[0])}
          />
        </div>
        <div>
          <p className="font-semibold">{name}</p>
          <p className="text-sm text-muted-foreground">{p?.email}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {p?.role === "AGENT" && p.sellerType ? `Verified ${SELLER_TYPE_LABELS[p.sellerType].toLowerCase()}` : p?.role === "ADMIN" ? "Administrator" : "Home seeker"}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" htmlFor="p-first" error={errors.firstName?.message}>
          <Input id="p-first" {...form.register("firstName")} aria-invalid={!!errors.firstName} />
        </Field>
        <Field label="Last name" htmlFor="p-last" error={errors.lastName?.message}>
          <Input id="p-last" {...form.register("lastName")} aria-invalid={!!errors.lastName} />
        </Field>
      </div>
      <Field
        label="Phone number"
        htmlFor="p-phone"
        error={errors.phoneNumber?.message}
        hint="Shared with sellers only when you choose to. Used for M-Pesa if you list property."
      >
        <Input id="p-phone" type="tel" placeholder="+254712345678" {...form.register("phoneNumber")} aria-invalid={!!errors.phoneNumber} />
      </Field>
      <Field label="Email" hint="Your email comes from Google and can't be changed here.">
        <Input value={p?.email ?? ""} disabled />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" disabled={!isDirty || save.isPending}>
          {save.isPending ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
