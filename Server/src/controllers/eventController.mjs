import * as Event from '../models/eventModel.mjs';
function validatePayload(body) {
    const errors = [];
    const { title, description, location, date, maxParticipants } = body;
    if (!title || typeof title !== 'string' || !title.trim()) errors.push('title is required');
    if (!description || typeof description !== 'string') errors.push('description is required');
    if (!location || typeof location !== 'string') errors.push('location is required');
    if (!date || isNaN(Date.parse(date))) errors.push('date is required and must be a valid date string');
    else {
        // disallow dates in the past (allow today and future)
        const parsed = Date.parse(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (parsed < today.getTime()) errors.push('date must be today or in the future');
    }
    if (maxParticipants === undefined || Number.isNaN(Number(maxParticipants))) errors.push('maxParticipants is required and must be a number');
    else if (Number(maxParticipants) < 0) errors.push('maxParticipants must be >= 0');

    // optional currentParticipants: if provided it must be a valid number >= 0 and <= maxParticipants
    if (body.currentParticipants !== undefined) {
        const cp = Number(body.currentParticipants);
        if (Number.isNaN(cp) || !Number.isFinite(cp)) errors.push('currentParticipants must be a valid number');
        else if (cp < 0) errors.push('currentParticipants must be >= 0');
        else if (!Number.isNaN(Number(maxParticipants)) && cp > Number(maxParticipants)) errors.push('currentParticipants cannot exceed maxParticipants');
    }
    // optional latitude/longitude: if provided, must be valid numbers
    if (body.latitude !== undefined) {
        const lat = Number(body.latitude);
        if (Number.isNaN(lat) || !Number.isFinite(lat) || lat < -90 || lat > 90) errors.push('latitude must be a valid number between -90 and 90');
    }
    if (body.longitude !== undefined) {
        const lon = Number(body.longitude);
        if (Number.isNaN(lon) || !Number.isFinite(lon) || lon < -180 || lon > 180) errors.push('longitude must be a valid number between -180 and 180');
    }
    return { valid: errors.length === 0, errors };
}
export async function createEvent(req, res, next) {
    try {
        const { valid, errors } = validatePayload(req.body);
        if (!valid) return res.status(400).json({ errors });
        const { title, description, location, date, maxParticipants, currentParticipants, latitude, longitude } = req.body;
        const created = Event.createEvent({
            title: title.trim(),
            description: description.trim(),
            location: location.trim(),
            date: new Date(date).toISOString(),
            maxParticipants: Number(maxParticipants),
            currentParticipants: currentParticipants === undefined ? 0 : Number(currentParticipants),
            latitude: latitude === undefined ? null : Number(latitude),
            longitude: longitude === undefined ? null : Number(longitude),
        });
        return res.status(201).json(created);
    } catch (err) {
        next(err);
    }
}
export async function listEvents(req, res, next) {
    try {
        const { location, q } = req.query;
        // pass both q and location — model will prefer q and fall back to location
        const items = Event.getAllEvents({ q, location });
        return res.json(items);
    } catch (err) {
        next(err);
    }
}
export async function getEvent(req, res, next) {
    try {
        const { id } = req.params;
        const item = Event.getEventById(id);
        if (!item) return res.status(404).json({ error: 'Event not found' });
        return res.json(item);
    } catch (err) {
        next(err);
    }
}