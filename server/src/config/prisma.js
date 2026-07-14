import { PrismaClient } from '@prisma/client';

// Create a single shared instance of PrismaClient.
// Reusing one instance is important — creating multiple instances
// can exhaust the database connection pool.
const prisma = new PrismaClient();

export default prisma;
