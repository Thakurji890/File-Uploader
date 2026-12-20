import express from "express";
import "dotenv/config";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import session from "express-session";
import passport from "passport";
import { PrismaSessionClient } from "@quixo3/prisma-session-store";

const app = express();
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: "7 * 24 * 60 * 60* 1000",
      sameSite: "none",
      secure: true,
    },
    store: new PrismaSessionClient(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIsSessionId: true,
    }),
  }),
);
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, db: "connected" });
});

app.use((err, req, res, next) => {
  console.log(err);
  res
    .status(err.status || 500)
    .json({ error: err?.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`);
});
