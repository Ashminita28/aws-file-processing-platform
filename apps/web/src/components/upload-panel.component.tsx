import { useState, type ChangeEvent, type DragEvent } from "react";
import { ACCEPTED_FILE_LABEL, ACCEPTED_FILE_TYPES, MAX_UPLOAD_LABEL, UPLOAD_STATE } from "../constants/upload.constants.js";
import type { UploadPanelProps } from "../types/component.types.js";

export const UploadPanel = ({ uploads, onSelect, onDismiss }: UploadPanelProps) => {
  const [dragging, setDragging] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSelect(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    onSelect(Array.from(event.dataTransfer.files));
  };

  return (
    <section className="card">
      <label
        className={`dropzone${dragging ? " dropzone--active" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input type="file" accept={ACCEPTED_FILE_TYPES} multiple onChange={handleChange} />
        <span className="dropzone__icon" aria-hidden="true">
          ⇪
        </span>
        <span className="dropzone__title">Drop files here or click to choose</span>
        <span className="dropzone__hint">
          {ACCEPTED_FILE_LABEL} · up to {MAX_UPLOAD_LABEL}
        </span>
      </label>

      {uploads.length > 0 && (
        <ul className="uploads">
          {uploads.map((item) => (
            <li key={item.id} className={`upload upload--${item.state}`}>
              <span className="upload__name" title={item.fileName}>
                {item.fileName}
              </span>
              {item.state === UPLOAD_STATE.error ? (
                <span className="upload__error">{item.error}</span>
              ) : (
                <span className="upload__progress">
                  <progress max={100} value={item.percent} />
                  <span className="upload__percent">{item.percent}%</span>
                </span>
              )}
              {item.state !== UPLOAD_STATE.uploading && (
                <button type="button" className="button button--ghost" onClick={() => onDismiss(item.id)}>
                  Dismiss
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
