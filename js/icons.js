// 24'lük çizgi ikonlar
const icon = (() => {
  const P = {
    sun: '<circle cx="12" cy="13" r="4"/><path d="M12 3v2.5M4.9 6l1.8 1.8M19.1 6l-1.8 1.8M2.5 13H5M19 13h2.5M4 20h16"/>',
    rain: '<path d="M7 15a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.6 1.1A3.5 3.5 0 0 1 17 15M9 17.5 8 20M13 17.5l-1 2.5M17 18l-.8 2"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
    on: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    off: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
    shelf: '<path d="M3 20h18M7 20c-2-2-3-3.5-3-5.5S5.5 11 5.5 9.5V8h5v1.5c0 1.5 1.5 3 1.5 5S11 18 9 20M15 20v-9h5v9M15 14h5"/>',
    undo: '<path d="M8.5 5 4 9.5 8.5 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/>',
    smooth: '<path d="M3 8c3-5 5 5 9 0s6 5 9 0M3 16h18"/>',
    reset: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3.5V7.5h-4"/>',
    fire: '<path d="M12 3c.5 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.5 2-4.5.3 1.5 1 2.3 2 2.5C10 9 10.5 5.5 12 3z"/>',
    order: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5"/>',
    brush: '<path d="M20 4c-5 2-8.5 5.5-10.5 9l2.5 2.5C15.5 13.5 18 9 20 4zM9 13.5c-3 0-3 3-5 5.5 3.5 1 7.5 0 7.5-3"/>',
    band: '<path d="M7 4c-3 5-3 11 0 16h10c3-5 3-11 0-16zM5 10h14M5 14h14"/>',
    fill: '<path d="m11 4 8 8-6.5 6.5a2 2 0 0 1-3 0l-5-5a2 2 0 0 1 0-3zM5 12h13.5M21 15.5c1 1.5 1.5 2.3 1.5 3a1.5 1.5 0 0 1-3 0c0-.7.5-1.5 1.5-3z"/>',
    spin: '<path d="M4 12c0-2 3.5-3.5 8-3.5s8 1.5 8 3.5-3.5 3.5-8 3.5H9M11.5 12.5l-3 3 3 3"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    g0: '<circle cx="12" cy="12" r="7.5"/>',
    g1: '<circle cx="12" cy="12" r="7.5"/><path d="M8 12a4 4 0 0 1 4-4"/>',
    g2: '<circle cx="11" cy="13" r="7"/><path d="M7.5 13A3.5 3.5 0 0 1 11 9.5M19 2.5v5M16.5 5h5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    save: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/>',
    hand: '<path d="M9 12V5.5a1.7 1.7 0 0 1 3.4 0V11l5 1.2a2.5 2.5 0 0 1 1.9 2.9l-.8 4A2.5 2.5 0 0 1 16 21h-4a4 4 0 0 1-3-1.4L5 15a1.6 1.6 0 0 1 2.4-2.1L9 14z" fill="#fff" stroke="#0d3b45"/>'
  };
  return (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}${extra}</svg>`;
})();
