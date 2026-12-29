import type { ArchetypeId } from "@/lib/bots/personalities";

const greetings: Record<ArchetypeId, string> = {
  aggressor: "Сегодня без долгих манёвров. Начнём.",
  defender: "Сыграем внимательно. Я не тороплюсь раскрываться.",
  tactician: "Буду смотреть на тактику с первых ходов.",
  strategist: "Давайте построим нормальную партию.",
  counter: "Можете наступать. Я подожду свой момент.",
  "opening-specialist": "Дебют я знаю хорошо. Посмотрим, как пойдёт дальше.",
  "trap-lover": "Иногда самый тихий ход самый неприятный.",
  "endgame-master": "Если дойдём до окончания, там будет интересно.",
  universal: "Сыграем по позиции. Удачи.",
  risky: "Люблю, когда на доске не всё ясно.",
  positional: "Не будем спешить. Фигуры сами подскажут план.",
  romantic: "Хочется живой партии, с идеями.",
  practical: "Сыграем просто и по делу.",
  unpredictable: "Постараюсь вас удивить, но по правилам.",
  patient: "Время есть. Можно играть спокойно.",
};

export function greetingFor(archetype: ArchetypeId, name: string, motto?: string) {
  return `${name}: ${motto ?? greetings[archetype]}`;
}

export function reactionFor(outcome: "win" | "loss" | "draw", name: string) {
  if (outcome === "win") return `${name}: Хорошая партия. В этот раз получилось лучше.`;
  if (outcome === "loss") return `${name}: Сильная игра. Вы заслуженно победили.`;
  return `${name}: Ровная борьба. Ничья честная.`;
}
