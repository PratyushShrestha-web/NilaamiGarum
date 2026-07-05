import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

const STARTING_BALANCE = Number(process.env.STARTING_BALANCE ?? 10000);

/**
 * Returns the signed-in user's row from OUR database, creating it on first
 * touch if the Clerk webhook hasn't fired yet (e.g. local dev without a
 * public webhook URL). Returns null if nobody is signed in.
 */
export async function getCurrentDbUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (existing) return existing;

  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email = clerkUser.emailAddresses[0]?.emailAddress ?? `${userId}@unknown.local`;
  const baseUsername =
    clerkUser.username ?? email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "");

  // Usernames are unique — disambiguate if the base is taken.
  let username = baseUsername || `user_${userId.slice(-6)}`;
  let attempt = 0;
  while (await prisma.user.findUnique({ where: { username } })) {
    attempt += 1;
    username = `${baseUsername}_${attempt}`;
  }

  return prisma.user.create({
    data: {
      clerkId: userId,
      username,
      email,
      avatarUrl: clerkUser.imageUrl,
      balance: STARTING_BALANCE,
    },
  });
}

export async function requireDbUser() {
  const user = await getCurrentDbUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
