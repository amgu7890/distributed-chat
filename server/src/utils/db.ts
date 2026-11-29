import {Pool} from "pg";
import {PrismaPg} from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as any;

const pool = new Pool({connectionString : process.env.DATABASE_URL});
const adapter = new PrismaPg(pool);

export const  prisma = globalForPrisma.prisma || new PrismaClient({adapter});
globalForPrisma.prisma = prisma;
