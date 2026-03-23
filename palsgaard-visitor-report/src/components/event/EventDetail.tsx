import React, { useState, useEffect } from "react";
import type { AppEvent, Session, Speaker, Attendee, Poll } from "../../eventTypes";
import { listSessions, listSpeakers, listAttendees, listPolls, saveEvent } from "../../eventStorage";
import AgendaView from "./AgendaView";
import SpeakerManager from "./SpeakerManager";
import AttendeeManager from "./AttendeeManager";
import CheckInScanner from "./CheckInScanner";
import NetworkingView from "./NetworkingView";
import AnalyticsView from "./AnalyticsView";
import PollsView from "./PollsView";
import EventForm from "./EventForm";

type Tab = "overview" | "agenda" | "speakers" | "attendees" | "checkin" | "networking" | "polls" | "analytics";

interface Props {
  event: AppEvent;
  onBack: () => void;
  onEventUpdate: (e: AppEvent) => void;
}

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "🏠" },
  { id: "agenda", label: "Agenda", icon: "📋" },
  { id: "speakers", label: "Speakers", icon: "🎙" },
  { id: "attendees", label: "Attendees", icon: "👥" },
  { id: "checkin", label: "Check-In", icon: "✅" },
  { id: "networking", label: "Networking", icon: "🤝" },
  { id: "polls", label: "Polls", icon: "📊" },
  { id: "analytics", label: "Analytics", icon: "📈" },
];

export default function EventDetail({ event, onBack, onEventUpdate }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [editing, setEditing] = useState(false);

  function refresh() {
    setSessions(listSessions(event.id));
    setSpeakers(listSpeakers(event.id));
    setAttendees(listAttendees(event.id));
    setPolls(listPolls(event.id));
  }

  useEffect(() => { refresh(); }, [event.id]);

  const statusBg: Record<string, string> = {
    draft: "bg-yellow-100 text-yellow-800",
    published: "bg-green-100 text-green-800",
    completed: "bg-gray-100 text-gray-600"
  };

  if (editing) {
    return (
      <div>
        <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 text-sm text-palsgaard-pine mb-4 hover:text-palsgaard-accent">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <EventForm
          initial={event}
          onSave={e => { saveEvent(e); onEventUpdate(e); setEditing(false); }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-4">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-palsgaard-pine mb-3 hover:text-palsgaard-accent transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          All Events
        </button>
        <div className="bg-white border border-palsgaard-clay rounded-xl overflow-hidden shadow-sheet">
          <div className="h-2" style={{ backgroundColor: event.coverColor }} />
          <div className="p-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h2 className="text-xl font-serif text-palsgaard-ink">{event.name}</h2>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBg[event.status]}`}>
                    {event.status}
                  </span>
                </div>
                {event.description && <p className="text-sm text-palsgaard-pine opacity-70">{event.description}</p>}
                <div className="flex gap-4 mt-2 flex-wrap">
                  {event.location && (
                    <span className="text-xs text-palsgaard-pine opacity-70 flex items-center gap-1">
                      📍 {event.location}
                    </span>
                  )}
                  {event.startDate && (
                    <span className="text-xs text-palsgaard-pine opacity-70 flex items-center gap-1">
                      📅 {new Date(event.startDate + "T12:00:00").toLocaleDateString()}
                      {event.endDate && event.endDate !== event.startDate
                        ? ` – ${new Date(event.endDate + "T12:00:00").toLocaleDateString()}`
                        : ""}
                    </span>
                  )}
                  <span className="text-xs text-palsgaard-pine opacity-70">👥 {attendees.length} attendees</span>
                  <span className="text-xs text-palsgaard-pine opacity-70">📋 {sessions.length} sessions</span>
                </div>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1.5 border border-palsgaard-clay rounded-lg text-xs hover:bg-palsgaard-sand transition-colors"
              >
                Edit Event
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 overflow-x-auto pb-1 mb-4 scrollbar-none">
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors shrink-0 ${
              tab === t.id
                ? "bg-palsgaard-pine text-white"
                : "text-palsgaard-pine hover:bg-palsgaard-sand border border-transparent hover:border-palsgaard-clay"
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="bg-white border border-palsgaard-clay rounded-xl p-4 md:p-6">
        {tab === "overview" && (
          <div>
            <h3 className="text-lg font-serif text-palsgaard-ink mb-4">Overview</h3>
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              {[
                { label: "Attendees", value: attendees.length, icon: "👥", color: "bg-blue-50" },
                { label: "Checked In", value: attendees.filter(a => a.status === "checked-in").length, icon: "✅", color: "bg-green-50" },
                { label: "Sessions", value: sessions.length, icon: "📋", color: "bg-purple-50" },
                { label: "Speakers", value: speakers.length, icon: "🎙", color: "bg-amber-50" },
              ].map(stat => (
                <div key={stat.label} className={`${stat.color} rounded-lg p-4 flex items-center gap-3`}>
                  <span className="text-2xl">{stat.icon}</span>
                  <div>
                    <div className="text-2xl font-bold text-palsgaard-ink">{stat.value}</div>
                    <div className="text-xs text-palsgaard-pine opacity-70">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
            {event.address && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-palsgaard-ink mb-1">Address</h4>
                <p className="text-sm text-palsgaard-pine opacity-80">{event.address}</p>
              </div>
            )}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-palsgaard-ink">Quick Actions</h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Manage Agenda", tab: "agenda" as Tab },
                  { label: "Add Speakers", tab: "speakers" as Tab },
                  { label: "Register Attendees", tab: "attendees" as Tab },
                  { label: "Start Check-In", tab: "checkin" as Tab },
                ].map(action => (
                  <button
                    key={action.tab}
                    onClick={() => setTab(action.tab)}
                    className="px-3 py-1.5 border border-palsgaard-clay rounded-lg text-xs hover:bg-palsgaard-sand hover:border-palsgaard-pine transition-colors"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "agenda" && <AgendaView eventId={event.id} sessions={sessions} speakers={speakers} onRefresh={refresh} />}
        {tab === "speakers" && <SpeakerManager eventId={event.id} speakers={speakers} sessions={sessions} onRefresh={refresh} />}
        {tab === "attendees" && <AttendeeManager eventId={event.id} attendees={attendees} onRefresh={refresh} />}
        {tab === "checkin" && <CheckInScanner eventId={event.id} attendees={attendees} onRefresh={refresh} />}
        {tab === "networking" && <NetworkingView attendees={attendees} />}
        {tab === "polls" && <PollsView eventId={event.id} polls={polls} onRefresh={refresh} />}
        {tab === "analytics" && <AnalyticsView event={event} attendees={attendees} sessions={sessions} />}
      </div>
    </div>
  );
}
