import type { AppEvent, Speaker, Session, Attendee, Poll } from "./eventTypes";

function load<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

function save<T>(key: string, items: T[]) {
  localStorage.setItem(key, JSON.stringify(items));
}

// Events
const EVENTS_KEY = "em-events";
export function listEvents(): AppEvent[] { return load<AppEvent>(EVENTS_KEY); }
export function saveEvent(e: AppEvent) {
  const list = listEvents().filter(x => x.id !== e.id);
  list.unshift(e);
  save(EVENTS_KEY, list);
}
export function deleteEvent(id: string) {
  save(EVENTS_KEY, listEvents().filter(x => x.id !== id));
  // cascade delete
  saveSpeakers(id, []);
  saveSessions(id, []);
  saveAttendees(id, []);
}
export function getEvent(id: string): AppEvent | undefined {
  return listEvents().find(x => x.id === id);
}

// Speakers
function speakersKey(eventId: string) { return `em-speakers-${eventId}`; }
export function listSpeakers(eventId: string): Speaker[] { return load<Speaker>(speakersKey(eventId)); }
export function saveSpeaker(s: Speaker) {
  const list = listSpeakers(s.eventId).filter(x => x.id !== s.id);
  list.push(s);
  save(speakersKey(s.eventId), list);
}
export function saveSpeakers(eventId: string, speakers: Speaker[]) {
  save(speakersKey(eventId), speakers);
}
export function deleteSpeaker(eventId: string, id: string) {
  save(speakersKey(eventId), listSpeakers(eventId).filter(x => x.id !== id));
}

// Sessions
function sessionsKey(eventId: string) { return `em-sessions-${eventId}`; }
export function listSessions(eventId: string): Session[] { return load<Session>(sessionsKey(eventId)); }
export function saveSession(s: Session) {
  const list = listSessions(s.eventId).filter(x => x.id !== s.id);
  list.push(s);
  list.sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  save(sessionsKey(s.eventId), list);
}
export function saveSessions(eventId: string, sessions: Session[]) {
  save(sessionsKey(eventId), sessions);
}
export function deleteSession(eventId: string, id: string) {
  save(sessionsKey(eventId), listSessions(eventId).filter(x => x.id !== id));
}

// Attendees
function attendeesKey(eventId: string) { return `em-attendees-${eventId}`; }
export function listAttendees(eventId: string): Attendee[] { return load<Attendee>(attendeesKey(eventId)); }
export function saveAttendee(a: Attendee) {
  const list = listAttendees(a.eventId).filter(x => x.id !== a.id);
  list.push(a);
  save(attendeesKey(a.eventId), list);
}
export function saveAttendees(eventId: string, attendees: Attendee[]) {
  save(attendeesKey(eventId), attendees);
}
export function deleteAttendee(eventId: string, id: string) {
  save(attendeesKey(eventId), listAttendees(eventId).filter(x => x.id !== id));
}
export function checkInAttendee(eventId: string, attendeeId: string): boolean {
  const attendees = listAttendees(eventId);
  const idx = attendees.findIndex(a => a.id === attendeeId);
  if (idx === -1) return false;
  attendees[idx] = { ...attendees[idx], status: "checked-in", checkedInAt: Date.now() };
  save(attendeesKey(eventId), attendees);
  return true;
}

// Polls
function pollsKey(eventId: string) { return `em-polls-${eventId}`; }
export function listPolls(eventId: string): Poll[] { return load<Poll>(pollsKey(eventId)); }
export function savePoll(p: Poll) {
  const list = listPolls(p.eventId).filter(x => x.id !== p.id);
  list.push(p);
  save(pollsKey(p.eventId), list);
}
export function deletePoll(eventId: string, id: string) {
  save(pollsKey(eventId), listPolls(eventId).filter(x => x.id !== id));
}
export function votePoll(eventId: string, pollId: string, option: string) {
  const polls = listPolls(eventId);
  const poll = polls.find(p => p.id === pollId);
  if (!poll) return;
  poll.votes[option] = (poll.votes[option] || 0) + 1;
  savePoll(poll);
}
