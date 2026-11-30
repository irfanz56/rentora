let PrismaClientClass: any;
try {
  PrismaClientClass = require('../prisma/client').PrismaClient;
} catch (e) {
  try {
    PrismaClientClass = require('@prisma/client').PrismaClient;
  } catch (err) {
    PrismaClientClass = class MockPrismaClient {};
  }
}

const globalForPrisma = global as unknown as { prisma: any };

export const prisma =
  globalForPrisma.prisma ||
  (PrismaClientClass
    ? new PrismaClientClass({
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
      })
    : null);

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
