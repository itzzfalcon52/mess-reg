import express from "express";
import { bookMess, cancelMess, getMessStatus } from "../controllers/messController";
import { protect } from "../controllers/authController";

const router=express.Router();

router.get("/status",protect,getMessStatus);
router.post("/book", protect, bookMess);
router.post("/cancel", protect, cancelMess);

export {router};
