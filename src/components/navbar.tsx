import Link from "next/link";
import { Gavel, Plus, LayoutDashboard, ShieldCheck } from "lucide-react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/search-bar";
import { getCurrentDbUser } from "@/lib/auth";
import { formatFakeMoney } from "@/lib/utils";

export async function Navbar() {
  const dbUser = await getCurrentDbUser().catch(() => null);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-border bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
          <Gavel className="h-5 w-5 text-gavel" />
          Fauction
        </Link>

        <div className="hidden flex-1 md:block">
          <SearchBar />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <SignedIn>
            {dbUser && (
              <span className="hidden rounded-full border border-ink-border px-3 py-1.5 font-mono text-xs text-gavel sm:inline-block">
                {formatFakeMoney(dbUser.balance)}
              </span>
            )}
            <Link href="/auctions/new">
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" /> List item
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="icon" variant="outline" aria-label="Dashboard">
                <LayoutDashboard className="h-4 w-4" />
              </Button>
            </Link>
            {dbUser?.isAdmin && (
              <Link href="/admin">
                <Button size="icon" variant="outline" aria-label="Admin">
                  <ShieldCheck className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <Button size="sm" variant="outline">Sign in</Button>
            </SignInButton>
            <SignInButton mode="modal">
              <Button size="sm">Get $10,000 free</Button>
            </SignInButton>
          </SignedOut>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
