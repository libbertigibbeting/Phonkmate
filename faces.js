// portraits for the bots. mood: calm, happy, mad, shock
const INK = '#0b090a',
  BODY = '#f1ebdd';
const p = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`,
  o = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`,
  thin = (w, c = INK) => `stroke="${c}" stroke-width="${w}"`,
  none = 'stroke="none"';
let made = 0;
const shine = (d) => p(d, 'none', thin(2.4));

const FACE = {
  kevin(m) {
    const eye = {
      calm: [7.5, 9.5, 2, -2, 2.6],
      happy: [8, 10, 0, 0, 4.2],
      mad: [7, 8, 1, 1, 2],
      shock: [10, 12.5, 0, 0, 1.6],
    }[m];
    return (
      p('M20 102c0-17 11-24 17-31h26c6 7 17 14 17 31z', BODY) +
      shine('M31 92h38') +
      p('M32 63h36c5 3 5 7 0 10H32c-5-3-5-7 0-10z', BODY) +
      o(50, 42, 25, BODY) +
      o(40, 45, eye[0], '#fff') +
      o(61, 43, eye[1], '#fff') +
      `<g class="pup">${o(40 + eye[2], 46, eye[4], INK, none)}${o(61 + eye[3], 44, eye[4] * 1.15, INK, none)}</g>` +
      (m === 'mad' ? p('M30 37l15 5M52 41l19-9', 'none', thin(4.5)) : '') +
      (m === 'shock'
        ? p('M43 59q7-6 14 0q2 7-7 7t-7-7z', '#ff2a33')
        : m === 'mad'
          ? p('M42 63q8-7 16 0', 'none', thin(3))
          : p('M39 56q12 4 24-2q-1 13-12 12q-10 0-12-10z', '#ff2a33') +
            p('M46 57.5l8-.6v5.5h-7.500z', '#fff', thin(1.6))) +
      p('M25 35C24 12 76 12 75 35Q50 24 25 35z', '#ffd028') +
      p('M41 28.500Q42 18 50 17.600Q58 18 59 28.500Q50 27 41 28.500z', '#ff2a33') +
      p('M50 17V9', 'none', thin(3.5)) +
      `<g class="prop">${p('M50 9C40 2 29 3 27 8c5 5 14 5 23 1zM50 9c10-7 21-6 23-1-5 5-14 5-23 1z', '#27d6ee')}</g>`
    );
  },
  carol(m) {
    const lens = (k) =>
      `<g transform="${k ? 'translate(100 0) scale(-1 1)' : ''}">${p('M27 45 17 33q17 0 29 5q4 14-7 17t-12-10z', m === 'mad' ? '#ffd7e6' : '#fff', thin(4, '#ff4f9a'))}</g>`;
    const pu = {
      calm: [39, 61, 46, 3.2],
      happy: [37, 63, 45, 3.4],
      mad: [41, 59, 47, 2.6],
      shock: [38, 62, 45, 1.7],
    }[m];
    return (
      p('M22 102q2-15 16-21h24q14 6 16 21z', BODY) +
      p('M50 12C30 24 19 44 29 66q4 8 11 12h20q7-4 11-12C81 44 70 24 50 12z', BODY) +
      lens(0) +
      lens(1) +
      p('M45 41h10', 'none', thin(4, '#ff4f9a')) +
      `<g class="pup">${o(pu[0], pu[2], pu[3], INK, none)}${o(pu[1], pu[2], pu[3], INK, none)}</g>` +
      (m === 'happy' ? p('M28 42q9-5 18 1M72 42q-9-5-18 1', BODY, thin(3)) : '') +
      (m === 'mad' ? p('M25 33l20 7M75 33l-20 7', 'none', thin(4.5)) : '') +
      (m === 'shock'
        ? o(50, 67, 5, '#ff2a33')
        : m === 'mad'
          ? p('M42 69q8-6 16 0q-8 1-16 0z', '#ff2a33')
          : p(`M40 64q5-4 10-1.500q5-2.500 10 1.500q-10 ${m === 'happy' ? 11 : 7}-20 0z`, '#ff2a33')) +
      [31, 37.5, 44.5, 52, 59.5, 66]
        .map((x, i) => o(x + 1.5, 80 + [0, 3.5, 5.5, 5.7, 4, 0.5][i], 3.7, '#fff', thin(1.8)))
        .join('') +
      `<g class="hat">${p('M25 30C26 10 54-3 79 12q10 8 9 24L75 27Q52 14 25 30z', '#ff2a33')}${p('M22 32q24-17 54-7q4 6-2 9q-26-8-48 5q-7-1-4-7z', '#fff')}${o(88, 38, 6.5, '#fff')}</g>`
    );
  },
  dave(m) {
    return (
      `<g transform="translate(-3 -11) scale(2.52)" stroke-width="1.3">` +
      p('M22 10c10.500 1 16.500 8 16 37H15c0-17 10-14.500 8-29', BODY) +
      p(
        'M24 18c.38 2.910-5.550 7.370-8 9-3 2-2.820 4.340-5 4-1.042-.94 1.410-3.040 0-3-1 0 .19 1.230-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.890-1.900 2-3.500c-.73-.994-.5-2-.5-3 1-1 3 2.500 3 2.500h2s.78-1.992 2.500-3c1 0 1 3 1 3',
        BODY,
      ) +
      p('M25.800 11.500c6 2 10 9 9.400 30', 'none', 'stroke="#0b090a" stroke-width="1.100"') +
      o(8.8, 25.4, 0.8, INK, none) +
      (m === 'happy'
        ? p('M9 29q4 1 7.500-3', 'none', 'stroke="#0b090a" stroke-width="1.300"')
        : m === 'shock'
          ? p('M9.500 27.500l5-1.500.5 3.500-4 1z', '#ff2a33', 'stroke-width="1"')
          : p(
              m === 'mad' ? 'M9 29.500q3-3 6.500-2' : 'M9.500 28.500l6-1.500',
              'none',
              'stroke="#0b090a" stroke-width="1.300"',
            )) +
      (m === 'shock' || m === 'mad'
        ? o(15.2, 17, 2.6, '#fff', 'stroke-width="1"') +
          o(14.6, 17.2, m === 'mad' ? 1 : 0.6, m === 'mad' ? '#ff2a33' : INK, none) +
          p(
            m === 'mad' ? 'M12 13.500l6.500 2' : 'M12.500 12.500l5-1',
            'none',
            'stroke="#27d6ee" stroke-width="1.300"',
          )
        : '') +
      `<g class="shades" transform="${{ calm: '', happy: '', mad: 'translate(1 -5) rotate(-8 16 16)', shock: 'translate(-3 6) rotate(24 16 16)' }[m]}">` +
      p(
        'M9.500 14.200l14.500.3v2.300l-4.300.2q-.8 3.800-4 3.600-3-.3-3.200-3.700l-3-.300z',
        '#27d6ee',
        'stroke-width="1.200"',
      ) +
      p('M14 19.300l2.600-4', 'none', 'stroke="#fff" stroke-width="1.100"') +
      `</g>` +
      p('M17.500 9.500q9-6 12.500 6', 'none', 'stroke="#0b090a" stroke-width="2.400"') +
      p(
        'M26.500 14.500q4.500-1.500 5.300 2.500t-3 4.700q-3.300-.2-3.800-3.200t1.500-4z',
        '#27d6ee',
        'stroke-width="1.200"',
      ) +
      p('M27.500 21.500q-3 8-13 8.800', 'none', 'stroke="#0b090a" stroke-width="1.400"') +
      o(13.8, 30.3, 1.5, '#ff2a33', 'stroke-width="1"') +
      p('M21 33l5 1-1 3 2.500 9h-7l1.200-9z', '#ff2a33', 'stroke-width="1.200"') +
      `</g>`
    );
  },
  park(m) {
    const lid = { calm: 6, happy: 7.5, mad: 6.5, shock: 0 }[m];
    const eye = (x, k) =>
      o(x, 57, m === 'shock' ? 10 : 8.5, '#fff') +
      o(x + (m === 'shock' ? 0 : -1), 58.5, m === 'shock' ? 2 : 3.6, m === 'mad' ? '#ff2a33' : INK, none) +
      (lid
        ? p(
            `M${x - 10} ${47 + (k ? 0 : 0)}h20v${lid + (m === 'mad' ? (k ? 1 : 4) : 3)}l-20 ${m === 'mad' ? (k ? 5 : -5) * -1 : 0}z`,
            BODY,
            none,
          ) +
          p(
            m === 'mad' ? (k ? `M${x - 10} 59l20-7` : `M${x - 10} 52l20 7`) : `M${x - 10} ${50 + lid}h20`,
            'none',
            thin(4.2),
          )
        : '');
    return (
      p('M17 102q0-14 9-17h48q9 3 9 17z', BODY) +
      p('M27 88V47h46v41z', BODY) +
      p('M16 46V17h14v8h12v-8h16v8h12v-8h14v29l-9 6H25z', BODY) +
      shine('M17 42h66') +
      eye(39, 0) +
      eye(62, 1) +
      p('M66 42l8 20', 'none', thin(2.5, '#a3141b')) +
      p('M68 53l6-3M70 58l6-3', 'none', thin(1.8, '#a3141b')) +
      (m === 'happy'
        ? p('M37 73q13 4 27-3q-2 13-14 12t-13-9z', INK) +
          p('M52 74.300l7-1.600v8l-6 2z', '#ffb726', thin(1.8))
        : m === 'shock'
          ? p('M44 74q7-6 13 0v8H44z', '#ff2a33')
          : p(m === 'mad' ? 'M39 78q11-7 23-1' : 'M39 75q12 3 23-2', 'none', thin(3.5))) +
      (m === 'shock' ? '' : p('M58 74l25-9', 'none', thin(3.2, '#e8c27a'))) +
      `<g class="chain">${p('M25 84q24 24 50 0', 'none', thin(8))}${p('M25 84q24 24 50 0', 'none', 'stroke="#ffb726" stroke-width="4.500" stroke-dasharray="5 2.500" stroke-linecap="butt"')}${o(50, 97, 8, '#ffb726')}${p('M47 93l6 8M53 93l-6 8', 'none', thin(2.4))}</g>`
    );
  },
  lib(m) {
    const glass = (x, k) =>
      o(x, 60, 13, m === 'mad' ? '#ff2a33' : '#fff', thin(4.5, '#b45cff')) +
      (m === 'shock'
        ? o(x, 61, 2.2, INK, none) + (k ? p(`M${x - 8} 51l7 7-4 4 8 9`, 'none', thin(2)) : '')
        : '') +
      (m === 'calm' ? p(`M${x - 7} 66l12-13M${x + 1} 68l6-6`, 'none', thin(3, '#e3c9ff')) : '') +
      (m === 'happy' ? p(`M${x - 13} 60a13 13 0 0 1 26 0z`, BODY, thin(3, '#b45cff')) : '') +
      (m === 'mad' ? p(`M${x - 8} ${k ? 54 : 51}l${16} ${k ? -4 + 1 : 3 + 1}`, 'none', thin(3)) : '');
    return (
      p('M14 102q2-14 20-18h32q18 4 20 18z', BODY) +
      p('M36 84l14 12 14-12 3 7-17 12-17-12z', '#b45cff') +
      p('M21 44q29-9 58 0q5 20-9 36q-20 10-40 0Q16 64 21 44z', BODY) +
      p('M21 46L9 20l19 16 4-25 13 23 5-27 5 27 13-23 4 25 19-16-12 26q-29-9-58 0z', BODY) +
      [
        [9, 18],
        [31, 9],
        [50, 6],
        [69, 9],
        [91, 18],
      ]
        .map(([x, y]) => o(x, y, 5, m === 'mad' ? '#ff2a33' : '#b45cff'))
        .join('') +
      glass(35, 0) +
      glass(65, 1) +
      p('M47 58q3-2.500 6 0', 'none', thin(4, '#b45cff')) +
      p(
        'M22 60q-9 9-3 24M78 60q9 9 3 24',
        'none',
        'stroke="#b45cff" stroke-width="2.200" stroke-dasharray="1 4"',
      ) +
      p(
        {
          calm: 'M44 79h12',
          happy: 'M43 78q8 4 15-2',
          mad: 'M43 80q7-4 14 0',
          shock: 'M46 79q4-4 8 0q-4 4-8 0z',
        }[m],
        'none',
        thin(3.2),
      )
    );
  },
  jayden(m) {
    const eye = (x, k) =>
      m === 'happy'
        ? p(`M${x - 9} 58q9-10 18 0`, 'none', thin(4.5))
        : m === 'shock'
          ? o(x, 56, 10, '#fff') + o(x, 56, 1.8, INK, none)
          : p(
              k ? `M${x - 7.5} 52h15a8.5 8.5 0 1 1-15 0z` : `M${x - 8.5} 56.5h17a8.5 8.5 0 0 1-17 0z`,
              '#fff',
            ) +
            `<g class="pup">${o(x + 2, k ? 57.5 : 60, k ? 3.4 : 2.6, INK, none)}</g>` +
            p(k ? `M${x - 10} 52h20` : `M${x - 11} 56.5h21`, 'none', thin(4)) +
            (m === 'mad' && k ? p(`M${x + 4} 68l4 2-4 2 4 2`, 'none', thin(2, '#ff2a33')) : '');
    return (
      p('M15 102q2-17 20-20h30q18 3 20 20z', '#7dea35') +
      p('M36 82q14 15 28 0', 'none', thin(4)) +
      p('M42 89v10M58 89v10', 'none', thin(3)) +
      p('M25 42q25-9 50 0l-3 32q-22 17-44 0z', BODY) +
      `<g transform="rotate(-9 50 40)">` +
      p('M50 21V4M42.500 10.500h15', 'none', thin(8)) +
      p('M50 21V4M42.500 10.500h15', 'none', thin(3, '#7dea35')) +
      p('M50 30C44 10 13 12 17 32q2 9 11 13q22-7 44 0q9-4 11-13C87 12 56 10 50 30z', BODY) +
      p('M28 45q22-7 44 0l-1 6q-21-6-42 0z', '#7dea35') +
      p('M50 30v9', 'none', thin(3)) +
      `</g>` +
      eye(39, 0) +
      eye(63, 1) +
      p(
        m === 'mad' ? 'M28 48l18 3M54 51l18-5' : m === 'shock' ? 'M29 43l16-4M56 39l16 4' : 'M54 46q9-9 19-2',
        'none',
        thin(4.5),
      ) +
      (m === 'happy'
        ? p('M34 66q17 5 33-3q0 17-15 17t-18-14z', '#ff2a33') +
          p('M35 66q16 5 31-3l-1 5q-14 6-29 2z', '#fff', thin(1.8)) +
          p('M28 61q-5 8-1 10t4-3zM74 59q6 7 2 10t-5-3z', '#27d6ee', thin(2))
        : m === 'mad'
          ? p('M36 68q15-3 31-3l-2 9q-13 4-27 1z', '#fff') +
            p('M44 67.500v8M52 66.500v9M60 65.800v8.500', 'none', thin(1.8))
          : m === 'shock'
            ? p('M46 73q5-4 9 0', 'none', thin(3.5))
            : p('M37 70q16 7 32-8', 'none', thin(4)) +
              p('M50 72q8-1 11-4q5 12-3 13t-8-9z', '#ff2a33', thin(2.5)) +
              p('M66 60q5 0 5 5', 'none', thin(3))) +
      p('M20 50q-9 0-9 11t9 11q5 0 5-4V54q0-4-5-4zM80 50q9 0 9 11t-9 11q-5 0-5-4V54q0-4 5-4z', '#2b2528') +
      p('M15 72q3 13 20 12', 'none', thin(3)) +
      o(37, 84, 3.8, '#ff2a33', thin(2))
    );
  },
  // looks like kevin until it stops bothering. calm and happy are the disguise
  thing(m) {
    const id = 'wob' + ++made,
      bent = (k, body) =>
        `<defs><radialGradient id="${id}g" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#d9d2c2"/><stop offset=".55" stop-color="#a69d8d"/><stop offset="1" stop-color="#2b2524"/></radialGradient>` +
        `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="2" seed="4"><animate attributeName="seed" values="4;9;4;4;17;4;23;9" dur="1.7s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="${k}"/></filter></defs><g filter="url(#${id})">${body}</g>`;
    if (m === 'calm' || m === 'happy') {
      const w = m === 'happy' ? 25 : 21,
        teeth = Array.from({ length: 9 }, (_, n) => `M${50 - w + ((n + 1) * w) / 5} 60v8`).join('');
      return bent(
        1.5,
        p('M20 102c0-15 13-20 19-25h22c6 5 19 10 19 25z', '#ddd6c6') +
          p('M33 66h34c5 3 5 8 0 11H33c-5-3-5-8 0-11z', '#ddd6c6') +
          p('M50 15C33 15 25 29 25 44s9 29 25 29 25-14 25-29-8-29-25-29z', '#ddd6c6') +
          o(39, 43, 9.5, '#fff') +
          o(61, 43, 9.5, '#fff') +
          `<g class="look">${o(39, 43, 1.7, INK, none)}${o(61, 43, 1.7, INK, none)}</g>` +
          p(`M${50 - w} 55q${w} 8 ${2 * w} 0q-2 15-${w} 15T${50 - w} 55z`, '#f4efe2', thin(2.6)) +
          p(teeth, 'none', thin(1.3)) +
          `<g transform="rotate(7 50 30)">` +
          p('M25 34C24 12 76 12 75 34Q50 23 25 34z', '#c9a326') +
          p('M41 27.5Q42 17 50 16.600Q58 17 59 27.500Q50 26 41 27.500z', '#a3242a') +
          p('M50 16V8', 'none', thin(3.5)) +
          p('M50 8C40 1 29 2 27 7c5 5 14 5 23 1zM50 8c10-7 21-6 23-1-5 5-14 5-23 1z', '#4d8f99') +
          '</g>',
      );
    }
    const open = m === 'shock',
      // crooked teeth along a curve
      row = (x0, x1, y, bend, len, dir, n) =>
        Array.from({ length: n }, (_, k) => {
          const u = (k + 0.5) / n,
            x = x0 + (x1 - x0) * u,
            yy = y + bend * 4 * u * (1 - u),
            r = ((k * 37) % 11) / 11,
            h = len * (0.55 + r * 0.75) * (0.65 + 1.4 * u * (1 - u)),
            w = ((x1 - x0) / n) * 0.52;
          return `M${(x - w).toFixed(1)} ${yy.toFixed(1)}L${(x + (r - 0.5) * 4).toFixed(1)} ${(yy + dir * h).toFixed(1)}L${(x + w).toFixed(1)} ${yy.toFixed(1)}z`;
        }).join('');
    return bent(
      open ? 7 : 4.5,
      p('M4 102c2-20 24-22 32-27l1-14h26l1 14c8 5 30 7 32 27z', '#0d0a0b', thin(1.5, '#3a3133')) +
        p(
          open
            ? 'M50 4C27 4 18 24 19 45c0 12 2 21 4 30 3 14 14 23 27 23s24-9 27-23c2-9 4-18 4-30C82 24 73 4 50 4z'
            : 'M50 4C27 4 18 24 19 46c1 24 11 44 31 44s30-20 31-44C82 24 73 4 50 4z',
          `url(#${id}g)`,
          thin(2),
        ) +
        p('M24 36q2-15 14-14 11 1 11 15-1 14-12 15-13-1-13-16z', '#050304', none) +
        p('M76 38q-1-17-13-17-11 2-12 15 0 15 12 17 13-1 13-15z', '#050304', none) +
        p(
          'M33 50q-3 9-1 17 1 5-1 10M40 51q1 6 0 11M66 52q3 10 0 19M60 52q-1 6 1 9',
          'none',
          thin(1.6, '#0c0607'),
        ) +
        p('M28 24q-1-5 3-10M70 24q2-4 0-9M31 78q4 3 5 8M47 8q3 6 0 11', 'none', thin(0.9, '#3b2c2a')) +
        `<g class="look">${o(37, 38, open ? 1.5 : 2, '#fff', none)}${o(63, 38, open ? 1.5 : 2, '#fff', none)}${o(37, 38, 5, '#fff', none + ' opacity=".13"')}${o(63, 38, 5, '#fff', none + ' opacity=".13"')}</g>` +
        (open
          ? p('M25 60q25-12 50 0 5 17-5 31-20 11-40 0-10-14-5-31z', '#070203', thin(1.5)) +
            p(row(26, 74, 60, -6, 17, 1, 13), '#d8cfb4', none) +
            p(row(30, 70, 90, 5, 15, -1, 11), '#c9bf9f', none)
          : p('M19 57q31 23 62-2-1 12-13 21-18 9-36 1Q20 69 19 57z', '#070203', thin(1.5)) +
            p(row(20, 80, 57.5, 11, 9, 1, 19), '#d8cfb4', none) +
            p(row(26, 75, 72.5, 7, 9, -1, 16), '#c9bf9f', none)) +
        `<g transform="rotate(${open ? 19 : 13} 50 26) translate(3 -6)">` +
        p('M27 31C27 13 74 11 74 32l-7-4-5 5-9-7-6 6-9-5-5 6z', '#6b5a1c', thin(1.8)) +
        p('M50 15l1-9', 'none', thin(2.5)) +
        p('M51 6c8-8 19-8 22-3-6 6-14 6-22 3z', '#2c4f55', thin(1.5)) +
        '</g>',
    );
  },
};
export const face = (id, mood = 'calm') =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${FACE[id](mood)}</g></svg>`;
