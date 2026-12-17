"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SUPPORT_EMAIL } from "@/lib/config";
import { Field } from "./field";

const TOPICS = ["My account", "A listing or seller", "Selling on Kejafy", "Payments and plans", "Something else"];

const schema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  email: z.email("Enter a valid email"),
  topic: z.string().min(1, "Pick a topic"),
  message: z.string().trim().min(10, "Add a little more detail").max(2000),
});

type Values = z.infer<typeof schema>;

/**
 * kejafy-api has no support-ticket endpoint yet, so this validates the
 * message and hands it to the visitor's email app, addressed to support.
 */
export function ContactForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "", message: "" },
  });
  const { errors } = form.formState;
  const topic = useWatch({ control: form.control, name: "topic" });

  const onSubmit = (v: Values) => {
    const subject = `[${v.topic}] Message from ${v.name}`;
    const body = `${v.message}\n\n${v.name}\n${v.email}`;
    window.location.assign(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" error={errors.name?.message} htmlFor="c-name">
          <Input id="c-name" autoComplete="name" {...form.register("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field label="Email" error={errors.email?.message} htmlFor="c-email">
          <Input id="c-email" type="email" autoComplete="email" {...form.register("email")} aria-invalid={!!errors.email} />
        </Field>
      </div>
      <Field label="Topic" error={errors.topic?.message}>
        <Select value={topic} onValueChange={(v) => form.setValue("topic", v, { shouldValidate: true })}>
          <SelectTrigger className="w-full" aria-invalid={!!errors.topic}>
            <SelectValue placeholder="What's this about?" />
          </SelectTrigger>
          <SelectContent>
            {TOPICS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field label="Message" error={errors.message?.message} htmlFor="c-message">
        <Textarea id="c-message" rows={6} {...form.register("message")} aria-invalid={!!errors.message} />
      </Field>
      <Button type="submit" size="lg" className="w-full">
        <Send /> Send message
      </Button>
      <p className="text-center text-xs text-muted-foreground">This opens your email app with the message ready to send.</p>
    </form>
  );
}
