/* ---------- Géométrie ---------- */
const g2 = (o, x, y) => {
    const a = rad(o.r || 0),
      c = Math.cos(a),
      s = Math.sin(a);
    return [o.x + x * c - y * s, o.y + x * s + y * c];
  },
  l2 = (o, X, Y) => {
    const a = -rad(o.r || 0),
      x = X - o.x,
      y = Y - o.y;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  };
const len = o => Math.hypot(o.x2 - o.x, o.y2 - o.y),
  ang = o => (Math.atan2(o.y2 - o.y, o.x2 - o.x) * 180) / Math.PI;
