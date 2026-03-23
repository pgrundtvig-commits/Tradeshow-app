import React, { useState } from "react";
import type { Speaker, Session } from "../../eventTypes";
import { saveSpeaker, deleteSpeaker } from "../../eventStorage";

function newId() { return Math.random().toString(36).slice(2, 10); }

interface Props {
  eventId: string;
  speakers: Speaker[];
  sessions: Session[];
  onRefresh: () => void;
}

function SpeakerForm({ eventId, initial, onSave, onCancel }: {
  eventId: string;
  initial?: Speaker;
  onSave: (s: Speaker) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Speaker>(initial ?? {
    id: newId(),
    eventId,
    name: "",
    title: "",
    organization: "",
    bio: "",
    email: "",
    phone: "",
    website: "",
    sessionIds: [],
    createdAt: Date.now()
  });
  function set(patch: Partial<Speaker>) { setForm(f => ({ ...f, ...patch })); }

  return (
    <div className="bg-palsgaard-sand p-4 rounded-lg border border-palsgaard-clay space-y-3">
      <h4 className="font-medium text-sm">{initial ? "Edit Speaker" : "New Speaker"}</h4>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <input required className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
            placeholder="Full name *" value={form.name} onChange={e => set({ name: e.target.value })} />
        </div>
        <div>
          <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
            placeholder="Title / Role" value={form.title ?? ""} onChange={e => set({ title: e.target.value })} />
        </div>
      </div>
      <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
        placeholder="Organization" value={form.organization ?? ""} onChange={e => set({ organization: e.target.value })} />
      <textarea rows={3} className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm resize-none"
        placeholder="Short bio" value={form.bio ?? ""} onChange={e => set({ bio: e.target.value })} />
      <div className="grid grid-cols-2 gap-2">
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Email" type="email" value={form.email ?? ""} onChange={e => set({ email: e.target.value })} />
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Phone" value={form.phone ?? ""} onChange={e => set({ phone: e.target.value })} />
      </div>
      <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
        placeholder="Website" value={form.website ?? ""} onChange={e => set({ website: e.target.value })} />
      <div className="flex gap-2">
        <button
          onClick={() => { if (form.name.trim()) onSave(form); }}
          className="px-3 py-1.5 bg-palsgaard-pine text-white rounded text-xs font-medium hover:bg-palsgaard-accent"
        >
          {initial ? "Update" : "Add Speaker"}
        </button>
        <button onClick={onCancel} className="px-3 py-1.5 border border-palsgaard-clay rounded text-xs hover:bg-white">
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function SpeakerManager({ eventId, speakers, sessions, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editSpeaker, setEditSpeaker] = useState<Speaker | null>(null);

  function handleSave(s: Speaker) {
    saveSpeaker(s);
    setShowForm(false);
    setEditSpeaker(null);
    onRefresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-serif text-palsgaard-ink">Speakers</h3>
        <button
          onClick={() => { setShowForm(true); setEditSpeaker(null); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-palsgaard-pine text-white rounded-lg text-xs font-medium hover:bg-palsgaard-accent"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Speaker
        </button>
      </div>

      {showForm && !editSpeaker && (
        <div className="mb-4">
          <SpeakerForm eventId={eventId} onSave={handleSave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      {speakers.length === 0 && !showForm ? (
        <div className="text-center py-10 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <p className="text-sm text-palsgaard-pine opacity-70 mb-3">No speakers yet</p>
          <button onClick={() => setShowForm(true)} className="text-sm text-palsgaard-pine underline">Add your first speaker</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {speakers.map(sp => {
            const spSessions = sessions.filter(s => s.speakerIds.includes(sp.id));
            return (
              <div key={sp.id} className="bg-white border border-palsgaard-clay rounded-lg p-4 group">
                {editSpeaker?.id === sp.id ? (
                  <SpeakerForm eventId={eventId} initial={sp} onSave={handleSave} onCancel={() => setEditSpeaker(null)} />
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <div className="w-10 h-10 rounded-full bg-palsgaard-pine text-white flex items-center justify-center text-sm font-semibold mb-2">
                          {sp.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div className="font-semibold text-palsgaard-ink text-sm">{sp.name}</div>
                        {sp.title && <div className="text-xs text-palsgaard-pine opacity-80">{sp.title}</div>}
                        {sp.organization && <div className="text-xs text-palsgaard-pine opacity-60">{sp.organization}</div>}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setEditSpeaker(sp)} className="text-xs px-2 py-1 border border-palsgaard-clay rounded hover:bg-palsgaard-sand">Edit</button>
                        <button
                          onClick={() => { deleteSpeaker(eventId, sp.id); onRefresh(); }}
                          className="text-xs px-2 py-1 border border-red-200 text-red-500 rounded hover:bg-red-50"
                        >Del</button>
                      </div>
                    </div>
                    {sp.bio && <p className="text-xs text-palsgaard-pine opacity-70 mb-2 line-clamp-2">{sp.bio}</p>}
                    <div className="space-y-0.5">
                      {sp.email && <div className="text-xs text-palsgaard-pine opacity-70">✉ {sp.email}</div>}
                      {sp.phone && <div className="text-xs text-palsgaard-pine opacity-70">📞 {sp.phone}</div>}
                      {sp.website && <div className="text-xs text-palsgaard-pine opacity-70">🔗 {sp.website}</div>}
                    </div>
                    {spSessions.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-palsgaard-clay">
                        <div className="text-xs text-palsgaard-pine opacity-60 mb-1">Sessions:</div>
                        {spSessions.map(s => (
                          <div key={s.id} className="text-xs text-palsgaard-pine">{s.title}</div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
