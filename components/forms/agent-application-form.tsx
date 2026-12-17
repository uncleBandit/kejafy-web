"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BadgeCheck, Clock, Lock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgentApplication } from "@/components/dashboard/customer-overview";
import { authKeys, useAuth, useSignOut } from "@/hooks/use-auth";
import { SELLER_TYPE_LABELS, formatDate } from "@/lib/format";
import { errorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { uploadFile } from "@/services/uploads";
import type { SellerType } from "@/types";
import { Field } from "./field";
import { FileDrop } from "./file-drop";

const schema = z.object({
  sellerType: z.enum(["AGENT", "OWNER", "DEVELOPER"]),
  idNumber: z.string().trim().min(5, "Enter your ID or passport number").max(50),
});
type Values = z.infer<typeof schema>;

type Slot = "front" | "back" | "selfie";

export function AgentApplicationPanel() {
  const { user } = useAuth();
  const application = useAgentApplication();
  const signOut = useSignOut();
  const [reapply, setReapply] = useState(false);

  if (user?.role === "AGENT") {
    return (
      <StatusCard
        tone="success"
        icon={<BadgeCheck className="size-5" />}
        title="You're a verified seller"
        body="You can create listings and manage enquiries from your seller dashboard."
        action={
          <Button asChild>
            <Link href="/agent/dashboard">Go to seller dashboard</Link>
          </Button>
        }
      />
    );
  }

  if (application.isPending) return <Skeleton className="h-96 rounded-3xl" />;
  const app = application.data;

  if (app?.status === "PENDING") {
    return (
      <StatusCard
        tone="warning"
        icon={<Clock className="size-5" />}
        title="Your application is being reviewed"
        body={`Submitted ${formatDate(app.submittedAt)} as ${app.sellerType ? SELLER_TYPE_LABELS[app.sellerType].toLowerCase() : "a seller"}. We usually review applications within two working days.`}
      />
    );
  }

  if (app?.status === "APPROVED") {
    return (
      <StatusCard
        tone="success"
        icon={<BadgeCheck className="size-5" />}
        title="Approved, welcome aboard"
        body="Sign out and back in to unlock your seller dashboard."
        action={<Button onClick={() => signOut.mutate()}>Sign out now</Button>}
      />
    );
  }

  if (app?.status === "REJECTED" && !reapply) {
    return (
      <StatusCard
        tone="danger"
        icon={<XCircle className="size-5" />}
        title="Your application wasn't approved"
        body={app.rejectionReason ? `Reason: ${app.rejectionReason}` : "Please check your documents and try again."}
        action={<Button onClick={() => setReapply(true)}>Apply again</Button>}
      />
    );
  }

  return <ApplicationForm />;
}

function ApplicationForm() {
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<Record<Slot, File | null>>({ front: null, back: null, selfie: null });
  const [uploaded, setUploaded] = useState<Partial<Record<Slot, string>>>({});
  const [uploading, setUploading] = useState<Slot | null>(null);
  const [frontError, setFrontError] = useState<string>();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { sellerType: "AGENT", idNumber: "" },
  });
  const { errors } = form.formState;
  const sellerType = useWatch({ control: form.control, name: "sellerType" });

  const submit = useMutation({
    mutationFn: async (v: Values) => {
      const urls = { ...uploaded };
      for (const slot of ["front", "back", "selfie"] as Slot[]) {
        const file = files[slot];
        if (file && !urls[slot]) {
          setUploading(slot);
          urls[slot] = await uploadFile(file, "KYC_DOCUMENT");
          setUploaded((u) => ({ ...u, [slot]: urls[slot] }));
        }
      }
      setUploading(null);
      return authService.applyAsAgent({
        sellerType: v.sellerType as SellerType,
        idNumber: v.idNumber,
        idDocumentFrontUrl: urls.front!,
        idDocumentBackUrl: urls.back,
        selfieUrl: urls.selfie,
      });
    },
    onSuccess: (app) => {
      queryClient.setQueryData(authKeys.application, app);
      toast.success("Application submitted. We'll review it shortly.");
    },
    onError: (e) => {
      setUploading(null);
      toast.error(errorMessage(e));
    },
  });

  const setFile = (slot: Slot) => (file: File | null) => {
    setFiles((f) => ({ ...f, [slot]: file }));
    setUploaded((u) => ({ ...u, [slot]: undefined }));
    if (slot === "front") setFrontError(undefined);
  };

  const onSubmit = (v: Values) => {
    if (!files.front) {
      setFrontError("Upload the front of your ID");
      return;
    }
    submit.mutate(v);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="I am a" error={errors.sellerType?.message}>
          <Select
            value={sellerType}
            onValueChange={(v) => form.setValue("sellerType", v as Values["sellerType"])}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(SELLER_TYPE_LABELS) as SellerType[]).map((t) => (
                <SelectItem key={t} value={t}>
                  {SELLER_TYPE_LABELS[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="National ID or passport number" htmlFor="kyc-id" error={errors.idNumber?.message}>
          <Input id="kyc-id" autoComplete="off" {...form.register("idNumber")} aria-invalid={!!errors.idNumber} />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <FileDrop
          label="ID front (required)"
          description="JPG, PNG or WebP, up to 10 MB"
          file={files.front}
          onChange={setFile("front")}
          uploading={uploading === "front"}
          done={!!uploaded.front}
          error={frontError}
        />
        <FileDrop
          label="ID back"
          description="Optional"
          file={files.back}
          onChange={setFile("back")}
          uploading={uploading === "back"}
          done={!!uploaded.back}
        />
        <FileDrop
          label="Selfie holding your ID"
          description="Optional, speeds up review"
          file={files.selfie}
          onChange={setFile("selfie")}
          uploading={uploading === "selfie"}
          done={!!uploaded.selfie}
        />
      </div>

      <p className="flex items-start gap-2 rounded-2xl bg-muted/60 p-4 text-xs text-muted-foreground">
        <Lock className="mt-0.5 size-3.5 shrink-0" />
        Your documents are stored privately and seen only by the Kejafy verification team. They are never shown on
        your listings.
      </p>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={submit.isPending}>
          {submit.isPending ? (uploading ? "Uploading documents…" : "Submitting…") : "Submit for verification"}
        </Button>
      </div>
    </form>
  );
}

function StatusCard({
  tone,
  icon,
  title,
  body,
  action,
}: {
  tone: "success" | "warning" | "danger";
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  const toneClass = {
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-destructive/10 text-destructive",
  }[tone];
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-8 shadow-card">
      <span className={`mb-4 flex size-12 items-center justify-center rounded-2xl ${toneClass}`}>{icon}</span>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
