/**
 * Reindeer Games: Christmas Geometry Jeopardy
 * Complete 5x5 Question Bank & 5 Embedded Reindeer Games Challenges
 */
window.REINDEER_DATA = {
  categories: [
    { id: "basics", title: "Geometry Basics", shortTitle: "Basics" },
    { id: "triangles", title: "Properties of Triangles", shortTitle: "Triangles" },
    { id: "congruence", title: "Congruence", shortTitle: "Congruence" },
    { id: "similarity", title: "Similarity", shortTitle: "Similarity" },
    { id: "radicals", title: "Radicals", shortTitle: "Radicals" }
  ],

  pointValues: [100, 200, 300, 400, 500],

  questions: [
    // ================= CATEGORY 1: GEOMETRY BASICS =================
    {
      id: "basics-100",
      categoryId: "basics",
      categoryTitle: "Geometry Basics",
      points: 100,
      question:
        "An elf is cutting a triangular piece of wrapping paper. The three angles measure $(2x)^\\circ$, $(3x)^\\circ$, and $(4x)^\\circ$. Solve for $x$.",
      diagram: {
        type: "geometry",
        id: "basics-100",
        caption: "Triangle interior angles: (2x)°, (3x)°, and (4x)°"
      },
      answer: "$x = 20$",
      solution: "$2x + 3x + 4x = 180 \\Rightarrow 9x = 180 \\Rightarrow x = 20$."
    },
    {
      id: "basics-200",
      categoryId: "basics",
      categoryTitle: "Geometry Basics",
      points: 200,
      question:
        "Santa's sleigh flies in a straight line from House $A$ to House $C$, stopping at House $B$ along the way ($B$ is between $A$ and $C$). If $AB = 3x + 4$, $BC = 2x - 1$, and $AC = 38$ miles, find $x$ and the length of $AB$.",
      diagram: {
        type: "geometry",
        id: "basics-200",
        caption: "Segment Addition: AB = 3x + 4, BC = 2x − 1, AC = 38"
      },
      answer: "$x = 7$, $AB = 25\\text{ miles}$",
      solution:
        "$(3x + 4) + (2x - 1) = 38 \\Rightarrow 5x + 3 = 38 \\Rightarrow 5x = 35 \\Rightarrow x = 7$. Then $AB = 3(7) + 4 = 25$."
    },
    {
      id: "basics-300",
      categoryId: "basics",
      categoryTitle: "Geometry Basics",
      points: 300,
      question:
        "Two candy canes cross to form vertical angles. One angle measures $(5x - 12)^\\circ$ and the angle directly across from it measures $(3x + 28)^\\circ$. Find the measure of the angle.",
      diagram: {
        type: "geometry",
        id: "basics-300",
        caption: "Vertical angles: (5x − 12)° and (3x + 28)°"
      },
      answer: "$88^\\circ$ (with $x = 20$)",
      solution:
        "$5x - 12 = 3x + 28 \\Rightarrow 2x = 40 \\Rightarrow x = 20$. Angle $= 5(20) - 12 = 88^\\circ$." ,
      challenge: {
        id: "five-second",
        title: "Five Second Challenge",
        icon: "⏱️",
        rule: "Players try to stop a hidden timer as close to <strong>5.00 seconds</strong> as possible. The display hides after <strong>1.50 seconds</strong> — closest time wins!",
        hasTimer: true,
        targetSeconds: 5.0,
        hideAfterSeconds: 1.5
      }
    },
    {
      id: "basics-400",
      categoryId: "basics",
      categoryTitle: "Geometry Basics",
      points: 400,
      question:
        "On the North Pole coordinate map, Santa's Workshop is at $(-4, 7)$ and the Reindeer Barn is at $(6, -3)$. Find the coordinates of the midpoint where the hot cocoa stand should be built.",
      answer: "$(1, 2)$",
      solution:
        "$M = \\left(\\frac{-4 + 6}{2}, \\frac{7 + (-3)}{2}\\right) = \\left(\\frac{2}{2}, \\frac{4}{2}\\right) = (1, 2)$."
    },
    {
      id: "basics-500",
      categoryId: "basics",
      categoryTitle: "Geometry Basics",
      points: 500,
      question:
        "Two parallel rows of Christmas lights are crossed by a diagonal garland (transversal). A pair of same-side interior angles measure $(4x + 15)^\\circ$ and $(2x + 45)^\\circ$. Solve for $x$ and find the measure of the larger angle.",
      diagram: {
        type: "geometry",
        id: "basics-500",
        caption: "Parallel lines cut by a transversal: same-side interior angles (4x + 15)° and (2x + 45)°"
      },
      answer: "$x = 20$; Larger angle $= 95^\\circ$",
      solution:
        "$(4x + 15) + (2x + 45) = 180 \\Rightarrow 6x + 60 = 180 \\Rightarrow 6x = 120 \\Rightarrow x = 20$. Angles are $95^\\circ$ and $85^\\circ$."
    },

    // ================= CATEGORY 2: PROPERTIES OF TRIANGLES =================
    {
      id: "triangles-100",
      categoryId: "triangles",
      categoryTitle: "Properties of Triangles",
      points: 100,
      question:
        "A triangular Christmas tree topper has two angles measuring $48^\\circ$ and $67^\\circ$. What is the measure of the third angle?",
      answer: "$65^\\circ$",
      solution: "$180^\\circ - (48^\\circ + 67^\\circ) = 180^\\circ - 115^\\circ = 65^\\circ$."
    },
    {
      id: "triangles-200",
      categoryId: "triangles",
      categoryTitle: "Properties of Triangles",
      points: 200,
      question:
        "A triangular gingerbread roof has two remote interior angles of $52^\\circ$ and $73^\\circ$. Using the Exterior Angle Theorem, find the measure of the exterior angle at the third vertex.",
      diagram: {
        type: "geometry",
        id: "triangles-200",
        caption: "Exterior Angle Theorem: remote interior angles 52° and 73°"
      },
      answer: "$125^\\circ$",
      solution: "Exterior angle $= 52^\\circ + 73^\\circ = 125^\\circ$."
    },
    {
      id: "triangles-300",
      categoryId: "triangles",
      categoryTitle: "Properties of Triangles",
      points: 300,
      question:
        "An isosceles Christmas tree ornament has a vertex angle of $40^\\circ$. What is the measure of each base angle?",
      diagram: {
        type: "geometry",
        id: "triangles-300",
        caption: "Isosceles triangle with congruent legs and vertex angle 40°"
      },
      answer: "$70^\\circ$",
      solution: "$(180^\\circ - 40^\\circ) \\div 2 = 140^\\circ \\div 2 = 70^\\circ$."
    },
    {
      id: "triangles-400",
      categoryId: "triangles",
      categoryTitle: "Properties of Triangles",
      points: 400,
      question:
        "On a triangular sleigh banner, the exterior angle measures $(9x + 10)^\\circ$, and the two remote interior angles measure $(4x + 5)^\\circ$ and $(3x + 25)^\\circ$. Solve for $x$ and find the measure of the exterior angle.",
      diagram: {
        type: "geometry",
        id: "triangles-400",
        caption: "Exterior angle (9x + 10)° with remote interior angles (4x + 5)° and (3x + 25)°"
      },
      answer: "$x = 10$; Exterior angle $= 100^\\circ$",
      solution:
        "$9x + 10 = (4x + 5) + (3x + 25) \\Rightarrow 9x + 10 = 7x + 30 \\Rightarrow 2x = 20 \\Rightarrow x = 10$. Exterior angle $= 9(10) + 10 = 100^\\circ$.",
      challenge: {
        id: "chicken-flip",
        title: "Chicken Flip",
        icon: "🐔",
        rule: "Players flip a rubber chicken and try to land it <strong>suction-cup down</strong> to earn the bonus point!",
        hasTimer: false
      }
    },
    {
      id: "triangles-500",
      categoryId: "triangles",
      categoryTitle: "Properties of Triangles",
      points: 500,
      question:
        "Buddy the Elf is building a triangular wooden sled frame. Two of the boards are $7\\text{ ft}$ and $12\\text{ ft}$ long. Write an inequality for the possible lengths ($x$) of the third board.",
      answer: "$5 < x < 19$ (between $5\\text{ ft}$ and $19\\text{ ft}$)",
      solution:
        "By the Triangle Inequality Theorem: $12 - 7 < x < 12 + 7 \\Rightarrow 5 < x < 19$."
    },

    // ================= CATEGORY 3: CONGRUENCE =================
    {
      id: "congruence-100",
      categoryId: "congruence",
      categoryTitle: "Congruence",
      points: 100,
      question:
        "Two triangular Christmas cookies have all three pairs of corresponding sides congruent. Which triangle congruence shortcut proves they are congruent?",
      answer: "<strong>SSS</strong> (Side-Side-Side)",
      solution: "Three pairs of congruent sides proves congruence by <strong>SSS</strong>."
    },
    {
      id: "congruence-200",
      categoryId: "congruence",
      categoryTitle: "Congruence",
      points: 200,
      question:
        "Two triangular gift tags share a common side $\\overline{BD}$. You are given $\\overline{AB} \\cong \\overline{CB}$ and $\\angle ABD \\cong \\angle CBD$. Which congruence theorem proves $\\triangle ABD \\cong \\triangle CBD$?",
      diagram: {
        type: "geometry",
        id: "congruence-200",
        caption: "Triangles ABD and CBD sharing BD, with AB ≅ CB and ∠ABD ≅ ∠CBD"
      },
      answer: "<strong>SAS</strong> (Side-Angle-Side)",
      solution:
        "$\\overline{AB} \\cong \\overline{CB}$ (S), $\\angle ABD \\cong \\angle CBD$ (A), and $\\overline{BD} \\cong \\overline{BD}$ by the Reflexive Property (S).",
      challenge: {
        id: "basketball",
        title: "Basketball",
        icon: "🏀",
        rule: "Classroom hoop showdown! Players take <strong>3 shots</strong> (or face off head-to-head) to score bonus points.",
        hasTimer: false
      }
    },
    {
      id: "congruence-300",
      categoryId: "congruence",
      categoryTitle: "Congruence",
      points: 300,
      question:
        "Two right-triangular roof trusses on Santa's workshop have congruent hypotenuses and one pair of congruent legs. Which congruence theorem proves the trusses are congruent?",
      answer: "<strong>HL</strong> (Hypotenuse-Leg)",
      solution:
        "Right triangles with congruent hypotenuses and one pair of congruent legs are congruent by <strong>HL</strong>."
    },
    {
      id: "congruence-400",
      categoryId: "congruence",
      categoryTitle: "Congruence",
      points: 400,
      question:
        "Two elf pennants ($\\triangle EFX$ and $\\triangle STX$) meet at point $X$ to form a bowtie. Given $\\angle E \\cong \\angle S$ and $\\overline{EX} \\cong \\overline{SX}$, which congruence theorem proves $\\triangle EFX \\cong \\triangle STX$, and what hidden angle relationship do you use?",
      diagram: {
        type: "geometry",
        id: "congruence-400",
        caption: "Bowtie triangles ΔEFX and ΔSTX meeting at X: ∠E ≅ ∠S and EX ≅ SX"
      },
      answer: "<strong>ASA</strong> (Angle-Side-Angle), using <strong>Vertical Angles</strong> ($\\angle EXF \\cong \\angle SXT$)",
      solution:
        "$\\angle E \\cong \\angle S$ (A), $\\overline{EX} \\cong \\overline{SX}$ (S), and $\\angle EXF \\cong \\angle SXT$ by Vertical Angles (A)."
    },
    {
      id: "congruence-500",
      categoryId: "congruence",
      categoryTitle: "Congruence",
      points: 500,
      question:
        "Two congruent elf flags satisfy $\\triangle ELF \\cong \\triangle STA$. If $EL = 4x - 7$, $ST = 2x + 11$, and $LF = 3x + 2$, find $x$ and the length of $TA$.",
      answer: "$x = 9$, $TA = 29$",
      solution:
        "Since $EL = ST$, $4x - 7 = 2x + 11 \\Rightarrow 2x = 18 \\Rightarrow x = 9$. By CPCTC, $TA = LF = 3(9) + 2 = 29$."
    },

    // ================= CATEGORY 4: SIMILARITY =================
    {
      id: "similarity-100",
      categoryId: "similarity",
      categoryTitle: "Similarity",
      points: 100,
      question:
        "A small toy model of Santa's sleigh is similar to the real sleigh with a scale factor of $1:5$. If the model is $3\\text{ ft}$ long, how long is the real sleigh?",
      answer: "$15\\text{ ft}$",
      solution: "$3 \\times 5 = 15\\text{ ft}$."
    },
    {
      id: "similarity-200",
      categoryId: "similarity",
      categoryTitle: "Similarity",
      points: 200,
      question:
        "Two similar triangular Christmas trees have corresponding bases of $4\\text{ ft}$ and $10\\text{ ft}$. If the smaller tree is $6\\text{ ft}$ tall, how tall is the larger tree?",
      diagram: {
        type: "geometry",
        id: "similarity-200",
        caption: "Similar triangles: base 4 ft & height 6 ft vs. base 10 ft & height h"
      },
      answer: "$15\\text{ ft}$",
      solution: "$\\frac{4}{10} = \\frac{6}{h} \\Rightarrow 4h = 60 \\Rightarrow h = 15\\text{ ft}$."
    },
    {
      id: "similarity-300",
      categoryId: "similarity",
      categoryTitle: "Similarity",
      points: 300,
      question:
        "Two similar triangular ornaments have corresponding sides of $8$ and $12$. Another pair of corresponding sides measures $x + 2$ (on the smaller ornament) and $2x - 1$ (on the larger ornament). Solve for $x$.",
      answer: "$x = 8$",
      solution:
        "$\\frac{8}{12} = \\frac{x + 2}{2x - 1} \\Rightarrow \\frac{2}{3} = \\frac{x + 2}{2x - 1} \\Rightarrow 2(2x - 1) = 3(x + 2) \\Rightarrow 4x - 2 = 3x + 6 \\Rightarrow x = 8$.",
      challenge: {
        id: "snake-game",
        title: "The Snake Game",
        icon: "🐍",
        rule: "Players control <strong>remote-control snakes</strong> — whoever eats the most snake food wins!",
        hasTimer: false
      }
    },
    {
      id: "similarity-400",
      categoryId: "similarity",
      categoryTitle: "Similarity",
      points: 400,
      question:
        "A $6\\text{-foot}$ tall snowman casts a $4\\text{-foot}$ shadow at the same time a giant Christmas tree casts a $22\\text{-foot}$ shadow. How tall is the Christmas tree?",
      diagram: {
        type: "geometry",
        id: "similarity-400",
        caption: "Indirect measurement: 6 ft snowman (4 ft shadow) and tree (22 ft shadow)"
      },
      answer: "$33\\text{ ft}$",
      solution: "$\\frac{6}{4} = \\frac{h}{22} \\Rightarrow 4h = 132 \\Rightarrow h = 33\\text{ ft}$."
    },
    {
      id: "similarity-500",
      categoryId: "similarity",
      categoryTitle: "Similarity",
      points: 500,
      question:
        "On a North Pole ski slope modeled by $\\triangle ABC$, a horizontal snow fence $\\overline{DE}$ is parallel to the base $\\overline{BC}$ (forming overlapping similar triangles $\\triangle ADE \\sim \\triangle ABC$). If $AD = 6$, $DB = 4$, and $DE = 9$, find the length of the base $BC$.",
      diagram: {
        type: "geometry",
        id: "similarity-500",
        caption: "Overlapping similar triangles ΔADE ~ ΔABC with DE ∥ BC"
      },
      answer: "$BC = 15$",
      solution:
        "Full side $AB = AD + DB = 6 + 4 = 10$. Set up the proportion: $\\frac{6}{10} = \\frac{9}{BC} \\Rightarrow 6 \\cdot BC = 90 \\Rightarrow BC = 15$."
    },

    // ================= CATEGORY 5: RADICALS =================
    {
      id: "radicals-100",
      categoryId: "radicals",
      categoryTitle: "Radicals",
      points: 100,
      question:
        "An elf measures the diagonal of a gift box as $\\sqrt{48}$ inches. Simplify $\\sqrt{48}$ completely.",
      answer: "$4\\sqrt{3}\\text{ inches}$",
      solution: "$\\sqrt{48} = \\sqrt{16 \\cdot 3} = 4\\sqrt{3}$."
    },
    {
      id: "radicals-200",
      categoryId: "radicals",
      categoryTitle: "Radicals",
      points: 200,
      question:
        "Simplify the length of a strand of Christmas tinsel measuring $3\\sqrt{50}$ feet.",
      answer: "$15\\sqrt{2}\\text{ feet}$",
      solution: "$3\\sqrt{50} = 3\\sqrt{25 \\cdot 2} = 3 \\cdot 5\\sqrt{2} = 15\\sqrt{2}$."
    },
    {
      id: "radicals-300",
      categoryId: "radicals",
      categoryTitle: "Radicals",
      points: 300,
      question:
        "Find the area of a rectangular gingerbread pan with dimensions $2\\sqrt{6}$ by $3\\sqrt{10}$. Multiply and simplify completely.",
      answer: "$12\\sqrt{15}$",
      solution:
        "$(2\\sqrt{6})(3\\sqrt{10}) = 6\\sqrt{60} = 6\\sqrt{4 \\cdot 15} = 12\\sqrt{15}$."
    },
    {
      id: "radicals-400",
      categoryId: "radicals",
      categoryTitle: "Radicals",
      points: 400,
      question: "Multiply and simplify completely: $(4\\sqrt{3})(2\\sqrt{15})$.",
      answer: "$24\\sqrt{5}$",
      solution: "$(4\\sqrt{3})(2\\sqrt{15}) = 8\\sqrt{45} = 8\\sqrt{9 \\cdot 5} = 24\\sqrt{5}$.",
      challenge: {
        id: "radio-roulette",
        title: "Radio Roulette Trivia",
        icon: "🎵",
        rule: "Teacher plays a holiday song clip; teams <strong>ring in on buzzers</strong> to name the song and artist!",
        hasTimer: false
      }
    },
    {
      id: "radicals-500",
      categoryId: "radicals",
      categoryTitle: "Radicals",
      points: 500,
      question:
        "Santa needs to divide a ribbon of length $\\frac{12}{\\sqrt{6}}$ feet. Rationalize the denominator and simplify completely.",
      answer: "$2\\sqrt{6}\\text{ feet}$",
      solution:
        "$\\frac{12}{\\sqrt{6}} \\cdot \\frac{\\sqrt{6}}{\\sqrt{6}} = \\frac{12\\sqrt{6}}{6} = 2\\sqrt{6}$."
    }
  ],

  acceptedAnswers: {
    "basics-100": ["20", "x=20"],
    "basics-200": ["x=7,ab=25", "7,25", "x=7ab=25", "ab=25", "25", "x=7andab=25"],
    "basics-300": ["88", "88,x=20", "x=20,88"],
    "basics-400": ["(1,2)", "1,2"],
    "basics-500": ["x=20,95", "20,95", "95,x=20", "95", "x=20;95", "x=20larger=95"],
    "triangles-100": ["65"],
    "triangles-200": ["125"],
    "triangles-300": ["70"],
    "triangles-400": ["x=10,100", "10,100", "100,x=10", "100", "x=10;100"],
    "triangles-500": ["5<x<19", "5to19", "between5and19"],
    "congruence-100": ["sss", "sidesideside"],
    "congruence-200": ["sas", "sideangleside"],
    "congruence-300": ["hl", "hypotenuseleg"],
    "congruence-400": ["asa", "asaverticalangles", "asa,verticalangles", "anglesideangle"],
    "congruence-500": ["x=9,ta=29", "9,29", "x=9ta=29", "ta=29", "29", "x=9andta=29"],
    "similarity-100": ["15"],
    "similarity-200": ["15", "h=15"],
    "similarity-300": ["8", "x=8"],
    "similarity-400": ["33", "h=33"],
    "similarity-500": ["15", "bc=15"],
    "radicals-100": ["4sqrt(3)", "4sqrt3"],
    "radicals-200": ["15sqrt(2)", "15sqrt2"],
    "radicals-300": ["12sqrt(15)", "12sqrt15"],
    "radicals-400": ["24sqrt(5)", "24sqrt5"],
    "radicals-500": ["2sqrt(6)", "2sqrt6"]
  },

  normalizeAnswer(raw) {
    return String(raw || "")
      .toLowerCase()
      .replace(/√/g, "sqrt")
      .replace(/\\sqrt/g, "sqrt")
      .replace(/[{}]/g, "")
      .replace(/[°$]/g, "")
      .replace(/\b(degrees?|deg|miles?|feet|ft|inches|inch|in)\b/g, "")
      .replace(/\s+/g, "")
      .trim();
  },

  checkAnswer(questionId, rawInput) {
    const norm = this.normalizeAnswer(rawInput);
    if (!norm) return false;
    const accepted = this.acceptedAnswers[questionId] || [];
    if (accepted.includes(norm)) return true;
    // Also accept "4sqrt(3)" if student typed "4*sqrt(3)"
    const noMul = norm.replace(/\*/g, "");
    return accepted.includes(noMul);
  },

  getQuestionById(id) {
    return this.questions.find((q) => q.id === id) || null;
  },

  getQuestion(categoryId, points) {
    return (
      this.questions.find(
        (q) => q.categoryId === categoryId && q.points === Number(points)
      ) || null
    );
  }
};
