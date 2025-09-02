import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../models"; // import all models
import "dotenv/config"; 


// Create Neon SQL client
const sql = neon(process.env.DATABASE_URL!);

// Initialize Drizzle with schema
export const db = drizzle(sql, { schema });
