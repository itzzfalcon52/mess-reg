import {prisma} from "../lib/prisma";
import bcrypt from "bcrypt";
import { Prisma } from "@prisma/client";


export const registerUser = async (
    username: string,
    password: string
  ) => {
    try {
      const hashedPassword = await bcrypt.hash(password, 12);
  
      return await prisma.user.create({
        data: {
          username,
          password: hashedPassword,
        },
      });
  
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error(
          "Username already exists. Please choose a different username."
        );
      }
  
      throw error;
    }
  };

export const loginUser = async(username:string,password:string)=>{
    const user=await prisma.user.findUnique({
        where:{
            username
        },

    })
    if(!user)
        throw new Error("User Not Found")
    const isCorrect=await bcrypt.compare(password,user.password);
    if(!isCorrect)
        throw new Error("Please enter correct Password")

    return user;
}

