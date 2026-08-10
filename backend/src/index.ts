import express, { Request, Response } from "express";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import "dotenv/config";
import { clerkMiddleware, clerkClient, getAuth } from '@clerk/express'

const app = express();

const PORT = process.env.PORT || 3000

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(clerkMiddleware());

app.get("/", (req: Request, res: Response) => {
  res.json({
    message: "Welcome",
  });
});

app.get('/protected', async (req, res) => {
  // Use `getAuth()` to get the user's `userId` and authentication status
  const { isAuthenticated, userId } = getAuth(req)

  // If user isn't authenticated, return a 401 error
  if (!isAuthenticated) {
    res.status(401).json({ error: 'User not authenticated' })
    return
  }

  // Use Clerk's JavaScript Backend SDK to get the user's User object
  const user = await clerkClient.users.getUser(userId)

  res.json({ user })
})


export default app;
