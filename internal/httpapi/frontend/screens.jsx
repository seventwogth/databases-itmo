import { useId, useState } from "react";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Field } from "@astryxdesign/core/Field";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Spinner } from "@astryxdesign/core/Spinner";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav";
import { availableCombinations, rules } from "../web/game.js";

export const screens = {
  splash: "Автовход",
  login: "Вход",
  register: "Регистрация",
  profile: "Профиль",
  "create-lobby": "Создание лобби",
  "lobby-room": "Комната лобби",
  "lobby-list": "Список лобби",
  "game-roll": "Ваш ход",
  "game-pick-combo": "Выбор комбинации",
  "turn-result": "Результат хода",
  "opponent-turn": "Ход соперника",
  "match-results": "Итоги партии",
  rules: "Правила",
  states: "Состояния",
};

const pips = [[], [4], [2, 6], [2, 4, 6], [1, 2, 6, 7], [1, 2, 4, 6, 7], [1, 2, 3, 5, 6, 7]];
const rulesNav = ["rules", "Правила"];
const gameNav = [["lobby-list", "Лобби"], ["profile", "Профиль"], rulesNav];

function Die({ face, index, held, hold, rolled }) {
  const marks = pips[face].map(pip => <span key={pip} className={`pip pip-${pip}`} aria-hidden="true" />);
  if (index === undefined) return <span className="die" aria-hidden="true">{marks}</span>;
  const label = `Кость ${index + 1}, выпало ${face}`;
  const state = { "data-held": held || undefined, "data-rolled": rolled || undefined };
  if (!hold) return <span className="die" role="img" aria-label={held ? `${label}, закреплена` : label} {...state}>{marks}</span>;
  return (
    <button type="button" className="die" data-action="hold" data-value={index}
      aria-label={label} aria-pressed={held} onClick={() => hold(index)} {...state}>
      {marks}
    </button>
  );
}

export function Frame({ screen, player, children, ref }) {
  const auth = ["splash", "login", "register"].includes(screen);
  const narrow = ["profile", "create-lobby", "match-results"].includes(screen);
  const nav = auth ? [rulesNav] : gameNav;
  const home = player || !auth ? "#lobby-list" : "#login";
  return (
    <div className="frame" ref={ref}>
      <header className="masthead">
        <TopNav className="topbar" label="Основное меню"
          heading={<a className="brand" href={home}><Die face={5} />Покер на костях</a>}
          endContent={<div className="nav-links">
            {nav.map(([id, name]) => <TopNavItem key={id} href={`#${id}`} label={name} isSelected={screen === id} />)}
          </div>}
        />
      </header>
      <main key={screen} className={`page${auth ? " page--center" : ""}${narrow ? " page--narrow" : ""}`}>{children}</main>
      <footer className="footer">
        {screen !== "states" && <Link href="#states" color="secondary">Все экраны</Link>}
      </footer>
    </div>
  );
}

function Action({ variant = "primary", ...props }) {
  return <Button size="lg" variant={variant} {...props} />;
}

function PageHeading({ title, description, children }) {
  return (
    <header className="page-header">
      <div>
        <Heading level={1} type="display-3" tabIndex={-1}>{title}</Heading>
        {description && <Text as="p" color="secondary">{description}</Text>}
      </div>
      {children}
    </header>
  );
}

function Splash() {
  return (
    <section className="splash">
      <Die face={5} />
      <Heading level={1} type="display-3" tabIndex={-1}>Покер на костях</Heading>
      <Spinner size="sm" label="Проверяем вход…" />
      <Action label="Перейти ко входу" href="#login" variant="secondary" />
    </section>
  );
}

function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <div className="auth-visual" aria-hidden="true">
        <div className="auth-dice"><Die face={3} /><Die face={5} /><Die face={4} /></div>
      </div>
      <Card className="auth-card">{children}</Card>
    </div>
  );
}

function Credentials({ actions, register = false }) {
  const title = register ? "Регистрация" : "Вход";
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState(null);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = data.get("login").trim();
    const invalid = !name ? "login" : register && data.get("password") !== data.get("confirmation") ? "confirmation" : null;
    if (invalid) {
      setError(invalid);
      event.currentTarget.elements.namedItem(invalid).focus();
      return;
    }
    actions.signIn(name);
  }
  function status(field, message) {
    return error === field ? { type: "error", message } : undefined;
  }
  return (
    <AuthLayout>
      <div className="auth-heading">
        <Heading level={1} type="display-3" tabIndex={-1}>{title}</Heading>
        <Text as="p" color="secondary">Используйте вымышленные данные.</Text>
      </div>
      <form className="form" onSubmit={submit}>
        <TextInput label="Логин" htmlName="login" size="lg" value={login} onChange={setLogin}
          autoComplete="username" autoCapitalize="none" maxLength={64} isRequired required width="100%"
          status={status("login", "Введите логин.")} />
        <TextInput label="Пароль" htmlName="password" type="password" size="lg" value={password} onChange={setPassword}
          autoComplete={register ? "new-password" : "current-password"} maxLength={72} isRequired required width="100%" />
        {register && <TextInput label="Повторите пароль" htmlName="confirmation" type="password" size="lg"
          value={confirmation} onChange={setConfirmation} autoComplete="new-password" maxLength={72} isRequired required width="100%"
          status={status("confirmation", "Пароли не совпадают.")} />}
        <div className="form-actions">
          <Action type="submit" label={register ? "Зарегистрироваться" : "Войти"} width="100%" />
          {!register && <Action label="Войти в демо" variant="secondary" width="100%"
            data-action="demo" onClick={() => actions.signIn("Саша")} />}
        </div>
      </form>
      <div className="auth-links">
        {register ? <Link href="#login">Войти</Link> : <Link href="#register">Зарегистрироваться</Link>}
      </div>
    </AuthLayout>
  );
}

function Profile({ model, actions }) {
  const name = model.player || "Саша";
  const { played, won, best } = model.stats;
  const values = [["Партий сыграно", played], ["Побед", won], ["Лучший результат", best]];
  return (
    <>
      <PageHeading title="Профиль" />
      <Card className="stack">
        <div className="person">
          <Avatar name={name} size={48} alt="" />
          <Heading level={2}>{name}</Heading>
        </div>
        <dl className="stats">
          {values.map(([label, value]) => <div className="stat" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <div className="actions">
          <Action label="К списку лобби" href="#lobby-list" />
          <Action label="Выйти" variant="secondary" data-action="logout" onClick={actions.logout} />
        </div>
      </Card>
    </>
  );
}

function CreateLobby({ actions }) {
  const id = useId();
  function submit(event) {
    event.preventDefault();
    actions.createRoom(Number(new FormData(event.currentTarget).get("rounds")));
  }
  return (
    <>
      <PageHeading title="Создание лобби" />
      <Card>
        <form className="form" onSubmit={submit}>
          <Field label="Ходов на игрока" inputID={id} isRequired width="100%">
            <input className="round-input" id={id} name="rounds" type="number"
              min={1} max={2147483647} step={1} defaultValue={3} required />
          </Field>
          <div className="actions">
            <Action type="submit" label="Создать лобби" />
            <Action label="Отмена" href="#lobby-list" variant="secondary" />
          </div>
        </form>
      </Card>
    </>
  );
}

function LobbyList({ model, actions }) {
  return (
    <>
      <PageHeading title="Список лобби">
        <div className="actions">
          {model.room && <Action label="Вернуться в лобби" href="#lobby-room" variant="secondary" />}
          {model.activeMatch && <Action label="Вернуться к партии" variant="secondary"
            data-action="resume-match" onClick={actions.resumeMatch} />}
          <Action label="Создать лобби" href="#create-lobby" />
        </div>
      </PageHeading>
      <div className="lobbies">
        {model.lobbies.map(lobby => (
          <Card key={lobby.id} className="lobby">
            <Heading level={2}>Лобби №{lobby.id}</Heading>
            <div className="lobby-seats" role="img" aria-label={`В лобби: ${lobby.players.join(", ")}`}>
              {Array.from({ length: 4 }, (_, index) => {
                const name = lobby.players[index];
                return <span key={index} className="seat" data-occupied={Boolean(name)} title={name}>
                  {name && <Avatar name={name} size={36} alt="" aria-hidden="true" />}
                </span>;
              })}
            </div>
            <dl className="details">
              <div><dt>Игроки</dt><dd><Badge variant="blue" label={`${lobby.players.length}/4`} /></dd></div>
              <div><dt>Ходов на игрока</dt><dd>{lobby.rounds}</dd></div>
            </dl>
            <Action label="Присоединиться" variant="secondary" width="100%"
              data-action="join" data-value={lobby.id} onClick={() => actions.join(lobby)} />
          </Card>
        ))}
      </div>
    </>
  );
}

function LobbyRoom({ model, actions }) {
  const { room } = model;
  const canStart = room.players.length >= 2;
  return (
    <>
      <PageHeading title={`Лобби №${room.id}`} description={`Ходов на игрока — ${room.rounds}`} />
      <div className="columns">
        <Card>
          <div className="card-title">
            <Heading level={2}>Игроки</Heading>
            <Badge variant="blue" label={`${room.players.length}/4`} />
          </div>
          <ul className="rows">
            {room.players.map((name, index) => {
              const me = index === (room.own ? 0 : room.players.length - 1);
              return (
                <li className="row" key={index}>
                  <span className="person"><Avatar name={name} size={32} alt="" /><span>{name}{me && " (вы)"}</span></span>
                  {index === 0 && <Badge label="Создатель" />}
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="room-actions">
          {!canStart && <>
            <Text as="p" color="secondary">Для начала нужны минимум два игрока.</Text>
            <Action label="Добавить соперника" variant="secondary" data-action="add-player" onClick={actions.addPlayer} />
          </>}
          <Action label={room.own ? "Начать партию" : "Начать демопартию"} isDisabled={!canStart}
            data-action="start" onClick={actions.start} />
          <Action label="Покинуть лобби" variant="ghost" data-action="leave-room" onClick={actions.leaveRoom} />
        </Card>
      </div>
    </>
  );
}

function Scoreboard({ match }) {
  return (
    <Card>
      <Heading level={2} className="card-title">Счёт партии</Heading>
      <ul className="rows">
        {match.players.map((entry, index) => (
          <li className="row" key={index}>
            <span className="person"><Avatar name={entry.name} size={32} alt="" /><span>{entry.name}{entry.me && " (вы)"}</span></span>
            <strong className="number">{entry.points}</strong>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DiceTable({ match, options, actions }) {
  const canReroll = actions && match.roll < 3;
  const allHeld = match.held.size === 5;
  const hint = allHeld ? "Открепите хотя бы одну кость для переброса." : "Нажмите на кости, которые хотите оставить.";
  return (
    <Card className="table" role="region" aria-labelledby="dice-title">
      <div className="table-heading">
        <Heading id="dice-title" level={2}>Кости</Heading>
        <Badge className="roll-counter" variant="blue" aria-live="polite" label={`Бросок ${match.roll} из 3`} />
      </div>
      <div className="dice">
        {match.dice.map((face, index) => {
          const rolled = Boolean(actions) && match.rerolledDice.has(index);
          return <Die key={rolled ? `${index}-${match.roll}` : index} face={face} index={index}
            rolled={rolled} held={match.held.has(index)} hold={canReroll ? actions.hold : undefined} />;
        })}
      </div>
      {canReroll && <Text as="p" className="hold-hint" id="hold-hint" aria-live="polite">{hint}</Text>}
      {actions && <div className="actions">
        {canReroll && <Action label="Перебросить" variant={options.length ? "secondary" : "primary"}
          isDisabled={allHeld} data-action="reroll" onClick={actions.reroll} />}
        {!!options.length && <Action href="#game-pick-combo" label="Выбрать комбинацию" />}
        {!options.length && !canReroll && <Action label="Завершить ход с 0 очков" data-action="skip" onClick={actions.skip} />}
      </div>}
    </Card>
  );
}

function GameLayout({ title, match, description, aside, children }) {
  return (
    <>
      <PageHeading title={title} description={description} />
      <div className="columns game-columns">
        <div className="stack">{children}</div>
        <div className="stack">{aside}<Scoreboard match={match} /></div>
      </div>
    </>
  );
}

const turnDescription = match => `Ход ${match.round} из ${match.rounds}`;

function GameRoll({ model: { match }, actions }) {
  const options = availableCombinations(match.dice, match.roll);
  const combinations = (
    <Card>
      <Heading level={2} className="card-title">Доступные комбинации</Heading>
      {options.length ? <ul className="rows">
        {options.map(option => <li className="row" key={option.id}>
          <span>{option.name}</span><Badge variant="purple" label={`+${option.points}`} />
        </li>)}
      </ul> : <Text as="p" color="secondary">Комбинаций пока нет.</Text>}
    </Card>
  );
  return (
    <GameLayout title="Ваш ход" match={match} description={turnDescription(match)} aside={combinations}>
      <DiceTable match={match} options={options} actions={actions} />
    </GameLayout>
  );
}

function GamePickCombo({ model: { match }, actions }) {
  const options = availableCombinations(match.dice, match.roll);
  const [choice, setChoice] = useState(() => String(options[0]?.id ?? ""));
  function submit(event) {
    event.preventDefault();
    actions.pickCombo(choice);
  }
  const combinations = (
    <Card>
      {options.length ? <form className="form" onSubmit={submit}>
        <RadioList label="Доступные комбинации" isLabelHidden htmlName="combo" value={choice} onChange={setChoice} width="100%">
          {options.map(option => <RadioListItem key={option.id} value={String(option.id)} label={option.name}
            className="combo" endContent={<Badge variant="purple" label={`+${option.points}`} />} />)}
        </RadioList>
        <div className="actions">
          <Action type="submit" label="Завершить ход" />
          <Action href="#game-roll" label="К броску" variant="secondary" />
        </div>
      </form> : <div className="stack">
        <Text as="p">Доступных комбинаций нет.</Text>
        <div className="actions"><Action href="#game-roll" label="К броску" variant="secondary" /></div>
      </div>}
    </Card>
  );
  return (
    <GameLayout title="Выбор комбинации" match={match} description={turnDescription(match)} aside={combinations}>
      <DiceTable match={match} />
    </GameLayout>
  );
}

function TurnResult({ model: { match }, actions }) {
  const { result } = match;
  return (
    <GameLayout title="Результат хода" match={match}>
      <Card className="score-card">
        <Heading level={2}>{result.name}</Heading>
        <p className="score number">+{result.points}</p>
        <Action label="К ходу соперника" data-action="opponent" onClick={actions.opponent} />
      </Card>
    </GameLayout>
  );
}

function OpponentTurn({ model: { match }, actions }) {
  const message = match.players.length === 2 ? `Ходит ${match.players[1].name}.` : "Соперники делают свои ходы.";
  const next = match.round === match.rounds ? "К итогам партии" : "К следующему ходу";
  return (
    <GameLayout title="Ход соперника" match={match} description={turnDescription(match)}>
      <Card className="stack">
        <Banner status="info" title={message} role="status" />
        <div className="actions"><Action label={next} data-action="advance" onClick={actions.advance} /></div>
      </Card>
    </GameLayout>
  );
}

function MatchResults({ model: { match }, actions }) {
  const standings = [...match.players].sort((left, right) => right.points - left.points);
  const winners = standings.filter(entry => entry.points === standings[0].points);
  let place = 1;
  return (
    <>
      <PageHeading title="Итоги партии" />
      <Card className="stack">
        <Heading level={2}>{winners.length > 1 ? "Ничья" : `Победитель — ${standings[0].name}`}</Heading>
        <ol className="rows">
          {standings.map((entry, index) => {
            if (index > 0 && entry.points < standings[index - 1].points) place = index + 1;
            return <li className="row" key={index}>
              <span className="person"><Badge label={`${place}.`} />{entry.name}{entry.me && " (вы)"}</span>
              <strong className="number">{entry.points} очк.</strong>
            </li>;
          })}
        </ol>
        <div className="actions"><Action label="К списку лобби" data-action="leave-match" onClick={actions.leaveMatch} /></div>
      </Card>
    </>
  );
}

function RulesPage() {
  return (
    <>
      <PageHeading title="Правила игры" />
      <div className="reference-grid">
        <div className="stack rules-copy">
          <Card>
            <Heading level={2} className="card-title">Цель</Heading>
            <Text as="p">Играют от двух до четырёх человек. Побеждает игрок с наибольшим счётом за партию. При равенстве лидеры делят первое место.</Text>
          </Card>
          <Card>
            <Heading level={2} className="card-title">Ход</Heading>
            <Text as="p">Первый бросок пятью костями выполняется автоматически. Можно сделать ещё два броска. Зафиксируйте нужные кости и перебросьте остальные.</Text>
            <Text as="p">Выберите одну комбинацию на любом броске. Если после третьего броска комбинаций нет, за ход начисляется 0 очков.</Text>
          </Card>
          <Card>
            <Heading level={2} className="card-title">Подсчёт очков</Heading>
            <Text as="p">Сложите значения костей в комбинации и её бонус. На первом броске результат удваивается, кроме комбинации «Шанс».</Text>
          </Card>
        </div>
        <Card>
          <Heading level={2} className="card-title" id="rules-title">Комбинации</Heading>
          <table className="rules-table" aria-labelledby="rules-title">
            <thead><tr><th scope="col">Название</th><th scope="col">Условие</th><th scope="col">Бонус</th></tr></thead>
            <tbody>{rules.map(([name, description, base]) => <tr key={name}>
              <th scope="row">{name}</th><td>{description}</td><td className="number">+{base}</td>
            </tr>)}</tbody>
          </table>
        </Card>
      </div>
    </>
  );
}

function States({ model, actions }) {
  const names = { "game-roll": "Игра — бросок", rules: "Правила" };
  const restored = model.showStateRetry;
  return (
    <>
      <PageHeading title="Состояния интерфейса" />
      <div className="reference-grid">
        <Card>
          <Heading level={2} className="card-title">Экраны</Heading>
          <ul className="screen-links">
            {Object.entries(screens).filter(([id]) => id !== "states").map(([id, title]) => (
              <li key={id}><Link href={`#${id}`}>{names[id] ?? title}</Link></li>
            ))}
          </ul>
        </Card>
        <div className="stack">
          <Card className="stack">
            <Heading level={2}>Список лобби</Heading>
            <Banner status="info" title="Открытых лобби нет."
              endContent={<Button label="Создать лобби" href="#create-lobby" />} />
            <div className="loading"><Spinner size="sm" label="Загрузка лобби…" /></div>
            <Banner className="notice" status={restored ? "success" : "error"}
              title={<span role="status">{restored ? "Список лобби загружен." : "Не удалось загрузить лобби."}</span>}
              endContent={restored ? <Button label="К списку лобби" href="#lobby-list" /> :
                <Button label="Повторить" data-action="retry" onClick={actions.retry} />} />
          </Card>
          <Card className="stack">
            <Heading level={2}>Партия</Heading>
            <Banner status="warning" title="Лобби заполнено." />
            <Banner status="warning" title="Время хода истекло." />
            <Banner status="info" title="Сеанс завершён." endContent={<Button label="Войти" href="#login" />} />
          </Card>
        </div>
      </div>
    </>
  );
}

export const views = {
  splash: Splash,
  login: Credentials,
  register: props => <Credentials {...props} register />,
  profile: Profile,
  "create-lobby": CreateLobby,
  "lobby-list": LobbyList,
  "lobby-room": LobbyRoom,
  "game-roll": GameRoll,
  "game-pick-combo": GamePickCombo,
  "turn-result": TurnResult,
  "opponent-turn": OpponentTurn,
  "match-results": MatchResults,
  rules: RulesPage,
  states: States,
};
