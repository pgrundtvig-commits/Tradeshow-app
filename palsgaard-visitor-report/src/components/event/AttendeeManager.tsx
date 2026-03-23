import React, { useState } from "react";
import type { Attendee } from "../../eventTypes";
import { saveAttendee, deleteAttendee } from "../../eventStorage";

function newId() { return Math.random().toString(36).slice(2, 10); }

const COUNTRIES = ["United States","United Kingdom","Germany","France","Denmark","Sweden","Norway","Finland","Netherlands","Belgium","Spain","Italy","Switzerland","Austria","Canada","Australia","Japan","China","India","Brazil","Other"];

interface Props {
  eventId: string;
  attendees: Attendee[];
  onRefresh: () => void;
}

function AttendeeForm({ eventId, initial, onSave, onCancel }: {
  eventId: string;
  initial?: Attendee;
  onSave: (a: Attendee) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Attendee>(initial ?? {
    id: newId(),
    eventId,
    name: "",
    email: "",
    company: "",
    title: "",
    phone: "",
    country: "",
    status: "registered",
    registeredAt: Date.now(),
    interests: [],
    notes: ""
  });
  function set(patch: Partial<Attendee>) { setForm(f => ({ ...f, ...patch })); }

  return (
    <div className="bg-palsgaard-sand p-4 rounded-lg border border-palsgaard-clay space-y-3">
      <h4 className="font-medium text-sm">{initial ? "Edit Attendee" : "Register Attendee"}</h4>
      <div className="grid grid-cols-2 gap-2">
        <input required className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Full name *" value={form.name} onChange={e => set({ name: e.target.value })} />
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Email" type="email" value={form.email ?? ""} onChange={e => set({ email: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Company" value={form.company ?? ""} onChange={e => set({ company: e.target.value })} />
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Job Title" value={form.title ?? ""} onChange={e => set({ title: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
          placeholder="Phone" value={form.phone ?? ""} onChange={e => set({ phone: e.target.value })} />
        <select className="w-full border border-palsgaard-clay rounded px-2 py-1.5 text-sm"
          value={form.country ?? ""} onChange={e => set({ country: e.target.value })}>
          <option value="">Country</option>
          {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <input className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
        placeholder="Interests (comma separated)"
        value={form.interests?.join(", ") ?? ""}
        onChange={e => set({ interests: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} />
      <textarea rows={2} className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm resize-none"
        placeholder="Notes" value={form.notes ?? ""} onChange={e => set({ notes: e.target.value })} />
      <div className="flex gap-2">
        <button
          onClick={() => { if (form.name.trim()) onSave(form); }}
          className="px-3 py-1.5 bg-palsgaard-pine text-white rounded text-xs font-medium hover:bg-palsgaard-accent"
        >{initial ? "Update" : "Register"}</button>
        <button onClick={onCancel} className="px-3 py-1.5 border border-palsgaard-clay rounded text-xs hover:bg-white">Cancel</button>
      </div>
    </div>
  );
}

export default function AttendeeManager({ eventId, attendees, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editAttendee, setEditAttendee] = useState<Attendee | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "registered" | "checked-in">("all");

  function handleSave(a: Attendee) {
    saveAttendee(a);
    setShowForm(false);
    setEditAttendee(null);
    onRefresh();
  }

  const filtered = attendees.filter(a => {
    if (filter !== "all" && a.status !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return a.name.toLowerCase().includes(q) ||
      (a.email ?? "").toLowerCase().includes(q) ||
      (a.company ?? "").toLowerCase().includes(q);
  });

  const statusBg: Record<string, string> = {
    registered: "bg-blue-100 text-blue-800",
    "checked-in": "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-600"
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="text-lg font-serif text-palsgaard-ink">Attendees ({attendees.length})</h3>
        <button
          onClick={() => { setShowForm(true); setEditAttendee(null); }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-palsgaard-pine text-white rounded-lg text-xs font-medium hover:bg-palsgaard-accent"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Register Attendee
        </button>
      </div>

      {showForm && !editAttendee && (
        <div className="mb-4">
          <AttendeeForm eventId={eventId} onSave={handleSave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      <div className="flex gap-2 mb-3 flex-wrap">
        <input
          className="border border-palsgaard-clay rounded-lg px-3 py-1.5 text-sm flex-1 min-w-40 focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
          placeholder="Search attendees..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {(["all", "registered", "checked-in"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? "bg-palsgaard-pine text-white" : "border border-palsgaard-clay hover:bg-palsgaard-sand"}`}
          >
            {f === "all" ? "All" : f === "registered" ? "Registered" : "Checked In"}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <p className="text-sm text-palsgaard-pine opacity-70">
            {attendees.length === 0 ? "No attendees registered yet" : "No attendees match your search"}
          </p>
        </div>
      ) : (
        <div className="bg-white border border-palsgaard-clay rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-palsgaard-sand border-b border-palsgaard-clay">
              <tr>
                <th className="text-left px-3 py-2 text-xs font-medium text-palsgaard-pine opacity-70">Name</th>
                <th className="text-left px-3 py-2 text-xs font-medium text-palsgaard-pine opacity-70 hidden sm:table-cell">Company</th>
                <th className="text-left px-3 py-2 text-xs font-medium text-palsgaard-pine opacity-70 hidden md:table-cell">Email</th>
                <th className="text-left px-3 py-2 text-xs font-medium text-palsgaard-pine opacity-70">Status</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, i) => (
                <tr key={a.id} className={`border-b border-palsgaard-clay last:border-0 group hover:bg-palsgaard-sand/40 ${i % 2 === 0 ? "" : ""}`}>
                  {editAttendee?.id === a.id ? (
                    <td colSpan={5} className="p-2">
                      <AttendeeForm eventId={eventId} initial={a} onSave={handleSave} onCancel={() => setEditAttendee(null)} />
                    </td>
                  ) : (
                    <>
                      <td className="px-3 py-2">
                        <div className="font-medium text-palsgaard-ink">{a.name}</div>
                        {a.title && <div className="text-xs text-palsgaard-pine opacity-60">{a.title}</div>}
                      </td>
                      <td className="px-3 py-2 hidden sm:table-cell text-palsgaard-pine opacity-80">{a.company || "—"}</td>
                      <td className="px-3 py-2 hidden md:table-cell text-palsgaard-pine opacity-70 text-xs">{a.email || "—"}</td>
                      <td className="px-3 py-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBg[a.status]}`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setEditAttendee(a)} className="text-xs px-2 py-0.5 border border-palsgaard-clay rounded hover:bg-white">Edit</button>
                          <button
                            onClick={() => { deleteAttendee(eventId, a.id); onRefresh(); }}
                            className="text-xs px-2 py-0.5 border border-red-200 text-red-500 rounded hover:bg-red-50"
                          >Del</button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
