import React, { useRef, useEffect, useState, useCallback } from "react";
import type { Attendee } from "../../eventTypes";
import { checkInAttendee, listAttendees } from "../../eventStorage";
import jsQR from "jsqr";

interface Props {
  eventId: string;
  attendees: Attendee[];
  onRefresh: () => void;
}

export default function CheckInScanner({ eventId, attendees, onRefresh }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("");
  const [lastScanned, setLastScanned] = useState<Attendee | null>(null);
  const [manualSearch, setManualSearch] = useState("");

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setScanning(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setScanning(true);
      setMessage("Scanning for QR codes...");
    } catch {
      setMessage("Camera access denied. Use manual search below.");
    }
  }, []);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(scanFrame);
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) { rafRef.current = requestAnimationFrame(scanFrame); return; }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);
    if (code?.data) {
      handleQrData(code.data);
      return;
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  }, []);

  useEffect(() => {
    if (scanning) {
      rafRef.current = requestAnimationFrame(scanFrame);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [scanning, scanFrame]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  function handleQrData(data: string) {
    stopCamera();
    // Try to match attendee by ID or email in the QR data
    const current = listAttendees(eventId);
    const found = current.find(a => a.id === data || a.email === data || data.includes(a.id));
    if (!found) {
      setMessage(`QR code scanned but no matching attendee found. Code: ${data.slice(0, 40)}...`);
      return;
    }
    if (found.status === "checked-in") {
      setLastScanned(found);
      setMessage(`${found.name} is already checked in.`);
      return;
    }
    checkInAttendee(eventId, found.id);
    onRefresh();
    const updated = listAttendees(eventId).find(a => a.id === found.id)!;
    setLastScanned(updated);
    setMessage(`✓ Checked in: ${found.name}`);
  }

  function manualCheckIn(a: Attendee) {
    if (a.status === "checked-in") {
      setMessage(`${a.name} is already checked in.`);
      return;
    }
    checkInAttendee(eventId, a.id);
    onRefresh();
    setLastScanned({ ...a, status: "checked-in" });
    setMessage(`✓ Checked in: ${a.name}`);
    setManualSearch("");
  }

  const searchResults = manualSearch.length > 1
    ? attendees.filter(a => {
        const q = manualSearch.toLowerCase();
        return a.name.toLowerCase().includes(q) || (a.email ?? "").toLowerCase().includes(q);
      }).slice(0, 8)
    : [];

  const checkedInCount = attendees.filter(a => a.status === "checked-in").length;

  return (
    <div>
      <h3 className="text-lg font-serif text-palsgaard-ink mb-4">Check-In</h3>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Registered", value: attendees.length, color: "bg-blue-50 text-blue-700" },
          { label: "Checked In", value: checkedInCount, color: "bg-green-50 text-green-700" },
          { label: "Not Yet", value: attendees.length - checkedInCount, color: "bg-amber-50 text-amber-700" }
        ].map(stat => (
          <div key={stat.label} className={`${stat.color} rounded-lg p-4 text-center`}>
            <div className="text-3xl font-bold">{stat.value}</div>
            <div className="text-sm mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* QR Scanner */}
        <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
          <h4 className="font-medium text-sm mb-3 text-palsgaard-ink">QR Code Scanner</h4>
          <div className="relative bg-palsgaard-ink rounded-lg overflow-hidden mb-3" style={{ aspectRatio: "4/3" }}>
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
            <canvas ref={canvasRef} className="hidden" />
            {!scanning && (
              <div className="absolute inset-0 flex items-center justify-center text-white/60">
                <div className="text-center">
                  <div className="text-4xl mb-2">📷</div>
                  <div className="text-sm">Camera off</div>
                </div>
              </div>
            )}
            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-2 border-white/70 rounded-lg relative">
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl" />
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr" />
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl" />
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br" />
                </div>
              </div>
            )}
          </div>
          <button
            onClick={scanning ? stopCamera : startCamera}
            className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
              scanning
                ? "bg-red-500 hover:bg-red-600 text-white"
                : "bg-palsgaard-pine hover:bg-palsgaard-accent text-white"
            }`}
          >
            {scanning ? "Stop Scanner" : "Start Camera Scanner"}
          </button>
          {message && (
            <div className={`mt-2 text-xs p-2 rounded ${message.startsWith("✓") ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
              {message}
            </div>
          )}
          {lastScanned && message.startsWith("✓") && (
            <div className="mt-2 bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="font-medium text-green-800">{lastScanned.name}</div>
              {lastScanned.company && <div className="text-xs text-green-700">{lastScanned.company}</div>}
              {lastScanned.email && <div className="text-xs text-green-600">{lastScanned.email}</div>}
            </div>
          )}
        </div>

        {/* Manual check-in */}
        <div className="bg-white border border-palsgaard-clay rounded-xl p-4">
          <h4 className="font-medium text-sm mb-3 text-palsgaard-ink">Manual Check-In</h4>
          <input
            className="w-full border border-palsgaard-clay rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-palsgaard-pine mb-2"
            placeholder="Search by name or email..."
            value={manualSearch}
            onChange={e => setManualSearch(e.target.value)}
          />
          {searchResults.length > 0 && (
            <div className="border border-palsgaard-clay rounded-lg overflow-hidden">
              {searchResults.map(a => (
                <div
                  key={a.id}
                  className="flex items-center justify-between px-3 py-2 border-b border-palsgaard-clay last:border-0 hover:bg-palsgaard-sand/60"
                >
                  <div>
                    <div className="text-sm font-medium">{a.name}</div>
                    <div className="text-xs text-palsgaard-pine opacity-70">{a.company || a.email || ""}</div>
                  </div>
                  <button
                    onClick={() => manualCheckIn(a)}
                    disabled={a.status === "checked-in"}
                    className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
                      a.status === "checked-in"
                        ? "bg-green-100 text-green-600 cursor-default"
                        : "bg-palsgaard-pine text-white hover:bg-palsgaard-accent"
                    }`}
                  >
                    {a.status === "checked-in" ? "✓ In" : "Check In"}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4">
            <h5 className="text-xs font-medium text-palsgaard-pine opacity-70 uppercase tracking-wide mb-2">Recently Checked In</h5>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {attendees
                .filter(a => a.status === "checked-in")
                .sort((a, b) => (b.checkedInAt ?? 0) - (a.checkedInAt ?? 0))
                .slice(0, 10)
                .map(a => (
                  <div key={a.id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-palsgaard-ink">{a.name}</span>
                    <span className="text-palsgaard-pine opacity-60">
                      {a.checkedInAt ? new Date(a.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
