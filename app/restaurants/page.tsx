"use client";

import { Building2, ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Skeleton } from "../../components/ui/skeleton";
import { ApiError, api, type MeResponse } from "../../lib/api";

type CreateRestaurantResponse = {
  id?: string;
  name?: string;
};

export default function RestaurantsPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Add restaurant dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<MeResponse>("/me");
      setMe(data);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        toast.error("Session expired. Please reopen from Telegram.");
        router.replace("/");
        return;
      }
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
        void load();
      }, [load]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setError("Restaurant name is required.");
      toast.error("Restaurant name is required.");
      return;
    }

    setSubmitting(true);
    try {
      await api<CreateRestaurantResponse>("/restaurants", {
        method: "POST",
        json: { name: trimmed },
      });

      toast.success("Restaurant created");
      setName("");
      setDialogOpen(false);
      // Refresh the list
      await load();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast.error("Session expired. Please reopen from Telegram.");
        router.replace("/");
        return;
      }
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const restaurants = me?.restaurants ?? [];

  return (
    <div className="min-h-screen p-4 pt-12">
      <main className="mx-auto w-full max-w-md space-y-4">
        <p className="text-zinc-400">Select a restaurant to manage</p>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        ) : restaurants.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-center">
            <p className="text-sm text-zinc-400">No restaurants yet.</p>
            <p className="mt-1 text-sm text-zinc-500">
              Create your first restaurant to get started.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {restaurants.map((r) => (
              <li key={r.restaurant.id}>
                <button
                  type="button"
                  onClick={() => router.push(`/r/${r.restaurant.id}`)}
                  className="flex w-full flex-col rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-left transition-colors hover:bg-zinc-900"
                >
                  <div className="flex w-full items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800">
                        <Building2 className="h-5 w-5 text-zinc-400" />
                      </div>
                      <span className="font-medium text-white">
                        {r.restaurant.name}
                      </span>
                    </div>
                    <ChevronRight className="h-5 w-5 text-zinc-500" />
                  </div>
                  <div className="mt-3 flex w-full justify-end">
                    <Badge
                      variant={r.role === "owner" ? "default" : "outline"}
                    >
                      {r.role.charAt(0).toUpperCase() + r.role.slice(1)}
                    </Badge>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}

        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) {
              setName("");
              setError(null);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full">
              <Plus className="h-4 w-4" />
              Add Restaurant
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create restaurant</DialogTitle>
              <DialogDescription>
                Add a new restaurant to your account.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit}>
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Restaurant name</p>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Resto Pilot Cafe"
                    autoComplete="off"
                  />
                </div>

                {error ? (
                  <p className="text-sm font-medium text-red-600">{error}</p>
                ) : null}
              </div>

              <DialogFooter className="mt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating…" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
