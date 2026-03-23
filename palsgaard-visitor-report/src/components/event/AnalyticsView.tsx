import React from "react";
import type { AppEvent, Attendee, Session } from "../../eventTypes";

interface Props {
  event: AppEvent;
  attendees: Attendee[];
  sessions: Session[];
}

export default function AnalyticsView({ event, attendees, sessions }: Props) {
  const checkedIn = attendees.filter(a => a.status === "checked-in").length;
  const registered = attendees.filter(a => a.status === "registered").length;
  const checkInRate = attendees.length > 0 ? Math.round((checkedIn / attendees.length) * 100) : 0;

  // Country distribution
  const countryCounts = attendees.reduce((acc, a) => {
    if (a.country) acc[a.country] = (acc[a.country] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Company distribution
  const companyCounts = attendees.reduce((acc, a) => {
    if (a.company) acc[a.company] = (acc[a.company] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const topCompanies = Object.entries(companyCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Session type distribution
  const sessionTypes = sessions.reduce((acc, s) => {
    acc[s.type] = (acc[s.type] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Interest distribution
  const interestCounts = attendees.reduce((acc, a) => {
    (a.interests ?? []).forEach(i => { acc[i] = (acc[i] ?? 0) + 1; });
    return acc;
  }, {} as Record<string, number>);
  const topInterests = Object.entries(interestCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  // Check-in timeline
  const checkInsByHour = attendees
    .filter(a => a.checkedInAt)
    .reduce((acc, a) => {
      const h = new Date(a.checkedInAt!).getHours();
      acc[h] = (acc[h] ?? 0) + 1;
      return acc;
    }, {} as Record<number, number>);
  const checkInHours = Object.keys(checkInsByHour).map(Number).sort((a, b) => a - b);

  function ProgressBar({ value, max, color = "bg-palsgaard-pine" }: { value: number; max: number; color?: string }) {
    const pct = max > 0 ? (value / max) * 100 : 0;
    return (
      <div className="h-2 bg-palsgaard-sand rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg font-serif text-palsgaard-ink mb-4">Analytics</h3>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total Registered", value: attendees.length, sub: event.maxAttendees ? `of ${event.maxAttendees}` : "attendees", color: "bg-blue-50 border-blue-200" },
          { label: "Checked In", value: checkedIn, sub: `${checkInRate}% attendance`, color: "bg-green-50 border-green-200" },
          { label: "Sessions", value: sessions.length, sub: `${Object.keys(sessionTypes).length} types`, color: "bg-purple-50 border-purple-200" },
          { label: "Countries", value: topCountries.length, sub: "represented", color: "bg-amber-50 border-amber-200" },
        ].map(card => (
          <div key={card.label} className={`${card.color} border rounded-xl p-3 text-center`}>
            <div className="text-2xl font-bold text-palsgaard-ink">{card.value}</div>
            <div className="text-xs font-medium text-palsgaard-pine mt-0.5">{card.label}</div>
            <div className="text-xs text-palsgaard-pine opacity-60 mt-0.5">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Attendance rate */}
      {attendees.length > 0 && (
        <div className="bg-white border border-palsgaard-clay rounded-xl p-4 mb-4">
          <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Attendance Overview</h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-palsgaard-pine">Checked In</span>
                <span className="font-medium text-green-700">{checkedIn} ({checkInRate}%)</span>
              </div>
              <ProgressBar value={checkedIn} max={attendees.length} color="bg-green-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-palsgaard-pine">Registered (not yet)</span>
                <span className="font-medium text-blue-600">{registered} ({attendees.length > 0 ? 100 - checkInRate : 0}%)</span>
              </div>
              <ProgressBar value={registered} max={attendees.length} color="bg-blue-400" />
            </div>
            {event.maxAttendees && (
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-palsgaard-pine">Capacity Used</span>
                  <span className="font-medium">{Math.round((attendees.length / event.maxAttendees) * 100)}%</span>
                </div>
                <ProgressBar value={attendees.length} max={event.maxAttendees} color="bg-palsgaard-pine" />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Top Countries */}
        {topCountries.length > 0 && (
          <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
            <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Top Countries</h4>
            <div className="space-y-2">
              {topCountries.map(([country, count]) => (
                <div key={country}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-palsgaard-pine">{country}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                  <ProgressBar value={count} max={topCountries[0][1]} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Companies */}
        {topCompanies.length > 0 && (
          <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
            <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Top Companies</h4>
            <div className="space-y-2">
              {topCompanies.map(([company, count]) => (
                <div key={company}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-palsgaard-pine truncate">{company}</span>
                    <span className="font-medium shrink-0 ml-2">{count}</span>
                  </div>
                  <ProgressBar value={count} max={topCompanies[0][1]} color="bg-palsgaard-accent" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Session types */}
        {Object.keys(sessionTypes).length > 0 && (
          <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
            <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Session Types</h4>
            <div className="space-y-2">
              {Object.entries(sessionTypes).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
                <div key={type} className="flex justify-between text-sm">
                  <span className="capitalize text-palsgaard-pine">{type}</span>
                  <span className="font-medium">{count} session{count !== 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Interests */}
        {topInterests.length > 0 && (
          <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
            <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Attendee Interests</h4>
            <div className="flex flex-wrap gap-2">
              {topInterests.map(([interest, count]) => (
                <span
                  key={interest}
                  className="text-xs bg-palsgaard-sand text-palsgaard-pine px-2 py-1 rounded-full"
                  title={`${count} attendees`}
                >
                  {interest} ({count})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {checkInHours.length > 0 && (
        <div className="bg-white border border-palsgaard-clay rounded-xl p-4 mt-4">
          <h4 className="font-medium text-sm text-palsgaard-ink mb-3">Check-In Activity by Hour</h4>
          <div className="flex items-end gap-1 h-16">
            {checkInHours.map(h => {
              const count = checkInsByHour[h];
              const maxCount = Math.max(...Object.values(checkInsByHour));
              const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
              return (
                <div key={h} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-palsgaard-pine/20 rounded-sm relative" style={{ height: "100%" }}>
                    <div
                      className="absolute bottom-0 w-full bg-palsgaard-pine rounded-sm"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="text-xs text-palsgaard-pine opacity-50">{h}h</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {attendees.length === 0 && sessions.length === 0 && (
        <div className="text-center py-10 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <div className="text-4xl mb-2">📈</div>
          <p className="text-sm text-palsgaard-pine opacity-70">Analytics will appear once you add attendees and sessions</p>
        </div>
      )}
    </div>
  );
}
