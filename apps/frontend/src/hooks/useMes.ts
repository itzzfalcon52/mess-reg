import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { messApi } from "../services/messApi"

type Mess = {
  id: number;
  name: string;
  totalSeats: number;
  availableSeats: number;
};

type MessStatusResponse = {
  status: string;
  data: Mess[];
};

type SeatUpdateMessage = {
  type: "SEAT_UPDATE";
  messId: number;
  availableSeats: number;
};

export function useMess() {
  const queryClient = useQueryClient();

  //  1. Fetch mess status
  const {
    data,
    isLoading,
    isError,
  } = useQuery<MessStatusResponse>({
    queryKey: ["messStatus"],
    queryFn: messApi.getMessStatus,
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });

  //  2. Book mess mutation
  const bookMutation = useMutation({
    mutationFn: (messId: number) => {
      console.log("Booking mess with ID:", messId);
      return messApi.bookMess(String(messId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messStatus"] });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });

  // 🔹 3. Cancel mess mutation
  const cancelMutation = useMutation({
    mutationFn: messApi.cancelMess,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messStatus"] });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });

  // 🔹 4. WebSocket real-time updates
  useEffect(() => {
    const socket = new WebSocket("ws://localhost:3000");

    socket.onopen = () => {
      console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === "SEAT_UPDATE") {
        const seatUpdate=message as SeatUpdateMessage;
        queryClient.setQueryData<MessStatusResponse>(["messStatus"], (old) => {
          if (!old) return old;

          return {
            ...old,
            data: old.data.map((mess: Mess) =>
              mess.id === message.messId
                ? { ...mess, availableSeats: seatUpdate.availableSeats }
                : mess
            ),
          };
        });
      }
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => {
      socket.close();
    };
  }, [queryClient]);

  return {
    messList: data?.data ?? [],
    isLoading,
    isError,
    bookMess: bookMutation.mutate,
    cancelMess: cancelMutation.mutate,
    booking: bookMutation.isPending,
    cancelling: cancelMutation.isPending,
  };
}