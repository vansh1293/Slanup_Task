export interface Event {
    id?: number;
    title: string;
    description: string;
    location: string;
    date: string;
    maxParticipants: number;
    currentParticipants: number;
    latitude?: number | null;
    longitude?: number | null;
}
