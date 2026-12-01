import React from 'react';
import { ExternalLink, Code2, User } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export const AUTHOR_INFO = {
  name: 'pasppy',
  githubUrl: 'https://github.com/pasppy/dead-internet-detective',
  linkedinUrl: 'https://www.linkedin.com/in/pasppy/',
};

export function AuthorFooterBar() {
  return (
    <div className="px-4 py-2 bg-[#111616] border-t border-[#283431] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#8ea198]">
      <span>
        Created by <strong className="text-[#dce6e0] font-semibold">{AUTHOR_INFO.name}</strong>
      </span>
      <div className="flex items-center gap-3">
        <a
          href={AUTHOR_INFO.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#8ecae6] hover:text-[#bfe6f7] hover:underline"
        >
          <Code2 className="w-3 h-3" />
          <span>GitHub</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-75" />
        </a>
        <span className="text-[#3e4e4a]">|</span>
        <a
          href={AUTHOR_INFO.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#95d5b2] hover:text-[#c7f0dc] hover:underline"
        >
          <User className="w-3 h-3" />
          <span>LinkedIn</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-75" />
        </a>
      </div>
    </div>
  );
}

export function CreditsModal({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="CREDITS // DEAD INTERNET DETECTIVE">
      <div className="space-y-4 text-xs leading-relaxed text-[#c6d6ce]">
        <div>
          <p className="font-bold text-[#95d5b2] text-sm">Dead Internet Detective</p>
          <p className="mt-1">
            A browser-based digital archaeology mystery built with React, Vite, Tailwind CSS,
            Lucide icons, procedural Web Audio synthesis, and LocalStorage persistence.
          </p>
        </div>

        <div className="p-3 bg-[#111717] border border-[#2d3b37] space-y-2">
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#d4a373]">
            Developer
          </div>
          <div className="text-sm font-semibold text-[#edf5f0]">{AUTHOR_INFO.name}</div>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={AUTHOR_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn px-2.5 py-1 text-xs inline-flex items-center gap-1.5 text-[#9ad5f0]"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <a
              href={AUTHOR_INFO.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn px-2.5 py-1 text-xs inline-flex items-center gap-1.5 text-[#a3e0bf]"
            >
              <User className="w-3.5 h-3.5" />
              <span>LinkedIn Profile</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          </div>
        </div>

        <p className="text-[#94a89f]">
          All websites, emails, servers, logs, and organizations in this game are fictional and
          execute purely inside a client-side sandbox.
        </p>

        <div className="flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  );
}
