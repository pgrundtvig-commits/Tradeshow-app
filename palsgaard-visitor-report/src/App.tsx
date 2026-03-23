import React, { useMemo, useRef, useState } from "react";
import BusinessCardCapture from "./components/BusinessCardCapture";
import SpeechNotes from "./components/SpeechNotes";
import HandwritingPad from "./components/HandwritingPad";
import VisitorForm from "./components/VisitorForm";
import ExportControls from "./components/ExportControls";
import { ReportSchema, type VisitorReport } from "./types";
import { saveReport, listReports } from "./storage";

import EventList from "./components/event/EventList";
import EventDetail from "./components/event/EventDetail";
import EventForm from "./components/event/EventForm";
import type { AppEvent } from "./eventTypes";
import { listEvents, saveEvent, deleteEvent } from "./eventStorage";

type AppMode = "events" | "visitor";
type EventView = "list" | "create" | "detail";

function newId() { return Math.random().toString(36).slice(2, 10); }

export default function App() {
  // App mode
  const [mode, setMode] = useState<AppMode>("events");

  // Event management state
  const [events, setEvents] = useState<AppEvent[]>(listEvents);
  const [eventView, setEventView] = useState<EventView>("list");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // Visitor report state
  const [status, setStatus] = useState<string>("");
  const [reports, setReports] = useState<VisitorReport[]>(listReports());
  const [draft, setDraft] = useState<VisitorReport>(() => ({
    id: newId(), createdAt: Date.now(), interests: [], followUp: {}
  } as VisitorReport));
  const sheetRef = useRef<HTMLDivElement>(null);

  const brandLogo = useMemo(() =>
    "data:image/svg+xml;utf8," + encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='32'><text x='0' y='22' font-family='Georgia,serif' font-size='24' fill='#2d4a4f'>Palsgaard</text></svg>`
    ), []);

  function applyExtract(fields: any, meta: { method: "qr" | "ocr"; raw: string }) {
    setDraft(d => ({ ...d, ...fields, scanMeta: { method: meta.method, raw: meta.raw } }));
  }
  function setValues(patch: Partial<VisitorReport>) { setDraft(d => ({ ...d, ...patch })); }
  function save() {
    const safe = ReportSchema.safeParse(draft);
    if (!safe.success) { setStatus("Please complete required fields (at least one contact field)."); return; }
    saveReport(safe.data); setReports(listReports()); setStatus("Saved locally ✓");
  }

  function handleCreateEvent(e: AppEvent) {
    saveEvent(e);
    setEvents(listEvents());
    setSelectedEventId(e.id);
    setEventView("detail");
  }

  function handleDeleteEvent(id: string) {
    deleteEvent(id);
    setEvents(listEvents());
  }

  function handleEventUpdate(e: AppEvent) {
    saveEvent(e);
    setEvents(listEvents());
  }

  const selectedEvent = selectedEventId ? events.find(e => e.id === selectedEventId) ?? null : null;

  return (
    <div className="min-h-screen bg-palsgaard-sand/30">
      {/* Top nav */}
      <header className="sticky top-0 z-20 backdrop-blur bg-white/90 border-b border-palsgaard-clay shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={brandLogo} alt="Palsgaard" className="h-7" />
            <span className="text-palsgaard-clay hidden sm:inline">|</span>
            <span className="font-serif text-palsgaard-pine hidden sm:inline">Event Platform</span>
          </div>
          <nav className="flex gap-1">
            {([
              { id: "events" as AppMode, label: "Events", icon: "📅" },
              { id: "visitor" as AppMode, label: "Visitor Report", icon: "📝" }
            ] as const).map(item => (
              <button
                key={item.id}
                onClick={() => setMode(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  mode === item.id
                    ? "bg-palsgaard-pine text-white"
                    : "text-palsgaard-pine hover:bg-palsgaard-sand"
                }`}
              >
                <span className="hidden sm:inline">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {/* ── EVENT MANAGEMENT ── */}
        {mode === "events" && (
          <>
            {eventView === "list" && (
              <EventList
                events={events}
                onSelect={id => { setSelectedEventId(id); setEventView("detail"); }}
                onCreate={() => setEventView("create")}
                onDelete={handleDeleteEvent}
              />
            )}
            {eventView === "create" && (
              <div>
                <button
                  onClick={() => setEventView("list")}
                  className="flex items-center gap-1.5 text-sm text-palsgaard-pine mb-4 hover:text-palsgaard-accent"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Events
                </button>
                <EventForm
                  onSave={handleCreateEvent}
                  onCancel={() => setEventView("list")}
                />
              </div>
            )}
            {eventView === "detail" && selectedEvent && (
              <EventDetail
                event={selectedEvent}
                onBack={() => setEventView("list")}
                onEventUpdate={handleEventUpdate}
              />
            )}
          </>
        )}

        {/* ── VISITOR REPORT ── */}
        {mode === "visitor" && (
          <>
            <div ref={sheetRef} className="mx-auto bg-white shadow-sheet rounded-xl p-6 border border-palsgaard-clay max-w-3xl" style={{ width: "var(--sheet-width, 100%)" }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-serif">Trade show visitor report</h2>
                  <p className="text-sm text-palsgaard-pine opacity-80">Peace of mind in every meeting.</p>
                </div>
                <div className="flex items-center gap-2">
                  <BusinessCardCapture onExtract={applyExtract} onStatus={setStatus} />
                  <button className="px-3 py-2 border border-palsgaard-clay rounded-lg bg-white text-sm hover:bg-palsgaard-sand" onClick={save}>Save</button>
                </div>
              </div>
              <section className="space-y-3">
                <VisitorForm
                  values={{
                    company: draft.company, contact: draft.contact, title: draft.title,
                    email: draft.email, phone: draft.phone, country: draft.country,
                    visitorType: draft.visitorType, interests: draft.interests ?? [],
                    followUp: draft.followUp ?? {}
                  }}
                  onChange={(v: any) => setValues(v)}
                />
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Voice notes</label>
                    <SpeechNotes value={draft.notes ?? ""} onChange={s => setValues({ notes: s })} onStatus={setStatus} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Handwritten notes</label>
                    <HandwritingPad value={draft.handwritingPng} onChange={png => setValues({ handwritingPng: png })} />
                  </div>
                </div>
                {draft.handwritingPng && (
                  <div className="mt-2">
                    <img src={draft.handwritingPng} alt="Handwriting" className="max-h-40 border rounded" />
                  </div>
                )}
                <div className="flex items-center justify-between pt-3">
                  <ExportControls report={draft} sheetRef={sheetRef as React.RefObject<HTMLDivElement>} />
                  <div className="text-sm text-palsgaard-pine opacity-80">Status: {status || "Ready."}</div>
                </div>
              </section>
            </div>

            <section className="mt-8 max-w-3xl mx-auto">
              <h3 className="font-medium mb-3 text-palsgaard-ink">Recent reports (local)</h3>
              <div className="grid md:grid-cols-2 gap-3">
                {reports.map(r => (
                  <div key={r.id} className="border border-palsgaard-clay rounded-xl bg-white p-3 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-palsgaard-ink">{r.company || r.contact || "(untitled)"}</div>
                        <div className="text-xs opacity-70 mt-0.5">{new Date(r.createdAt).toLocaleString()}</div>
                      </div>
                      <button
                        className="px-2 py-1 border border-palsgaard-clay rounded text-xs bg-white hover:bg-palsgaard-sand"
                        onClick={() => setDraft(r)}
                      >Load</button>
                    </div>
                    {r.email && <div className="text-sm mt-1 text-palsgaard-pine opacity-80">{r.email}</div>}
                    {r.phone && <div className="text-sm text-palsgaard-pine opacity-80">{r.phone}</div>}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="py-8 text-center text-xs opacity-50 border-t border-palsgaard-clay mt-8">
        © Palsgaard — Event Platform demo. Data stored locally.
      </footer>
    </div>
  );
}
