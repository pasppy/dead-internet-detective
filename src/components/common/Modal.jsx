import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native <dialog> modal following baseline modern web guidance.
 */
export function Modal({ open, onClose, title, children, maxWidthClass = 'max-w-lg' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (onClose) onClose();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`w-[92vw] ${maxWidthClass} retro-bevel bg-[#182020] text-[#d8e2dc] overflow-hidden`}
    >
      <div className="flex items-center justify-between px-3 py-2 bg-[#1d3530] border-b border-[#0a0d0d]">
        <h1 id={titleId} className="text-sm font-semibold tracking-wide text-[#e5efe9]">
          {title}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="retro-btn w-6 h-6 flex items-center justify-center text-xs cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-4 overflow-y-auto max-h-[78vh]">{children}</div>
    </dialog>
  );
}
