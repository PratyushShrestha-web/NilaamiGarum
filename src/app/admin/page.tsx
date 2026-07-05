import { getAdminData } from "@/lib/actions/user.actions";
import { AdminAuctionTable, AdminUserTable } from "@/components/admin-panels";

export const revalidate = 0;

export default async function AdminPage() {
  const { auctions, users } = await getAdminData();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">Admin</h1>
      <p className="mt-1 text-sm text-paper-dim">Remove listings and manage user access.</p>

      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold">Auctions ({auctions.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-ink-border bg-ink-800 p-4">
          <AdminAuctionTable auctions={auctions} />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 font-display text-lg font-bold">Users ({users.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-ink-border bg-ink-800 p-4">
          <AdminUserTable users={users} />
        </div>
      </section>
    </div>
  );
}
