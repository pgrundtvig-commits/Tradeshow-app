import React, { useState } from "react";
import type { Session, Speaker } from "../../eventTypes";
import { saveSession, deleteSession } from "../../eventStorage";

function newId() { return Math.random().toString(36).slice(2, 10); }

const SESSION_TYPES: Session["type"][] = ["keynote", "talk", "workshop", "panel", "break", "networking"];
const TYPE_COLORS: Record<Session["type"], string> = {
  keynote: "bg-purple-100 text-purple-800",
  talk: "bg-blue-100 text-blue-800",
  workshop: "bg-amber-100 text-amber-800",
  panel: "bg-green-100 text-green-800",
  break: "bg-gray-100 text-gray-600",
  networking: "bg-pink-100 text-pink-800",
};

interface Props {
  eventId: string;
  sessions: Session[];
  speakers: Speaker[];
  onRefresh: () => void;
}

function SessionForm({ eventId, initial, speakers, onSave, onCancel }: {
  eventId: string;
  initial?: Session;
  speakers: Speaker[];
  onSave: (s: Session) => void;
  onCancel: () => void;
}) {
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState<Session>(initial ?? {
    id: newId(),
    eventId,
    title: "",
    description: "",
    startTime: "09:00",
    endTime: "10:00",
    date: today,
    room: "",
    type: "talk",
    speakerIds: [],
    createdAt: Date.now()
  });

  function set(patch: Partial<Session>) { setForm(f => ({ ...f, ...patch })); }
  function toggleSpeaker(id: string) {
    setForm(f => ({
      ...f,
      speakerIds: f.speakerIds.includes(id) ? f.speakerIds.filter(x => x !== id) : [...f.speakerIds, id]
    }));
  }

  return (
    <div className="bg-palsgaard-sand p-4 rounded-lg border border-palsgaard-clay space-y-3">
      <h4 className="font-medium text-sm">{initial ? "Edit Session" : "New Session"}</h4>
      <div>
        <input
          required
          className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Session title *"
          value={form.title}
          onChange={e => set({ title: e.target.value })}
        />
      </div>
      <textarea
        rows={2}
        className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm resize-none"
        placeholder="Description"
        value={form.description ?? ""}
        onChange={e => set({ description: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div>
          <label className="text-xs text-palsgaard-pine opacity-70 block mb-0.5">Date</label>
          <input type="date" className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-xs"
            value={form.date} onChange={e => set({ date: e.target.value })} />
        </div>
        <div>
          <label className="text-xs text-palsgaard-pine opacity-70 block mb-0.5">Start</label>
          <input type="time" className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-xs"
            value={form.startTime} onChange={e => set({ startTime: e.target.value })} />
        </div>
        <div>
          <label className="text-xs text-palsgaard-pine opacity-70 block mb-0.5">End</label>
          <input type="time" className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-xs"
            value={form.endTime} onChange={e => set({ endTime: e.target.value })} />
        </div>
        <div>
          <label className="text-xs text-palsgaard-pine opacity-70 block mb-0.5">Room</label>
          <input className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-xs"
            placeholder="Room A"
            value={form.room ?? ""} onChange={e => set({ room: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="text-xs text-palsgaard-pine opacity-70 block mb-0.5">Type</label>
        <select className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-sm"
          value={form.type} onChange={e => set({ type: e.target.value as Session["type"] })}>
          {SESSION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
      </div>
      {speakers.length > 0 && (
        <div>
          <label className="text-xs text-palsgaard-pine opacity-70 block mb-1">Speakers</label>
          <div className="flex flex-wrap gap-2">
            {speakers.map(sp => (
              <button
                key={sp.id}
                type="button"
                onClick={() => toggleSpeaker(sp.id)}
                className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                  form.speakerIds.includes(sp.id)
                    ? "bg-palsgaard-pine text-white border-palsgaard-pine"
                    : "bg-white border-palsgaard-clay hover:border-palsgaard-pine"
                }`}
              >
                {sp.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={() => { if (form.title.trim()) onSave(form); }}
          className="px-3 py-1.5 bg-palsgaard-pine text-white rounded text-xs font-medium hover:bg-palsgaard-accent"
        >
          {initial ? "Update" : "Add Session"}
        </button>
        <button onClick={onCancel} className="px-3 py-1.5 border border-palsgaard-clay rounded text-xs hover:bg-white">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function AgendaView({ eventId, sessions, speakers, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editSession, setEditSession] = useState<Session | null>(null);

  // Group sessions by date
  const byDate = sessions.reduce((acc, s) => {
    if (!acc[s.date]) acc[s.date] = [];
    acc[s.date].push(s);
    return acc;
  }, {} as Record<string, Session[]>);

  function handleSave(s: Session) {
    saveSession(s);
    setShowForm(false);
    setEditSession(null);
    onRefresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-serif text-palsgaard-ink">Agenda</h3>
        <button
          onClick={() => { setShowForm(true); setEditSession(null); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-palsgaard-pine text-white rounded-lg text-xs font-medium hover:bg-palsgaard-accent"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Session
        </button>
      </div>

      {showForm && !editSession && (
        <div className="mb-4">
          <SessionForm eventId={eventId} speakers={speakers} onSave={handleSave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {sessions.length === 0 && !showForm ? (
        <div className="text-center py-10 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <p className="text-sm text-palsgaard-pine opacity-70 mb-3">No sessions yet</p>
          <button onClick={() => setShowForm(true)} className="text-sm text-palsgaard-pine underline">Add your first session</button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(byDate).sort().map(date => (
            <div key={date}>
              <h4 className="text-xs font-semibold text-palsgaard-pine uppercase tracking-wide mb-2">
                {new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
              </h4>
              <div className="space-y-2">
                {byDate[date].map(s => {
                  const sessionSpeakers = speakers.filter(sp => s.speakerIds.includes(sp.id));
                  return (
                    <div key={s.id} className="bg-white border border-palsgaard-clay rounded-lg p-3 group">
                      {editSession?.id === s.id ? (
                        <SessionForm
                          eventId={eventId}
                          initial={s}
                          speakers={speakers}
                          onSave={handleSave}
                          onCancel={() => setEditSession(null)}
                        />
                      ) : (
                        <div className="flex items-start gap-3">
                          <div className="text-xs text-palsgaard-pine opacity-60 w-20 shrink-0 pt-0.5">
                            {s.startTime} – {s.endTime}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[s.type]}`}>
                                {s.type}
                              </span>
                              {s.room && <span className="text-xs text-palsgaard-pine opacity-60">📍 {s.room}</span>}
                            </div>
                            <div className="font-medium text-sm text-palsgaard-ink">{s.title}</div>
                            {s.description && <p className="text-xs text-palsgaard-pine opacity-70 mt-1">{s.description}</p>}
                            {sessionSpeakers.length > 0 && (
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {sessionSpeakers.map(sp => (
                                  <span key={sp.id} className="text-xs text-palsgaard-pine opacity-80">👤 {sp.name}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <button
                              onClick={() => setEditSession(s)}
                              className="text-xs px-2 py-1 border border-palsgaard-clay rounded hover:bg-palsgaard-sand"
                            >Edit</button>
                            <button
                              onClick={() => { deleteSession(eventId, s.id); onRefresh(); }}
                              className="text-xs px-2 py-1 border border-red-200 text-red-500 rounded hover:bg-red-50"
                            >Del</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
