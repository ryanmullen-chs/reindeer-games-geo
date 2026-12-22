/**
 * Reindeer Games: Math Rendering (KaTeX + clean fallback) & Inline Geometry SVG Diagrams
 */
window.ReindeerMath = {
  render(el) {
    if (!el) return;
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false,
          strict: false
        });
      } catch (err) {
        console.warn("KaTeX render warning:", err);
      }
    }
  },

  escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },

  /**
   * Renders labeled inline SVG geometry diagrams matching exact problem numbers.
   */
  buildDiagramSvg(diagram) {
    if (!diagram || diagram.type !== "geometry") return "";
    const body = this._geometrySvgBody(diagram.id);
    if (!body) return "";
    const capHtml = diagram.caption
      ? `<div class="diagram-caption">${this.escapeHtml(diagram.caption)}</div>`
      : "";

    return `
      <div class="question-diagram-wrap">
        <svg class="geometry-diagram-svg" viewBox="0 0 560 230" role="img" aria-label="${this.escapeHtml(diagram.caption || "Geometry diagram")}">
          <rect x="0" y="0" width="560" height="230" rx="14" fill="#F8FAFC" />
          ${body}
        </svg>
        ${capHtml}
      </div>
    `;
  },

  _geometrySvgBody(id) {
    const strokeMain = "#0F291E";
    const crimson = "#B91C1C";
    const gold = "#D97706";
    const green = "#15803D";

    switch (id) {
      // Triangle with interior angles 2x°, 3x°, 4x°
      case "basics-100":
        return `
          <polygon points="265,34 95,192 465,192" fill="rgba(22,163,74,0.10)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <path d="M 244,54 A 28,28 0 0 0 286,54" fill="none" stroke="${crimson}" stroke-width="2.2" />
          <path d="M 124,192 A 29,29 0 0 0 116,172" fill="none" stroke="${crimson}" stroke-width="2.2" />
          <path d="M 442,174 A 28,28 0 0 0 436,192" fill="none" stroke="${crimson}" stroke-width="2.2" />
          <text x="265" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(3x)°</text>
          <text x="152" y="177" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(2x)°</text>
          <text x="410" y="177" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(4x)°</text>
        `;

      // Line segment AC with B between A and C; AB=3x+4, BC=2x-1, total AC=38
      case "basics-200":
        return `
          <line x1="70" y1="110" x2="490" y2="110" stroke="${strokeMain}" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="70" cy="110" r="6" fill="${crimson}" />
          <circle cx="320" cy="110" r="6" fill="${crimson}" />
          <circle cx="490" cy="110" r="6" fill="${crimson}" />
          <text x="70" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="${strokeMain}">A</text>
          <text x="320" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="${strokeMain}">B</text>
          <text x="490" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="${strokeMain}">C</text>
          <text x="195" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">3x + 4</text>
          <text x="405" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">2x − 1</text>
          <path d="M 70,136 L 70,152 L 490,152 L 490,136" fill="none" stroke="${gold}" stroke-width="2.5" />
          <rect x="242" y="140" width="76" height="26" rx="13" fill="#FEF3C7" stroke="${gold}" stroke-width="1.8" />
          <text x="280" y="158" text-anchor="middle" font-size="16" font-weight="800" fill="#92400E">AC = 38</text>
        `;

      // Intersecting lines forming X with opposite vertical angles (5x-12)° and (3x+28)°
      case "basics-300":
        return `
          <line x1="120" y1="42" x2="440" y2="188" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round" />
          <line x1="120" y1="188" x2="440" y2="42" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round" />
          <circle cx="280" cy="115" r="4.5" fill="${gold}" />
          <path d="M 225,90 A 60,60 0 0 0 225,140" fill="none" stroke="${crimson}" stroke-width="2.4" />
          <path d="M 335,90 A 60,60 0 0 1 335,140" fill="none" stroke="${crimson}" stroke-width="2.4" />
          <text x="155" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(5x − 12)°</text>
          <text x="405" y="121" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(3x + 28)°</text>
        `;

      // Parallel lines with arrows cut by transversal, same-side interior (2x+45)° [acute=85°] and (4x+15)° [obtuse=95°]
      case "basics-500":
        return `
          <line x1="75" y1="68" x2="485" y2="68" stroke="${strokeMain}" stroke-width="3.2" />
          <line x1="75" y1="164" x2="485" y2="164" stroke="${strokeMain}" stroke-width="3.2" />
          <!-- Parallel arrows -->
          <polyline points="120,61 132,68 120,75" fill="none" stroke="${gold}" stroke-width="2.6" />
          <polyline points="120,157 132,164 120,171" fill="none" stroke="${gold}" stroke-width="2.6" />
          <!-- Transversal -->
          <line x1="205" y1="22" x2="365" y2="208" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round" />
          <!-- Same-side interior arcs (right side between lines) -->
          <path d="M 278,68 A 28,28 0 0 1 264,90" fill="none" stroke="${crimson}" stroke-width="2.5" />
          <path d="M 308,143 A 28,28 0 0 1 354,164" fill="none" stroke="${crimson}" stroke-width="2.5" />
          <text x="342" y="96" text-anchor="middle" font-size="16.5" font-weight="800" fill="${crimson}">(2x + 45)°</text>
          <text x="392" y="150" text-anchor="middle" font-size="16.5" font-weight="800" fill="${crimson}">(4x + 15)°</text>
        `;

      // Triangle with extended side: exterior angle ?, remote interior 52° and 73°
      case "triangles-200":
        return `
          <polygon points="150,42 95,176 340,176" fill="rgba(22,163,74,0.10)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <line x1="340" y1="176" x2="485" y2="176" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round" />
          <path d="M 138,71 A 30,30 0 0 0 173,63" fill="none" stroke="${green}" stroke-width="2.4" />
          <path d="M 127,176 A 32,32 0 0 0 108,146" fill="none" stroke="${green}" stroke-width="2.4" />
          <path d="M 317,155 A 31,31 0 0 1 372,176" fill="none" stroke="${crimson}" stroke-width="2.6" />
          <text x="160" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="${green}">52°</text>
          <text x="148" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="${green}">73°</text>
          <text x="378" y="154" text-anchor="middle" font-size="20" font-weight="900" fill="${crimson}">?</text>
        `;

      // Isosceles triangle with tick marks and 40° vertex angle
      case "triangles-300":
        return `
          <polygon points="280,32 165,194 395,194" fill="rgba(245,158,11,0.12)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <!-- Tick marks on congruent legs -->
          <line x1="214" y1="108" x2="230" y2="119" stroke="${crimson}" stroke-width="2.8" />
          <line x1="346" y1="108" x2="330" y2="119" stroke="${crimson}" stroke-width="2.8" />
          <path d="M 260,60 A 34,34 0 0 0 300,60" fill="none" stroke="${crimson}" stroke-width="2.4" />
          <text x="280" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="${crimson}">40°</text>
          <text x="200" y="180" text-anchor="middle" font-size="16" font-weight="800" fill="${strokeMain}">?</text>
          <text x="360" y="180" text-anchor="middle" font-size="16" font-weight="800" fill="${strokeMain}">?</text>
        `;

      // Triangle with exterior angle (9x+10)° and remote interior (4x+5)° and (3x+25)°
      case "triangles-400":
        return `
          <polygon points="155,40 90,178 330,178" fill="rgba(22,163,74,0.10)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <line x1="330" y1="178" x2="490" y2="178" stroke="${strokeMain}" stroke-width="3" stroke-linecap="round" />
          <path d="M 307,158 A 32,32 0 0 1 364,178" fill="none" stroke="${crimson}" stroke-width="2.6" />
          <text x="166" y="96" text-anchor="middle" font-size="15.5" font-weight="800" fill="${green}">(4x + 5)°</text>
          <text x="155" y="164" text-anchor="middle" font-size="15.5" font-weight="800" fill="${green}">(3x + 25)°</text>
          <text x="415" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">(9x + 10)°</text>
        `;

      // Two triangles sharing vertical side BD: AB ≅ CB and ∠ABD ≅ ∠CBD
      case "congruence-200":
        return `
          <polygon points="280,36 125,186 280,186" fill="rgba(220,38,38,0.08)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <polygon points="280,36 435,186 280,186" fill="rgba(22,163,74,0.08)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <!-- Tick marks on AB and CB -->
          <line x1="194" y1="103" x2="210" y2="119" stroke="${crimson}" stroke-width="2.8" />
          <line x1="366" y1="103" x2="350" y2="119" stroke="${crimson}" stroke-width="2.8" />
          <!-- Angle arcs at B: ∠ABD and ∠CBD -->
          <path d="M 255,61 A 35,35 0 0 0 280,71" fill="none" stroke="${gold}" stroke-width="2.6" />
          <path d="M 280,71 A 35,35 0 0 0 305,61" fill="none" stroke="${gold}" stroke-width="2.6" />
          <text x="280" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">B</text>
          <text x="112" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">A</text>
          <text x="280" y="208" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">D</text>
          <text x="448" y="196" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">C</text>
        `;

      // Bowtie figure ΔEFX and ΔSTX meeting at X: ∠E ≅ ∠S and EX ≅ SX
      case "congruence-400":
        return `
          <polygon points="105,54 105,178 280,116" fill="rgba(22,163,74,0.09)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <polygon points="455,54 455,178 280,116" fill="rgba(220,38,38,0.09)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <!-- Tick marks on EX and SX -->
          <line x1="188" y1="76" x2="196" y2="94" stroke="${crimson}" stroke-width="2.8" />
          <line x1="364" y1="154" x2="372" y2="136" stroke="${crimson}" stroke-width="2.8" />
          <!-- Angle arcs at E and S -->
          <path d="M 105,84 A 30,30 0 0 0 133,64" fill="none" stroke="${gold}" stroke-width="2.6" />
          <path d="M 427,168 A 30,30 0 0 0 455,148" fill="none" stroke="${gold}" stroke-width="2.6" />
          <text x="90" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">E</text>
          <text x="90" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">F</text>
          <text x="280" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">X</text>
          <text x="470" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">T</text>
          <text x="470" y="186" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">S</text>
        `;

      // Two similar green triangles: small (base 4 ft, height 6 ft), large (base 10 ft, height h)
      case "similarity-200":
        return `
          <!-- Small tree -->
          <polygon points="145,104 95,182 195,182" fill="rgba(22,163,74,0.22)" stroke="${green}" stroke-width="3" stroke-linejoin="round" />
          <line x1="145" y1="104" x2="145" y2="182" stroke="${crimson}" stroke-width="2" stroke-dasharray="4 4" />
          <text x="145" y="204" text-anchor="middle" font-size="16" font-weight="800" fill="${strokeMain}">4 ft</text>
          <text x="168" y="152" text-anchor="middle" font-size="15" font-weight="800" fill="${crimson}">6 ft</text>

          <!-- Large tree -->
          <polygon points="395,30 285,182 505,182" fill="rgba(22,163,74,0.22)" stroke="${green}" stroke-width="3" stroke-linejoin="round" />
          <line x1="395" y1="30" x2="395" y2="182" stroke="${crimson}" stroke-width="2.2" stroke-dasharray="4 4" />
          <text x="395" y="204" text-anchor="middle" font-size="16" font-weight="800" fill="${strokeMain}">10 ft</text>
          <text x="415" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">h = ?</text>
        `;

      // Snowman 6 ft (4 ft shadow) and tall Christmas tree (22 ft shadow)
      case "similarity-400":
        return `
          <!-- Ground -->
          <line x1="45" y1="184" x2="515" y2="184" stroke="${strokeMain}" stroke-width="2.5" />
          <!-- Snowman -->
          <circle cx="110" cy="166" r="17" fill="#FFFFFF" stroke="${strokeMain}" stroke-width="2.2" />
          <circle cx="110" cy="138" r="13" fill="#FFFFFF" stroke="${strokeMain}" stroke-width="2.2" />
          <circle cx="110" cy="116" r="9" fill="#FFFFFF" stroke="${strokeMain}" stroke-width="2.2" />
          <line x1="110" y1="107" x2="178" y2="184" stroke="${gold}" stroke-width="2" stroke-dasharray="4 4" />
          <line x1="110" y1="184" x2="178" y2="184" stroke="${crimson}" stroke-width="4" />
          <text x="72" y="146" text-anchor="middle" font-size="15" font-weight="800" fill="${strokeMain}">6 ft</text>
          <text x="146" y="205" text-anchor="middle" font-size="15" font-weight="800" fill="${crimson}">4 ft shadow</text>

          <!-- Giant Tree -->
          <polygon points="340,26 296,184 384,184" fill="rgba(22,163,74,0.28)" stroke="${green}" stroke-width="2.8" stroke-linejoin="round" />
          <line x1="340" y1="26" x2="485" y2="184" stroke="${gold}" stroke-width="2" stroke-dasharray="4 4" />
          <line x1="340" y1="184" x2="485" y2="184" stroke="${crimson}" stroke-width="4" />
          <text x="275" y="112" text-anchor="middle" font-size="17" font-weight="800" fill="${green}">h = ?</text>
          <text x="415" y="205" text-anchor="middle" font-size="15" font-weight="800" fill="${crimson}">22 ft shadow</text>
        `;

      // Triangle ABC with parallel segment DE: AD=6, DB=4, DE=9, BC=?
      case "similarity-500":
        return `
          <polygon points="280,32 135,192 425,192" fill="rgba(22,163,74,0.09)" stroke="${strokeMain}" stroke-width="3" stroke-linejoin="round" />
          <line x1="193" y1="128" x2="367" y2="128" stroke="${crimson}" stroke-width="3" />
          <!-- Parallel arrows on DE and BC -->
          <polyline points="274,122 284,128 274,134" fill="none" stroke="${gold}" stroke-width="2.4" />
          <polyline points="274,186 284,192 274,198" fill="none" stroke="${gold}" stroke-width="2.4" />
          <text x="280" y="22" text-anchor="middle" font-size="17" font-weight="800" fill="${strokeMain}">A</text>
          <text x="176" y="128" text-anchor="end" font-size="17" font-weight="800" fill="${strokeMain}">D</text>
          <text x="384" y="128" text-anchor="start" font-size="17" font-weight="800" fill="${strokeMain}">E</text>
          <text x="120" y="202" text-anchor="end" font-size="17" font-weight="800" fill="${strokeMain}">B</text>
          <text x="440" y="202" text-anchor="start" font-size="17" font-weight="800" fill="${strokeMain}">C</text>
          <text x="224" y="82" text-anchor="end" font-size="16" font-weight="800" fill="${crimson}">6</text>
          <text x="154" y="164" text-anchor="end" font-size="16" font-weight="800" fill="${crimson}">4</text>
          <text x="280" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="${crimson}">9</text>
          <text x="280" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="${crimson}">BC = ?</text>
        `;

      default:
        return "";
    }
  }
};
