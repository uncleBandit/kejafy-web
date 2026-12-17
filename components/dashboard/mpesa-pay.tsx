"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Smartphone, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { formatPrice } from "@/lib/format";
import { errorMessage } from "@/services/api";
import { walletService } from "@/services/wallet";
import type { MpesaPaymentInitiation } from "@/types";

const SAFARICOM = /^(0[71][0-9]{8}|\+?254[71][0-9]{8})$/;

/**
 * M-Pesa STK push: the API sends a PIN prompt to the phone, then we poll
 * the transaction until Safaricom confirms (or it fails / expires).
 */
export function MpesaPayDialog({
  open,
  onOpenChange,
  title,
  description,
  amount,
  currency,
  defaultPhone,
  initiate,
  onSucceeded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  amount: number;
  currency: string;
  defaultPhone?: string | null;
  initiate: (phone: string) => Promise<MpesaPaymentInitiation>;
  onSucceeded: () => void;
}) {
  const [phone, setPhone] = useState(defaultPhone ?? "");
  const [transactionId, setTransactionId] = useState<number | null>(null);

  const start = useMutation({
    mutationFn: () => initiate(phone.replace(/\s/g, "")),
    onSuccess: (res) => setTransactionId(res.transactionId),
  });

  const status = useQuery({
    queryKey: ["payment", transactionId],
    queryFn: () => walletService.paymentStatus(transactionId!),
    enabled: transactionId !== null,
    refetchInterval: (q) => (q.state.data?.status === "PENDING" || !q.state.data ? 3000 : false),
  });

  const state = status.data?.status;
  useEffect(() => {
    if (state === "SUCCEEDED") onSucceeded();
  }, [state, onSucceeded]);

  const validPhone = SAFARICOM.test(phone.replace(/\s/g, ""));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl bg-muted/60 p-4">
          <p className="text-sm text-muted-foreground">Amount</p>
          <p className="text-2xl font-semibold text-forest-ink">{formatPrice(amount, currency)}</p>
        </div>

        {transactionId === null ? (
          <Field
            label="M-Pesa phone number"
            htmlFor="mpesa-phone"
            error={phone && !validPhone ? "Enter a Safaricom number, e.g. 0712345678" : start.error ? errorMessage(start.error) : undefined}
            hint="You'll get a prompt on this phone to enter your M-Pesa PIN."
          >
            <Input
              id="mpesa-phone"
              type="tel"
              inputMode="tel"
              placeholder="0712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Field>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 p-4">
            {state === "SUCCEEDED" ? (
              <CheckCircle2 className="size-6 text-success" />
            ) : state === "FAILED" || state === "EXPIRED" ? (
              <XCircle className="size-6 text-destructive" />
            ) : (
              <Loader2 className="size-6 animate-spin text-forest-ink" />
            )}
            <div className="text-sm">
              {state === "SUCCEEDED" ? (
                <p className="font-medium">Payment received{status.data?.providerReceipt ? ` · ${status.data.providerReceipt}` : ""}</p>
              ) : state === "FAILED" || state === "EXPIRED" ? (
                <>
                  <p className="font-medium">Payment {state === "EXPIRED" ? "timed out" : "failed"}</p>
                  {status.data?.failureReason && <p className="text-muted-foreground">{status.data.failureReason}</p>}
                </>
              ) : (
                <>
                  <p className="flex items-center gap-1.5 font-medium">
                    <Smartphone className="size-4" /> Check your phone
                  </p>
                  <p className="text-muted-foreground">Enter your M-Pesa PIN to approve. This page updates by itself.</p>
                </>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          {transactionId === null ? (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={() => start.mutate()} disabled={!validPhone || start.isPending}>
                {start.isPending ? "Sending prompt…" : "Pay with M-Pesa"}
              </Button>
            </>
          ) : state === "FAILED" || state === "EXPIRED" ? (
            <Button onClick={() => setTransactionId(null)}>Try again</Button>
          ) : (
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {state === "SUCCEEDED" ? "Done" : "Close"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
