import { useState } from "react";
import { createEvent } from "../api/events";
import type { Event } from "../types/event";
import { useToast } from "./ToastProvider";

const EventForm = ({ onCreate }: { onCreate: () => void }) => {

    function getTodayInputValue() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    const [form, setForm] = useState<Event>({
        title: "",
        description: "",
        location: "",
        date: "",
        maxParticipants: 0,
        currentParticipants: 0,
        latitude: undefined,
        longitude: undefined,
    });
    const [errorMessages, setErrorMessages] = useState<string[] | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;
        setForm((prev) => {
            // For number inputs, convert to number or undefined when empty
            if (type === 'number') {
                // allow floats for latitude/longitude
                const isFloatField = name === 'latitude' || name === 'longitude';
                if (value === '') {
                    // keep undefined instead of 0 when empty
                    // @ts-ignore
                    return { ...prev, [name]: undefined };
                }
                const parsed = isFloatField ? parseFloat(value) : parseInt(value, 10);
                // @ts-ignore
                return { ...prev, [name]: Number.isNaN(parsed) ? undefined : parsed };
            }
            // otherwise treat as string
            // @ts-ignore
            return { ...prev, [name]: value };
        });
    };

    const toast = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessages(null);
        // client-side validation: ensure date is today or future
        if (form.date) {
            const parsed = Date.parse(form.date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (Number.isNaN(parsed) || parsed < today.getTime()) {
                const msg = 'Date must be today or in the future.';
                setErrorMessages([msg]);
                try { toast.error(msg); } catch { }
                return;
            }
        }
        try {
            // build payload and strip undefined fields so server doesn't receive empty strings
            const payload: any = {
                title: form.title,
                description: form.description,
                location: form.location,
                date: form.date,
                maxParticipants: form.maxParticipants,
                currentParticipants: form.currentParticipants,
            };
            if (form.latitude !== undefined && form.latitude !== null) payload.latitude = form.latitude;
            if (form.longitude !== undefined && form.longitude !== null) payload.longitude = form.longitude;

            setIsSubmitting(true);
            await createEvent(payload as Event);
            // reset form
            setForm({ title: "", description: "", location: "", date: "", maxParticipants: 0, currentParticipants: 0, latitude: undefined, longitude: undefined });
            onCreate();
            try { toast.success('Event created'); } catch { }
        } catch (err: any) {
            // API helper attaches parsed body as err.body when response.ok === false
            if (err && err.body && err.body.errors) {
                setErrorMessages(Array.isArray(err.body.errors) ? err.body.errors : [String(err.body.errors)]);
            } else if (err && err.body && err.body.error) {
                setErrorMessages([String(err.body.error)]);
            } else {
                console.error("Create failed", err);
                setErrorMessages([String(err?.message ?? 'Create failed')]);
                try { toast.error(String(err?.message ?? 'Create failed')); } catch { }
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form className="event-form" onSubmit={handleSubmit}>
            <h3 className="form-title">Create Event</h3>

            <label className="field">
                <span className="label">Title</span>
                <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
            </label>

            <label className="field">
                <span className="label">Description</span>
                <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} />
            </label>

            <div className="two-col">
                <label className="field">
                    <span className="label">Location</span>
                    <input name="location" placeholder="Location" value={form.location} onChange={handleChange} />
                </label>

                <label className="field">
                    <span className="label">Date</span>
                    <input name="date" type="date" value={form.date} onChange={handleChange} min={getTodayInputValue()} />
                </label>
            </div>

            <div className="two-col">
                <label className="field">
                    <span className="label">Max</span>
                    <input name="maxParticipants" type="number" placeholder="Max" value={form.maxParticipants} onChange={handleChange} min={0} />
                </label>

                <label className="field">
                    <span className="label">Current</span>
                    <input name="currentParticipants" type="number" placeholder="Current" value={form.currentParticipants} onChange={handleChange} min={0} />
                </label>
            </div>

            <div className="two-col">
                <label className="field">
                    <span className="label">Latitude (optional)</span>
                    <input name="latitude" type="number" step="any" placeholder="e.g. 37.422" value={form.latitude ?? ''} onChange={handleChange} />
                </label>

                <label className="field">
                    <span className="label">Longitude (optional)</span>
                    <input name="longitude" type="number" step="any" placeholder="e.g. -122.084" value={form.longitude ?? ''} onChange={handleChange} />
                </label>
            </div>

            <button className="btn primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create Event'}</button>
            {errorMessages && (
                <div style={{ marginTop: 12, color: '#ffb4b4' }}>
                    {errorMessages.map((m, i) => <div key={i}>{m}</div>)}
                </div>
            )}
        </form>
    );
};

export default EventForm;
