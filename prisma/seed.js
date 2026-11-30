let PrismaClient;
try {
  PrismaClient = require('./client').PrismaClient;
} catch (e) {
  PrismaClient = require('@prisma/client').PrismaClient;
}
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Rentora database seeding...');

  try {
    await prisma.message.deleteMany();
    await prisma.review.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.availabilityBlock.deleteMany();
    await prisma.listing.deleteMany();
    await prisma.user.deleteMany();
  } catch (e) {
    console.log('Tables ready.');
  }

  // Create Users
  const alex = await prisma.user.create({
    data: {
      id: 'user_alex',
      name: 'Alex Rivera',
      email: 'alex.rivera@example.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
      role: 'OWNER',
      bio: 'Professional filmmaker & director of photography based in San Francisco.',
      phone: '+1 (415) 890-1234',
      identityVerified: true,
      emailVerified: true,
      phoneVerified: true,
      stripeAccountId: 'acct_1OwnerStripeAlex789',
      rating: 4.95,
      reviewCount: 38,
    },
  });

  const maya = await prisma.user.create({
    data: {
      id: 'user_maya',
      name: 'Maya Lin',
      email: 'maya.lin@example.com',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200',
      role: 'RENTER',
      bio: 'Independent documentary producer and outdoor enthusiast.',
      phone: '+1 (415) 441-9876',
      identityVerified: true,
      emailVerified: true,
      phoneVerified: true,
      rating: 5.0,
      reviewCount: 14,
    },
  });

  console.log('✅ Database seeded successfully with users: Alex Rivera and Maya Lin.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
