import { useEffect, useState } from "react";
import { getEvents } from "../api/events";
import type { Event } from "../types/event";

const EventList = ({ onSelect }: { onSelect: (id: number) => void }) => {
    const [events, setEvents] = useState<Event[]>([]);
    const [query, setQuery] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [userPos, setUserPos] = useState<{ latitude: number; longitude: number } | null>(null);
    const [distances, setDistances] = useState<Record<string, number | null>>({});

    useEffect(() => {
        let canceled = false;
        let timer: ReturnType<typeof setTimeout> | null = null;

        const load = async (q?: string) => {
            try {
                setError(null);
                setLoading(true);
                // call server with general q (server now searches title OR location)
                const items = await getEvents(q);
                if (canceled) return;
                setEvents(items);
            } catch (err) {
                console.error('Failed to load events', err);
                // try to read structured message from err.body (API helper attaches it), otherwise string
                // err is unknown type — guard carefully
                const anyErr = err as any;
                const msg = (anyErr && anyErr.body && (anyErr.body.error || anyErr.body.errors)) || anyErr?.message || 'Failed to load events';
                setError(Array.isArray(msg) ? msg.join('; ') : String(msg));
            } finally {
                if (!canceled) setLoading(false);
            }
        };

        // debounce input by 300ms
        timer = setTimeout(() => load(query), 300);

        return () => {
            canceled = true;
            if (timer) clearTimeout(timer);
        };
    }, [query]);

    // initial load
    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                setError(null);
                setLoading(true);
                const items = await getEvents();
                if (!mounted) return;
                setEvents(items);
            } catch (err) {
                console.error('Failed to load events', err);
                const anyErr = err as any;
                const msg = (anyErr && anyErr.body && (anyErr.body.error || anyErr.body.errors)) || anyErr?.message || 'Failed to load events';
                setError(Array.isArray(msg) ? msg.join('; ') : String(msg));
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => { mounted = false; };
    }, []);

    // try to obtain user location (once)
    useEffect(() => {
        if (!navigator?.geolocation) return;
        let mounted = true;
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                if (!mounted) return;
                setUserPos({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
            },
            (err) => {
                // silently ignore permission denial
                console.warn('Geolocation unavailable or denied', err.message);
            },
            { enableHighAccuracy: false, maximumAge: 1000 * 60 * 5 }
        );
        return () => { mounted = false; };
    }, []);

    // compute distances whenever userPos or events change
    useEffect(() => {
        if (!userPos || events.length === 0) {
            setDistances({});
            return;
        }
        const d: Record<string, number | null> = {};
        for (const ev of events) {
            const id = String(ev.id ?? ev.title);
            if (ev.latitude == null || ev.longitude == null) {
                d[id] = null;
                continue;
            }
            d[id] = haversineDistance(userPos.latitude, userPos.longitude, Number(ev.latitude), Number(ev.longitude));
        }
        setDistances(d);
    }, [userPos, events]);

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch {
            return dateStr;
        }
    };

    return (
        <div className="event-list">
            <div style={{ marginBottom: 12 }}>
                <input
                    aria-label="Search events"
                    className="search-input"
                    placeholder="Search by title or location"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.02)', color: 'var(--text-primary)' }}
                />
            </div>
            <div className="list-header">
                <h3>All Events</h3>
                <span className="count">{events.length}</span>
            </div>

            {error && (
                <div style={{ padding: 12, marginBottom: 12, borderRadius: 8, background: 'rgba(255,100,100,0.06)', color: '#ffb4b4' }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>Error</div>
                    <div style={{ fontSize: 13 }}>{error}</div>
                    <div style={{ marginTop: 8 }}>
                        <button className="btn" onClick={() => { setQuery(''); setLoading(true); getEvents().then(setEvents).catch(e => { console.error(e); setError(e?.body?.error || e?.message || 'Failed'); }).finally(() => setLoading(false)); }}>Retry</button>
                    </div>
                </div>
            )}

            <ul className="cards">
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔎</div>
                        <div>Searching events...</div>
                    </div>
                ) : events.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                        <div>No events yet. Create your first event above!</div>
                    </div>
                ) : (
                    events.map((event) => {
                        const id = String(event.id ?? event.title);
                        const dist = distances[id];
                        return (
                            <li key={event.id} className="card" onClick={() => onSelect(event.id!)}>
                                <div className="card-left">
                                    <div className="card-title">{event.title}</div>
                                    <div className="card-sub">
                                        <span>📍 {event.location}</span>
                                        <span>•</span>
                                        <span>🗓 {formatDate(event.date)}</span>
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div className="card-right">{event.currentParticipants}/{event.maxParticipants}</div>
                                    {dist == null ? (
                                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>Distance: —</div>
                                    ) : (
                                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>Distance: {formatDistance(dist)}</div>
                                    )}
                                </div>
                            </li>
                        );
                    })
                )}
            </ul>
        </div>
    );
};

// Haversine formula: returns distance in kilometers between two lat/lon points
function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371; // Earth radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

function formatDistance(km: number) {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${(km).toFixed(1)} km`;
}

export default EventList;
