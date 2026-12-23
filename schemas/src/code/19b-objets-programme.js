/* ---------- Objets ajoutés pour couvrir le programme ---------- */
// l'objet rejoint une catégorie déjà ouverte
const dans = (c, ...a) => {
  cat = c;
  def(...a);
};
// accepte aussi l'écriture 1,6e-19
const sci = t =>
  /^\s*[-−+]?[\d.,]+e[-−+]?\d+\s*$/i.test(String(t)) ? parseFloat(String(t).replace(',', '.').replace(/−/g, '-')) : num(t);
const zone = (P, f, e = 'stroke="none"') => D('M' + P.map(p => p.map(N).join(' ')).join('L') + 'Z', `fill="${f}" ${e}`),
  plafond = (x0, x1, y) => Ln(x0, y, x1, y) + `<g transform="translate(${N(x0)} ${N(y)}) scale(1 -1)">${hatch(x1 - x0)}</g>`;
/* Mécanique */
dans(
  'Solides et moments',
  'torsion',
  'Pendule de torsion',
  { th: 50, L: 110, a: 70, Cc: '2e-3', J: '5e-4', forme: 'barre', cpl: true },
  {
    norot: 1,
    syn: 'fil couple rappel oscillation torseur cavendish',
    f: [
      'th:Angle θ (°):n',
      'forme:Solide:barre|disque',
      'Cc:Constante C (N·m/rad)',
      'J:Moment d’inertie J (kg·m²)',
      'cpl:Couple de rappel:b',
      'L:Longueur du fil:n',
      'a:Rayon dessiné:n',
    ],
    box: o => [-o.a - 14, -o.L - 12, 2 * o.a + 28, o.L + 12 + o.a * 0.36 + 26],
    an: o => [
      [0, -o.L],
      [0, 0],
    ],
    draw(o) {
      const a = o.a,
        b = a * 0.32,
        t = rad(o.th),
        P = (w, k = 1) => [k * a * Math.cos(w), -k * b * Math.sin(w)],
        p = P(t),
        q = P(t + Math.PI),
        C = sci(o.Cc),
        J = sci(o.J);
      let r =
        plafond(-34, 34, -o.L) +
        Ln(0, -o.L, 0, 0) +
        `<ellipse cx="0" cy="0" rx="${N(a)}" ry="${N(b)}" ${o.forme == 'disque' ? 'fill="#e9edf0"' : 'fill="none" stroke-width="1" stroke="#7a8794" stroke-dasharray="4 4"'}/>` +
        Ln(...P(Math.PI), ...P(0), 'stroke-width="1" ' + DA) +
        (o.forme == 'barre'
          ? Ln(...q, ...p, 'stroke-width="6"') + Ci(...p, 7, fl()) + Ci(...q, 7, fl())
          : Ln(0, 0, ...p, 'stroke-width="2"')) +
        Ci(0, 0, 3, fl());
      if (Math.abs(o.th) > 2) {
        r +=
          poly(
            lin(0, t, 20).map(w => P(w, 0.55)),
            `stroke="${RG}" stroke-width="1.4"`,
          ) + TX2('\\theta', ...P(t / 2, 0.8), RG);
        if (o.cpl) {
          const s = Math.sign(o.th),
            Q = lin(1.9, 1.9 - 1.5 * s, 24).map(w => [a * 0.45 * Math.cos(w), -o.L * 0.45 - b * 0.45 * Math.sin(w)]);
          r +=
            poly(Q, `stroke="${VT}"`) +
            HD(...Q.at(-1), Math.atan2(Q.at(-1)[1] - Q.at(-3)[1], Q.at(-1)[0] - Q.at(-3)[0]), 11, VT) +
            TX2('\\Gamma = -C\\theta', a * 0.45 + 48, -o.L * 0.45, VT);
        }
      }
      INFO.set(o.id, [
        'Équation : J θ̈ + C θ = 0',
        C > 0 && J > 0
          ? `Période T₀ = 2π√(J/C) = ${nb(2 * Math.PI * Math.sqrt(J / C))} s, couple −Cθ = ${nb(-C * t)} N·m`
          : 'Donnez C et J pour obtenir la période.',
      ]);
      return r;
    },
  },
);
dans(
  'Solides et moments',
  'treuil',
  'Treuil à manivelle',
  { rt: 34, L: 80, th: 40, H: 90, m: '20', fc: true },
  {
    norot: 1,
    syn: 'tambour levage corde moment poulie couple',
    f: [
      'rt:Rayon du tambour:n',
      'L:Longueur de la manivelle:n',
      'th:Angle de la manivelle (°):n',
      'H:Longueur de corde:n',
      'm:Masse (kg)',
      'fc:Forces:b',
    ],
    box: o => [
      -Math.max(o.L, o.rt) - 16,
      -Math.max(o.L, o.rt) - 16,
      2 * Math.max(o.L, o.rt) + 32,
      Math.max(o.L, o.rt) + o.H + 90,
    ],
    an: () => [[0, 0]],
    draw(o) {
      const t = rad(o.th),
        u = [Math.cos(t), -Math.sin(t)],
        e = [u[0] * o.L, u[1] * o.L],
        m = sci(o.m);
      let r =
        Ci(0, 0, o.rt, 'fill="#e9edf0"') +
        Ln(o.rt, 0, o.rt, o.H) +
        Re(o.rt - 17, o.H, 34, 30, WH) +
        lab('m', o.rt, o.H + 15) +
        Ln(0, 0, ...e, 'stroke-width="5"') +
        Ci(...e, 6, WH) +
        Ci(0, 0, 4, fl()) +
        lab('O', -14, 14);
      if (o.fc) r += VV(o.rt, o.H + 30, 0, 46, 'm\\vec{g}', VT) + VV(...e, u[1] * 46, -u[0] * 46, '\\vec{F}', RG);
      INFO.set(o.id, [
        'Équilibre : F·L = m·g·R',
        m > 0 && o.L > 0
          ? `F = ${nb((m * 9.81 * o.rt) / o.L)} N, soit ${nb(o.L / o.rt)} fois moins que le poids (${nb(m * 9.81)} N)`
          : 'Donnez la masse pour obtenir la force.',
      ]);
      return r;
    },
  },
);
dans(
  'Solides et moments',
  'gyro',
  'Gyroscope en précession',
  { a: 90, rt: 44, m: '0,5', d: '0,1', J: '1e-3', w0: '200', sv: 'positif' },
  {
    norot: 1,
    syn: 'toupie moment cinetique rotation precession',
    f: [
      'm:Masse (kg)',
      'd:Distance OG (m)',
      'J:Moment d’inertie J (kg·m²)',
      'w0:Rotation propre ω (rad/s)',
      'sv:Rotation propre:positif|négatif',
      'a:Longueur OG dessinée:n',
      'rt:Rayon du rotor:n',
    ],
    box: o => [-34, -o.rt - 34, o.a + 120, o.rt + 34 + 92],
    an: () => [[0, 0]],
    draw(o) {
      const s = o.sv == 'positif' ? 1 : -1,
        [m, d, J, w] = [o.m, o.d, o.J, o.w0].map(sci),
        W = (m * 9.81 * d) / (J * w),
        Q = lin(-0.5, 3.9, 30).map(a => [26 * Math.cos(a), -26 - 7 * Math.sin(a)]),
        l = s > 0 ? Q : [...Q].reverse();
      let r =
        zone(
          [
            [0, 0],
            [-20, 78],
            [20, 78],
          ],
          '#e9edf0',
          'stroke-linejoin="round"',
        ) +
        Ln(-32, 78, 32, 78) +
        Ln(0, 0, o.a + 22, 0, 'stroke-width="4"') +
        `<ellipse cx="${N(o.a)}" cy="0" rx="11" ry="${N(o.rt)}" fill="#dbe9f6"/>` +
        Ci(0, 0, 4, fl()) +
        lab('O', -15, -6) +
        lab('G', o.a - 20, 15) +
        VV(o.a, 0, 0, o.rt + 36, 'm\\vec{g}', VT) +
        VV(s > 0 ? o.a + 22 : 0, 0, s > 0 ? 54 : -30, 0, '\\vec{L}', RG) +
        poly(l, `stroke="${BL}"`) +
        HD(...l.at(-1), Math.atan2(l.at(-1)[1] - l.at(-3)[1], l.at(-1)[0] - l.at(-3)[0]), 11, BL) +
        TX2('\\Omega', -2, -50, BL);
      INFO.set(o.id, [
        'dL/dt = OG ∧ mg : l’axe tourne autour de la verticale au lieu de tomber.',
        isFinite(W) && W > 0
          ? `Ω = m·g·OG/(J·ω) = ${nb(W)} rad/s${W > Math.abs(w) / 10 ? '. Rotation propre trop lente : l’approximation gyroscopique n’est plus valable.' : ''}`
          : 'Donnez m, OG, J et ω pour obtenir la précession.',
      ]);
      return r;
    },
  },
);
const LIAIS = {
  pivot: ['1 rotation', 5],
  'pivot glissant': ['1 rotation et 1 translation, indépendantes', 4],
  glissière: ['1 translation', 5],
  hélicoïdale: ['1 rotation et 1 translation liées par le pas', 5],
  rotule: ['3 rotations', 3],
  'appui plan': ['2 translations et 1 rotation', 3],
  ponctuelle: ['3 rotations et 2 translations', 1],
  encastrement: ['aucun', 6],
};
dans(
  'Solides et moments',
  'liais',
  'Liaison normalisée',
  { kind: 'rotule', lab: '', nom: false },
  {
    syn: 'rotule pivot glissant glissiere helicoidale appui plan encastrement cinematique spherique torseur',
    f: [`kind:Liaison:${Object.keys(LIAIS).join('|')}`, 'lab:Nom', 'nom:Écrire le type:b'],
    box: () => [-44, -26, 88, 52],
    an: () => [
      [-40, 0],
      [40, 0],
      [0, 0],
    ],
    draw(o) {
      const k = o.kind,
        ax = Ln(-40, 0, 40, 0),
        bo = Re(-20, -11, 40, 22, WH);
      let r = '';
      if (k == 'pivot') r = bo + ax + Ln(-26, -9, -26, 9) + Ln(26, -9, 26, 9) + Ln(0, -11, 0, -24);
      else if (k == 'pivot glissant') r = bo + ax + Ln(0, -11, 0, -24);
      else if (k == 'glissière') r = ax + bo + Ln(-20, -5, 20, -5) + Ln(-20, 5, 20, 5) + Ln(0, -11, 0, -24);
      else if (k == 'hélicoïdale')
        r =
          bo +
          Ln(-40, 0, -20, 0) +
          Ln(20, 0, 40, 0) +
          poly(lin(-20, 20, 40).map(x => [x, -7 * Math.sin((x * Math.PI) / 10)])) +
          Ln(0, -11, 0, -24);
      else if (k == 'rotule')
        r =
          Ln(-40, 0, -9, 0) +
          Ci(0, 0, 9, WH) +
          poly(lin(-1.15, 1.15, 24).map(a => [15 * Math.cos(a), 15 * Math.sin(a)])) +
          Ln(15, 0, 40, 0);
      else if (k == 'appui plan') r = Ln(-40, 0, -4, 0) + Ln(-4, -18, -4, 18) + Ln(4, -18, 4, 18) + Ln(4, 0, 40, 0);
      else if (k == 'ponctuelle') r = Ln(-40, 0, -9, 0) + Ci(0, 0, 9, WH) + Ln(10, -20, 10, 20) + Ln(10, 0, 40, 0);
      else r = Ln(-40, 0, 40, 0) + Ln(0, -20, 0, 0) + D('M0 -12L12 0H0Z', fl());
      INFO.set(o.id, [`Mouvements permis : ${LIAIS[k][0]}`, `Inconnues d’action (liaison parfaite) : ${LIAIS[k][1]}`]);
      return r + lab(o.lab, -28, -18) + (o.nom ? lab(`\\text{${k}}`, 0, 32, '', 14) : '');
    },
  },
);
/* Fluides */
dans(
  'Fluides',
  'siphon',
  'Siphon',
  { H: '0,3', z: '0,8', rho: '1000', P0: '1,013e5' },
  {
    norot: 1,
    syn: 'vidange tuyau amorcage bernoulli pression cavitation',
    f: [
      'H:Sommet au-dessus de la surface (m)',
      'z:Sortie sous la surface (m)',
      'rho:Masse volumique (kg/m³)',
      'P0:Pression atmosphérique (Pa)',
    ],
    box: () => [-120, -90, 240, 200],
    draw(o) {
      const [H, z, rho, P0] = [o.H, o.z, o.rho, o.P0].map(sci),
        t = 'M-60 30V-50Q-60 -72 -38 -72H18Q40 -72 40 -50V96',
        ok = [H, z, rho, P0].every(isFinite),
        v = Math.sqrt(2 * 9.81 * z),
        P = P0 - rho * 9.81 * (H + z);
      const r =
        Re(-110, -20, 100, 80, 'fill="#cfe2f7" stroke="none"') +
        D('M-110 -40V60H-10V-40') +
        Ln(-110, -20, -10, -20, 'stroke-width="1.2"') +
        D(t, 'fill="none" stroke-width="14"') +
        D(t, 'fill="none" stroke-width="10" stroke="#cfe2f7"') +
        VV(40, 98, 0, 30, '\\vec{v}', BL) +
        lab('A', -96, -31, '', 15) +
        lab('S', -10, -86, '', 15) +
        lab('B', 24, 92, '', 15) +
        Ln(-10, -20, 96, -20, 'stroke-width="1" ' + DA) +
        Ln(40, 96, 96, 96, 'stroke-width="1" ' + DA) +
        Ln(20, -72, 96, -72, 'stroke-width="1" ' + DA) +
        arr(82, 38, 82, 96, 'stroke-width="1.2"', 8) +
        arr(82, 38, 82, -20, 'stroke-width="1.2"', 8) +
        lab('h', 94, 38, '', 16) +
        arr(82, -46, 82, -72, 'stroke-width="1.2"', 7) +
        arr(82, -46, 82, -20, 'stroke-width="1.2"', 7) +
        lab('H', 96, -46, '', 16);
      INFO.set(
        o.id,
        !ok
          ? ['Donnez les valeurs pour obtenir la vitesse.']
          : z <= 0
            ? ['La sortie doit être plus basse que la surface libre : sinon le siphon ne coule pas.']
            : [
                `v = √(2gh) = ${nb(v)} m/s (fluide parfait)`,
                `Pression au sommet : P₀ − ρg(H + h) = ${nb(P)} Pa`,
                P < 2300
                  ? 'Trop basse : l’eau se vaporiserait, le siphon se désamorce.'
                  : 'Le siphon fonctionne une fois amorcé.',
              ],
      );
      return r;
    },
  },
);
dans(
  'Fluides',
  'coude',
  'Coude et force sur une conduite',
  { al: 90, S0: '0,01', v: '3', rho: '1000', dP: '0', f: true },
  {
    norot: 1,
    syn: 'quantite de mouvement euler bilan volume de controle tuyau',
    f: [
      'al:Angle de déviation (°):n',
      'v:Vitesse (m/s)',
      'S0:Section (m²)',
      'rho:Masse volumique (kg/m³)',
      'dP:Pression relative P − P₀ (Pa)',
      'f:Force du fluide sur le coude:b',
    ],
    box: () => [-140, -120, 280, 240],
    draw(o) {
      const a = rad(Math.max(5, Math.min(170, o.al))),
        e = 20,
        L = 90,
        rc = 46,
        // arc de centre (0, −rc) : arrivée vers +x, puis on tourne vers le haut
        c = (w, k) => [k * Math.sin(w), -rc + k * Math.cos(w)],
        u = [Math.cos(a), -Math.sin(a)],
        bord = k => [[-L, -rc + k], ...lin(0, a, 24).map(w => c(w, k)), [c(a, k)[0] + u[0] * L, c(a, k)[1] + u[1] * L]],
        A = bord(rc + e),
        B = bord(rc - e),
        M = bord(rc),
        [S, v, rho, dP] = [o.S0, o.v, o.rho, o.dP].map(sci),
        q = (rho * S * v * v + dP * S) * 2 * Math.sin(a / 2),
        // sur le coude : D_m(v₁ − v₂) + P(S₁ − S₂)
        d = [1 - u[0], -u[1]],
        n = Math.hypot(...d),
        m = c(a / 2, rc);
      let r =
        zone([...A, ...[...B].reverse()], EAU) +
        poly(A) +
        poly(B) +
        poly(M, 'stroke="#7a9bd8" stroke-width="1" ' + DA) +
        VV(-L, 0, 54, 0, '\\vec{v}_1', BL) +
        VV(M.at(-1)[0] - u[0] * 54, M.at(-1)[1] - u[1] * 54, u[0] * 54, u[1] * 54, '\\vec{v}_2', BL);
      if (o.f) r += VV(...m, (d[0] / n) * 62, (d[1] / n) * 62, '\\vec{F}', RG);
      INFO.set(o.id, [
        'F = Dₘ(v₁ − v₂) + (P − P₀)S(u₁ − u₂), poids négligé',
        isFinite(q) ? `F = ${nb(q)} N, vers l’extérieur du coude` : 'Donnez les valeurs pour obtenir la force.',
      ]);
      return r;
    },
  },
);
dans(
  'Fluides',
  'aile',
  'Aile et lignes de courant',
  { al: 8, ep: 12, n: 11, f: true, w2: 340, h: 220 },
  {
    norot: 1,
    syn: 'profil portance trainee incidence circulation joukowski kutta avion',
    f: ['al:Incidence (°):n', 'ep:Épaisseur (%):n', 'n:Nombre de lignes:n', 'f:Portance et traînée:b', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      // transformation de Joukowski d'un cylindre avec circulation (condition de Kutta)
      const al = rad(Math.max(-14, Math.min(14, o.al))),
        e = Math.max(2, Math.min(30, o.ep)) / 130,
        mu = -e,
        R0 = 1 + e,
        be = 0.07,
        Rr = Math.hypot(R0, be),
        G = 4 * Math.PI * Rr * Math.sin(al + Math.asin(be / Rr)),
        k = o.w2 / 9,
        J = z => {
          const d = z[0] ** 2 + z[1] ** 2;
          return [z[0] + z[0] / d, z[1] - z[1] / d];
        },
        ca = Math.cos(al),
        sa = Math.sin(al),
        aff = z => {
          const w = J(z);
          return [(w[0] * ca + w[1] * sa) * k, -(-w[0] * sa + w[1] * ca) * k];
        },
        vit = z => {
          const x = z[0] - mu,
            y = z[1] - be,
            r2 = x * x + y * y,
            q = (Rr * Rr) / (r2 * r2),
            c2 = (x * x - y * y) * q,
            s2 = 2 * x * y * q;
          // vitesse conjuguée : e^{-iα} − R²e^{iα}/ζ² + iΓ/(2πζ)
          const u = ca - (ca * c2 + sa * s2) + (G / (2 * Math.PI)) * (y / r2),
            v = -(-sa - (sa * c2 - ca * s2) + (G / (2 * Math.PI)) * (x / r2)),
            n = Math.hypot(u, v) || 1;
          return [u / n, v / n];
        },
        dansC = z => Math.hypot(z[0] - mu, z[1] - be) < Rr * 1.004;
      const n = Math.max(3, Math.min(21, Math.round(o.n))),
        X = o.w2 / 2,
        Y = o.h / 2;
      let r = '';
      for (let i = 0; i < n; i++) {
        // départ loin en amont, dans le plan du cylindre
        const y0 = (-1 + (2 * i + 1) / n) * ((o.h / 2 / k) * 1.06),
          x0 = -5.4;
        let z = [x0 * ca - y0 * sa, x0 * sa + y0 * ca];
        const P = [];
        for (let s = 0; s < 520; s++) {
          const a = vit(z),
            m = [z[0] + a[0] * 0.012, z[1] + a[1] * 0.012],
            b = vit(m);
          z = [z[0] + b[0] * 0.024, z[1] + b[1] * 0.024];
          if (dansC(z)) break;
          const p = aff(z);
          if (Math.abs(p[0]) <= X && Math.abs(p[1]) <= Y) P.push(p);
          else if (P.length && p[0] > X) break;
        }
        if (P.length > 8) {
          const m = P[Math.floor(P.length * 0.16)],
            q = P[Math.floor(P.length * 0.16) + 3];
          r += poly(P, 'stroke="#5b8bd0" stroke-width="1.3"') + HD(...m, Math.atan2(q[1] - m[1], q[0] - m[0]), 8, '#5b8bd0');
        }
      }
      const A = lin(0, 2 * Math.PI, 120).map(t => aff([mu + Rr * Math.cos(t), be + Rr * Math.sin(t)]));
      r += zone(A, '#dfe4e8', `stroke="${esc(K)}" stroke-linejoin="round"`);
      const cl = 2 * Math.PI * Math.sin(al + Math.asin(be / Rr)),
        q = [-k * 0.9, 0];
      if (o.f)
        r +=
          VV(...q, 0, -Math.max(-1.2, Math.min(1.6, cl)) * 55, '\\vec{F}_z', RG) +
          VV(...q, 30, 0, '\\vec{F}_x', VT) +
          VV(-X + 4, Y - 12, 46, 0, '\\vec{v}_\\infty', BL);
      INFO.set(o.id, [
        `Portance : C_z ≈ ${nb(cl)} (fluide parfait, aile infinie), F_z = ½ρv²S·C_z`,
        'La traînée est dessinée à titre indicatif : un fluide parfait n’en donne pas.',
        ...(Math.abs(o.al) > 14 ? ['Au-delà de 14° environ, l’aile décroche : le tracé n’est plus valable.'] : []),
      ]);
      return r;
    },
  },
);
dans(
  'Fluides',
  'presse',
  'Presse hydraulique',
  { S1: '1', S2: '10', F1: '100', lab: '' },
  {
    norot: 1,
    syn: 'pascal verin piston pression transmission force',
    f: ['S1:Petite section S₁ (cm²)', 'S2:Grande section S₂ (cm²)', 'F1:Force F₁ (N)', 'lab:Liquide'],
    box: () => [-130, -110, 260, 200],
    draw(o) {
      const [a, b, F] = [o.S1, o.S2, o.F1].map(sci),
        q = Math.max(0.12, Math.min(1, Math.sqrt(a / b) || 0.3)),
        w1 = 55 * q + 6,
        w2 = 61,
        x1 = -68,
        x2 = 50,
        P = [
          [x1 - w1 / 2, -34],
          [x1 - w1 / 2, 70],
          [x2 + w2, 70],
          [x2 + w2, -34],
          [x2 - w2, -34],
          [x2 - w2, 40],
          [x1 + w1 / 2, 40],
          [x1 + w1 / 2, -34],
        ],
        r =
          zone(P, EAU) +
          D(`M${N(x1 - w1 / 2)} -62V70H${x2 + w2}V-62M${x2 - w2} -62V40H${N(x1 + w1 / 2)}V-62`) +
          Re(x1 - w1 / 2, -42, w1, 9, 'fill="#c8d0d7"') +
          Re(x2 - w2, -42, 2 * w2, 9, 'fill="#c8d0d7"') +
          VV(x1, -88, 0, 44, '', RG) +
          TX2('\\vec{F}_1', x1 - 24, -76, RG) +
          VV(x2, -42, 0, -56, '\\vec{F}_2', RG) +
          lab('S_1', x1, -18, '', 15) +
          lab('S_2', x2, -18, '', 15) +
          lab(o.lab, 0, 56, '', 15);
      INFO.set(o.id, [
        'Même surpression partout : F₁/S₁ = F₂/S₂',
        [a, b, F].every(v => v > 0)
          ? `F₂ = ${nb((F * b) / a)} N, surpression ${nb(F / (a * 1e-4))} Pa. Le grand piston monte ${nb(b / a)} fois moins.`
          : 'Donnez les sections et F₁.',
      ]);
      return r;
    },
  },
);
/* Électromagnétisme */
dans(
  'Champs et charges',
  'tore',
  'Bobine torique',
  { ra: 48, rb: 100, n: 20, i: 'trigonométrique', amp: true, NN: '500', I: '1', rm: '0,1' },
  {
    norot: 1,
    syn: 'solenoide torique ampere champ magnetique contour bobinage',
    f: [
      'i:Sens de B:trigonométrique|horaire',
      'amp:Contour d’Ampère:b',
      'n:Spires dessinées:n',
      'ra:Rayon intérieur:n',
      'rb:Rayon extérieur:n',
      'NN:Nombre de spires N',
      'I:Courant (A)',
      'rm:Rayon r du contour (m)',
    ],
    box: o => [-o.rb - 12, -o.rb - 12, 2 * o.rb + 24, 2 * o.rb + 24],
    an: () => [[0, 0]],
    draw(o) {
      const s = o.i == 'horaire' ? -1 : 1,
        n = Math.max(6, Math.min(60, Math.round(o.n))),
        a = o.ra,
        b = o.rb,
        m = (a + b) / 2,
        p = (r, t) => [r * Math.cos(t), -r * Math.sin(t)];
      let r = Ci(0, 0, b, 'fill="#f1f3f5"') + Ci(0, 0, a, WH);
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        r += Ln(...p(a - 5, t), ...p(b + 5, t + 0.05), 'stroke="#b45309" stroke-width="2.4"');
      }
      // vu de dessus, le courant sort vers l'extérieur sur la face visible quand B tourne dans le sens direct
      const t0 = (2 * Math.PI * Math.round(n / 8)) / n,
        [u, v] = s > 0 ? [p(a, t0), p(b - 6, t0 + 0.05)] : [p(b, t0 + 0.05), p(a + 6, t0)];
      r += HD(...v, Math.atan2(v[1] - u[1], v[0] - u[0]), 13, '#b45309') + TX2('I', ...p(b + 18, t0), '#b45309');
      if (o.amp)
        r +=
          Ci(0, 0, m, `fill="none" stroke="${BL}" stroke-width="1.6" ` + DA) +
          Ln(0, 0, ...p(m, -0.5), `stroke="${BL}" stroke-width="1.2"`) +
          TX2('r', ...p(m * 0.45, -0.75), BL) +
          Ci(0, 0, 2.5, fl());
      const q = p(m, Math.PI);
      r += VV(...q, 0, 46 * s, '\\vec{B}', BL);
      const [N0, I, R0] = [o.NN, o.I, o.rm].map(sci);
      INFO.set(o.id, [
        'À l’intérieur B = μ₀NI/(2πr), tangent au contour ; à l’extérieur B = 0',
        N0 > 0 && R0 > 0 && isFinite(I) ? `B = ${nb((2e-7 * N0 * I) / R0)} T` : 'Donnez N, I et r.',
      ]);
      return r;
    },
  },
);
dans(
  'Induction et particules',
  'cyclo',
  'Cyclotron',
  { n: 7, R: 100, B: '1', m: '1,67e-27', q: '1,6e-19', U: '2e4', Rm: '0,5' },
  {
    norot: 1,
    syn: 'accelerateur particules dees lorentz spirale lawrence',
    f: [
      'n:Demi-tours dessinés:n',
      'B:Champ B (T)',
      'q:Charge q (C)',
      'm:Masse m (kg)',
      'U:Tension entre les dés (V)',
      'Rm:Rayon des dés (m)',
      'R:Rayon dessiné:n',
    ],
    box: o => [-o.R - 24, -o.R - 14, 2 * o.R + 48, 2 * o.R + 30],
    draw(o) {
      const R = o.R,
        g = 9,
        n = Math.max(1, Math.min(16, Math.round(o.n))),
        pt = [];
      let r =
        D(`M${-g} ${-R}A${R} ${R} 0 0 0 ${-g} ${R}Z`, 'fill="#eef5fc"') +
        D(`M${g} ${-R}A${R} ${R} 0 0 1 ${g} ${R}Z`, 'fill="#eef5fc"') +
        croix(-R * 0.8, -R * 0.8, -g, R * 0.8, false, 48) +
        croix(g, -R * 0.8, R * 0.8, R * 0.8, false, 48);
      // rayon proportionnel à √n après n passages ; charge positive dans B entrant : sens direct
      let y = 0,
        c = 1;
      pt.push([0, 0]);
      for (let i = 1; i <= n; i++) {
        const a = R * 0.88 * Math.sqrt(i / n);
        const rr = Math.min(a, (a + Math.abs(y)) / 2 || a),
          y1 = y - c * 2 * rr,
          x = c * g;
        pt.push([x, y]);
        for (const t of lin(-Math.PI / 2, Math.PI / 2, 26))
          pt.push([x + c * rr * Math.cos(t), (y + y1) / 2 - c * rr * Math.sin(t)]);
        y = y1;
        c = -c;
      }
      pt.push([c * -g + c * 2 * g, y], [c * (g + 20), y]);
      const m = pt[14],
        k = pt[17],
        z = pt.at(-1),
        w = pt.at(-2);
      r +=
        poly(pt, `stroke="${RG}" stroke-width="1.8"`) +
        HD(...k, Math.atan2(k[1] - m[1], k[0] - m[0]), 9, RG) +
        HD(...z, Math.atan2(z[1] - w[1], z[0] - w[0]), 10, RG) +
        Ci(0, 0, 3.5, `fill="${RG}" stroke="none"`) +
        lab('\\vec{B}', -R * 0.86, -R * 0.86) +
        dot(-R * 0.86 - 17, -R * 0.86, false, 6) +
        lab('u(t)', 0, R + 12, '', 15);
      const [B, Q, M, U, a] = [o.B, o.q, o.m, o.U, o.Rm].map(sci),
        f = (Q * B) / (2 * Math.PI * M),
        E = (Q * B * a) ** 2 / (2 * M);
      INFO.set(o.id, [
        'La période T = 2πm/(qB) ne dépend pas de la vitesse (hors relativité).',
        isFinite(f) && isFinite(E)
          ? `Fréquence ${nb(f / 1e6)} MHz, énergie finale ${nb(E / 1.6e-13)} MeV${U > 0 ? `, ${nb(E / (Q * U))} passages` : ''}`
          : 'Donnez B, q, m et le rayon.',
        ...(E / (M * 9e16) > 0.02 ? ['Énergie élevée devant mc² : la relativité désynchronise le cyclotron.'] : []),
      ]);
      return r;
    },
  },
);
dans(
  'Induction et particules',
  'foucault',
  'Courants de Foucault',
  { cas: 'champ variable', B: 'sortant', dB: 'croissant', v: 'droite', R: 80 },
  {
    norot: 1,
    syn: 'induction freinage plaque conducteur chauffage lenz boucles',
    f: [
      'cas:Situation:champ variable|freinage',
      'B:Champ B:sortant|entrant',
      'dB:Évolution de B (champ variable):croissant|décroissant',
      'v:Déplacement (freinage) vers la:droite|gauche',
      'R:Taille:n',
    ],
    box: o =>
      o.cas == 'freinage'
        ? [-o.R * 1.6 - 60, -o.R - 24, o.R * 3.2 + 120, 2 * o.R + 48]
        : [-o.R - 14, -o.R - 30, 2 * o.R + 28, 2 * o.R + 44],
    draw(o) {
      const R = o.R,
        out = o.B == 'sortant',
        J = '#b45309',
        boucle = (x, y, a, b, s, t0 = 0.6) => {
          // s = +1 : sens direct
          const p = t => [x + a * Math.cos(t), y - b * Math.sin(t)],
            q = p(t0),
            w = p(t0 + 0.05 * s);
          return (
            `<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(a)}" ry="${N(b)}" fill="none" stroke="${J}" stroke-width="1.8"/>` +
            HD(...q, Math.atan2(q[1] - w[1], q[0] - w[0]) + Math.PI, 11, J)
          );
        };
      if (o.cas != 'freinage') {
        const s = (out ? 1 : -1) * (o.dB == 'croissant' ? -1 : 1);
        let r = Ci(0, 0, R, 'fill="#eef2f6"') + croix(-R * 0.8, -R * 0.8, R * 0.8, R * 0.8, out, 46);
        for (const k of [0.3, 0.58, 0.86]) r += boucle(0, 0, R * k, R * k, s, 0.7 + k);
        r += TX2('\\vec{j}', R * 0.86 + 20, -R * 0.55, J) + lab('\\vec{B}(t)', 0, -R - 16);
        INFO.set(o.id, [
          `Loi de Lenz : les courants tournent dans le sens ${s > 0 ? 'direct' : 'horaire'} pour s’opposer à la variation de B.`,
          'E(r) = −(r/2)·dB/dt ; puissance dissipée proportionnelle à (dB/dt)² et à R⁴.',
        ]);
        return r;
      }
      const v = o.v == 'droite' ? 1 : -1,
        a = R * 0.55,
        // bord d'attaque : le flux augmente ; bord de fuite : il diminue
        s = out ? -1 : 1;
      const r =
        Re(-R * 1.6, -R * 0.75, R * 3.2, R * 1.5, 'fill="#e4e8ec"') +
        Re(-a, -R * 0.62, 2 * a, R * 1.24, 'fill="#dbe9f6" stroke="#7a9bd8" stroke-dasharray="5 4"') +
        croix(-a, -R * 0.62, a, R * 0.62, out, 32) +
        boucle(v * a * -1, 0, R * 0.42, R * 0.44, s, v > 0 ? Math.PI : 0) +
        boucle(v * a, 0, R * 0.42, R * 0.44, -s, v > 0 ? 0 : Math.PI) +
        lab('\\vec{B}', 0, -R * 0.62 - 26) +
        VV(v * R * 1.6, 0, v * 48, 0, '\\vec{v}', VT) +
        VV(0, 0, -v * 60, 0, '\\vec{F}', RG);
      INFO.set(o.id, [
        'La zone qui entre dans le champ et celle qui en sort sont parcourues par des courants opposés.',
        'La force de Laplace résultante s’oppose au mouvement : freinage, F = −αv à faible vitesse.',
      ]);
      return r;
    },
  },
);
dans(
  'Champs et charges',
  'rayond',
  'Rayonnement d’un dipôle oscillant',
  { R: 90, th: 50, ch: true, on: true },
  {
    norot: 1,
    syn: 'antenne rayonnement dipolaire hertz indicatrice onde spherique rayleigh diffusion',
    f: ['th:Angle θ du point M (°):n', 'ch:Champs E et B en M:b', 'on:Surfaces d’onde:b', 'R:Taille de l’indicatrice:n'],
    box: o => [-o.R - 14, -o.R - 14, 2 * o.R + 28, 2 * o.R + 28],
    an: () => [[0, 0]],
    draw(o) {
      const R = o.R,
        t = rad(o.th),
        d = 1.45 * R,
        u = [Math.sin(t), -Math.cos(t)],
        e = [Math.cos(t), Math.sin(t)],
        M = [u[0] * d, u[1] * d],
        L = lin(0, 2 * Math.PI, 160).map(a => [R * Math.sin(a) ** 2 * Math.sin(a), -R * Math.sin(a) ** 2 * Math.cos(a)]);
      let r = zone(L, '#e6edfc', `stroke="${BL}" stroke-width="1.8"`) + Ln(0, -R * 1.15, 0, R * 1.15, 'stroke-width="1" ' + DA);
      if (o.on) for (const k of [0.75, 1, 1.25]) r += Ci(0, 0, R * k * 1.3, 'fill="none" stroke="#b6c2cd" stroke-width="1"');
      r +=
        VV(0, 16, 0, -32, '\\vec{p}', RG) +
        Ln(0, 0, ...M, 'stroke-width="1.2"') +
        Ci(...M, 3, fl()) +
        lab('M', M[0] + u[0] * 18, M[1] + u[1] * 18, '', 16) +
        poly(
          lin(0, t, 20).map(a => [30 * Math.sin(a), -30 * Math.cos(a)]),
          'stroke-width="1.2"',
        ) +
        lab('\\theta', 44 * Math.sin(t / 2), -44 * Math.cos(t / 2), '', 15);
      if (o.ch && Math.abs(Math.sin(t)) > 0.05) {
        const s = Math.abs(Math.sin(t)) * 44;
        r +=
          VV(...M, e[0] * s, e[1] * s, '\\vec{E}', RG) +
          dot(...M, false, 7) +
          TX2('\\vec{B}', M[0] - e[0] * 22, M[1] - e[1] * 22, BL);
      }
      INFO.set(o.id, [
        `Puissance rayonnée par unité d’angle solide ∝ sin²θ : ici ${nb(Math.sin(t) ** 2 * 100)} % du maximum`,
        'Puissance totale ∝ p₀²ω⁴ ; rien dans l’axe du dipôle. Valable loin du dipôle, r ≫ λ.',
      ]);
      return r;
    },
  },
);
/* Ondes */
const plas = o => {
  const x = Math.max(0.05, o.pu),
    n2 = 1 - 1 / (x * x),
    pr = n2 > 0,
    n = Math.sqrt(Math.abs(n2));
  return { x, pr, n };
};
dans(
  'Ondes',
  'plasma',
  'Onde à l’entrée d’un plasma',
  { pu: 0.7, ph: 0, fp: '9e6', w2: 380, h: 170 },
  {
    norot: 1,
    syn: 'ionosphere coupure dispersion evanescente pulsation plasma reflexion',
    f: ['pu:Pulsation ω/ωp:n', 'ph:Phase ωt (°):n', 'fp:Fréquence plasma fp (Hz)', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const { pr, n, x } = plas(o),
        w = o.w2 / 2,
        h = o.h / 2,
        l = o.w2 / 4.4,
        k = (2 * Math.PI) / l,
        f = rad(o.ph),
        // n = n réel, ou −iκ ; r = (1−n)/(1+n), t = 2/(1+n)
        q = pr ? [(1 - n) / (1 + n), 0] : [(1 - n * n) / (1 + n * n), (2 * n) / (1 + n * n)],
        t = [1 + q[0], q[1]],
        A = h * 0.36,
        E = X => {
          const re = (z, a) => z[0] * Math.cos(a) - z[1] * Math.sin(a);
          if (X < 0) return re([1, 0], f - k * X) + re(q, f + k * X);
          return pr ? re(t, f - k * n * X) : re(t, f) * Math.exp(-k * n * X);
        };
      const P = lin(-w, w, 480).map(X => [X, -A * E(X)]),
        fp = sci(o.fp),
        d = 3e8 / (2 * Math.PI * fp * Math.sqrt(Math.max(1e-9, 1 - x * x)));
      const r =
        Re(0, -h, w, 2 * h, 'fill="#f3e6fa" stroke="none"') +
        Ln(0, -h, 0, h) +
        arr(-w, 0, w + 12, 0, 'stroke-width="1.1"', 8) +
        lab('x', w + 22, 0) +
        poly(P, `stroke="${RG}"`) +
        (pr
          ? ''
          : poly(
              lin(0, w, 100).map(X => [X, -A * Math.hypot(...t) * Math.exp(-k * n * X)]),
              `stroke="${RG}" stroke-width="1" ` + DA,
            )) +
        lab('\\text{vide}', -w / 2, -h + 14, '', 15) +
        lab('\\text{plasma}', w / 2, -h + 14, '', 15) +
        lab('\\vec{E}', -w + 10, -h + 14);
      INFO.set(o.id, [
        'Relation de dispersion : k² = (ω² − ωp²)/c²',
        pr
          ? `ω > ωp : l’onde se propage. vφ = ${nb(1 / n)} c, vg = ${nb(n)} c, produit c²`
          : `ω < ωp : onde évanescente, réflexion totale${isFinite(d) && fp > 0 ? `. Profondeur δ = ${nb(d)} m` : ''}`,
        ...(pr ? [`Réflexion en énergie : R = ${nb(q[0] ** 2 * 100)} %`] : []),
      ]);
      return r;
    },
  },
);
dans(
  'Ondes',
  'guide',
  'Modes d’un guide d’onde',
  { m: 1, pu: 1.4, a: '2,3', w2: 340, h: 120 },
  {
    norot: 1,
    syn: 'guide onde plans conducteurs mode te coupure micro-ondes',
    f: ['m:Mode m:n', 'pu:Fréquence f/fc du mode:n', 'a:Écartement a (cm)', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const m = Math.max(1, Math.min(6, Math.round(o.m))),
        w = o.w2 / 2,
        h = o.h / 2,
        pr = o.pu > 1,
        a = sci(o.a) / 100,
        fc = (m * 3e8) / (2 * a),
        g = Math.sqrt(Math.abs(o.pu * o.pu - 1)),
        // λ₀ = 2a/(m x) ; λg = 2a/(m g)
        kz = ((Math.PI * m) / (2 * h)) * g,
        nx = 48,
        ny = 6 * m + 6;
      let r = '';
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < ny; j++) {
          const X = ((i + 0.5) / nx) * 2 * w,
            Y = (j + 0.5) / ny,
            v = Math.sin(m * Math.PI * Y) * (pr ? Math.cos(kz * X) : Math.exp(-kz * X));
          if (Math.abs(v) > 0.06)
            r += Re(
              -w + (i / nx) * 2 * w,
              -h + (j / ny) * 2 * h,
              (2 * w) / nx + 0.4,
              (2 * h) / ny + 0.4,
              `fill="${v > 0 ? RG : BL}" fill-opacity="${N(Math.abs(v) * 0.6)}" stroke="none"`,
            );
        }
      r +=
        Re(-w, -h - 9, 2 * w, 9, 'fill="#c8d0d7"') +
        Re(-w, h, 2 * w, 9, 'fill="#c8d0d7"') +
        poly(lin(0, 1, 60).map(y => [-w - 34 + 24 * Math.sin(m * Math.PI * y), -h + y * 2 * h])) +
        Ln(-w - 34, -h, -w - 34, h, 'stroke-width="1"') +
        lab('E(x)', -w - 34, -h - 18, '', 15) +
        arr(w + 6, h + 4, w + 40, h + 4, 'stroke-width="1.2"', 8) +
        lab('z', w + 50, h + 4, '', 16);
      INFO.set(o.id, [
        `Mode m = ${m} : fréquence de coupure fc = mc/2a${isFinite(fc) ? ` = ${nb(fc / 1e9)} GHz` : ''}`,
        pr
          ? `Propagation : λg = ${isFinite(a) ? nb(((2 * a) / (m * g)) * 100) + ' cm' : '2a/(m√(x²−1))'}, vφ = ${nb(o.pu / g)} c, vg = ${nb(g / o.pu)} c`
          : 'f < fc : le mode est évanescent.',
        'Rouge et bleu : champ E perpendiculaire à la feuille, dans un sens ou dans l’autre.',
      ]);
      return r;
    },
  },
);
/* Optique */
dans(
  'Optique',
  'objv',
  'Objet virtuel et lentille',
  { f: 100, p: 120, h: 50, w2: 520, H: 200 },
  {
    norot: 1,
    syn: 'image construction rayons convergents objet virtuel',
    f: [
      'f:Focale (négative : divergente):n',
      'p:Position OA de l’objet virtuel:n',
      'h:Taille AB:n',
      'w2:Largeur:n',
      'H:Hauteur de la lentille:n',
    ],
    box: o => [-o.w2 / 2, -o.H / 2 - 6, o.w2, o.H + 12],
    an: () => [[0, 0]],
    h: o => [
      [
        Math.max(1, o.p),
        -o.h,
        (o, x, y) => {
          o.p = Math.max(10, snap(x));
          o.h = snap(-y) || o.h;
        },
      ],
      [
        o.f,
        0,
        (o, x) => {
          if (snap(x)) o.f = snap(x);
        },
      ],
    ],
    draw(o) {
      const p = Math.max(1, o.p),
        w = o.w2 / 2,
        s = o.f > 0 ? 1 : -1,
        c = o.H / 2,
        q = 1 / (1 / o.f + 1 / p),
        Y = (o.h * q) / p,
        ok = isFinite(q) && Math.abs(q) < 4000,
        G = [RG, BL, VT],
        // hauteur sur la lentille et pente avant la lentille, pour viser B
        ry = [[o.h, 0], [0, o.h / p], ...(Math.abs(p + o.f) > 1 ? [[(o.h * o.f) / (p + o.f), o.h / (p + o.f)]] : [])];
      let r = Ln(-w, 0, w, 0, 'stroke-width="1.2" stroke-dasharray="14 4 3 4"') + Ln(0, -c, 0, c);
      for (const e of [-1, 1]) r += D(`M-7 ${N(e * (c - s * 8))}L0 ${N(e * c)}L7 ${N(e * (c - s * 8))}`);
      for (const [t, x] of [
        ["F'", o.f],
        ['F', -o.f],
      ])
        if (Math.abs(x) < w) r += Ln(x, -4, x, 4) + lab(t, x, 17, '', 16);
      ry.forEach(([y, a], i) => {
        if (Math.abs(y) > c * 1.15) return;
        const li = c * 1.15,
          x0 = a ? Math.max(-w, Math.min(0, a > 0 ? (-li - y) / a : (li - y) / a)) : -w,
          u = [x0, -(y + a * x0)],
          e = Math.max(p, q > 0 && ok ? q + 30 : 0, 90),
          b = a - y / o.f,
          z = Math.min(w, e, b ? Math.max(20, ((b > 0 ? li : -li) - y) / b) : w);
        r +=
          seg2(u, [0, -y], G[i]) +
          mid2(u, [0, -y], G[i]) +
          seg2([0, -y], [p, -o.h], G[i], 1.1, DA) +
          seg2([0, -y], [z, -(y + b * z)], G[i]) +
          mid2([0, -y], [z, -(y + b * z)], G[i], 0.4);
        if (ok && q < 0) r += seg2([0, -y], [q, -Y], G[i], 1.1, DA);
      });
      r += arr(p, 0, p, -o.h, DA) + lab('A', p, 15, '', 16) + lab('B', p, -o.h - 13, '', 16);
      if (ok && Math.abs(q) < w)
        r += arr(q, 0, q, -Y, q < 0 ? DA : '') + lab("A'", q, 15, '', 16) + lab("B'", q, -Y - 13, '', 16);
      INFO.set(o.id, [
        'Objet virtuel : les rayons convergeaient vers B, derrière la lentille.',
        ok ? `OA′ = ${nb(q)}, γ = ${nb(q / p)}, image ${q > 0 ? 'réelle' : 'virtuelle'}` : 'Image à l’infini',
      ]);
      return r;
    },
  },
);
dans(
  'Optique ondulatoire',
  'cavite',
  'Cavité laser',
  { L: '0,5', R1: '1', R2: '1', lam: 633, w2: 320, h: 110, mil: true },
  {
    norot: 1,
    syn: 'laser resonateur miroirs modes longitudinaux stabilite milieu amplificateur pompage',
    f: [
      'L:Longueur (m)',
      'R1:Rayon du miroir 1 (m, vide : plan)',
      'R2:Rayon du miroir 2 (m, vide : plan)',
      'lam:Longueur d’onde (nm):n',
      'mil:Milieu amplificateur:b',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const L = sci(o.L),
        r1 = sci(o.R1) || Infinity,
        r2 = sci(o.R2) || Infinity,
        g1 = 1 - L / r1,
        g2 = 1 - L / r2,
        G = g1 * g2,
        st = G > 0 && G < 1,
        lam = o.lam * 1e-9,
        w = o.w2 / 2,
        h = o.h / 2,
        c = hx(nmc(o.lam)),
        // distance du col au miroir 1 et longueur de Rayleigh
        S = g1 + g2 - 2 * G,
        z1 = (L * g2 * (1 - g1)) / S,
        zR = Math.sqrt((L * L * G * (1 - G)) / (S * S)),
        W = z => Math.sqrt(1 + ((z - z1) / zR) ** 2),
        m = Math.max(W(0), W(L)),
        cour = (R0, x, s) => {
          const b = isFinite(R0) ? Math.max(-16, Math.min(16, (12 * L) / R0)) : 0;
          return D(`M${N(x)} ${-h}Q${N(x + s * b)} 0 ${N(x)} ${h}L${N(x + s * 14)} ${h}V${-h}Z`, 'fill="#c8d0d7"');
        };
      let r = '';
      if (st) {
        const P = lin(0, L, 80).map(z => [-w + (z / L) * 2 * w, (W(z) / m) * h * 0.62]);
        r += zone([...P.map(p => [p[0], -p[1]]), ...[...P].reverse()], c, 'fill-opacity=".45" stroke="none"');
      } else
        r += zone(
          [
            [-w, -4],
            [w, -h * 0.9],
            [w, h * 0.9],
            [-w, 4],
          ],
          c,
          'fill-opacity=".25" stroke="none"',
        );
      r += cour(r1, -w, -1) + cour(r2, w, 1);
      if (o.mil)
        r +=
          Re(-w * 0.5, -h * 0.72, w, h * 1.44, 'fill="#f6e3c5" fill-opacity=".45"') +
          lab('\\text{milieu amplificateur}', 0, -h * 0.72 - 12, '', 14);
      r += (st ? VV(w + 14, 0, 44, 0, '', c) : '') + lab('M_1', -w - 6, h + 14, '', 15) + lab('M_2', w + 6, h + 14, '', 15);
      INFO.set(o.id, [
        `g₁g₂ = ${nb(G)} : cavité ${st ? 'stable' : G == 0 || G == 1 ? 'à la limite de stabilité' : 'instable, le faisceau s’échappe'}`,
        `Écart entre modes c/2L = ${nb(3e8 / (2 * L) / 1e6)} MHz`,
        ...(st ? [`Rayon au col w₀ = √(λz_R/π) = ${nb(Math.sqrt((lam * zR) / Math.PI) * 1e3)} mm`] : []),
      ]);
      return r;
    },
  },
);
dans(
  'Optique ondulatoire',
  'cannele',
  'Spectre cannelé',
  { d: 6, ax: 'longueur d’onde', C: 1, w2: 360, h: 170 },
  {
    norot: 1,
    syn: 'lumiere blanche cannelures michelson coin air spectrometre blanc ordre superieur',
    f: ['d:Différence de marche δ (µm):n', 'ax:Axe:longueur d’onde|nombre d’onde', 'C:Contraste (0 à 1):n', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        d = Math.abs(o.d) * 1000,
        sg = o.ax != 'longueur d’onde',
        LA = u => (sg ? 1 / (1 / 750 + u * (1 / 400 - 1 / 750)) : 400 + 350 * u),
        I = l => (1 + Math.max(0, Math.min(1, o.C)) * Math.cos((2 * Math.PI * d) / l)) / 2,
        y0 = h - 44,
        H = 2 * h - 60;
      let r = '';
      const n = Math.min(360, Math.round(o.w2));
      for (let i = 0; i < n; i++) {
        const l = LA((i + 0.5) / n);
        r += Re(-w + (i / n) * 2 * w, y0 + 8, (2 * w) / n + 0.5, 26, `fill="${lum(nmc(l), I(l))}" stroke="none"`);
      }
      r +=
        arr(-w, y0, w + 12, y0, 'stroke-width="1.1"', 8) +
        arr(-w, y0, -w, -h - 4, 'stroke-width="1.1"', 8) +
        lab('I', -w - 11, -h + 2) +
        lab(sg ? '\\sigma' : '\\lambda', w + 22, y0) +
        poly(
          lin(0, 1, 500).map(u => [-w + u * 2 * w, y0 - I(LA(u)) * H]),
          `stroke="${BL}"`,
        );
      for (const l of [400, 500, 600, 700].concat(sg ? [] : [750])) {
        const u = sg ? (1 / l - 1 / 750) / (1 / 400 - 1 / 750) : (l - 400) / 350;
        r += Ln(-w + u * 2 * w, y0 - 3, -w + u * 2 * w, y0 + 3) + lab(`${l}`, -w + u * 2 * w, h - 2, '', 12);
      }
      const N0 = [];
      for (let k = Math.ceil(d / 750 - 0.5); k <= d / 400 - 0.5; k++) if (k >= 0) N0.push(d / (k + 0.5));
      INFO.set(o.id, [
        'Longueurs d’onde éteintes : δ = (k + ½)λ',
        N0.length
          ? `${N0.length} cannelure${N0.length > 1 ? 's' : ''} : ${N0.slice(0, 8)
              .map(l => nb(l))
              .join(' ; ')} nm${N0.length > 8 ? '…' : ''}`
          : 'Aucune cannelure dans le visible : δ est trop petite.',
        ...(d > 3000 ? ['À l’œil : blanc d’ordre supérieur.'] : []),
      ]);
      return r;
    },
  },
);
/* Quantique */
const cx = {
  m: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  d: (a, b) => {
    const n = b[0] ** 2 + b[1] ** 2;
    return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n];
  },
  p: (a, b) => [a[0] + b[0], a[1] + b[1]],
  s: (a, b) => [a[0] - b[0], a[1] - b[1]],
  e: a => [Math.exp(a[0]) * Math.cos(a[1]), Math.exp(a[0]) * Math.sin(a[1])],
};
const pal = o => {
  const l = String(o.txt)
    .split('\n')
    .map(t => t.split(';').map(sci))
    .filter(q => isFinite(q[0]))
    .slice(0, 12);
  while (l.length < 2) l.push([0]);
  const V = l.map(q => q[0]),
    X = [0];
  l.slice(1, -1).forEach(q => X.push(X.at(-1) + Math.max(0.05, q[1] || 1)));
  const E = o.e + 1e-6,
    // ħ²/2m = 1 ; k = √(E − V), imaginaire si E < V
    k = V.map(v => (E > v ? [Math.sqrt(E - v), 0] : [0, Math.sqrt(v - E)])),
    ab = [
      [
        [1, 0],
        [0, 0],
      ],
    ];
  // de droite à gauche : seule une onde sortante à droite
  for (let i = X.length - 1; i >= 0; i--) {
    const [A, B] = ab[0],
      a = k[i],
      b = k[i + 1],
      // amplitudes prises au début de chaque palier
      psi = cx.p(A, B),
      dp = cx.m([0, 1], cx.m(b, cx.s(A, B))),
      q = cx.d(dp, cx.m([0, 1], a)),
      f = [cx.p(psi, q), cx.s(psi, q)].map(z => [z[0] / 2, z[1] / 2]),
      L = i ? X[i] - X[i - 1] : 0,
      ia = cx.m([0, 1], a);
    ab.unshift([cx.m(f[0], cx.e([-ia[0] * L, -ia[1] * L])), cx.m(f[1], cx.e([ia[0] * L, ia[1] * L]))]);
  }
  const A0 = ab[0][0],
    n = Math.hypot(...A0),
    R0 = (Math.hypot(...ab[0][1]) / n) ** 2,
    psi = x => {
      let i = X.findIndex(q => x < q);
      if (i < 0) i = X.length;
      const x0 = i ? X[i - 1] : X[0],
        z = cx.m([0, x - x0], k[i]),
        [A, B] = ab[i];
      return cx.d(cx.p(cx.m(A, cx.e(z)), cx.m(B, cx.e([-z[0], -z[1]]))), A0);
    };
  return { V, X, psi, E: o.e, R: E > V[0] ? R0 : null, T: E > V[0] ? 1 - R0 : null };
};
dans(
  'Physique quantique',
  'paliers',
  'Potentiel par paliers',
  { txt: '0\n6 ; 0,6\n0 ; 1,6\n6 ; 0,6\n0', e: 1.2, ph: 0, sq: false, w2: 400, h: 220 },
  {
    norot: 1,
    syn: 'marche double barriere puits effet tunnel resonant transmission schrodinger',
    f: [
      'txt:Un palier par ligne : V ; largeur (premier et dernier sans largeur):t',
      'e:Énergie E:n',
      'sq:Densité |ψ|² au lieu de Re ψ:b',
      'ph:Phase (°):n',
      ...F2,
    ],
    box: box2,
    h: o => {
      const { a, b } = echP(o);
      return [
        ...corner(o),
        [
          -o.w2 / 2,
          o.h / 2 - ((o.e - a) / (b - a)) * o.h,
          (o, x, y) => (o.e = +(a + ((o.h / 2 - y) / o.h) * (b - a)).toPrecision(3)),
        ],
      ];
    },
    draw(o) {
      const q = pal(o),
        { a, b } = echP(o),
        w = o.w2,
        h = o.h,
        xf = q.X.at(-1),
        mg = Math.max(2.5, xf * 0.45),
        X = x => -w / 2 + ((x + mg) / (xf + 2 * mg)) * w,
        Y = v => h / 2 - ((v - a) / (b - a)) * h,
        P = [[-w / 2, Y(q.V[0])]];
      q.X.forEach((x, i) => P.push([X(x), Y(q.V[i])], [X(x), Y(q.V[i + 1])]));
      P.push([w / 2, Y(q.V.at(-1))]);
      const S = lin(-mg, xf + mg, 500).map(x => {
          const z = q.psi(x);
          return [x, o.sq ? z[0] ** 2 + z[1] ** 2 : z[0] * Math.cos(rad(o.ph)) + z[1] * Math.sin(rad(o.ph))];
        }),
        mx = Math.max(1, ...S.map(p => Math.abs(p[1]))),
        r =
          zone([...P, [w / 2, h / 2], [-w / 2, h / 2]], '#e9edf0') +
          arr(-w / 2, h / 2, -w / 2, -h / 2 - 6, 'stroke-width="1.3"', 9) +
          lab('E', -w / 2, -h / 2 - 18) +
          arr(-w / 2, h / 2, w / 2 + 12, h / 2, 'stroke-width="1.3"', 9) +
          lab('x', w / 2 + 22, h / 2) +
          poly(P, 'stroke-width="2.4"') +
          Ln(-w / 2, Y(o.e), w / 2, Y(o.e), `stroke="${RG}" stroke-width="1" ` + DA) +
          poly(
            S.map(p => [X(p[0]), Y(o.e) - (p[1] / mx) * h * 0.17]),
            `stroke="${BL}"`,
          );
      INFO.set(o.id, [
        q.T == null
          ? 'E est sous le premier palier : pas d’onde incidente.'
          : `Transmission T = ${nb(q.T)}, réflexion R = ${nb(q.R)}`,
        'Unités : ħ²/2m = 1. Onde venant de la gauche.',
      ]);
      return r;
    },
  },
);
function echP(o) {
  const V = pal(o).V,
    a = Math.min(0, ...V),
    b = Math.max(...V, o.e, a + 1);
  return { a: a - (b - a) * 0.12, b: b + (b - a) * 0.25 };
}
dans(
  'Physique quantique',
  'stern',
  'Expérience de Stern et Gerlach',
  { s: '1/2', cl: false, w2: 380, h: 170 },
  {
    norot: 1,
    syn: 'spin moment magnetique gradient champ atomes argent quantification',
    f: ['s:Spin:1/2|1|3/2', 'cl:Prévision classique:b', ...F2],
    box: box2,
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        n = { '1/2': 2, 1: 3, '3/2': 4 }[o.s] || 2,
        x0 = -w * 0.28,
        x1 = w * 0.28,
        xe = w * 0.92,
        y = i => (n == 1 ? 0 : (-1 + (2 * i) / (n - 1)) * h * 0.55),
        dv = (Y, x) => (x < x0 ? 0 : Y * (x < x1 ? ((x - x0) / (x1 - x0)) ** 2 * 0.28 : 0.28 + ((x - x1) / (xe - x1)) * 0.72));
      let r =
        Re(-w, -16, 46, 32, 'fill="#dfe4e8"') +
        lab('\\text{four}', -w + 23, 30, '', 14) +
        Ln(-w * 0.52, -h * 0.5, -w * 0.52, -5, 'stroke-width="4"') +
        Ln(-w * 0.52, 5, -w * 0.52, h * 0.5, 'stroke-width="4"') +
        zone(
          [
            [x0, -h * 0.85],
            [x1, -h * 0.85],
            [x1, -h * 0.5],
            [(x0 + x1) / 2, -h * 0.36],
            [x0, -h * 0.5],
          ],
          '#f3c9c4',
          `stroke="${esc(K)}"`,
        ) +
        D(
          `M${N(x0)} ${N(h * 0.85)}V${N(h * 0.42)}Q${N((x0 + x1) / 2)} ${N(h * 0.62)} ${N(x1)} ${N(h * 0.42)}V${N(h * 0.85)}Z`,
          'fill="#cfe2f7"',
        ) +
        lab('N', (x0 + x1) / 2, -h * 0.64, '', 16) +
        lab('S', (x0 + x1) / 2, h * 0.72, '', 16) +
        Ln(xe, -h * 0.9, xe, h * 0.9, 'stroke-width="3"') +
        lab('\\text{écran}', xe, h * 0.9 + 12, '', 14);
      if (o.cl) {
        const P = lin(x0, xe, 40);
        r +=
          zone(
            [...P.map(x => [x, dv(-h * 0.55, x)]), ...P.reverse().map(x => [x, dv(h * 0.55, x)])],
            RG,
            'fill-opacity=".25" stroke="none"',
          ) +
          seg2([-w + 46, 0], [x0, 0], RG) +
          Ln(xe + 3, -h * 0.55, xe + 3, h * 0.55, `stroke="${RG}" stroke-width="6" opacity=".6"`);
      } else {
        for (let i = 0; i < n; i++)
          r +=
            poly([[-w + 46, 0], ...lin(x0, xe, 40).map(x => [x, dv(y(i), x)])], `stroke="${RG}" stroke-width="1.8"`) +
            Ci(xe, y(i), 5, `fill="${RG}" stroke="none"`);
      }
      INFO.set(o.id, [
        o.cl
          ? 'Prévision classique : toutes les orientations, donc une tache continue. Ce n’est pas ce que l’on observe.'
          : `Spin ${o.s} : ${n} taches, une par valeur de la projection du moment cinétique.`,
        'La déviation vient du gradient : F_z = μ_z·∂B_z/∂z.',
      ]);
      return r;
    },
  },
);
/* Signaux */
const repl = (f, fe) => Math.abs(f - fe * Math.round(f / fe));
dans(
  'Signaux et puissance',
  'echan',
  'Échantillonnage et repliement',
  { f: 9, fe: 10, vue: 'temps', X: 1, w2: 360, h: 170 },
  {
    norot: 1,
    syn: 'shannon nyquist spectre numerisation acquisition stroboscopie frequence apparente',
    f: [
      'f:Fréquence du signal f (kHz):n',
      'fe:Fréquence d’échantillonnage fe (kHz):n',
      'vue:Affichage:temps|spectre',
      'X:Durée affichée (ms):n',
      ...F2,
    ],
    box: box2,
    h: corner,
    draw(o) {
      const w = o.w2 / 2,
        h = o.h / 2,
        f = Math.max(0.01, o.f),
        fe = Math.max(0.1, o.fe),
        fa = repl(f, fe),
        s = f - fe * Math.round(f / fe) < 0 ? -1 : 1;
      let r;
      if (o.vue == 'temps') {
        const T0 = Math.max(0.01, o.X),
          X = t => -w + (t / T0) * 2 * w,
          g = t => Math.sin(2 * Math.PI * f * t),
          n = Math.min(4000, Math.max(400, Math.round(f * T0 * 40)));
        r =
          arr(-w, 0, w + 12, 0, 'stroke-width="1.1"', 8) +
          arr(-w, h, -w, -h - 6, 'stroke-width="1.1"', 8) +
          lab('t', w + 22, 0) +
          poly(
            lin(0, T0, n).map(t => [X(t), -g(t) * h * 0.85]),
            `stroke="${BL}" stroke-width="1.3"`,
          ) +
          (fa < f - 1e-9
            ? poly(
                lin(0, T0, 400).map(t => [X(t), -s * Math.sin(2 * Math.PI * fa * t) * h * 0.85]),
                `stroke="${RG}" stroke-width="1.8" ` + DA,
              )
            : '');
        for (let i = 0; i <= Math.min(400, T0 * fe + 1e-9); i++)
          r += Ci(X(i / fe), -g(i / fe) * h * 0.85, 3.6, `fill="${RG}" stroke="none"`);
      } else {
        const F = Math.max(f, fe) * 1.6,
          X = v => -w + (v / F) * 2 * w,
          y0 = h - 24,
          H = 2 * h - 50,
          ba = (v, c, k, t) =>
            v <= F
              ? Ln(X(v), y0, X(v), y0 - H * k, `stroke="${c}" stroke-width="3.4"`) + (t ? TX2(t, X(v), y0 - H * k - 12, c) : '')
              : '';
        r =
          Re(-w, y0 - H, X(fe / 2) + w, H, 'fill="#eef5fc" stroke="none"') +
          arr(-w, y0, w + 12, y0, 'stroke-width="1.1"', 8) +
          lab('f', w + 22, y0) +
          Ln(X(fe / 2), y0 - H, X(fe / 2), y0, 'stroke-width="1.2" ' + DA) +
          lab('f_e/2', X(fe / 2), y0 + 15, '', 15) +
          lab('f_e', X(fe), y0 + 15, '', 15) +
          Ln(X(fe), y0 - 4, X(fe), y0 + 4);
        for (let k = 1; k < 5; k++)
          for (const v of [k * fe - f, k * fe + f])
            if (v > 0 && Math.abs(v - f) > 1e-9 && Math.abs(v - fa) > 1e-9) r += ba(v, '#7a8794', 0.6);
        if (fa < f - 1e-9) r += ba(fa, RG, 0.8, 'f_a');
        r += ba(f, BL, 0.8, 'f');
      }
      INFO.set(o.id, [
        fe > 2 * f
          ? 'fe > 2f : le critère de Shannon est respecté, pas de repliement.'
          : `fe ${Math.abs(fe - 2 * f) < 1e-9 ? '=' : '<'} 2f : repliement. Fréquence apparente ${nb(fa)} kHz au lieu de ${nb(f)} kHz.`,
        'Points et tirets rouges : ce que l’on croit voir après échantillonnage.',
      ]);
      return r;
    },
  },
);
/* Exercices */
const coupe = (t, z, W) => {
  const L = [];
  for (const p of String(t).split('\n')) {
    let l = '';
    // une formule entre $ reste d'un seul tenant
    for (const m of p.match(/(?:\$[^$]*\$|[^\s$])+/g) || ['']) {
      if (l && mixed(l + ' ' + m, z).w > W) {
        L.push(l);
        l = m;
      } else l += (l ? ' ' : '') + m;
    }
    L.push(l);
  }
  return L;
};
const numQ = o =>
  String(o.no).trim() ||
  String(
    1 +
      vis()
        .filter(q => q.t == 'quest' && !q.titre && !q.no.trim())
        .sort((a, b) => a.y - b.y || a.x - b.x || a.id - b.id)
        .findIndex(q => q.id == o.id) || 1,
  );
const lignesQ = o => {
  const n = o.titre ? '' : numQ(o) + '.',
    g = n ? Math.max(24, mixed(n, o.z).w + 9) : 0,
    q = coupe(o.txt, o.z, o.w2 - g),
    r = showSol && String(o.rep).trim() ? coupe(o.rep, o.z, o.w2 - g) : [],
    e = o.z * 1.4,
    Y = [];
  let y = -e / 2;
  for (const t of [...q, ...r]) {
    const b = mixed(t, o.z),
      h = Math.max(e, b.a + b.d + 6);
    Y.push(y + h / 2);
    y += h;
  }
  return { n, g, q, r, Y, fin: y, v: !showSol && !o.titre ? Math.max(0, Math.min(20, Math.round(o.vide))) : 0 };
};
C('Exercices');
def(
  'quest',
  'Question numérotée',
  { txt: 'Exprimer $u_s$ en fonction de $u_e$.', rep: '', no: '', z: 17, w2: 420, vide: 0, titre: false },
  {
    norot: 1,
    syn: 'exercice enonce consigne reponse corrige numero devoir td',
    f: [
      'txt:Énoncé, formules entre $:t',
      'rep:Réponse, visible dans le corrigé:t',
      'no:Numéro (vide : automatique)',
      'titre:Texte sans numéro:b',
      'vide:Lignes laissées pour répondre:n',
      'w2:Largeur:n',
      'z:Taille:n',
    ],
    box(o) {
      const { fin, v } = lignesQ(o);
      return [-4, -o.z * 0.8, o.w2 + 8, fin + v * o.z * 1.4 + o.z * 0.8 + 2];
    },
    h: o => [[o.w2, 0, (o, x) => (o.w2 = Math.max(120, snap(x)))]],
    draw(o) {
      const { n, g, q, r, v, Y, fin } = lignesQ(o),
        e = o.z * 1.4;
      let s = n ? put(mixed(n, o.z), 0, Y[0], 'l', n, o.z) : '';
      q.forEach((t, i) => (s += put(mixed(t, o.z), g, Y[i], 'l', t, o.z)));
      const k = K;
      K = RG;
      r.forEach((t, i) => (s += put(mixed(t, o.z), g, Y[q.length + i], 'l', t, o.z)));
      K = k;
      for (let i = 0; i < v; i++)
        s += Ln(g, fin + (i + 0.85) * e, o.w2, fin + (i + 0.85) * e, 'stroke="#b6c2cd" stroke-width="1" stroke-dasharray="2 3"');
      return s;
    },
  },
);
