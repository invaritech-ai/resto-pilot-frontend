"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { Skeleton } from "../../../components/ui/skeleton";
import {
  ApiError,
  api,
  type InviteResponse,
  type MeResponse,
  type Member,
} from "../../../lib/api";

export default function RestaurantDashboardClient({
  restaurantId,
}: {
  restaurantId: string;
}) {
  const router = useRouter();

  const [me, setMe] = useState<MeResponse | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [membersError, setMembersError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteRole, setInviteRole] = useState("staff");
  const [inviteExpiresHours, setInviteExpiresHours] = useState(24);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [invite, setInvite] = useState<InviteResponse | null>(null);

  const membersEndpoint = useMemo(() => {
    return `/restaurants/${encodeURIComponent(restaurantId)}/members`;
  }, [restaurantId]);

  const load = useCallback(async () => {
    setLoading(true);
    setMembersError(null);
    try {
      const [meBody, membersBody] = await Promise.all([
        api<MeResponse>("/me"),
        api<Member[]>(membersEndpoint),
      ]);
      setMe(meBody);
      setMembers(membersBody);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        toast.error("Session expired. Please reopen from Telegram.");
        router.replace("/");
        return;
      }
      setMembersError(e instanceof Error ? e.message : String(e));
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [membersEndpoint, router]);

  useEffect(() => {
    void load();
  }, [load]);

  const restaurantName =
    me?.restaurants?.find((r) => r.restaurant.id === restaurantId)?.restaurant
      .name ?? restaurantId;

  async function onCreateInvite() {
    setCreatingInvite(true);
    try {
      const created = await api<InviteResponse>(
        `/restaurants/${encodeURIComponent(restaurantId)}/invites`,
        {
          method: "POST",
          json: {
            target_role: inviteRole,
            expires_in_hours: inviteExpiresHours,
          },
        },
      );
      setInvite(created);
      toast.success("Invite created");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        toast.error("Session expired. Please reopen from Telegram.");
        router.replace("/");
        return;
      }
      toast.error(e instanceof Error ? e.message : String(e));
    } finally {
      setCreatingInvite(false);
    }
  }

  async function onCopy() {
    if (!invite?.deep_link) return;
    try {
      await navigator.clipboard.writeText(invite.deep_link);
      toast.success("Copied link");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="min-h-screen p-4">
      <main className="mx-auto w-full max-w-md space-y-4 pb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{restaurantName}</CardTitle>
            <CardDescription>Members and invites</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-3">
            <Button variant="outline" onClick={() => void load()} disabled={loading}>
              Refresh
            </Button>
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button>Create invite</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create invite</DialogTitle>
                  <DialogDescription>
                    Generate a deep link for a new team member.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Role</p>
                    <Select value={inviteRole} onValueChange={setInviteRole}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Expiry (hours)</p>
                    <Input
                      type="number"
                      min={1}
                      max={168}
                      value={inviteExpiresHours}
                      onChange={(e) =>
                        setInviteExpiresHours(
                          Number.isFinite(Number(e.target.value))
                            ? Number(e.target.value)
                            : 24,
                        )
                      }
                    />
                  </div>

                  {invite ? (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Deep link</p>
                      <div className="flex gap-2">
                        <Input readOnly value={invite.deep_link} />
                        <Button variant="outline" onClick={onCopy}>
                          Copy
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </div>

                <DialogFooter>
                  <Button
                    variant="secondary"
                    type="button"
                    onClick={() => setInviteOpen(false)}
                  >
                    Close
                  </Button>
                  <Button onClick={onCreateInvite} disabled={creatingInvite}>
                    {creatingInvite ? "Creating…" : "Create"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Members</CardTitle>
            <CardDescription>People who have access</CardDescription>
          </CardHeader>
          <CardContent>
            {membersError ? (
              <p className="text-sm font-medium text-red-600">{membersError}</p>
            ) : null}

            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : members.length === 0 ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                No members yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {members.map((m) => (
                  <li
                    key={m.user_id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-3 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {m.full_name ?? (m.username ? `@${m.username}` : "User")}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {m.username ? `@${m.username}` : `id: ${m.user_id}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                        {m.role}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
