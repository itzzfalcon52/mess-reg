const API_BASE =
  import.meta.env.API_BASE || "http://localhost:3000/api/v1";

export const messApi={
     getMessStatus: async () => {
        const res= await fetch(`${API_BASE}/mess/status`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        })

        if(!res.ok) throw new Error("Failed to fetch mess status");

        return res.json();
     },
     bookMess: async (messId:string) => {
        const res= await fetch(`${API_BASE}/mess/book`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ messId }),
        })

        if(!res.ok) throw new Error("Failed to book mess");

        return res.json();
    },
    cancelMess: async () => {
        const res= await fetch(`${API_BASE}/mess/cancel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
        })

        if(!res.ok) throw new Error("Failed to cancel mess");

        return res.json();
     },
}