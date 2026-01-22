"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "../components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import {
    ApiError,
    api,
    setAccessToken,
    type AuthResponse,
    type MeResponse,
} from "../lib/api";
import { getInitData } from "../lib/telegram";

const SKIP_TELEGRAM_AUTH = process.env.NEXT_PUBLIC_SKIP_TELEGRAM_AUTH === "false";
const DEV_ACCESS_TOKEN = process.env.NEXT_PUBLIC_DEV_ACCESS_TOKEN;

export default function HomePage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [loadingText, setLoadingText] = useState("Connecting…");

    useEffect(() => {
        let cancelled = false;

        async function run() {
            await Promise.resolve();
            try {
                const initData = getInitData();

                // Dev mode: use provided token or call /auth/dev endpoint
                if (SKIP_TELEGRAM_AUTH && !initData) {
                    setLoadingText("Signing in (dev mode)…");
                    
                    if (DEV_ACCESS_TOKEN) {
                        // Use the provided dev token directly
                        setAccessToken(DEV_ACCESS_TOKEN);
                    } else {
                        // Try /auth/dev endpoint
                        const auth = await api<AuthResponse>("/auth/dev", {
                            method: "POST",
                            auth: false,
                        });
                        if (cancelled) return;
                        setAccessToken(auth.access_token);
                    }
                } else if (!initData) {
                    const msg = "Open this inside Telegram";
                    setError(msg);
                    toast.error(msg);
                    return;
                } else {
                    setLoadingText("Signing in…");
                    const auth = await api<AuthResponse>("/auth/telegram-webapp", {
                        method: "POST",
                        json: { initData },
                        auth: false,
                    });
                    if (cancelled) return;
                    setAccessToken(auth.access_token);
                }

                setLoadingText("Loading workspace…");
                const me = await api<MeResponse>("/me");
                if (cancelled) return;

                const hasRestaurants = me.restaurants?.length > 0;
                if (hasRestaurants) router.replace("/restaurants");
                else router.replace("/onboarding");
            } catch (e) {
                if (cancelled) return;
                const msg =
                    e instanceof ApiError && e.status === 401
                        ? "Invalid Telegram session"
                        : e instanceof Error
                        ? e.message
                        : String(e);
                setError(msg);
                toast.error(msg);
            }
        }

        void run();
        return () => {
            cancelled = true;
        };
    }, [router]);

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Resto Pilot</CardTitle>
                    <CardDescription>
                        Signing you in via Telegram
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {error ? (
                        <>
                            <p className="text-sm font-medium text-red-600">
                                {error}
                            </p>
                            <Button
                                className="w-full"
                                onClick={() => {
                                    setError(null);
                                    router.refresh();
                                }}
                            >
                                Retry
                            </Button>
                        </>
                    ) : (
                        <>
                            <p className="text-sm text-zinc-600 dark:text-zinc-300">
                                {loadingText}
                            </p>
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-5/6" />
                                <Skeleton className="h-3 w-2/3" />
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
