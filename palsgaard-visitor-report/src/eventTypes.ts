export type EventStatus = "draft" | "published" | "completed";
export type SessionType = "keynote" | "talk" | "workshop" | "panel" | "break" | "networking";
export type AttendeeStatus = "registered" | "checked-in" | "cancelled";

export interface AppEvent {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  location?: string;
  address?: string;
  status: EventStatus;
  maxAttendees?: number;
  coverColor: string;
  createdAt: number;
}

export interface Speaker {
  id: string;
  eventId: string;
  name: string;
  title?: string;
  organization?: string;
  bio?: string;
  email?: string;
  phone?: string;
  website?: string;
  sessionIds: string[];
  createdAt: number;
}

export interface Session {
  id: string;
  eventId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  date: string;
  room?: string;
  type: SessionType;
  speakerIds: string[];
  capacity?: number;
  createdAt: number;
}

export interface Attendee {
  id: string;
  eventId: string;
  name: string;
  email?: string;
  company?: string;
  title?: string;
  phone?: string;
  country?: string;
  status: AttendeeStatus;
  registeredAt: number;
  checkedInAt?: number;
  interests?: string[];
  notes?: string;
}

export interface Poll {
  id: string;
  eventId: string;
  question: string;
  options: string[];
  votes: Record<string, number>;
  active: boolean;
  createdAt: number;
}
