import React, { useRef, useState } from "react";
import "./App.css";

interface LocationPayload {
  latitude: number;
  longitude: number;
  accuracy: number;
  city: string;
  region: string;
  country: string;
  timestamp: string;
}

// Project 1 runs on port 3000, this runs on 3001
const PROVIDER_URL = "http://localhost:3000";

function App() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [location, setLocation] = useState<LocationPayload | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const detectLocation = () => {
    setStatus("loading");
    setLocation(null);
    setErrorMsg("");

    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) {
      setErrorMsg("Cannot reach the location provider iframe.");
      setStatus("error");
      return;
    }

    const timeout = setTimeout(() => {
      setErrorMsg("Request timed out. Make sure Project 1 is running on port 3000.");
      setStatus("error");
    }, 6000);

    const handleResponse = (event: MessageEvent) => {
      if (event.origin !== PROVIDER_URL) return;
      if (event.data?.type === "LOCATION_RESPONSE") {
        clearTimeout(timeout);
        window.removeEventListener("message", handleResponse);
        if (event.data.payload) {
          setLocation(event.data.payload);
          setStatus("success");
        } else {
          setErrorMsg("Location not yet available in provider.");
          setStatus("error");
        }
      }
    };

    window.addEventListener("message", handleResponse);
    iframe.contentWindow.postMessage("REQUEST_LOCATION", PROVIDER_URL);
  };

  return (
    <div className="app">
      <div className="bg-grid" />
      <div className="container">
        <div className="header">
          <h1>Location <span className="accent">Consumer</span></h1>
          <p className="subtitle">Requests location data from the embedded provider</p>
        </div>

        {/* The iframe embedding Project 1 */}
        <div className="iframe-wrapper">
          <div className="iframe-label">
            <span className="dot-orange" /> Provider App · localhost:3000
          </div>
          <iframe
            ref={iframeRef}
            src={PROVIDER_URL}
            title="Location Provider"
            className="provider-iframe"
            sandbox="allow-scripts allow-same-origin"
  allow="geolocation"
          />
          <div className="iframe-overlay">
            <button
              className={`detect-btn ${status === "loading" ? "loading" : ""}`}
              onClick={detectLocation}
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <span className="btn-spinner" /> Detecting…
                </>
              ) : (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                    <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
                  </svg>
                  Detect Location
                </>
              )}
            </button>
          </div>
        </div>

        {/* Result panel */}
        {status === "success" && location && (
          <div className="result-card">
            <div className="result-header">
              <span className="check-icon">✓</span> Location Retrieved
            </div>
            <div className="result-grid">
              <div className="result-item wide">
                <span className="r-label">COORDINATES</span>
                <span className="r-val coords">{location.latitude.toFixed(6)}°, {location.longitude.toFixed(6)}°</span>
              </div>
              <div className="result-item">
                <span className="r-label">CITY</span>
                <span className="r-val">{location.city}</span>
              </div>
              <div className="result-item">
                <span className="r-label">REGION</span>
                <span className="r-val">{location.region}</span>
              </div>
              <div className="result-item">
                <span className="r-label">COUNTRY</span>
                <span className="r-val">{location.country}</span>
              </div>
              <div className="result-item">
                <span className="r-label">ACCURACY</span>
                <span className="r-val">±{location.accuracy}m</span>
              </div>
            </div>
            <a
              className="maps-link"
              href={`https://maps.google.com/?q=${location.latitude},${location.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in Google Maps ↗
            </a>
          </div>
        )}

        {status === "error" && (
          <div className="error-card">
            <span>⚠ {errorMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
