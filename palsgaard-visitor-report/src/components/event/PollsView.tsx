import React, { useState } from "react";
import type { Poll } from "../../eventTypes";
import { savePoll, deletePoll, votePoll } from "../../eventStorage";

function newId() { return Math.random().toString(36).slice(2, 10); }

interface Props {
  eventId: string;
  polls: Poll[];
  onRefresh: () => void;
}

export default function PollsView({ eventId, polls, onRefresh }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [voted, setVoted] = useState<Record<string, string>>({});

  function addOption() { setOptions(o => [...o, ""]); }
  function setOption(i: number, v: string) {
    setOptions(o => o.map((x, j) => j === i ? v : x));
  }
  function removeOption(i: number) {
    setOptions(o => o.filter((_, j) => j !== i));
  }

  function createPoll() {
    const validOptions = options.filter(o => o.trim());
    if (!question.trim() || validOptions.length < 2) return;
    const poll: Poll = {
      id: newId(),
      eventId,
      question,
      options: validOptions,
      votes: Object.fromEntries(validOptions.map(o => [o, 0])),
      active: true,
      createdAt: Date.now()
    };
    savePoll(poll);
    onRefresh();
    setShowForm(false);
    setQuestion("");
    setOptions(["", ""]);
  }

  function handleVote(poll: Poll, option: string) {
    if (voted[poll.id]) return;
    votePoll(eventId, poll.id, option);
    setVoted(v => ({ ...v, [poll.id]: option }));
    onRefresh();
  }

  function toggleActive(poll: Poll) {
    savePoll({ ...poll, active: !poll.active });
    onRefresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-serif text-palsgaard-ink">Polls & Voting</h3>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-palsgaard-pine text-white rounded-lg text-xs font-medium hover:bg-palsgaard-accent"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Poll
        </button>
      </div>

      {showForm && (
        <div className="bg-palsgaard-sand border border-palsgaard-clay rounded-lg p-4 mb-4 space-y-3">
          <h4 className="font-medium text-sm">New Poll</h4>
          <input
            className="w-full border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
            placeholder="Poll question *"
            value={question}
            onChange={e => setQuestion(e.target.value)}
          />
          <div className="space-y-2">
            <label className="text-xs text-palsgaard-pine opacity-70">Answer Options (min 2)</label>
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="flex-1 border border-palsgaard-clay rounded px-3 py-1.5 text-sm"
                  placeholder={`Option ${i + 1}`}
                  value={opt}
                  onChange={e => setOption(i, e.target.value)}
                />
                {options.length > 2 && (
                  <button onClick={() => removeOption(i)} className="text-red-400 hover:text-red-600 text-xs px-2">✕</button>
                )}
              </div>
            ))}
            <button onClick={addOption} className="text-xs text-palsgaard-pine underline">+ Add option</button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={createPoll}
              className="px-3 py-1.5 bg-palsgaard-pine text-white rounded text-xs font-medium hover:bg-palsgaard-accent"
            >Create Poll</button>
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 border border-palsgaard-clay rounded text-xs hover:bg-white">Cancel</button>
          </div>
        </div>
      )}

      {polls.length === 0 && !showForm ? (
        <div className="text-center py-10 border-2 border-dashed border-palsgaard-clay rounded-lg">
          <div className="text-4xl mb-2">📊</div>
          <p className="text-sm text-palsgaard-pine opacity-70 mb-3">No polls yet. Create one to engage your audience.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {polls.map(poll => {
            const totalVotes = Object.values(poll.votes).reduce((a, b) => a + b, 0);
            const userVote = voted[poll.id];
            const showResults = userVote || !poll.active;
            return (
              <div key={poll.id} className="bg-white border border-palsgaard-clay rounded-xl p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h4 className="font-medium text-palsgaard-ink">{poll.question}</h4>
                    <div className="text-xs text-palsgaard-pine opacity-60 mt-0.5">
                      {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => toggleActive(poll)}
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        poll.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {poll.active ? "Active" : "Closed"}
                    </button>
                    <button
                      onClick={() => { deletePoll(eventId, poll.id); onRefresh(); }}
                      className="text-xs px-2 py-0.5 border border-red-200 text-red-400 rounded hover:bg-red-50"
                    >Del</button>
                  </div>
                </div>

                <div className="space-y-2">
                  {poll.options.map(opt => {
                    const count = poll.votes[opt] ?? 0;
                    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                    const isUserVote = userVote === opt;
                    return (
                      <div key={opt}>
                        {!showResults && poll.active ? (
                          <button
                            onClick={() => handleVote(poll, opt)}
                            className="w-full text-left px-3 py-2 border border-palsgaard-clay rounded-lg text-sm hover:bg-palsgaard-sand hover:border-palsgaard-pine transition-colors"
                          >
                            {opt}
                          </button>
                        ) : (
                          <div className="relative">
                            <div
                              className={`absolute inset-y-0 left-0 rounded-lg transition-all ${isUserVote ? "bg-palsgaard-pine/20" : "bg-palsgaard-sand"}`}
                              style={{ width: `${pct}%` }}
                            />
                            <div className="relative flex items-center justify-between px-3 py-2 border border-palsgaard-clay rounded-lg text-sm">
                              <span className={isUserVote ? "font-medium text-palsgaard-ink" : ""}>{opt}</span>
                              <span className="text-xs text-palsgaard-pine opacity-70">{pct}% ({count})</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
