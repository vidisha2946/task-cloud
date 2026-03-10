"use client";

import { useState, useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [serverPhase, setServerPhase] = useState<"down" | "restarting" | "ready">("down");

  useEffect(() => {
    setMounted(true);
    const timer1 = setTimeout(() => setServerPhase("restarting"), 2500);
    const timer2 = setTimeout(() => setServerPhase("ready"), 5000);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          position: "relative",
        }}
        className="global-error-body"
      >
        {/* Background */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            background:
              "linear-gradient(135deg, #f5f0ff 0%, #ede5ff 30%, #f0e8ff 60%, #fce8f4 100%)",
            zIndex: 0,
          }}
        />

        {/* Animated floating blobs */}
        <div
          style={{
            position: "absolute",
            top: "5%",
            left: "8%",
            width: "320px",
            height: "320px",
            background:
              "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)",
            borderRadius: "50%",
            animation: mounted ? "ge-float 10s ease-in-out infinite" : "none",
            opacity: mounted ? 1 : 0,
            transition: "opacity 1s ease",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "5%",
            right: "8%",
            width: "380px",
            height: "380px",
            background:
              "radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)",
            borderRadius: "50%",
            animation: mounted ? "ge-float 12s ease-in-out infinite reverse" : "none",
            opacity: mounted ? 1 : 0,
            transition: "opacity 1s ease 0.2s",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "40%",
            left: "40%",
            width: "280px",
            height: "280px",
            background:
              "radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)",
            borderRadius: "50%",
            animation: mounted ? "ge-float 8s ease-in-out infinite" : "none",
            opacity: mounted ? 1 : 0,
            transition: "opacity 1s ease 0.4s",
          }}
        />

        {/* Floating Stars */}
        {mounted && (
          <>
            <svg
              style={{
                position: "absolute",
                top: "15%",
                left: "22%",
                width: "16px",
                height: "16px",
                animation: "ge-twinkle 3s ease-in-out infinite",
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(139,92,246,0.3)"
              strokeWidth="2"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <svg
              style={{
                position: "absolute",
                bottom: "25%",
                right: "18%",
                width: "14px",
                height: "14px",
                animation: "ge-twinkle 4s ease-in-out infinite 1s",
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(236,72,153,0.25)"
              strokeWidth="2"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <svg
              style={{
                position: "absolute",
                top: "30%",
                right: "12%",
                width: "12px",
                height: "12px",
                animation: "ge-twinkle 5s ease-in-out infinite 2s",
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(139,92,246,0.2)"
              strokeWidth="2"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <svg
              style={{
                position: "absolute",
                bottom: "35%",
                left: "12%",
                width: "14px",
                height: "14px",
                animation: "ge-twinkle 3.5s ease-in-out infinite 0.5s",
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(167,139,250,0.25)"
              strokeWidth="2"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </>
        )}

        {/* Main Content */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            maxWidth: "520px",
            width: "100%",
            textAlign: "center",
            padding: "24px",
          }}
        >
          {/* Server Illustration */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(32px)",
              transition: "all 0.7s ease 0.3s",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: "180px",
                height: "200px",
                margin: "0 auto",
                position: "relative",
                animation: mounted ? "ge-gentle-bounce 3s ease-in-out infinite" : "none",
              }}
            >
              {/* Server rack */}
              <div
                style={{
                  position: "absolute",
                  bottom: "10px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "120px",
                  height: "140px",
                  background: "linear-gradient(180deg, rgba(139,92,246,0.12) 0%, rgba(139,92,246,0.06) 100%)",
                  borderRadius: "16px",
                  border: "2px solid rgba(139,92,246,0.18)",
                  overflow: "hidden",
                }}
              >
                {/* Server slot 1 */}
                <div
                  style={{
                    margin: "12px 10px 0",
                    height: "28px",
                    background: "rgba(139,92,246,0.08)",
                    borderRadius: "6px",
                    border: "1px solid rgba(139,92,246,0.12)",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 8px",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background:
                        serverPhase === "down"
                          ? "rgba(239,68,68,0.7)"
                          : serverPhase === "restarting"
                          ? "rgba(234,179,8,0.7)"
                          : "rgba(34,197,94,0.7)",
                      animation: serverPhase === "restarting" ? "ge-blink 0.5s ease-in-out infinite" : serverPhase === "down" ? "ge-blink 1.2s ease-in-out infinite" : "none",
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: "2px",
                      background: "rgba(139,92,246,0.15)",
                      borderRadius: "1px",
                    }}
                  />
                  <div
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "rgba(139,92,246,0.2)",
                    }}
                  />
                </div>

                {/* Server slot 2 */}
                <div
                  style={{
                    margin: "6px 10px 0",
                    height: "28px",
                    background: "rgba(139,92,246,0.08)",
                    borderRadius: "6px",
                    border: "1px solid rgba(139,92,246,0.12)",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 8px",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background:
                        serverPhase === "down"
                          ? "rgba(239,68,68,0.5)"
                          : serverPhase === "restarting"
                          ? "rgba(234,179,8,0.6)"
                          : "rgba(34,197,94,0.7)",
                      animation: serverPhase === "restarting" ? "ge-blink 0.5s ease-in-out infinite 0.2s" : serverPhase === "down" ? "ge-blink 1.2s ease-in-out infinite 0.3s" : "none",
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: "2px",
                      background: "rgba(139,92,246,0.15)",
                      borderRadius: "1px",
                    }}
                  />
                  <div
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "rgba(139,92,246,0.2)",
                    }}
                  />
                </div>

                {/* Server slot 3 */}
                <div
                  style={{
                    margin: "6px 10px 0",
                    height: "28px",
                    background: "rgba(139,92,246,0.08)",
                    borderRadius: "6px",
                    border: "1px solid rgba(139,92,246,0.12)",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 8px",
                    gap: "4px",
                  }}
                >
                  <div
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background:
                        serverPhase === "down"
                          ? "rgba(239,68,68,0.4)"
                          : serverPhase === "restarting"
                          ? "rgba(234,179,8,0.5)"
                          : "rgba(34,197,94,0.7)",
                      animation: serverPhase === "restarting" ? "ge-blink 0.5s ease-in-out infinite 0.4s" : serverPhase === "down" ? "ge-blink 1.2s ease-in-out infinite 0.6s" : "none",
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      height: "2px",
                      background: "rgba(139,92,246,0.15)",
                      borderRadius: "1px",
                    }}
                  />
                  <div
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "rgba(139,92,246,0.2)",
                    }}
                  />
                </div>

                {/* Bottom vent lines */}
                <div style={{ margin: "10px 14px 0", display: "flex", gap: "3px", flexDirection: "column" }}>
                  <div style={{ height: "1px", background: "rgba(139,92,246,0.1)", borderRadius: "1px" }} />
                  <div style={{ height: "1px", background: "rgba(139,92,246,0.08)", borderRadius: "1px" }} />
                  <div style={{ height: "1px", background: "rgba(139,92,246,0.06)", borderRadius: "1px" }} />
                </div>
              </div>

              {/* Face on the server */}
              <div
                style={{
                  position: "absolute",
                  top: "8px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "80px",
                  height: "50px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Eyes */}
                <div style={{ display: "flex", gap: "20px", marginBottom: "6px" }}>
                  {serverPhase === "down" ? (
                    <>
                      <span style={{ fontSize: "14px", color: "rgba(139,92,246,0.5)", fontWeight: "bold" }}>x</span>
                      <span style={{ fontSize: "14px", color: "rgba(139,92,246,0.5)", fontWeight: "bold" }}>x</span>
                    </>
                  ) : serverPhase === "restarting" ? (
                    <>
                      <div style={{ width: "10px", height: "3px", background: "rgba(139,92,246,0.4)", borderRadius: "2px" }} />
                      <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "rgba(139,92,246,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(255,255,255,0.8)", marginTop: "-1px", marginLeft: "1px" }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ width: "12px", height: "12px", borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%", background: "rgba(139,92,246,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "rgba(255,255,255,0.8)", marginTop: "-1px", marginLeft: "1px" }} />
                      </div>
                      <div style={{ width: "12px", height: "12px", borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%", background: "rgba(139,92,246,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "rgba(255,255,255,0.8)", marginTop: "-1px", marginLeft: "1px" }} />
                      </div>
                    </>
                  )}
                </div>

                {/* Mouth */}
                {serverPhase === "down" ? (
                  <div style={{ width: "20px", height: "2px", background: "rgba(139,92,246,0.3)", borderRadius: "2px", transform: "rotate(-5deg)" }} />
                ) : serverPhase === "restarting" ? (
                  <div style={{ width: "14px", height: "7px", borderBottom: "2px solid rgba(139,92,246,0.3)", borderRadius: "0 0 50% 50%" }} />
                ) : (
                  <div style={{ width: "20px", height: "10px", borderBottom: "2px solid rgba(139,92,246,0.4)", borderRadius: "0 0 50% 50%" }} />
                )}
              </div>

              {/* Status text above server */}
              <div
                style={{
                  position: "absolute",
                  top: "-8px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontSize: "11px",
                  fontWeight: "600",
                  padding: "2px 10px",
                  borderRadius: "20px",
                  whiteSpace: "nowrap",
                  background:
                    serverPhase === "down"
                      ? "rgba(239,68,68,0.1)"
                      : serverPhase === "restarting"
                      ? "rgba(234,179,8,0.1)"
                      : "rgba(34,197,94,0.1)",
                  color:
                    serverPhase === "down"
                      ? "rgba(239,68,68,0.8)"
                      : serverPhase === "restarting"
                      ? "rgba(180,130,0,0.9)"
                      : "rgba(22,163,74,0.9)",
                  border: `1px solid ${
                    serverPhase === "down"
                      ? "rgba(239,68,68,0.2)"
                      : serverPhase === "restarting"
                      ? "rgba(234,179,8,0.2)"
                      : "rgba(34,197,94,0.2)"
                  }`,
                }}
              >
                {serverPhase === "down"
                  ? "Server Down"
                  : serverPhase === "restarting"
                  ? "Restarting..."
                  : "Back Online!"}
              </div>

              {/* Smoke particles when down */}
              {serverPhase === "down" && mounted && (
                <>
                  <div
                    style={{
                      position: "absolute",
                      top: "20px",
                      right: "16px",
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "rgba(139,92,246,0.15)",
                      animation: "ge-smoke 2s ease-out infinite",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: "25px",
                      right: "24px",
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: "rgba(139,92,246,0.1)",
                      animation: "ge-smoke 2s ease-out infinite 0.5s",
                    }}
                  />
                </>
              )}

              {/* Sparkles when ready */}
              {serverPhase === "ready" && (
                <>
                  <svg
                    style={{
                      position: "absolute",
                      top: "-4px",
                      right: "18px",
                      width: "16px",
                      height: "16px",
                      animation: "ge-twinkle 1.5s ease-in-out infinite",
                    }}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(34,197,94,0.6)"
                    strokeWidth="2"
                  >
                    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                  </svg>
                  <svg
                    style={{
                      position: "absolute",
                      top: "5px",
                      left: "18px",
                      width: "12px",
                      height: "12px",
                      animation: "ge-twinkle 2s ease-in-out infinite 0.5s",
                    }}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(139,92,246,0.5)"
                    strokeWidth="2"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </>
              )}

              {/* Cable at the bottom */}
              <div
                style={{
                  position: "absolute",
                  bottom: "0",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "4px",
                  height: "12px",
                  background: "rgba(139,92,246,0.15)",
                  borderRadius: "0 0 4px 4px",
                }}
              />
            </div>
          </div>

          {/* 500 Number */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(32px)",
              transition: "all 0.7s ease 0.4s",
            }}
          >
            <h1
              style={{
                fontSize: "clamp(72px, 12vw, 120px)",
                fontWeight: 900,
                background: "linear-gradient(135deg, #8b5cf6 0%, #a78bfa 40%, #ec4899 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                margin: "0 0 8px 0",
                lineHeight: 1,
                letterSpacing: "-2px",
              }}
            >
              500
            </h1>
          </div>

          {/* Error Badge */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(32px)",
              transition: "all 0.7s ease 0.45s",
              marginBottom: "12px",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 16px",
                borderRadius: "20px",
                background: "rgba(239,68,68,0.08)",
                color: "rgba(220,38,38,0.85)",
                fontSize: "13px",
                fontWeight: 600,
                border: "1px solid rgba(239,68,68,0.15)",
              }}
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "rgba(239,68,68,0.7)",
                  animation: "ge-blink 2s ease-in-out infinite",
                }}
              />
              Server Error
            </span>
          </div>

          {/* Message */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(32px)",
              transition: "all 0.7s ease 0.5s",
            }}
          >
            <h2
              style={{
                fontSize: "clamp(22px, 4vw, 30px)",
                fontWeight: 700,
                color: "#1f1535",
                margin: "0 0 10px 0",
              }}
            >
              Oops! Server Hit a Snag
            </h2>
            <p
              style={{
                fontSize: "16px",
                color: "#6b5f80",
                margin: "0 auto 6px",
                maxWidth: "420px",
                lineHeight: 1.6,
              }}
            >
              Our server is taking a little nap. We&apos;re gently waking it up!
            </p>
            <p
              style={{
                fontSize: "13px",
                color: "#9a90ad",
                margin: "0 auto 28px",
                maxWidth: "380px",
                lineHeight: 1.5,
              }}
            >
              This is a temporary issue on our end. Try refreshing or come back in a moment.
            </p>
          </div>

          {/* Error Detail */}
          {error?.message && (
            <div
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? "translateY(0)" : "translateY(32px)",
                transition: "all 0.7s ease 0.55s",
                marginBottom: "28px",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  maxWidth: "420px",
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "12px",
                  background: "rgba(139,92,246,0.04)",
                  border: "1px solid rgba(139,92,246,0.1)",
                  textAlign: "left",
                }}
              >
                <p
                  style={{
                    fontSize: "11px",
                    color: "#9a90ad",
                    margin: "0 0 4px 0",
                    fontWeight: 600,
                  }}
                >
                  Error details:
                </p>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b5f80",
                    margin: 0,
                    fontFamily: "monospace",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {error.message}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div
            style={{
              opacity: mounted ? 1 : 0,
              transform: mounted ? "translateY(0)" : "translateY(32px)",
              transition: "all 0.7s ease 0.6s",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
            }}
          >
            <button
              onClick={reset}
              style={{
                height: "48px",
                padding: "0 32px",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                color: "white",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 4px 20px -4px rgba(139,92,246,0.4), 0 2px 8px -2px rgba(139,92,246,0.3)",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.05)";
                e.currentTarget.style.boxShadow = "0 6px 25px -4px rgba(139,92,246,0.5), 0 3px 10px -2px rgba(139,92,246,0.35)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.boxShadow = "0 4px 20px -4px rgba(139,92,246,0.4), 0 2px 8px -2px rgba(139,92,246,0.3)";
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                <path d="M16 16h5v5" />
              </svg>
              Try Again
            </button>

            <a
              href="/"
              style={{
                height: "48px",
                padding: "0 32px",
                borderRadius: "12px",
                border: "2px solid rgba(139,92,246,0.2)",
                background: "rgba(255,255,255,0.7)",
                color: "#4c1d95",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                textDecoration: "none",
                transition: "transform 0.2s ease, border-color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "scale(1.05)";
                e.currentTarget.style.borderColor = "rgba(139,92,246,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
                e.currentTarget.style.borderColor = "rgba(139,92,246,0.2)";
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Go Home
            </a>
          </div>

          {/* TaskCloud Branding */}
          <div
            style={{
              marginTop: "36px",
              opacity: mounted ? 1 : 0,
              transition: "opacity 0.7s ease 0.7s",
            }}
          >
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                textDecoration: "none",
                color: "#b5a8cc",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#8b5cf6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#b5a8cc";
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(139,92,246,0.1) 100%)",
                  padding: "6px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(139,92,246,0.7)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
                </svg>
              </div>
              <span style={{ fontSize: "12px", fontWeight: 600 }}>TaskCloud</span>
            </a>
          </div>
        </div>

        {/* Global Styles */}
        <style>{`
          @keyframes ge-float {
            0%, 100% { transform: translateY(0) translateX(0); }
            25% { transform: translateY(-20px) translateX(10px); }
            50% { transform: translateY(-10px) translateX(-10px); }
            75% { transform: translateY(-25px) translateX(5px); }
          }

          @keyframes ge-twinkle {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.3); }
          }

          @keyframes ge-blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.2; }
          }

          @keyframes ge-gentle-bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }

          @keyframes ge-smoke {
            0% { opacity: 0.6; transform: translateY(0) scale(1); }
            100% { opacity: 0; transform: translateY(-30px) scale(2); }
          }

          .global-error-body {
            color-scheme: light;
          }

          @media (prefers-color-scheme: dark) {
            .global-error-body {
              color-scheme: dark;
            }
          }
        `}</style>
      </body>
    </html>
  );
}
