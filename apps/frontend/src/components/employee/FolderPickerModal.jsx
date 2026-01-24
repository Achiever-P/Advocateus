// components/FolderPickerModal.jsx
import { useState } from 'react';

export default function FolderPickerModal({
  isOpen,
  fileName,
  folders,
  onSelect,
  onClose,
}) {
  const [selected, setSelected] = useState('');

  // don’t render anything until we’re “open”
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>Save "{fileName}" to…</h2>
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          <option value="">Select a folder</option>
          {folders.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <button onClick={() => onSelect(selected)} disabled={!selected}>
          Save
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
