export type DrillKind = "strategy" | "endgame" | "calculation";

export type Drill = {
  id: string;
  kind: DrillKind;
  title: string;
  fen: string;
  prompt: string;
  solution: string[];
  explanation: string;
  accept?: string[];
};

export const drills: Drill[] = [
  {
    id: "strategy-develop",
    kind: "strategy",
    title: "Развитие фигур",
    fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
    prompt: "Ход чёрных. Ответьте ходом, который борется за центр.",
    solution: ["c5"],
    accept: ["c5", "e5", "e6", "c6", "Nf6", "d5"],
    explanation: "После e4 чёрные могут сразу спорить за центр ходами c5, e5, e6, c6, d5 или Nf6. Эти ответы входят в известные дебютные схемы.",
  },
  {
    id: "strategy-hanging",
    kind: "strategy",
    title: "Незащищённая фигура",
    fen: "4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1",
    prompt: "Ход белых. Заберите ферзя, который стоит без защиты.",
    solution: ["Rxd5", "Ke7", "Kf2"],
    explanation: "Ферзь на d5 ничем не защищён. Ладья забирает его. Линия Stockfish после взятия: Ke7 Kf2.",
  },
  {
    id: "strategy-castle-note",
    kind: "strategy",
    title: "Король в центре",
    fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    prompt: "Ход белых. Уведите короля из центра рокировкой.",
    solution: ["O-O"],
    accept: ["O-O"],
    explanation: "Задание просит рокировку: король ещё на e1, а короткая рокировка уже законна. Она уводит короля из центра и выводит ладью. В этой позиции Stockfish также рассматривает спокойный ход d3.",
  },
  {
    id: "endgame-ladder",
    kind: "endgame",
    title: "Мат двумя ладьями",
    fen: "7k/8/8/8/8/8/R7/1R5K w - - 0 1",
    prompt: "Ход белых. Поставьте мат двумя ладьями.",
    solution: ["Rb7", "Kg8", "Ra8#"],
    explanation: "Ладья отрезает короля по седьмой горизонтали, вторая ладья ставит мат на последней. Глубокий поиск Stockfish даёт линию Rb7 Kg8 Ra8#.",
  },
  {
    id: "endgame-opposition",
    kind: "endgame",
    title: "Король против пешки",
    fen: "8/8/8/8/3k4/8/3KP3/8 b - - 0 1",
    prompt: "Ход чёрных. Удержите ничью: встаньте королём перед пешкой.",
    solution: ["Ke4", "e3", "Ke5"],
    explanation: "Король должен встать перед пешкой. Отход в сторону отдаёт белым дорогу вперёд.",
  },
  {
    id: "endgame-queen-mate",
    kind: "endgame",
    title: "Мат ферзём",
    fen: "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1",
    prompt: "Ход белых. Поставьте мат ферзём.",
    solution: ["Qd8#"],
    explanation: "Ферзь занимает последнюю горизонталь и отнимает у короля все поля.",
  },
  {
    id: "calc-discovered",
    kind: "calculation",
    title: "Открытая линия",
    fen: "3q1k2/8/8/8/3N4/8/8/3RK3 w - - 0 1",
    prompt: "Ход белых. Рассчитайте ход конём и взятие ферзя.",
    solution: ["Ne6+", "Ke7", "Nxd8"],
    explanation: "Конь уходит с вертикали d, ладья нападает на ферзя, а сам конь шахует короля. Глубокий поиск Stockfish даёт ответ Ke7 и взятие Nxd8.",
  },
  {
    id: "calc-zwischenzug",
    kind: "calculation",
    title: "Промежуточный шах",
    fen: "r3k2r/8/8/3q4/8/8/3Q4/R3K2R w KQkq - 0 1",
    prompt: "Ход белых. Не берите ферзя сразу. Сначала дайте шах ладьёй.",
    solution: ["Rxh8+", "Ke7", "Qxd5"],
    explanation: "Если сразу взять ферзя, чёрные отвечают Rxh1+ и отыгрывают ладью. Промежуточный шах уводит короля, и ферзь забирается уже без этой угрозы.",
  },
  {
    id: "calc-opera",
    kind: "calculation",
    title: "Жертва и мат",
    fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16",
    prompt: "Ход белых. Рассчитайте жертву ферзя и мат ладьёй.",
    solution: ["Qb8+", "Nxb8", "Rd8#"],
    explanation: "Ферзь жертвуется с шахом и завлекает коня на b8. Ладья ставит мат на d8, потому что это поле больше не защищено конём.",
  },
];

export function drillById(id: string) {
  return drills.find((drill) => drill.id === id) ?? null;
}

export function publicDrill(drill: Drill) {
  return {
    id: drill.id,
    kind: drill.kind,
    title: drill.title,
    fen: drill.fen,
    prompt: drill.prompt,
  };
}
