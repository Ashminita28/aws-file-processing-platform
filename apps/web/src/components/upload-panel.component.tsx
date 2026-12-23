import type { ChangeEvent } from "react";
import { ACCEPTED_FILE_TYPES, UPLOAD_STATE } from "../constants/upload.constants.js";
import type { UploadPanelProps } from "../types/component.types.js";

export const UploadPanel = ({ uploads, onSelect, onDismiss }: UploadPanelProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSelect(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  return (
    <section className="panel">
      <label className="file-picker">
        <input type="file" accept={ACCEPTED_FILE_TYPES} multiple onChange={handleChange} />
        <span>Choose PNG, JPG or PDF files</span>
      </label>

      {uploads.length > 0 && (
        <ul className="uploads">
          {uploads.map((item) => (
            <li key={item.id} className={`upload upload--${item.state}`}>
              <span className="upload__name">{item.fileName}</span>
              {item.state === UPLOAD_STATE.error ? (
                <span className="upload__error">{item.error}</span>
              ) : (
                <progress max={100} value={item.percent} />
              )}
              {item.state !== UPLOAD_STATE.uploading && (
                <button type="button" className="link" onClick={() => onDismiss(item.id)}>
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
