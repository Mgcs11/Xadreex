(() => {
  "use strict";

  const APP_VERSION = "1.5.3";

  // ============================================================
  // Xadrez Pro - UI + regras + IA + personalização
  // ============================================================

  const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const PIECE_NAMES = { p: "Peão", n: "Cavalo", b: "Bispo", r: "Torre", q: "Rainha", k: "Rei" };

  // Peças SVG - estilo clássico
  const PIECE_SVG_CLASSIC = {
    wK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M12.5 37c5.5 3.5 14.5 3.5 20 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7" fill="#fff"/><path d="M12.5 30c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0"/></g></svg>`,
    wQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#fff" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1 2.5-1 2.5-1.5 1.5 0 2.5 0 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/></g></svg>`,
    wR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#fff" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g></svg>`,
    wB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g></svg>`,
    wN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#fff"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#333"/><path d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#333" stroke-width="1.499"/></g></svg>`,
    wP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#333" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    bK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#555" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M12.5 37c5.5 3.5 14.5 3.5 20 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-2.5-7.5-12-10.5-16-4-3 6 6 10.5 6 10.5v7" fill="#555"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5v2.1-2.1C20 18 10.85 14 6.97 19.85 4.5 25.5 13 29.5 13 29.5" stroke="#ececec"/><path d="M12.5 30c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0m-20 3.5c5.5-3 14.5-3 20 0" stroke="#ececec"/></g></svg>`,
    bQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g stroke="none"><circle cx="6" cy="12" r="2.75" fill="#555"/><circle cx="14" cy="9" r="2.75" fill="#555"/><circle cx="22.5" cy="8" r="2.75" fill="#555"/><circle cx="31" cy="9" r="2.75" fill="#555"/><circle cx="39" cy="12" r="2.75" fill="#555"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" fill="#555" stroke-linecap="butt"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1 2.5-1 2.5-1.5 1.5 0 2.5 0 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" fill="#555" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#ececec"/></g></svg>`,
    bR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" fill="#555" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" fill="#555" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" fill="#555" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#ececec" stroke-width="1" stroke-linejoin="miter"/></g></svg>`,
    bB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#555" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><path d="M25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#ececec" stroke-linejoin="miter"/></g></svg>`,
    bN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="none" fill-rule="evenodd" stroke="#333" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#555"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" fill="#555"/><path d="M9.5 25.5a.5.5 0 1 1-1 0 .5.5 0 1 1 1 0z" fill="#ececec" stroke="#ececec"/><path d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#ececec" stroke="#ececec" stroke-width="1.499"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#ececec" stroke="none"/></g></svg>`,
    bP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#555" stroke="#333" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  };

  // Peças SVG - estilo Neo (limpo, parecido com sets modernos)
  const PIECE_SVG_NEO = {
    wK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7v5M20 9.5h5"/><path d="M18.5 15.5 20 13h5l1.5 2.5-1.8 6h-4.4z"/><path d="M13.5 37c-2.2-2.2-2.7-5.8-1-8.8l3.2-5.2h13.6l3.2 5.2c1.7 3 1.2 6.6-1 8.8l-1.8 1.8H15.3z"/><path d="M12 39h21v2.2H12z" fill="#e2e2e2"/></g></svg>`,
    wQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="8.5" cy="12" r="1.8"/><circle cx="15.5" cy="9.5" r="1.8"/><circle cx="22.5" cy="8.5" r="1.8"/><circle cx="29.5" cy="9.5" r="1.8"/><circle cx="36.5" cy="12" r="1.8"/><path d="M9 14.5 12 28l5-11 5.5 12 5.5-12 5 11 3-13.5L33 30H12z"/><path d="M12.5 30h20l-1.2 6.5H13.7z"/><path d="M12 39h21v2.2H12z" fill="#e2e2e2"/></g></svg>`,
    wR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round"><path d="M11 10h4v3h3v-3h9v3h3v-3h4v6l-3 2v11l2 4H12l2-4V18l-3-2z"/><path d="M12 36.5h21V39H12z" fill="#e2e2e2"/></g></svg>`,
    wB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11.5c-5.2 2.8-8.2 7-8.2 11 0 3 1.8 5.2 4.1 6.8h8.2c2.3-1.6 4.1-3.8 4.1-6.8 0-4-3-8.2-8.2-11z"/><path d="M18 29.3h9l2 5.2H16z"/><path d="M12 36.8h21V39H12z" fill="#e2e2e2"/><path d="M22.5 15.5v6.2M19.5 18.6h6"/></g></svg>`,
    wN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 34.5c0-6.2 3.2-8.6 7.2-10.5 2.2-1 3.1-2.8 3.1-5l-2.1-2.1 2.2-4.8 4.2 2 4.6 4.1 2 5.8c1 3.7.2 7.9-1 10.5z"/><path d="M18 20.2l3.8-2 2.8 1.1"/><circle cx="26.8" cy="16.7" r="1" fill="#3a3a3a" stroke="none"/><path d="M12 36.8h21V39H12z" fill="#e2e2e2"/></g></svg>`,
    wP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f1f1f1" stroke="#3a3a3a" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4"/><path d="M18.8 16.8h7.4l2.1 4.8-2.1 3.8h2.2l3 9H13.6l3-9h2.2l-2.1-3.8z"/><path d="M12 36.8h21V39H12z" fill="#e2e2e2"/></g></svg>`,
    bK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7v5M20 9.5h5" stroke="#ececec"/><path d="M18.5 15.5 20 13h5l1.5 2.5-1.8 6h-4.4z"/><path d="M13.5 37c-2.2-2.2-2.7-5.8-1-8.8l3.2-5.2h13.6l3.2 5.2c1.7 3 1.2 6.6-1 8.8l-1.8 1.8H15.3z"/><path d="M12 39h21v2.2H12z" fill="#4f5359"/><path d="M17 24.5h11M16 28.5h13" stroke="#d8d8d8"/></g></svg>`,
    bQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="8.5" cy="12" r="1.8"/><circle cx="15.5" cy="9.5" r="1.8"/><circle cx="22.5" cy="8.5" r="1.8"/><circle cx="29.5" cy="9.5" r="1.8"/><circle cx="36.5" cy="12" r="1.8"/><path d="M9 14.5 12 28l5-11 5.5 12 5.5-12 5 11 3-13.5L33 30H12z"/><path d="M12.5 30h20l-1.2 6.5H13.7z"/><path d="M12 39h21v2.2H12z" fill="#4f5359"/><path d="M15 32.5h15" stroke="#d8d8d8"/></g></svg>`,
    bR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round"><path d="M11 10h4v3h3v-3h9v3h3v-3h4v6l-3 2v11l2 4H12l2-4V18l-3-2z"/><path d="M12 36.5h21V39H12z" fill="#4f5359"/><path d="M16 20h13M15.5 31.5h14" stroke="#d8d8d8"/></g></svg>`,
    bB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11.5c-5.2 2.8-8.2 7-8.2 11 0 3 1.8 5.2 4.1 6.8h8.2c2.3-1.6 4.1-3.8 4.1-6.8 0-4-3-8.2-8.2-11z"/><path d="M18 29.3h9l2 5.2H16z"/><path d="M12 36.8h21V39H12z" fill="#4f5359"/><path d="M22.5 15.5v6.2M19.5 18.6h6" stroke="#d8d8d8"/></g></svg>`,
    bN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 34.5c0-6.2 3.2-8.6 7.2-10.5 2.2-1 3.1-2.8 3.1-5l-2.1-2.1 2.2-4.8 4.2 2 4.6 4.1 2 5.8c1 3.7.2 7.9-1 10.5z"/><path d="M18 20.2l3.8-2 2.8 1.1" stroke="#d8d8d8"/><circle cx="26.8" cy="16.7" r="1" fill="#ececec" stroke="none"/><path d="M12 36.8h21V39H12z" fill="#4f5359"/></g></svg>`,
    bP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5b5f66" stroke="#2a2a2a" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4"/><path d="M18.8 16.8h7.4l2.1 4.8-2.1 3.8h2.2l3 9H13.6l3-9h2.2l-2.1-3.8z"/><path d="M12 36.8h21V39H12z" fill="#4f5359"/></g></svg>`,
  };

  // Peças SVG - estilo Moderno (flat)
  const PIECE_SVG_MODERN = {
    wK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><path d="M22.5 6v6M19.5 9h6" stroke-linecap="round"/><path d="M17 16l2-4h7l2 4-2 6h-7l-2-6z"/><path d="M14 36c-2-2-2.5-5-1-8l3-5h13l3 5c1.5 3 1 6-1 8l-2 2H16l-2-2z"/><path d="M12 38h21v2H12z"/></g></svg>`,
    wQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><circle cx="10" cy="11" r="2"/><circle cx="16.5" cy="8.5" r="2"/><circle cx="22.5" cy="7.5" r="2"/><circle cx="28.5" cy="8.5" r="2"/><circle cx="35" cy="11" r="2"/><path d="M10 14l3 10 5-11 4.5 12 4.5-12 5 11 3-10-3 16H13L10 14z"/><path d="M13 30h19l-1 6H14l-1-6z"/><path d="M12 38h21v2H12z"/></g></svg>`,
    wR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><path d="M12 10h4v3h3v-3h7v3h3v-3h4v6l-3 2v11l2 4H13l2-4V18l-3-2v-6z"/><path d="M12 36h21v3H12z"/></g></svg>`,
    wB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11c-5 3-8 7-8 11 0 3 2 5 4 7h8c2-2 4-4 4-7 0-4-3-8-8-11z"/><path d="M18 29h9l2 5H16l2-5z"/><path d="M12 36h21v3H12z"/><path d="M22.5 15v7M19.5 18.5h6" stroke-linecap="round"/></g></svg>`,
    wN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><path d="M14 35c0-6 3-8 7-10 2-1 3-3 3-5l-2-2 2-5 4 2 5 4 2 6c1 4 0 8-1 10H14z"/><path d="M18 20l4-2 3 1" stroke-linecap="round"/><circle cx="27" cy="16.5" r="1" fill="#2e3440" stroke="none"/><path d="M12 36h21v3H12z"/></g></svg>`,
    wP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f5f7fb" stroke="#2e3440" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="12" r="4"/><path d="M19 17h7l2 5-2 4h2l3 8H14l3-8h2l-2-4 2-5z"/><path d="M12 36h21v3H12z"/></g></svg>`,
    bK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><path d="M22.5 6v6M19.5 9h6" stroke="#eceff4" stroke-linecap="round"/><path d="M17 16l2-4h7l2 4-2 6h-7l-2-6z"/><path d="M14 36c-2-2-2.5-5-1-8l3-5h13l3 5c1.5 3 1 6-1 8l-2 2H16l-2-2z"/><path d="M12 38h21v2H12z"/><path d="M18 24h9M17 28h11" stroke="#d9dde5" stroke-linecap="round"/></g></svg>`,
    bQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><circle cx="10" cy="11" r="2"/><circle cx="16.5" cy="8.5" r="2"/><circle cx="22.5" cy="7.5" r="2"/><circle cx="28.5" cy="8.5" r="2"/><circle cx="35" cy="11" r="2"/><path d="M10 14l3 10 5-11 4.5 12 4.5-12 5 11 3-10-3 16H13L10 14z"/><path d="M13 30h19l-1 6H14l-1-6z"/><path d="M12 38h21v2H12z"/><path d="M15 32h15" stroke="#d9dde5" stroke-linecap="round"/></g></svg>`,
    bR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><path d="M12 10h4v3h3v-3h7v3h3v-3h4v6l-3 2v11l2 4H13l2-4V18l-3-2v-6z"/><path d="M12 36h21v3H12z"/><path d="M16 32h13M16 20h13" stroke="#d9dde5" stroke-linecap="round"/></g></svg>`,
    bB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11c-5 3-8 7-8 11 0 3 2 5 4 7h8c2-2 4-4 4-7 0-4-3-8-8-11z"/><path d="M18 29h9l2 5H16l2-5z"/><path d="M12 36h21v3H12z"/><path d="M22.5 15v7M19.5 18.5h6" stroke="#d9dde5" stroke-linecap="round"/></g></svg>`,
    bN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><path d="M14 35c0-6 3-8 7-10 2-1 3-3 3-5l-2-2 2-5 4 2 5 4 2 6c1 4 0 8-1 10H14z"/><path d="M18 20l4-2 3 1" stroke="#d9dde5" stroke-linecap="round"/><circle cx="27" cy="16.5" r="1" fill="#eceff4" stroke="none"/><path d="M12 36h21v3H12z"/></g></svg>`,
    bP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#5a6270" stroke="#1f242d" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="12" r="4"/><path d="M19 17h7l2 5-2 4h2l3 8H14l3-8h2l-2-4 2-5z"/><path d="M12 36h21v3H12z"/></g></svg>`,
  };

  // Peças SVG - estilo Madeira
  const PIECE_SVG_WOOD = {
    wK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7v5M20 9.5h5"/><path d="M18.5 15.5 20 13h5l1.5 2.5-1.8 6h-4.4z"/><path d="M13.5 37c-2.2-2.2-2.7-5.8-1-8.8l3.2-5.2h13.6l3.2 5.2c1.7 3 1.2 6.6-1 8.8l-1.8 1.8H15.3z"/><path d="M12 39h21v2.2H12z" fill="#e6cfaa"/></g></svg>`,
    wQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="8.5" cy="12" r="1.8"/><circle cx="15.5" cy="9.5" r="1.8"/><circle cx="22.5" cy="8.5" r="1.8"/><circle cx="29.5" cy="9.5" r="1.8"/><circle cx="36.5" cy="12" r="1.8"/><path d="M9 14.5 12 28l5-11 5.5 12 5.5-12 5 11 3-13.5L33 30H12z"/><path d="M12.5 30h20l-1.2 6.5H13.7z"/><path d="M12 39h21v2.2H12z" fill="#e6cfaa"/></g></svg>`,
    wR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round"><path d="M11 10h4v3h3v-3h9v3h3v-3h4v6l-3 2v11l2 4H12l2-4V18l-3-2z"/><path d="M12 36.5h21V39H12z" fill="#e6cfaa"/></g></svg>`,
    wB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11.5c-5.2 2.8-8.2 7-8.2 11 0 3 1.8 5.2 4.1 6.8h8.2c2.3-1.6 4.1-3.8 4.1-6.8 0-4-3-8.2-8.2-11z"/><path d="M18 29.3h9l2 5.2H16z"/><path d="M12 36.8h21V39H12z" fill="#e6cfaa"/><path d="M22.5 15.5v6.2M19.5 18.6h6"/></g></svg>`,
    wN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 34.5c0-6.2 3.2-8.6 7.2-10.5 2.2-1 3.1-2.8 3.1-5l-2.1-2.1 2.2-4.8 4.2 2 4.6 4.1 2 5.8c1 3.7.2 7.9-1 10.5z"/><path d="M18 20.2l3.8-2 2.8 1.1"/><circle cx="26.8" cy="16.7" r="1" fill="#6b4b2a" stroke="none"/><path d="M12 36.8h21V39H12z" fill="#e6cfaa"/></g></svg>`,
    wP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#f3e2c3" stroke="#6b4b2a" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4"/><path d="M18.8 16.8h7.4l2.1 4.8-2.1 3.8h2.2l3 9H13.6l3-9h2.2l-2.1-3.8z"/><path d="M12 36.8h21V39H12z" fill="#e6cfaa"/></g></svg>`,
    bK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7v5M20 9.5h5" stroke="#f0dcc2"/><path d="M18.5 15.5 20 13h5l1.5 2.5-1.8 6h-4.4z"/><path d="M13.5 37c-2.2-2.2-2.7-5.8-1-8.8l3.2-5.2h13.6l3.2 5.2c1.7 3 1.2 6.6-1 8.8l-1.8 1.8H15.3z"/><path d="M12 39h21v2.2H12z" fill="#744a2f"/><path d="M17 24.5h11M16 28.5h13" stroke="#ead3b3"/></g></svg>`,
    bQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="8.5" cy="12" r="1.8"/><circle cx="15.5" cy="9.5" r="1.8"/><circle cx="22.5" cy="8.5" r="1.8"/><circle cx="29.5" cy="9.5" r="1.8"/><circle cx="36.5" cy="12" r="1.8"/><path d="M9 14.5 12 28l5-11 5.5 12 5.5-12 5 11 3-13.5L33 30H12z"/><path d="M12.5 30h20l-1.2 6.5H13.7z"/><path d="M12 39h21v2.2H12z" fill="#744a2f"/><path d="M15 32.5h15" stroke="#ead3b3"/></g></svg>`,
    bR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round"><path d="M11 10h4v3h3v-3h9v3h3v-3h4v6l-3 2v11l2 4H12l2-4V18l-3-2z"/><path d="M12 36.5h21V39H12z" fill="#744a2f"/><path d="M16 20h13M15.5 31.5h14" stroke="#ead3b3"/></g></svg>`,
    bB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.5" r="2.2"/><path d="M22.5 11.5c-5.2 2.8-8.2 7-8.2 11 0 3 1.8 5.2 4.1 6.8h8.2c2.3-1.6 4.1-3.8 4.1-6.8 0-4-3-8.2-8.2-11z"/><path d="M18 29.3h9l2 5.2H16z"/><path d="M12 36.8h21V39H12z" fill="#744a2f"/><path d="M22.5 15.5v6.2M19.5 18.6h6" stroke="#ead3b3"/></g></svg>`,
    bN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 34.5c0-6.2 3.2-8.6 7.2-10.5 2.2-1 3.1-2.8 3.1-5l-2.1-2.1 2.2-4.8 4.2 2 4.6 4.1 2 5.8c1 3.7.2 7.9-1 10.5z"/><path d="M18 20.2l3.8-2 2.8 1.1" stroke="#ead3b3"/><circle cx="26.8" cy="16.7" r="1" fill="#f0dcc2" stroke="none"/><path d="M12 36.8h21V39H12z" fill="#744a2f"/></g></svg>`,
    bP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#8a5a3a" stroke="#3e2a18" stroke-width="1.6" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4"/><path d="M18.8 16.8h7.4l2.1 4.8-2.1 3.8h2.2l3 9H13.6l3-9h2.2l-2.1-3.8z"/><path d="M12 36.8h21V39H12z" fill="#744a2f"/></g></svg>`,
  };

  // Peças SVG - estilo Alpha (simples/alto contraste)
  const PIECE_SVG_ALPHA = {
    wK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7.5v5M20 10h5"/><path d="M18 16h9l-2 5h2l3 6-2 6H17l-2-6 3-6h2z"/><path d="M12 39h21v2H12z"/></g></svg>`,
    wQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M10 13l2 13h21l2-13-5 6-3-9-4.5 10L18 10l-3 9z"/><circle cx="10" cy="12" r="1.5"/><circle cx="18" cy="9" r="1.5"/><circle cx="22.5" cy="8" r="1.5"/><circle cx="27" cy="9" r="1.5"/><circle cx="35" cy="12" r="1.5"/><path d="M12 39h21v2H12z"/></g></svg>`,
    wR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"><path d="M12 10h4v3h3v-3h7v3h3v-3h4v7H12z"/><path d="M14 17h17v14l2 5H12l2-5z"/><path d="M12 39h21v2H12z"/></g></svg>`,
    wB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="9" r="2.2"/><path d="M22.5 12c-5 2.8-8 7-8 11 0 3 2 5 4 6h8c2-1 4-3 4-6 0-4-3-8.2-8-11z"/><path d="M18 29h9l2 7H16z"/><path d="M12 39h21v2H12z"/><path d="M22.5 16v6M19.5 19h6"/></g></svg>`,
    wN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M14 36c0-7 4-8 8-11 2-1 2-3 2-5l-2-2 2-5 5 2 4 4 2 6c1 4 0 8-1 11z"/><path d="M12 39h21v2H12z"/><circle cx="27" cy="17" r="1" fill="#111" stroke="none"/></g></svg>`,
    wP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff" stroke="#111" stroke-width="1.8" stroke-linejoin="round"><circle cx="22.5" cy="12" r="4"/><path d="M18 17h9l2 5-2 4h2l3 10H13l3-10h2l-2-4z"/><path d="M12 39h21v2H12z"/></g></svg>`,
    bK:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 7.5v5M20 10h5" stroke="#f0f0f0"/><path d="M18 16h9l-2 5h2l3 6-2 6H17l-2-6 3-6h2z"/><path d="M12 39h21v2H12z"/></g></svg>`,
    bQ:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M10 13l2 13h21l2-13-5 6-3-9-4.5 10L18 10l-3 9z"/><circle cx="10" cy="12" r="1.5"/><circle cx="18" cy="9" r="1.5"/><circle cx="22.5" cy="8" r="1.5"/><circle cx="27" cy="9" r="1.5"/><circle cx="35" cy="12" r="1.5"/><path d="M12 39h21v2H12z"/></g></svg>`,
    bR:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round"><path d="M12 10h4v3h3v-3h7v3h3v-3h4v7H12z"/><path d="M14 17h17v14l2 5H12l2-5z"/><path d="M12 39h21v2H12z"/></g></svg>`,
    bB:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="9" r="2.2"/><path d="M22.5 12c-5 2.8-8 7-8 11 0 3 2 5 4 6h8c2-1 4-3 4-6 0-4-3-8.2-8-11z"/><path d="M18 29h9l2 7H16z"/><path d="M12 39h21v2H12z"/><path d="M22.5 16v6M19.5 19h6" stroke="#f0f0f0"/></g></svg>`,
    bN:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M14 36c0-7 4-8 8-11 2-1 2-3 2-5l-2-2 2-5 5 2 4 4 2 6c1 4 0 8-1 11z"/><path d="M12 39h21v2H12z"/><circle cx="27" cy="17" r="1" fill="#f0f0f0" stroke="none"/></g></svg>`,
    bP:`<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#3f3f3f" stroke="#111" stroke-width="1.8" stroke-linejoin="round"><circle cx="22.5" cy="12" r="4"/><path d="M18 17h9l2 5-2 4h2l3 10H13l3-10h2l-2-4z"/><path d="M12 39h21v2H12z"/></g></svg>`,
  };

  function recolorPieceSet(set, whiteFill, whiteStroke, blackFill, blackStroke, whiteDetail='#2c2c2c', blackDetail='#e8e8e8') {
    const out = {};
    for (const [k,v] of Object.entries(set)) {
      const isWhite = k[0] === 'w';
      out[k] = v
        .replace(/#f9f9f9/g, isWhite ? whiteFill : blackFill)
        .replace(/#2c2c2c/g, isWhite ? whiteStroke : blackStroke)
        .replace(/fill="#2c2c2c"/g, `fill="${isWhite ? whiteDetail : blackDetail}"`);
    }
    return out;
  }

  // Skins extras (variações de cor/estilo baseadas nos conjuntos existentes)
  const PIECE_SVG_GLASS = recolorPieceSet(PIECE_SVG_NEO, '#f4fbff', '#5a7d95', '#6b8fa3', '#243746', '#35556a', '#eef7fb');
  const PIECE_SVG_NEON = recolorPieceSet(PIECE_SVG_MODERN, '#f5fff0', '#7ad95f', '#1f2a1f', '#7ad95f', '#5bb84b', '#b8ff9f');

  const PIECE_SETS = {
    classic: PIECE_SVG_CLASSIC,
    neo: PIECE_SVG_NEO,
    modern: PIECE_SVG_MODERN,
    wood: PIECE_SVG_WOOD,
    alpha: PIECE_SVG_ALPHA,
    glass: PIECE_SVG_GLASS,
    neon: PIECE_SVG_NEON,
  };

  const SETTINGS_KEY = "xadrez-pro-settings";
  const defaultSettings = {
    theme: "green",
    boardSize: "medium",
    pieceStyle: "classic",
    bg: "default",
    animations: true,
    sounds: true,
    coords: true,
    legalMoves: true,
    lastMove: true,
    useTimer: true,
    timeMinutes: 10,
    timeSeconds: 0,
    increment: 0,
  };

  function normalizeSettings(s) {
    // compat com versões antigas
    const themeMap = { wood: "brown", slate: "ice", highcontrast: "green" };
    const bgMap = { midnight: "dark", forest: "dark", graphite: "darker" };
    const pieceMap = {};
    if (themeMap[s.theme]) s.theme = themeMap[s.theme];
    if (bgMap[s.bg]) s.bg = bgMap[s.bg];
    if (pieceMap[s.pieceStyle]) s.pieceStyle = pieceMap[s.pieceStyle];
    if (!PIECE_SETS[s.pieceStyle]) s.pieceStyle = defaultSettings.pieceStyle;
    const allowedThemes = ["green","brown","blue","ice","walnut","rose","violet","ocean","mono"];
    if (!allowedThemes.includes(s.theme)) s.theme = defaultSettings.theme;
    const allowedBg = ["default","dark","darker","warm"];
    if (!allowedBg.includes(s.bg)) s.bg = defaultSettings.bg;
    return s;
  }


  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...defaultSettings };
      const parsed = JSON.parse(raw);
      return { ...defaultSettings, ...parsed };
    } catch {
      return { ...defaultSettings };
    }
  }

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  }

  let settings = loadSettings();

  // ------------------------------------------------------------
  // Multiplayer online (P2P WebRTC via PeerJS)
  // ------------------------------------------------------------
  const online = {
    peer: null,
    conn: null,
    role: null,        // "host" | "guest"
    roomCode: "",
    localName: "",
    remoteName: "",
    hostColor: "w",    // host joga de brancas
  };

  function roomToPeerId(code) {
    return "xadrex-room-" + String(code || "").trim().toLowerCase();
  }

  function randomRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function setOnlineStatus(msg, kind = "") {
    if (!onlineStatusEl) return;
    onlineStatusEl.textContent = msg;
    onlineStatusEl.className = "online-status" + (kind ? " " + kind : "");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    return Promise.resolve();
  }

  function makeShareLink() {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", "online");
    if (online.roomCode) url.searchParams.set("room", online.roomCode);
    return url.toString();
  }

  function destroyPeer() {
    try { if (online.conn) online.conn.close(); } catch {}
    try { if (online.peer) online.peer.destroy(); } catch {}
    online.conn = null;
    online.peer = null;
  }

  function resetOnlineState() {
    online.remoteName = "";
    online.roomCode = "";
    online.role = null;
  }

  function sendOnline(type, payload = {}) {
    if (!online.conn || !online.conn.open) return;
    online.conn.send({ type, ...payload });
  }

  function startOnlineGame() {
    // nova partida sincronizada (host decide a posição inicial)
    clearTimeout(aiTimer);
    stopClock();
    hideResultOverlay();
    configForUI();
    state = makeState();
    state.mode = "online";
    state.flipped = (myOnlineColor() === "b");
    lastMoveAnim = null;
    const initialMs = getInitialTimeMs();
    state.clocks = { w: initialMs, b: initialMs };
    state.positions = [snapshotFromState(state)];
    state.viewIndex = 0;
    promotionModal.classList.add("hidden");
    render();
    // relógio só começa quando as brancas fizerem o primeiro lance
  }

  function serializeStateForOnline() {
    return {
      board: state.board,
      turn: state.turn,
      history: state.history,
      capturedByWhite: state.capturedByWhite,
      capturedByBlack: state.capturedByBlack,
      castling: state.castling,
      enPassant: state.enPassant,
      gameOver: state.gameOver,
      lastMove: state.lastMove,
      positions: state.positions,
      viewIndex: state.viewIndex,
      clocks: state.clocks,
      mode: "online",
    };
  }

  function applyOnlineState(payload) {
    if (!payload || !payload.state) return;
    const s = payload.state;
    clearTimeout(aiTimer);
    stopClock();
    hideResultOverlay();
    clearHint();
    state = makeState();
    state.mode = "online";
    state.board = s.board;
    state.turn = s.turn;
    state.history = s.history || [];
    state.capturedByWhite = s.capturedByWhite || [];
    state.capturedByBlack = s.capturedByBlack || [];
    state.castling = s.castling || { wK:true,wQ:true,bK:true,bQ:true };
    state.enPassant = s.enPassant || null;
    state.gameOver = s.gameOver || null;
    state.lastMove = s.lastMove || null;
    state.positions = s.positions || [snapshotFromState(state)];
    state.viewIndex = Math.min(s.viewIndex ?? (state.positions.length - 1), state.positions.length - 1);
    state.clocks = s.clocks || state.clocks;
    state.flipped = (myOnlineColor() === "b");
    promotionModal.classList.add("hidden");
    render();
    // Continua o relógio localmente após sincronizar estado da partida online
    const hasClock = !!(state.clocks && (state.clocks.w > 0 || state.clocks.b > 0));
    if (hasClock) {
      settings.useTimer = true;
      syncSettingsUI();
    }
    // Só inicia quando a partida já começou (brancas fizeram o 1º lance)
    if (state.mode === "online" && !state.gameOver && viewingLatest() && hasClock && state.history.length > 0) {
      startClockIfNeeded();
      state.lastTickAt = performance.now();
    }
  }

  function handleOnlineData(data) {
    if (!data || typeof data !== "object") return;
    if (data.type === "hello") {
      online.remoteName = String(data.name || "Oponente").slice(0, 20);
      if (online.role === "host") {
        // host envia estado inicial
        startOnlineGame();
        sendOnline("start", { state: serializeStateForOnline(), hostName: online.localName, guestName: online.remoteName, roomCode: online.roomCode });
        setOnlineStatus(`Conectado à sala ${online.roomCode}. Você joga de Brancas contra ${online.remoteName}.`, "ok");
      }
      render();
      return;
    }
    if (data.type === "start") {
      online.remoteName = String(data.hostName || "Oponente").slice(0, 20);
      applyOnlineState(data);
      setOnlineStatus(`Conectado à sala ${online.roomCode}. Você joga de Pretas contra ${online.remoteName}.`, "ok");
      return;
    }
    if (data.type === "state") {
      applyOnlineState(data);
      if (online.roomCode) setOnlineStatus(`Sala ${online.roomCode} conectada. Oponente: ${online.remoteName || "?"}.`, "ok");
      return;
    }
    if (data.type === "leave") {
      setOnlineStatus("O oponente saiu da sala.", "warn");
      online.remoteName = "";
      try { if (online.conn) online.conn.close(); } catch {}
      online.conn = null;
      render();
      return;
    }
  }

  function wireConnection(conn) {
    online.conn = conn;
    conn.on("data", handleOnlineData);
    conn.on("close", () => {
      if (online.conn === conn) {
        online.conn = null;
        online.remoteName = "";
        if (state.mode === "online") setOnlineStatus("Conexão encerrada.", "warn");
        render();
      }
    });
    conn.on("error", () => {
      if (state.mode === "online") setOnlineStatus("Erro na conexão online.", "err");
    });
  }

  function ensurePeer(ownId, onReady) {
    destroyPeer();
    const peer = new Peer(ownId, { debug: 0 });
    online.peer = peer;
    peer.on("open", () => onReady && onReady(peer));
    peer.on("error", (err) => {
      const msg = (err && err.type === "unavailable-id")
        ? "Esse código de sala já está em uso. Tente outro."
        : "Erro de conexão online. Verifique a internet e tente novamente.";
      setOnlineStatus(msg, "err");
    });
    return peer;
  }

  function createRoom() {
    if (!window.Peer) { setOnlineStatus("Multiplayer online indisponível neste navegador/conexão (PeerJS não carregou). Use o modo contra o computador ou 2 jogadores local.", "err"); return; }
    const name = (onlineNameInput.value || (getCurrentProfile() && getCurrentProfile().name) || "Jogador").trim().slice(0, 20) || "Jogador";
    let code = (onlineRoomInput.value || randomRoomCode()).trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    if (!code) code = randomRoomCode();
    online.localName = name;
    online.roomCode = code;
    online.role = "host";
    online.remoteName = "";
    onlineRoomInput.value = code;
    setOnlineStatus(`Criando sala ${code}...`, "warn");

    const peer = ensurePeer(roomToPeerId(code), () => {
      setOnlineStatus(`Sala ${code} criada. Aguardando oponente entrar...`, "warn");
      // atualiza URL (sem recarregar) para facilitar compartilhar
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("mode", "online");
        url.searchParams.set("room", code);
        window.history.replaceState({}, "", url.toString());
      } catch {}
      render();
    });

    peer.on("connection", (conn) => {
      if (online.conn && online.conn.open) {
        try { conn.close(); } catch {}
        return;
      }
      wireConnection(conn);
      conn.on("open", () => {
        sendOnline("hello", { name: online.localName, role: "host" });
      });
    });
  }

  function joinRoom() {
    if (!window.Peer) { setOnlineStatus("Biblioteca de conexão online não carregou. Verifique sua internet.", "err"); return; }
    const name = (onlineNameInput.value || (getCurrentProfile() && getCurrentProfile().name) || "Jogador").trim().slice(0, 20) || "Jogador";
    const code = (onlineRoomInput.value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    if (!code) { setOnlineStatus("Digite o código da sala para entrar.", "err"); return; }
    online.localName = name;
    online.roomCode = code;
    online.role = "guest";
    online.remoteName = "";
    setOnlineStatus(`Conectando na sala ${code}...`, "warn");

    const peer = ensurePeer(undefined, () => {
      const conn = peer.connect(roomToPeerId(code), { reliable: true });
      wireConnection(conn);
      conn.on("open", () => {
        sendOnline("hello", { name: online.localName, role: "guest" });
        setOnlineStatus(`Conectado. Aguardando início da partida...`, "warn");
      });
    });
  }

  function leaveRoom() {
    sendOnline("leave", {});
    destroyPeer();
    resetOnlineState();
    setOnlineStatus("Você saiu da sala online.", "warn");
    render();
  }

  // ------------------------------------------------------------
  // Perfis locais (login local) + Elo + estatísticas
  // ------------------------------------------------------------
  const PROFILES_KEY = "xadrex-profiles-v1";
  const DEFAULT_PLAYER_ELO = 800;

  function uid() {
    return "p_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function defaultStats() {
    return { games: 0, wins: 0, losses: 0, draws: 0 };
  }

  function normalizeProfile(p) {
    const name = String((p && p.name) || "Jogador").trim().slice(0, 20) || "Jogador";
    const eloNum = parseInt(p && p.elo, 10);
    const elo = Number.isNaN(eloNum) ? DEFAULT_PLAYER_ELO : Math.max(100, Math.min(3000, eloNum));
    const st = (p && p.stats) || {};
    const out = {
      id: String((p && p.id) || uid()),
      name,
      elo,
      stats: {
        games: Math.max(0, parseInt(st.games, 10) || 0),
        wins: Math.max(0, parseInt(st.wins, 10) || 0),
        losses: Math.max(0, parseInt(st.losses, 10) || 0),
        draws: Math.max(0, parseInt(st.draws, 10) || 0),
      },
      createdAt: (p && p.createdAt) || new Date().toISOString(),
    };
    if (p && typeof p.passHash === 'string' && p.passHash) out.passHash = p.passHash;
    return out;
  }

  function loadProfilesStore() {
    // migração do Elo antigo (versão anterior)
    let legacyElo = null;
    try {
      const legacy = localStorage.getItem("xadrez-pro-player-elo");
      if (legacy != null) {
        const v = parseInt(legacy, 10);
        if (!Number.isNaN(v)) legacyElo = Math.max(100, Math.min(3000, v));
      }
    } catch { /* ignore */ }

    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const profiles = Array.isArray(parsed.profiles) ? parsed.profiles.map(normalizeProfile) : [];
        let currentProfileId = parsed.currentProfileId;
        if (!profiles.length) throw new Error("empty");
        if (!profiles.some(p => p.id === currentProfileId)) currentProfileId = profiles[0].id;
        return { currentProfileId, profiles };
      }
    } catch { /* ignore */ }

    const base = normalizeProfile({ id: uid(), name: "Jogador", elo: legacyElo ?? DEFAULT_PLAYER_ELO, stats: defaultStats() });
    const store = { currentProfileId: base.id, profiles: [base] };
    try { localStorage.setItem(PROFILES_KEY, JSON.stringify(store)); } catch { /* ignore */ }
    return store;
  }

  let profileStore = loadProfilesStore();

  function saveProfilesStore() {
    try { localStorage.setItem(PROFILES_KEY, JSON.stringify(profileStore)); } catch { /* ignore */ }
  }

  function getCurrentProfile() {
    let p = profileStore.profiles.find(x => x.id === profileStore.currentProfileId);
    if (!p) {
      p = profileStore.profiles[0];
      if (p) profileStore.currentProfileId = p.id;
      saveProfilesStore();
    }
    return p;
  }

  function setCurrentProfile(id) {
    if (!profileStore.profiles.some(p => p.id === id)) return;
    profileStore.currentProfileId = id;
    saveProfilesStore();
    renderProfilesUI();
    render();
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function createProfile(name, password = "") {
    const clean = String(name || "").trim().slice(0, 20);
    const pass = String(password || "").trim();
    if (!clean) { alert("Digite um nome para a conta."); return null; }
    if (pass.length > 0 && pass.length < 4) { alert("A senha precisa ter pelo menos 4 caracteres (ou deixe em branco)."); return null; }
    const exists = profileStore.profiles.some(p => p.name.toLowerCase() === clean.toLowerCase());
    if (exists) { alert("Já existe uma conta com esse nome. Use outro nome ou faça login."); return null; }
    const profile = normalizeProfile({ id: uid(), name: clean, elo: DEFAULT_PLAYER_ELO, stats: defaultStats() });
    if (pass) profile.passHash = simpleHash(pass);
    profileStore.profiles.push(profile);
    profileStore.currentProfileId = profile.id;
    saveProfilesStore();
    renderProfilesUI();
    render();
    return profile;
  }

  function loginProfile(name, password = "") {
    const clean = String(name || "").trim().toLowerCase();
    const pass = String(password || "").trim();
    const profile = profileStore.profiles.find(p => p.name.toLowerCase() === clean);
    if (!profile) { alert("Conta não encontrada. Verifique o nome ou cadastre-se."); return null; }
    if (profile.passHash) {
      if (!pass) { alert("Essa conta tem senha. Digite a senha para entrar."); return null; }
      if (simpleHash(pass) !== profile.passHash) { alert("Senha incorreta."); return null; }
    }
    profileStore.currentProfileId = profile.id;
    saveProfilesStore();
    renderProfilesUI();
    render();
    return profile;
  }

  function deleteCurrentProfile() {
    const cur = getCurrentProfile();
    if (!cur) return;
    if (profileStore.profiles.length <= 1) {
      alert("Você precisa ter pelo menos 1 perfil.");
      return;
    }
    if (!window.confirm(`Excluir o perfil "${cur.name}"? Isso remove o Elo e as estatísticas desse perfil neste dispositivo.`)) return;
    profileStore.profiles = profileStore.profiles.filter(p => p.id !== cur.id);
    profileStore.currentProfileId = profileStore.profiles[0].id;
    saveProfilesStore();
    renderProfilesUI();
    render();
  }

  function avatarLetter(name) {
    const n = String(name || "").trim();
    return (n ? n[0] : "J").toUpperCase();
  }

  // Compatibilidade com código existente (usa o perfil atual)
  let playerElo = getCurrentProfile() ? getCurrentProfile().elo : DEFAULT_PLAYER_ELO;

  function syncPlayerEloFromProfile() {
    const p = getCurrentProfile();
    playerElo = p ? p.elo : DEFAULT_PLAYER_ELO;
  }

  function expectedScore(player, opponent) {
    return 1 / (1 + Math.pow(10, (opponent - player) / 400));
  }

  function kFactor(elo) {
    if (elo < 1000) return 32;
    if (elo < 1600) return 24;
    return 16;
  }

  function describeElo(elo) {
    if (elo < 600) return "Iniciante";
    if (elo < 900) return "Casual";
    if (elo < 1200) return "Intermediário";
    if (elo < 1500) return "Avançado";
    if (elo < 1800) return "Forte";
    if (elo < 2100) return "Expert";
    return "Muito forte";
  }

  function recordProfileGameResult(over, score, oppElo) {
    const p = getCurrentProfile();
    if (!p) return;
    p.stats.games += 1;
    if (score === 1) p.stats.wins += 1;
    else if (score === 0) p.stats.losses += 1;
    else p.stats.draws += 1;
    saveProfilesStore();
  }

  function applyEloForGame(over) {
    if (!over || state.eloApplied) return;
    if (state.mode !== "ai") return;
    if (isPracticeMode()) return;
    // só conta se houve pelo menos um lance de cada lado (evita abandono imediato)
    if (state.history.length < 2) return;

    const p = getCurrentProfile();
    if (!p) return;
    syncPlayerEloFromProfile();

    const oppElo = (getDifficulty().elo || 1200);
    const playerColor = state.playerColor;
    let score = 0.5;
    if (over.type === "checkmate" || over.type === "timeout" || over.type === "resign") {
      score = over.winner === playerColor ? 1 : 0;
    } else if (over.type === "stalemate") {
      score = 0.5;
    } else {
      return;
    }

    const expected = expectedScore(p.elo, oppElo);
    const delta = Math.round(kFactor(p.elo) * (score - expected));
    const newElo = Math.max(100, Math.min(3000, p.elo + delta));
    const actualDelta = newElo - p.elo;
    p.elo = newElo;
    playerElo = p.elo;
    recordProfileGameResult(over, score, oppElo);
    saveProfilesStore();
    state.eloApplied = true;
    state.lastEloDelta = actualDelta;
  }

  function pieceSvg(piece) {
    if (!piece || piece === ".") return "";
    const color = piece === piece.toUpperCase() ? "w" : "b";
    const type = piece.toUpperCase();
    const set = PIECE_SETS[settings.pieceStyle] || PIECE_SVG_CLASSIC;
    return set[color + type] || "";
  }

  // ------------------------------------------------------------
  // Sons (Web Audio API - sem arquivos externos)
  // ------------------------------------------------------------
  let audioCtx = null;
  function ensureAudio() {
    if (!settings.sounds) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone({ freq = 440, duration = 0.08, type = "sine", volume = 0.08, slideTo = null, delay = 0 }) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playSound(name) {
    if (!settings.sounds) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    switch (name) {
      case "move":
        tone({ freq: 220, slideTo: 140, duration: 0.07, type: "triangle", volume: 0.07 });
        break;
      case "capture":
        tone({ freq: 160, slideTo: 70, duration: 0.1, type: "square", volume: 0.04 });
        tone({ freq: 110, slideTo: 60, duration: 0.12, type: "triangle", volume: 0.06, delay: 0.01 });
        break;
      case "castle":
        tone({ freq: 260, slideTo: 180, duration: 0.07, type: "triangle", volume: 0.06 });
        tone({ freq: 200, slideTo: 140, duration: 0.08, type: "triangle", volume: 0.05, delay: 0.07 });
        break;
      case "check":
        tone({ freq: 520, duration: 0.07, type: "sawtooth", volume: 0.04 });
        tone({ freq: 760, duration: 0.1, type: "sawtooth", volume: 0.035, delay: 0.06 });
        break;
      case "promote":
        tone({ freq: 330, duration: 0.07, type: "sine", volume: 0.06 });
        tone({ freq: 440, duration: 0.07, type: "sine", volume: 0.06, delay: 0.06 });
        tone({ freq: 660, duration: 0.12, type: "sine", volume: 0.06, delay: 0.12 });
        break;
      case "gameover":
        tone({ freq: 440, duration: 0.12, type: "triangle", volume: 0.06 });
        tone({ freq: 349, duration: 0.12, type: "triangle", volume: 0.06, delay: 0.1 });
        tone({ freq: 262, duration: 0.2, type: "triangle", volume: 0.06, delay: 0.2 });
        break;
      case "illegal":
        tone({ freq: 120, duration: 0.08, type: "square", volume: 0.03 });
        break;
      default:
        tone({ freq: 220, duration: 0.06, type: "triangle", volume: 0.05 });
    }
  }

  function soundForMove(move, res, nextStateIsCheck, nextStateIsGameOver) {
    if (nextStateIsGameOver) return "gameover";
    if (nextStateIsCheck) return "check";
    if (move.promotion) return "promote";
    if (move.castle) return "castle";
    if (res.capturedPiece || move.enPassant) return "capture";
    return "move";
  }

  // DOM
  const boardEl = document.getElementById("board");
  const turnTextEl = document.getElementById("turn-text");
  const turnDotEl = document.getElementById("turn-dot");
  const gameStatusEl = document.getElementById("game-status");
  const aiThinkingEl = document.getElementById("ai-thinking");
  const historyEl = document.getElementById("history");
  const moveCountEl = document.getElementById("move-count");
  const capturedByWhiteEl = document.getElementById("captured-by-white");
  const capturedByBlackEl = document.getElementById("captured-by-black");
  const scoreWhiteEl = document.getElementById("score-white");
  const scoreBlackEl = document.getElementById("score-black");
  const btnRestart = document.getElementById("btn-restart");
  const btnFlip = document.getElementById("btn-flip");
  const btnCustomize = document.getElementById("btn-customize");
  const modeSelect = document.getElementById("mode-select");
  const difficultySelect = document.getElementById("difficulty-select");
  const playerColorSelect = document.getElementById("player-color-select");
  const difficultyWrap = document.getElementById("difficulty-wrap");
  const colorWrap = document.getElementById("color-wrap");
  const onlinePanel = document.getElementById("online-panel");
  const onlineNameInput = document.getElementById("online-name");
  const onlineRoomInput = document.getElementById("online-room");
  const btnCreateRoom = document.getElementById("btn-create-room");
  const btnJoinRoom = document.getElementById("btn-join-room");
  const btnCopyLink = document.getElementById("btn-copy-link");
  const btnLeaveRoom = document.getElementById("btn-leave-room");
  const onlineStatusEl = document.getElementById("online-status");

  // Sidebar / navegação
  const navItems = Array.from(document.querySelectorAll(".nav-item[data-nav]"));
  const pageTitleEl = document.getElementById("page-title");
  const pageSubtitleEl = document.getElementById("page-subtitle");
  const sidebarAvatarEl = document.getElementById("sidebar-avatar");
  const sidebarNameEl = document.getElementById("sidebar-name");
  const sidebarEloEl = document.getElementById("sidebar-elo");
  const btnInstallApp = document.getElementById("btn-install-app");
  const whiteLabelEl = document.getElementById("white-label");
  const blackLabelEl = document.getElementById("black-label");
  const hintTextEl = document.getElementById("hint-text");
  const promotionModal = document.getElementById("promotion-modal");
  const promotionOptions = document.getElementById("promotion-options");
  const viewingIndicatorEl = document.getElementById("viewing-indicator");
  const playerEloBadgeEl = document.getElementById("player-elo-badge");
  const eloNoteEl = document.getElementById("elo-note");





  // Interação do tabuleiro (clique + arrastar)
  let dragState = null;

  function clearDragVisual() {
    boardEl.querySelectorAll('.drag-source,.drag-over').forEach(el => el.classList.remove('drag-source','drag-over'));
    const ghost = document.getElementById('drag-ghost');
    if (ghost) ghost.remove();
  }

  function getSquareFromClientPoint(clientX, clientY) {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return null;
    const sq = el.closest('.square');
    if (!sq || !boardEl.contains(sq)) return null;
    return { r: parseInt(sq.dataset.r, 10), c: parseInt(sq.dataset.c, 10), el: sq };
  }

  function beginDrag(e, r, c) {
    if (!canInteractNow()) return;
    const piece = state.board[r][c];
    const color = colorOf(piece);
    if (!piece || piece === '.' || color !== state.turn) return;
    const wasSelectedBefore = !!(state.selected && state.selected.r === r && state.selected.c === c);
    // seleciona a peça (mostra movimentos legais)
    if (!wasSelectedBefore) {
      selectSquare(r, c, { silent: false });
    } else {
      // já selecionada; só prepara drag
      render();
    }
    const sqEl = boardEl.querySelector(`.square[data-r="${r}"][data-c="${c}"]`);
    if (!sqEl) return;
    const pieceEl = sqEl.querySelector('.piece');
    const rect = pieceEl ? pieceEl.getBoundingClientRect() : sqEl.getBoundingClientRect();
    const ghost = document.createElement('div');
    ghost.id = 'drag-ghost';
    ghost.className = 'drag-piece';
    ghost.style.width = rect.width + 'px';
    ghost.style.height = rect.height + 'px';
    ghost.innerHTML = getPieceSVG(piece);
    document.body.appendChild(ghost);
    positionGhost(e.clientX, e.clientY);
    sqEl.classList.add('drag-source');
    dragState = { pointerId: e.pointerId, from: {r,c}, piece, started: true, moved: false, wasSelectedBefore, startX: e.clientX, startY: e.clientY };
    try { boardEl.setPointerCapture(e.pointerId); } catch {}
  }

  function positionGhost(x, y) {
    const ghost = document.getElementById('drag-ghost');
    if (!ghost) return;
    ghost.style.left = x + 'px';
    ghost.style.top = y + 'px';
  }

  function onBoardPointerDown(e) {
    if (e.button !== 0) return;
    const sq = e.target.closest('.square');
    if (!sq || !boardEl.contains(sq)) return;
    const r = parseInt(sq.dataset.r, 10);
    const c = parseInt(sq.dataset.c, 10);
    if (Number.isNaN(r) || Number.isNaN(c)) return;

    // Se já existe seleção e o alvo é um movimento legal, deixa o click cuidar (mais confiável no desktop).
    // Mas ainda permitimos drag de peças próprias.
    const piece = state.board[r][c];
    const color = colorOf(piece);
    if (piece !== '.' && color === state.turn && canInteractNow()) {
      beginDrag(e, r, c);
      e.preventDefault();
      return;
    }

    // Para jogadas por toque/clique em casa destino, usamos click; no pointerdown não fazemos nada.
  }

  function onBoardPointerMove(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) dragState.moved = true;
    positionGhost(e.clientX, e.clientY);
    boardEl.querySelectorAll('.square.drag-over').forEach(el => el.classList.remove('drag-over'));
    const target = getSquareFromClientPoint(e.clientX, e.clientY);
    if (target && !(target.r === dragState.from.r && target.c === dragState.from.c)) {
      target.el.classList.add('drag-over');
    }
  }

  function finishDrag(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const target = getSquareFromClientPoint(e.clientX, e.clientY);
    const moved = dragState.moved;
    const from = dragState.from;
    const wasSelectedBefore = !!dragState.wasSelectedBefore;
    clearDragVisual();
    dragState = null;
    try { boardEl.releasePointerCapture(e.pointerId); } catch {}

    if (!moved) {
      // Clique simples em peça própria: se já estava selecionada, deseleciona; se não, mantém selecionada.
      if (wasSelectedBefore) clearSelection();
      return;
    }

    if (!target) { render(); return; }
    if (target.r === from.r && target.c === from.c) { render(); return; }

    if (!canInteractNow()) { render(); return; }
    if (!state.selected || state.selected.r !== from.r || state.selected.c !== from.c) {
      selectSquare(from.r, from.c, { silent: true });
    }
    const movedOk = tryMoveToSquare(target.r, target.c);
    if (!movedOk) {
      // se soltou em peça própria, seleciona ela
      const targetPiece = state.board[target.r][target.c];
      if (targetPiece !== '.' && colorOf(targetPiece) === state.turn) {
        selectSquare(target.r, target.c);
      } else {
        render();
      }
    }
  }

  function onBoardPointerUp(e) {
    finishDrag(e);
  }
  function onBoardPointerCancel(e) {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    clearDragVisual();
    dragState = null;
    render();
  }

  function setupBoardInteractions() {
    boardEl.addEventListener('click', (e) => {
      // O pointerup trata clique/arraste das peças. Aqui fica fallback para cliques simples (ex.: casas vazias).
      if (dragState) return;
      const sq = e.target.closest('.square');
      if (!sq || !boardEl.contains(sq)) return;
      const r = parseInt(sq.dataset.r, 10);
      const c = parseInt(sq.dataset.c, 10);
      if (Number.isNaN(r) || Number.isNaN(c)) return;
      const piece = state.board[r][c];
      const color = colorOf(piece);
      // Se clicou em peça própria, pointerdown/pointerup já cuidam. Evita duplo toggle.
      if (piece !== '.' && color === state.turn) return;
      handleSquareClick(r, c);
    });
    boardEl.addEventListener('pointerdown', onBoardPointerDown);
    boardEl.addEventListener('pointermove', onBoardPointerMove);
    boardEl.addEventListener('pointerup', onBoardPointerUp);
    boardEl.addEventListener('pointercancel', onBoardPointerCancel);
    boardEl.addEventListener('pointerleave', (e) => { if (dragState) positionGhost(e.clientX, e.clientY); });
  }

  setupBoardInteractions();

  // Painel lateral (foco no tabuleiro)
  const PANEL_HIDDEN_KEY = "xadrex-panel-hidden";
  function applyPanelVisibility(hidden) {
    const layout = layoutEl || document.querySelector('.layout');
    const side = sidePanelEl || document.getElementById('side-panel');
    const btn = btnTogglePanel || document.getElementById('btn-toggle-panel');
    if (layout) layout.classList.toggle('focus-mode', !!hidden);
    if (side) {
      side.classList.toggle('hidden-panel', !!hidden);
      side.style.display = hidden ? 'none' : '';
    }
    if (btn) {
      btn.textContent = hidden ? 'Mostrar painel' : 'Ocultar painel';
      btn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      btn.title = hidden ? 'Mostrar painel lateral' : 'Ocultar painel lateral para focar no tabuleiro';
    }
  }
  let panelHidden = false;
  try { panelHidden = localStorage.getItem(PANEL_HIDDEN_KEY) === '1'; } catch {}
  applyPanelVisibility(panelHidden);
  const panelBtn = btnTogglePanel || document.getElementById('btn-toggle-panel');
  if (panelBtn) {
    panelBtn.addEventListener('click', (e) => {
      e.preventDefault();
      panelHidden = !panelHidden;
      applyPanelVisibility(panelHidden);
      try { localStorage.setItem(PANEL_HIDDEN_KEY, panelHidden ? '1' : '0'); } catch {}
    });
  }

  const btnSwitchProfile = document.getElementById("btn-switch-profile");
  const profileModal = document.getElementById("profile-modal");
  const btnCloseProfile = document.getElementById("btn-close-profile");
  const btnDoneProfile = document.getElementById("btn-done-profile");
  const btnCreateProfile = document.getElementById("btn-create-profile");
  const btnDeleteProfile = document.getElementById("btn-delete-profile");
  const newProfileNameInput = document.getElementById("new-profile-name");
  const profileListEl = document.getElementById("profile-list");
  const profileAvatarEl = document.getElementById("profile-avatar");
  const profileNameEl = document.getElementById("profile-name");
  const profileSubEl = document.getElementById("profile-sub");
  const statWinsEl = document.getElementById("stat-wins");
  const statDrawsEl = document.getElementById("stat-draws");
  const statLossesEl = document.getElementById("stat-losses");
  const profileModalAvatarEl = document.getElementById("profile-modal-avatar");
  const profileModalNameEl = document.getElementById("profile-modal-name");
  const profileModalSubEl = document.getElementById("profile-modal-sub");
  const gameResultOverlayEl = document.getElementById("game-result-overlay");
  const resultConfettiEl = document.getElementById("result-confetti");
  const resultIconEl = document.getElementById("result-icon");
  const resultTitleEl = document.getElementById("result-title");
  const resultSubtitleEl = document.getElementById("result-subtitle");
  const btnResultNewGame = document.getElementById("btn-result-new-game");

  // Clocks
  const whiteClockEl = document.getElementById("white-clock");
  const blackClockEl = document.getElementById("black-clock");
  const whiteClockCardEl = document.getElementById("white-clock-card");
  const blackClockCardEl = document.getElementById("black-clock-card");

  // Navegação de histórico
  const btnNavStart = document.getElementById("btn-nav-start");
  const btnNavPrev = document.getElementById("btn-nav-prev");
  const btnNavNext = document.getElementById("btn-nav-next");
  const btnNavEnd = document.getElementById("btn-nav-end");
  const btnHint = document.getElementById("btn-hint");
  const navPositionEl = document.getElementById("nav-position");
  const btnUndo = document.getElementById("btn-undo");
  const btnRedo = document.getElementById("btn-redo");
  const btnCopyPgn = document.getElementById("btn-copy-pgn");
  const btnCopyFen = document.getElementById("btn-copy-fen");
  const togglePracticeMode = document.getElementById("toggle-practice-mode");
  const btnUpdateApp = document.getElementById("btn-update-app");
  const appVersionLabel = document.getElementById("app-version-label");
  const appVersionText = document.getElementById("app-version-text");
  const btnTogglePanel = document.getElementById("btn-toggle-panel");
  const layoutEl = document.querySelector(".layout");
  const sidePanelEl = document.getElementById("side-panel");

  // Settings DOM
  const settingsModal = document.getElementById("settings-modal");
  const btnCloseSettings = document.getElementById("btn-close-settings");
  const btnDoneSettings = document.getElementById("btn-done-settings");
  const btnResetSettings = document.getElementById("btn-reset-settings");
  const themeSelect = document.getElementById("theme-select");
  const boardSizeSelect = document.getElementById("board-size-select");
  const pieceStyleSelect = document.getElementById("piece-style-select");
  const bgSelect = document.getElementById("bg-select");
  const toggleAnimations = document.getElementById("toggle-animations");
  const toggleCoords = document.getElementById("toggle-coords");
  const toggleMoves = document.getElementById("toggle-moves");
  const toggleLastMove = document.getElementById("toggle-last-move");
  const toggleSounds = document.getElementById("toggle-sounds");
  const toggleTimer = document.getElementById("toggle-timer");
  const timeMinutesInput = document.getElementById("time-minutes");
  const timeSecondsInput = document.getElementById("time-seconds");
  const timeIncrementInput = document.getElementById("time-increment");
  const timeInputsWrap = document.getElementById("time-inputs");

  // ------------------------------------------------------------
  // Estado
  // ------------------------------------------------------------
  function initialBoard() {
    return [
      ["r", "n", "b", "q", "k", "b", "n", "r"],
      ["p", "p", "p", "p", "p", "p", "p", "p"],
      [".", ".", ".", ".", ".", ".", ".", "."],
      [".", ".", ".", ".", ".", ".", ".", "."],
      [".", ".", ".", ".", ".", ".", ".", "."],
      [".", ".", ".", ".", ".", ".", ".", "."],
      ["P", "P", "P", "P", "P", "P", "P", "P"],
      ["R", "N", "B", "Q", "K", "B", "N", "R"],
    ];
  }

  function makeState() {
    return {
      board: initialBoard(),
      turn: "w",
      selected: null,
      legalMoves: [],
      history: [], // {moveNumber,color,notation}
      capturedByWhite: [],
      capturedByBlack: [],
      castling: { wK: true, wQ: true, bK: true, bQ: true },
      enPassant: null,
      gameOver: null, // {type, winner?, reason?}
      lastMove: null,
      flipped: false,
      pendingPromotion: null,
      mode: modeSelect.value,          // "ai" | "pvp" | "online"
      difficulty: difficultySelect.value,
      playerColor: playerColorSelect.value, // "w" | "b"
      aiThinking: false,
      // histórico / navegação
      positions: [],
      viewIndex: 0,
      // relógio
      clocks: { w: 0, b: 0 },
      clockRunning: false,
      lastTickAt: null,
      // elo
      eloApplied: false,
      lastEloDelta: 0,
    };
  }

  let state = makeState();
  let aiTimer = null;
  let clockInterval = null;
  let hintMove = null;
  let hintMessage = "";
  let practiceMode = false;

  // ------------------------------------------------------------
  // Utilitários
  // ------------------------------------------------------------
  function cloneBoard(board) { return board.map(r => r.slice()); }
  function inside(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function colorOf(piece) {
    if (!piece || piece === ".") return null;
    return piece === piece.toUpperCase() ? "w" : "b";
  }
  function other(color) { return color === "w" ? "b" : "w"; }
  function isEnemy(piece, color) { const p = colorOf(piece); return p && p !== color; }
  function isFriend(piece, color) { return colorOf(piece) === color; }
  function coordToAlg(r, c) { return FILES[c] + String(8 - r); }
  function pieceName(piece) { return PIECE_NAMES[piece.toLowerCase()] || "Peça"; }

  function cloneCastling(c) { return { wK: !!c.wK, wQ: !!c.wQ, bK: !!c.bK, bQ: !!c.bQ }; }
  function cloneMove(m) { return m ? { from: { ...m.from }, to: { ...m.to } } : null; }

  function getInitialTimeMs() {
    const mins = Math.max(0, Math.min(180, parseInt(settings.timeMinutes, 10) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(settings.timeSeconds, 10) || 0));
    const total = mins * 60 + secs;
    // se timer ligado mas tempo 0, usa 1 minuto mínimo
    if (settings.useTimer && total <= 0) return 60 * 1000;
    return total * 1000;
  }

  function formatClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function snapshotFromState(st) {
    return {
      board: cloneBoard(st.board),
      turn: st.turn,
      castling: cloneCastling(st.castling),
      enPassant: st.enPassant ? { ...st.enPassant } : null,
      lastMove: cloneMove(st.lastMove),
      capturedByWhite: st.capturedByWhite.slice(),
      capturedByBlack: st.capturedByBlack.slice(),
      gameOver: st.gameOver ? { ...st.gameOver } : null,
      clocks: { w: st.clocks.w, b: st.clocks.b },
    };
  }

  function currentSnapshot() {
    return snapshotFromState(state);
  }

  function viewingLatest() {
    return state.viewIndex >= state.positions.length - 1;
  }

  function isPracticeMode() {
    return !!practiceMode && (state.mode === "ai" || state.mode === "pvp");
  }

  function canUndo() {
    if (state.pendingPromotion || state.aiThinking) return false;
    if (state.mode === "online") return false;
    if (!viewingLatest()) return state.viewIndex > 0;
    return state.history.length > 0 && state.viewIndex > 0;
  }

  function canRedo() {
    if (state.pendingPromotion || state.aiThinking) return false;
    if (state.mode === "online") return false;
    return state.viewIndex < (state.positions.length - 1);
  }

  function pushPositionSnapshot() {
    // descarta "futuro" se estivermos vendo antigo (não deveria acontecer em jogada normal)
    if (state.viewIndex < state.positions.length - 1) {
      state.positions = state.positions.slice(0, state.viewIndex + 1);
    }
    state.positions.push(currentSnapshot());
    state.viewIndex = state.positions.length - 1;
  }

  function restoreStateFromSnapshot(index) {
    const snap = state.positions[Math.max(0, Math.min(index, state.positions.length - 1))];
    if (!snap) return;
    state.board = cloneBoard(snap.board);
    state.turn = snap.turn;
    state.castling = cloneCastling(snap.castling);
    state.enPassant = snap.enPassant ? { ...snap.enPassant } : null;
    state.lastMove = cloneMove(snap.lastMove);
    state.capturedByWhite = snap.capturedByWhite.slice();
    state.capturedByBlack = snap.capturedByBlack.slice();
    state.gameOver = snap.gameOver ? { ...snap.gameOver } : null;
    state.clocks = { ...(snap.clocks || state.clocks) };
    state.selected = null;
    state.legalMoves = [];
    state.pendingPromotion = null;
  }

  function goToPosition(index) {
    const max = state.positions.length - 1;
    const target = Math.max(0, Math.min(max, index));
    state.viewIndex = target;
    state.selected = null;
    state.legalMoves = [];
    state.pendingPromotion = null;
    if (viewingLatest()) {
      restoreStateFromSnapshot(target);
      maybeStartClock();
    } else {
      pauseClock();
    }
    render();
  }

  function undoMove() {
    if (state.pendingPromotion || state.aiThinking) return;
    clearHint();
    if (state.mode === "online") { setOnlineStatus("Desfazer ainda não está disponível no modo online.", "warn"); return; }

    if (!viewingLatest()) { goToPosition(state.viewIndex - 1); return; }

    let target = Math.max(0, state.viewIndex - 1);
    if (state.mode === "ai") {
      const last = state.history[state.history.length - 1];
      if (last && last.color !== state.playerColor && state.viewIndex >= 2) {
        target = state.viewIndex - 2; // desfaz resposta da IA + seu lance
      }
    }

    state.positions = state.positions.slice(0, target + 1);
    state.history = state.history.slice(0, target);
    state.viewIndex = target;
    restoreStateFromSnapshot(target);
    state.gameOver = null;
    state.eloApplied = false;
    state.lastEloDelta = 0;
    promotionModal.classList.add("hidden");
    hideResultOverlay();
    maybeStartClock();
    render();
  }

  function redoMove() {
    if (state.pendingPromotion || state.aiThinking) return;
    if (state.mode === "online") { setOnlineStatus("Refazer não está disponível no modo online.", "warn"); return; }
    if (!canRedo()) return;
    clearHint();
    goToPosition(state.viewIndex + 1);
  }

  function configForUI() {
    state.mode = modeSelect.value;
    state.difficulty = difficultySelect.value;
    state.playerColor = playerColorSelect.value;
  }

  function isAiTurn() {
    return viewingLatest() && state.mode === "ai" && !state.gameOver && state.turn !== state.playerColor;
  }

  function isOnlineMode() { return state.mode === "online"; }
  function isOnlineConnected() { return isOnlineMode() && !!online.conn && online.conn.open && !!online.remoteName; }
  function myOnlineColor() { return online.role === "guest" ? "b" : "w"; }
  function canPlayOnline() { return isOnlineMode() && isOnlineConnected() && viewingLatest() && !state.gameOver && state.turn === myOnlineColor(); }

  function displayState() {
    if (!state.positions || state.positions.length === 0) return state;
    const snap = state.positions[Math.max(0, Math.min(state.viewIndex, state.positions.length - 1))];
    return {
      ...state,
      board: snap.board,
      turn: snap.turn,
      castling: snap.castling,
      enPassant: snap.enPassant,
      lastMove: snap.lastMove,
      capturedByWhite: snap.capturedByWhite,
      capturedByBlack: snap.capturedByBlack,
      gameOver: snap.gameOver,
      clocks: snap.clocks || state.clocks,
    };
  }

  const DIFFICULTIES = {
    beginner:     { label: "Iniciante",     elo: 400,  depth: 1, randomness: 0.45, blunderChance: 0.25 },
    casual:       { label: "Casual",        elo: 800,  depth: 1, randomness: 0.18, blunderChance: 0.10 },
    intermediate: { label: "Intermediário", elo: 1200, depth: 2, randomness: 0.10, blunderChance: 0.04 },
    advanced:     { label: "Avançado",      elo: 1600, depth: 3, randomness: 0.04, blunderChance: 0.01 },
    expert:       { label: "Expert",        elo: 2000, depth: 4, randomness: 0.00, blunderChance: 0.00 },
  };

  function getDifficulty() {
    return DIFFICULTIES[state.difficulty] || DIFFICULTIES.intermediate;
  }

  function difficultyLabel(d) {
    const cfg = DIFFICULTIES[d] || DIFFICULTIES.intermediate;
    return `${cfg.label} (${cfg.elo})`;
  }

  function updateSidebarForMode(mode) {
    navItems.forEach(btn => {
      const nav = btn.dataset.nav;
      const active = (mode === "ai" && nav === "play-ai") || (mode === "pvp" && nav === "play-local") || (mode === "online" && nav === "play-online");
      btn.classList.toggle("active", active);
    });
    if (pageTitleEl && pageSubtitleEl) {
      if (mode === "ai") {
        pageTitleEl.textContent = "Jogar contra o computador";
        pageSubtitleEl.textContent = "Escolha o nível e faça seu melhor lance.";
      } else if (mode === "pvp") {
        pageTitleEl.textContent = "2 jogadores (local)";
        pageSubtitleEl.textContent = "Jogue no mesmo dispositivo, alternando os lances.";
      } else {
        pageTitleEl.textContent = "Multiplayer online";
        pageSubtitleEl.textContent = "Crie uma sala ou entre com um código para jogar com outra pessoa.";
      }
    }
  }

  function updateModeUI() {
    const mode = modeSelect.value;
    const aiMode = mode === "ai";
    difficultyWrap.style.display = aiMode ? "" : "none";
    colorWrap.style.display = aiMode ? "" : "none";
    if (onlinePanel) onlinePanel.classList.toggle("hidden", mode !== "online");
    updateSidebarForMode(mode);
  }

  function playerLabels() {
    if (state.mode === "pvp") return { w: "Brancas", b: "Pretas" };
    if (state.mode === "online") {
      const me = (getCurrentProfile() && getCurrentProfile().name) || "Você";
      const local = online.localName || me;
      const remote = online.remoteName || "Oponente";
      if (online.role === "host") return { w: local, b: remote };
      if (online.role === "guest") return { w: remote, b: local };
      return { w: local, b: "Aguardando..." };
    }
    const humanProfile = getCurrentProfile();
    const human = humanProfile ? humanProfile.name : "Você";
    const cfg = getDifficulty();
    const ai = `Computador (${cfg.elo})`;
    return state.playerColor === "w" ? { w: human, b: ai } : { w: ai, b: human };
  }


  // ------------------------------------------------------------
  // Regras de movimento
  // ------------------------------------------------------------
  function findKing(board, color) {
    const k = color === "w" ? "K" : "k";
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (board[r][c] === k) return { r, c };
    return null;
  }

  function isSquareAttacked(board, r, c, byColor) {
    // peões
    const pawnDir = byColor === "w" ? 1 : -1; // peão branco ataca "para cima" então está em r+1
    for (const dc of [-1, 1]) {
      const pr = r + pawnDir, pc = c + dc;
      if (inside(pr, pc) && board[pr][pc] === (byColor === "w" ? "P" : "p")) return true;
    }
    // cavalos
    const nd = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (const [dr, dc] of nd) {
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && board[nr][nc] === (byColor === "w" ? "N" : "n")) return true;
    }
    // rei
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && board[nr][nc] === (byColor === "w" ? "K" : "k")) return true;
    }
    // deslizantes
    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of diag) {
      let nr = r + dr, nc = c + dc;
      while (inside(nr, nc)) {
        const p = board[nr][nc];
        if (p !== ".") { if (colorOf(p) === byColor && (p.toLowerCase() === "b" || p.toLowerCase() === "q")) return true; break; }
        nr += dr; nc += dc;
      }
    }
    const straight = [[-1,0],[1,0],[0,-1],[0,1]];
    for (const [dr, dc] of straight) {
      let nr = r + dr, nc = c + dc;
      while (inside(nr, nc)) {
        const p = board[nr][nc];
        if (p !== ".") { if (colorOf(p) === byColor && (p.toLowerCase() === "r" || p.toLowerCase() === "q")) return true; break; }
        nr += dr; nc += dc;
      }
    }
    return false;
  }

  function inCheck(board, color) {
    const k = findKing(board, color);
    if (!k) return false;
    return isSquareAttacked(board, k.r, k.c, other(color));
  }

  function generatePseudoMoves(board, r, c, castling, enPassant) {
    const piece = board[r][c];
    const color = colorOf(piece);
    if (!color) return [];
    const type = piece.toLowerCase();
    const moves = [];
    const add = (nr, nc, extra = {}) => { if (inside(nr, nc)) moves.push({ from:{r,c}, to:{r:nr,c:nc}, piece, ...extra }); };

    if (type === "p") {
      const dir = color === "w" ? -1 : 1;
      const start = color === "w" ? 6 : 1;
      const promoRow = color === "w" ? 0 : 7;
      const f1 = r + dir;
      if (inside(f1, c) && board[f1][c] === ".") {
        if (f1 === promoRow) add(f1, c, { promotion: true });
        else {
          add(f1, c);
          const f2 = r + dir * 2;
          if (r === start && board[f2][c] === ".") add(f2, c, { doublePawn: true });
        }
      }
      for (const dc of [-1, 1]) {
        const nr = r + dir, nc = c + dc;
        if (!inside(nr, nc)) continue;
        const target = board[nr][nc];
        if (isEnemy(target, color)) {
          if (nr === promoRow) add(nr, nc, { capture: target, promotion: true });
          else add(nr, nc, { capture: target });
        }
        if (enPassant && enPassant.r === nr && enPassant.c === nc && board[nr][nc] === ".") {
          const cap = board[r][nc];
          if (cap !== "." && isEnemy(cap, color) && cap.toLowerCase() === "p") {
            add(nr, nc, { capture: cap, enPassant: true });
          }
        }
      }
      return moves;
    }

    if (type === "n") {
      const deltas = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (const [dr, dc] of deltas) {
        const nr = r+dr, nc = c+dc;
        if (!inside(nr,nc) || isFriend(board[nr][nc], color)) continue;
        const t = board[nr][nc];
        add(nr, nc, t !== "." ? { capture: t } : {});
      }
      return moves;
    }

    if (type === "b" || type === "r" || type === "q") {
      const dirs = [];
      if (type === "b" || type === "q") dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      if (type === "r" || type === "q") dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      for (const [dr, dc] of dirs) {
        let nr = r+dr, nc = c+dc;
        while (inside(nr,nc)) {
          const t = board[nr][nc];
          if (isFriend(t, color)) break;
          if (t === ".") add(nr,nc);
          else { add(nr,nc,{capture:t}); break; }
          nr += dr; nc += dc;
        }
      }
      return moves;
    }

    if (type === "k") {
      for (let dr=-1; dr<=1; dr++) for (let dc=-1; dc<=1; dc++) {
        if (!dr && !dc) continue;
        const nr=r+dr, nc=c+dc;
        if (!inside(nr,nc) || isFriend(board[nr][nc], color)) continue;
        const t = board[nr][nc];
        add(nr,nc, t !== "." ? {capture:t} : {});
      }
      // roque
      if (!inCheck(board, color)) {
        if (color === "w") {
          if (castling.wK && board[7][5]==="." && board[7][6]==="." && board[7][7]==="R"
              && !isSquareAttacked(board,7,5,"b") && !isSquareAttacked(board,7,6,"b")) add(7,6,{castle:"K"});
          if (castling.wQ && board[7][1]==="." && board[7][2]==="." && board[7][3]==="." && board[7][0]==="R"
              && !isSquareAttacked(board,7,3,"b") && !isSquareAttacked(board,7,2,"b")) add(7,2,{castle:"Q"});
        } else {
          if (castling.bK && board[0][5]==="." && board[0][6]==="." && board[0][7]==="r"
              && !isSquareAttacked(board,0,5,"w") && !isSquareAttacked(board,0,6,"w")) add(0,6,{castle:"K"});
          if (castling.bQ && board[0][1]==="." && board[0][2]==="." && board[0][3]==="." && board[0][0]==="r"
              && !isSquareAttacked(board,0,3,"w") && !isSquareAttacked(board,0,2,"w")) add(0,2,{castle:"Q"});
        }
      }
      return moves;
    }
    return moves;
  }

  function applyMoveOnBoard(board, move, promotionPiece) {
    const next = cloneBoard(board);
    const { from, to, piece } = move;
    const color = colorOf(piece);
    next[from.r][from.c] = ".";
    if (move.enPassant) next[from.r][to.c] = ".";
    if (move.castle) {
      if (color === "w") {
        if (move.castle === "K") { next[7][7]="."; next[7][5]="R"; }
        else { next[7][0]="."; next[7][3]="R"; }
      } else {
        if (move.castle === "K") { next[0][7]="."; next[0][5]="r"; }
        else { next[0][0]="."; next[0][3]="r"; }
      }
    }
    if (move.promotion) {
      next[to.r][to.c] = promotionPiece || (color === "w" ? "Q" : "q");
    } else {
      next[to.r][to.c] = piece;
    }
    return next;
  }

  function isLegalMove(board, move) {
    const color = colorOf(move.piece);
    const promo = move.promotion ? (color === "w" ? "Q" : "q") : null;
    const next = applyMoveOnBoard(board, move, promo);
    return !inCheck(next, color);
  }

  function generateLegalMoves(st, r, c) {
    const piece = st.board[r][c];
    if (!piece || piece === ".") return [];
    const pseudo = generatePseudoMoves(st.board, r, c, st.castling, st.enPassant);
    return pseudo.filter(m => isLegalMove(st.board, m));
  }

  function allLegalMoves(st, color) {
    const moves = [];
    for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
      if (colorOf(st.board[r][c]) !== color) continue;
      const ms = generateLegalMoves(st, r, c);
      for (const m of ms) moves.push(m);
    }
    return moves;
  }

  function anyLegalMove(st, color) {
    for (let r=0;r<8;r++) for (let c=0;c<8;c++) {
      if (colorOf(st.board[r][c]) !== color) continue;
      if (generateLegalMoves(st, r, c).length > 0) return true;
    }
    return false;
  }


  // ------------------------------------------------------------
  // Execução de jogadas
  // ------------------------------------------------------------
  function updateCastlingRights(st, move, movedPiece, capturedPiece) {
    const { from, to } = move;
    const c = st.castling;
    if (movedPiece === "K") { c.wK = false; c.wQ = false; }
    if (movedPiece === "k") { c.bK = false; c.bQ = false; }
    if (from.r===7 && from.c===0) c.wQ=false;
    if (from.r===7 && from.c===7) c.wK=false;
    if (from.r===0 && from.c===0) c.bQ=false;
    if (from.r===0 && from.c===7) c.bK=false;
    if (to.r===7 && to.c===0) c.wQ=false;
    if (to.r===7 && to.c===7) c.wK=false;
    if (to.r===0 && to.c===0) c.bQ=false;
    if (to.r===0 && to.c===7) c.bK=false;
    if (capturedPiece === "R" && to.r===7 && to.c===0) c.wQ=false;
    if (capturedPiece === "R" && to.r===7 && to.c===7) c.wK=false;
    if (capturedPiece === "r" && to.r===0 && to.c===0) c.bQ=false;
    if (capturedPiece === "r" && to.r===0 && to.c===7) c.bK=false;
  }

  function buildNotation(move, movedPiece, capturedPiece, promotionPiece, nextBoard, moverColor, nextCastling, nextEnPassant) {
    if (move.castle) return move.castle === "K" ? "O-O" : "O-O-O";
    const type = movedPiece.toLowerCase();
    const isCapture = !!capturedPiece || !!move.enPassant;
    let note = "";
    if (type === "p") {
      if (isCapture) note += FILES[move.from.c] + "x";
      note += coordToAlg(move.to.r, move.to.c);
      if (move.promotion) note += "=" + (promotionPiece || (moverColor === "w" ? "Q" : "q")).toUpperCase();
    } else {
      note += type.toUpperCase();
      if (isCapture) note += "x";
      note += coordToAlg(move.to.r, move.to.c);
      if (move.promotion) note += "=" + (promotionPiece || (moverColor === "w" ? "Q" : "q")).toUpperCase();
    }
    const enemy = other(moverColor);
    const tmp = { board: nextBoard, castling: nextCastling, enPassant: nextEnPassant };
    const enemyInCheck = inCheck(nextBoard, enemy);
    const enemyHasMove = anyLegalMove(tmp, enemy);
    if (enemyInCheck && !enemyHasMove) note += "#";
    else if (enemyInCheck) note += "+";
    return note;
  }

  function makeMoveState(st, move, promotionPieceChoice = null) {
    // retorna um novo estado "aplicado" (para IA) sem tocar no DOM
    const movingPiece = st.board[move.from.r][move.from.c];
    const color = colorOf(movingPiece);
    let capturedPiece = move.capture || null;
    if (move.enPassant) capturedPiece = st.board[move.from.r][move.to.c];

    const promotionPiece = move.promotion
      ? (color === "w" ? (promotionPieceChoice || "Q").toUpperCase() : (promotionPieceChoice || "q").toLowerCase())
      : null;

    const nextBoard = applyMoveOnBoard(st.board, move, promotionPiece);
    const nextCastling = { ...st.castling };
    const tmpCastlingHolder = { castling: nextCastling };
    updateCastlingRights(tmpCastlingHolder, move, movingPiece, capturedPiece);

    let nextEnPassant = null;
    if (move.doublePawn) nextEnPassant = { r: (move.from.r + move.to.r) / 2, c: move.from.c };

    const next = {
      board: nextBoard,
      turn: other(color),
      castling: nextCastling,
      enPassant: nextEnPassant,
    };
    return { next, movingPiece, capturedPiece, promotionPiece, color, nextBoard, nextCastling, nextEnPassant };
  }

  function finalizeMove(move, promotionPieceChoice = null) {
    const movingPiece = state.board[move.from.r][move.from.c];
    const color = colorOf(movingPiece);
    if (!color || color !== state.turn || state.gameOver || state.pendingPromotion) return false;
    if (!viewingLatest()) { goToPosition(state.positions.length - 1); }
    if (isOnlineMode() && (!isOnlineConnected() || color !== myOnlineColor())) return false;
    clearHint();

    const res = makeMoveState(state, move, promotionPieceChoice);
    const notation = buildNotation(move, res.movingPiece, res.capturedPiece, res.promotionPiece, res.nextBoard, res.color, res.nextCastling, res.nextEnPassant);

    // aplicar incremento ao jogador que acabou de mover (se relógio ativo e já iniciado)
    if (settings.useTimer && state.clockRunning && !state.gameOver) {
      const incrementMs = Math.max(0, parseInt(settings.increment, 10) || 0) * 1000;
      if (incrementMs > 0) state.clocks[color] += incrementMs;
    }

    state.board = res.nextBoard;
    state.castling = res.nextCastling;
    state.enPassant = res.nextEnPassant;
    state.lastMove = { from: { ...move.from }, to: { ...move.to } };
    state.selected = null;
    state.legalMoves = [];

    if (res.capturedPiece) {
      if (res.color === "w") state.capturedByWhite.push(res.capturedPiece);
      else state.capturedByBlack.push(res.capturedPiece);
      const sorter = (a,b) => (PIECE_VALUES[b.toLowerCase()] - PIECE_VALUES[a.toLowerCase()]);
      state.capturedByWhite.sort(sorter);
      state.capturedByBlack.sort(sorter);
    }

    state.history.push({
      moveNumber: res.color === "w" ? Math.floor(state.history.length / 2) + 1 : Math.ceil(state.history.length / 2),
      color: res.color,
      notation,
    });

    // preparar animação
    lastMoveAnim = { from: { ...move.from }, to: { ...move.to }, piece: movingPiece, promotion: !!move.promotion };
    if (move.castle) {
      if (color === "w") {
        if (move.castle === "K") { lastMoveAnim.rookFrom = {r:7,c:7}; lastMoveAnim.rookTo = {r:7,c:5}; }
        else { lastMoveAnim.rookFrom = {r:7,c:0}; lastMoveAnim.rookTo = {r:7,c:3}; }
      } else {
        if (move.castle === "K") { lastMoveAnim.rookFrom = {r:0,c:7}; lastMoveAnim.rookTo = {r:0,c:5}; }
        else { lastMoveAnim.rookFrom = {r:0,c:0}; lastMoveAnim.rookTo = {r:0,c:3}; }
      }
    }

    state.turn = other(res.color);
    evaluateGameEnd();
    pushPositionSnapshot();

    // iniciar relógio no primeiro lance
    if (settings.useTimer && !state.gameOver) {
      startClockIfNeeded();
      // garantir que o relógio conte para quem está no turno agora
      state.lastTickAt = performance.now();
    } else {
      stopClock();
    }

    // som
    const enemy = state.turn;
    const nextIsCheck = inCheck(state.board, enemy);
    const snd = soundForMove(move, res, nextIsCheck, !!state.gameOver);
    playSound(snd);

    render(true);
    if (isOnlineMode() && isOnlineConnected()) {
      sendOnline("state", { state: serializeStateForOnline() });
    } else {
      maybeTriggerAi();
    }
    return true;
  }

  function evaluateGameEnd() {
    const color = state.turn;
    const check = inCheck(state.board, color);
    const hasMove = anyLegalMove(state, color);
    if (check && !hasMove) state.gameOver = { type: "checkmate", winner: other(color), reason: "mate" };
    else if (!check && !hasMove) state.gameOver = { type: "stalemate", reason: "stalemate" };
    else state.gameOver = null;
    if (state.gameOver) {
      stopClock();
      applyEloForGame(state.gameOver);
    }
  }

  // ------------------------------------------------------------
  // Relógio
  // ------------------------------------------------------------
  function stopClock() {
    state.clockRunning = false;
    state.lastTickAt = null;
    if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
  }

  function pauseClock() {
    state.clockRunning = false;
    state.lastTickAt = null;
    if (clockInterval) { clearInterval(clockInterval); clockInterval = null; }
  }

  function startClockIfNeeded() {
    if (!settings.useTimer || state.gameOver) return;
    if (!viewingLatest()) return;
    if (state.clockRunning) return;
    if (!state.history || state.history.length === 0) return; // só inicia quando as brancas jogarem
    state.clockRunning = true;
    state.lastTickAt = performance.now();
    if (clockInterval) clearInterval(clockInterval);
    clockInterval = setInterval(tickClock, 200);
  }

  function maybeStartClock() {
    if (!settings.useTimer || state.gameOver) return;
    if (!viewingLatest()) return;
    // só roda se a partida já começou (brancas já jogaram)
    if (state.history && state.history.length > 0) startClockIfNeeded();
  }

  function tickClock() {
    if (!state.clockRunning || state.gameOver || !settings.useTimer) return;
    if (!viewingLatest()) { pauseClock(); renderClocks(); return; }
    const now = performance.now();
    const last = state.lastTickAt ?? now;
    const delta = Math.max(0, now - last);
    state.lastTickAt = now;

    const turn = state.turn;
    state.clocks[turn] = Math.max(0, (state.clocks[turn] || 0) - delta);

    // atualiza snapshot atual (para navegação mostrar tempo coerente)
    if (state.positions[state.viewIndex]) {
      state.positions[state.viewIndex].clocks = { ...state.clocks };
    }

    if (state.clocks[turn] <= 0) {
      state.clocks[turn] = 0;
      const winner = other(turn);
      state.gameOver = { type: "timeout", winner, reason: "timeout" };
      applyEloForGame(state.gameOver);
      // atualizar o snapshot atual também
      if (state.positions[state.viewIndex]) {
        state.positions[state.viewIndex].gameOver = { ...state.gameOver };
        state.positions[state.viewIndex].clocks = { ...state.clocks };
      }
      stopClock();
      playSound("gameover");
      render();
      if (isOnlineMode() && isOnlineConnected()) {
        sendOnline("state", { state: serializeStateForOnline() });
      }
      return;
    }

    renderClocks();
  }

  function renderClocks() {
    const disp = displayState();
    const useTimer = !!settings.useTimer;
    const w = disp.clocks ? disp.clocks.w : 0;
    const b = disp.clocks ? disp.clocks.b : 0;

    whiteClockEl.textContent = useTimer ? formatClock(w) : "--:--";
    blackClockEl.textContent = useTimer ? formatClock(b) : "--:--";
    whiteClockEl.classList.toggle("disabled", !useTimer);
    blackClockEl.classList.toggle("disabled", !useTimer);

    whiteClockCardEl.classList.toggle("active", useTimer && !disp.gameOver && disp.turn === "w" && viewingLatest());
    blackClockCardEl.classList.toggle("active", useTimer && !disp.gameOver && disp.turn === "b" && viewingLatest());

    whiteClockCardEl.classList.toggle("low-time", useTimer && w > 0 && w <= 20000);
    blackClockCardEl.classList.toggle("low-time", useTimer && b > 0 && b <= 20000);

    const timeout = state.gameOver && state.gameOver.type === "timeout";
    whiteClockCardEl.classList.toggle("flagged", timeout && state.gameOver.winner === "b");
    blackClockCardEl.classList.toggle("flagged", timeout && state.gameOver.winner === "w");
  }


  // ------------------------------------------------------------
  // IA
  // ------------------------------------------------------------
  const PST = {
    p: [
      [0,0,0,0,0,0,0,0],
      [50,50,50,50,50,50,50,50],
      [10,10,20,30,30,20,10,10],
      [5,5,10,25,25,10,5,5],
      [0,0,0,20,20,0,0,0],
      [5,-5,-10,0,0,-10,-5,5],
      [5,10,10,-20,-20,10,10,5],
      [0,0,0,0,0,0,0,0]
    ],
    n: [
      [-50,-40,-30,-30,-30,-30,-40,-50],
      [-40,-20,0,0,0,0,-20,-40],
      [-30,0,10,15,15,10,0,-30],
      [-30,5,15,20,20,15,5,-30],
      [-30,0,15,20,20,15,0,-30],
      [-30,5,10,15,15,10,5,-30],
      [-40,-20,0,5,5,0,-20,-40],
      [-50,-40,-30,-30,-30,-30,-40,-50]
    ],
    b: [
      [-20,-10,-10,-10,-10,-10,-10,-20],
      [-10,0,0,0,0,0,0,-10],
      [-10,0,5,10,10,5,0,-10],
      [-10,5,5,10,10,5,5,-10],
      [-10,0,10,10,10,10,0,-10],
      [-10,10,10,10,10,10,10,-10],
      [-10,5,0,0,0,0,5,-10],
      [-20,-10,-10,-10,-10,-10,-10,-20]
    ],
    r: [
      [0,0,0,0,0,0,0,0],
      [5,10,10,10,10,10,10,5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [-5,0,0,0,0,0,0,-5],
      [0,0,0,5,5,0,0,0]
    ],
    q: [
      [-20,-10,-10,-5,-5,-10,-10,-20],
      [-10,0,0,0,0,0,0,-10],
      [-10,0,5,5,5,5,0,-10],
      [-5,0,5,5,5,5,0,-5],
      [0,0,5,5,5,5,0,-5],
      [-10,5,5,5,5,5,0,-10],
      [-10,0,5,0,0,0,0,-10],
      [-20,-10,-10,-5,-5,-10,-10,-20]
    ],
    k: [
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-30,-40,-40,-50,-50,-40,-40,-30],
      [-20,-30,-30,-40,-40,-30,-30,-20],
      [-10,-20,-20,-20,-20,-20,-20,-10],
      [20,20,0,0,0,0,20,20],
      [20,30,10,0,0,10,30,20]
    ]
  };

  function evaluateBoard(st) {
    // Pontuação positiva = bom para as brancas
    let score = 0;
    let whiteMoves = 0;
    let blackMoves = 0;

    for (let r=0;r<8;r++) {
      for (let c=0;c<8;c++) {
        const p = st.board[r][c];
        if (p === ".") continue;
        const color = colorOf(p);
        const type = p.toLowerCase();
        const val = PIECE_VALUES[type] || 0;
        const pst = PST[type];
        let pstVal = 0;
        if (pst) {
          pstVal = color === "w" ? pst[r][c] : pst[7-r][c];
        }
        const pieceScore = val + pstVal;
        if (color === "w") score += pieceScore;
        else score -= pieceScore;
      }
    }

    // mobilidade (leve)
    whiteMoves = allLegalMoves(st, "w").length;
    blackMoves = allLegalMoves(st, "b").length;
    score += (whiteMoves - blackMoves) * 2;

    // roque / segurança simples
    if (st.castling.wK || st.castling.wQ) score += 10;
    if (st.castling.bK || st.castling.bQ) score -= 10;

    // xeque-mate/stalemate
    const turn = st.turn;
    const inCheckNow = inCheck(st.board, turn);
    const hasMoves = anyLegalMove(st, turn);
    if (!hasMoves) {
      if (inCheckNow) {
        // quem está sem lances e em xeque perdeu
        score += (turn === "w" ? -99999 : 99999);
      } else {
        // afogamento: neutro (puxa para 0)
        score = score * 0.1;
      }
    }

    return score;
  }

  function minimax(st, depth, alpha, beta, maximizing) {
    const color = st.turn;
    const moves = allLegalMoves(st, color);

    // terminal ou profundidade
    if (depth === 0 || moves.length === 0) {
      // se sem movimentos, evaluateBoard já considera mate/afogamento
      if (moves.length === 0) return { score: evaluateBoard(st), move: null };
      return { score: evaluateBoard(st), move: null };
    }

    // ordenação simples (capturas primeiro) para ajudar alpha-beta
    moves.sort((a,b) => {
      const ca = a.capture ? (PIECE_VALUES[a.capture.toLowerCase()] || 0) : 0;
      const cb = b.capture ? (PIECE_VALUES[b.capture.toLowerCase()] || 0) : 0;
      return cb - ca;
    });

    let bestMove = null;

    if (maximizing) {
      let bestScore = -Infinity;
      for (const move of moves) {
        const promo = move.promotion ? "q" : null; // IA promove para rainha (suficiente)
        const res = makeMoveStateForSearch(st, move, promo);
        const child = { board: res.board, turn: res.turn, castling: res.castling, enPassant: res.enPassant };
        const { score } = minimax(child, depth - 1, alpha, beta, false);
        if (score > bestScore) { bestScore = score; bestMove = move; }
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break;
      }
      return { score: bestScore, move: bestMove };
    } else {
      let bestScore = Infinity;
      for (const move of moves) {
        const promo = move.promotion ? "q" : null;
        const res = makeMoveStateForSearch(st, move, promo);
        const child = { board: res.board, turn: res.turn, castling: res.castling, enPassant: res.enPassant };
        const { score } = minimax(child, depth - 1, alpha, beta, true);
        if (score < bestScore) { bestScore = score; bestMove = move; }
        beta = Math.min(beta, score);
        if (beta <= alpha) break;
      }
      return { score: bestScore, move: bestMove };
    }
  }

  function makeMoveStateForSearch(st, move, promotionPieceChoiceLower = null) {
    const movingPiece = st.board[move.from.r][move.from.c];
    const color = colorOf(movingPiece);
    let capturedPiece = move.capture || null;
    if (move.enPassant) capturedPiece = st.board[move.from.r][move.to.c];

    let promotionPiece = null;
    if (move.promotion) {
      const choice = (promotionPieceChoiceLower || "q").toLowerCase();
      promotionPiece = color === "w" ? choice.toUpperCase() : choice.toLowerCase();
    }

    const nextBoard = applyMoveOnBoard(st.board, move, promotionPiece);
    const nextCastling = { ...st.castling };
    const holder = { castling: nextCastling };
    updateCastlingRights(holder, move, movingPiece, capturedPiece);

    let nextEnPassant = null;
    if (move.doublePawn) nextEnPassant = { r: (move.from.r + move.to.r) / 2, c: move.from.c };

    return { board: nextBoard, turn: other(color), castling: nextCastling, enPassant: nextEnPassant };
  }

  function scoreMoveQuick(st, move) {
    // Heurística simples para ordenar/escolher lances (perspectiva de quem joga)
    let score = 0;
    if (move.capture) score += (PIECE_VALUES[move.capture.toLowerCase()] || 0) - ((PIECE_VALUES[move.piece.toLowerCase()] || 0) * 0.1);
    if (move.enPassant) score += 100;
    if (move.promotion) score += 800;
    if (move.castle) score += 60;
    // preferência leve por centralização
    const centerDist = Math.abs(3.5 - move.to.r) + Math.abs(3.5 - move.to.c);
    score += (7 - centerDist) * 2;

    // penaliza se a casa de destino for atacada por peão (evita bobagens óbvias)
    const tmp = makeMoveStateForSearch(st, move, move.promotion ? "q" : null);
    const mover = colorOf(move.piece);
    const enemy = other(mover);
    if (isSquareAttacked(tmp.board, move.to.r, move.to.c, enemy)) {
      score -= (PIECE_VALUES[move.piece.toLowerCase()] || 0) * 0.35;
    }
    return score;
  }

  function bestMoveForTurn(st, depth = 2) {
    const moves = allLegalMoves(st, st.turn);
    if (!moves.length) return null;
    const maximizing = st.turn === "w";
    let best = null;
    let bestScore = maximizing ? -Infinity : Infinity;
    const ordered = moves.slice().sort((a, b) => scoreMoveQuick(st, b) - scoreMoveQuick(st, a));
    for (const move of ordered) {
      const promo = move.promotion ? "q" : null;
      const res = makeMoveStateForSearch(st, move, promo);
      const child = { board: res.board, turn: res.turn, castling: res.castling, enPassant: res.enPassant };
      const { score } = minimax(child, Math.max(0, depth - 1), -Infinity, Infinity, !maximizing);
      if ((maximizing && score > bestScore) || (!maximizing && score < bestScore)) {
        bestScore = score;
        best = move;
      }
    }
    return best || ordered[0];
  }

  function moveToNotationSimple(move) {
    if (!move) return "";
    const from = coordToAlg(move.from.r, move.from.c);
    const to = coordToAlg(move.to.r, move.to.c);
    return `${from}-${to}`;
  }

  function describeHintMove(move) {
    if (!move) return "";
    const piece = pieceName(move.piece);
    const from = coordToAlg(move.from.r, move.from.c);
    const to = coordToAlg(move.to.r, move.to.c);
    const capture = move.capture ? ` capturando ${pieceName(move.capture)}` : "";
    const promo = move.promotion ? " com promoção" : "";
    const castle = move.castle ? (move.castle === "K" ? " (roque pequeno)" : " (roque grande)") : "";
    return `${piece} de ${from} para ${to}${capture}${promo}${castle}.`;
  }

  function canShowHint() {
    if (state.gameOver) return { ok: false, reason: "A partida já terminou." };
    if (!viewingLatest()) return { ok: false, reason: "Volte para o lance atual para ver uma dica." };
    if (state.aiThinking) return { ok: false, reason: "Aguarde o computador terminar de pensar." };
    if (state.mode === "ai" && state.turn !== state.playerColor) return { ok: false, reason: "É a vez do computador." };
    if (state.mode === "online") {
      if (!isOnlineConnected()) return { ok: false, reason: "Conecte-se à sala para receber dica na partida online." };
      if (state.turn !== myOnlineColor()) return { ok: false, reason: "Aguarde a vez do oponente." };
    }
    if (state.pendingPromotion) return { ok: false, reason: "Escolha a promoção antes." };
    return { ok: true };
  }

  function computeHintMove() {
    const st = { board: cloneBoard(state.board), turn: state.turn, castling: { ...state.castling }, enPassant: state.enPassant ? { ...state.enPassant } : null };
    const depth = state.mode === "ai" ? Math.max(2, (getDifficulty().depth || 2)) : 2;
    return bestMoveForTurn(st, depth);
  }

  function clearHint() {
    hintMove = null;
    hintMessage = "";
    if (btnHint) btnHint.classList.remove("active");
  }

  function showHint() {
    const check = canShowHint();
    if (!check.ok) {
      hintMessage = check.reason;
      hintTextEl.textContent = hintMessage;
      return;
    }
    if (hintMove) {
      clearHint();
      renderBoard(false);
      hintTextEl.textContent = "Dica ocultada. Clique em uma peça para ver os movimentos legais.";
      return;
    }
    const move = computeHintMove();
    if (!move) {
      hintMessage = "Nenhuma dica disponível nesta posição.";
      hintTextEl.textContent = hintMessage;
      return;
    }
    hintMove = { from: { ...move.from }, to: { ...move.to } };
    hintMessage = `Dica: ${describeHintMove(move)}`;
    if (btnHint) btnHint.classList.add("active");
    hintTextEl.textContent = hintMessage;
    renderBoard(false);
  }

  function pickAiMove(st) {
    const moves = allLegalMoves(st, st.turn);
    if (moves.length === 0) return null;

    const cfg = getDifficulty();
    const maximizing = st.turn === "w";

    // Níveis mais baixos: mistura de aleatoriedade e avaliação rasa
    if (Math.random() < cfg.randomness) {
      // escolhe entre lances "ok" com alguma chance de erro
      const scored = moves.map(m => ({ m, s: scoreMoveQuick(st, m) }));
      scored.sort((a,b) => b.s - a.s);
      const topN = Math.max(2, Math.min(scored.length, Math.ceil(scored.length * 0.5)));
      const pool = scored.slice(0, topN);
      return pool[Math.floor(Math.random() * pool.length)].m;
    }

    // Avalia lances com minimax
    let best = null;
    let bestScore = maximizing ? -Infinity : Infinity;
    const ordered = moves.slice().sort((a,b) => scoreMoveQuick(st,b) - scoreMoveQuick(st,a));

    for (const move of ordered) {
      const promo = move.promotion ? "q" : null;
      const res = makeMoveStateForSearch(st, move, promo);
      const child = { board: res.board, turn: res.turn, castling: res.castling, enPassant: res.enPassant };
      const { score } = minimax(child, Math.max(0, cfg.depth - 1), -Infinity, Infinity, !maximizing);
      if (maximizing) {
        if (score > bestScore) { bestScore = score; best = move; }
      } else {
        if (score < bestScore) { bestScore = score; best = move; }
      }
    }

    // Pequena chance de "bobagem" controlada para níveis não-expert
    if (best && Math.random() < cfg.blunderChance) {
      const sorted = moves
        .map(m => ({ m, s: scoreMoveQuick(st, m) }))
        .sort((a,b) => b.s - a.s);
      const worse = sorted.slice(Math.floor(sorted.length * 0.5));
      if (worse.length) return worse[Math.floor(Math.random() * worse.length)].m;
    }

    return best || ordered[0];
  }

  function maybeTriggerAi() {
    if (!isAiTurn()) {
      state.aiThinking = false;
      aiThinkingEl.classList.add("hidden");
      return;
    }
    // marca pensando e agenda o cálculo para permitir render
    state.aiThinking = true;
    aiThinkingEl.classList.remove("hidden");
    renderStatusOnly();

    clearTimeout(aiTimer);
    aiTimer = setTimeout(() => {
      if (!isAiTurn()) { state.aiThinking = false; aiThinkingEl.classList.add("hidden"); renderStatusOnly(); return; }
      const aiMove = pickAiMove(state);
      state.aiThinking = false;
      aiThinkingEl.classList.add("hidden");
      if (!aiMove) { evaluateGameEnd(); render(); return; }

      // promoção da IA: sempre rainha (melhor na maioria dos casos)
      if (aiMove.promotion) {
        finalizeMoveInternalAsAi(aiMove, "q");
      } else {
        finalizeMoveInternalAsAi(aiMove, null);
      }
    }, 320);
  }

  function finalizeMoveInternalAsAi(move, promotionPieceChoice = null) {
    // Igual ao finalizeMove, mas sem checagem de pendingPromotion do usuário
    const movingPiece = state.board[move.from.r][move.from.c];
    const color = colorOf(movingPiece);
    if (!color || color !== state.turn || state.gameOver) return false;
    if (!viewingLatest()) { goToPosition(state.positions.length - 1); }

    const res = makeMoveState(state, move, promotionPieceChoice);
    const notation = buildNotation(move, res.movingPiece, res.capturedPiece, res.promotionPiece, res.nextBoard, res.color, res.nextCastling, res.nextEnPassant);

    if (settings.useTimer && state.clockRunning && !state.gameOver) {
      const incrementMs = Math.max(0, parseInt(settings.increment, 10) || 0) * 1000;
      if (incrementMs > 0) state.clocks[color] += incrementMs;
    }

    state.board = res.nextBoard;
    state.castling = res.nextCastling;
    state.enPassant = res.nextEnPassant;
    state.lastMove = { from: { ...move.from }, to: { ...move.to } };
    state.selected = null;
    state.legalMoves = [];

    if (res.capturedPiece) {
      if (res.color === "w") state.capturedByWhite.push(res.capturedPiece);
      else state.capturedByBlack.push(res.capturedPiece);
      const sorter = (a,b) => (PIECE_VALUES[b.toLowerCase()] - PIECE_VALUES[a.toLowerCase()]);
      state.capturedByWhite.sort(sorter);
      state.capturedByBlack.sort(sorter);
    }

    state.history.push({
      moveNumber: res.color === "w" ? Math.floor(state.history.length / 2) + 1 : Math.ceil(state.history.length / 2),
      color: res.color,
      notation,
    });

    // preparar animação
    lastMoveAnim = { from: { ...move.from }, to: { ...move.to }, piece: movingPiece, promotion: !!move.promotion };
    if (move.castle) {
      if (color === "w") {
        if (move.castle === "K") { lastMoveAnim.rookFrom = {r:7,c:7}; lastMoveAnim.rookTo = {r:7,c:5}; }
        else { lastMoveAnim.rookFrom = {r:7,c:0}; lastMoveAnim.rookTo = {r:7,c:3}; }
      } else {
        if (move.castle === "K") { lastMoveAnim.rookFrom = {r:0,c:7}; lastMoveAnim.rookTo = {r:0,c:5}; }
        else { lastMoveAnim.rookFrom = {r:0,c:0}; lastMoveAnim.rookTo = {r:0,c:3}; }
      }
    }

    state.turn = other(res.color);
    evaluateGameEnd();
    pushPositionSnapshot();

    if (settings.useTimer && !state.gameOver) {
      startClockIfNeeded();
      state.lastTickAt = performance.now();
    } else {
      stopClock();
    }

    const enemy = state.turn;
    const nextIsCheck = inCheck(state.board, enemy);
    const snd = soundForMove(move, res, nextIsCheck, !!state.gameOver);
    playSound(snd);

    render(true);
    // não chama maybeTriggerAi() de novo aqui (evita loop); turno volta ao humano
    return true;
  }


  // ------------------------------------------------------------
  // Interação (cliques)
  // ------------------------------------------------------------
  function clearSelection(renderNow = true) {
    state.selected = null;
    state.legalMoves = [];
    if (renderNow) render();
  }

  function selectSquare(r, c, opts = {}) {
    const { silent = false } = opts;
    const clickedPiece = state.board[r][c];
    const clickedColor = colorOf(clickedPiece);
    if (clickedPiece === "." || clickedColor !== state.turn) return false;
    state.selected = { r, c };
    state.legalMoves = generateLegalMoves(state, r, c);
    if (!silent) playSound("select");
    render();
    return true;
  }

  function tryMoveToSquare(r, c) {
    if (!state.selected) return false;
    const move = state.legalMoves.find(m => m.to.r === r && m.to.c === c);
    if (!move) return false;
    if (move.promotion) {
      state.pendingPromotion = move;
      showPromotionModal(move.piece);
      return true;
    }
    finalizeMove(move);
    return true;
  }

  function canInteractNow() {
    if (state.gameOver || state.pendingPromotion || state.aiThinking) return false;
    if (!viewingLatest()) { goToPosition(state.positions.length - 1); return false; }
    if (isAiTurn()) return false;
    if (isOnlineMode()) {
      if (!isOnlineConnected()) { setOnlineStatus("Conecte-se a uma sala para jogar online.", "warn"); return false; }
      if (state.turn !== myOnlineColor()) return false;
    }
    ensureAudio();
    return true;
  }

  function handleSquareClick(r, c) {
    if (!canInteractNow()) return;

    const clickedPiece = state.board[r][c];
    const clickedColor = colorOf(clickedPiece);

    if (state.selected) {
      if (tryMoveToSquare(r, c)) return;
    }

    if (clickedPiece !== "." && clickedColor === state.turn) {
      if (state.selected && state.selected.r === r && state.selected.c === c) {
        clearSelection();
        return;
      }
      selectSquare(r, c);
      return;
    }

    clearSelection();
  }

  function showPromotionModal(pawnPiece) {
    const color = colorOf(pawnPiece);
    promotionOptions.innerHTML = "";
    const options = [
      { key: "q", label: "Rainha" },
      { key: "r", label: "Torre" },
      { key: "b", label: "Bispo" },
      { key: "n", label: "Cavalo" },
    ];
    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "promo-btn";
      const pieceChar = color === "w" ? opt.key.toUpperCase() : opt.key.toLowerCase();
      btn.innerHTML = `
        <span class="promo-piece">${pieceSvg(pieceChar)}</span>
        <span class="promo-name">${opt.label}</span>
      `;
      btn.addEventListener("click", () => {
        promotionModal.classList.add("hidden");
        promotionModal.setAttribute("aria-hidden", "true");
        const move = state.pendingPromotion;
        state.pendingPromotion = null;
        if (move) finalizeMove(move, opt.key);
      });
      promotionOptions.appendChild(btn);
    });
    promotionModal.classList.remove("hidden");
    promotionModal.setAttribute("aria-hidden", "false");
  }

  // ------------------------------------------------------------
  // Personalização / UI
  // ------------------------------------------------------------
  function applySettings() {
    document.body.dataset.theme = settings.theme;
    document.body.dataset.boardSize = settings.boardSize;
    document.body.dataset.bg = settings.bg;
    document.body.classList.toggle("hide-coords", !settings.coords);
  }

  function syncSettingsUI() {
    themeSelect.value = settings.theme;
    boardSizeSelect.value = settings.boardSize;
    pieceStyleSelect.value = settings.pieceStyle;
    bgSelect.value = settings.bg;
    toggleAnimations.checked = !!settings.animations;
    toggleSounds.checked = !!settings.sounds;
    toggleCoords.checked = !!settings.coords;
    toggleMoves.checked = !!settings.legalMoves;
    toggleLastMove.checked = !!settings.lastMove;
    toggleTimer.checked = !!settings.useTimer;
    timeMinutesInput.value = String(settings.timeMinutes ?? 10);
    timeSecondsInput.value = String(settings.timeSeconds ?? 0);
    timeIncrementInput.value = String(settings.increment ?? 0);
    syncTimeInputsState();
  }

  function syncTimePresetUI() {
    const presetBtns = Array.from(document.querySelectorAll(".time-preset[data-minutes]"));
    const mins = parseInt(timeMinutesInput.value, 10) || 0;
    const secs = parseInt(timeSecondsInput.value, 10) || 0;
    const inc = parseInt(timeIncrementInput.value, 10) || 0;
    presetBtns.forEach(btn => {
      const m = parseInt(btn.dataset.minutes, 10) || 0;
      const s = parseInt(btn.dataset.seconds, 10) || 0;
      const i = parseInt(btn.dataset.increment, 10) || 0;
      btn.classList.toggle("active", mins === m && secs === s && inc === i);
    });
  }

  function syncTimeInputsState() {
    const enabled = !!toggleTimer.checked;
    timeMinutesInput.disabled = !enabled;
    timeSecondsInput.disabled = !enabled;
    timeIncrementInput.disabled = !enabled;
    if (timeInputsWrap) timeInputsWrap.style.opacity = enabled ? "1" : "0.65";
    syncTimePresetUI();
  }

  function openSettings() {
    syncSettingsUI();
    settingsModal.classList.remove("hidden");
    settingsModal.setAttribute("aria-hidden", "false");
  }
  function closeSettings() {
    settingsModal.classList.add("hidden");
    settingsModal.setAttribute("aria-hidden", "true");
  }

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  let lastMoveAnim = null; // {from,to,piece,rookFrom?,rookTo?,rookPiece?}

  function renderBoard(animateMove) {
    boardEl.innerHTML = "";
    const disp = displayState();
    const files = state.flipped ? [...FILES].reverse() : FILES;
    const ranks = state.flipped ? [1,2,3,4,5,6,7,8] : [8,7,6,5,4,3,2,1];
    const pieceElsBySquare = new Map(); // "r,c" -> element

    for (let rowIdx = 0; rowIdx < 8; rowIdx++) {
      for (let colIdx = 0; colIdx < 8; colIdx++) {
        const r = state.flipped ? 7 - rowIdx : rowIdx;
        const c = state.flipped ? 7 - colIdx : colIdx;
        const piece = disp.board[r][c];
        const sq = document.createElement("div");
        const isLight = (r + c) % 2 === 0;
        sq.className = "square " + (isLight ? "light" : "dark");
        sq.dataset.r = String(r);
        sq.dataset.c = String(c);
        sq.setAttribute("role", "gridcell");
        sq.setAttribute("aria-label", `${coordToAlg(r,c)} ${piece !== "." ? pieceName(piece) : "vazio"}`);

        if (settings.lastMove && disp.lastMove) {
          const { from, to } = disp.lastMove;
          if ((from.r===r && from.c===c) || (to.r===r && to.c===c)) sq.classList.add("last-move");
        }
        if (viewingLatest() && state.selected && state.selected.r === r && state.selected.c === c) sq.classList.add("selected");
        if (viewingLatest() && hintMove) {
          if (hintMove.from.r === r && hintMove.from.c === c) sq.classList.add("hint-from");
          if (hintMove.to.r === r && hintMove.to.c === c) sq.classList.add("hint-to");
        }

        if (piece.toLowerCase() === "k") {
          const kColor = colorOf(piece);
          if (kColor && inCheck(disp.board, kColor)) sq.classList.add("in-check");
        }

        // coords inside squares (canto)
        const showRank = colIdx === 0;
        const showFile = rowIdx === 7;
        if (showRank) {
          const el = document.createElement("span");
          el.className = "coord-label rank";
          el.textContent = String(8 - r);
          sq.appendChild(el);
        }
        if (showFile) {
          const el = document.createElement("span");
          el.className = "coord-label file";
          el.textContent = FILES[c];
          sq.appendChild(el);
        }

        // legal move indicator
        if (settings.legalMoves && viewingLatest()) {
          const legalMove = state.legalMoves.find(m => m.to.r === r && m.to.c === c);
          if (legalMove) {
            const ind = document.createElement("span");
            ind.className = (legalMove.capture || legalMove.enPassant) ? "capture-ring" : "move-dot";
            sq.appendChild(ind);
          }
        }

        // piece
        if (piece !== ".") {
          const wrap = document.createElement("span");
          wrap.className = "piece-wrap";
          const inner = document.createElement("span");
          inner.className = "piece";
          inner.innerHTML = pieceSvg(piece);
          wrap.appendChild(inner);
          sq.appendChild(wrap);
          pieceElsBySquare.set(`${r},${c}`, inner);
        }

        sq.addEventListener("click", () => handleSquareClick(r, c));
        boardEl.appendChild(sq);
      }
    }

    document.getElementById("coords-top").innerHTML = files.map(f => `<span>${f}</span>`).join("");
    document.getElementById("coords-bottom").innerHTML = files.map(f => `<span>${f}</span>`).join("");
    document.getElementById("coords-left").innerHTML = ranks.map(n => `<span>${n}</span>`).join("");
    document.getElementById("coords-right").innerHTML = ranks.map(n => `<span>${n}</span>`).join("");

    // Animação do lance (peça deslizando da origem ao destino)
    if (animateMove && lastMoveAnim) {
      const anim = lastMoveAnim;
      if (settings.animations) {
        const animatePiece = (from, to) => {
          const key = `${to.r},${to.c}`;
          const el = pieceElsBySquare.get(key);
          const fromEl = boardEl.querySelector(`.square[data-r="${from.r}"][data-c="${from.c}"]`);
          const toEl = boardEl.querySelector(`.square[data-r="${to.r}"][data-c="${to.c}"]`);
          if (!el || !fromEl || !toEl) return;
          const fromRect = fromEl.getBoundingClientRect();
          const toRect = toEl.getBoundingClientRect();
          const dx = fromRect.left - toRect.left;
          const dy = fromRect.top - toRect.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

          // posição inicial (na origem)
          el.style.transition = "none";
          el.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
          el.style.zIndex = "30";

          // animar no próximo frame para garantir que o browser aplique a posição inicial
          requestAnimationFrame(() => {
            el.style.transition = "transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1)";
            el.style.transform = "translate(0px, 0px) scale(1)";
            const cleanup = () => {
              el.style.transition = "";
              el.style.transform = "";
              el.style.zIndex = "";
              el.removeEventListener("transitionend", cleanup);
            };
            el.addEventListener("transitionend", cleanup);
            setTimeout(cleanup, 360);
          });
        };

        animatePiece(anim.from, anim.to);
        if (anim.rookFrom && anim.rookTo) {
          animatePiece(anim.rookFrom, anim.rookTo);
        }
        // animação de entrada (promoção)
        if (anim.promotion) {
          const key = `${anim.to.r},${anim.to.c}`;
          const el = pieceElsBySquare.get(key);
          if (el) el.classList.add("pop-in");
        }
      }
      lastMoveAnim = null;
    }
  }

  function renderStatusOnly() {
    const disp = displayState();
    const turnName = disp.turn === "w" ? "brancas" : "pretas";
    turnTextEl.textContent = `Vez das ${turnName}`;
    turnDotEl.className = "dot " + (disp.turn === "b" ? "black" : "");

    if (state.aiThinking && viewingLatest()) aiThinkingEl.classList.remove("hidden");
    else aiThinkingEl.classList.add("hidden");

    const viewingPast = !viewingLatest();

    if (disp.gameOver) {
      if (disp.gameOver.type === "checkmate") {
        const winner = disp.gameOver.winner === "w" ? "Brancas" : "Pretas";
        gameStatusEl.textContent = `Xeque-mate! ${winner} venceram.`;
      } else if (disp.gameOver.type === "timeout") {
        const winner = disp.gameOver.winner === "w" ? "Brancas" : "Pretas";
        gameStatusEl.textContent = `Tempo esgotado! ${winner} venceram.`;
      } else {
        gameStatusEl.textContent = "Empate por afogamento.";
      }
      gameStatusEl.className = "game-status over";
      return;
    }

    if (inCheck(disp.board, disp.turn)) {
      gameStatusEl.textContent = viewingPast ? "Xeque (lance analisado)" : "Xeque!";
      gameStatusEl.className = "game-status check";
    } else {
      gameStatusEl.textContent = viewingPast ? "Visualizando histórico" : "Jogo em andamento";
      gameStatusEl.className = "game-status";
    }
  }

  function renderHistory() {
    if (state.history.length === 0) {
      historyEl.innerHTML = '<p class="empty">Nenhum lance ainda.</p>';
      moveCountEl.textContent = "0 lances";
      return;
    }

    // viewIndex 0 = posição inicial; viewIndex 1 = após lance history[0], etc.
    const activePly = state.viewIndex - 1;

    const rows = [];
    for (let i = 0; i < state.history.length; i += 2) {
      const white = state.history[i];
      const black = state.history[i + 1];
      const wActive = activePly === i ? " active" : "";
      const bActive = activePly === i + 1 ? " active" : "";
      rows.push(`
        <div class="history-row">
          <span class="history-move-no">${white.moveNumber}.</span>
          <span class="history-ply clickable${wActive}" data-ply="${i}">${white ? white.notation : ""}</span>
          <span class="history-ply ${black ? "clickable" : ""}${bActive}" ${black ? `data-ply="${i + 1}"` : ""}>${black ? black.notation : ""}</span>
        </div>
      `);
    }
    historyEl.innerHTML = rows.join("");
    // scroll para o lance ativo
    const activeEl = historyEl.querySelector(".history-ply.active");
    if (activeEl) {
      const top = activeEl.offsetTop - historyEl.clientHeight / 2;
      historyEl.scrollTop = Math.max(0, top);
    } else {
      historyEl.scrollTop = historyEl.scrollHeight;
    }

    const count = state.history.length;
    moveCountEl.textContent = `${count} ${count === 1 ? "lance" : "lances"}`;
  }

  function renderCaptured() {
    const disp = displayState();
    function renderList(el, pieces) {
      if (!pieces || pieces.length === 0) {
        el.innerHTML = '<span class="captured-empty">—</span>';
        return;
      }
      el.innerHTML = pieces.map(p => `<span class="cap-piece">${pieceSvg(p)}</span>`).join("");
    }
    // "captured by white" = peças pretas capturadas
    renderList(capturedByWhiteEl, disp.capturedByWhite);
    renderList(capturedByBlackEl, disp.capturedByBlack);

    const whitePoints = (disp.capturedByWhite || []).reduce((s,p)=>s+(PIECE_VALUES[p.toLowerCase()]||0)/100,0);
    const blackPoints = (disp.capturedByBlack || []).reduce((s,p)=>s+(PIECE_VALUES[p.toLowerCase()]||0)/100,0);
    const diff = Math.round((whitePoints - blackPoints) * 10) / 10;
    scoreWhiteEl.textContent = diff > 0 ? `+${Number.isInteger(diff)?diff:diff.toFixed(1)}` : "";
    scoreBlackEl.textContent = diff < 0 ? `+${Number.isInteger(-diff)?(-diff):(-diff).toFixed(1)}` : "";
  }

  function renderProfilesUI() {
    const p = getCurrentProfile();
    if (!p) return;
    const sub = `${p.elo} Elo • ${describeElo(p.elo)}`;
    if (profileAvatarEl) profileAvatarEl.textContent = avatarLetter(p.name);
    if (profileNameEl) profileNameEl.textContent = p.name;
    if (profileSubEl) profileSubEl.textContent = sub;
    if (statWinsEl) statWinsEl.textContent = String(p.stats.wins);
    if (statDrawsEl) statDrawsEl.textContent = String(p.stats.draws);
    if (statLossesEl) statLossesEl.textContent = String(p.stats.losses);
    if (playerEloBadgeEl) playerEloBadgeEl.textContent = String(p.elo);

    if (profileModalAvatarEl) profileModalAvatarEl.textContent = avatarLetter(p.name);
    if (profileModalNameEl) profileModalNameEl.textContent = p.name;
    if (profileModalSubEl) profileModalSubEl.textContent = sub;

    if (sidebarAvatarEl) sidebarAvatarEl.textContent = avatarLetter(p.name);
    if (sidebarNameEl) sidebarNameEl.textContent = p.name;
    if (sidebarEloEl) sidebarEloEl.textContent = `${p.elo} Elo`;

    if (profileListEl) {
      profileListEl.innerHTML = profileStore.profiles.map(item => {
        const active = item.id === profileStore.currentProfileId ? " active" : "";
        return `
          <div class="profile-item${active}" data-profile-id="${item.id}">
            <div class="profile-avatar">${avatarLetter(item.name)}</div>
            <div class="profile-item-meta">
              <div class="profile-item-name">${item.name}</div>
              <div class="profile-item-sub">${item.elo} Elo • ${item.stats.games} partidas</div>
            </div>
            <span class="profile-item-badge">${item.id === profileStore.currentProfileId ? "Atual" : "Entrar"}</span>
          </div>`;
      }).join("");
    }
  }

  function openProfileModal() {
    renderProfilesUI();
    profileModal.classList.remove("hidden");
    profileModal.setAttribute("aria-hidden", "false");
  }
  function closeProfileModal() {
    profileModal.classList.add("hidden");
    profileModal.setAttribute("aria-hidden", "true");
  }

  function renderLabelsAndHint() {
    syncPlayerEloFromProfile();
    renderProfilesUI();
    const labels = playerLabels();
    whiteLabelEl.textContent = labels.w;
    blackLabelEl.textContent = labels.b;
    if (eloNoteEl) {
      if (state.mode === "ai") {
        if (isPracticeMode()) {
          eloNoteEl.textContent = `Modo treino ativo: partidas contra o computador não alteram seu Elo. Nível atual: ${describeElo(playerElo)}.`;
        } else if (state.gameOver && state.eloApplied) {
          const d = state.lastEloDelta;
          const sign = d > 0 ? "+" : "";
          const resText = state.gameOver.type === "stalemate"
            ? "Empate"
            : (state.gameOver.winner === state.playerColor ? "Vitória" : "Derrota");
          eloNoteEl.textContent = `${resText} contra ${getDifficulty().elo} Elo (${sign}${d}). Nível: ${describeElo(playerElo)}.`;
        } else {
          eloNoteEl.textContent = `Seu nível estimado: ${describeElo(playerElo)}. Jogue contra o computador para atualizar.`;
        }
      } else if (state.mode === "online") {
        eloNoteEl.textContent = `Perfil: ${describeElo(playerElo)}. No modo online o Elo local não é alterado automaticamente.`;
      } else {
        eloNoteEl.textContent = `Modo 2 jogadores (o Elo não é alterado). Nível atual: ${describeElo(playerElo)}.`;
      }
    }

    const viewingPast = !viewingLatest();
    viewingIndicatorEl.classList.toggle("hidden", !viewingPast);

    if (viewingPast) {
      if (hintMove) clearHint();
      hintTextEl.textContent = "Você está vendo um lance anterior. Use a navegação para voltar ao lance atual.";
      return;
    }

    if (state.gameOver) {
      if (state.gameOver.type === "timeout") {
        const winner = state.gameOver.winner === "w" ? "Brancas" : "Pretas";
        hintTextEl.textContent = `Tempo esgotado. ${winner} venceram. Clique em "Nova partida" para jogar novamente.`;
      } else if (state.gameOver.type === "checkmate") {
        hintTextEl.textContent = 'Xeque-mate. Clique em "Nova partida" para jogar novamente.';
      } else {
        hintTextEl.textContent = 'Empate/afogamento. Clique em "Nova partida" para jogar novamente.';
      }
      return;
    }

    if (isAiTurn()) {
      hintTextEl.textContent = "Vez do computador. Aguarde a jogada.";
      return;
    }

    if (state.mode === "online" && !isOnlineConnected()) {
      hintTextEl.textContent = "Modo online: crie uma sala ou entre com um código para conectar.";
      return;
    }

    if (state.mode === "online" && isOnlineConnected() && state.turn !== myOnlineColor()) {
      hintTextEl.textContent = "Aguardando o lance do oponente...";
      return;
    }

    if (hintMove && hintMessage) {
      hintTextEl.textContent = hintMessage;
      return;
    }

    const disp = displayState();
    const turnName = disp.turn === "w" ? "brancas" : "pretas";
    const check = inCheck(disp.board, disp.turn);
    if (check) {
      hintTextEl.textContent = `Xeque! As ${turnName} estão em xeque. Use "Dica" para ver uma sugestão.`;
    } else {
      hintTextEl.textContent = 'Clique em uma peça para ver os movimentos legais (ou use "Dica").';
    }
  }

  function boardToFen(board, turn, castling, enPassant) {
    const rows = [];
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      let row = "";
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p === ".") { empty++; continue; }
        if (empty) { row += String(empty); empty = 0; }
        row += p;
      }
      if (empty) row += String(empty);
      rows.push(row);
    }
    let cast = "";
    if (castling.wK) cast += "K";
    if (castling.wQ) cast += "Q";
    if (castling.bK) cast += "k";
    if (castling.bQ) cast += "q";
    if (!cast) cast = "-";
    const ep = enPassant ? coordToAlg(enPassant.r, enPassant.c) : "-";
    // halfmove/ fullmove simplificados (suficiente para copiar/usar)
    const fullmove = Math.floor(state.history.length / 2) + 1;
    return `${rows.join("/")} ${turn} ${cast} ${ep} 0 ${fullmove}`;
  }

  function buildPgn() {
    const date = new Date();
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const labels = playerLabels();
    let result = "*";
    if (state.gameOver) {
      if (state.gameOver.type === "stalemate") result = "1/2-1/2";
      else if (state.gameOver.winner === "w") result = "1-0";
      else if (state.gameOver.winner === "b") result = "0-1";
    }
    const headers = [
      `[Event "Xadreex"]`,
      `[Site "Xadreex Web"]`,
      `[Date "${y}.${m}.${d}"]`,
      `[White "${labels.w}"]`,
      `[Black "${labels.b}"]`,
      `[Result "${result}"]`
    ];
    const moves = [];
    for (let i = 0; i < state.history.length; i += 2) {
      const n = Math.floor(i / 2) + 1;
      const w = state.history[i] ? state.history[i].notation : "";
      const b = state.history[i + 1] ? state.history[i + 1].notation : "";
      if (w && b) moves.push(`${n}. ${w} ${b}`);
      else if (w) moves.push(`${n}. ${w}`);
    }
    return headers.join("\n") + "\n\n" + (moves.join(" ") + (moves.length ? " " : "") + result).trim();
  }

  async function copyToClipboard(text, okMsg) {
    try {
      await copyText(text);
      if (appVersionLabel) appVersionLabel.textContent = okMsg;
      setTimeout(() => { if (appVersionLabel && appVersionLabel.textContent === okMsg) appVersionLabel.textContent = "pronto"; }, 1800);
    } catch {
      alert("Não foi possível copiar automaticamente neste navegador.");
    }
  }

  function renderNav() {
    const total = Math.max(0, state.positions.length - 1);
    const cur = Math.max(0, Math.min(state.viewIndex, total));
    navPositionEl.textContent = `${cur} / ${total}`;
    btnNavStart.disabled = cur <= 0;
    btnNavPrev.disabled = cur <= 0;
    btnNavNext.disabled = cur >= total;
    btnNavEnd.disabled = cur >= total;
    if (btnUndo) btnUndo.disabled = !canUndo();
    if (btnRedo) btnRedo.disabled = !canRedo();
    if (btnHint) btnHint.disabled = !viewingLatest() || !!state.gameOver;
  }

  function hideResultOverlay() {
    if (!gameResultOverlayEl) return;
    gameResultOverlayEl.classList.add("hidden");
    gameResultOverlayEl.classList.remove("win", "loss", "draw");
    if (resultConfettiEl) resultConfettiEl.innerHTML = "";
  }

  function showConfetti() {
    if (!resultConfettiEl) return;
    resultConfettiEl.innerHTML = "";
    const colors = ["#81b64c", "#f0d48a", "#ffffff", "#95c55f", "#e7c27a"];
    const pieces = 36;
    for (let i = 0; i < pieces; i++) {
      const p = document.createElement("span");
      p.className = "confetti-piece";
      const sizeW = 7 + Math.random() * 8;
      const sizeH = 9 + Math.random() * 10;
      p.style.left = (Math.random() * 100) + "%";
      p.style.width = sizeW + "px";
      p.style.height = sizeH + "px";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (2.2 + Math.random() * 1.6) + "s";
      p.style.animationDelay = (Math.random() * 0.4) + "s";
      p.style.opacity = String(0.75 + Math.random() * 0.25);
      resultConfettiEl.appendChild(p);
    }
  }

  function renderResultOverlay() {
    if (!gameResultOverlayEl) return;
    // só mostra no lance atual (não ao navegar histórico)
    if (!viewingLatest() || !state.gameOver) {
      hideResultOverlay();
      return;
    }

    // evitar reanimar a cada render (ex: tick do relógio já parou, mas por segurança)
    const key = `${state.gameOver.type}|${state.gameOver.winner || ""}|${state.mode}|${state.playerColor}|${state.history.length}|${state.lastEloDelta || 0}`;
    const already = gameResultOverlayEl.dataset.resultKey === key && !gameResultOverlayEl.classList.contains("hidden");
    if (already) return;

    const over = state.gameOver;
    let tone = "draw";
    let icon = "🤝";
    let title = "Empate";
    let subtitle = "A partida terminou empatada.";

    if (over.type === "checkmate") {
      if (state.mode === "ai") {
        const won = over.winner === state.playerColor;
        tone = won ? "win" : "loss";
        icon = won ? "🏆" : "💡";
        title = won ? "Vitória!" : "Derrota";
        subtitle = won ? "Você venceu por xeque-mate." : "O computador venceu por xeque-mate.";
      } else {
        const winnerName = over.winner === "w" ? "Brancas" : "Pretas";
        tone = "win";
        icon = "🏆";
        title = "Xeque-mate!";
        subtitle = `${winnerName} venceram a partida.`;
      }
    } else if (over.type === "timeout") {
      if (state.mode === "ai") {
        const won = over.winner === state.playerColor;
        tone = won ? "win" : "loss";
        icon = won ? "⏱️" : "⌛";
        title = won ? "Vitória!" : "Tempo esgotado";
        subtitle = won ? "O tempo do computador acabou." : "Seu tempo acabou.";
      } else {
        const winnerName = over.winner === "w" ? "Brancas" : "Pretas";
        tone = "win";
        icon = "⏱️";
        title = "Tempo esgotado";
        subtitle = `${winnerName} venceram no tempo.`;
      }
    } else if (over.type === "stalemate") {
      tone = "draw";
      icon = "🤝";
      title = "Empate";
      subtitle = "Afogamento (stalemate).";
    }

    // acrescenta delta de Elo quando aplicável
    if (state.mode === "ai" && state.eloApplied) {
      const d = state.lastEloDelta || 0;
      const sign = d > 0 ? "+" : "";
      subtitle += ` (${sign}${d} Elo)`;
    }

    gameResultOverlayEl.classList.remove("hidden", "win", "loss", "draw");
    gameResultOverlayEl.classList.add(tone);
    gameResultOverlayEl.dataset.resultKey = key;
    resultIconEl.textContent = icon;
    resultTitleEl.textContent = title;
    resultSubtitleEl.textContent = subtitle;

    if (tone === "win") showConfetti();
    else if (resultConfettiEl) resultConfettiEl.innerHTML = "";
  }

  function render(animateMove = false) {
    applySettings();
    renderBoard(animateMove);
    renderStatusOnly();
    renderHistory();
    renderCaptured();
    renderLabelsAndHint();
    renderClocks();
    renderNav();
    renderResultOverlay();
    if (togglePracticeMode) {
      togglePracticeMode.disabled = state.mode === "online";
      togglePracticeMode.checked = !!practiceMode && state.mode !== "online";
    }
  }


  // ------------------------------------------------------------
  // Controles / init
  // ------------------------------------------------------------
  function ensureOnlineTimerDefaults() {
    if (!settings.useTimer) {
      settings.useTimer = true;
      if (!settings.timeMinutes && !settings.timeSeconds) {
        settings.timeMinutes = 10;
        settings.timeSeconds = 0;
      }
      saveSettings();
      syncSettingsUI();
    }
  }

  function newGame(options = {}) {
    const { broadcastOnline = true } = options;
    clearTimeout(aiTimer);
    stopClock();
    hideResultOverlay();
    clearHint();
    const prevFlipped = state.flipped;
    configForUI();
    state = makeState();
    state.mode = modeSelect.value;
    state.difficulty = difficultySelect.value;
    state.playerColor = playerColorSelect.value;
    state.flipped = prevFlipped;
    lastMoveAnim = null;
    if (togglePracticeMode) togglePracticeMode.checked = !!practiceMode;

    if (state.mode === "online") {
      ensureOnlineTimerDefaults();
    }

    // configurar relógio
    const initialMs = getInitialTimeMs();
    state.clocks = { w: initialMs, b: initialMs };

    if (state.mode === "ai" && state.playerColor === "b") {
      state.flipped = true;
    } else if (state.mode === "ai" && state.playerColor === "w") {
      state.flipped = false;
    } else if (state.mode === "online") {
      state.flipped = (myOnlineColor() === "b");
    }

    // snapshot inicial
    state.positions = [snapshotFromState(state)];
    state.viewIndex = 0;

    promotionModal.classList.add("hidden");
    render();

    if (state.mode === "online") {
      // Relógio só começa quando as brancas fizerem o primeiro lance.
      if (broadcastOnline && isOnlineConnected()) {
        sendOnline("state", { state: serializeStateForOnline() });
        setOnlineStatus(`Sala ${online.roomCode} conectada. Partida reiniciada.`, "ok");
      } else if (!isOnlineConnected()) {
        setOnlineStatus("Modo online: crie uma sala ou entre com um código para jogar com outra pessoa.", "");
      }
      return;
    }

    maybeTriggerAi();
  }

  btnRestart.addEventListener("click", () => newGame());

  btnFlip.addEventListener("click", () => {
    state.flipped = !state.flipped;
    render();
  });

  function forfeitCurrentGameForModeSwitch(nextMode) {
    if (!state || state.gameOver) return;
    if (!nextMode || nextMode === state.mode) return;
    if ((state.history || []).length === 0) return; // sem lances, não conta derrota

    let winner = null;
    if (state.mode === "ai") {
      winner = state.playerColor === "w" ? "b" : "w"; // jogador perde
    } else if (state.mode === "online") {
      const my = myOnlineColor();
      winner = my === "w" ? "b" : "w";
      if (isOnlineConnected()) {
        state.gameOver = { type: "resign", winner, reason: "mode-change" };
        applyEloForGame(state.gameOver);
        try { sendOnline("state", { state: serializeStateForOnline() }); } catch {}
        try { sendOnline("leave", {}); } catch {}
        try { destroyPeer(); resetOnlineState(); } catch {}
        return;
      }
    } else {
      // 2 jogadores local: quem estava no turno perde ao abandonar trocando de modo
      winner = other(state.turn);
    }
    state.gameOver = { type: "resign", winner, reason: "mode-change" };
    applyEloForGame(state.gameOver);
  }

  modeSelect.addEventListener("change", () => {
    const nextMode = modeSelect.value;
    forfeitCurrentGameForModeSwitch(nextMode);
    updateModeUI();
    newGame();
  });

  difficultySelect.addEventListener("change", () => {
    state.difficulty = difficultySelect.value;
    renderLabelsAndHint();
    if (isAiTurn()) maybeTriggerAi();
  });

  playerColorSelect.addEventListener("change", () => {
    newGame();
  });

  // Settings events
  btnCustomize.addEventListener("click", openSettings);
  btnCloseSettings.addEventListener("click", closeSettings);
  btnDoneSettings.addEventListener("click", closeSettings);
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) closeSettings();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !settingsModal.classList.contains("hidden")) closeSettings();
  });

  // Tempo presets / toggle
  if (toggleTimer) toggleTimer.addEventListener("change", syncTimeInputsState);
  document.querySelectorAll(".time-preset[data-minutes]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (toggleTimer) toggleTimer.checked = true;
      timeMinutesInput.value = String(parseInt(btn.dataset.minutes, 10) || 0);
      timeSecondsInput.value = String(parseInt(btn.dataset.seconds, 10) || 0);
      timeIncrementInput.value = String(parseInt(btn.dataset.increment, 10) || 0);
      syncTimeInputsState();
    });
  });
  [timeMinutesInput, timeSecondsInput, timeIncrementInput].forEach(inp => {
    if (inp) inp.addEventListener("input", syncTimePresetUI);
  });

  // Profile events
  if (btnSwitchProfile) btnSwitchProfile.addEventListener("click", openProfileModal);
  if (btnCloseProfile) btnCloseProfile.addEventListener("click", closeProfileModal);
  if (btnDoneProfile) btnDoneProfile.addEventListener("click", closeProfileModal);
  if (profileModal) profileModal.addEventListener("click", (e) => { if (e.target === profileModal) closeProfileModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && profileModal && !profileModal.classList.contains("hidden")) closeProfileModal();
  });
  const newProfilePassInput = document.getElementById("new-profile-pass");
  const loginNameInput = document.getElementById("login-name");
  const loginPassInput = document.getElementById("login-pass");
  const btnLoginProfile = document.getElementById("btn-login-profile");

  if (btnCreateProfile) btnCreateProfile.addEventListener("click", () => {
    const name = newProfileNameInput ? newProfileNameInput.value : "";
    const pass = newProfilePassInput ? newProfilePassInput.value : "";
    const p = createProfile(name, pass);
    if (p) {
      if (newProfileNameInput) newProfileNameInput.value = "";
      if (newProfilePassInput) newProfilePassInput.value = "";
    }
  });
  if (newProfileNameInput) newProfileNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const p = createProfile(newProfileNameInput.value, newProfilePassInput ? newProfilePassInput.value : "");
      if (p) { newProfileNameInput.value = ""; if (newProfilePassInput) newProfilePassInput.value = ""; }
    }
  });
  if (btnLoginProfile) btnLoginProfile.addEventListener("click", () => {
    const p = loginProfile(loginNameInput ? loginNameInput.value : "", loginPassInput ? loginPassInput.value : "");
    if (p && loginPassInput) loginPassInput.value = "";
  });
  if (loginPassInput) loginPassInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); const p = loginProfile(loginNameInput ? loginNameInput.value : "", loginPassInput.value); if (p) loginPassInput.value = ""; }
  });
  if (btnDeleteProfile) btnDeleteProfile.addEventListener("click", deleteCurrentProfile);
  if (profileListEl) profileListEl.addEventListener("click", (e) => {
    const item = e.target.closest(".profile-item[data-profile-id]");
    if (!item) return;
    setCurrentProfile(item.dataset.profileId);
  });

  function onSettingChange() {
    settings.theme = themeSelect.value;
    settings.boardSize = boardSizeSelect.value;
    settings.pieceStyle = pieceStyleSelect.value;
    settings.bg = bgSelect.value;
    settings.animations = toggleAnimations.checked;
    settings.sounds = toggleSounds.checked;
    settings.coords = toggleCoords.checked;
    settings.legalMoves = toggleMoves.checked;
    settings.lastMove = toggleLastMove.checked;
    settings.useTimer = toggleTimer.checked;
    settings.timeMinutes = Math.max(0, Math.min(180, parseInt(timeMinutesInput.value, 10) || 0));
    settings.timeSeconds = Math.max(0, Math.min(59, parseInt(timeSecondsInput.value, 10) || 0));
    settings.increment = Math.max(0, Math.min(60, parseInt(timeIncrementInput.value, 10) || 0));
    syncTimeInputsState();
    saveSettings();
    applySettings();
    render(); // rerender para aplicar estilo de peças/coords/destaques
  }

  [themeSelect, boardSizeSelect, pieceStyleSelect, bgSelect,
   toggleAnimations, toggleSounds, toggleCoords, toggleMoves, toggleLastMove,
   toggleTimer, timeMinutesInput, timeSecondsInput, timeIncrementInput
  ].forEach(el => el.addEventListener("change", onSettingChange));
  [timeMinutesInput, timeSecondsInput, timeIncrementInput].forEach(el => el.addEventListener("input", syncTimeInputsState));

  btnResetSettings.addEventListener("click", () => {
    settings = { ...defaultSettings };
    saveSettings();
    applySettings();
    syncSettingsUI();
    render();
  });

  // Histórico navigation
  btnNavStart.addEventListener("click", () => { clearHint(); goToPosition(0); });
  btnNavPrev.addEventListener("click", () => { clearHint(); goToPosition(state.viewIndex - 1); });
  btnNavNext.addEventListener("click", () => { clearHint(); goToPosition(state.viewIndex + 1); });
  btnNavEnd.addEventListener("click", () => { clearHint(); goToPosition(state.positions.length - 1); });
  if (btnHint) btnHint.addEventListener("click", showHint);
  if (btnUndo) btnUndo.addEventListener("click", undoMove);
  if (btnRedo) btnRedo.addEventListener("click", redoMove);
  if (btnCopyPgn) btnCopyPgn.addEventListener("click", () => copyToClipboard(buildPgn(), "PGN copiado"));
  if (btnCopyFen) btnCopyFen.addEventListener("click", () => {
    const snap = displayState();
    const fen = boardToFen(snap.board, snap.turn, snap.castling, snap.enPassant);
    copyToClipboard(fen, "FEN copiado");
  });
  if (togglePracticeMode) {
    togglePracticeMode.checked = !!practiceMode;
    togglePracticeMode.addEventListener("change", () => {
      practiceMode = !!togglePracticeMode.checked;
      render();
    });
  }

  const LATEST_VERSION_URL = new URL("version.json", window.location.href).toString();
  const LATEST_APP_URL = "https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/";
  if (appVersionText) appVersionText.textContent = "v" + APP_VERSION;

  async function checkLatestVersion(showAlert = false) {
    const canFetchRemote = location.protocol === "https:" || location.protocol === "http:";
    try {
      if (appVersionLabel) appVersionLabel.textContent = "verificando...";
      if (!canFetchRemote) throw new Error("local-file");
      const res = await fetch(LATEST_VERSION_URL + "?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) throw new Error("http");
      const data = await res.json();
      const latest = String(data.version || "").trim();
      if (!latest) throw new Error("no-version");
      if (appVersionLabel) appVersionLabel.textContent = latest === APP_VERSION ? "atualizado" : `nova v${latest}`;
      if (showAlert) {
        if (latest === APP_VERSION) {
          try { alert(`Você já está na versão mais recente (v${APP_VERSION}).`); } catch {}
        } else {
          let go = false;
          try { go = confirm(`Nova versão disponível (v${latest}).\n\nSua versão: v${APP_VERSION}\n\nDeseja abrir/atualizar para a versão mais nova agora?`); } catch { go = true; }
          if (go) {
            try {
              if ('serviceWorker' in navigator) {
                const regs = await navigator.serviceWorker.getRegistrations();
                await Promise.all(regs.map(r => r.unregister())).catch(()=>{});
              }
              if (window.caches && caches.keys) {
                const keys = await caches.keys();
                await Promise.all(keys.map(k => caches.delete(k))).catch(()=>{});
              }
            } catch {}
            location.href = LATEST_APP_URL + "?v=" + encodeURIComponent(latest);
          }
        }
      }
      return latest;
    } catch {
      if (appVersionLabel) appVersionLabel.textContent = canFetchRemote ? "sem verificação" : "local";
      if (showAlert) {
        try { alert("Não foi possível verificar a versão agora. Abra o link da versão mais nova para conferir."); } catch {}
      }
      return null;
    }
  }

  if (btnUpdateApp) btnUpdateApp.addEventListener("click", async () => {
    await checkLatestVersion(true);
  });
  // verificação leve em segundo plano
  setTimeout(() => { checkLatestVersion(false); }, 1200);

  if (btnResultNewGame) btnResultNewGame.addEventListener("click", () => newGame());
  if (btnCreateRoom) btnCreateRoom.addEventListener("click", createRoom);
  if (btnJoinRoom) btnJoinRoom.addEventListener("click", joinRoom);
  if (btnCopyLink) btnCopyLink.addEventListener("click", async () => {
    try {
      await copyText(makeShareLink());
      setOnlineStatus("Link copiado. Envie para a outra pessoa abrir e entrar na sala.", "ok");
    } catch {
      setOnlineStatus("Não consegui copiar automaticamente. Copie o link da barra do navegador.", "warn");
    }
  });
  if (btnLeaveRoom) btnLeaveRoom.addEventListener("click", leaveRoom);


  // Atualizações modal
  const updatesModal = document.getElementById('updates-modal');
  const btnCloseUpdates = document.getElementById('btn-close-updates');
  const btnDoneUpdates = document.getElementById('btn-done-updates');
  const btnCheckUpdateModal = document.getElementById('btn-check-update-modal');
  const updatesVersionEl = document.getElementById('updates-version');
  function openUpdatesModal() { if (!updatesModal) return; updatesModal.classList.remove('hidden'); updatesModal.setAttribute('aria-hidden','false'); if (updatesVersionEl && typeof APP_VERSION !== 'undefined') updatesVersionEl.textContent = 'v' + APP_VERSION; }
  function closeUpdatesModal() { if (!updatesModal) return; updatesModal.classList.add('hidden'); updatesModal.setAttribute('aria-hidden','true'); }
  if (btnCloseUpdates) btnCloseUpdates.addEventListener('click', closeUpdatesModal);
  if (btnDoneUpdates) btnDoneUpdates.addEventListener('click', closeUpdatesModal);
  if (updatesModal) updatesModal.addEventListener('click', (e) => { if (e.target === updatesModal) closeUpdatesModal(); });
  if (btnCheckUpdateModal) btnCheckUpdateModal.addEventListener('click', () => checkLatestVersion(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && updatesModal && !updatesModal.classList.contains('hidden')) closeUpdatesModal(); });

  // Sidebar navigation
  navItems.forEach(btn => {
    btn.addEventListener("click", () => {
      const nav = btn.dataset.nav;
      if (nav === "play-ai" || nav === "play-local" || nav === "play-online") {
        const nextMode = nav === "play-ai" ? "ai" : (nav === "play-local" ? "pvp" : "online");
        forfeitCurrentGameForModeSwitch(nextMode);
        modeSelect.value = nextMode;
        updateModeUI();
        newGame({ broadcastOnline: false });
      } else if (nav === "profile") {
        openProfileModal();
      } else if (nav === "settings") {
        openSettings();
      } else if (nav === "updates") {
        openUpdatesModal();
      }
    });
  });

  historyEl.addEventListener("click", (e) => {
    const plyEl = e.target.closest(".history-ply[data-ply]");
    if (!plyEl) return;
    const ply = parseInt(plyEl.dataset.ply, 10);
    if (Number.isNaN(ply)) return;
    goToPosition(ply + 1);
  });

  function applyUrlParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get("mode");
      const room = params.get("room");
      const name = params.get("name");
      if (name && onlineNameInput) onlineNameInput.value = name.slice(0, 20);
      if (mode === "online" || mode === "ai" || mode === "pvp") {
        modeSelect.value = mode;
      }
      if (room && onlineRoomInput) onlineRoomInput.value = room.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    } catch { /* ignore */ }
  }

  // desbloqueia áudio no primeiro gesto do usuário (política do navegador)
  window.addEventListener("pointerdown", ensureAudio, { passive: true });
  window.addEventListener("keydown", ensureAudio, { passive: true });

  // versão/cache label
  if (appVersionLabel) appVersionLabel.textContent = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ? 'app' : 'web';

  // Instalação do app (PWA)
  let deferredInstallPrompt = null;
  function isStandaloneApp() {
    return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }
  function hideInstallButton() {
    if (btnInstallApp) btnInstallApp.classList.add("hidden");
  }
  function showInstallButton() {
    if (btnInstallApp && !isStandaloneApp()) btnInstallApp.classList.remove("hidden");
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    showInstallButton();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    hideInstallButton();
  });
  if (btnInstallApp) {
    btnInstallApp.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        alert("Para instalar no Android: abra no Chrome e toque em ⋮ > Adicionar à tela inicial / Instalar app.");
        return;
      }
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      deferredInstallPrompt = null;
      hideInstallButton();
    });
  }
  if (isStandaloneApp()) hideInstallButton();



  // inicia
  applySettings();
  syncSettingsUI();
  applyUrlParams();
  if (onlineNameInput && !onlineNameInput.value) {
    const p = getCurrentProfile();
    if (p && p.name) onlineNameInput.value = p.name;
  }
  updateModeUI();
  configForUI();
  newGame({ broadcastOnline: false });
  if (modeSelect.value === "online") {
    if (onlineRoomInput && onlineRoomInput.value.trim()) {
      setOnlineStatus(`Modo online pronto. Sala ${onlineRoomInput.value.trim().toUpperCase()} preenchida. Clique em "Entrar" ou "Criar sala".`, "warn");
    } else {
      setOnlineStatus("Modo online: crie uma sala ou entre com um código para jogar com outra pessoa.", "");
    }
  }
})();
