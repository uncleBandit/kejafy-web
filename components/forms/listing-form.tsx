"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LocationPickerMap } from "@/components/property/property-map";
import { PROPERTY_TYPE_LABELS, PURPOSE_LABELS } from "@/lib/format";
import { ApiError } from "@/services/api";
import type { CreateListingRequest, ListingDetail, ListingPurpose, PropertyType } from "@/types";
import { Field } from "./field";

const intOrNull = z
  .union([z.number(), z.nan(), z.null()])
  .transform((v) => (v === null || Number.isNaN(v) ? null : v))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0), "Must be 0 or more");

export const listingSchema = z.object({
  title: z.string().trim().min(5, "Give it a descriptive title").max(150),
  description: z.string().trim().min(30, "Describe the property in at least a few sentences").max(4000),
  propertyType: z.enum(Object.keys(PROPERTY_TYPE_LABELS) as [PropertyType, ...PropertyType[]]),
  purpose: z.enum(["FOR_RENT", "FOR_SALE"]),
  priceAmount: z.number({ error: "Enter the price" }).positive("Price must be more than 0"),
  bedrooms: intOrNull,
  bathrooms: intOrNull,
  neighbourhood: z.string().trim().min(2, "Where is it?").max(150),
  latitude: z.number({ error: "Pick the location on the map" }).min(-90).max(90),
  longitude: z.number({ error: "Pick the location on the map" }).min(-180).max(180),
});

type FormInput = z.input<typeof listingSchema>;
type FormOutput = z.output<typeof listingSchema>;

export function ListingForm({
  initial,
  submitLabel,
  submitting,
  onSubmit,
  disabled,
}: {
  initial?: ListingDetail;
  submitLabel: string;
  submitting?: boolean;
  onSubmit: (values: CreateListingRequest) => Promise<unknown>;
  disabled?: boolean;
}) {
  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(listingSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          propertyType: initial.propertyType,
          purpose: initial.purpose,
          priceAmount: Number(initial.priceAmount),
          bedrooms: initial.bedrooms,
          bathrooms: initial.bathrooms,
          neighbourhood: initial.neighbourhood,
          latitude: Number(initial.latitude),
          longitude: Number(initial.longitude),
        }
      : {
          title: "",
          description: "",
          propertyType: "APARTMENT",
          purpose: "FOR_RENT",
          bedrooms: null,
          bathrooms: null,
          neighbourhood: "",
        },
  });
  const { errors } = form.formState;
  const [lat, lng, purpose] = useWatch({ control: form.control, name: ["latitude", "longitude", "purpose"] });

  const submit = form.handleSubmit(async (v) => {
    try {
      await onSubmit(v);
    } catch (e) {
      if (e instanceof ApiError) {
        for (const [field, message] of Object.entries(e.fieldErrors)) {
          form.setError(field as keyof FormInput, { message });
        }
      }
    }
  });

  const pick = (la: number, ln: number) => {
    form.setValue("latitude", Number(la.toFixed(6)), { shouldValidate: true, shouldDirty: true });
    form.setValue("longitude", Number(ln.toFixed(6)), { shouldValidate: true, shouldDirty: true });
  };

  const useMyLocation = () =>
    navigator.geolocation?.getCurrentPosition(
      (p) => pick(p.coords.latitude, p.coords.longitude),
      () => toast.error("We couldn't get your location. Click the map instead."),
    );

  const numberField = { setValueAs: (v: string) => (v === "" ? null : Number(v)) };

  return (
    <form onSubmit={submit} className="space-y-8" noValidate>
      <fieldset disabled={disabled || submitting} className="space-y-8 disabled:opacity-70">
        <section className="space-y-5 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <h2 className="text-lg font-semibold">The basics</h2>
          <Field label="Title" htmlFor="l-title" error={errors.title?.message} hint="e.g. Bright 2-bedroom apartment with balcony">
            <Input id="l-title" maxLength={150} {...form.register("title")} aria-invalid={!!errors.title} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Property type" error={errors.propertyType?.message}>
              <Controller
                control={form.control}
                name="propertyType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((t) => (
                        <SelectItem key={t} value={t}>
                          {PROPERTY_TYPE_LABELS[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field label="Listing for" error={errors.purpose?.message}>
              <Controller
                control={form.control}
                name="purpose"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(PURPOSE_LABELS) as ListingPurpose[]).map((p) => (
                        <SelectItem key={p} value={p}>
                          {PURPOSE_LABELS[p]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field
              label={purpose === "FOR_RENT" ? "Monthly rent (KES)" : "Asking price (KES)"}
              htmlFor="l-price"
              error={errors.priceAmount?.message}
            >
              <Input
                id="l-price"
                type="number"
                min={1}
                {...form.register("priceAmount", { valueAsNumber: true })}
                aria-invalid={!!errors.priceAmount}
              />
            </Field>
            <Field label="Bedrooms" htmlFor="l-beds" error={errors.bedrooms?.message} hint="0 for a studio or bedsitter">
              <Input id="l-beds" type="number" min={0} {...form.register("bedrooms", numberField)} />
            </Field>
            <Field label="Bathrooms" htmlFor="l-baths" error={errors.bathrooms?.message}>
              <Input id="l-baths" type="number" min={0} {...form.register("bathrooms", numberField)} />
            </Field>
          </div>
          <Field
            label="Description"
            htmlFor="l-desc"
            error={errors.description?.message}
            hint="What's included, parking, water and power arrangements, deposit terms, viewing times."
          >
            <Textarea id="l-desc" rows={7} maxLength={4000} {...form.register("description")} aria-invalid={!!errors.description} />
          </Field>
        </section>

        <section className="space-y-5 rounded-3xl border border-border/70 bg-card p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Location</h2>
              <p className="text-sm text-muted-foreground">
                Click the map to drop a pin on the property. Only signed-in members see the exact spot.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
              <LocateFixed /> I&apos;m at the property
            </Button>
          </div>
          <Field label="Neighbourhood" htmlFor="l-area" error={errors.neighbourhood?.message}>
            <Input id="l-area" placeholder="e.g. Kilimani, Nairobi" {...form.register("neighbourhood")} aria-invalid={!!errors.neighbourhood} />
          </Field>
          <div className="h-80 overflow-hidden rounded-2xl border border-border/70">
            <LocationPickerMap lat={lat ?? null} lng={lng ?? null} onPick={pick} />
          </div>
          <p className={errors.latitude || errors.longitude ? "text-xs font-medium text-destructive" : "text-xs text-muted-foreground"}>
            {errors.latitude?.message ??
              errors.longitude?.message ??
              (lat != null && lng != null ? `Pinned at ${lat}, ${lng}` : "No pin yet")}
          </p>
        </section>
      </fieldset>

      {!disabled && (
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? "Saving…" : submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}
