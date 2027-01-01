// Second Home: Hand-Inked Storybook Gouache Icon Set (24x24)
// Phosphor-Duotone (MIT) & Lucide (ISC) inspired clean geometric UI icons
// blended with hand-inked #3B2820 espresso contours and soft pastel duotone fills.
// Zero raw Unicode emojis. Zero em-dashes or en-dashes.

const INK = '#3B2820';
const GRAIN = '#644638';

export const ICONS = {
  chess: `
    <ellipse cx="12" cy="20.6" rx="6.6" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <rect x="6.5" y="16.5" width="11" height="3.2" rx="1.6" fill="#E8C296" stroke="${INK}" stroke-width="1.9"/>
    <path d="M8.5 16.5 L9.2 10.2 L14.8 10.2 L15.5 16.5 Z" fill="#FFF7E6" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M7.5 10.2 L8.2 5.4 L10.6 7.4 L12 4.4 L13.4 7.4 L15.8 5.4 L16.5 10.2 Z" fill="#F6A8B8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <circle cx="10.8" cy="13.2" r="0.95" fill="${INK}"/>
    <circle cx="13.2" cy="13.2" r="0.95" fill="${INK}"/>
  `,

  coin: `
    <ellipse cx="12" cy="20.5" rx="6.5" ry="1.8" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.5" r="8.2" fill="#F5C451" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="11.5" r="5.6" fill="#FCE08B" stroke="${GRAIN}" stroke-width="1.3" stroke-dasharray="16 3"/>
    <path d="M12 8.2 C12.5 9.8 13.7 11 15.2 11.5 C13.7 12 12.5 13.2 12 14.8 C11.5 13.2 10.3 12 8.8 11.5 C10.3 11 11.5 9.8 12 8.2 Z" fill="#FFF7D6" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M7.2 7.2 A6.8 6.8 0 0 1 11.2 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
  `,

  heart: `
    <ellipse cx="12" cy="21" rx="5.5" ry="1.5" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 19.6 C9 17.2 4 13.6 4 8.9 C4 6.1 6.2 4.2 8.7 4.2 C10.3 4.2 11.4 5.1 12 6.2 C12.6 5.1 13.7 4.2 15.3 4.2 C17.8 4.2 20 6.1 20 8.9 C20 13.6 15 17.2 12 19.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.8 9.2 C17.8 12.4 14.5 15.5 12 17.6 C14 16.5 18.8 13.3 18.8 9.2 Z" fill="#D05C6C" opacity="0.45"/>
    <path d="M6.8 8.4 C6.8 6.9 7.8 6.1 9.1 6.1" fill="none" stroke="#FFFDF7" stroke-width="1.7" stroke-linecap="round" opacity="0.65"/>
  `,

  berries: `
    <ellipse cx="12" cy="21" rx="5.2" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 20 C8.2 19.8 5.2 15.5 5.4 11.3 C5.6 8.4 8.2 7 12 7 C15.8 7 18.4 8.4 18.6 11.3 C18.8 15.5 15.8 19.8 12 20 Z" fill="#E86F7A" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.6 10.6 C7.6 9.3 8.8 8.6 10.2 8.6" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
    <circle cx="9.6" cy="12.6" r="0.85" fill="#FFE8B6"/>
    <circle cx="14.2" cy="12.2" r="0.85" fill="#FFE8B6"/>
    <circle cx="12" cy="15.1" r="0.85" fill="#FFE8B6"/>
    <circle cx="9.8" cy="16.4" r="0.75" fill="#FFE8B6"/>
    <circle cx="14.3" cy="16" r="0.75" fill="#FFE8B6"/>
    <path d="M12 6.8 C10.4 5.2 8.2 5.4 7.2 6.8 C8.8 7.6 10.6 7.8 12 7.5 C13.4 7.8 15.2 7.6 16.8 6.8 C15.8 5.4 13.6 5.2 12 6.8 Z" fill="#92BE72" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 6.4 C12 4.8 12.7 3.8 13.7 3.3" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
  `,

  yarn: `
    <ellipse cx="11.8" cy="20.8" rx="6.4" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.5 5.2 L19 19.2" stroke="#D9A16C" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M4.5 5.2 L19 19.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="4.5" cy="5.2" r="1.5" fill="#F5C451" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="11.5" cy="12.2" r="7.2" fill="#EC9B8B" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.2 9.2 C9.5 8.5 14 10.2 17.5 13.6" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M5.4 13.2 C8.5 12.2 12.5 13.6 15.8 16.8" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M9.6 5.4 C12.4 7.6 14.3 11.4 13.6 16.4" fill="none" stroke="${GRAIN}" stroke-width="1.35" stroke-linecap="round"/>
    <path d="M13.2 5.6 C15.5 7.4 17 10.2 17.1 13.2" fill="none" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M7.8 8.3 A5.2 5.2 0 0 1 11.2 6.6" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
    <path d="M16.8 17.2 C18.5 18.2 19.8 18 20.6 16.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,

  oak: `
    <ellipse cx="12" cy="20.6" rx="7.6" ry="1.7" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.5 9.2 L17.6 9.2 C19.8 9.2 21 11.1 21 13.6 C21 16.1 19.8 18 17.6 18 L6.5 18 Z" fill="#D59A64" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="6.5" cy="13.6" rx="3.4" ry="4.4" fill="#F6DFBE" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="6.5" cy="13.6" rx="1.4" ry="2" fill="none" stroke="${GRAIN}" stroke-width="1.2"/>
    <path d="M11.2 11.6 L15.5 11.6 M13.2 14.8 L18.2 14.8" fill="none" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M10.4 10.4 L13.8 10.4" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
    <path d="M14.5 9.2 C14.5 6.8 16.4 5 19.2 5.2 C19 7.8 17.2 9.4 14.5 9.2 Z" fill="#98C379" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.5 9.2 C13.7 7.6 12.2 6.8 10.8 7.1 C11.3 8.6 12.8 9.5 14.5 9.2 Z" fill="#B5D89B" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  play: `
    <ellipse cx="12" cy="20.4" rx="7.6" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <path d="M7.2 7.5 L16.8 7.5 C19.4 7.5 21.2 9.8 21.2 13.4 C21.2 16.3 19.7 18.2 17.7 18.2 C16.3 18.2 15.5 17 14.6 15.8 L9.4 15.8 C8.5 17 7.7 18.2 6.3 18.2 C4.3 18.2 2.8 16.3 2.8 13.4 C2.8 9.8 4.6 7.5 7.2 7.5 Z" fill="#FFF2D6" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.8 9.2 L12.5 9.2" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>
    <path d="M7.8 10.6 L7.8 14.2 M6 12.4 L9.6 12.4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="15.3" cy="11.3" r="1.25" fill="#E87A88" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="17.6" cy="13.2" r="1.25" fill="#98C379" stroke="${INK}" stroke-width="1.2"/>
    <path d="M12 7.5 C12 5.6 13.2 4.6 14.8 4.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,

  decor: `
    <ellipse cx="12" cy="21" rx="7.4" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.8 17.5 L6.2 20 M17.2 17.5 L17.8 20" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M6.5 12.5 L6.5 7.6 C6.5 5.4 8.5 4.2 12 4.2 C15.5 4.2 17.5 5.4 17.5 7.6 L17.5 12.5 Z" fill="#F2B880" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="6.5" y="12.2" width="11" height="5.4" rx="2.2" fill="#E99F67" stroke="${INK}" stroke-width="2"/>
    <path d="M4.2 12.4 C4.2 10.8 5.4 10.2 6.8 10.6 L6.8 17.2 L5.4 17.2 C4.6 17.2 4.2 16.5 4.2 15.4 Z" fill="#E5955D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M19.8 12.4 C19.8 10.8 18.6 10.2 17.2 10.6 L17.2 17.2 L18.6 17.2 C19.4 17.2 19.8 16.5 19.8 15.4 Z" fill="#E5955D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="9.3" y="8.2" width="5.4" height="4.2" rx="1.6" fill="#FFF6E8" stroke="${INK}" stroke-width="1.5"/>
    <path d="M8.5 6.2 C10 5.6 12.4 5.5 14 5.9" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.6"/>
  `,

  closet: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.5" fill="${INK}" fill-opacity="0.13"/>
    <path d="M10.4 5.2 C10.4 3.9 11.4 3.2 12.4 3.4 C13.4 3.6 13.8 4.8 12.6 5.6 L12 6.1 L12 7.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.6 11.6 L12 7.6 L19.4 11.6" fill="none" stroke="#D9A16C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.6 11.6 L12 7.6 L19.4 11.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.6 10.2 L5.2 13.6 L7.8 15 L8.6 13.7 L8.6 19.2 L15.4 19.2 L15.4 13.7 L16.2 15 L18.8 13.6 L16.4 10.2 L14.2 9.4 C13.4 10.6 10.6 10.6 9.8 9.4 Z" fill="#A6CB8A" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10.2 13.4 C11 12.6 12 13.1 12 13.8 C12 13.1 13 12.6 13.8 13.4 C14.4 14 13.4 15.4 12 16.4 C10.6 15.4 9.6 14 10.2 13.4 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  `,

  notes: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-5 12 12)">
      <path d="M5 4.8 L19 4.8 L19 15 L14.8 19.2 L5 19.2 Z" fill="#FFF0A6" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M14.8 19.2 L14.8 15 L19 15 Z" fill="#EAD072" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8 9.5 L15.6 9.5 M8 12.8 L13.8 12.8 M8 15.8 L11.8 15.8" stroke="${GRAIN}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M6.8 6.6 L11.4 6.6" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
    </g>
    <circle cx="17.8" cy="5.8" r="2.6" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/>
  `,

  camera: `
    <ellipse cx="12" cy="20.6" rx="7.6" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M7.6 7 L9.2 4.8 L14.8 4.8 L16.4 7 Z" fill="#E9B27B" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="3.5" y="7" width="17" height="12" rx="3.4" fill="#FFF4E0" stroke="${INK}" stroke-width="2"/>
    <rect x="4.5" y="11.2" width="15" height="3.2" fill="#E899A2" opacity="0.7"/>
    <circle cx="12" cy="13" r="3.9" fill="#90B49F" stroke="${INK}" stroke-width="2"/>
    <circle cx="12" cy="13" r="1.8" fill="${INK}"/>
    <circle cx="11" cy="11.9" r="0.85" fill="#FFFDF7"/>
    <circle cx="17.4" cy="9.5" r="1" fill="#F5C451" stroke="${INK}" stroke-width="1"/>
    <path d="M6.2 8.7 L9.2 8.7" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
  `,

  jar: `
    <ellipse cx="12" cy="21" rx="5.8" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.4 7.6 L15.6 7.6 C17.6 8.2 18.6 9.9 18.6 12.2 L18.6 16.8 C18.6 18.9 17.1 20 15 20 L9 20 C6.9 20 5.4 18.9 5.4 16.8 L5.4 12.2 C5.4 9.9 6.4 8.2 8.4 7.6 Z" fill="#EDF6F3" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6.8 14.5 C9 13.8 15 13.8 17.2 14.5 L17.2 16.8 C17.2 18.1 16.2 18.7 14.8 18.7 L9.2 18.7 C7.8 18.7 6.8 18.1 6.8 16.8 Z" fill="#FAD477"/>
    <circle cx="10.2" cy="16.2" r="1.5" fill="#F5B942" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="13.8" cy="16.5" r="1.5" fill="#FFE082" stroke="${INK}" stroke-width="1.2"/>
    <rect x="7.5" y="4.2" width="9" height="3.4" rx="1.4" fill="#E5A952" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 10.6 L7.6 13.6" stroke="#FFFDF7" stroke-width="1.7" stroke-linecap="round" opacity="0.75"/>
  `,

  jarStar: `
    <ellipse cx="12" cy="21" rx="5.8" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.4 7.8 L15.6 7.8 C17.6 8.4 18.6 10 18.6 12.4 L18.6 16.8 C18.6 18.9 17.1 20 15 20 L9 20 C6.9 20 5.4 18.9 5.4 16.8 L5.4 12.4 C5.4 10 6.4 8.4 8.4 7.8 Z" fill="#FFF8E2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 10.2 C12.6 12.2 13.9 13.5 15.8 14.1 C13.9 14.7 12.6 16 12 18 C11.4 16 10.1 14.7 8.2 14.1 C10.1 13.5 11.4 12.2 12 10.2 Z" fill="#FFE169" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="7.5" y="4.4" width="9" height="3.4" rx="1.4" fill="#E5A952" stroke="${INK}" stroke-width="2"/>
    <path d="M20.2 5.4 L20.2 7.6 M19.1 6.5 L21.3 6.5" stroke="#F5B942" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="4.2" cy="6.6" r="1" fill="#F5B942"/>
  `,

  sun: `
    <circle cx="12" cy="12" r="5" fill="#FFD466" stroke="${INK}" stroke-width="2"/>
    <path d="M9.6 10.3 A3.1 3.1 0 0 1 12.4 8.9" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <path d="M12 3.2 L12 5 M12 19 L12 20.8 M3.2 12 L5 12 M19 12 L20.8 12 M5.8 5.8 L7.1 7.1 M16.9 16.9 L18.2 18.2 M18.2 5.8 L16.9 7.1 M7.1 16.9 L5.8 18.2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  sunset: `
    <path d="M6.4 15.4 A5.6 5.6 0 0 1 17.6 15.4 Z" fill="#F5A46B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.8 12.8 A3.6 3.6 0 0 1 12.6 11.3" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
    <path d="M12 4.6 L12 7 M5.8 8.2 L7.4 9.6 M18.2 8.2 L16.6 9.6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M3.2 15.6 L20.8 15.6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M6.2 18.6 C8.4 17.8 10.4 19.3 12.4 18.6 C14.4 17.9 16.2 19.1 18 18.5" fill="none" stroke="#E88D72" stroke-width="1.9" stroke-linecap="round"/>
  `,

  moon: `
    <path d="M15.8 14.8 A6.6 6.6 0 0 1 9.6 5.2 A7.2 7.2 0 1 0 18.8 14.4 A6.4 6.4 0 0 1 15.8 14.8 Z" fill="#FFE79B" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.6 10.2 A5 5 0 0 1 8.8 7.5" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
    <path d="M17.4 4.8 C17.7 6 18.4 6.7 19.6 7 C18.4 7.3 17.7 8 17.4 9.2 C17.1 8 16.4 7.3 15.2 7 C16.4 6.7 17.1 6 17.4 4.8 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="14.2" cy="4.4" r="0.95" fill="${INK}"/>
  `,

  soundOn: `
    <path d="M4.5 9.6 L8.4 9.6 L13.4 5.6 L13.4 18.4 L8.4 14.4 L4.5 14.4 C3.8 14.4 3.4 13.8 3.4 13.1 L3.4 10.9 C3.4 10.2 3.8 9.6 4.5 9.6 Z" fill="#E8B987" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16.4 9.2 C17.8 10.7 17.8 13.3 16.4 14.8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M19 7 C21.2 9.6 21.2 14.4 19 17" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  soundOff: `
    <path d="M4.5 9.6 L8.4 9.6 L13.4 5.6 L13.4 18.4 L8.4 14.4 L4.5 14.4 C3.8 14.4 3.4 13.8 3.4 13.1 L3.4 10.9 C3.4 10.2 3.8 9.6 4.5 9.6 Z" fill="#DEC8B3" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16.4 9.6 L20.6 14.4 M20.6 9.6 L16.4 14.4" stroke="#D96B75" stroke-width="2.2" stroke-linecap="round"/>
  `,

  close: `
    <path d="M6.4 6.4 L17.6 17.6 M17.6 6.4 L6.4 17.6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  `,

  sparkle: `
    <path d="M11 3.6 C11.8 8 13.8 10 18.2 10.8 C13.8 11.6 11.8 13.6 11 18 C10.2 13.6 8.2 11.6 3.8 10.8 C8.2 10 10.2 8 11 3.6 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M18.2 14.4 C18.5 16 19.2 16.7 20.8 17 C19.2 17.3 18.5 18 18.2 19.6 C17.9 18 17.2 17.3 15.6 17 C17.2 16.7 17.9 16 18.2 14.4 Z" fill="#F8B968" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="17.8" cy="5.6" r="1.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
  `,

  check: `
    <circle cx="12" cy="12" r="8.6" fill="#98C379" stroke="${INK}" stroke-width="2"/>
    <path d="M8 12.4 L10.9 15.2 L16.4 9.1" fill="none" stroke="#FFFDF7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  pin: `
    <ellipse cx="12" cy="21" rx="3.4" ry="1.1" fill="${INK}" fill-opacity="0.16"/>
    <path d="M12 13.5 L12 20.2" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M7.6 11.6 C7.6 10.2 9.4 9.5 12 9.5 C14.6 9.5 16.4 10.2 16.4 11.6 C16.4 13.2 14.6 13.8 12 13.8 C9.4 13.8 7.6 13.2 7.6 11.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="12" cy="7.2" r="3.7" fill="#F295A1" stroke="${INK}" stroke-width="2"/>
    <circle cx="10.7" cy="6" r="1" fill="#FFFDF7" opacity="0.75"/>
  `,

  matcha: `
    <ellipse cx="11.2" cy="20.8" rx="6.6" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M16.6 11.5 C19.2 11.5 20.2 12.8 20.2 14.5 C20.2 16.3 19 17.4 16.5 17.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M5.2 10.4 L16.8 10.4 L16.2 16.8 C16 18.8 14.3 19.8 11 19.8 C7.7 19.8 6 18.8 5.8 16.8 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="11" cy="10.4" rx="5.8" ry="2.2" fill="#98C379" stroke="${INK}" stroke-width="1.9"/>
    <path d="M10.1 9.9 C10.6 9.4 11 9.8 11 10.2 C11 9.8 11.4 9.4 11.9 9.9 C12.3 10.3 11.7 11 11 11.4 C10.3 11 9.7 10.3 10.1 9.9 Z" fill="#FFFDF7"/>
    <path d="M8.8 6.8 C8.3 5.6 9.5 4.8 9 3.6 M12.8 6.6 C12.3 5.4 13.5 4.6 13 3.4" fill="none" stroke="${GRAIN}" stroke-width="1.5" stroke-linecap="round"/>
  `,

  pancake: `
    <ellipse cx="12" cy="20.4" rx="8.2" ry="1.7" fill="${INK}" fill-opacity="0.14"/>
    <ellipse cx="12" cy="18.2" rx="8.4" ry="2.5" fill="#FFF6E8" stroke="${INK}" stroke-width="1.9"/>
    <rect x="5.4" y="14.2" width="13.2" height="3.6" rx="1.8" fill="#E39F55" stroke="${INK}" stroke-width="1.9"/>
    <rect x="5.8" y="11" width="12.4" height="3.6" rx="1.8" fill="#ECAE65" stroke="${INK}" stroke-width="1.9"/>
    <rect x="6.4" y="7.9" width="11.2" height="3.5" rx="1.7" fill="#F5C47D" stroke="${INK}" stroke-width="1.9"/>
    <path d="M8.4 8.2 C9.6 9.8 10.2 12.6 11.2 12.6 C12 12.6 12.2 10.6 13.2 10.6 C14.1 10.6 14.3 13.6 15.2 13.6 C16 13.6 16.2 10.4 16.5 9.2" fill="#D98332" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="9.6" y="5.4" width="4.8" height="2.8" rx="0.9" fill="#FFE784" stroke="${INK}" stroke-width="1.7"/>
  `,

  cake: `
    <ellipse cx="12" cy="20.8" rx="7.8" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.5 12.4 L19.5 12.4 L19.5 18.8 L4.5 18.8 Z" fill="#FCE2AD" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M5 15.4 L19 15.4" stroke="#E87A88" stroke-width="2.2"/>
    <path d="M4.5 12.4 L13.8 7.6 C16.6 7.6 19.5 9.6 19.5 12.4 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M4.5 12.4 C6 13.7 7.6 13.7 9.1 12.4 C10.6 13.7 12.2 13.7 13.7 12.4 C15.2 13.7 17.2 13.7 19.5 12.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12.2 9.4 C10.4 9.2 9.5 7.4 10.1 5.8 C10.6 4.5 11.7 4 12.6 4.3 C13.7 4.7 14.5 6.3 14.1 7.8 C13.8 8.9 13 9.5 12.2 9.4 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.7"/>
    <path d="M12 4.3 L13.6 3.5" stroke="#89B86D" stroke-width="1.8" stroke-linecap="round"/>
  `,

  croissant: `
    <ellipse cx="12" cy="20.4" rx="7.6" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.4 15.4 C3.4 12.4 5.4 8.6 9.2 7.5 C11 7 13 7 14.8 7.5 C18.6 8.6 20.6 12.4 19.6 15.4 C19 17.1 16.8 17.5 15.2 16.4 C13.4 15.1 10.6 15.1 8.8 16.4 C7.2 17.5 5 17.1 4.4 15.4 Z" fill="#E5A257" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.6 7.5 C8.8 10.2 8.7 13.2 9.5 15.6 M14.4 7.5 C15.2 10.2 15.3 13.2 14.5 15.6" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M6.4 10.6 C6.9 12.5 7 14.4 6.7 16 M17.6 10.6 C17.1 12.5 17 14.4 17.3 16" fill="none" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M10.4 9.5 C11.4 9 12.6 9 13.6 9.5" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
  `,

  gift: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.8" y="10.4" width="14.4" height="9.2" rx="1.8" fill="#FBE8C8" stroke="${INK}" stroke-width="2"/>
    <rect x="3.8" y="7.8" width="16.4" height="3.6" rx="1.3" fill="#FFF3DC" stroke="${INK}" stroke-width="2"/>
    <rect x="10.4" y="7.8" width="3.2" height="11.8" fill="#E87A88" stroke="${INK}" stroke-width="1.7"/>
    <path d="M12 7.8 C9.8 7.8 7.5 6.8 7.7 5.2 C7.9 3.9 9.7 4 12 6.8 C14.3 4 16.1 3.9 16.3 5.2 C16.5 6.8 14.2 7.8 12 7.8 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  `,

  twins: `
    <ellipse cx="12" cy="20.8" rx="8.2" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.6 8.6 L3.2 11.4 L5.2 12.8 L6 11.8 L6 17.8 L11.4 17.8 L11.4 11.8 L12.2 12.8 L13.4 11.4 L11.6 8.6 L9.9 8 C9.3 8.9 7.9 8.9 7.3 8 Z" fill="#98C379" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12.4 9.6 L10.6 12.2 L12.2 13.4 L13 12.4 L13 18.4 L18.4 18.4 L18.4 12.4 L19.2 13.4 L21 12.2 L18.8 9.6 L17.1 9 C16.5 9.9 15.1 9.9 14.5 9 Z" fill="#F3B282" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 7.4 C11 6.3 9.7 5.6 10.3 4.4 C10.8 3.6 11.7 3.9 12 4.6 C12.3 3.9 13.2 3.6 13.7 4.4 C14.3 5.6 13 6.3 12 7.4 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  durian: `
    <ellipse cx="12" cy="21.1" rx="6.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 6.8 C12 4.7 13.1 3.4 14.6 3.2" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M12.3 5.7 C14 4.2 16.5 4.4 17.5 5.9 C15.8 6.8 13.8 6.8 12.3 5.7 Z" fill="#92BE72" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M12 6.4 L14.8 5.9 L16 8 L19 8.6 L18.4 11.2 L20.2 13.2 L18.4 15.3 L18.8 17.8 L16.1 18.4 L14.7 19.8 L12 19.1 L9.3 19.8 L7.9 18.4 L5.2 17.8 L5.6 15.3 L3.8 13.2 L5.6 11.2 L5 8.6 L8 8 L9.2 5.9 Z" fill="#BCC855" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="12" cy="13.2" rx="5.1" ry="4.9" fill="#D5DA6B" opacity="0.72"/>
    <path d="M16.2 10.6 C17 13.2 16 16.5 13 18 C15.4 17.5 17.6 15 17.4 11.6 Z" fill="#8FA33E" opacity="0.52"/>
    <path d="M8.7 11.3 L9.8 10 L10.9 11.3 M13.1 11.6 L14.2 10.3 L15.3 11.6 M10.9 15.2 L12 13.9 L13.1 15.2" fill="none" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.3 9.7 A4.6 4.6 0 0 1 11.6 8.3" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
  `,

  tiles: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-8 8.6 10.4)">
      <rect x="3.4" y="4.2" width="10.6" height="12.4" rx="2.6" fill="#E3B178" stroke="${INK}" stroke-width="1.9"/>
      <rect x="4.4" y="4.8" width="8.6" height="10.2" rx="1.9" fill="#FFF3DC" stroke="${GRAIN}" stroke-width="1"/>
      <path d="M8.7 7.2 C9.1 8.4 9.9 9.2 11.1 9.6 C9.9 10 9.1 10.8 8.7 12 C8.3 10.8 7.5 10 6.3 9.6 C7.5 9.2 8.3 8.4 8.7 7.2 Z" fill="#F5C451" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    </g>
    <g transform="rotate(6 15.2 13.2)">
      <rect x="9.6" y="6.8" width="11" height="12.6" rx="2.7" fill="#D9A16C" stroke="${INK}" stroke-width="2"/>
      <rect x="10.6" y="7.5" width="9" height="10.3" rx="2" fill="#FFF9EE" stroke="${GRAIN}" stroke-width="1"/>
      <path d="M15.1 16.1 C13.2 15.9 11.9 14 12.1 12.2 C12.2 10.9 13.4 10.2 15.1 10.2 C16.8 10.2 18 10.9 18.1 12.2 C18.3 14 17 15.9 15.1 16.1 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M15.1 10.1 C14.3 9.2 13.2 9.3 12.8 10.1 C13.7 10.5 14.5 10.6 15.1 10.4 C15.7 10.6 16.5 10.5 17.4 10.1 C17 9.3 15.9 9.2 15.1 10.1 Z" fill="#92BE72" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14.2" cy="12.4" r="0.6" fill="#FFFDF7"/>
      <circle cx="16" cy="13.5" r="0.6" fill="#FFE8B6"/>
    </g>
  `,

  shelf: `
    <ellipse cx="12" cy="21.2" rx="8.4" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <rect x="4.4" y="8.4" width="4.4" height="7.6" rx="1.6" fill="#F08B97" stroke="${INK}" stroke-width="1.8"/>
    <rect x="4.8" y="6.6" width="3.6" height="2.2" rx="0.9" fill="#FFF4DF" stroke="${INK}" stroke-width="1.6"/>
    <rect x="9.8" y="7" width="4.4" height="9" rx="1.6" fill="#F5CA63" stroke="${INK}" stroke-width="1.8"/>
    <rect x="10.2" y="5.1" width="3.6" height="2.2" rx="0.9" fill="#FFF4DF" stroke="${INK}" stroke-width="1.6"/>
    <rect x="15.2" y="8.4" width="4.4" height="7.6" rx="1.6" fill="#9CC77E" stroke="${INK}" stroke-width="1.8"/>
    <rect x="15.6" y="6.6" width="3.6" height="2.2" rx="0.9" fill="#FFF4DF" stroke="${INK}" stroke-width="1.6"/>
    <path d="M5.7 10.3 L5.7 13 M11.1 9.1 L11.1 12.6 M16.5 10.3 L16.5 13" stroke="#FFFDF7" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>
    <path d="M5.4 18.6 L5.4 20.4 M18.6 18.6 L18.6 20.4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <rect x="2.8" y="15.6" width="18.4" height="3.2" rx="1.4" fill="#D89F68" stroke="${INK}" stroke-width="2"/>
    <path d="M12 18 C10.3 18 8.7 17.3 8.9 16.2 C9.1 15.2 10.4 15.4 12 17.3 C13.6 15.4 14.9 15.2 15.1 16.2 C15.3 17.3 13.7 18 12 18 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="12" cy="17.5" r="1.35" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
  `,

  paw: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <ellipse cx="6.2" cy="10.4" rx="2.1" ry="2.7" transform="rotate(-18 6.2 10.4)" fill="#F7B5BE" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="10" cy="7.2" rx="2.1" ry="2.8" transform="rotate(-6 10 7.2)" fill="#F7B5BE" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="14.2" cy="7.2" rx="2.1" ry="2.8" transform="rotate(6 14.2 7.2)" fill="#F7B5BE" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="17.8" cy="10.4" rx="2.1" ry="2.7" transform="rotate(18 17.8 10.4)" fill="#F7B5BE" stroke="${INK}" stroke-width="2"/>
    <path d="M12 11.4 C14.6 11.4 17.4 13.4 17.4 16.2 C17.4 18.4 15.6 19.6 13.8 19.2 C12.9 19 12.4 18.6 12 18.6 C11.6 18.6 11.1 19 10.2 19.2 C8.4 19.6 6.6 18.4 6.6 16.2 C6.6 13.4 9.4 11.4 12 11.4 Z" fill="#F295A2" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.4 14.2 C10.3 13.2 12 13 13.4 13.5" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  petBowl: `
    <ellipse cx="12" cy="20.8" rx="8.4" ry="1.6" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="8.6" cy="11.2" r="2.2" fill="#C98755" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="12" cy="9.8" r="2.4" fill="#D99862" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="15.4" cy="11.2" r="2.2" fill="#C98755" stroke="${INK}" stroke-width="1.7"/>
    <path d="M5.4 12.2 L18.6 12.2 L20.4 18.4 C20.7 19.4 19.9 20 18.8 20 L5.2 20 C4.1 20 3.3 19.4 3.6 18.4 Z" fill="#F0A586" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.8 12.2 L19.2 12.2" stroke="#FFF4E2" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M12 18.1 C10.6 17 9.4 16 9.9 14.8 C10.3 13.9 11.5 14.2 12 15 C12.5 14.2 13.7 13.9 14.1 14.8 C14.6 16 13.4 17 12 18.1 Z" fill="#FFF7EB" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  brush: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M10.4 13.6 L6.2 18.2 C5.4 19.1 5.6 20.1 6.4 20.6 C7.2 21.1 8.3 20.8 9 19.9 L12.8 15.2 Z" fill="#D59A64" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="14.5" cy="9.5" rx="6.2" ry="5.1" transform="rotate(-38 14.5 9.5)" fill="#E4B07A" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="14.6" cy="9.4" rx="4.2" ry="3.3" transform="rotate(-38 14.6 9.4)" fill="#B5D69B" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="13.2" cy="9.2" r="0.85" fill="${INK}"/>
    <circle cx="15.3" cy="7.8" r="0.85" fill="${INK}"/>
    <circle cx="16" cy="10.2" r="0.85" fill="${INK}"/>
    <circle cx="13.8" cy="11.2" r="0.85" fill="${INK}"/>
    <path d="M18.6 3.5 L18.6 5.7 M17.5 4.6 L19.7 4.6" stroke="#F5C451" stroke-width="1.6" stroke-linecap="round"/>
  `,

  wallpaper: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.2 4.2 L18.8 4.2 L18.8 16.6 L5.2 16.6 Z" fill="#FFF5DF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 6.8 L13.8 9.2 L12 11.6 L10.2 9.2 Z" fill="#E899A2" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="8" cy="7.4" r="1" fill="#98C379"/>
    <circle cx="16" cy="7.4" r="1" fill="#98C379"/>
    <circle cx="8" cy="12.2" r="1" fill="#98C379"/>
    <circle cx="16" cy="12.2" r="1" fill="#98C379"/>
    <path d="M4.6 15.6 L18.2 15.6 C19.6 15.6 20.2 16.6 20.2 17.8 C20.2 19 19.3 19.8 18 19.8 L6.4 19.8 C5 19.8 4.2 18.8 4.2 17.6 C4.2 16.5 4.6 15.6 4.6 15.6 Z" fill="#F2D7B0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="18.1" cy="17.7" rx="1.6" ry="2.1" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
  `,

  floor: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.8" y="4.4" width="16.4" height="15.2" rx="2.8" fill="#DDA672" stroke="${INK}" stroke-width="2"/>
    <path d="M4.2 9.4 L19.8 9.4 M4.2 14.6 L19.8 14.6" stroke="${INK}" stroke-width="1.7"/>
    <path d="M11.6 4.6 L11.6 9.4 M8.2 9.4 L8.2 14.6 M15.6 9.4 L15.6 14.6 M12.2 14.6 L12.2 19.4" stroke="${INK}" stroke-width="1.6"/>
    <path d="M6 6.8 L9.6 6.8 M13.6 7.2 L17.6 7.2 M10.2 12 L13.8 12 M6.2 17.2 L10 17.2" stroke="${GRAIN}" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    <path d="M5.6 6 L7.8 6" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.55"/>
  `,

  windowView: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.2 18.4 L5.2 10.2 C5.2 6.2 8.2 4 12 4 C15.8 4 18.8 6.2 18.8 10.2 L18.8 18.4 Z" fill="#B8E0F7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M7.6 9.8 C8 8.4 9.6 8.2 10.6 8.8 C11.4 8 13.2 8.3 13.5 9.6 C14.2 9.8 14.2 10.8 13.2 11 L7.9 11 C7 10.9 7 10 7.6 9.8 Z" fill="#FFFDF7"/>
    <path d="M5.6 15.2 Q 10 12.6 14.4 14.6 Q 16.8 13.8 18.4 14.8 L18.4 18.2 L5.6 18.2 Z" fill="#9EC782"/>
    <path d="M12 4.6 L12 18.2 M5.6 12.6 L18.4 12.6" stroke="#FFF8EC" stroke-width="2.1"/>
    <path d="M5.2 18.4 L5.2 10.2 C5.2 6.2 8.2 4 12 4 C15.8 4 18.8 6.2 18.8 10.2 L18.8 18.4 Z" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="3.6" y="17.4" width="16.8" height="2.8" rx="1.2" fill="#DFAA74" stroke="${INK}" stroke-width="1.9"/>
  `,

  roomBakery: `
    <ellipse cx="12" cy="21.1" rx="8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="15.2" y="4.2" width="2.8" height="4.4" rx="0.8" fill="#E39774" stroke="${INK}" stroke-width="1.7"/>
    <path d="M5 10.2 L19 10.2 L19 19.6 L5 19.6 Z" fill="#FFF3DC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M3.4 10.8 L12 4.2 L20.6 10.8 Z" fill="#E88B96" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.6 10.8 Q 7 13.4 9.5 10.8 Q 12 13.4 14.5 10.8 Q 17 13.4 19.4 10.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9.6 19.4 L9.6 15.2 C9.6 13.8 10.7 13 12 13 C13.3 13 14.4 13.8 14.4 15.2 L14.4 19.4 Z" fill="#D59A64" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="13" cy="16.6" r="0.7" fill="#FFE680"/>
  `,

  roomGarden: `
    <ellipse cx="12" cy="21" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.6 19.2 L5.6 10.4 C5.6 6.4 8.4 4.4 12 4.4 C15.6 4.4 18.4 6.4 18.4 10.4 L18.4 19.2" fill="none" stroke="#C98E59" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M5.6 19.2 L5.6 10.4 C5.6 6.4 8.4 4.4 12 4.4 C15.6 4.4 18.4 6.4 18.4 10.4 L18.4 19.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M4.4 19.4 L19.6 19.4" stroke="#8FBC70" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="7" cy="8.2" r="2.7" fill="#95C376" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="12" cy="5.4" r="2.9" fill="#A9D28B" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="17" cy="8.2" r="2.7" fill="#95C376" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="9.2" cy="6.6" r="1.6" fill="#F6A3B0" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="15.2" cy="6.8" r="1.6" fill="#FFE280" stroke="${INK}" stroke-width="1.3"/>
    <path d="M9.6 19.2 Q 12 15.2 14.4 19.2" fill="#E9DEC9" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  roomLoft: `
    <ellipse cx="12" cy="21" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.8 19.4 L12 4.4 L20.2 19.4 Z" fill="#46517D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M2.8 19.4 L12 3.8 L21.2 19.4" fill="none" stroke="#D9A16C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M2.8 19.4 L12 3.8 L21.2 19.4" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="13.2" r="3.8" fill="#2D3559" stroke="#FFF4DF" stroke-width="1.7"/>
    <path d="M13.2 11.4 A2.2 2.2 0 1 0 13.7 14.8 A1.6 1.6 0 1 1 13.2 11.4 Z" fill="#FFE688"/>
    <circle cx="10.2" cy="11.8" r="0.8" fill="#FFF8D6"/>
    <path d="M7.2 19.4 L16.8 19.4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  jukebox: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.2 19.4 L5.2 10.6 C5.2 6.2 8.2 3.8 12 3.8 C15.8 3.8 18.8 6.2 18.8 10.6 L18.8 19.4 Z" fill="#F08B97" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M7.4 12 L7.4 10.6 C7.4 7.7 9.4 6 12 6 C14.6 6 16.6 7.7 16.6 10.6 L16.6 12 Z" fill="#FFE591" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="12" cy="10.2" r="2" fill="${INK}"/>
    <circle cx="12" cy="10.2" r="0.7" fill="#FFF7DF"/>
    <rect x="7.4" y="13.6" width="9.2" height="4.2" rx="1.4" fill="#FFF3DC" stroke="${INK}" stroke-width="1.6"/>
    <path d="M9.6 14.6 L9.6 16.8 M12 14.6 L12 16.8 M14.4 14.6 L14.4 16.8" stroke="${GRAIN}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  musicNote: `
    <ellipse cx="11.6" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M9.4 16.2 L9.4 6.2 L18.4 4.2 L18.4 14.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.4 9.2 L18.4 7.2" stroke="#F5C451" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9.4 9.2 L18.4 7.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="7.2" cy="16.8" rx="3.1" ry="2.3" transform="rotate(-18 7.2 16.8)" fill="#E87A88" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="16.2" cy="14.8" rx="3.1" ry="2.3" transform="rotate(-18 16.2 14.8)" fill="#F5C451" stroke="${INK}" stroke-width="2"/>
    <circle cx="6.2" cy="16" r="0.7" fill="#FFFDF7"/>
    <circle cx="15.2" cy="14" r="0.7" fill="#FFFDF7"/>
  `,

  coupon: `
    <ellipse cx="12" cy="20.4" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.4 7.2 L20.6 7.2 L20.6 10.2 A1.8 1.8 0 0 0 20.6 13.8 L20.6 16.8 L3.4 16.8 L3.4 13.8 A1.8 1.8 0 0 0 3.4 10.2 Z" fill="#FFF3DC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M15.4 7.8 L15.4 16.2" stroke="${GRAIN}" stroke-width="1.5" stroke-dasharray="2 2.2" stroke-linecap="round"/>
    <path d="M9.6 14.6 C8.1 13.4 6.6 12.1 7.1 10.6 C7.6 9.5 8.9 9.7 9.6 10.6 C10.3 9.7 11.6 9.5 12.1 10.6 C12.6 12.1 11.1 13.4 9.6 14.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M5.4 9 L13.4 9" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
  `,

  gacha: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="9.4" r="6" fill="#EAF6FA" stroke="${INK}" stroke-width="2"/>
    <circle cx="9.8" cy="10.4" r="2.1" fill="#F295A1" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="14.2" cy="10.6" r="2.1" fill="#FFE074" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="12" cy="7.6" r="2" fill="#9CC77E" stroke="${INK}" stroke-width="1.4"/>
    <path d="M8.4 6.4 A4.5 4.5 0 0 1 11.2 4.8" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.85"/>
    <path d="M6.8 13.8 L17.2 13.8 L18.2 19.6 L5.8 19.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="12" cy="16.8" r="1.9" fill="#FFE591" stroke="${INK}" stroke-width="1.6"/>
    <path d="M10.7 16.8 L13.3 16.8" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  `,

  giftWrap: `
    <ellipse cx="12" cy="21" rx="7.4" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.4" y="8.4" width="15.2" height="11.2" rx="2.4" fill="#FFF3DC" stroke="${INK}" stroke-width="2"/>
    <path d="M4.8 14 L19.2 14 M12 8.8 L12 19.2" stroke="#E87A88" stroke-width="3.2"/>
    <path d="M4.8 14 L19.2 14 M12 8.8 L12 19.2" stroke="${INK}" stroke-width="1.4"/>
    <path d="M12 8.6 C9.4 8.6 7.4 7.2 7.8 5.4 C8.2 3.9 10.2 4.4 12 7.2 C13.8 4.4 15.8 3.9 16.2 5.4 C16.6 7.2 14.6 8.6 12 8.6 Z" fill="#F4A0AC" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <circle cx="12" cy="8.4" r="1.6" fill="#FFE074" stroke="${INK}" stroke-width="1.4"/>
    <path d="M17.2 4.4 L17.2 6.4 M16.2 5.4 L18.2 5.4" stroke="#F5C451" stroke-width="1.5" stroke-linecap="round"/>
  `,

  link: `
    <g transform="rotate(-45 12 12)">
      <rect x="3.2" y="9" width="10.2" height="6" rx="3" fill="#FFE591" stroke="${INK}" stroke-width="2"/>
      <rect x="10.6" y="9" width="10.2" height="6" rx="3" fill="#B5D89B" stroke="${INK}" stroke-width="2"/>
      <path d="M9.4 12 L14.6 12" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M6 10.8 L8.4 10.8 M15.6 10.8 L18 10.8" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
    </g>
  `,

  copy: `
    <ellipse cx="12.5" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <rect x="4.8" y="4.2" width="10.8" height="13.2" rx="2.2" fill="#F5DFB8" stroke="${INK}" stroke-width="2"/>
    <rect x="8.4" y="7" width="10.8" height="13.2" rx="2.2" fill="#FFF8EC" stroke="${INK}" stroke-width="2"/>
    <path d="M11 11.2 L16.6 11.2 M11 14.2 L16.6 14.2 M11 17.2 L14.6 17.2" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  users: `
    <ellipse cx="12" cy="21" rx="8.4" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.4 19.2 C3.4 15.8 5.8 14.2 8.4 14.2 C11 14.2 13.2 15.8 13.2 19.2 Z" fill="#98C379" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="8.3" cy="9.8" r="3.4" fill="#FFE8D6" stroke="${INK}" stroke-width="2"/>
    <path d="M10.8 19.2 C10.8 15.8 13.2 14.2 15.8 14.2 C18.4 14.2 20.6 15.8 20.6 19.2 Z" fill="#F29EA8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="15.7" cy="9.8" r="3.4" fill="#FAD2B4" stroke="${INK}" stroke-width="2"/>
    <path d="M12 6.8 C11.1 5.9 10.2 5.2 10.6 4.2 C11 3.5 11.7 3.7 12 4.3 C12.3 3.7 13 3.5 13.4 4.2 C13.8 5.2 12.9 5.9 12 6.8 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  chat: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M4.2 11.4 C4.2 7.2 7.6 4.4 12 4.4 C16.4 4.4 19.8 7.2 19.8 11.4 C19.8 15.4 16.4 18 12 18 C10.6 18 9.2 17.7 8 17.2 L4.4 19.2 L5.4 15.4 C4.6 14.2 4.2 12.9 4.2 11.4 Z" fill="#FFF7E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="8.6" cy="11.4" r="1.25" fill="#E87A88"/>
    <circle cx="12" cy="11.4" r="1.25" fill="#F5C451"/>
    <circle cx="15.4" cy="11.4" r="1.25" fill="#98C379"/>
  `,

  emoteSmile: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.6" r="8" fill="#FFE4B5" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 10.6 Q 9 8.6 10.4 10.6 M13.6 10.6 Q 15 8.6 16.4 10.6" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="7.4" cy="13" rx="1.6" ry="1" fill="#F48A99" opacity="0.8"/>
    <ellipse cx="16.6" cy="13" rx="1.6" ry="1" fill="#F48A99" opacity="0.8"/>
    <path d="M9.6 13.8 Q 12 16.2 14.4 13.8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M7.4 6.8 A6.2 6.2 0 0 1 11 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
  `,

  hug: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 18.8 C9.2 16.6 5.6 13.8 5.6 9.8 C5.6 7.4 7.4 5.8 9.4 5.8 C10.7 5.8 11.5 6.6 12 7.4 C12.5 6.6 13.3 5.8 14.6 5.8 C16.6 5.8 18.4 7.4 18.4 9.8 C18.4 13.8 14.8 16.6 12 18.8 Z" fill="#F28594" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M3.2 12.2 C3.2 10.4 4.8 9.8 6.4 10.8 L10.2 13.2 C11.2 13.8 11 15.6 9.6 15.8 L5.2 15.4 C3.8 15.2 3.2 13.8 3.2 12.2 Z" fill="#FFE4C9" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M20.8 12.2 C20.8 10.4 19.2 9.8 17.6 10.8 L13.8 13.2 C12.8 13.8 13 15.6 14.4 15.8 L18.8 15.4 C20.2 15.2 20.8 13.8 20.8 12.2 Z" fill="#FFE4C9" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M12 3.2 L12 4.8 M9.2 4 L10.2 5 M14.8 4 L13.8 5" stroke="#F5C451" stroke-width="1.6" stroke-linecap="round"/>
  `,

  boop: `
    <ellipse cx="12" cy="20.8" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M3.4 12.4 C3.4 10.6 5 10 7.2 10.4 L11.4 11.2 C12.8 11.5 12.8 13.9 11.2 14.2 L6.8 14.8 C4.6 15 3.4 14 3.4 12.4 Z" fill="#FFE4C9" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="16.6" cy="12.8" r="4" fill="#F49AA7" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="15.6" cy="11.6" rx="1.2" ry="0.8" fill="#FFFDF7" opacity="0.75"/>
    <path d="M13 6.2 L13.6 8.6 M16.8 5.4 L15.6 7.8 M10.2 7.8 L11.8 9.2" stroke="#F5C451" stroke-width="1.9" stroke-linecap="round"/>
  `,

  highFive: `
    <ellipse cx="12" cy="21" rx="7.4" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M4.2 19 L7.4 10.6 C8 9 9.8 8.8 10.6 10.2 L11.6 12.4 L9.2 19.2 Z" fill="#FFE4C9" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M19.8 19 L16.6 10.6 C16 9 14.2 8.8 13.4 10.2 L12.4 12.4 L14.8 19.2 Z" fill="#FAD2B4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 3.2 C12.5 5.6 13.6 6.8 16 7.3 C13.6 7.8 12.5 9 12 11.4 C11.5 9 10.4 7.8 8 7.3 C10.4 6.8 11.5 5.6 12 3.2 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  `,

  dance: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M13.2 9.4 L13.2 4.6 L18.4 3.6 L18.4 8.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="11.8" cy="9.6" r="1.7" fill="#E87A88" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="17" cy="8.6" r="1.7" fill="#F5C451" stroke="${INK}" stroke-width="1.5"/>
    <g transform="rotate(-14 7.8 15.8)">
      <path d="M4.4 17.6 C4.4 14.8 6.4 13.6 8.4 13.6 L10.6 14.6 C11.8 15.2 11.6 18 10 18.4 L5.4 18.4 C4.6 18.4 4.4 18 4.4 17.6 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    </g>
    <g transform="rotate(14 16.4 16.4)">
      <path d="M13.2 17.8 C13.2 15 15.2 13.8 17.2 13.8 L19.4 14.8 C20.6 15.4 20.4 18.2 18.8 18.6 L14.2 18.6 C13.4 18.6 13.2 18.2 13.2 17.8 Z" fill="#9CC77E" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    </g>
    <path d="M4.4 10.6 C5.4 9.2 7.2 8.8 8.6 9.6" fill="none" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  claw: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 2.8 L12 7.6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="9.2" y="6.8" width="5.6" height="3.2" rx="1.2" fill="#F5C451" stroke="${INK}" stroke-width="1.9"/>
    <path d="M9.6 9.6 L5.2 13.2 L7.6 17.2" fill="none" stroke="#E5A952" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.6 9.6 L5.2 13.2 L7.6 17.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.4 9.6 L18.8 13.2 L16.4 17.2" fill="none" stroke="#E5A952" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.4 9.6 L18.8 13.2 L16.4 17.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="16.2" r="3.4" fill="#F7B2BE" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="10.9" cy="15.8" r="0.65" fill="${INK}"/>
    <circle cx="13.1" cy="15.8" r="0.65" fill="${INK}"/>
  `,

  teaMerge: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.8" y="4.2" width="16.4" height="15.4" rx="3" fill="#FFF3DC" stroke="${INK}" stroke-width="2"/>
    <path d="M12 4.6 L12 19.2 M4.2 11.9 L19.8 11.9" stroke="#E0B68A" stroke-width="1.6"/>
    <circle cx="8" cy="8.2" r="2.2" fill="#9CC77E" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="16" cy="15.8" r="2.2" fill="#F295A1" stroke="${INK}" stroke-width="1.6"/>
    <path d="M16 6 C16.3 7.3 17 8 18.3 8.3 C17 8.6 16.3 9.3 16 10.6 C15.7 9.3 15 8.6 13.7 8.3 C15 8 15.7 7.3 16 6 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M8 13.5 C8.3 14.8 9 15.5 10.3 15.8 C9 16.1 8.3 16.8 8 18.1 C7.7 16.8 7 16.1 5.7 15.8 C7 15.5 7.7 14.8 8 13.5 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  desktop: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.4" y="4.6" width="17.2" height="12" rx="2.4" fill="#FFF3DC" stroke="${INK}" stroke-width="2"/>
    <rect x="5.4" y="6.6" width="13.2" height="8" rx="1.2" fill="#BFE2F5" stroke="${INK}" stroke-width="1.5"/>
    <path d="M5.8 12.6 Q 9.6 10.8 13.4 12.2 Q 16 11.4 18.2 12.4 L18.2 14.2 L5.8 14.2 Z" fill="#9CC77E"/>
    <path d="M10.2 16.8 L9.6 19.6 L14.4 19.6 L13.8 16.8 Z" fill="#D59A64" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M7.6 19.6 L16.4 19.6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  tablet: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.6" y="5.4" width="16.8" height="13.2" rx="2.6" fill="#F2DFC2" stroke="${INK}" stroke-width="2"/>
    <rect x="5.8" y="7.4" width="11.2" height="9.2" rx="1.2" fill="#CFE7F5" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="18.6" cy="12" r="0.9" fill="${INK}"/>
    <path d="M7.6 9.8 L11.4 9.8" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
  `,

  phone: `
    <ellipse cx="12" cy="21" rx="5.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="6.4" y="3.4" width="11.2" height="17.2" rx="2.8" fill="#F6C5BD" stroke="${INK}" stroke-width="2"/>
    <rect x="8.2" y="6" width="7.6" height="11.4" rx="1.2" fill="#FFF8EC" stroke="${INK}" stroke-width="1.5"/>
    <path d="M12 13.8 C10.8 12.8 9.6 11.8 10 10.6 C10.4 9.7 11.4 9.9 12 10.6 C12.6 9.9 13.6 9.7 14 10.6 C14.4 11.8 13.2 12.8 12 13.8 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M10.6 19 L13.4 19" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
  `,

  lock: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.4 10.6 L8.4 7.8 C8.4 5.5 10 4 12 4 C14 4 15.6 5.5 15.6 7.8 L15.6 10.6" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="5.4" y="10.2" width="13.2" height="9.4" rx="2.6" fill="#F5C451" stroke="${INK}" stroke-width="2"/>
    <circle cx="12" cy="14.2" r="1.4" fill="${INK}"/>
    <path d="M12 15.4 L12 17.4" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7.6 12.2 L10.8 12.2" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
  `,

  send: `
    <ellipse cx="11.2" cy="20.6" rx="6.2" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M3.6 11.2 L19.8 4.4 L15.2 19.4 L11.4 14.2 L3.6 11.2 Z" fill="#FFF6E5" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M19.8 4.4 L11.4 14.2 L10.4 18 L8.8 13.2 Z" fill="#F2A4AE" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M19.4 4.8 L11.4 14.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,

  questionJar: `
    <ellipse cx="12" cy="21" rx="6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.2 7.6 L15.8 7.6 C17.8 8.2 18.8 10 18.8 12.4 L18.8 16.8 C18.8 18.9 17.2 20 15 20 L9 20 C6.8 20 5.2 18.9 5.2 16.8 L5.2 12.4 C5.2 10 6.2 8.2 8.2 7.6 Z" fill="#F1F7F4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6.8 15.2 C9.2 14.5 14.8 14.5 17.2 15.2 L17.2 17 C17.2 18.2 16.2 18.8 14.8 18.8 L9.2 18.8 C7.8 18.8 6.8 18.2 6.8 17 Z" fill="#FBE3B8"/>
    <rect x="7.4" y="4.2" width="9.2" height="3.4" rx="1.4" fill="#E5A952" stroke="${INK}" stroke-width="2"/>
    <path d="M9.9 11.4 C9.9 10.1 10.9 9.4 12.1 9.4 C13.4 9.4 14.2 10.2 14.2 11.2 C14.2 12.3 12.8 12.7 12.2 13.4 C12 13.7 12 14.1 12 14.4" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="12" cy="17.1" r="1.05" fill="#E87A88"/>
    <path d="M7.5 10.6 L7.5 13.4" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
  `,

  calendar: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.8" y="5.8" width="16.4" height="14" rx="2.8" fill="#FFF7E8" stroke="${INK}" stroke-width="2"/>
    <path d="M3.8 8.6 C3.8 7 5 5.8 6.6 5.8 L17.4 5.8 C19 5.8 20.2 7 20.2 8.6 L20.2 10.4 L3.8 10.4 Z" fill="#F295A1" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.2 3.8 L8.2 7.2 M15.8 3.8 L15.8 7.2" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="8.2" cy="13.8" r="1.15" fill="#D59A64"/>
    <circle cx="12" cy="13.8" r="1.15" fill="#D59A64"/>
    <circle cx="15.8" cy="13.8" r="1.15" fill="#98C379"/>
    <circle cx="8.2" cy="16.9" r="1.15" fill="#D59A64"/>
    <circle cx="12" cy="16.9" r="1.15" fill="#E87A88"/>
    <path d="M6.2 7.4 L10.2 7.4" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
  `,

  spinnerWheel: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="12.6" r="7.8" fill="#FFF6E5" stroke="${INK}" stroke-width="2"/>
    <path d="M12 12.6 L12 4.8 A7.8 7.8 0 0 1 19.8 12.6 Z" fill="#F5C451" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M12 12.6 L19.8 12.6 A7.8 7.8 0 0 1 12 20.4 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M12 12.6 L12 20.4 A7.8 7.8 0 0 1 4.2 12.6 Z" fill="#A6CB8A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M12 12.6 L4.2 12.6 A7.8 7.8 0 0 1 12 4.8 Z" fill="#B8E0F7" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="12" cy="12.6" r="7.8" fill="none" stroke="${INK}" stroke-width="2"/>
    <circle cx="12" cy="12.6" r="2.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.8"/>
    <path d="M10.2 3.2 L13.8 3.2 L12 6.4 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
  `,

  guidebook: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.4 6.2 C5.4 4.8 6.4 4 7.8 4 L18.4 4 L18.4 17.8 L7.4 17.8 C6.2 17.8 5.4 18.4 5.4 19.2 Z" fill="#A6CB8A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M5.4 17.8 C5.4 16.8 6.3 16 7.5 16 L18.4 16 L18.4 20 L7.5 20 C6.3 20 5.4 19.1 5.4 17.8 Z" fill="#FFF6E5" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.6 4.2 L8.6 16" stroke="${GRAIN}" stroke-width="1.4"/>
    <path d="M14.2 4 L16.2 4 L16.2 9.4 L15.2 8.4 L14.2 9.4 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M11 10.6 L13.8 10.6 M11 13 L15 13" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M7.6 18 L16.6 18" stroke="${GRAIN}" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
  `,

  settings: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M10.4 3.4 L13.6 3.4 L14.2 5.6 C14.9 5.9 15.6 6.3 16.2 6.8 L18.3 6.1 L19.9 8.9 L18.2 10.5 C18.3 11.3 18.3 12.1 18.2 12.9 L19.9 14.5 L18.3 17.3 L16.2 16.6 C15.6 17.1 14.9 17.5 14.2 17.8 L13.6 20 L10.4 20 L9.8 17.8 C9.1 17.5 8.4 17.1 7.8 16.6 L5.7 17.3 L4.1 14.5 L5.8 12.9 C5.7 12.1 5.7 11.3 5.8 10.5 L4.1 8.9 L5.7 6.1 L7.8 6.8 C8.4 6.3 9.1 5.9 9.8 5.6 Z" fill="#F2DFC2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <circle cx="12" cy="11.7" r="3.4" fill="#FFF8EC" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="12" cy="11.7" r="1.2" fill="#F5C451"/>
  `,

  moodCozy: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FDE2C4" stroke="${INK}" stroke-width="2"/>
    <path d="M7.8 11.2 Q 9.2 9.4 10.6 11.2 M13.4 11.2 Q 14.8 9.4 16.2 11.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="7.4" cy="13.4" rx="1.6" ry="0.95" fill="#F295A1" opacity="0.8"/>
    <ellipse cx="16.6" cy="13.4" rx="1.6" ry="0.95" fill="#F295A1" opacity="0.8"/>
    <path d="M9.6 14.4 Q 12 16 14.4 14.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M18.6 3.6 C18.9 4.8 19.5 5.4 20.6 5.7 C19.5 6 18.9 6.6 18.6 7.8 C18.3 6.6 17.7 6 16.6 5.7 C17.7 5.4 18.3 4.8 18.6 3.6 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
  `,

  moodMiss: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11.6" cy="12" r="7.8" fill="#FAD7DC" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 9.6 L9.8 8.8 M15.6 9.6 L13.4 8.8" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="8.9" cy="11.8" r="1.15" fill="${INK}"/>
    <circle cx="14.3" cy="11.8" r="1.15" fill="${INK}"/>
    <path d="M9.6 15.2 Q 11.6 14 13.6 15.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M19.2 7.8 C18.2 6.8 17.2 6.1 17.7 5 C18.1 4.2 18.9 4.5 19.2 5.2 C19.5 4.5 20.3 4.2 20.7 5 C21.2 6.1 20.2 6.8 19.2 7.8 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  moodHungry: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FFE9B5" stroke="${INK}" stroke-width="2"/>
    <circle cx="8.8" cy="10.8" r="1.25" fill="${INK}"/>
    <circle cx="15.2" cy="10.8" r="1.25" fill="${INK}"/>
    <ellipse cx="7.3" cy="13.2" rx="1.5" ry="0.9" fill="#F295A1" opacity="0.75"/>
    <ellipse cx="16.7" cy="13.2" rx="1.5" ry="0.9" fill="#F295A1" opacity="0.75"/>
    <path d="M8.8 13.8 Q 12 16 15.2 13.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M12.6 14.9 C13.2 16.8 14.8 16.8 14.8 14.6" fill="#F295A1" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  moodBusy: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#D4E8C9" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 9.4 L10.4 10.2 M16.4 9.4 L13.6 10.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="9.2" cy="12" r="1.15" fill="${INK}"/>
    <circle cx="14.8" cy="12" r="1.15" fill="${INK}"/>
    <path d="M10 15.2 L14 15.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M19.2 6.8 C19.9 8.2 20.6 9.2 20.6 10.1 C20.6 11 19.9 11.6 19.2 11.6 C18.5 11.6 17.8 11 17.8 10.1 C17.8 9.2 18.5 8.2 19.2 6.8 Z" fill="#B8E0F7" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  moodSleepy: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11.4" cy="12" r="7.8" fill="#DDD7F0" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 11.4 Q 8.9 12.8 10.2 11.4 M12.6 11.4 Q 13.9 12.8 15.2 11.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="11.4" cy="15.2" rx="1.4" ry="1.1" fill="#E899A2" stroke="${INK}" stroke-width="1.4"/>
    <path d="M17.4 5.2 L20.4 5.2 L17.6 8.4 L20.6 8.4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.4 3.4 L17.1 3.4 L15.5 5.2 L17.2 5.2" fill="none" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  moodHappy: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FFE69A" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 10.6 Q 9 8.8 10.4 10.6 M13.6 10.6 Q 15 8.8 16.4 10.6" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="7.1" cy="12.8" rx="1.5" ry="0.95" fill="#F295A1" opacity="0.85"/>
    <ellipse cx="16.9" cy="12.8" rx="1.5" ry="0.95" fill="#F295A1" opacity="0.85"/>
    <path d="M8.6 13.6 L15.4 13.6 C15 16.4 13.6 17.4 12 17.4 C10.4 17.4 9 16.4 8.6 13.6 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M7.6 6.8 A6.2 6.2 0 0 1 11.2 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  nudge: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.4 16 C6.4 12.2 7.6 6.8 12 6.8 C16.4 6.8 17.6 12.2 17.6 16 L19 17.6 L5 17.6 Z" fill="#F8C86D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="12" cy="5.4" r="1.4" fill="#F295A1" stroke="${INK}" stroke-width="1.6"/>
    <path d="M9.8 17.6 A2.2 2.2 0 0 0 14.2 17.6" fill="#E5A952" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M4.2 8.2 Q 2.8 10.6 3.8 13 M19.8 8.2 Q 21.2 10.6 20.2 13" fill="none" stroke="#E87A88" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M9.4 10.8 C9.8 9.2 10.8 8.6 11.8 8.6" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
  `,

  undo: `
    <circle cx="12" cy="12" r="8.4" fill="#FFF3DC" fill-opacity="0.85"/>
    <path d="M8.4 5.6 L4.6 9.4 L8.4 13.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.8 9.4 L14.2 9.4 C17.3 9.4 19.6 11.7 19.6 14.6 C19.6 17.4 17.3 19.4 14.2 19.4 L10.2 19.4" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  volume: `
    <circle cx="12" cy="12" r="8.6" fill="#FFF3DC" fill-opacity="0.75"/>
    <path d="M4.2 9.6 L7.8 9.6 L12.4 5.8 L12.4 18.2 L7.8 14.4 L4.2 14.4 C3.5 14.4 3.1 13.8 3.1 13.1 L3.1 10.9 C3.1 10.2 3.5 9.6 4.2 9.6 Z" fill="#F2B880" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.2 9.6 C16.3 10.9 16.3 13.1 15.2 14.4" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M17.8 7.6 C19.6 9.9 19.6 14.1 17.8 16.4" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M20.2 5.8 C22.4 9.1 22.4 14.9 20.2 18.2" fill="none" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  exportSave: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.2 13.8 L4.2 17.8 C4.2 19.1 5.2 20 6.5 20 L17.5 20 C18.8 20 19.8 19.1 19.8 17.8 L19.8 13.8" fill="#A6CB8A" fill-opacity="0.55" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 14.6 L12 4.6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M8.2 8.4 L12 4.4 L15.8 8.4" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="17.1" r="1.1" fill="#FFFDF7"/>
  `,

  importSave: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.2 13.8 L4.2 17.8 C4.2 19.1 5.2 20 6.5 20 L17.5 20 C18.8 20 19.8 19.1 19.8 17.8 L19.8 13.8" fill="#B8E0F7" fill-opacity="0.65" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 4.2 L12 14.2" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M8.2 10.6 L12 14.6 L15.8 10.6" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="17.3" r="1.1" fill="#FFFDF7"/>
  `,

  dice: `
    <ellipse cx="12" cy="21" rx="7" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-8 12 11.6)">
      <rect x="4.6" y="4.2" width="14.8" height="14.8" rx="3.4" fill="#FFF7E8" stroke="${INK}" stroke-width="2"/>
      <path d="M6.6 6.2 L13.4 6.2" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="8.6" cy="8.2" r="1.3" fill="${INK}"/>
      <circle cx="15.4" cy="8.2" r="1.3" fill="${INK}"/>
      <circle cx="12" cy="11.6" r="1.45" fill="#E87A88"/>
      <circle cx="8.6" cy="15" r="1.3" fill="${INK}"/>
      <circle cx="15.4" cy="15" r="1.3" fill="${INK}"/>
    </g>
  `,

  styleBoy: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6 20 C6 16.8 8.6 15.2 12 15.2 C15.4 15.2 18 16.8 18 20 Z" fill="#98C379" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="12" cy="10.4" r="5" fill="#FFE4C9" stroke="${INK}" stroke-width="2"/>
    <path d="M6.8 9.8 C7 6.2 9.4 4.2 12.6 4.4 C15.2 4.6 17.2 6.6 17.2 9.8 C15.8 8.6 14 8.2 12 8.4 C10 8.6 8.2 8.8 6.8 9.8 Z" fill="#6E5041" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="10.2" cy="10.8" r="0.8" fill="${INK}"/>
    <circle cx="13.8" cy="10.8" r="0.8" fill="${INK}"/>
    <path d="M10.6 12.8 Q 12 13.8 13.4 12.8" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  styleGirl: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.2 20 C6.2 16.8 8.6 15.4 12 15.4 C15.4 15.4 17.8 16.8 17.8 20 Z" fill="#F295A1" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6.4 13.8 L6.4 9.6 C6.4 6 8.8 4 12 4 C15.2 4 17.6 6 17.6 9.6 L17.6 13.8 C16.6 14.4 15.6 14.2 15 13.4 L9 13.4 C8.4 14.2 7.4 14.4 6.4 13.8 Z" fill="#6E5041" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="12" cy="10.6" r="4.6" fill="#FFE4C9" stroke="${INK}" stroke-width="1.9"/>
    <path d="M7.6 9.2 C9.6 7.4 14.4 7.4 16.4 9.2 C15.8 6.4 14.2 5.4 12 5.4 C9.8 5.4 8.2 6.4 7.6 9.2 Z" fill="#6E5041"/>
    <path d="M15.8 5.8 C14.6 5.2 14.4 3.8 15.6 4.2 C16.4 4.5 16.8 5.2 17.4 4.2 C18.2 3.8 18.4 5.2 17.2 5.8 Z" fill="#F295A1" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="10.3" cy="11" r="0.8" fill="${INK}"/>
    <circle cx="13.7" cy="11" r="0.8" fill="${INK}"/>
    <path d="M10.8 12.9 Q 12 13.9 13.2 12.9" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  styleCozy: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.2 20 C6.2 16.8 8.6 15.2 12 15.2 C15.4 15.2 17.8 16.8 17.8 20 Z" fill="#F5C451" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="7.8" y="14.6" width="8.4" height="2.8" rx="1.4" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="12" cy="10.8" r="4.8" fill="#FFE4C9" stroke="${INK}" stroke-width="2"/>
    <path d="M6.8 9.2 C6.8 6.4 9.1 4.8 12 4.8 C14.9 4.8 17.2 6.4 17.2 9.2 Z" fill="#A6CB8A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="6.2" y="8" width="11.6" height="2.4" rx="1.2" fill="#FFF3DC" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="12" cy="4" r="1.4" fill="#FFF3DC" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="10.2" cy="11.6" r="0.8" fill="${INK}"/>
    <circle cx="13.8" cy="11.6" r="0.8" fill="${INK}"/>
    <path d="M10.7 13.4 Q 12 14.3 13.3 13.4" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  faceSticker: `
    <ellipse cx="12" cy="21" rx="7" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5 4.4 L19 4.4 L19 14.6 L14.6 19 L5 19 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14.6 19 L14.6 14.6 L19 14.6 Z" fill="#F2DFC2" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="11.8" cy="11.2" r="4.8" fill="#FFE5B8" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="10.1" cy="10.6" r="0.8" fill="${INK}"/>
    <circle cx="13.5" cy="10.6" r="0.8" fill="${INK}"/>
    <ellipse cx="9.1" cy="12" rx="0.95" ry="0.6" fill="#F295A1" opacity="0.8"/>
    <ellipse cx="14.5" cy="12" rx="0.95" ry="0.6" fill="#F295A1" opacity="0.8"/>
    <path d="M10.5 12.6 Q 11.8 13.8 13.1 12.6" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  blockBake: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.8" y="4.2" width="16.4" height="15.4" rx="2.8" fill="#E3B178" stroke="${INK}" stroke-width="2"/>
    <rect x="5.8" y="6.2" width="5.4" height="5.4" rx="1.3" fill="#F5C451" stroke="${INK}" stroke-width="1.6"/>
    <rect x="12.8" y="6.2" width="5.4" height="5.4" rx="1.3" fill="#F295A1" stroke="${INK}" stroke-width="1.6"/>
    <rect x="5.8" y="12.8" width="5.4" height="5.2" rx="1.3" fill="#A6CB8A" stroke="${INK}" stroke-width="1.6"/>
    <rect x="12.8" y="12.8" width="5.4" height="5.2" rx="1.3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.6"/>
    <path d="M7 7.6 L9.4 7.6 M14 7.6 L16.4 7.6" stroke="#FFFDF7" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
  `,

  bobaPop: `
    <ellipse cx="12" cy="21" rx="5.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M13.6 3 L12.2 10.6" stroke="#E87A88" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M13.6 3 L12.2 10.6" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M6.8 9.2 L17.2 9.2 L15.8 19.6 L8.2 19.6 Z" fill="#F5DFC2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M7.6 13.8 L16.4 13.8 L15.8 19.2 L8.2 19.2 Z" fill="#DFB081" opacity="0.75"/>
    <path d="M6.4 9.2 C6.4 6.6 8.9 5.2 12 5.2 C15.1 5.2 17.6 6.6 17.6 9.2 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="9.8" cy="17.8" r="1.15" fill="${INK}"/>
    <circle cx="12.4" cy="18.1" r="1.15" fill="${INK}"/>
    <circle cx="14.5" cy="17.2" r="1.05" fill="${INK}"/>
    <circle cx="11.2" cy="15.8" r="1" fill="${GRAIN}"/>
  `,

  bentoPack: `
    <ellipse cx="12" cy="21" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.2" y="5.4" width="17.6" height="13.6" rx="3" fill="#D59A64" stroke="${INK}" stroke-width="2"/>
    <rect x="4.8" y="7" width="14.4" height="10.4" rx="1.8" fill="#FFF6E8" stroke="${INK}" stroke-width="1.5"/>
    <path d="M12.2 7.2 L12.2 17.2" stroke="${INK}" stroke-width="1.6"/>
    <path d="M8.5 8.8 L11 13.6 C11.3 14.3 10.8 15 10.1 15 L6.9 15 C6.2 15 5.7 14.3 6 13.6 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M7.3 13 L9.7 13 L9.7 15 L7.3 15 Z" fill="${INK}"/>
    <ellipse cx="15.8" cy="10.4" rx="2.1" ry="1.7" fill="#F5C451" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="14.6" cy="14.5" r="1.45" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="17.1" cy="14.5" r="1.4" fill="#98C379" stroke="${INK}" stroke-width="1.3"/>
  `,

  kayaToast: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.8 9.2 L15.4 6.2 L19.2 14.8 L8.4 18.2 Z" fill="#D99B5E" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6.4 10.6 L15 8.2 L17.6 14 L9 16.6 Z" fill="#FFF0CF"/>
    <path d="M5.6 12.6 L17.8 9.2 L19.2 12.2 L7 15.8 Z" fill="#A6CB8A" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="9.6" y="10.6" width="4.4" height="2.8" rx="0.7" transform="rotate(-15 11.8 12)" fill="#FFE57F" stroke="${INK}" stroke-width="1.4"/>
    <path d="M6.2 9.4 L11.4 7.8" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
  `,

  matchaPour: `
    <ellipse cx="12" cy="21" rx="7.4" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-22 8.4 7.4)">
      <path d="M4.2 5.4 L12.2 5.4 L11.6 10.2 C11.4 11.6 10.2 12.2 8.2 12.2 C6.2 12.2 5 11.6 4.8 10.2 Z" fill="#FFF4DF" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <ellipse cx="8.2" cy="5.6" rx="4" ry="1.3" fill="#98C379" stroke="${INK}" stroke-width="1.4"/>
    </g>
    <path d="M12.2 9 C13.2 10.6 13.4 12.8 13.2 15.2" fill="none" stroke="#98C379" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9.6 14.8 L18.6 14.8 L18 18.6 C17.8 19.6 16.6 20.2 14.1 20.2 C11.6 20.2 10.4 19.6 10.2 18.6 Z" fill="#F2DFC2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <ellipse cx="14.1" cy="14.8" rx="4.5" ry="1.4" fill="#A6CB8A" stroke="${INK}" stroke-width="1.6"/>
  `,

  lanternFish: `
    <ellipse cx="11.2" cy="21" rx="6.8" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M11.6 3.2 L11.6 6.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="10.4" cy="12.8" rx="6.2" ry="4.8" fill="#F8A86C" stroke="${INK}" stroke-width="2"/>
    <path d="M16.2 12.6 L20.6 9 L19.6 12.8 L20.8 16.4 Z" fill="#F28594" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <ellipse cx="10.4" cy="12.8" rx="3.8" ry="2.8" fill="#FFE09A" opacity="0.6"/>
    <path d="M11.6 7.8 C12.4 9.8 12.4 15.6 11.6 17.6" fill="none" stroke="${GRAIN}" stroke-width="1.4"/>
    <circle cx="7.4" cy="11.8" r="1.15" fill="${INK}"/>
    <circle cx="7.1" cy="11.4" r="0.4" fill="#FFFDF7"/>
    <path d="M10.4 17.6 L10.4 20.4" stroke="#E87A88" stroke-width="2" stroke-linecap="round"/>
    <path d="M7.6 9.8 A4.2 4.2 0 0 1 11.2 8.8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
  `,

  trophy: `
    <ellipse cx="12" cy="21" rx="6.4" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.8 6.4 L4.4 6.4 C4.2 9.4 5.4 11.2 7.6 11.4 M17.2 6.4 L19.6 6.4 C19.8 9.4 18.6 11.2 16.4 11.4" fill="none" stroke="#E5A952" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 6.4 L4.4 6.4 C4.2 9.4 5.4 11.2 7.6 11.4 M17.2 6.4 L19.6 6.4 C19.8 9.4 18.6 11.2 16.4 11.4" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 4.4 L17.2 4.4 L16.6 10.6 C16.3 13.4 14.5 14.8 12 14.8 C9.5 14.8 7.7 13.4 7.4 10.6 Z" fill="#F5C451" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 14.8 L12 17.6" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="8.2" y="17.2" width="7.6" height="2.8" rx="1.2" fill="#D59A64" stroke="${INK}" stroke-width="1.8"/>
    <path d="M9.2 6.8 L9.6 10.4" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  star: `
    <ellipse cx="12" cy="21" rx="6.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 3.8 L14.5 8.9 L20.1 9.7 L16 13.6 L17 19.2 L12 16.5 L7 19.2 L8 13.6 L3.9 9.7 L9.5 8.9 Z" fill="#F5C451" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 5.4 L13.8 9.2 L10.2 10.4 Z" fill="#FFF7D6" opacity="0.72"/>
  `,

  starEmpty: `
    <path d="M12 3.8 L14.5 8.9 L20.1 9.7 L16 13.6 L17 19.2 L12 16.5 L7 19.2 L8 13.6 L3.9 9.7 L9.5 8.9 Z" fill="#FFF6E8" fill-opacity="0.72" stroke="${GRAIN}" stroke-width="1.8" stroke-dasharray="2.6 2.1" stroke-linejoin="round"/>
  `,

  quest: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.4 5.2 L17.6 5.2 L17.6 18.8 L6.4 18.8 Z" fill="#FFF5DF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="4.8" y="3.8" width="14.4" height="3" rx="1.5" fill="#E3B178" stroke="${INK}" stroke-width="1.8"/>
    <rect x="4.8" y="17.2" width="14.4" height="3" rx="1.5" fill="#E3B178" stroke="${INK}" stroke-width="1.8"/>
    <path d="M9 10.2 L14.8 10.2 M9 13.4 L13.4 13.4" stroke="${GRAIN}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="15.8" cy="14.6" r="2.2" fill="#E87A88" stroke="${INK}" stroke-width="1.4"/>
  `,

  flame: `
    <ellipse cx="12" cy="21" rx="5.4" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 3.4 C15.2 6.8 18.2 9.8 18.2 14 C18.2 17.6 15.5 20 12 20 C8.5 20 5.8 17.6 5.8 14 C5.8 11.4 7.1 9.4 8.6 7.8 C8.8 9.2 9.8 9.8 10.6 9.2 C10.4 6.8 11 4.8 12 3.4 Z" fill="#F29463" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 10.2 C13.8 12.2 15 13.6 15 15.4 C15 17.2 13.6 18.4 12 18.4 C10.4 18.4 9 17.2 9 15.4 C9 13.6 10.2 12.2 12 10.2 Z" fill="#FFE074" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="12" cy="15.8" r="1" fill="#FFFDF7"/>
  `,

  keybowl: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-24 14.5 9.2)">
      <circle cx="16.4" cy="8.4" r="2.8" fill="#F5C451" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="16.4" cy="8.4" r="0.9" fill="#FFFDF7"/>
      <path d="M13.6 8.4 L8.6 8.4 M10 8.4 L10 10.4 M11.8 8.4 L11.8 9.8" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    </g>
    <path d="M3.6 13.4 L20.4 13.4 C20 17.8 16.8 20 12 20 C7.2 20 4 17.8 3.6 13.4 Z" fill="#E8D8C3" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="12" cy="13.4" rx="8.4" ry="2.1" fill="#FFF6E8" stroke="${INK}" stroke-width="1.8"/>
    <path d="M6.8 16.2 Q 12 17.8 17.2 16.2" fill="none" stroke="#98C379" stroke-width="1.7" stroke-linecap="round"/>
  `,

  chevronLeft: `
    <circle cx="12" cy="12" r="8.2" fill="#FFF3DC" fill-opacity="0.82"/>
    <path d="M14.4 6.2 L8.6 12 L14.4 17.8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  chevronRight: `
    <circle cx="12" cy="12" r="8.2" fill="#FFF3DC" fill-opacity="0.82"/>
    <path d="M9.6 6.2 L15.4 12 L9.6 17.8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  chevronDown: `
    <circle cx="12" cy="12" r="8.2" fill="#FFF3DC" fill-opacity="0.82"/>
    <path d="M6.4 9.6 L12 15.2 L17.6 9.6" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  appleApp: `
    <ellipse cx="12" cy="21.1" rx="6.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="6" y="2.8" width="12" height="18" rx="3.4" fill="#DDF0FB" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="9.6" y="4.7" width="4.8" height="1.5" rx="0.75" fill="${INK}"/>
    <path d="M8.6 12.2 L12 9.4 L15.4 12.2 L15.4 15.8 C15.4 16.3 15 16.7 14.5 16.7 L9.5 16.7 C9 16.7 8.6 16.3 8.6 15.8 Z" fill="#FFF5DF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7.9 12.4 L12 8.8 L16.1 12.4" fill="none" stroke="#EE9E91" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 14.9 C11.2 14.2 10.6 13.7 10.6 13.1 C10.6 12.6 11 12.3 11.4 12.3 C11.7 12.3 11.9 12.5 12 12.7 C12.1 12.5 12.3 12.3 12.6 12.3 C13 12.3 13.4 12.6 13.4 13.1 C13.4 13.7 12.8 14.2 12 14.9 Z" fill="#E87A88"/>
    <path d="M10.2 18.7 L13.8 18.7" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  download: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4" y="14.2" width="16" height="5.4" rx="2.4" fill="#FFF3DC" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 4.2 L12 13.4" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M8.1 9.8 L12 13.8 L15.9 9.8" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="17" cy="16.9" r="1" fill="#98C379" stroke="${INK}" stroke-width="1.1"/>
  `,

  dynamicIsland: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="5" y="2.8" width="14" height="17.8" rx="4" fill="#FFF5E4" stroke="${INK}" stroke-width="2"/>
    <rect x="7.5" y="5.2" width="9" height="4.2" rx="2.1" fill="${INK}"/>
    <circle cx="10" cy="7.3" r="1.2" fill="#E87A88"/>
    <circle cx="14.1" cy="7.3" r="0.95" fill="#F5C451"/>
    <rect x="7.8" y="11.6" width="8.4" height="2.4" rx="1.2" fill="#C9E3B6" stroke="${INK}" stroke-width="1.2"/>
    <rect x="7.8" y="15.3" width="5.2" height="2.1" rx="1" fill="#F7C7CF" stroke="${INK}" stroke-width="1.1"/>
  `,

  widgetGrid: `
    <ellipse cx="12" cy="21.1" rx="7.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.4" y="3.6" width="7.8" height="7.8" rx="2.4" fill="#FCE08B" stroke="${INK}" stroke-width="1.9"/>
    <rect x="12.8" y="3.6" width="7.8" height="7.8" rx="2.4" fill="#F7C7CF" stroke="${INK}" stroke-width="1.9"/>
    <rect x="3.4" y="13" width="17.2" height="6.8" rx="2.6" fill="#C9E3B6" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="7.3" cy="7.5" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
    <path d="M16.7 9.4 C15.7 8.5 14.9 7.8 14.9 6.9 C14.9 6.2 15.4 5.8 16 5.8 C16.3 5.8 16.5 6 16.7 6.3 C16.9 6 17.1 5.8 17.4 5.8 C18 5.8 18.5 6.2 18.5 6.9 C18.5 7.8 17.7 8.5 16.7 9.4 Z" fill="#E87A88"/>
    <path d="M6.8 16.4 L17.2 16.4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  `,

  batteryLeaf: `
    <ellipse cx="11.5" cy="20.4" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <rect x="2.8" y="6.8" width="16.8" height="10.4" rx="3" fill="#FFF9EE" stroke="${INK}" stroke-width="2"/>
    <rect x="20.1" y="9.8" width="1.9" height="4.4" rx="0.95" fill="${INK}"/>
    <rect x="4.8" y="8.8" width="12.8" height="6.4" rx="1.6" fill="#D5ECC3"/>
    <path d="M8.4 13.7 C8.4 10.6 10.8 9.2 14.2 9.5 C14 12.6 11.7 14.4 8.4 13.7 Z" fill="#82B66A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M8.6 13.6 L12.4 10.9" stroke="#FFFDF7" stroke-width="1.2" stroke-linecap="round"/>
  `,

  bellNotify: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 4.2 C8.5 4.2 6.2 6.7 6.2 10.4 L6.2 14.2 L4.4 16.4 L19.6 16.4 L17.8 14.2 L17.8 10.4 C17.8 6.7 15.5 4.2 12 4.2 Z" fill="#FCE08B" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="12" cy="18.2" r="2.1" fill="#E8A962" stroke="${INK}" stroke-width="1.7"/>
    <path d="M10.4 4.4 C10.4 3.4 11.1 2.7 12 2.7 C12.9 2.7 13.6 3.4 13.6 4.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="17.6" cy="6.2" r="2.8" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/>
  `,

  shareIos: `
    <ellipse cx="12" cy="21.2" rx="6.8" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.2 10.4 L6.4 10.4 C5.4 10.4 4.6 11.2 4.6 12.2 L4.6 17.8 C4.6 18.8 5.4 19.6 6.4 19.6 L17.6 19.6 C18.6 19.6 19.4 18.8 19.4 17.8 L19.4 12.2 C19.4 11.2 18.6 10.4 17.6 10.4 L15.8 10.4" fill="#FFF5DF" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 14.2 L12 4.2" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M8.6 7.4 L12 3.9 L15.4 7.4" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  plane: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.2 11.4 L20.4 4.4 L16.2 19.2 L11.4 14.2 L3.2 11.4 Z" fill="#FFF5E0" stroke="${INK}" stroke-width="1.95" stroke-linejoin="round"/>
    <path d="M20.4 4.4 L11.4 14.2 L11.6 19.2 L14.4 16.4" fill="#DDF0FB" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.4 11.2 L16.8 6.8" stroke="#E87A88" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2.4 2.2"/>
  `,

  passport: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="5" y="3.4" width="14" height="17" rx="2.8" fill="#89B5D9" stroke="${INK}" stroke-width="2"/>
    <path d="M8.2 3.4 L8.2 20.4" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="13.4" cy="10.8" r="3.4" fill="#FFF5DF" stroke="${INK}" stroke-width="1.6"/>
    <path d="M13.4 12.6 C12.4 11.8 11.7 11.2 11.7 10.4 C11.7 9.8 12.2 9.4 12.7 9.4 C13 9.4 13.3 9.6 13.4 9.9 C13.5 9.6 13.8 9.4 14.1 9.4 C14.6 9.4 15.1 9.8 15.1 10.4 C15.1 11.2 14.4 11.8 13.4 12.6 Z" fill="#E87A88"/>
    <path d="M10.4 16.8 L16.4 16.8" stroke="#FCE08B" stroke-width="1.8" stroke-linecap="round"/>
  `,

  boutique: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M8.6 8.6 C8.6 5.6 10.1 4.2 12 4.2 C13.9 4.2 15.4 5.6 15.4 8.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M4.8 8.6 L19.2 8.6 L20.4 19.4 L3.6 19.4 Z" fill="#F9CDD6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M9.6 8.6 L9 19.4 M14.4 8.6 L15 19.4" stroke="#FFF9EE" stroke-width="2.4"/>
    <path d="M9.6 8.6 L9 19.4 M14.4 8.6 L15 19.4" stroke="${INK}" stroke-width="1.2" opacity="0.45"/>
    <circle cx="12" cy="14" r="2.4" fill="#FCE08B" stroke="${INK}" stroke-width="1.5"/>
  `,

  holdHands: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 8.8 C10.7 7.6 9.6 6.7 9.6 5.5 C9.6 4.7 10.3 4.1 11 4.1 C11.5 4.1 11.8 4.4 12 4.8 C12.2 4.4 12.5 4.1 13 4.1 C13.7 4.1 14.4 4.7 14.4 5.5 C14.4 6.7 13.3 7.6 12 8.8 Z" fill="#F291A3" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M2.8 14.2 L7.6 14.2 C9 12.4 11.2 12.2 12.8 13.6 L11.4 17.6 C9.6 18.4 7.8 18 6.8 17.2 L2.8 17.2 Z" fill="#FAD2B4" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M21.2 14.2 L16.4 14.2 C15 12.4 12.8 12.2 11.2 13.6 L12.6 17.6 C14.4 18.4 16.2 18 17.2 17.2 L21.2 17.2 Z" fill="#FFE8D6" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M10.4 14.4 C11.4 13.4 12.6 13.4 13.6 14.4 M10.6 16.6 C11.6 15.8 12.6 15.8 13.6 16.6" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  `,

  cheekKiss: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <circle cx="10.4" cy="12.6" r="6.4" fill="#FFE8D6" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="7.8" cy="14" r="1.6" fill="#F5A6B4" opacity="0.72"/>
    <circle cx="12.8" cy="14" r="1.6" fill="#F5A6B4" opacity="0.72"/>
    <path d="M7.6 11.5 Q8.6 10.6 9.6 11.5 M11.4 11.5 Q12.4 10.6 13.4 11.5" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M9.6 14.6 Q10.6 15.6 11.6 14.6" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M17.8 10.6 C16.3 9.3 15 8.1 15 6.8 C15 5.8 15.8 5.2 16.7 5.2 C17.2 5.2 17.6 5.5 17.8 6 C18 5.5 18.4 5.2 18.9 5.2 C19.8 5.2 20.6 5.8 20.6 6.8 C20.6 8.1 19.3 9.3 17.8 10.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  cuddle: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M9.6 18.2 C7.2 16.2 3.8 13.6 3.8 10 C3.8 7.8 5.6 6.4 7.6 6.4 C8.8 6.4 9.5 7 9.9 7.8 C10.3 7 11.1 6.4 12.2 6.4 C14.2 6.4 15.8 7.8 15.8 10 C15.8 13.6 12.2 16.2 9.6 18.2 Z" fill="#F9B5C2" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M14.8 19 C12.8 17.4 10.2 15.3 10.2 12.4 C10.2 10.6 11.6 9.4 13.2 9.4 C14.1 9.4 14.6 9.9 14.9 10.5 C15.3 9.9 15.8 9.4 16.7 9.4 C18.3 9.4 19.8 10.6 19.8 12.4 C19.8 15.3 17 17.4 14.8 19 Z" fill="#FCE08B" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
  `,

  selfie: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-5 12 12)">
      <rect x="4.6" y="4" width="14.8" height="16.2" rx="2" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
      <rect x="6.6" y="5.8" width="10.8" height="9.4" rx="1.2" fill="#DDF0FB" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="9.8" cy="11.2" r="2.2" fill="#FAD2B4" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="14.2" cy="11.2" r="2.2" fill="#FFE8D6" stroke="${INK}" stroke-width="1.3"/>
      <path d="M12 9.4 C11.2 8.7 10.6 8.2 10.6 7.5 C10.6 7 11 6.7 11.4 6.7 C11.7 6.7 11.9 6.9 12 7.1 C12.1 6.9 12.3 6.7 12.6 6.7 C13 6.7 13.4 7 13.4 7.5 C13.4 8.2 12.8 8.7 12 9.4 Z" fill="#E87A88"/>
      <path d="M8.8 17.6 L15.2 17.6" stroke="${GRAIN}" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  `,

  eiffel: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 3.2 L12.9 9.2 L14.4 13.6 L17.6 19.8 L14 19.8 C13.6 16.4 10.4 16.4 10 19.8 L6.4 19.8 L9.6 13.6 L11.1 9.2 Z" fill="#F6C8D2" stroke="${INK}" stroke-width="1.85" stroke-linejoin="round"/>
    <path d="M8.4 14 L15.6 14 M9.8 9.6 L14.2 9.6" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="12" cy="3.2" r="1.4" fill="#FCE08B" stroke="${INK}" stroke-width="1.2"/>
  `,

  palmTree: `
    <ellipse cx="12" cy="21" rx="7" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M6.4 19.6 Q12 16.4 17.8 19.6 Z" fill="#F7D59C" stroke="${INK}" stroke-width="1.5"/>
    <path d="M12.2 18.8 Q11.4 13 13 8.2" fill="none" stroke="#B67B48" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M12.2 18.8 Q11.4 13 13 8.2" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M13 8.2 C9.6 6.2 6.2 7 4.4 9.6 C7.4 8.6 10.4 8.6 13 8.2 Z" fill="#88D27A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M13 8.2 C10.4 4.4 7.2 3.6 4.8 4.8 C7.8 5.4 10.6 6.6 13 8.2 Z" fill="#9EE08A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M13 8.2 C16.2 5.4 19 6 20.6 8.4 C17.6 8 15.2 8 13 8.2 Z" fill="#88D27A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M13 8.2 C15.8 4 18.8 3.8 20.2 5.2 C17.4 5.8 15 6.8 13 8.2 Z" fill="#9EE08A" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  torii: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <rect x="6.8" y="8.4" width="2.4" height="11.4" rx="0.8" fill="#EB6C6C" stroke="${INK}" stroke-width="1.6"/>
    <rect x="14.8" y="8.4" width="2.4" height="11.4" rx="0.8" fill="#EB6C6C" stroke="${INK}" stroke-width="1.6"/>
    <rect x="4.6" y="10.2" width="14.8" height="2.2" rx="0.8" fill="#F28585" stroke="${INK}" stroke-width="1.6"/>
    <path d="M3.2 5.8 Q12 8.2 20.8 5.8 L20.4 8.6 Q12 10.2 3.6 8.6 Z" fill="#EB6C6C" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="10.6" y="7.8" width="2.8" height="3.2" rx="0.6" fill="#FCE08B" stroke="${INK}" stroke-width="1.3"/>
  `,

  alpinePeak: `
    <ellipse cx="12" cy="21" rx="8.2" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M2.8 19.2 L9.4 7.8 L15.4 19.2 Z" fill="#9CC4EB" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M9.6 19.2 L15 9.8 L21.2 19.2 Z" fill="#B6D6F4" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M9.4 7.8 L12.2 12.6 L10.2 11.4 L8.6 12.8 L7 11.8 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M15 9.8 L17.6 13.8 L15.8 12.8 L14.4 13.8 L12.8 13 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
  `,

  micOn: `
    <ellipse cx="12" cy="21" rx="5.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="8.6" y="3.6" width="6.8" height="10.2" rx="3.4" fill="#A9DB90" stroke="${INK}" stroke-width="2"/>
    <path d="M10.4 7.2 L13.6 7.2 M10.4 10 L13.6 10" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M6.2 11.4 A5.8 5.8 0 0 0 17.8 11.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 17.2 L12 20 M9.2 20 L14.8 20" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  micOff: `
    <ellipse cx="12" cy="21" rx="5.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="8.6" y="3.6" width="6.8" height="10.2" rx="3.4" fill="#E6D8CC" stroke="${INK}" stroke-width="2"/>
    <path d="M6.2 11.4 A5.8 5.8 0 0 0 17.8 11.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M12 17.2 L12 20 M9.2 20 L14.8 20" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M4.8 4.8 L19.2 19.2" stroke="#D96B75" stroke-width="2.4" stroke-linecap="round"/>
  `,

  phoneLeave: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.4 14.6 C6.6 11.2 17.4 11.2 19.6 14.6 C20.4 15.8 19.2 17.2 17.8 16.8 L15.4 16 C14.6 15.8 14.2 14.8 14.2 14 C12.8 13.6 11.2 13.6 9.8 14 C9.8 14.8 9.4 15.8 8.6 16 L6.2 16.8 C4.8 17.2 3.6 15.8 4.4 14.6 Z" fill="#EC8686" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
  `,

  soundWave: `
    <path d="M4 10 L4 14 M8 7 L8 17 M12 4.5 L12 19.5 M16 7.5 L16 16.5 M20 10.5 L20 13.5" stroke="#5EA656" stroke-width="2.4" stroke-linecap="round"/>
  `,

  noiseCancel: `
    <ellipse cx="12" cy="21" rx="7" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 3.2 L19 6.2 L18.2 13.2 C17.6 16.8 15 19.2 12 20.5 C9 19.2 6.4 16.8 5.8 13.2 L5 6.2 Z" fill="#C9EAB5" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <path d="M8.5 11.8 L8.5 12.2 M11 8.8 L11 15.2 M13.5 10.2 L13.5 13.8 M16 11.4 L16 12.6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  `,

  rankCrown: `
    <ellipse cx="12" cy="20.6" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4 17.5 L5.2 8.2 L9.5 12.2 L12 5.4 L14.5 12.2 L18.8 8.2 L20 17.5 Z" fill="#FCE08B" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="4.6" y="16.4" width="14.8" height="2.6" rx="1.2" fill="#E8A962" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="12" cy="13.8" r="1.5" fill="#F291A3" stroke="${INK}" stroke-width="1.1"/>
  `,

  pinHeart: `
    <ellipse cx="12" cy="21" rx="5.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 19.6 C8.2 16.4 4.4 13.4 4.4 9.2 C4.4 6.6 6.4 4.8 8.7 4.8 C10.2 4.8 11.4 5.7 12 6.8 C12.6 5.7 13.8 4.8 15.3 4.8 C17.6 4.8 19.6 6.6 19.6 9.2 C19.6 13.4 15.8 16.4 12 19.6 Z" fill="#F7A7B8" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.4 9.6 C17.4 12.6 14.4 15.4 12 17.5 C13.9 16.4 18.4 13.3 18.4 9.6 Z" fill="#D96B82" opacity="0.48"/>
    <path d="M7 8.8 C7 7.3 8 6.5 9.3 6.5" fill="none" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
  `,

  destVenice: `
    <ellipse cx="12" cy="21" rx="8" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M3 16.6 Q12 13.6 21 16.6 L21 19.4 L3 19.4 Z" fill="#7AC8B8" stroke="${INK}" stroke-width="1.7"/>
    <path d="M5 16.4 C7 10.6 17 10.6 19 16.4" fill="none" stroke="#E9B898" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M5 16.4 C7 10.6 17 10.6 19 16.4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M6.8 14.2 Q12 15.2 17.2 13.8 L16.2 16.2 Q12 17.2 7.8 16 Z" fill="${GRAIN}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M9.2 11.4 A6 6 0 0 1 13.4 11" fill="none" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
  `,

  destSeoul: `
    <ellipse cx="12" cy="21" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <rect x="7" y="6.6" width="10" height="10.4" rx="5" fill="#F7C28C" stroke="${INK}" stroke-width="1.9"/>
    <rect x="8.8" y="4.8" width="6.4" height="2" rx="0.8" fill="${GRAIN}" stroke="${INK}" stroke-width="1.5"/>
    <rect x="8.8" y="16.6" width="6.4" height="2" rx="0.8" fill="${GRAIN}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M12 18.6 L12 20.6 M9.5 11.8 L14.5 11.8" stroke="#E06D75" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M9 9.2 A3.2 3.2 0 0 1 11.4 8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
  `,

  destTuscany: `
    <ellipse cx="12" cy="20.8" rx="6.8" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 12 L12 19.8" stroke="#6E9A54" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="12" cy="9.2" r="5.6" fill="#FCE068" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="12" cy="9.2" r="2.8" fill="#7D5238" stroke="${INK}" stroke-width="1.6"/>
    <path d="M8.8 16.6 Q12 15 15.2 16.6" stroke="#85BC6A" stroke-width="2" stroke-linecap="round"/>
    <path d="M8.8 6.4 A4.4 4.4 0 0 1 11.6 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
  `,

  destMaldives: `
    <ellipse cx="12" cy="21" rx="8" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M3 16.2 Q7.5 14.6 12 16.2 T21 16.2 L21 19.4 L3 19.4 Z" fill="#6FD4D8" stroke="${INK}" stroke-width="1.7"/>
    <path d="M6.6 12 L12 6.8 L17.4 12 Z" fill="#F2CE92" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="8.2" y="12" width="7.6" height="4.2" fill="#FFF7E8" stroke="${INK}" stroke-width="1.7"/>
    <path d="M8.8 10.6 L11.8 7.8" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
  `,

  candySwap: `
    <ellipse cx="12" cy="21.1" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="8.1" cy="8.2" r="4" fill="#F599AE" stroke="${INK}" stroke-width="1.95"/>
    <path d="M6.4 7.1 A2.4 2.4 0 0 1 8.4 5.8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
    <rect x="12.2" y="4.3" width="7.8" height="7.8" rx="2.6" fill="#FCE08B" stroke="${INK}" stroke-width="1.95"/>
    <path d="M13.9 6.1 L16.5 6.1" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
    <rect x="4.1" y="12.1" width="7.8" height="7.8" rx="2.6" fill="#9FD4F5" stroke="${INK}" stroke-width="1.95"/>
    <path d="M5.8 13.9 L8.4 13.9" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
    <circle cx="15.9" cy="16" r="4" fill="#B6E09E" stroke="${INK}" stroke-width="1.95"/>
    <path d="M14.2 14.9 A2.4 2.4 0 0 1 16.2 13.6" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
    <path d="M12 10.2 L13.8 12 L12 13.8 L10.2 12 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  paperGlide: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.4 17.6 C5.8 18.2 8.2 17.4 9.8 15.8" fill="none" stroke="#E87A88" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="2.2 2.2"/>
    <path d="M3.2 11.2 L20.6 4.4 L15 19.2 L10.8 13.8 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M20.6 4.4 L10.8 13.8 L11.4 18.8 L13.8 16.1" fill="#CFE7F8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.2 10.8 L15.8 7" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>
    <circle cx="14.2" cy="12.6" r="1.4" fill="#E87A88" stroke="${INK}" stroke-width="1.1"/>
  `,

  acornSling: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M7.2 6.6 L10.4 13.2 L10.4 19.6 L13.6 19.6 L13.6 13.2 L16.8 6.6 L14.6 5.8 L12 11.4 L9.4 5.8 Z" fill="#C98A55" stroke="${INK}" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 7.2 Q12 13.2 17.2 7.2" fill="none" stroke="#E87A88" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="12" cy="9.8" r="2.9" fill="#DDA064" stroke="${INK}" stroke-width="1.8"/>
    <path d="M9.3 8.8 C9.8 7 14.2 7 14.7 8.8 Z" fill="#8D5E3C" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M10.6 10.2 A1.8 1.8 0 0 1 12.2 9.2" fill="none" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
    <path d="M11.4 14.6 L11.4 18.2" stroke="#FFFDF7" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
  `,

  citrusSlice: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11.8" cy="12.2" r="7.6" fill="#F8C846" stroke="${INK}" stroke-width="2"/>
    <circle cx="11.8" cy="12.2" r="5.7" fill="#FFF9E2" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="11.8" cy="12.2" r="4.6" fill="#FCE279"/>
    <path d="M6.8 12.2 L16.8 12.2 M11.8 7.2 L11.8 17.2 M8.3 8.7 L15.3 15.7 M15.3 8.7 L8.3 15.7" stroke="#FFF9E2" stroke-width="1.35" stroke-linecap="round"/>
    <circle cx="11.8" cy="12.2" r="1.1" fill="#FFFDF7" stroke="${INK}" stroke-width="1.1"/>
    <path d="M7.2 7.2 A6.3 6.3 0 0 1 11.4 5.5" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.78"/>
    <path d="M4.2 18.2 L19.8 4.6" stroke="#FFFDF7" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M4.2 18.2 L19.8 4.6" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="19.2" cy="9.4" r="1" fill="#FCE068" stroke="${INK}" stroke-width="1.1"/>
  `,

  cloudHop: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M9.6 11.2 C8.8 7.6 9.6 4.8 10.9 5 C11.9 5.2 12 8 11.6 11.2 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <path d="M14.4 11.2 C15.2 7.6 14.4 4.8 13.1 5 C12.1 5.2 12 8 12.4 11.2 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <path d="M6 18.2 C3.7 18.2 3 15.2 5.2 13.9 C5.7 10.8 9.4 9.8 11.4 11.6 C13.2 9 17.6 9.8 18.1 13.4 C20.5 14.2 20.1 18.2 17.3 18.2 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6.4 16.9 L17.2 16.9" stroke="#D7E6F7" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M7.6 12.4 A3.2 3.2 0 0 1 10.4 11.4" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M18.6 4.4 C18.9 5.6 19.6 6.3 20.8 6.6 C19.6 6.9 18.9 7.6 18.6 8.8 C18.3 7.6 17.6 6.9 16.4 6.6 C17.6 6.3 18.3 5.6 18.6 4.4 Z" fill="#FCE068" stroke="${INK}" stroke-width="1.25" stroke-linejoin="round"/>
  `,

  mouseBoop: `
    <ellipse cx="12" cy="21.1" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="7.6" cy="8.8" r="3.4" fill="#E4C6AE" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="7.6" cy="8.8" r="1.9" fill="#F9C6D2"/>
    <circle cx="16.4" cy="8.8" r="3.4" fill="#E4C6AE" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="16.4" cy="8.8" r="1.9" fill="#F9C6D2"/>
    <circle cx="12" cy="13.4" r="5.6" fill="#EDD4BE" stroke="${INK}" stroke-width="2"/>
    <path d="M9.2 9.8 A4.2 4.2 0 0 1 12.6 8.8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
    <circle cx="9.9" cy="12.6" r="1.05" fill="${INK}"/>
    <circle cx="9.6" cy="12.2" r="0.35" fill="#FFFDF7"/>
    <circle cx="14.1" cy="12.6" r="1.05" fill="${INK}"/>
    <circle cx="13.8" cy="12.2" r="0.35" fill="#FFFDF7"/>
    <ellipse cx="8.2" cy="14.3" rx="1.2" ry="0.75" fill="#F497A9" opacity="0.8"/>
    <ellipse cx="15.8" cy="14.3" rx="1.2" ry="0.75" fill="#F497A9" opacity="0.8"/>
    <circle cx="12" cy="14.3" r="1.35" fill="#E86F7A" stroke="${INK}" stroke-width="1.1"/>
    <rect x="4.8" y="16.8" width="14.4" height="3.2" rx="1.4" fill="#B8D8E8" stroke="${INK}" stroke-width="1.8"/>
  `,

  memoryPair: `
    <ellipse cx="12" cy="21.1" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <g transform="rotate(-8 8.8 11.4)">
      <rect x="3.8" y="4.8" width="9.8" height="12.8" rx="2.3" fill="#FFF4DE" stroke="${INK}" stroke-width="1.95"/>
      <path d="M5.6 6.6 L9.8 6.6" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
      <circle cx="8.7" cy="11.2" r="2" fill="#FCE08B" stroke="${INK}" stroke-width="1.3"/>
    </g>
    <g transform="rotate(7 15.2 12.4)">
      <rect x="10.2" y="5.8" width="10" height="13" rx="2.3" fill="#FBD5DF" stroke="${INK}" stroke-width="2"/>
      <rect x="11.5" y="7.1" width="7.4" height="10.4" rx="1.4" fill="#FFF9F2" stroke="${GRAIN}" stroke-width="1"/>
      <path d="M15.2 14.6 C13.8 13.5 12.7 12.5 12.7 11.3 C12.7 10.4 13.4 9.8 14.2 9.8 C14.7 9.8 15 10.1 15.2 10.5 C15.4 10.1 15.7 9.8 16.2 9.8 C17 9.8 17.7 10.4 17.7 11.3 C17.7 12.5 16.6 13.5 15.2 14.6 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M12.2 7.4 L15.4 7.4" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
    </g>
  `,

  creekHop: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="2.8" y="4.6" width="18.4" height="14.8" rx="4.2" fill="#8ED8E0" stroke="${INK}" stroke-width="2"/>
    <path d="M5.2 6.6 L11.6 6.6" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
    <path d="M4.8 12.2 Q8.2 11 11.6 12.2" fill="none" stroke="#5EB5C0" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="8.2" cy="15.2" rx="3.5" ry="2.2" fill="#DCE4D0" stroke="${INK}" stroke-width="1.75"/>
    <path d="M15.4 8.2 C17.6 8.2 19.2 9.4 19.2 10.8 C19.2 12.2 17.6 13.4 15.4 13.4 C13.3 13.4 11.7 12.3 11.7 10.9 L14.4 10.8 L12.3 9.3 C13.1 8.6 14.2 8.2 15.4 8.2 Z" fill="#95D182" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <circle cx="16.4" cy="9.8" r="1.25" fill="#F7A7B8" stroke="${INK}" stroke-width="1.1"/>
  `,

  pegDrop: `
    <ellipse cx="12" cy="21.2" rx="7.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.8" y="3.8" width="16.4" height="16.2" rx="3.4" fill="#FFF4DE" stroke="${INK}" stroke-width="2"/>
    <circle cx="12" cy="6.6" r="2.3" fill="#F5C451" stroke="${INK}" stroke-width="1.75"/>
    <circle cx="11.3" cy="5.9" r="0.65" fill="#FFFDF7"/>
    <circle cx="7.8" cy="11.8" r="1.45" fill="#C98A55" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="12" cy="11.8" r="1.55" fill="#FCE068" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="16.2" cy="11.8" r="1.45" fill="#C98A55" stroke="${INK}" stroke-width="1.4"/>
    <rect x="5.4" y="15.2" width="13.2" height="3.6" rx="1.4" fill="#FCE08B" stroke="${INK}" stroke-width="1.75"/>
    <path d="M9.6 15.2 L9.6 18.6 M14.4 15.2 L14.4 18.6" stroke="${INK}" stroke-width="1.5"/>
    <path d="M6 5.5 L9.4 5.5" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
  `,

  teacupChime: `
    <ellipse cx="11.6" cy="21.1" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <ellipse cx="11.2" cy="18.4" rx="7.4" ry="1.8" fill="#F9C8D4" stroke="${INK}" stroke-width="1.85"/>
    <path d="M16.2 11.4 C19.2 11.4 19.4 15.2 15.8 15.4" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M5.4 10 L16.8 10 L15.6 16.6 C15.2 18.2 7.2 18.2 6.8 16.6 Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="11.1" cy="10" rx="5.7" ry="1.5" fill="#F5C451" stroke="${INK}" stroke-width="1.6"/>
    <path d="M7.4 12.2 L7.8 15" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    <path d="M14.8 7.8 L14.8 3.8 L18.8 3 L18.8 6.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="13.8" cy="8" r="1.4" fill="#E87A88" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="17.8" cy="7.1" r="1.4" fill="#FCE068" stroke="${INK}" stroke-width="1.3"/>
  `,

  emoteBlush: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FFE4C4" stroke="${INK}" stroke-width="2"/>
    <path d="M7.6 10.8 Q9 9.2 10.4 10.8 M13.6 10.8 Q15 9.2 16.4 10.8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="7.3" cy="13.4" rx="2.1" ry="1.25" fill="#F48498" opacity="0.88"/>
    <ellipse cx="16.7" cy="13.4" rx="2.1" ry="1.25" fill="#F48498" opacity="0.88"/>
    <path d="M6.8 13.1 L7.7 13.8 M16.3 13.1 L17.2 13.8" stroke="#D95B72" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M9.8 14.8 Q11 15.8 12 14.8 Q13 15.8 14.2 14.8" fill="none" stroke="${INK}" stroke-width="1.75" stroke-linecap="round"/>
    <path d="M7.6 6.8 A6.2 6.2 0 0 1 11.2 5.3" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  emoteKiss: `
    <ellipse cx="11.4" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11" cy="12" r="7.6" fill="#FFE6BA" stroke="${INK}" stroke-width="2"/>
    <circle cx="8.2" cy="10.8" r="1.15" fill="${INK}"/>
    <circle cx="7.9" cy="10.4" r="0.38" fill="#FFFDF7"/>
    <path d="M12.6 10.8 Q13.9 9.4 15.2 10.8" fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round"/>
    <ellipse cx="7.2" cy="13.4" rx="1.5" ry="0.9" fill="#F295A1" opacity="0.8"/>
    <path d="M11 13.6 C12.2 13.3 12.6 14.4 11.6 14.8 C12.6 15.2 12.2 16.3 11 16" fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18.2 10.8 C16.7 9.5 15.4 8.3 15.4 7 C15.4 6 16.2 5.3 17.1 5.3 C17.6 5.3 18 5.6 18.2 6.1 C18.4 5.6 18.8 5.3 19.3 5.3 C20.2 5.3 21 6 21 7 C21 8.3 19.7 9.5 18.2 10.8 Z" fill="#E87A88" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7.2 7.1 A5.8 5.8 0 0 1 10.6 5.7" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  vinylDisc: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11.6" cy="12.2" r="7.8" fill="#523C48" stroke="${INK}" stroke-width="2"/>
    <path d="M6.8 9.2 A5.6 5.6 0 0 1 12.4 6.6 M16.4 15.2 A5.6 5.6 0 0 1 10.8 17.8" fill="none" stroke="#8C6E7E" stroke-width="1.35" stroke-linecap="round"/>
    <circle cx="11.6" cy="12.2" r="3.3" fill="#F5C451" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="11.6" cy="12.2" r="1.05" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
    <path d="M6.4 7.8 A6.6 6.6 0 0 1 9.6 5.6" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <path d="M18.6 8.2 L18.6 3.8 L21.2 3.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="17.5" cy="8.5" r="1.45" fill="#E87A88" stroke="${INK}" stroke-width="1.35"/>
  `,

  pillow: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M4.6 6.4 C7.4 7.3 16.6 7.3 19.4 6.4 C18.5 9.4 18.5 14.6 19.4 17.6 C16.6 16.7 7.4 16.7 4.6 17.6 C5.5 14.6 5.5 9.4 4.6 6.4 Z" fill="#EDE4FA" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 8.6 L11.4 8.6" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>
    <path d="M12 15.2 C10.3 13.8 9.1 12.6 9.1 11.2 C9.1 10.2 9.9 9.5 10.8 9.5 C11.4 9.5 11.8 9.8 12 10.3 C12.2 9.8 12.6 9.5 13.2 9.5 C14.1 9.5 14.9 10.2 14.9 11.2 C14.9 12.6 13.7 13.8 12 15.2 Z" fill="#F495A7" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  controller: `
    <ellipse cx="12" cy="20.8" rx="7.8" ry="1.5" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.8 7.4 L17.2 7.4 C19.8 7.4 21.4 9.8 21.2 13.6 C21 16.6 19.4 18.4 17.4 18.4 C15.9 18.4 15.1 17 14.2 15.8 L9.8 15.8 C8.9 17 8.1 18.4 6.6 18.4 C4.6 18.4 3 16.6 2.8 13.6 C2.6 9.8 4.2 7.4 6.8 7.4 Z" fill="#BFE4F7" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.8 9.1 L12.4 9.1" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>
    <path d="M7.6 10.6 L7.6 14.2 M5.8 12.4 L9.4 12.4" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="15.2" cy="11.4" r="1.3" fill="#F5C451" stroke="${INK}" stroke-width="1.25"/>
    <circle cx="17.6" cy="13.2" r="1.3" fill="#E87A88" stroke="${INK}" stroke-width="1.25"/>
    <path d="M12 7.4 C12 5.4 13.3 4.4 15 4.4" fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round"/>
  `,

  trackBossa: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M15.8 4.2 L19.4 7.8" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M13.2 8.8 L17.6 4.4" stroke="#D59A64" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M13.2 8.8 L17.6 4.4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M9.6 9.2 C11.4 8.2 13.8 8.6 15.1 9.9 C16.4 11.2 16.8 13.6 15.8 15.4 C14.6 17.6 11.6 19.6 8.6 19.2 C5.8 18.8 4.2 17.2 3.8 14.4 C3.4 11.4 5.4 8.4 7.6 7.2 C8.4 8.4 8.8 9.6 9.6 9.2 Z" fill="#F4B678" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="10.2" cy="13.8" r="2.1" fill="${INK}"/>
    <path d="M6.4 11.6 A4.2 4.2 0 0 1 9 9.8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
  `,

  trackKoto: `
    <ellipse cx="12" cy="21.1" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.2" y="12.2" width="17.6" height="5.6" rx="2.2" fill="#DDA16A" stroke="${INK}" stroke-width="2"/>
    <path d="M4.8 14.2 L19.2 14.2 M4.8 15.8 L19.2 15.8" stroke="#FFF9EE" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M9.2 15.8 L10.4 13.2 L11.6 15.8 M13.6 15.8 L14.8 13.2 L16 15.8" fill="#FFF4DE" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle cx="9.6" cy="7.4" r="3.1" fill="#F9B8CC" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="9.6" cy="7.4" r="1" fill="#FCE068"/>
    <path d="M16.6 5.2 C17 6.5 17.7 7.2 19 7.5 C17.7 7.8 17 8.5 16.6 9.8 C16.2 8.5 15.5 7.8 14.2 7.5 C15.5 7.2 16.2 6.5 16.6 5.2 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>
  `,

  trackWaltz: `
    <ellipse cx="12" cy="21.1" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M14.4 15.8 A6.2 6.2 0 0 1 8.8 6.4 A6.8 6.8 0 1 0 17.6 15.2 A6 6 0 0 1 14.4 15.8 Z" fill="#C9BEF2" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.8 10.6 A4.8 4.8 0 0 1 8 8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
    <path d="M15.8 9.8 L15.8 4.4 L19.8 3.6 L19.8 8.8" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="14.7" cy="10.1" r="1.45" fill="#FCE068" stroke="${INK}" stroke-width="1.35"/>
    <circle cx="18.7" cy="9.2" r="1.45" fill="#F49CB0" stroke="${INK}" stroke-width="1.35"/>
  `,

  trackUkulele: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M14.4 8.2 L18.8 3.8" stroke="#C98A55" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M14.4 8.2 L18.8 3.8" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="9.4" cy="14.2" r="4.8" fill="#84DCE8" stroke="${INK}" stroke-width="2"/>
    <circle cx="12.4" cy="11.2" r="3.4" fill="#84DCE8" stroke="${INK}" stroke-width="1.9"/>
    <circle cx="10.8" cy="12.8" r="1.7" fill="${INK}"/>
    <circle cx="6.8" cy="16.4" r="1.9" fill="#F7A7B8" stroke="${INK}" stroke-width="1.3"/>
    <path d="M6.4 12.2 A3.6 3.6 0 0 1 8.6 10.6" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.78"/>
  `,

  trackAccordion: `
    <ellipse cx="12" cy="21.1" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.6" y="7.4" width="3.8" height="11.2" rx="1.4" fill="#F49CB0" stroke="${INK}" stroke-width="1.95"/>
    <rect x="16.6" y="7.4" width="3.8" height="11.2" rx="1.4" fill="#F49CB0" stroke="${INK}" stroke-width="1.95"/>
    <path d="M7.4 8.2 L16.6 8.2 L16.6 17.8 L7.4 17.8 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="1.9"/>
    <path d="M9.7 8.4 L9.7 17.6 M12 8.4 L12 17.6 M14.3 8.4 L14.3 17.6" stroke="${GRAIN}" stroke-width="1.4"/>
    <path d="M5 9.2 L5 13.4" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
    <path d="M13.6 5.6 C13.9 4.5 14.8 4 15.8 4.4" fill="none" stroke="#E87A88" stroke-width="1.7" stroke-linecap="round"/>
  `,

  /* ---------- Full 7-Room House & Cutaway Floorplan Icons ---------- */
  roomLiving: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.6" y="4.6" width="14.8" height="9.2" rx="2.1" fill="#F2DFC4" stroke="${INK}" stroke-width="1.95"/>
    <rect x="6.2" y="6.1" width="11.6" height="6.2" rx="1.1" fill="#BFE2F7" stroke="${INK}" stroke-width="1.45"/>
    <path d="M10.7 7.8 L14.1 9.2 L10.7 10.6 Z" fill="#F28B9B" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M5.4 16.4 L5.4 14.8 C5.4 13.7 6.3 13 7.4 13 L16.6 13 C17.7 13 18.6 13.7 18.6 14.8 L18.6 16.4" fill="#F4A7B6" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="3.8" y="15.4" width="16.4" height="4.2" rx="1.8" fill="#E98C9D" stroke="${INK}" stroke-width="1.95"/>
    <path d="M6.4 19.6 L6 20.8 M17.6 19.6 L18 20.8" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M7.2 7.2 L9.4 7.2" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
  `,

  roomKitchen: `
    <ellipse cx="12" cy="21.1" rx="8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.2 8.2 L8.4 4.4 L15.6 4.4 L18.8 8.2 Z" fill="#F5C451" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <rect x="4.6" y="12.2" width="14.8" height="7.4" rx="1.8" fill="#FFF4E0" stroke="${INK}" stroke-width="2"/>
    <rect x="6.6" y="14.4" width="6.2" height="3.6" rx="0.9" fill="#FAD2A8" stroke="${INK}" stroke-width="1.45"/>
    <circle cx="15.8" cy="14.8" r="0.9" fill="#E87A88"/>
    <circle cx="15.8" cy="17.2" r="0.9" fill="#98C379"/>
    <rect x="8.2" y="9.4" width="7.6" height="3" rx="1" fill="#E58E65" stroke="${INK}" stroke-width="1.7"/>
    <path d="M7 10.6 L8.2 10.6 M15.8 10.6 L17 10.6" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M10.4 7.9 C10.1 7 10.9 6.5 10.6 5.7 M13.6 7.9 C13.3 7 14.1 6.5 13.8 5.7" fill="none" stroke="${GRAIN}" stroke-width="1.3" stroke-linecap="round"/>
  `,

  roomOffice: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="5.4" y="4.8" width="9.8" height="7.2" rx="1.5" fill="#CFE7F8" stroke="${INK}" stroke-width="1.9"/>
    <path d="M10.3 12 L10.3 14.2 M8.2 14.2 L12.4 14.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M17.2 14.2 L17.2 8.8 C17.2 7.4 16 6.6 14.8 7.2" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M14.2 8.2 L17.6 8.2 L16.8 6 L15 6 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.55" stroke-linejoin="round"/>
    <rect x="3.2" y="14.2" width="17.6" height="2.6" rx="1.1" fill="#DDA672" stroke="${INK}" stroke-width="1.95"/>
    <path d="M5.4 16.8 L5.4 20.2 M18.6 16.8 L18.6 20.2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M7 6.5 L10.2 6.5" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
  `,

  roomBath: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M17.4 11.6 L17.4 6.6 C17.4 5.2 16 4.5 14.9 5.3" fill="none" stroke="#E5A952" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M17.4 11.6 L17.4 6.6 C17.4 5.2 16 4.5 14.9 5.3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="8.2" cy="10.4" r="2.1" fill="#FFD6E4" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="11.4" cy="9.8" r="2.4" fill="#FFFDF7" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="14.5" cy="10.6" r="1.9" fill="#FFD6E4" stroke="${INK}" stroke-width="1.5"/>
    <path d="M3.6 11.8 L20.4 11.8 L19.2 16.8 C18.8 18.4 17.3 19.3 15.4 19.3 L8.6 19.3 C6.7 19.3 5.2 18.4 4.8 16.8 Z" fill="#F5CFA0" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="3" y="10.8" width="18" height="2.1" rx="1" fill="#FFF6E8" stroke="${INK}" stroke-width="1.75"/>
    <path d="M7.2 19.3 L6.5 20.7 M16.8 19.3 L17.5 20.7" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
  `,

  houseMap: `
    <ellipse cx="12" cy="21.2" rx="8.4" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M3.2 10.2 L12 3.6 L20.8 10.2 Z" fill="#E88B96" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="4.6" y="10" width="14.8" height="9.8" rx="1.4" fill="#FFF6E6" stroke="${INK}" stroke-width="2"/>
    <path d="M4.8 14.9 L19.2 14.9 M12 10.2 L12 19.6" stroke="${INK}" stroke-width="1.7"/>
    <rect x="6.4" y="11.4" width="3.8" height="2.3" rx="0.5" fill="#BFE2F7"/>
    <rect x="13.8" y="11.4" width="3.8" height="2.3" rx="0.5" fill="#FCE08B"/>
    <rect x="6.4" y="16.2" width="3.8" height="2.3" rx="0.5" fill="#C9E5B4"/>
    <path d="M15.7 18.5 C14.8 17.7 14.1 17.1 14.1 16.4 C14.1 15.9 14.5 15.5 15 15.5 C15.3 15.5 15.5 15.7 15.7 15.9 C15.9 15.7 16.1 15.5 16.4 15.5 C16.9 15.5 17.3 15.9 17.3 16.4 C17.3 17.1 16.6 17.7 15.7 18.5 Z" fill="#E87A88"/>
  `,

  /* ---------- Bulletproof Host & Partner Identity Icons ---------- */
  crownKey: `
    <ellipse cx="12" cy="21.1" rx="6.8" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.4 9.6 L7.3 4.4 L10.1 6.9 L12 3.8 L13.9 6.9 L16.7 4.4 L17.6 9.6 Z" fill="#FCE08B" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <circle cx="12" cy="11.2" r="3.4" fill="#F5C451" stroke="${INK}" stroke-width="1.95"/>
    <circle cx="12" cy="11.2" r="1.15" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
    <path d="M12 14.6 L12 20 M12 17.2 L14.8 17.2 M12 19.3 L14.2 19.3" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
  `,

  heartKey: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <path d="M12 13.4 C9.1 11.2 6.4 8.9 6.4 6.3 C6.4 4.5 7.9 3.4 9.5 3.4 C10.7 3.4 11.5 4 12 4.9 C12.5 4 13.3 3.4 14.5 3.4 C16.1 3.4 17.6 4.5 17.6 6.3 C17.6 8.9 14.9 11.2 12 13.4 Z" fill="#F495A7" stroke="${INK}" stroke-width="1.95" stroke-linejoin="round"/>
    <circle cx="12" cy="7.6" r="1.25" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
    <path d="M12 13.4 L12 20 M12 16.8 L14.8 16.8 M12 19.1 L14.1 19.1" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M8.3 5.8 A2 2 0 0 1 9.8 4.8" fill="none" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
  `,

  shieldKey: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 3.4 L19 6.2 L18.3 12.9 C17.7 16.6 15.1 19.1 12 20.4 C8.9 19.1 6.3 16.6 5.7 12.9 L5 6.2 Z" fill="#FCE08B" stroke="${INK}" stroke-width="1.95" stroke-linejoin="round"/>
    <path d="M12 5.4 L16.8 7.3 L16.3 12.4 C15.8 15.1 14 17 12 18.1" fill="#FFF6D6" opacity="0.7"/>
    <circle cx="12" cy="10.5" r="2.1" fill="#E87A88" stroke="${INK}" stroke-width="1.6"/>
    <path d="M12 12.6 L12 16.2 M12 14.8 L13.8 14.8" stroke="${INK}" stroke-width="1.85" stroke-linecap="round"/>
  `,

  switchRole: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <circle cx="12" cy="12" r="7.8" fill="#FFF6E6" stroke="${INK}" stroke-width="1.8"/>
    <path d="M7.4 9.6 C8.4 7.3 11.2 6.2 13.8 7.1 L15.4 7.8" fill="none" stroke="#E59A54" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M14.2 5.4 L16.4 8.1 L13.2 9.1" fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16.6 14.4 C15.6 16.7 12.8 17.8 10.2 16.9 L8.6 16.2" fill="none" stroke="#E87A88" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M9.8 18.6 L7.6 15.9 L10.8 14.9" fill="none" stroke="${INK}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  /* ---------- Living Room, Kitchen, Studio, Nursery & Spa Bath Feature Icons ---------- */
  tvScreen: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="3.2" y="4.8" width="17.6" height="12.2" rx="2.4" fill="#DDA672" stroke="${INK}" stroke-width="2"/>
    <rect x="5" y="6.5" width="14" height="8.8" rx="1.3" fill="#BFE2F7" stroke="${INK}" stroke-width="1.5"/>
    <path d="M10.4 8.8 L14.6 10.9 L10.4 13 Z" fill="#F28B9B" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M9.2 17.2 L8.2 19.6 M14.8 17.2 L15.8 19.6 M7 19.6 L17 19.6" stroke="${INK}" stroke-width="1.95" stroke-linecap="round"/>
    <path d="M6.4 7.8 L9.2 7.8" stroke="#FFFDF7" stroke-width="1.35" stroke-linecap="round" opacity="0.82"/>
  `,

  fireplace: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.4" y="6.8" width="15.2" height="13" rx="1.6" fill="#E9BFA4" stroke="${INK}" stroke-width="2"/>
    <rect x="3.2" y="4.8" width="17.6" height="2.8" rx="1.1" fill="#C98A55" stroke="${INK}" stroke-width="1.95"/>
    <path d="M7.4 19.8 L7.4 13.4 C7.4 10.7 9.4 9.2 12 9.2 C14.6 9.2 16.6 10.7 16.6 13.4 L16.6 19.8 Z" fill="#5A3D31" stroke="${INK}" stroke-width="1.8"/>
    <path d="M12 11 C14 13 15.1 14.6 15.1 16.7 C15.1 18.5 13.7 19.6 12 19.6 C10.3 19.6 8.9 18.5 8.9 16.7 C8.9 14.6 10 13 12 11 Z" fill="#F29463" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M12 14.1 C13 15.2 13.6 16.1 13.6 17.2 C13.6 18.2 12.9 18.9 12 18.9 C11.1 18.9 10.4 18.2 10.4 17.2 C10.4 16.1 11 15.2 12 14.1 Z" fill="#FFE27A"/>
  `,

  popcorn: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="8.4" cy="8.2" r="2.5" fill="#FFE688" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="15.6" cy="8.4" r="2.4" fill="#FFE688" stroke="${INK}" stroke-width="1.7"/>
    <circle cx="12" cy="6.8" r="2.8" fill="#FFF2B2" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="10.2" cy="9.4" r="2.1" fill="#FFE074" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="13.9" cy="9.5" r="2.1" fill="#FFE074" stroke="${INK}" stroke-width="1.5"/>
    <path d="M6.2 10.2 L17.8 10.2 L16.4 19.8 L7.6 19.8 Z" fill="#FFF6E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M9.6 10.4 L10.2 19.6 M14.4 10.4 L13.8 19.6" stroke="#E87A88" stroke-width="2.4"/>
    <path d="M6.2 10.2 L17.8 10.2 L16.4 19.8 L7.6 19.8 Z" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  `,

  laughComic: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FFE69A" stroke="${INK}" stroke-width="2"/>
    <path d="M7.4 9.6 L9.8 11 L7.4 12.2 M16.6 9.6 L14.2 11 L16.6 12.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.4 13.8 L15.6 13.8 C15.2 16.9 13.7 18 12 18 C10.3 18 8.8 16.9 8.4 13.8 Z" fill="#F28B9B" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <ellipse cx="5.2" cy="12.2" rx="1.5" ry="1" transform="rotate(-25 5.2 12.2)" fill="#9FD4F5" stroke="${INK}" stroke-width="1.25"/>
    <ellipse cx="18.8" cy="12.2" rx="1.5" ry="1" transform="rotate(25 18.8 12.2)" fill="#9FD4F5" stroke="${INK}" stroke-width="1.25"/>
    <path d="M7.6 6.8 A6.2 6.2 0 0 1 11.2 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  laugh: `
    <ellipse cx="12" cy="21" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="12" cy="11.8" r="8" fill="#FFE69A" stroke="${INK}" stroke-width="2"/>
    <path d="M7.4 9.6 L9.8 11 L7.4 12.2 M16.6 9.6 L14.2 11 L16.6 12.2" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.4 13.8 L15.6 13.8 C15.2 16.9 13.7 18 12 18 C10.3 18 8.8 16.9 8.4 13.8 Z" fill="#F28B9B" stroke="${INK}" stroke-width="1.75" stroke-linejoin="round"/>
    <ellipse cx="5.2" cy="12.2" rx="1.5" ry="1" transform="rotate(-25 5.2 12.2)" fill="#9FD4F5" stroke="${INK}" stroke-width="1.25"/>
    <ellipse cx="18.8" cy="12.2" rx="1.5" ry="1" transform="rotate(25 18.8 12.2)" fill="#9FD4F5" stroke="${INK}" stroke-width="1.25"/>
    <path d="M7.6 6.8 A6.2 6.2 0 0 1 11.2 5.2" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  music: `
    <ellipse cx="11.6" cy="21" rx="6.6" ry="1.4" fill="${INK}" fill-opacity="0.13"/>
    <path d="M9.4 16.2 L9.4 6.2 L18.4 4.2 L18.4 14.2" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9.4 9.2 L18.4 7.2" stroke="#F5C451" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9.4 9.2 L18.4 7.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="7.2" cy="16.8" rx="3.1" ry="2.3" transform="rotate(-18 7.2 16.8)" fill="#E87A88" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="16.2" cy="14.8" rx="3.1" ry="2.3" transform="rotate(-18 16.2 14.8)" fill="#F5C451" stroke="${INK}" stroke-width="2"/>
    <circle cx="6.2" cy="16" r="0.7" fill="#FFFDF7"/>
    <circle cx="15.2" cy="14" r="0.7" fill="#FFFDF7"/>
  `,

  blanket: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.4" y="6.2" width="15.2" height="10.4" rx="2.6" fill="#D8CCF5" stroke="${INK}" stroke-width="2"/>
    <rect x="4.4" y="12.2" width="15.2" height="6.2" rx="2.4" fill="#EDE4FA" stroke="${INK}" stroke-width="2"/>
    <path d="M6.4 18.4 L6.4 20.1 M9.8 18.4 L9.8 20.1 M14.2 18.4 L14.2 20.1 M17.6 18.4 L17.6 20.1" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M12 11.4 C10.8 10.4 9.9 9.5 9.9 8.5 C9.9 7.8 10.5 7.3 11.1 7.3 C11.5 7.3 11.8 7.5 12 7.9 C12.2 7.5 12.5 7.3 12.9 7.3 C13.5 7.3 14.1 7.8 14.1 8.5 C14.1 9.5 13.2 10.4 12 11.4 Z" fill="#F495A7" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>
    <path d="M6.8 14.4 L11.2 14.4" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
  `,

  stovePot: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M9.4 6.2 C8.9 5.1 9.9 4.3 9.4 3.3 M14.6 6.2 C14.1 5.1 15.1 4.3 14.6 3.3" fill="none" stroke="${GRAIN}" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M3.4 12.4 L5.6 12.4 M18.4 12.4 L20.6 12.4" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>
    <path d="M5.6 10.8 L18.4 10.8 L17.6 17.6 C17.4 19 16.2 19.8 14.6 19.8 L9.4 19.8 C7.8 19.8 6.6 19 6.4 17.6 Z" fill="#E58E65" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M5.2 10.8 C5.2 8.7 8.2 7.6 12 7.6 C15.8 7.6 18.8 8.7 18.8 10.8 Z" fill="#F2AA7E" stroke="${INK}" stroke-width="1.95" stroke-linejoin="round"/>
    <circle cx="12" cy="7" r="1.4" fill="#F5C451" stroke="${INK}" stroke-width="1.5"/>
    <path d="M8.2 13.4 L8.5 16.6" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  `,

  fridgeNote: `
    <ellipse cx="12" cy="21.1" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.4" y="3.8" width="15.2" height="16.2" rx="2.6" fill="#BCE8D8" stroke="${INK}" stroke-width="2"/>
    <path d="M7 7.2 L17 7.2 L17 14.8 L13.8 18 L7 18 Z" fill="#FFF2A6" stroke="${INK}" stroke-width="1.85" stroke-linejoin="round"/>
    <path d="M13.8 18 L13.8 14.8 L17 14.8 Z" fill="#E8CE6B" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9.2 11.2 L14.6 11.2 M9.2 13.8 L12.8 13.8" stroke="${GRAIN}" stroke-width="1.45" stroke-linecap="round"/>
    <circle cx="12" cy="7.2" r="2" fill="#E87A88" stroke="${INK}" stroke-width="1.5"/>
  `,

  deskStudio: `
    <ellipse cx="12" cy="21.1" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.8" y="5" width="9.8" height="6.8" rx="1.4" fill="#F7C7D4" stroke="${INK}" stroke-width="1.9"/>
    <rect x="6.1" y="6.2" width="7.2" height="4.4" rx="0.8" fill="#FFFDF7"/>
    <path d="M9.7 11.8 L9.7 13.8 M7.6 13.8 L11.8 13.8" stroke="${INK}" stroke-width="1.75" stroke-linecap="round"/>
    <path d="M15.2 9.4 C15.2 7.2 19.4 7.2 19.4 9.4 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M17.3 9.4 L17.3 13.8" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="3" y="13.8" width="18" height="2.6" rx="1.1" fill="#DDA672" stroke="${INK}" stroke-width="2"/>
    <path d="M5.2 16.4 L5.2 20.2 M18.8 16.4 L18.8 20.2" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  focusClock: `
    <ellipse cx="12" cy="21.1" rx="7" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M5.2 6.6 C4 5.2 5.4 3.4 7.2 4.4 M18.8 6.6 C20 5.2 18.6 3.4 16.8 4.4" fill="#F5C451" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="12" cy="12.6" r="7.4" fill="#FFF6E8" stroke="${INK}" stroke-width="2"/>
    <path d="M12 12.6 L12 7 A5.6 5.6 0 0 1 17.4 14.1 Z" fill="#F28B9B" opacity="0.85"/>
    <path d="M12 8.4 L12 12.6 L15.2 14.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.6 18.8 L6.2 20.4 M16.4 18.8 L17.8 20.4" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  wateringCan: `
    <ellipse cx="12" cy="21.1" rx="7.6" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M7.4 10.2 C7.4 6.6 13.8 6.6 13.8 10.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <path d="M13.8 13.6 L18.8 9.2" stroke="#9ED4A4" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M13.8 13.6 L18.8 9.2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <ellipse cx="19.4" cy="8.7" rx="1.5" ry="2.2" transform="rotate(-38 19.4 8.7)" fill="#F5C451" stroke="${INK}" stroke-width="1.6"/>
    <rect x="5.4" y="10.2" width="9.2" height="8.8" rx="2.2" fill="#9ED4A4" stroke="${INK}" stroke-width="2"/>
    <path d="M5.4 12.2 C3.4 12.2 3.2 16.4 5.4 16.8" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
    <circle cx="20.4" cy="13.2" r="1" fill="#9FD4F5"/>
    <circle cx="18.8" cy="15.2" r="1" fill="#9FD4F5"/>
  `,

  seedPacket: `
    <ellipse cx="12" cy="21.1" rx="6.6" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="5.4" y="4.2" width="13.2" height="15.6" rx="2.1" fill="#F5DFB8" stroke="${INK}" stroke-width="2"/>
    <path d="M5.6 7.6 L18.4 7.6" stroke="${GRAIN}" stroke-width="1.4" stroke-dasharray="2 1.8"/>
    <circle cx="12" cy="13.4" r="3.9" fill="#FFF8EC" stroke="${INK}" stroke-width="1.5"/>
    <path d="M12 16 L12 12.6" stroke="#76A85E" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M12 14.2 C10.4 13.6 9.8 12.4 10.6 11.8 C11.4 11.4 12 12.6 12 13.4 C12 12.6 12.6 11.4 13.4 11.8 C14.2 12.4 13.6 13.6 12 14.2 Z" fill="#98C379" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
    <circle cx="12" cy="11.2" r="1.45" fill="#F495A7" stroke="${INK}" stroke-width="1.2"/>
  `,

  flowerBloom: `
    <ellipse cx="12" cy="21.1" rx="6" ry="1.3" fill="${INK}" fill-opacity="0.13"/>
    <path d="M12 13.4 L12 20" stroke="#76A85E" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M12 17.6 C9.4 17.4 8.2 15.8 8.8 14.8 C9.8 14.4 11.2 15.6 12 17.2 C12.8 15.6 14.2 14.4 15.2 14.8 C15.8 15.8 14.6 17.4 12 17.6 Z" fill="#98C379" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="12" cy="6.1" r="2.7" fill="#F7A8B8" stroke="${INK}" stroke-width="1.65"/>
    <circle cx="15.3" cy="8.5" r="2.7" fill="#F7A8B8" stroke="${INK}" stroke-width="1.65"/>
    <circle cx="14" cy="12.3" r="2.7" fill="#F7A8B8" stroke="${INK}" stroke-width="1.65"/>
    <circle cx="10" cy="12.3" r="2.7" fill="#F7A8B8" stroke="${INK}" stroke-width="1.65"/>
    <circle cx="8.7" cy="8.5" r="2.7" fill="#F7A8B8" stroke="${INK}" stroke-width="1.65"/>
    <circle cx="12" cy="9.4" r="2.4" fill="#FCE068" stroke="${INK}" stroke-width="1.65"/>
  `,

  bathTub: `
    <ellipse cx="12" cy="21.1" rx="8.4" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.4 11.4 L6.4 6.8 C6.4 5.3 7.9 4.6 9 5.6" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="10.4" cy="10.5" r="2" fill="#B4ECF4" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="13.6" cy="9.9" r="2.3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="16.8" cy="10.6" r="1.9" fill="#FFD6E4" stroke="${INK}" stroke-width="1.4"/>
    <path d="M3.4 11.8 L20.6 11.8 L19.3 16.9 C18.8 18.5 17.3 19.4 15.4 19.4 L8.6 19.4 C6.7 19.4 5.2 18.5 4.7 16.9 Z" fill="#FFF5E6" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="2.8" y="10.8" width="18.4" height="2" rx="1" fill="#FCE08B" stroke="${INK}" stroke-width="1.7"/>
    <path d="M7.2 19.4 L6.4 20.8 M16.8 19.4 L17.6 20.8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  `,

  bathBomb: `
    <ellipse cx="12" cy="21.1" rx="6.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <circle cx="11.4" cy="13" r="6.2" fill="#F7B8CC" stroke="${INK}" stroke-width="2"/>
    <path d="M5.4 12.2 C8.6 14.6 14.2 14.6 17.4 12.2" fill="none" stroke="#DFD0FA" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M5.4 12.2 C8.6 14.6 14.2 14.6 17.4 12.2" fill="none" stroke="${INK}" stroke-width="1.45" stroke-linecap="round"/>
    <circle cx="17.8" cy="6.2" r="1.9" fill="#B4ECF4" stroke="${INK}" stroke-width="1.45"/>
    <circle cx="14.6" cy="4.6" r="1.25" fill="#FFFDF7" stroke="${INK}" stroke-width="1.25"/>
    <path d="M7.8 9.4 A4.4 4.4 0 0 1 10.6 8" fill="none" stroke="#FFFDF7" stroke-width="1.45" stroke-linecap="round" opacity="0.8"/>
  `,

  rubberDuck: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <path d="M6.2 13.2 C4.8 13.2 4.2 14.8 4.8 16.4 C5.6 18.4 8.2 19.4 12.2 19.4 C16.4 19.4 18.8 17.8 18.8 15.2 C18.8 13.4 17.4 12.2 15.6 12.4 C15.8 11.6 16.2 10.6 16.2 9.4 C16.2 7.1 14.4 5.4 12.2 5.4 C10 5.4 8.4 7 8.4 9.2 C8.4 10.8 9.2 12 9.6 12.6 C8.2 12.6 7 13.2 6.2 13.2 Z" fill="#FFE270" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.4 9.2 L5.8 9.8 C5.2 10 5.2 11 6 11.2 L8.8 11.4 Z" fill="#F29452" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>
    <circle cx="11.2" cy="8.6" r="1.05" fill="${INK}"/>
    <path d="M10.4 15.2 C11.8 14.4 14 14.6 15.2 15.8" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>
  `,

  wordle: `
    <ellipse cx="12" cy="21" rx="7.6" ry="1.35" fill="${INK}" fill-opacity="0.13"/>
    <rect x="3.5" y="4" width="7.4" height="7.4" rx="1.8" fill="#6AAA64" stroke="${INK}" stroke-width="1.9"/>
    <rect x="13.1" y="4" width="7.4" height="7.4" rx="1.8" fill="#E4B444" stroke="${INK}" stroke-width="1.9"/>
    <rect x="3.5" y="13" width="7.4" height="7.4" rx="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.9"/>
    <rect x="13.1" y="13" width="7.4" height="7.4" rx="1.8" fill="#6AAA64" stroke="${INK}" stroke-width="1.9"/>
    <path d="M5.6 9.2 L7.2 5.9 L8.8 9.2 M6.1 8.1 L8.3 8.1" stroke="#FFFDF7" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="16.8" cy="7.7" r="1.45" stroke="#FFFDF7" stroke-width="1.35"/>
    <path d="M15.4 16.7 L16.8 18 L18.6 15.4" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  `,

  wordLinks: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.35" fill="${INK}" fill-opacity="0.13"/>
    <rect x="3" y="4.2" width="18" height="4.2" rx="1.8" fill="#F7D868" stroke="${INK}" stroke-width="1.8"/>
    <rect x="3" y="10" width="8.3" height="4.4" rx="1.8" fill="#9BD488" stroke="${INK}" stroke-width="1.8"/>
    <rect x="12.7" y="10" width="8.3" height="4.4" rx="1.8" fill="#98CEF6" stroke="${INK}" stroke-width="1.8"/>
    <rect x="3" y="16" width="18" height="4" rx="1.8" fill="#CCA8F4" stroke="${INK}" stroke-width="1.8"/>
    <path d="M10.4 12.2 L13.6 12.2" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
  `,

  honeyHive: `
    <ellipse cx="12" cy="21.1" rx="7.4" ry="1.35" fill="${INK}" fill-opacity="0.13"/>
    <polygon points="12,8.4 15.4,10.3 15.4,14.1 12,16 8.6,14.1 8.6,10.3" fill="#FFE27A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
    <polygon points="12,3.4 14.8,5 14.8,8.2 12,9.8 9.2,8.2 9.2,5" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <polygon points="6.6,11.6 9.4,13.2 9.4,16.4 6.6,18 3.8,16.4 3.8,13.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <polygon points="17.4,11.6 20.2,13.2 20.2,16.4 17.4,18 14.6,16.4 14.6,13.2" fill="#FFFDF7" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <circle cx="12" cy="12.2" r="1.45" fill="${INK}"/>
  `,

  codeBrew: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.35" fill="${INK}" fill-opacity="0.13"/>
    <rect x="2.8" y="6.8" width="18.4" height="10.4" rx="4.2" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
    <circle cx="7.4" cy="12" r="2.2" fill="#EE6C86" stroke="${INK}" stroke-width="1.5"/>
    <rect x="10.6" y="9.9" width="4.1" height="4.1" rx="1" fill="#78BE6E" stroke="${INK}" stroke-width="1.5"/>
    <polygon points="17.6,9.5 19.8,12 17.6,14.5 15.4,12" fill="#68B4EE" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  `,

  photoBooth: `
    <ellipse cx="12" cy="21" rx="7.8" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4.5" y="4.2" width="15" height="16.2" rx="2.6" fill="#FFF4DE" stroke="${INK}" stroke-width="2"/>
    <rect x="4.5" y="4.2" width="15" height="4" rx="1.8" fill="#F294A8" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="7.8" cy="6.2" r="0.85" fill="#FFFDF6"/>
    <circle cx="12" cy="6.2" r="0.85" fill="#FFE684"/>
    <circle cx="16.2" cy="6.2" r="0.85" fill="#FFFDF6"/>
    <rect x="6.5" y="9.5" width="7.2" height="9.4" rx="1.2" fill="#E87A88" stroke="${INK}" stroke-width="1.5"/>
    <path d="M10.1 9.5 L10.1 18.9 M12.2 9.5 L12.2 18.9" stroke="#C9586B" stroke-width="1.1"/>
    <rect x="15.1" y="10" width="3" height="6.8" rx="0.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
    <line x1="15.8" y1="12.2" x2="17.4" y2="12.2" stroke="#E87A88" stroke-width="1"/>
    <line x1="15.8" y1="14.6" x2="17.4" y2="14.6" stroke="#7BC67E" stroke-width="1"/>
  `,

  filmStrip: `
    <ellipse cx="12" cy="21" rx="5.6" ry="1.2" fill="${INK}" fill-opacity="0.14"/>
    <rect x="7" y="2.8" width="10" height="18.4" rx="2" fill="#FFF8EC" stroke="${INK}" stroke-width="2"/>
    <rect x="8.8" y="4.6" width="6.4" height="3.2" rx="0.7" fill="#FAD2DC" stroke="${INK}" stroke-width="1.2"/>
    <rect x="8.8" y="9.1" width="6.4" height="3.2" rx="0.7" fill="#CBE8C4" stroke="${INK}" stroke-width="1.2"/>
    <rect x="8.8" y="13.6" width="6.4" height="3.2" rx="0.7" fill="#C4E2FA" stroke="${INK}" stroke-width="1.2"/>
    <line x1="9.2" y1="18.8" x2="14.8" y2="18.8" stroke="${GRAIN}" stroke-width="1.2" stroke-linecap="round"/>
  `,

  flipCamera: `
    <path d="M5.5 9.2 A7 7 0 0 1 17.8 7.8" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <polyline points="14.8,7.6 18.2,8.1 17.6,4.7" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18.5 14.8 A7 7 0 0 1 6.2 16.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <polyline points="9.2,16.4 5.8,15.9 6.4,19.3" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="2.7" fill="#F294A8" stroke="${INK}" stroke-width="1.7"/>
  `,

  shutter: `
    <circle cx="12" cy="12" r="8.6" fill="#FFFDF7" stroke="${INK}" stroke-width="2"/>
    <circle cx="12" cy="12" r="5.6" fill="#F294A8" stroke="${INK}" stroke-width="1.7"/>
    <path d="M12 6.4 L14.4 12 M17.2 9.4 L12 12 M14.8 16.8 L12 12 M9.2 16.8 L12 12 M6.8 9.4 L12 12" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="12" cy="12" r="1.8" fill="#FFFDF7" stroke="${INK}" stroke-width="1.3"/>
  `,

  uploadPhoto: `
    <ellipse cx="12" cy="21" rx="7.2" ry="1.3" fill="${INK}" fill-opacity="0.14"/>
    <rect x="4" y="5.2" width="16" height="13.6" rx="2.8" fill="#FFF4DE" stroke="${INK}" stroke-width="2"/>
    <path d="M12 15.6 L12 9.2 M9 11.8 L12 8.8 L15 11.8" fill="none" stroke="#E87A88" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="7.4" cy="8.5" r="1.2" fill="#F5C451" stroke="${INK}" stroke-width="1.1"/>
  `,

  gamepad: `
    <ellipse cx="12" cy="20.6" rx="8.2" ry="1.4" fill="${INK}" fill-opacity="0.14"/>
    <rect x="2.6" y="7" width="18.8" height="10.4" rx="4.2" fill="#4A4240" stroke="${INK}" stroke-width="2"/>
    <rect x="6.9" y="8.4" width="10.2" height="7.6" rx="1.4" fill="#A6DCF4" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="4.8" cy="11.2" r="1.3" fill="#FFF4DE"/>
    <circle cx="19.2" cy="11.2" r="1.3" fill="#FFF4DE"/>
    <circle cx="18.5" cy="13.8" r="0.85" fill="#F294A8"/>
    <circle cx="19.9" cy="13.8" r="0.85" fill="#FFE27A"/>
    <line x1="4.8" y1="13.6" x2="4.8" y2="15.2" stroke="#FFF4DE" stroke-width="1.2" stroke-linecap="round"/>
    <line x1="4" y1="14.4" x2="5.6" y2="14.4" stroke="#FFF4DE" stroke-width="1.2" stroke-linecap="round"/>
  `,

  deckSparkle: `
    <path d="M12 3.2 L14.1 9.1 L20.4 11.2 L14.1 13.3 L12 19.2 L9.9 13.3 L3.6 11.2 L9.9 9.1 Z" fill="#FFE27A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="18.2" cy="5.6" r="1.7" fill="#9CE0F8" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="5.8" cy="17.2" r="1.4" fill="#F294A8" stroke="${INK}" stroke-width="1.2"/>
  `,

  exitDoor: `
    <rect x="4" y="4" width="10.5" height="16" rx="2" fill="#E8C296" stroke="${INK}" stroke-width="2"/>
    <path d="M11.6 12 L20 12 M16.8 8.8 L20 12 L16.8 15.2" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="0.9" fill="${INK}"/>
  `,
};

export function renderIcon(name, size = 20, extraClass = '') {
  const inner =
    name && Object.prototype.hasOwnProperty.call(ICONS, name)
      ? ICONS[name]
      : ICONS.sparkle;
  const cls = extraClass ? `cozy-icon ${extraClass}` : 'cozy-icon';
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
}
