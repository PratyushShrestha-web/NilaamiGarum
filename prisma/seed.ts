import { PrismaClient, Condition } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  "Sneakers",
  "Watches",
  "Streetwear",
  "Collectibles",
  "Electronics",
  "Art",
  "Trading Cards",
  "Furniture",
];

// NOTE: these seed users are NOT wired to real Clerk accounts — clerkId values
// are placeholders. This data exists so the home page, search, and auction
// detail pages have something to render in local dev before you sign in
// with Clerk yourself. Once you sign in for real, the webhook in
// src/app/api/webhooks/clerk/route.ts creates your live User row.
const USERS = [
  { username: "mika_resells", email: "mika@example.com" },
  { username: "grandpa_attic", email: "grandpa@example.com" },
  { username: "vintage_vik", email: "vik@example.com" },
  { username: "north_star_goods", email: "northstar@example.com" },
  { username: "casey_camera", email: "casey@example.com" },
];

const SAMPLE_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80";

const LISTINGS: Array<{
  title: string;
  description: string;
  category: string;
  condition: Condition;
  startingPrice: number;
  hoursLeft: number;
  bids: number[];
  image: string;
}> = [
  {
    title: "Air Jordan 1 Retro High 'Chicago' — Size 10",
    description:
      "Deadstock pair, all original packaging, receipt included. Box has a small dent on one corner.",
    category: "Sneakers",
    condition: Condition.NEW,
    startingPrice: 150,
    hoursLeft: 5,
    bids: [150, 175, 210, 260],
    image:
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80",
  },
  {
    title: "Seiko SKX007 Automatic Dive Watch",
    description:
      "Discontinued dive watch, runs a few seconds fast per day which is normal for this movement. Comes with two straps.",
    category: "Watches",
    condition: Condition.GOOD,
    startingPrice: 220,
    hoursLeft: 18,
    bids: [220, 245],
    image:
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&q=80",
  },
  {
    title: "Vintage Carhartt Detroit Jacket — Blanket Lined",
    description:
      "90s made-in-USA Carhartt, blanket lining fully intact, some fading on the shoulders that adds to the character.",
    category: "Streetwear",
    condition: Condition.FAIR,
    startingPrice: 60,
    hoursLeft: 40,
    bids: [60, 72, 85],
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80",
  },
  {
    title: "1998 Pokemon Base Set Charizard (Unofficial Grade 8)",
    description:
      "Holo Charizard, light whitening on back left corner. Grading is my own assessment, not PSA certified.",
    category: "Trading Cards",
    condition: Condition.GOOD,
    startingPrice: 400,
    hoursLeft: 2,
    bids: [400, 450, 500, 575, 620],
    image:
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80",
  },
  {
    title: "Sony A7 III Body + 28-70mm Kit Lens",
    description:
      "Shutter count around 12,000. Small scuff on the bottom plate, sensor is clean. Great starter full-frame kit.",
    category: "Electronics",
    condition: Condition.LIKE_NEW,
    startingPrice: 900,
    hoursLeft: 70,
    bids: [900],
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80",
  },
  {
    title: "Mid-Century Walnut Record Console",
    description:
      "Restored cabinet, new speaker cloth, turntable is not functional — being sold as furniture / a project.",
    category: "Furniture",
    condition: Condition.FAIR,
    startingPrice: 120,
    hoursLeft: 96,
    bids: [],
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
  },
  {
    title: "Original Linocut Print — 'Harbor at Dusk', Signed 4/50",
    description:
      "Hand-pulled linocut, signed and numbered by the artist. Ships flat in a rigid mailer.",
    category: "Art",
    condition: Condition.NEW,
    startingPrice: 40,
    hoursLeft: 12,
    bids: [40, 55],
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80",
  },
  {
    title: "Funko Pop Freddy Funko SDCC Exclusive #001",
    description:
      "Convention exclusive, box has minor shelf wear at the corners. Never removed from box.",
    category: "Collectibles",
    condition: Condition.LIKE_NEW,
    startingPrice: 300,
    hoursLeft: 1,
    bids: [300, 340, 390],
    image:
      "https://images.unsplash.com/photo-1608889175123-8ee362201f81?w=800&q=80",
  },
];

async function main() {
  console.log("Seeding categories...");
  const categoryRecords = await Promise.all(
    CATEGORIES.map((name) =>
      prisma.category.upsert({
        where: { slug: name.toLowerCase().replace(/\s+/g, "-") },
        update: {},
        create: { name, slug: name.toLowerCase().replace(/\s+/g, "-") },
      })
    )
  );
  const categoryBySlug = Object.fromEntries(
    categoryRecords.map((c) => [c.name, c])
  );

  console.log("Seeding demo users...");
  const userRecords = await Promise.all(
    USERS.map((u, i) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: {
          clerkId: `seed_clerk_id_${i}`,
          username: u.username,
          email: u.email,
          balance: 10000,
        },
      })
    )
  );

  console.log("Seeding auctions + bids...");
  for (let i = 0; i < LISTINGS.length; i++) {
    const listing = LISTINGS[i];
    const seller = userRecords[i % userRecords.length];
    const category = categoryBySlug[listing.category];

    const auction = await prisma.auction.create({
      data: {
        title: listing.title,
        description: listing.description,
        condition: listing.condition,
        startingPrice: listing.startingPrice,
        currentBid: listing.bids.length
          ? listing.bids[listing.bids.length - 1]
          : null,
        endsAt: new Date(Date.now() + listing.hoursLeft * 60 * 60 * 1000),
        sellerId: seller.id,
        categoryId: category.id,
        images: {
          create: [{ url: listing.image, position: 0 }],
        },
      },
    });

    for (let b = 0; b < listing.bids.length; b++) {
      const bidder = userRecords[(i + b + 1) % userRecords.length];
      if (bidder.id === seller.id) continue;
      await prisma.bid.create({
        data: {
          amount: listing.bids[b],
          auctionId: auction.id,
          bidderId: bidder.id,
          createdAt: new Date(Date.now() - (listing.bids.length - b) * 45 * 60 * 1000),
        },
      });
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
