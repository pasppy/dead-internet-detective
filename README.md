# Dead Internet Detective

A locally runnable browser-based mystery investigation game set inside a simulated early-2000s forensic desktop. Investigate an abandoned 2009 software company (`nexus-systems.local`), inspect archived pages, HTML source code, emails, forums, virtual filesystems, and terminal logs across five interconnected chapters.

## Tech Stack

- **React** + **Vite** (JavaScript)
- **Tailwind CSS**
- **Lucide React**
- **Web Audio API** (procedural retro sound effects & optional ambient hum)
- **LocalStorage** (automatic save/resume progress)
- **Static JSON** chapter definitions (`src/game/data/chapters/`)

No backend servers, databases, authentication, or external APIs are required.

## Installation & Running

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

### Additional Scripts

- **Run game engine & full-playthrough tests:**
  ```bash
  npm test
  ```
- **Create production build:**
  ```bash
  npm run build
  ```

## Gameplay Features

- **NetArchive Browser**: Multi-tab simulated browser with address bar, history navigation, bookmarks, retro web pages, custom error pages, and a split-pane **Source Inspector** with search and comment highlighting.
- **NexusMail Client**: Inbox, Sent, Drafts, and Recovered Trash folders with timestamps, search, and interactive attachments.
- **Virtual File Explorer**: Simulated filesystem (`/srv/nexus`) with hidden dotfiles toggle, metadata timestamps, schematic image inspection, search, and passphrase-protected decryption.
- **Forensic Terminal**: Safe in-browser shell supporting `help`, `ls`, `cd`, `pwd`, `cat`, `clear`, `grep`, `find`, `whoami`, `history`, and `unlock`.
- **Evidence Board**: Draggable evidence cards with interactive connection linking and relationship validation.
- **Investigation Notebook**: Persistent field notes, open questions tracker, chapter objectives checklist, and an offline **Hex / Base64 Forensic Decoder**.
- **5 Chapters & 4 Endings**: Progressive chapter unlocking, 3-tier non-spoilery hints, and 4 endings including a secret **Hidden Truth** ending unlocked by discovering all optional bonus clues.

## Author

**pasppy**

- GitHub Repository: https://github.com/pasppy/dead-internet-detective
- LinkedIn: https://www.linkedin.com/in/pasppy/
