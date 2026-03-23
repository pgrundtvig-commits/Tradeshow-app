import React, { useState } from "react";
import type { AppEvent } from "../../eventTypes";
import { EVENT_COLORS } from "./EventList";

function newId() { return Math.random().toString(36).slice(2, 10); }

interface Props {
  initial?: AppEvent;
  onSave: (e: AppEvent) => void;
  onCancel: () => void;
}

export default function EventForm({ initial, onSave, onCancel }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState<AppEvent>(initial ?? {
    id: newId(),
    name: "",
    description: "",
    startDate: today,
    endDate: today,
    location: "",
    address: "",
    status: "draft",
    maxAttendees: undefined,
    coverColor: EVENT_COLORS[0],
    createdAt: Date.now()
  });

  function set(patch: Partial<AppEvent>) { setForm(f => ({ ...f, ...patch })); }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave(form);
  }

  return (
    <div className="bg-white rounded-xl border border-palsgaard-clay shadow-sheet p-6 max-w-2xl mx-auto">
      <h2 className="text-xl font-serif text-palsgaard-ink mb-6">
        {initial ? "Edit Event" : "Create New Event"}
      </h2>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-palsgaard-ink mb-1">Event Name *</label>
          <input
            required
            className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
            value={form.name}
            onChange={e => set({ name: e.target.value })}
            placeholder="Annual Tech Conference 2026"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-palsgaard-ink mb-1">Description</label>
          <textarea
            rows={3}
            className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine resize-none"
            value={form.description ?? ""}
            onChange={e => set({ description: e.target.value })}
            placeholder="Event description..."
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-palsgaard-ink mb-1">Start Date *</label>
            <input
              required
              type="date"
              className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
              value={form.startDate}
              onChange={e => set({ startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-palsgaard-ink mb-1">End Date *</label>
            <input
              required
              type="date"
              className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
              value={form.endDate}
              onChange={e => set({ endDate: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-palsgaard-ink mb-1">Venue / Location</label>
          <input
            className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
            value={form.location ?? ""}
            onChange={e => set({ location: e.target.value })}
            placeholder="Convention Center, New York"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-palsgaard-ink mb-1">Full Address</label>
          <input
            className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
            value={form.address ?? ""}
            onChange={e => set({ address: e.target.value })}
            placeholder="123 Main St, New York, NY 10001"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-palsgaard-ink mb-1">Status</label>
            <select
              className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
              value={form.status}
              onChange={e => set({ status: e.target.value as AppEvent["status"] })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-palsgaard-ink mb-1">Max Attendees</label>
            <input
              type="number"
              min="1"
              className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
              value={form.maxAttendees ?? ""}
              onChange={e => set({ maxAttendees: e.target.value ? parseInt(e.target.value) : undefined })}
              placeholder="Unlimited"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-palsgaard-ink mb-2">Event Color</label>
          <div className="flex gap-2 flex-wrap">
            {EVENT_COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => set({ coverColor: c })}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${form.coverColor === c ? "border-palsgaard-ink scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="flex-1 py-2 bg-palsgaard-pine text-white rounded-lg hover:bg-palsgaard-accent transition-colors text-sm font-medium"
          >
            {initial ? "Save Changes" : "Create Event"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-palsgaard-clay rounded-lg text-sm hover:bg-palsgaard-sand transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
