import React from 'react';

export function Tooltip({ text, children }) {
  return (
    <span title={text} className="inline-flex items-center">
      {children}
    </span>
  );
}
