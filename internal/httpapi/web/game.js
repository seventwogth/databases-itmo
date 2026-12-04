export const rules = [
  ["Пара", "Две одинаковые кости", 5],
  ["Две пары", "Две пары разных значений", 10],
  ["Тройка", "Три одинаковые кости", 15],
  ["Малый стрит", "Четыре значения подряд", 20],
  ["Большой стрит", "Пять значений подряд", 25],
  ["Чёт", "Все кости чётные", 30],
  ["Нечёт", "Все кости нечётные", 30],
  ["Фул-хаус", "Тройка и пара другого значения", 35],
  ["Каре", "Четыре одинаковые кости", 40],
  ["Покер", "Пять одинаковых костей", 50],
  ["Шанс", "Все значения разные", 2],
];

export function rollDice() {
  return Array.from({ length: 5 }, () => 1 + Math.floor(Math.random() * 6));
}

export function availableCombinations(dice, roll) {
  const faces = [6, 5, 4, 3, 2, 1];
  const count = face => dice.filter(value => value === face).length;
  const sum = values => values.reduce((total, value) => total + value, 0);
  const matching = quantity => faces.filter(face => count(face) >= quantity);
  const straight = length => faces
    .map(high => Array.from({ length }, (_, index) => high - index))
    .find(run => run.every(face => dice.includes(face)));
  const pairs = matching(2);
  const trio = matching(3)[0];
  const four = matching(4)[0];
  const poker = matching(5)[0];
  const diceSum = sum(dice);
  const values = [
    pairs[0] * 2,
    pairs.length >= 2 && sum(pairs) * 2,
    trio * 3,
    sum(straight(4) ?? []),
    sum(straight(5) ?? []),
    dice.every(face => face % 2 === 0) && diceSum,
    dice.every(face => face % 2 === 1) && diceSum,
    trio && pairs.length === 2 && diceSum,
    four * 4,
    poker * 5,
    new Set(dice).size === 5 && diceSum,
  ];
  return rules.flatMap(([name, , base], id) => {
    if (!values[id]) return [];
    const multiplier = roll === 1 && name !== "Шанс" ? 2 : 1;
    return [{ id, name, points: (base + values[id]) * multiplier }];
  }).sort((left, right) => right.points - left.points);
}
