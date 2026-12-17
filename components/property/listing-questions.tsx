"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircleQuestion } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useSignIn } from "@/hooks/use-auth";
import { listingKeys } from "@/hooks/use-listings";
import { formatRelative, initials } from "@/lib/format";
import { errorMessage } from "@/services/api";
import { propertiesService } from "@/services/properties";
import type { Comment } from "@/types";

/** Public Q&A on a listing (the API's comments). Reading is open; posting needs a session. */
export function ListingQuestions({ listingId }: { listingId: number }) {
  const { user, isSignedIn } = useAuth();
  const signIn = useSignIn();
  const queryClient = useQueryClient();
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const comments = useQuery({
    queryKey: listingKeys.comments(listingId),
    queryFn: () => propertiesService.comments(listingId),
  });

  const post = useMutation({
    mutationFn: () => propertiesService.addComment(listingId, body.trim(), replyTo?.id),
    onSuccess: () => {
      setBody("");
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: listingKeys.comments(listingId) });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (commentId: number) => propertiesService.deleteComment(listingId, commentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listingKeys.comments(listingId) }),
    onError: (e) => toast.error(errorMessage(e)),
  });

  const all = comments.data?.content ?? [];
  const roots = all.filter((c) => !c.parentCommentId);
  const repliesOf = (id: number) => all.filter((c) => c.parentCommentId === id);

  const renderComment = (c: Comment, nested = false) => (
    <div key={c.id} className={nested ? "mt-4 ml-11" : ""}>
      <div className="flex gap-3">
        <Avatar className="size-8">
          <AvatarFallback className="bg-accent text-xs text-forest-ink">{initials(c.authorName)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <span className="font-medium">{c.authorName}</span>{" "}
            <span className="text-xs text-muted-foreground">{formatRelative(c.createdAt)}</span>
          </p>
          <p className={c.deleted ? "text-sm text-muted-foreground italic" : "text-sm text-foreground/90"}>
            {c.deleted ? "This question was removed." : c.body}
          </p>
          {!c.deleted && (
            <div className="mt-1 flex gap-3 text-xs">
              {!nested && isSignedIn && (
                <button className="font-medium text-forest-ink hover:underline" onClick={() => setReplyTo(c)}>
                  Reply
                </button>
              )}
              {user?.id === c.authorId && (
                <button className="text-muted-foreground hover:text-destructive" onClick={() => remove.mutate(c.id)}>
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {!nested && repliesOf(c.id).map((r) => renderComment(r, true))}
    </div>
  );

  return (
    <div className="space-y-6">
      {isSignedIn ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (body.trim()) post.mutate();
          }}
          className="space-y-2"
        >
          {replyTo && (
            <p className="text-xs text-muted-foreground">
              Replying to <span className="font-medium">{replyTo.authorName}</span> ·{" "}
              <button type="button" className="underline" onClick={() => setReplyTo(null)}>
                cancel
              </button>
            </p>
          )}
          <Textarea
            value={body}
            maxLength={1000}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Ask a public question, e.g. Is parking included?"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={!body.trim() || post.isPending}>
              {post.isPending ? "Posting…" : "Post question"}
            </Button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => signIn()}
          className="w-full rounded-xl border border-dashed border-border px-4 py-3 text-left text-sm text-muted-foreground hover:bg-muted/50"
        >
          Sign in to ask a question…
        </button>
      )}

      {comments.isPending ? (
        <p className="text-sm text-muted-foreground">Loading questions…</p>
      ) : roots.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MessageCircleQuestion className="size-4" /> No questions yet. Be the first to ask.
        </p>
      ) : (
        <div className="space-y-5">{roots.map((c) => renderComment(c))}</div>
      )}
    </div>
  );
}
