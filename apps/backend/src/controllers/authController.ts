import jwt, { type SignOptions } from "jsonwebtoken";
import bcrypt from "bcrypt";
import { registerUser, loginUser } from "../models/authModule";
import type { Response } from "express";
import type { CookieOptions } from "express";
import type { User } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { nextTick } from "process";

const signToken = (id: string) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");

  const options: SignOptions = {
    expiresIn: process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign({ id }, secret, options);
};

const createSendToken = (
  user: User,
  statusCode: number,
  res: Response
) => {
  // Create JWT token
  const token = signToken(user.id);

  const cookieOptions: CookieOptions = {
    expires: new Date(
      Date.now() +
        Number(process.env.JWT_COOKIE_EXPIRES_IN) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true, //so that cookie cannot be modified by browser
  };

  // Secure cookie only in production (HTTPS only)
  if (process.env.NODE_ENV === "production") cookieOptions.secure = true;

  // Attach JWT as cookie
  res.cookie("jwt", token, cookieOptions);

  // Remove password from output
  const { password, ...userSafe } = user as User & { password?: string };

  // Send response
  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user: userSafe,
    },
  });
};

export const register = async (req: any, res: Response) => {
  try {
    const { username, password } = req.body;
    const user = await registerUser(username, password);
    const parsedUser = 
    createSendToken(user, 201, res);
  } catch (error: any) {
    res.status(400).json({ status: "Something went wrong.Please try again", message: error.message });

  }
};

export const login = async (req: any, res: Response) => {
  try {
    const { username, password } = req.body;
    const user = await loginUser(username, password);
    createSendToken(user, 200, res);
  } catch (error: any) {
    res.status(400).json({ status: "Something went wrong.Please try again", message: error.message });
  }
}



export const protect = async (req: any, res: Response, next: any) => {

  if (req.method === "OPTIONS") return next();

  console.log("PROTECT HIT:", req.method, req.originalUrl);
  let token;

  // 1. Check Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } 
  // 2. Check cookies if not in header
  else if (req.cookies?.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return res.status(401).json({ status: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as { id: string };

    const currentUser = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!currentUser) {
      return res.status(401).json({ status: "Unauthorized" });
    }

    req.user = currentUser;
    next();
  } catch (error) {
    return res.status(401).json({ status: "Unauthorized" });
  }
};
export const restrictTo=(...roles:string[])=>{
    return (req:any,res:Response,next:any)=>{
        if(!roles.includes(req.user.role)){
            return res.status(403).json({status:"Forbidden"})
        }
        next();
    }
    
}

export const me = async (req: any, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ status: "Unauthorized" });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        username: true,
        messId: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({ status: "Unauthorized" });
    }

    return res.status(200).json({
      status: "success",
      data: { user },
    });
  } catch (error: any) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

export const logout = async (_: unknown, res: Response) => {
  try {
    // Clear cookie by setting it to a dummy value immediately expiring
    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res.status(200).json({ status: "success" });
  } catch (error: any) {
    return res.status(500).json({
      status: "Something went wrong.Please try again",
      message: error.message,
    });
  }
};
  