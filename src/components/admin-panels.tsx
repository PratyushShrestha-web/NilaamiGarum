"use client";

import { useTransition } from "react";
import { adminRemoveAuction, adminSetBanStatus } from "@/lib/actions/user.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatFakeMoney } from "@/lib/utils";

export function AdminAuctionTable({ auctions }: { auctions: any[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <table className="w-full text-left text-sm">
      <thead className="text-[11px] uppercase tracking-wide text-paper-dim">
        <tr className="border-b border-ink-border">
          <th className="py-2">Title</th>
          <th className="py-2">Seller</th>
          <th className="py-2">Status</th>
          <th className="py-2">Bids</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody className="divide-y divide-ink-border">
        {auctions.map((a) => (
          <tr key={a.id}>
            <td className="max-w-xs truncate py-2.5">{a.title}</td>
            <td className="py-2.5 text-paper-dim">@{a.seller.username}</td>
            <td className="py-2.5"><Badge variant={a.status === "LIVE" ? "live" : "sold"}>{a.status}</Badge></td>
            <td className="py-2.5">{a.bids.length}</td>
            <td className="py-2.5 text-right">
              {a.status !== "REMOVED" && (
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={isPending}
                  onClick={() => startTransition(() => adminRemoveAuction(a.id))}
                >
                  Remove
                </Button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function AdminUserTable({ users }: { users: any[] }) {
  const [isPending, startTransition] = useTransition();

  return (
    <table className="w-full text-left text-sm">
      <thead className="text-[11px] uppercase tracking-wide text-paper-dim">
        <tr className="border-b border-ink-border">
          <th className="py-2">Username</th>
          <th className="py-2">Balance</th>
          <th className="py-2">Status</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody className="divide-y divide-ink-border">
        {users.map((u) => (
          <tr key={u.id}>
            <td className="py-2.5">@{u.username}</td>
            <td className="py-2.5 font-mono text-gavel">{formatFakeMoney(u.balance)}</td>
            <td className="py-2.5">
              <Badge variant={u.isBanned ? "live" : "sold"}>{u.isBanned ? "Banned" : "Active"}</Badge>
            </td>
            <td className="py-2.5 text-right">
              <Button
                size="sm"
                variant={u.isBanned ? "outline" : "destructive"}
                disabled={isPending || u.isAdmin}
                onClick={() => startTransition(() => adminSetBanStatus(u.id, !u.isBanned))}
              >
                {u.isBanned ? "Unban" : "Ban"}
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
