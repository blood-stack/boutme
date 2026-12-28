export const categories = { Featured: 0, AI: 1, Bloodstack: 2, Web: 4, Linux: 8, Education: 16 }
const { AI, Bloodstack, Web, Linux, Education } = categories

export const collection = {
  slug: 'bloodstack', name: 'Bloodstack', repo: 'blood-stack/bloodstack-site',
  purpose: 'Native Linux tools and browser experiments built with Blood.'
}

export const projects = [
  {
    slug: 'job-search-ops', name: 'job-search-ops', mask: AI, tech: 'TypeScript · OpenClaw · SQLite',
    purpose: 'Turn job alerts into application drafts for human review.',
    evidence: 'Replayable fixtures test duplicate alerts and retries. Each draft draws from approved résumé bullets and stays attached to its job thread.',
    steps: [
      'Inbox    Two alerts for the same developer role, both pointing to posting 42.',
      'Review   One SQLite record for posting 42. A replay keeps the same review thread.',
      'Draft    Match the TypeScript requirement to an approved project. Leave unsupported skills out.'
    ]
  },
  {
    slug: 'track-codex-sessions', name: 'Codex Time', mask: AI | Linux, tech: 'Python · systemd',
    purpose: 'Find where Codex spent time and resume a session from the terminal.',
    evidence: 'A background service subtracts blocking waits from session time. Reports distinguish observed usage across resets from the current allowance.',
    steps: [
      '09:00   Start a session and work for 12 minutes.',
      '09:12   Pause for approval. The next 4 minutes count as waiting.',
      '09:16   Resume for 5 minutes. The report counts 17 minutes of work over 21 minutes.'
    ]
  },
  {
    slug: 'quotarev', name: 'quotarev', mask: AI | Linux, tech: 'Rust · SQLite',
    purpose: 'Compare remaining AI coding quotas and burn rates in one terminal.',
    evidence: 'The dashboard draws cached results while a worker refreshes usage. Golden tests compare the Rust output against the original Python tool.',
    image: 'docs/screenshots/dashboard.png', alt: 'Quota, reset and burn rates for test subscriptions'
  },
  {
    slug: 'fondly', name: 'Fondly', mask: Linux, tech: 'Rust · Vulkan · X11',
    purpose: 'Browse a Linux photo folder and inspect images without importing a library.',
    evidence: 'Folder tiles build mosaics from their contents. The same browser can take over GTK file selection for Chrome.',
    image: 'docs/screenshots/grid.jpg', alt: 'Photo grid with folder mosaics and selected files'
  },
  {
    slug: 'ranger-tui', name: 'ranger-tui', mask: Linux, tech: 'TypeScript · OpenTUI · Bun',
    purpose: 'Navigate files with existing ranger key bindings in a new terminal UI.',
    evidence: 'The config reader follows sourced files and checks for unreachable bindings. The layout adapts to the number of terminal columns.',
    steps: [
      '52 columns    [ files ]',
      '80 columns    [ files ] [ preview ]',
      '120 columns   [ parent ] [ files ] [ preview ]'
    ]
  },
  {
    slug: 'nextjs-chess-analytics', name: 'Chess Analytics', mask: Web, tech: 'Next.js · TypeScript · chess.js',
    purpose: 'Replay Chess.com games and trace rating changes.',
    evidence: 'An import pipeline turns PGN exports into static JSON. Move navigation tracks the material balance throughout a game.',
    steps: [
      '1. e4 e5      Both sides advance their king pawn. Material is even.',
      '2. Nf3 Nc6    White attacks e5. Black defends with a knight.',
      '3. Nxe5       White takes the pawn. White leads by one pawn.',
      '3... Nxe5     Black takes the knight. Black leads by two points.'
    ]
  },
  {
    slug: 'spotify-library-intelligence-dashboard', name: 'Spotify Library', mask: Web, tech: 'Django · PostgreSQL · D3.js',
    purpose: 'Explore a saved library by artist, genre and audio features.',
    evidence: 'Django manages Spotify token refresh and stores listening history. D3 groups artists inside genre bars and plots pairs of audio features.',
    steps: [
      'By genre    Jazz ▰▰▰▰▰▰ 6    Folk ▰▰▰▰ 4',
      'Jazz        Trio ▰▰▰▰ 4    Quartet ▰▰ 2',
      'Folk        Solo ▰▰▰ 3    Duo ▰ 1'
    ]
  },
  {
    slug: 'sliding-window', name: 'Sliding Window', mask: Education | Web, tech: 'Next.js · TypeScript · React',
    purpose: 'Teach sliding-window algorithms one update at a time.',
    evidence: 'Typed lessons pair student exercises with presenter notes. Slide URLs let a class resume at the same trace.',
    steps: [
      '[2 1 5] 1 3    Sum = 8. Start with three numbers.',
      '2 [1 5 1] 3    Sum = 7. Drop 2 and add 1.',
      '2 1 [5 1 3]    Sum = 9. Drop 1 and add 3. This window wins.'
    ]
  },
  {
    slug: 'bitty', name: 'Bitty', mask: Bloodstack | Linux, tech: 'Blood · X11 · Xft',
    purpose: 'Tile independent terminal sessions in a clockwise spiral.',
    evidence: 'Each split halves the remaining space. When a tile would shrink below 24 columns or eight rows, remaining shells share the last rectangle.',
    demo: '#bitty', action: 'Try the tiling playground'
  },
  {
    slug: 'banger', name: 'Banger', mask: Bloodstack | Linux, tech: 'Blood · Kitty graphics',
    purpose: 'Use ranger bindings in a terminal or a graphical photo grid.',
    evidence: 'Both interfaces share a command engine that returns file operations as data. Tests exercise deletion and rename rules without touching a real directory.',
    image: 'assets/image-preview.png', alt: 'Three terminal columns with an inline photo preview'
  },
  {
    slug: 'bond', name: 'Bond', mask: Bloodstack | Linux, tech: 'Blood · Vulkan · BC7',
    purpose: 'Zoom through a collection of photos without decoding on every step.',
    evidence: 'The prototype stores multiple resolutions in GPU-readable BC7 format. A zoom changes resolution by selecting another mip level.',
    image: 'assets/spike-bc7.png', alt: 'BC7 rendering prototype displaying 600 image tiles'
  },
  {
    slug: 'bssh', name: 'BSSH', mask: Bloodstack | Linux, tech: 'Blood · Kotlin · Android',
    purpose: 'Reconnect a phone to the same Linux shell after a network drop.',
    evidence: 'A desktop daemon owns each pseudoterminal. Client IDs and input sequence numbers prevent a reconnect from replaying a command.',
    image: 'assets/bssh-list-attach.png', alt: 'A listed session and the attached Fish shell side by side'
  },
  {
    slug: 'beam', name: 'Beam', mask: Bloodstack | Linux, tech: 'Blood · X11',
    purpose: 'Prototype the effects of a Linux window compositor.',
    evidence: 'The desktop model separates background opacity from text. Try shadows, inactive-window dimming and rounded corners here.',
    demo: '#beam', action: 'Adjust window effects'
  },
  {
    slug: 'bps', name: 'BPS', mask: Bloodstack | Linux, tech: 'Blood · Linux',
    purpose: 'Inspect processes in a keyboard-driven system monitor.',
    evidence: 'Process groups expand into individual PIDs. The portfolio adapts the panel layout to show live browser frame times and page load.',
    demo: '#bps', action: 'Open live metrics'
  }
].map(p => ({
  ...p,
  repo: (p.mask & Bloodstack ? 'blood-stack/' : 'Kevin-Mok/') + p.slug,
  labels: Object.keys(categories).filter(name => p.mask & categories[name])
}))

export function filterProjects(api, query, category) {
  const term = query.trim()
  if (!category && !term) return [collection, ...projects.filter(p => !(p.mask & Bloodstack))]
  return projects.filter(p => api.matches([p.name, p.slug, p.tech, p.purpose, ...p.labels].join(' '), term, p.mask, category))
}
