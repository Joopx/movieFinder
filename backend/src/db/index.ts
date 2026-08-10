import 'dotenv/config';
import {drizzle} from "drizzle-orm/node-postgres";
import { Pool } from 'pg';
import * as schema from './schema'

if(!process.env.DATABASE_URL){
    throw new Error("DB_URL is not set in environment variables");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL}); //init psql connection pool

pool.on("connect",()=>{
    console.log("Database connected successfullu")
});

pool.on("error",(err)=>{
    console.error("Database connection error:", err)
});

export const db = drizzle({ client: pool});
