"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { authKeys } from "@/hooks/use-auth";
import { PROPERTY_TYPE_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import type { HomeIntent, PropertyType } from "@/types";
import { Field } from "./field";

const optionalNumber = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : Number(v.replace(/,/g, ""))))
  .refine((v) => v === null || (Number.isFinite(v) && v > 0), "Enter a positive amount");

const schema = z
  .object({
    intent: z.enum(["RENT", "BUY", "INVEST"]).nullable(),
    neighbourhood: z.string().trim().max(120),
    propertyTypes: z.array(z.string()).max(9),
    minPrice: optionalNumber,
    maxPrice: optionalNumber,
    minBedrooms: z.number().int().min(0).max(20).nullable(),
    notificationsEnabled: z.boolean(),
  })
  .refine((v) => v.minPrice === null || v.maxPrice === null || v.minPrice <= v.maxPrice, {
    path: ["maxPrice"],
    message: "Max must be at least the min",
  });

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

const INTENTS: { value: HomeIntent; label: string }[] = [
  { value: "RENT", label: "Rent" },
  { value: "BUY", label: "Buy to live" },
  { value: "INVEST", label: "Invest" },
];

export function PreferencesForm() {
  const queryClient = useQueryClient();
  const prefs = useQuery({ queryKey: authKeys.preferences, queryFn: authService.preferences });

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: {
      intent: null,
      neighbourhood: "",
      propertyTypes: [],
      minPrice: "",
      maxPrice: "",
      minBedrooms: null,
      notificationsEnabled: false,
    },
  });
  const { errors } = form.formState;

  useEffect(() => {
    const p = prefs.data;
    if (!p) return;
    form.reset({
      intent: p.intent,
      neighbourhood: p.neighbourhood ?? "",
      propertyTypes: p.propertyTypes ?? [],
      minPrice: p.minPrice != null ? String(p.minPrice) : "",
      maxPrice: p.maxPrice != null ? String(p.maxPrice) : "",
      minBedrooms: p.minBedrooms,
      notificationsEnabled: p.notificationsEnabled,
    });
  }, [prefs.data, form]);

  const save = useMutation({
    mutationFn: (v: FormOutput) =>
      authService.updatePreferences({
        intent: v.intent,
        neighbourhood: v.neighbourhood || null,
        propertyTypes: v.propertyTypes as PropertyType[],
        minPrice: v.minPrice,
        maxPrice: v.maxPrice,
        minBedrooms: v.minBedrooms,
        notificationsEnabled: v.notificationsEnabled,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.preferences, data);
      queryClient.invalidateQueries({ queryKey: ["listings", "matches"] });
      toast.success("Preferences saved. Your matches are updated.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (prefs.isPending) return <Skeleton className="h-80 rounded-2xl" />;

  return (
    <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-6" noValidate>
      <Controller
        control={form.control}
        name="intent"
        render={({ field }) => (
          <div className="space-y-2.5">
            <Label>I want to</Label>
            <div className="flex flex-wrap gap-2">
              {INTENTS.map((i) => (
                <button
                  type="button"
                  key={i.value}
                  onClick={() => field.onChange(field.value === i.value ? null : i.value)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors",
                    field.value === i.value ? "border-forest bg-forest text-white" : "border-border bg-white hover:border-forest/40",
                  )}
                >
                  {i.label}
                </button>
              ))}
            </div>
          </div>
        )}
      />

      <Field label="Preferred neighbourhood" htmlFor="pr-area" error={errors.neighbourhood?.message}>
        <Input id="pr-area" placeholder="e.g. Kilimani" {...form.register("neighbourhood")} />
      </Field>

      <Controller
        control={form.control}
        name="propertyTypes"
        render={({ field }) => (
          <div className="space-y-2.5">
            <Label>Property types</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((t) => {
                const on = field.value.includes(t);
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => field.onChange(on ? field.value.filter((x) => x !== t) : [...field.value, t])}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors",
                      on ? "border-forest bg-accent font-medium text-forest-ink" : "border-border bg-white hover:border-forest/40",
                    )}
                  >
                    {PROPERTY_TYPE_LABELS[t]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Min budget (KES)" htmlFor="pr-min" error={errors.minPrice?.message}>
          <Input id="pr-min" inputMode="numeric" {...form.register("minPrice")} />
        </Field>
        <Field label="Max budget (KES)" htmlFor="pr-max" error={errors.maxPrice?.message}>
          <Input id="pr-max" inputMode="numeric" {...form.register("maxPrice")} />
        </Field>
        <Field label="Min bedrooms" htmlFor="pr-beds" error={errors.minBedrooms?.message}>
          <Input
            id="pr-beds"
            type="number"
            min={0}
            max={20}
            {...form.register("minBedrooms", { setValueAs: (v) => (v === "" || v === null ? null : Number(v)) })}
          />
        </Field>
      </div>

      <Controller
        control={form.control}
        name="notificationsEnabled"
        render={({ field }) => (
          <label className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-white p-4">
            <span>
              <span className="block text-sm font-medium">Notify me about new matches</span>
              <span className="block text-xs text-muted-foreground">On the Kejafy Android app.</span>
            </span>
            <Switch checked={field.value} onCheckedChange={field.onChange} />
          </label>
        )}
      />

      <div className="flex justify-end">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Saving…" : "Save preferences"}
        </Button>
      </div>
    </form>
  );
}
