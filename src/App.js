import React, { useState, useEffect, useRef } from "react";

const beepSound =
  "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"; // >1 sec sound

function App() {
  const [breakLength, setBreakLength] = useState(5); // minutes
  const [sessionLength, setSessionLength] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [timerLabel, setTimerLabel] = useState("Session");
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef(null);
  const audioRef = useRef(null);

  // Format seconds to mm:ss
  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Start or pause the timer
  const handleStartStop = () => {
    if (isRunning) {
      clearInterval(intervalRef.current);
      setIsRunning(false);
    } else {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === 0) {
            audioRef.current.play();
            if (timerLabel === "Session") {
              setTimerLabel("Break");
              return breakLength * 60;
            } else {
              setTimerLabel("Session");
              return sessionLength * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // Reset everything
  const handleReset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setBreakLength(5);
    setSessionLength(25);
    setTimerLabel("Session");
    setTimeLeft(25 * 60);
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  };

  // Adjust break length
  const changeBreak = (amount) => {
    if (isRunning) return;
    setBreakLength((prev) => {
      const newVal = prev + amount;
      if (newVal < 1 || newVal > 60) return prev;
      if (timerLabel === "Break") setTimeLeft(newVal * 60);
      return newVal;
    });
  };

  // Adjust session length
  const changeSession = (amount) => {
    if (isRunning) return;
    setSessionLength((prev) => {
      const newVal = prev + amount;
      if (newVal < 1 || newVal > 60) return prev;
      if (timerLabel === "Session") setTimeLeft(newVal * 60);
      return newVal;
    });
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <div className="app">
      <h1>25 + 5 Clock</h1>

      <div className="length-controls">
        <div className="length-control">
          <div id="break-label">Break Length</div>
          <button id="break-decrement" onClick={() => changeBreak(-1)}>
            -
          </button>
          <div id="break-length">{breakLength}</div>
          <button id="break-increment" onClick={() => changeBreak(1)}>
            +
          </button>
        </div>

        <div className="length-control">
          <div id="session-label">Session Length</div>
          <button id="session-decrement" onClick={() => changeSession(-1)}>
            -
          </button>
          <div id="session-length">{sessionLength}</div>
          <button id="session-increment" onClick={() => changeSession(1)}>
            +
          </button>
        </div>
      </div>

      <div className="timer">
        <div id="timer-label">{timerLabel}</div>
        <div id="time-left">{formatTime(timeLeft)}</div>
      </div>

      <div className="controls">
        <button id="start_stop" onClick={handleStartStop}>
          {isRunning ? "Pause" : "Start"}
        </button>
        <button id="reset" onClick={handleReset}>
          Reset
        </button>
      </div>

      <audio
        id="beep"
        preload="auto"
        src={beepSound}
        ref={audioRef}
        type="audio/ogg"
      />
    </div>
  );
}

export default App;
