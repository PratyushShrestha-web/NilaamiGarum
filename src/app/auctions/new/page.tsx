import { prisma } from "@/lib/prisma";
import { CreateAuctionForm } from "@/components/create-auction-form";

export default async function NewAuctionPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold">List an item</h1>
      <p className="mt-1 text-sm text-paper-dim">
        No real money changes hands — winners and sellers just trade fake balance.
      </p>
      <div className="mt-8">
        <CreateAuctionForm categories={categories} />
      </div>
    </div>
  );
}
