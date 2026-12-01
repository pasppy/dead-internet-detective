/**
 * Pure virtual filesystem & terminal command simulator.
 * Never touches the real OS or browser File System Access API.
 */

export function normalizePath(path, cwd = '/home/investigator') {
  if (!path || path === '.') return cwd;
  let target = path.trim();
  if (target === '~') return '/home/investigator';
  if (target.startsWith('~/')) {
    target = '/home/investigator/' + target.slice(2);
  }
  const combined = target.startsWith('/') ? target : `${cwd === '/' ? '' : cwd}/${target}`;
  const parts = combined.split('/').filter(Boolean);
  const stack = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return '/' + stack.join('/');
}

function deepMergeTrees(target, layer) {
  if (!layer || typeof layer !== 'object') return target;
  for (const [key, val] of Object.entries(layer)) {
    if (
      val &&
      val.type === 'dir' &&
      target[key] &&
      target[key].type === 'dir'
    ) {
      target[key] = {
        ...target[key],
        ...val,
        children: deepMergeTrees({ ...(target[key].children || {}) }, val.children || {}),
      };
    } else {
      target[key] = val && val.type === 'dir'
        ? { ...val, children: deepMergeTrees({}, val.children || {}) }
        : { ...val };
    }
  }
  return target;
}

export function buildVirtualFilesystem(fsLayers = []) {
  const root = {
    type: 'dir',
    name: '/',
    permissions: 'drwxr-xr-x',
    owner: 'root',
    modified: '2009-11-14 23:59',
    children: {
      home: {
        type: 'dir',
        name: 'home',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        modified: '2026-12-01 18:00',
        children: {
          investigator: {
            type: 'dir',
            name: 'investigator',
            permissions: 'drwx------',
            owner: 'investigator',
            modified: '2026-12-01 18:30',
            children: {
              'README.txt': {
                type: 'file',
                name: 'README.txt',
                kind: 'text',
                size: '418 B',
                owner: 'investigator',
                permissions: '-rw-r--r--',
                modified: '2026-12-01 18:30',
                content:
                  'CASE WORKSTATION // DEAD INTERNET DETECTIVE\n' +
                  '------------------------------------------\n' +
                  'Mounted read-only forensic mirror at: /srv/nexus\n' +
                  'Use File Explorer or Terminal commands (ls, cd, cat, grep, find) to inspect files.\n' +
                  'Hint: Hidden files and directories start with a dot (use ls -a).\n',
              },
            },
          },
        },
      },
      srv: {
        type: 'dir',
        name: 'srv',
        permissions: 'drwxr-xr-x',
        owner: 'root',
        modified: '2009-11-14 23:59',
        children: {
          nexus: {
            type: 'dir',
            name: 'nexus',
            permissions: 'drwxr-xr-x',
            owner: 'sysadmin',
            modified: '2009-11-14 23:59',
            children: {},
          },
        },
      },
    },
  };

  for (const layer of fsLayers) {
    root.children = deepMergeTrees(root.children, layer);
  }
  return root;
}

export function getNodeAtPath(root, absPath) {
  const norm = normalizePath(absPath, '/');
  if (norm === '/') return root;
  const parts = norm.split('/').filter(Boolean);
  let current = root;
  for (const part of parts) {
    if (!current || current.type !== 'dir' || !current.children?.[part]) {
      return null;
    }
    current = current.children[part];
  }
  return current;
}

export function listDirectory(root, absPath, showHidden = false) {
  const node = getNodeAtPath(root, absPath);
  if (!node || node.type !== 'dir') return null;
  const entries = Object.entries(node.children || {})
    .filter(([name]) => showHidden || !name.startsWith('.'))
    .map(([name, item]) => ({ ...item, name }))
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  return entries;
}

export function searchFiles(root, query, startPath = '/') {
  const results = [];
  const q = String(query || '').toLowerCase();
  if (!q) return results;

  function walk(node, currentPath) {
    if (!node) return;
    if (node.type === 'dir') {
      for (const [name, child] of Object.entries(node.children || {})) {
        const nextPath = currentPath === '/' ? `/${name}` : `${currentPath}/${name}`;
        if (name.toLowerCase().includes(q)) {
          results.push({ path: nextPath, node: child, matchType: 'name' });
        }
        walk(child, nextPath);
      }
    } else if (node.content && !node.locked && node.content.toLowerCase().includes(q)) {
      results.push({ path: currentPath, node, matchType: 'content' });
    }
  }

  const startNode = getNodeAtPath(root, startPath);
  if (startNode) walk(startNode, normalizePath(startPath, '/'));
  return results;
}

/**
 * Executes a simulated shell command against the virtual filesystem.
 * Supported commands: help, ls, cd, pwd, cat, clear, grep, find, whoami, history, unlock
 */
export function executeTerminalCommand({
  rawInput,
  cwd,
  root,
  unlockedFiles = [],
  history = [],
}) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return { output: '', cwd, clear: false, discoveredEvidenceIds: [], unlockedFilePath: null };
  }

  // Parse arguments respecting quotes
  const tokens = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = regex.exec(trimmed)) !== null) {
    tokens.push(m[1] ?? m[2] ?? m[3]);
  }

  const cmd = tokens[0];
  const args = tokens.slice(1);
  const unlockedSet = new Set(unlockedFiles);
  const discoveredEvidenceIds = [];

  if (cmd === 'clear') {
    return { output: '', cwd, clear: true, discoveredEvidenceIds, unlockedFilePath: null };
  }

  if (cmd === 'help') {
    return {
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: null,
      output: [
        'AVAILABLE COMMANDS:',
        '  help                 Show this command reference',
        '  ls [-a] [-l] [path]  List directory contents (-a shows hidden files)',
        '  cd <path>            Change working directory',
        '  pwd                  Print working directory',
        '  cat <file>           Display file contents',
        '  grep <term> [path]   Search text inside accessible files',
        '  find [path] [name]   Find files and directories recursively',
        '  unlock <file> <pass> Unlock an encrypted file with a passphrase',
        '  whoami               Display current investigator identity',
        '  history              Show previous commands',
        '  clear                Clear terminal output',
      ].join('\n'),
    };
  }

  if (cmd === 'whoami') {
    return { output: 'investigator (forensic-session-2026)', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
  }

  if (cmd === 'pwd') {
    return { output: cwd, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
  }

  if (cmd === 'history') {
    const lines = history.map((entry, idx) => `${String(idx + 1).padStart(3, ' ')}  ${entry}`);
    return {
      output: lines.length ? lines.join('\n') : '(history is empty)',
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: null,
    };
  }

  if (cmd === 'cd') {
    const target = args[0] || '/home/investigator';
    const nextPath = normalizePath(target, cwd);
    const node = getNodeAtPath(root, nextPath);
    if (!node) {
      return { output: `cd: ${target}: No such file or directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (node.type !== 'dir') {
      return { output: `cd: ${target}: Not a directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    return { output: '', cwd: nextPath, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
  }

  if (cmd === 'ls') {
    let showHidden = false;
    let longFmt = false;
    let targetArg = null;
    for (const a of args) {
      if (a.startsWith('-')) {
        if (a.includes('a')) showHidden = true;
        if (a.includes('l')) longFmt = true;
      } else {
        targetArg = a;
      }
    }
    const targetPath = targetArg ? normalizePath(targetArg, cwd) : cwd;
    const node = getNodeAtPath(root, targetPath);
    if (!node) {
      return { output: `ls: cannot access '${targetArg}': No such file or directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (node.type !== 'dir') {
      return {
        output: longFmt
          ? `${node.permissions || '-rw-r--r--'}  ${node.owner || 'nexus'}  ${node.size || '0 B'}  ${node.modified || ''}  ${node.name}`
          : node.name,
        cwd,
        clear: false,
        discoveredEvidenceIds,
        unlockedFilePath: null,
      };
    }
    const entries = listDirectory(root, targetPath, showHidden) || [];
    if (entries.length === 0) {
      return { output: '(empty directory)', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const output = entries
      .map((entry) => {
        const displayName = entry.type === 'dir' ? `${entry.name}/` : entry.name;
        if (!longFmt) return displayName;
        const lockTag = entry.locked && !unlockedSet.has(normalizePath(entry.name, targetPath)) ? ' [LOCKED]' : '';
        return `${entry.permissions || (entry.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--')}  ${(entry.owner || 'nexus').padEnd(10)}  ${(entry.size || '-').padEnd(8)}  ${(entry.modified || '').padEnd(16)}  ${displayName}${lockTag}`;
      })
      .join('\n');
    return { output, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
  }

  if (cmd === 'cat') {
    if (!args[0]) {
      return { output: 'cat: missing file operand. Usage: cat <filename>', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const targetPath = normalizePath(args[0], cwd);
    const node = getNodeAtPath(root, targetPath);
    if (!node) {
      return { output: `cat: ${args[0]}: No such file or directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (node.type === 'dir') {
      return { output: `cat: ${args[0]}: Is a directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (node.locked && !unlockedSet.has(targetPath)) {
      return {
        output: `[ACCESS DENIED] ${args[0]} is encrypted.\nHint: ${node.unlockHint || 'Locate the passphrase and run: unlock <file> <passphrase>'}`,
        cwd,
        clear: false,
        discoveredEvidenceIds,
        unlockedFilePath: null,
      };
    }
    if (node.evidenceId) discoveredEvidenceIds.push(node.evidenceId);
    if (node.kind === 'image') {
      return {
        output: `[BINARY IMAGE: ${node.name} | ${node.size}]\nMetadata:\n${node.metadataText || '(none)'}\n\nOpen this file in File Explorer to inspect the visual diagram.`,
        cwd,
        clear: false,
        discoveredEvidenceIds,
        unlockedFilePath: null,
      };
    }
    return {
      output: node.content || '',
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: null,
    };
  }

  if (cmd === 'unlock') {
    if (args.length < 2) {
      return { output: 'Usage: unlock <file> <passphrase>', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const targetPath = normalizePath(args[0], cwd);
    const pass = args[1];
    const node = getNodeAtPath(root, targetPath);
    if (!node || node.type === 'dir') {
      return { output: `unlock: ${args[0]}: File not found`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (!node.locked || unlockedSet.has(targetPath)) {
      return { output: `${args[0]} is already unlocked.`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const accepted = (node.acceptedPasswords || [node.password]).map((p) => String(p).toLowerCase());
    if (!accepted.includes(pass.trim().toLowerCase())) {
      return { output: 'unlock: Incorrect passphrase.', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    if (node.evidenceId) discoveredEvidenceIds.push(node.evidenceId);
    return {
      output: `[DECRYPTED] ${targetPath} unlocked. Run 'cat ${args[0]}' to inspect contents.`,
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: targetPath,
    };
  }

  if (cmd === 'grep') {
    if (!args[0]) {
      return { output: 'Usage: grep <pattern> [path]', cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const term = args[0];
    const searchRootPath = args[1] ? normalizePath(args[1], cwd) : cwd;
    const startNode = getNodeAtPath(root, searchRootPath);
    if (!startNode) {
      return { output: `grep: ${args[1]}: No such file or directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }

    const matches = [];
    const termLower = term.toLowerCase();

    function scanNode(node, path) {
      if (node.type === 'dir') {
        for (const [name, child] of Object.entries(node.children || {})) {
          scanNode(child, path === '/' ? `/${name}` : `${path}/${name}`);
        }
      } else if (node.content && (!node.locked || unlockedSet.has(path))) {
        const lines = node.content.split('\n');
        lines.forEach((line, i) => {
          if (line.toLowerCase().includes(termLower)) {
            matches.push(`${path}:${i + 1}: ${line}`);
          }
        });
      }
    }

    scanNode(startNode, searchRootPath);
    return {
      output: matches.length ? matches.join('\n') : `(no matches for "${term}")`,
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: null,
    };
  }

  if (cmd === 'find') {
    let targetPath = cwd;
    let pattern = '';
    if (args[0]) {
      if (args[0].startsWith('/') || args[0].startsWith('.')) {
        targetPath = normalizePath(args[0], cwd);
        pattern = args[1] || '';
      } else {
        pattern = args[0];
      }
    }
    const startNode = getNodeAtPath(root, targetPath);
    if (!startNode) {
      return { output: `find: '${targetPath}': No such file or directory`, cwd, clear: false, discoveredEvidenceIds, unlockedFilePath: null };
    }
    const results = [];
    const patLower = pattern.toLowerCase();

    function walk(node, path) {
      if (!patLower || path.toLowerCase().includes(patLower)) {
        results.push(node.type === 'dir' && path !== '/' ? `${path}/` : path);
      }
      if (node.type === 'dir') {
        for (const [name, child] of Object.entries(node.children || {})) {
          walk(child, path === '/' ? `/${name}` : `${path}/${name}`);
        }
      }
    }

    walk(startNode, targetPath);
    return {
      output: results.length ? results.join('\n') : '(no matching paths)',
      cwd,
      clear: false,
      discoveredEvidenceIds,
      unlockedFilePath: null,
    };
  }

  return {
    output: `${cmd}: command not found. Type 'help' for supported commands.`,
    cwd,
    clear: false,
    discoveredEvidenceIds,
    unlockedFilePath: null,
  };
}
