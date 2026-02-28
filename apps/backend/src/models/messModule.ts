import {prisma} from "../lib/prisma";
import { broadcastSeatUpdate } from "../webSocket/ws";

export const getMessStatusService=async()=>{
    return await prisma.mess.findMany({
        select:{
            id:true,
            name:true,
            availableSeats:true,
            totalSeats:true
        }
    })
}

export const bookMessService = async (userId: string, messId: number) => {

  const messIdNum=Number(messId);

  // 1️) Atomic seat decrement
  const seatUpdate = await prisma.mess.updateMany({
    where: {
      id: messIdNum,
      availableSeats: { gt: 0 },
    },
    data: {
      availableSeats: { decrement: 1 },
    },
  });

  if (seatUpdate.count === 0) {
    throw new Error("No seats available");
  }

  // 2️) Atomic user assignment
  const userUpdate = await prisma.user.updateMany({
    where: {
      id: userId,
      messId: null,
    },
    data: {
      messId,
    },
  });

  if (userUpdate.count === 0) {
    // Compensating action (outside transaction)
    await prisma.mess.update({
      where: { id: messIdNum },
      data: {
        availableSeats: { increment: 1 },
      },
    });

    throw new Error("User already booked");
  }

  //  Broadcast outside DB operation
  const updatedMess = await prisma.mess.findUnique({
    where: { id: messId },
  });

  if (updatedMess) {
    broadcastSeatUpdate(messId, updatedMess.availableSeats);
  }

  return { success: true };
};

export const cancelMessService = async (userId: string) => {

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user?.messId) {
    throw new Error("No mess to cancel");
  }

  const messId = user.messId;

  await prisma.user.update({
    where: { id: userId },
    data: { messId: null },
  });

  await prisma.mess.update({
    where: { id: messId },
    data: {
      availableSeats: { increment: 1 },
    },
  });

  const updatedMess = await prisma.mess.findUnique({
    where: { id: messId },
  });

  if (updatedMess) {
    broadcastSeatUpdate(messId, updatedMess.availableSeats);
  }

  return { success: true };
};