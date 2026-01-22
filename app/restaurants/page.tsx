"use client";

import { Building2, ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { ApiError, api, type MeResponse } from "../../lib/api";

export default function RestaurantsPage() {
  const router = useRouter();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await api<MeResponse>("/me");
        if (!cancelled) {
          setMe(data);
        }
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          toast.error("Session expired. Please reopen from Telegram.");
          router.replace("/");
          return;
        }
        toast.error(e instanceof Error ? e.message : String(e));
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const restaurants = me?.restaurants ?? [];

  return (
    <div className="min-h-screen p-4 pt-12">
      <main className="mx-auto w-full max-w-md space-y-4">
        <p className="text-zinc-400">Select a restaurant to view or manage</p>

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

        <Button variant="outline" className="w-full">
          <Plus className="h-4 w-4" />
          Add Restaurant
        </Button>
      </main>
    </div>
  );
}
