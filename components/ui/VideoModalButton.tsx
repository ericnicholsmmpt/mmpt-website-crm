"use client";

import { useRef, useState } from "react";

export default function VideoModalButton({ hero = false }: { hero?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const title = "Baseball Movement Assessment";
  const src = "/videos/assessment-video.mp4";

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={hero ? "assessment-watch" : "assessment-watch pill"}
        onClick={() => {
          setFailed(false);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <span className="play-icon">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
            <path fill="currentColor" d="M3 1.9Q3 .6 4.3 1.3L15 8 4.3 14.7Q3 15.4 3 14.1Z" />
          </svg>
        </span>
        Watch our assessment <span className="runtime">0:53</span>
      </button>
      <dialog
        ref={dialog}
        className="assessment-dialog"
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="assessment-bar">
          <strong>{title}</strong>
          <button type="button" aria-label="Close video" onClick={() => dialog.current?.close()}>×</button>
        </div>
        {open && (failed ? (
          <p role="alert" className="p-4">
            Playback failed. <a className="underline" href={src}>Open the video directly</a>
          </p>
        ) : (
          <video aria-label={title} src={src} controls autoPlay playsInline onError={() => setFailed(true)}>
            <track kind="captions" src="/videos/assessment.en.vtt" srcLang="en" label="English" />
          </video>
        ))}
      </dialog>
    </>
  );
}
