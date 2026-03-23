import React from "react";
import type { AppEvent } from "../../eventTypes";
import { listAttendees, listSessions } from "../../eventStorage";

const EVENT_COLORS = ["#3f6f7d","#6b8f71","#8b5e3c","#7b5ea7","#c06b3a","#2d6a8f","#4a7c59","#7d3f6f"];

interface Props {
  events: AppEvent[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export default function EventList({ events, onSelect, onCreate, onDelete }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-serif text-palsgaard-ink">Events</h2>
          <p className="text-sm text-palsgaard-pine opacity-70 mt-1">Manage your events, attendees, and agendas</p>
        </div>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 px-4 py-2 bg-palsgaard-pine text-white rounded-lg hover:bg-palsgaard-accent transition-colors text-sm font-medium"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Event
        </button>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-palsgaard-clay rounded-xl">
          <div className="text-5xl mb-4">📅</div>
          <h3 className="text-lg font-medium text-palsgaard-ink mb-2">No events yet</h3>
          <p className="text-sm text-palsgaard-pine opacity-70 mb-6">Create your first event to get started</p>
          <button
            onClick={onCreate}
            className="px-6 py-2 bg-palsgaard-pine text-white rounded-lg hover:bg-palsgaard-accent transition-colors text-sm"
          >
            Create Event
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map(ev => {
            const attendees = listAttendees(ev.id);
            const sessions = listSessions(ev.id);
            const checkedIn = attendees.filter(a => a.status === "checked-in").length;
            const start = ev.startDate ? new Date(ev.startDate) : null;
            const end = ev.endDate ? new Date(ev.endDate) : null;
            const statusBg: Record<string, string> = {
              draft: "bg-yellow-100 text-yellow-800",
              published: "bg-green-100 text-green-800",
              completed: "bg-gray-100 text-gray-600"
            };
            return (
              <div
                key={ev.id}
                className="bg-white rounded-xl border border-palsgaard-clay shadow-sheet overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                onClick={() => onSelect(ev.id)}
              >
                <div className="h-2" style={{ backgroundColor: ev.coverColor }} />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="font-semibold text-palsgaard-ink group-hover:text-palsgaard-pine transition-colors line-clamp-2">{ev.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${statusBg[ev.status]}`}>
                      {ev.status}
                    </span>
                  </div>
                  {ev.description && (
                    <p className="text-xs text-palsgaard-pine opacity-70 mb-3 line-clamp-2">{ev.description}</p>
                  )}
                  <div className="space-y-1 mb-3">
                    {ev.location && (
                      <div className="flex items-center gap-1.5 text-xs text-palsgaard-pine opacity-80">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {ev.location}
                      </div>
                    )}
                    {start && (
                      <div className="flex items-center gap-1.5 text-xs text-palsgaard-pine opacity-80">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {start.toLocaleDateString()} {end && end.toDateString() !== start.toDateString() ? `– ${end.toLocaleDateString()}` : ""}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-palsgaard-clay">
                    <div className="flex gap-3 text-xs text-palsgaard-pine opacity-70">
                      <span>{attendees.length} attendees</span>
                      <span>{checkedIn} checked in</span>
                      <span>{sessions.length} sessions</span>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); if (confirm("Delete this event?")) onDelete(ev.id); }}
                      className="text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export { EVENT_COLORS };
