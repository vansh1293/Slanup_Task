import { useEffect, useState } from "react";
import { getEventById } from "../api/events";
import type { Event } from "../types/event";

// small helper component to show distance from user's current position to event coords
const DistanceFromUser = ({ latitude, longitude }: { latitude: number; longitude: number }) => {
    const [pos, setPos] = useState<{ latitude: number; longitude: number } | null>(null);
    const [err, setErr] = useState<string | null>(null);

    useEffect(() => {
        if (!navigator?.geolocation) {
            setErr('Geolocation not supported');
            return;
        }
        let mounted = true;
        navigator.geolocation.getCurrentPosition(
            (p) => { if (!mounted) return; setPos({ latitude: p.coords.latitude, longitude: p.coords.longitude }); },
            (e) => { if (!mounted) return; setErr(e.message || 'Unable to get position'); },
            { maximumAge: 1000 * 60 * 5 }
        );
        return () => { mounted = false; };
    }, []);

    if (err) return <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>Distance: unavailable ({err})</div>;
    if (!pos) return <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>Distance: locating…</div>;

    const km = haversineDistance(pos.latitude, pos.longitude, latitude, longitude);
    const text = formatDistance(km);
    return <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>📍 Distance from you: {text}</div>;
};

function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function formatDistance(km: number) {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
}

const EventDetail = ({ id, onClose }: { id: number; onClose?: () => void }) => {
    const [event, setEvent] = useState<Event | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);
        getEventById(id)
            .then((ev) => { if (!mounted) return; setEvent(ev); })
            .catch((err) => {
                console.error('Failed to load event', err);
                const anyErr = err as any;
                const msg = (anyErr && anyErr.body && (anyErr.body.error || anyErr.body.errors)) || anyErr?.message || 'Failed to load event';
                setError(Array.isArray(msg) ? msg.join('; ') : String(msg));
            })
            .finally(() => { if (mounted) setLoading(false); });
        return () => { mounted = false; };
    }, [id]);

    if (loading) return <p className="loading">Loading event details...</p>;
    if (error) return <div style={{ padding: 18, borderRadius: 10, background: 'rgba(255,100,100,0.06)', color: '#ffb4b4' }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Error</div>
        <div style={{ fontSize: 13 }}>{error}</div>
    </div>;

    if (!event) return null; // defensive - typeguard for TS

    const pct = Math.round((event.currentParticipants / Math.max(1, event.maxParticipants)) * 100);
    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="detail-card">
            <div className="detail-header">
                <h2 className="detail-title">{event.title}</h2>
                {onClose && (
                    <button className="close-btn" onClick={onClose} aria-label="Close details">
                        ✕
                    </button>
                )}
            </div>

            <p className="detail-desc">"{event.description}"</p>
            <div className="detail-meta">
                <div>📍 <strong>Location:</strong> {event.location}</div>
                <div>🗓 <strong>Date:</strong> {formatDate(event.date)}</div>
            </div>

            <div className="participants">
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="participants-text">
                    👥 Participants: <strong>{event.currentParticipants}</strong> / <strong>{event.maxParticipants}</strong> ({pct}% filled)
                </div>
            </div>
            {/* Distance display if coordinates are available and user allows geolocation */}
            {'latitude' in event && 'longitude' in event && event.latitude != null && event.longitude != null && (
                <DistanceFromUser latitude={Number(event.latitude)} longitude={Number(event.longitude)} />
            )}
        </div>
    );
};

export default EventDetail;
