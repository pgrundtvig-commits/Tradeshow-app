import React, { useState } from "react";
import type { Attendee } from "../../eventTypes";

interface Props {
  attendees: Attendee[];
}

export default function NetworkingView({ attendees }: Props) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Attendee | null>(null);
  const [interestFilter, setInterestFilter] = useState("");

  // Collect all unique interests
  const allInterests = Array.from(
    new Set(attendees.flatMap(a => a.interests ?? []).filter(Boolean))
  ).sort();

  const filtered = attendees.filter(a => {
    if (a.status === "registered" && attendees.some(x => x.status === "checked-in")) {
      // Show all, but checked-in first
    }
    const q = search.toLowerCase();
    if (q && !a.name.toLowerCase().includes(q) && !(a.company ?? "").toLowerCase().includes(q)) return false;
    if (interestFilter && !(a.interests ?? []).includes(interestFilter)) return false;
    return true;
  }).sort((a, b) => {
    if (a.status === "checked-in" && b.status !== "checked-in") return -1;
    if (b.status === "checked-in" && a.status !== "checked-in") return 1;
    return a.name.localeCompare(b.name);
  });

  function initials(name: string) {
    return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  }

  const avatarColors = ["#3f6f7d","#6b8f71","#8b5e3c","#7b5ea7","#c06b3a","#2d6a8f"];
  function colorFor(name: string) {
    const sum = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return avatarColors[sum % avatarColors.length];
  }

  return (
    <div>
      <h3 className="text-lg font-serif text-palsgaard-ink mb-4">Networking Directory</h3>

      <div className="flex gap-2 mb-4 flex-wrap">
        <input
          className="border border-palsgaard-clay rounded-lg px-3 py-1.5 text-sm flex-1 min-w-40 focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
          placeholder="Search attendees..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {allInterests.length > 0 && (
          <select
            className="border border-palsgaard-clay rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine"
            value={interestFilter}
            onChange={e => setInterestFilter(e.target.value)}
          >
            <option value="">All Interests</option>
            {allInterests.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(a => (
          <div
            key={a.id}
            className="bg-white border border-palsgaard-clay rounded-xl p-4 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setSelected(selected?.id === a.id ? null : a)}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold shrink-0"
                style={{ backgroundColor: colorFor(a.name) }}
              >
                {initials(a.name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-palsgaard-ink text-sm">{a.name}</div>
                {a.title && <div className="text-xs text-palsgaard-pine opacity-80">{a.title}</div>}
                {a.company && <div className="text-xs text-palsgaard-pine opacity-60">{a.company}</div>}
                <div className="flex items-center gap-1 mt-1">
                  {a.status === "checked-in" ? (
                    <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">✓ Here</span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">Registered</span>
                  )}
                  {a.country && <span className="text-xs text-palsgaard-pine opacity-50">{a.country}</span>}
                </div>
              </div>
            </div>

            {selected?.id === a.id && (
              <div className="mt-3 pt-3 border-t border-palsgaard-clay space-y-1.5">
                {a.email && (
                  <a href={`mailto:${a.email}`} className="flex items-center gap-1.5 text-xs text-palsgaard-pine hover:text-palsgaard-accent" onClick={e => e.stopPropagation()}>
                    <span>✉</span> {a.email}
                  </a>
                )}
                {a.phone && (
                  <a href={`tel:${a.phone}`} className="flex items-center gap-1.5 text-xs text-palsgaard-pine hover:text-palsgaard-accent" onClick={e => e.stopPropagation()}>
                    <span>📞</span> {a.phone}
                  </a>
                )}
                {(a.interests ?? []).length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {a.interests!.map(i => (
                      <span key={i} className="text-xs bg-palsgaard-sand text-palsgaard-pine px-2 py-0.5 rounded-full">
                        {i}
                      </span>
                    ))}
                  </div>
                )}
                {a.notes && <p className="text-xs text-palsgaard-pine opacity-70 mt-1">{a.notes}</p>}
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <p className="text-sm text-palsgaard-pine opacity-70">No attendees found</p>
        </div>
      )}
    </div>
  );
}
