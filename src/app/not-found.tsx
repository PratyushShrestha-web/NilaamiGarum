import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-2xl font-bold">Lot not found</h1>
      <p className="text-sm text-paper-dim">This auction may have ended, been removed, or never existed.</p>
      <Link href="/"><Button>Back to auctions</Button></Link>
    </div>
  );
}
