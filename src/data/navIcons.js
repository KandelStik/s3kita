export const NAV_ICON_PATHS = {
  Beranda: (on) =>
    `<path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.5H9v6.5H4.5A1.5 1.5 0 0 1 3 20z"${on ? ' fill="currentColor"' : ''}/>`,
  Pengumuman: (on) =>
    `<path d="m3 11 18-5v12L3 14z"${on ? ' fill="currentColor"' : ''}/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>`,
  Kegiatan: (on) =>
    `<rect x="3" y="4.5" width="18" height="17" rx="3"${on ? ' fill="currentColor"' : ''}/><path d="M8 2.5v4M16 2.5v4"/><path d="M3 10h18"${on ? ' stroke="#fff"' : ''}/>`,
  Laporan: (on) =>
    `<path d="M6 2.5h8.5L19 7v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1z"${on ? ' fill="currentColor"' : ''}/><path d="M14 2.5V7h5"${on ? ' stroke="#fff"' : ''}/><path d="M8.5 12h7M8.5 16h7"${on ? ' stroke="#fff"' : ''}/>`,
  Lainnya: (on) => `<path d="M4 7h16M4 12h16M4 17h16"/>`,
};
