import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { COURSES, courseInfo, holesFor, type CourseId } from "../../shared/holes.ts";
import type { ChatPayload, PlayerState } from "../../shared/protocol.ts";
import { PlayerInput, useCoarsePointer } from "./input/PlayerInput.tsx";
import { Connection } from "./net/connection.ts";
import { CART_PAD, pose } from "./pose.ts";
import { bindMove, Scene, type MoveKeys } from "./world/Scene.tsx";
import type { PlayerMode } from "../../shared/protocol.ts";

interface Line {
  id: string;
  kind: "sys" | "chat";
  nickname?: string;
  color?: string;
  text: string;
}

export function App() {
  const net = useMemo(() => new Connection(), []);
  const keys = useRef<MoveKeys>({ x: 0, z: 0, run: false, jump: false, interact: false });
  const [self, setSelf] = useState<PlayerState | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [error, setError] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [bubbles, setBubbles] = useState<Record<string, string>>({});
  const [card, setCard] = useState(false);
  const [place, setPlace] = useState("클럽하우스 광장");
  const [nearCart, setNearCart] = useState(false);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const phone = useCoarsePointer();

  useEffect(() => {
    bindMove((state) => net.move(state));
    net.onError = setError;
    net.onWelcome = (welcome) => {
      setError("");
      setSelf(welcome.self);
      setPlayers(welcome.players);
      pose.x = welcome.self.x;
      pose.z = welcome.self.z;
      pose.mode = welcome.self.mode;
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      push(`${welcome.self.nickname} 님, 광장에 입장했습니다.`, "sys");
    };
    net.onJoin = (player) => {
      setPlayers(net.players);
      push(`${player.nickname} 님이 들어왔습니다.`, "sys");
    };
    net.onLeave = () => {
      setPlayers(net.players);
      push("누군가 광장을 떠났습니다.", "sys");
    };
    net.onMove = () => setPlayers([...net.players]);
    net.onSnapshot = () => setPlayers([...net.players]);
    net.onChat = (message) => {
      push(message.text, "chat", message);
      setBubbles((prev) => ({ ...prev, [message.playerId]: message.text }));
      window.setTimeout(() => {
        setBubbles((prev) => {
          if (prev[message.playerId] !== message.text) return prev;
          const next = { ...prev };
          delete next[message.playerId];
          return next;
        });
      }, 5000);
    };
    return () => {
      bindMove(null);
    };

    function push(text: string, kind: Line["kind"], message?: ChatPayload) {
      setLines((prev) => [
        ...prev.slice(-40),
        {
          id: message?.id ?? `${kind}-${Date.now()}-${prev.length}`,
          kind,
          text,
          nickname: message?.nickname,
          color: message?.color,
        },
      ]);
    }
  }, [net]);

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight);
  }, [lines]);

  useEffect(() => {
    if (!self) return;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const near = Math.hypot(pose.x, pose.z - 20) < 18 ? "클럽하우스 광장" : "코스";
      setPlace((prev) => (prev === near ? prev : near));
      const byCart = Math.hypot(pose.x - CART_PAD.x, pose.z - CART_PAD.z) < CART_PAD.radius;
      setNearCart((prev) => (prev === byCart ? prev : byCart));
      const canvas = mapRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      drawMap(ctx, canvas.width, canvas.height, players, net.selfId);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [self, players, net]);

  const setMode = (mode: PlayerMode) => {
    pose.mode = mode;
    net.move({ x: pose.x, y: 0, z: pose.z, ry: pose.ry, walking: false, mode });
    setSelf((current) => (current && current.mode !== mode ? { ...current, mode } : current));
  };

  const others = players.filter((player) => player.id !== self?.id);

  return (
    <>
      {self ? (
        <Canvas
          shadows={!phone}
          dpr={phone ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [16, 12, 36], fov: phone ? 54 : 48, near: 0.1, far: phone ? 420 : 600 }}
          gl={{ antialias: !phone, powerPreference: "high-performance", stencil: false }}
        >
          <Scene self={self} others={others} bubbles={bubbles} keys={keys} onMode={setMode} />
        </Canvas>
      ) : null}
      <form
        id="lobby"
        hidden={self !== null}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const nickname = String(data.get("nick") ?? "");
          const mode = data.get("mode") === "cart" ? "cart" : "walk";
          setError("");
          net.join(nickname, mode);
        }}
      >
        <div>
          <h1>푸른솔 포천</h1>
          <p>닉네임을 고르고, 골퍼로 걷거나 카트를 타고 들어갑니다. 클럽하우스 카트 존에서 E 로 타고 내립니다.</p>
          <label>
            닉네임
            <input id="nick" name="nick" maxLength={16} required autoFocus />
          </label>
          <fieldset>
            <legend>조종</legend>
            <label><input type="radio" name="mode" value="walk" defaultChecked /> 골퍼</label>
            <label><input type="radio" name="mode" value="cart" /> 골프 카트</label>
          </fieldset>
          <button type="submit">입장</button>
          <p id="join-error">{error}</p>
        </div>
      </form>
      <section id="hud" hidden={self === null}>
        <div>
          <strong id="place">{place}</strong>
          <p id="hint">
            {phone
              ? "왼쪽 스틱 이동 · 화면을 밀어 카메라"
              : self?.mode === "cart"
                ? "W/S 가속 · A/D 조향 · Space 점프 · 카트 존에서 E"
                : "WASD 이동 · Shift 달리기 · Space 점프 · 카트 존에서 E"}
          </p>
          <button
            id="mode-button"
            type="button"
            hidden={!nearCart}
            onClick={() => setMode(self?.mode === "cart" ? "walk" : "cart")}
          >
            {self?.mode === "cart" ? "카트에서 내리기" : "카트 타기"}
          </button>
        </div>
        <div id="roster-wrap">
          <div id="count">접속 {players.length}</div>
          <ul id="roster">
            {players.map((player) => (
              <li key={player.id} data-mode={player.mode}>
                <span className="swatch" style={{ background: player.color }} />
                {player.nickname}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <button id="card-button" type="button" hidden={self === null} onClick={() => setCard((open) => !open)}>
        스코어카드
      </button>
      <section id="scorecard" hidden={!card}>
        <header>
          <strong>27홀</strong>
          <button id="card-close" type="button" onClick={() => setCard(false)}>닫기</button>
        </header>
        <div id="card-body">
          {COURSES.map((course) => (
            <ScoreTable key={course.id} course={course.id} />
          ))}
        </div>
      </section>
      <form
        id="chat-form"
        hidden={self === null}
        onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem("text");
          if (!(input instanceof HTMLInputElement)) return;
          const text = input.value.trim();
          if (!text) return;
          net.chat(text);
          input.value = "";
        }}
      >
        <ol id="messages" ref={listRef}>
          {lines.map((line) => (
            <li key={line.id} className={line.kind === "sys" ? "sys" : undefined}>
              {line.kind === "chat" ? <b style={{ color: line.color }}>{line.nickname} </b> : null}
              {line.text}
            </li>
          ))}
        </ol>
        <input id="chat-input" name="text" maxLength={120} placeholder="채팅" autoComplete="off" />
      </form>
      <canvas id="minimap" width={180} height={180} ref={mapRef} hidden={self === null} />
      <PlayerInput keys={keys} active={self !== null} />
    </>
  );
}

function ScoreTable({ course }: { course: CourseId }) {
  const info = courseInfo(course);
  return (
    <>
      <h3>{info.name} · {info.blurb}</h3>
      <table>
        <tbody>
          <tr>
            {["홀", "파", "블랙", "블루", "화이트", "레이디"].map((label) => <th key={label}>{label}</th>)}
          </tr>
          {holesFor(course).map((fact) => (
            <tr key={fact.hole}>
              {[fact.hole, fact.par, fact.black, fact.blue, fact.white, fact.lady].map((value, index) => (
                <td key={index}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function drawMap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  players: PlayerState[],
  selfId: string,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(16, 42, 32, 0.92)";
  ctx.fillRect(0, 0, width, height);
  const project = (px: number, pz: number) => ({
    x: width / 2 + px * 0.35,
    y: height / 2 + pz * 0.35,
  });
  for (const player of players) {
    const point = project(player.id === selfId ? pose.x : player.x, player.id === selfId ? pose.z : player.z);
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, player.id === selfId ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
}
