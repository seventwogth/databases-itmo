import { useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import russianMessages from "@astryxdesign/core/locales/ru-RU.generated.js";
import { Theme } from "@astryxdesign/core/theme";
import { availableCombinations, rollDice } from "../web/game.js";
import { Frame, screens, views } from "./screens.jsx";
import { gameTheme } from "./theme.js";

const lobbies = [
  { id: 24, rounds: 3, players: ["Марина"] },
  { id: 31, rounds: 5, players: ["Алексей", "Ирина"] },
  { id: 42, rounds: 3, players: ["Анна", "Борис", "Лев"] },
];
const playerKey = "dice-poker-preview-player";
const messages = { "ru-RU": russianMessages };
const pageTitle = "main h1";
const root = createRoot(document.querySelector("#app"));
const emptyStats = () => ({ played: 0, won: 0, best: 0 });
const model = {
  player: sessionStorage.getItem(playerKey) ?? "",
  stats: emptyStats(),
  lobbies,
  room: undefined,
  match: undefined,
  activeMatch: undefined,
  showStateRetry: false,
};
let screen;
let timer;
let revision = 0;

function App({ screen, model, focus, revision }) {
  const frame = useRef(null);
  useLayoutEffect(() => {
    if (focus) frame.current.querySelector(focus)?.focus({ preventScroll: true });
  }, [focus, revision]);
  const Screen = views[screen];
  return (
    <InternationalizationProvider locale="ru-RU" messages={messages}>
      <Theme theme={gameTheme} mode="dark">
        <Frame screen={screen} player={model.player} ref={frame}>
          <Screen model={model} actions={actions} />
        </Frame>
      </Theme>
    </InternationalizationProvider>
  );
}

function render(focus) {
  root.render(<App screen={screen} model={{ ...model }} focus={focus} revision={++revision} />);
}

function navigate(target, replace = false) {
  const hash = "#" + target;
  if (replace || location.hash === hash) {
    if (replace) history.replaceState(null, "", hash);
    route();
  } else {
    location.hash = target;
  }
}

function newMatch(players, rounds) {
  return {
    players: players.map((name, index) => ({ name, points: 0, me: index === 0 })),
    rounds, round: 1, roll: 1, dice: [4, 4, 4, 2, 6],
    held: new Set(), rerolledDice: new Set(), result: null, phase: "playing",
  };
}

const matchScreens = {
  playing: "game-roll",
  result: "turn-result",
  opponent: "opponent-turn",
  finished: "match-results",
};

function exampleMatch(requested) {
  const example = newMatch([model.player || "Саша", "Марина"], 3);
  if (requested === "turn-result" || requested === "opponent-turn") {
    example.result = { name: "Тройка", points: 54 };
    example.players[0].points = 54;
    example.phase = requested === "turn-result" ? "result" : "opponent";
  }
  if (requested === "match-results") {
    example.phase = "finished";
    example.players[0].points = 120;
    example.players[1].points = 86;
  }
  return example;
}

function newRoom(rounds) {
  return { id: 57, rounds, players: [model.player || "Саша"], own: true };
}

function route() {
  clearTimeout(timer);
  const requested = location.hash.slice(1);
  screen = Object.hasOwn(views, requested) ? requested : "splash";
  if (screen === "lobby-room") model.room ??= newRoom(3);
  if (Object.values(matchScreens).includes(screen) || screen === "game-pick-combo") {
    const phase = model.match?.phase;
    if (screen !== matchScreens[phase] && !(phase === "playing" && screen === "game-pick-combo")) {
      model.match = exampleMatch(screen);
    }
    model.match.rerolledDice.clear();
  }
  document.title = `${screens[screen]} · Покер на костях`;
  render(requested && screen !== "splash" ? pageTitle : undefined);
  if (screen === "splash" && requested !== "splash") {
    timer = setTimeout(() => navigate(model.player ? "lobby-list" : "login", true), 600);
  }
  window.scrollTo(0, 0);
}

function resetSession(name) {
  Object.assign(model, { player: name, room: undefined, match: undefined, activeMatch: undefined });
}

function signIn(name) {
  if (model.player !== name) model.stats = emptyStats();
  resetSession(name);
  sessionStorage.setItem(playerKey, name);
  navigate("lobby-list");
}

function finishTurn(option) {
  const { match } = model;
  match.result = option;
  match.players[0].points += option.points;
  match.phase = "result";
  navigate("turn-result");
}

function advance() {
  const { match, activeMatch, stats } = model;
  for (const entry of match.players.slice(1)) {
    const option = availableCombinations(rollDice(), 1)[0];
    entry.points += option ? option.points : 0;
  }
  if (match.round === match.rounds) {
    match.phase = "finished";
    const total = match.players[0].points;
    if (match === activeMatch) {
      stats.played += 1;
      stats.best = Math.max(stats.best, total);
      if (match.players.every(entry => entry.points <= total)) stats.won += 1;
    }
  } else {
    match.round += 1;
    match.roll = 1;
    match.dice = rollDice();
    match.held.clear();
    match.phase = "playing";
  }
  navigate(matchScreens[match.phase]);
}

const actions = {
  signIn,
  logout() {
    sessionStorage.removeItem(playerKey);
    model.stats = emptyStats();
    resetSession("");
    navigate("login");
  },
  createRoom(rounds) {
    model.room = newRoom(rounds);
    navigate("lobby-room");
  },
  join(lobby) {
    model.room = { ...lobby, players: [...lobby.players, model.player || "Саша"], own: false };
    navigate("lobby-room");
  },
  addPlayer() {
    const { room } = model;
    const opponent = ["Марина", "Алексей"].find(name => !room.players.includes(name));
    room.players.push(opponent);
    render('[data-action="start"]');
  },
  leaveRoom() {
    model.room = undefined;
    navigate("lobby-list");
  },
  start() {
    const { room } = model;
    if (room.players.length < 2) return;
    const ownIndex = room.own ? 0 : room.players.length - 1;
    const opponents = room.players.filter((_, index) => index !== ownIndex);
    model.activeMatch = newMatch([room.players[ownIndex], ...opponents], room.rounds);
    model.match = model.activeMatch;
    model.room = undefined;
    navigate("game-roll");
  },
  hold(index) {
    const { match } = model;
    if (match.roll === 3) return;
    if (match.held.has(index)) match.held.delete(index);
    else match.held.add(index);
    render();
  },
  reroll() {
    const { match } = model;
    if (match.roll === 3 || match.held.size === 5) return;
    const next = rollDice();
    match.rerolledDice.clear();
    match.dice = match.dice.map((face, index) => {
      if (match.held.has(index)) return face;
      match.rerolledDice.add(index);
      return next[index];
    });
    match.roll += 1;
    render(match.roll < 3 ? '[data-action="reroll"]' : ".table .actions > *");
  },
  pickCombo(id) {
    const { match } = model;
    const option = availableCombinations(match.dice, match.roll).find(entry => entry.id === Number(id));
    if (option) finishTurn(option);
  },
  skip() {
    const { match } = model;
    if (match.roll === 3 && !availableCombinations(match.dice, match.roll).length) {
      finishTurn({ name: "Без комбинации", points: 0 });
    }
  },
  opponent() {
    model.match.phase = "opponent";
    navigate("opponent-turn");
  },
  advance,
  resumeMatch() {
    model.match = model.activeMatch;
    navigate(matchScreens[model.match.phase]);
  },
  leaveMatch() {
    if (model.match === model.activeMatch) model.activeMatch = undefined;
    model.match = undefined;
    navigate("lobby-list");
  },
  retry() {
    model.showStateRetry = true;
    render('.notice a[href="#lobby-list"]');
  },
};

window.addEventListener("hashchange", route);
route();
