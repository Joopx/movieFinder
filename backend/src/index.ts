import express, { Request, Response } from "express";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import "dotenv/config";
import { clerkMiddleware, clerkClient, getAuth } from '@clerk/express'
import userRoutes from "./routes/userRoutes";
import partyRoutes from "./routes/partiesRoutes";

const app = express();

const PORT = process.env.PORT || 3000

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(clerkMiddleware());

app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    message: "Welcome",
    endpoints: {
      users: "/api/users",
      products: "/api/products",
      commets: "/api/comments",
    }
  });
});

app.use("/api/users", userRoutes);
app.use("/api/party", partyRoutes);

export default app;
