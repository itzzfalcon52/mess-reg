import { Request, Response } from "express";
import { bookMessService,cancelMessService,getMessStatusService } from "../models/messModule";

export const getMessStatus = async (req: any, res: Response) => {
  res.setHeader("Cache-Control", "no-store");
  const messes = await getMessStatusService();
  return res.status(200).json({
    status: "success",
    data: messes,
  });
};

export const bookMess = async (req: any, res: Response) => {
  try {
    const messIdNum = Number(req.body.messId)
    const userId = req.user.id;

    const result = await bookMessService(userId, messIdNum);

    res.json({
      status: "success",
      message: "Mess booked successfully",
      data: result,
    });
  } catch (error: any) {
    console.error("Booking error:", error.message);

    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};

export const cancelMess = async (req: any, res: Response) => {
  try {
    const userId = req.user.id;

    await cancelMessService(userId);

    res.json({
      status: "success",
      message: "Mess cancelled",
    });
  } catch (error: any) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
};