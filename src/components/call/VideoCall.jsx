import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LiveKitRoom, PreJoin, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { getVideoCallToken } from "../../api/video.api";
import "./VideoCall.css";

const homeFor = (role, bookingId) =>
  ({
    technician: "/technician/appointments",
    admin: "/admin/bookings",
  })[role] || `/userappointment/${bookingId}`;

const currentRole = () => {
  try {
    return JSON.parse(localStorage.getItem("user"))?.role || "user";
  } catch {
    return "user";
  }
};

const MEDIA_HELP =
  "We couldn't use your camera or microphone. Allow them for this site (the camera icon in the address bar), close other apps using them, then try again.";

/**
 * The in-app video call for a booking (LiveKit). Steps:
 *  1. check  — ask the server whether this person can join now
 *  2. lobby  — check camera and microphone, then join
 *  3. call   — the call itself; leaving goes back to the booking
 */
export default function VideoCall() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const role = currentRole();
  const backTo = homeFor(role, bookingId);

  const [step, setStep] = useState("check"); // check | lobby | joining | call | left | problem
  const [pass, setPass] = useState(null);
  const [problem, setProblem] = useState(null); // { message, code }
  const [choices, setChoices] = useState(null);

  const check = useCallback(async () => {
    setStep("check");
    setProblem(null);
    try {
      setPass(await getVideoCallToken(bookingId));
      setStep("lobby");
    } catch (err) {
      setProblem({ message: err.message, code: err.code || (err.status === 404 ? "NOT_FOUND" : null) });
      setStep("problem");
    }
  }, [bookingId]);

  useEffect(() => {
    check();
  }, [check]);

  // Join with a fresh pass (the lobby may have been open a while).
  const join = async (values) => {
    setChoices(values);
    setStep("joining");
    try {
      setPass(await getVideoCallToken(bookingId));
      setStep("call");
    } catch (err) {
      setProblem({ message: err.message, code: err.code });
      setStep("problem");
    }
  };

  const title = pass?.booking_reference ? `Video call · ${pass.booking_reference}` : "Video call";

  return (
    <div className="fixer-call" data-lk-theme="default">
      <header className="fixer-call__bar">
        <Link to={backTo} className="fixer-call__back">
          ← Back
        </Link>
        <h1>{title}</h1>
        {pass?.name && step !== "call" && <span className="fixer-call__me">Joining as {pass.name}</span>}
      </header>

      <main className="fixer-call__body">
        {step === "check" && <p className="fixer-call__note" role="status">Checking your call…</p>}

        {step === "problem" && (
          <div className="fixer-call__card" role="alert">
            <h2>{problem?.code === "TOO_EARLY" ? "It's not time yet" : "You can't join this call"}</h2>
            <p>{problem?.message}</p>
            <div className="fixer-call__actions">
              {["TOO_EARLY", "NETWORK_ERROR", "TIMEOUT", null, undefined].includes(problem?.code) && (
                <button type="button" className="fixer-call__btn primary" onClick={check}>
                  Check again
                </button>
              )}
              <Link to={backTo} className="fixer-call__btn">
                Back to {role === "user" ? "my appointment" : "appointments"}
              </Link>
            </div>
          </div>
        )}

        {(step === "lobby" || step === "joining") && pass && (
          <div className="fixer-call__lobby">
            <p className="fixer-call__note">
              Check your camera and microphone, then join. {role === "user" ? "Your technician will join you." : ""}
            </p>
            <PreJoin
              defaults={{ username: pass.name, videoEnabled: true, audioEnabled: true }}
              joinLabel={step === "joining" ? "Joining…" : "Join call"}
              micLabel="Microphone"
              camLabel="Camera"
              onSubmit={join}
              onError={() => setProblem({ message: MEDIA_HELP, code: "MEDIA" })}
            />
            {problem?.code === "MEDIA" && <p className="fixer-call__warn" role="alert">{problem.message}</p>}
          </div>
        )}

        {step === "call" && pass && (
          <LiveKitRoom
            className="fixer-call__room"
            serverUrl={pass.url}
            token={pass.token}
            connect
            video={choices?.videoEnabled ? { deviceId: choices.videoDeviceId || undefined } : false}
            audio={choices?.audioEnabled ? { deviceId: choices.audioDeviceId || undefined } : false}
            onDisconnected={() => setStep("left")}
            onMediaDeviceFailure={() => setProblem({ message: MEDIA_HELP, code: "MEDIA" })}
            onError={(err) => {
              setProblem({ message: err?.message || "The call dropped. Check your connection and rejoin.", code: "DROPPED" });
              setStep("left");
            }}>
            <VideoConference />
          </LiveKitRoom>
        )}

        {step === "left" && (
          <div className="fixer-call__card" role="status">
            <h2>You've left the call</h2>
            {problem?.code === "DROPPED" && <p>{problem.message}</p>}
            <div className="fixer-call__actions">
              <button type="button" className="fixer-call__btn primary" onClick={check}>
                Rejoin
              </button>
              <button type="button" className="fixer-call__btn" onClick={() => navigate(backTo)}>
                Done
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
