import React, { useEffect, useRef, useState } from "react";
import { Play, Square, Check } from "lucide-react";
import {
  kingOptions,
  kingChoice,
  chooseKing,
  kingURL,
  getVolume,
} from "./sound.js";

export default function KingSounds({ back }) {
  const [choice, select] = useState(kingChoice);
  const [playing, setPlaying] = useState(null);
  const [error, setError] = useState(false);
  const current = useRef(null);
  function stop() {
    current.current?.pause();
    current.current = null;
  }
  useEffect(() => () => stop(), []);
  function preview(id) {
    stop();
    setError(false);
    if (playing === id) {
      setPlaying(null);
      return;
    }
    const audio = new Audio(kingURL(id));
    current.current = audio;
    audio.volume = (0.21 * (getVolume("game") || 60)) / 100;
    setPlaying(id);
    audio.onended = () => {
      if (current.current === audio) setPlaying(null);
    };
    audio.play().catch(() => {
      if (current.current === audio) {
        setError(true);
        setPlaying(null);
      }
    });
  }
  return (
    <div className="king-picker">
      <h2>King capture</h2>
      <p>Play a sample, then select the sound you want.</p>
      <div className="king-list">
        {Object.entries(kingOptions).map(([id, name]) => (
          <div key={id} className="king-item" data-selected={choice === id}>
            <button
              className="audition"
              aria-label={(playing === id ? "Stop " : "Play ") + name}
              onClick={() => preview(id)}
            >
              {playing === id ? (
                <Square fill="currentColor" />
              ) : (
                <Play fill="currentColor" />
              )}
            </button>
            <label>
              <input
                type="radio"
                name="kingSound"
                checked={choice === id}
                onChange={() => select(id)}
              />
              {name}
            </label>
          </div>
        ))}
      </div>
      {error && <p role="alert">Couldn’t play this sample. Try again.</p>}
      <button
        className="option primary"
        onClick={() => {
          chooseKing(choice);
          back();
        }}
      >
        <Check />
        Use selected sound
      </button>
      <button className="option" onClick={back}>
        Back to settings
      </button>
    </div>
  );
}
