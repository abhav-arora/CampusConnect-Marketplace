import pkg from '@prisma/client';
const { PrismaClient } = pkg;

import { PrismaPg } from "@prisma/adapter-pg";
import pgPkg from "pg";
const { Pool } = pgPkg;

// Initialize the PostgreSQL connection pool
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL 
});

// Pass the pool to the Prisma adapter
const adapter = new PrismaPg(pool);

// Initialize Prisma with the adapter
const prisma = new PrismaClient({ adapter });

export default prisma;