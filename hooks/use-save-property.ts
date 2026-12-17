"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/services/api";
import { propertiesService } from "@/services/properties";
import { useSavedStore } from "@/stores/saved-store";
import type { ListingFeedItem } from "@/types";
import { useAuth, useSignIn } from "./use-auth";
import { useHydrated } from "./use-hydrated";

/** Save / unsave a property: likes it on the API and keeps a local snapshot. */
export function useSaveProperty(listing: ListingFeedItem) {
  const { isSignedIn } = useAuth();
  const signIn = useSignIn();
  const queryClient = useQueryClient();
  const hydrated = useHydrated();
  const savedLocally = useSavedStore((s) => !!s.items[listing.id]) && hydrated;
  const save = useSavedStore((s) => s.save);
  const remove = useSavedStore((s) => s.remove);
  const isSaved = savedLocally || listing.likedByMe;

  const mutation = useMutation({
    mutationFn: (next: boolean) =>
      next ? propertiesService.like(listing.id) : propertiesService.unlike(listing.id),
    onMutate: (next) => {
      if (next) save(listing);
      else remove(listing.id);
    },
    onError: (error, next) => {
      if (next) remove(listing.id);
      else save(listing);
      toast.error(errorMessage(error));
    },
    onSuccess: (_, next) => {
      toast.success(next ? "Saved to your properties" : "Removed from saved");
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });

  const toggle = () => {
    if (!isSignedIn) {
      toast("Sign in to save properties", { action: { label: "Sign in", onClick: () => signIn() } });
      return;
    }
    mutation.mutate(!isSaved);
  };

  return { isSaved, toggle, isPending: mutation.isPending };
}
