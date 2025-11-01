import { randomUUID } from 'crypto';
const events = [];
export function createEvent({ title, description, location, date, maxParticipants, currentParticipants = 0, latitude = null, longitude = null }) {
    const event = {
        id: randomUUID(),
        title,
        description,
        location,
        date,
        maxParticipants,
        // ensure stored value is a number and default to 0
        currentParticipants: Number.isFinite(Number(currentParticipants)) ? Number(currentParticipants) : 0,
        // optional coordinates
        latitude: latitude === null || latitude === undefined ? null : Number(latitude),
        longitude: longitude === null || longitude === undefined ? null : Number(longitude),
    };
    events.push(event);
    return event;
}
export function getAllEvents({ q, location } = {}) {
    // Support both `q` (general query) and legacy `location` param.
    const search = q ?? location;
    if (!search) return [...events];
    const s = String(search).toLowerCase();
    // match title OR location
    return events.filter(e => (
        (e.title && e.title.toLowerCase().includes(s)) ||
        (e.location && e.location.toLowerCase().includes(s))
    ));
}
export function getEventById(id) {
    return events.find(e => e.id === id) || null;
}
export function clearEvents() {
    events.length = 0;
}
export default {
    createEvent,
    getAllEvents,
    getEventById,
    clearEvents,
};