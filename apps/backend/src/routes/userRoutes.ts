import express from 'express';
import { register,login,protect,me,logout} from '../controllers/authController';   
import {prisma} from "../lib/prisma"



const router = express.Router();

//#AUTH ROUTES
router.post("/signup",register)
router.post("/login",login)
router.use(protect)
router.get("/me", me);
router.post("/logout", logout);


export {router};