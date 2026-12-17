"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Home, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatRelative, initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { enquiriesService } from "@/services/enquiries";
import type { Message } from "@/types";

export const enquiryKeys = {
  list: ["enquiries"] as const,
  thread: (id: string | number) => ["enquiries", "thread", String(id)] as const,
};

export function useEnquiries() {
  return useQuery({
    queryKey: enquiryKeys.list,
    queryFn: () => enquiriesService.list(),
    refetchInterval: 30_000,
  });
}

export function EnquiryList({ basePath, emptyAction }: { basePath: string; emptyAction?: React.ReactNode }) {
  const { data, isPending, error, refetch } = useEnquiries();

  if (isPending) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;
  if (!data || data.content.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No enquiries yet"
        description="Conversations about properties will appear here."
        action={emptyAction}
      />
    );
  }

  return (
    <ul className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-card">
      {data.content.map((c) => (
        <li key={c.id}>
          <Link
            href={`${basePath}/${c.id}`}
            className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50"
          >
            <Avatar className="size-11">
              {c.otherParticipantAvatarUrl && <AvatarImage src={c.otherParticipantAvatarUrl} alt="" />}
              <AvatarFallback className="bg-forest text-white">{initials(c.otherParticipantName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className={cn("truncate", c.unreadCount > 0 ? "font-semibold" : "font-medium")}>
                  {c.otherParticipantName}
                </p>
                {c.otherParticipantIsSeller && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-forest-ink">Seller</span>
                )}
              </div>
              {c.originListingTitle && (
                <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                  <Home className="size-3.5 shrink-0" /> {c.originListingTitle}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <span className="text-xs text-muted-foreground">{formatRelative(c.lastMessageAt ?? c.createdAt)}</span>
              {c.unreadCount > 0 && (
                <span className="flex min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-semibold text-forest-deep">
                  {c.unreadCount}
                </span>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function groupByDay(messages: Message[]) {
  const groups: { day: string; items: Message[] }[] = [];
  for (const m of messages) {
    const day = formatDate(m.createdAt, { weekday: "short", day: "numeric", month: "short" });
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(m);
    else groups.push({ day, items: [m] });
  }
  return groups;
}

export function EnquiryThread({ id, backHref }: { id: string; backHref: string }) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const conversations = useEnquiries();
  const conversation = conversations.data?.content.find((c) => String(c.id) === id);

  const messages = useQuery({
    queryKey: enquiryKeys.thread(id),
    queryFn: () => enquiriesService.messages(id),
    refetchInterval: 10_000,
  });

  const send = useMutation({
    mutationFn: () => enquiriesService.send(id, body.trim()),
    onSuccess: (message) => {
      setBody("");
      queryClient.setQueryData(enquiryKeys.thread(id), (old: typeof messages.data) =>
        old ? { ...old, content: [...old.content, message] } : old,
      );
      queryClient.invalidateQueries({ queryKey: enquiryKeys.list });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const count = messages.data?.content.length ?? 0;
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [count]);

  // Opening the thread marks messages read on the API; refresh unread badges.
  useEffect(() => {
    if (messages.isSuccess) queryClient.invalidateQueries({ queryKey: enquiryKeys.list, exact: true });
  }, [messages.isSuccess, queryClient]);

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-3xl flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-card">
      <div className="flex items-center gap-3 border-b border-border/70 px-5 py-4">
        <Button variant="ghost" size="icon-sm" asChild>
          <Link href={backHref} aria-label="Back to enquiries">
            <ArrowLeft />
          </Link>
        </Button>
        <Avatar className="size-10">
          {conversation?.otherParticipantAvatarUrl && <AvatarImage src={conversation.otherParticipantAvatarUrl} alt="" />}
          <AvatarFallback className="bg-forest text-white">{initials(conversation?.otherParticipantName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{conversation?.otherParticipantName ?? "Conversation"}</p>
          {conversation?.originListingId && (
            <Link
              href={`/properties/${conversation.originListingId}`}
              className="block truncate text-xs text-muted-foreground hover:text-forest-ink hover:underline"
            >
              Re: {conversation.originListingTitle ?? "a property"}
            </Link>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto bg-background/50 px-5 py-6">
        {messages.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-2/3 rounded-2xl" />
            <Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" />
          </div>
        ) : messages.error ? (
          <ErrorState message={errorMessage(messages.error)} onRetry={() => messages.refetch()} />
        ) : count === 0 ? (
          <p className="pt-10 text-center text-sm text-muted-foreground">
            Say hello. Ask about availability, viewing times or what&apos;s included.
          </p>
        ) : (
          groupByDay(messages.data!.content).map((g) => (
            <div key={g.day} className="space-y-2">
              <p className="text-center text-xs text-muted-foreground">{g.day}</p>
              {g.items.map((m) => (
                <div key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                      m.mine ? "rounded-br-md bg-forest text-white" : "rounded-bl-md border border-border/70 bg-white",
                    )}
                  >
                    <p className="whitespace-pre-line">{m.body}</p>
                    <p className={cn("mt-1 text-[10px]", m.mine ? "text-white/60" : "text-muted-foreground")}>
                      {formatDate(m.createdAt, { hour: "2-digit", minute: "2-digit" })}
                      {m.mine && m.readAt ? " · Read" : ""}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) send.mutate();
        }}
        className="flex items-end gap-2 border-t border-border/70 p-4"
      >
        <Textarea
          value={body}
          maxLength={2000}
          rows={1}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (body.trim()) send.mutate();
            }
          }}
          placeholder="Write a message…"
          className="max-h-32 min-h-10 resize-none"
        />
        <Button type="submit" size="icon" disabled={!body.trim() || send.isPending} aria-label="Send">
          <Send />
        </Button>
      </form>
    </div>
  );
}
