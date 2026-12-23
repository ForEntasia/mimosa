'use strict';
const $ = s => document.querySelector(s),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  N = v => Math.round(v * 100) / 100,
  rad = a => (a * Math.PI) / 180;
