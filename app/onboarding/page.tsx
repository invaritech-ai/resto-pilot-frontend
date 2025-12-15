"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { ApiError, api, type MeResponse } from "../../lib/api";

type CreateRestaurantResponse = {
  id?: string;
  name?: string;
};

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      await Promise.resolve();
      try {
        const me = await api<MeResponse>("/me");
        const firstRestaurantId = me.restaurants?.[0]?.restaurant?.id;
        if (!cancelled && firstRestaurantId) {
          router.replace(`/r/${firstRestaurantId}`);
        }
      } catch {
        if (!cancelled) router.replace("/");
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [router]);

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
      const created = await api<CreateRestaurantResponse>(
        "/restaurants",
        { method: "POST", json: { name: trimmed } },
      );

      const me = await api<MeResponse>("/me");
      const fromCreate = created?.id;
      const fromMe =
        me.restaurants?.find((r) => r.restaurant.name === trimmed)?.restaurant
          .id ?? me.restaurants?.[0]?.restaurant?.id;
      const restaurantId = fromCreate ?? fromMe;

      if (!restaurantId) throw new Error("Restaurant created, but no id found.");
      toast.success("Restaurant created");
      router.replace(`/r/${restaurantId}`);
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

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Create restaurant</CardTitle>
          <CardDescription>Set up your first location.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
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

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Creating…" : "Create"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
