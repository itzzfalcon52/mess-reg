import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useMess } from "../hooks/useMes";
import { toast } from "sonner";

type AnyUser = {
  id?: string;
  username?: string;
  messId?: number | null;
  role?: string;
};

type ApiError = {
  message?: unknown;
  response?: { data?: { message?: unknown } };
};

function toErrorMessage(err: unknown): string {
  const e = err as ApiError | null | undefined;
  const msg = e?.response?.data?.message ?? e?.message;

  if (typeof msg === "string") return msg;

  try {
    return msg ? JSON.stringify(msg) : "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading, isAuthenticated, logout, logoutLoading } = useAuth();
  const { messList, isLoading, isError, bookMess, cancelMess, booking, cancelling } = useMess();

  const u = (user ?? null) as AnyUser | null;

  // Local UI state: track which mess button was clicked to disable only that one while pending.
  const [selectedMessId, setSelectedMessId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate("/login", { replace: true });
  }, [authLoading, isAuthenticated, navigate]);

  const bookedMessId = u?.messId ?? null;

  const messes = useMemo(() => {
    // If you only ever have Mess 1 and Mess 2 this still works; it gracefully supports more.
    return messList;
  }, [messList]);

  function onChoose(messId: number) {
    console.log("Clicked", messId); 
    if (bookedMessId){
      toast.info(`You have already booked Mess ${bookedMessId}. Please cancel it before booking another one.`);
      return;

    } 

    setSelectedMessId(messId);
    bookMess(messId, {
      onSuccess: () => {
        toast.success(`Booked Mess ${messId}`);
      },
      onError: (err: unknown) => {
        const msg = toErrorMessage(err);
        toast.error(msg);
      },
      onSettled: () => setSelectedMessId(null),
    });
  }

  function onCancel() {
    cancelMess(undefined); // if your messApi.cancelMess takes no args
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 grid place-items-center px-4">
        <div className="text-sm text-slate-300">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute top-24 right-0 h-[420px] w-[420px] rounded-full bg-fuchsia-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-10">
        {/* Top bar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-300">
              Welcome{u?.username ? `, ${u.username}` : ""}. Pick a mess—seat availability updates in real time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {bookedMessId ? (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
                Booked: <span className="font-semibold">Mess {bookedMessId}</span>
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">
                No mess booked
              </div>
            )}

            <button
              onClick={() => logout()}
              disabled={logoutLoading}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10 disabled:opacity-60"
            >
              {logoutLoading ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>

        {/* Status section */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="text-xs uppercase tracking-wide text-slate-400">Realtime</div>
            <div className="mt-1 text-sm text-slate-200">
              Live seat updates via WebSocket
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="text-xs uppercase tracking-wide text-slate-400">Fair booking</div>
            <div className="mt-1 text-sm text-slate-200">
              Booking is protected with DB transaction locks
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
            <div className="text-xs uppercase tracking-wide text-slate-400">Actions</div>
            <button
              onClick={onCancel}
              disabled={!bookedMessId || cancelling}
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-white/10 disabled:opacity-50"
            >
              {cancelling ? "Cancelling..." : "Cancel booking"}
            </button>
          </div>
        </div>

        {/* Main content */}
        {isError && (
          <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-100">
            Failed to load mess status.
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {messes.map((mess) => {
              const isBookedThis = bookedMessId === mess.id;
              const noSeats = mess.availableSeats <= 0;

              const disableChoose =
                !!bookedMessId || booking || selectedMessId === mess.id || noSeats;

              return (
                <div
                  key={mess.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-2xl shadow-black/30 backdrop-blur-xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-slate-400">
                        {mess.name ?? `Mess ${mess.id}`}
                      </div>
                      <h2 className="mt-1 text-xl font-semibold tracking-tight">
                        Mess {mess.id}
                      </h2>
                    </div>

                    <div
                      className={[
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        noSeats
                          ? "border border-red-400/20 bg-red-500/10 text-red-100"
                          : "border border-emerald-400/20 bg-emerald-500/10 text-emerald-100",
                      ].join(" ")}
                    >
                      {noSeats ? "Full" : "Open"}
                    </div>
                  </div>

                  {/* Seats */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="text-xs text-slate-400">Total seats</div>
                      <div className="mt-1 text-2xl font-semibold">{mess.totalSeats}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                      <div className="text-xs text-slate-400">Available</div>
                      <div className="mt-1 text-2xl font-semibold">{mess.availableSeats}</div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>Occupancy</span>
                      <span>
                        {Math.max(0, mess.totalSeats - mess.availableSeats)}/{mess.totalSeats}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-white/10">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300"
                        style={{
                          width: `${Math.min(
                            100,
                            (Math.max(0, mess.totalSeats - mess.availableSeats) / Math.max(1, mess.totalSeats)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      onClick={() => onChoose(mess.id)}
                      disabled={disableChoose}
                      className={[
                        "group relative inline-flex w-full items-center justify-center overflow-hidden rounded-xl px-4 py-2.5 font-semibold shadow-lg shadow-black/30 transition active:translate-y-px disabled:opacity-60",
                        isBookedThis
                          ? "bg-emerald-500/15 text-emerald-100 border border-emerald-400/20"
                          : "bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300 text-slate-950",
                      ].join(" ")}
                    >
                      {!isBookedThis && (
                        <span className="absolute inset-0 opacity-0 blur-2xl transition group-hover:opacity-50 bg-gradient-to-r from-indigo-300 via-emerald-300 to-fuchsia-300" />
                      )}
                      <span className="relative">
                        {isBookedThis
                          ? "Chosen"
                          : noSeats
                            ? "No seats available"
                            : selectedMessId === mess.id || booking
                              ? "Choosing..."
                              : "Choose mess"}
                      </span>
                    </button>

                    <div className="text-xs text-slate-400">
                      Seats update automatically. If someone books/cancels, “Available” changes live.
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
      <div className="h-4 w-24 rounded bg-white/10" />
      <div className="mt-3 h-7 w-40 rounded bg-white/10" />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="h-20 rounded-xl bg-white/10" />
        <div className="h-20 rounded-xl bg-white/10" />
      </div>
      <div className="mt-4 h-2 rounded bg-white/10" />
      <div className="mt-5 h-10 rounded-xl bg-white/10" />
    </div>
  );
}