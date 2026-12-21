import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { prisma } from "./prisma.js";
import bcrypt from "bcryptjs";

passport.use(
  new LocalStrategy({ usernameField: "email" }),
  async (email, password, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
      });
      if (!user) {
        return done(null, false, { message: "Invalid Email or password" });
      }

      const isValidUser = await bcrypt.compare(password, user.password);
      if (!isValidUser) {
        return done(null, false, { message: "Invalid Email or password" });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  },
);
