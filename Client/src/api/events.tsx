import type { Event } from "../types/event";
// Read API base from Vite env (VITE_API_BASE). Fallback to localhost:3000
const API_BASE = (import.meta.env.VITE_API_BASE as string) || "http://localhost:3000/api/events";
export const getEvents = async (q?: string): Promise<Event[]> => {
    const url = q && String(q).trim() !== '' ? `${API_BASE}?q=${encodeURIComponent(q)}` : API_BASE;
    const res = await fetch(url);
    const body = await res.json();
    if (!res.ok) {
        const err: any = new Error('Failed to fetch events');
        err.body = body;
        throw err;
    }
    return body;
};
export const getEventById = async (id: number): Promise<Event> => {
    const res = await fetch(`${API_BASE}/${id}`);
    const body = await res.json();
    if (!res.ok) {
        const err: any = new Error('Failed to fetch event');
        err.body = body;
        throw err;
    }
    return body;
};
export const createEvent = async (event: Event): Promise<Event> => {
    const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
    });
    const body = await res.json();
    if (!res.ok) {
        const err: any = new Error('Failed to create event');
        err.body = body;
        throw err;
    }
    return body;
};
