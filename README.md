# 푸른솔 포천 · 함께 걷기

브라우저에서 여러 사람이 같이 움직이는 3D 골프 코스입니다. 이 브랜치는 승인 전 도식 프로토타입을 React Three Fiber 로 옮긴 것입니다. 홀 배치와 파·거리는 그대로 도식이고, 플레이어와 넘어지는 소품만 물리로 움직입니다.

English: a shared schematic walk of Purunsol Pocheon. The previous client drew the scene with Three.js directly. This branch uses React, React Three Fiber, drei, and Rapier. The server is still Socket.IO.

## Stack

- Client: React, TypeScript, Vite, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`
- Server: Node.js, Express, Socket.IO
- Shared messages: `shared/protocol.ts`

What changed from the Three.js client:

- The page, lobby, chat, roster, and scorecard are React.
- The course group is still the schematic generator, mounted in a Fiber scene.
- The local player is either a capsule golfer (walk, run, jump) or an arcade golf cart with bouncy wheels. Both can shove cones, buckets, and the flag. The camera is a fixed angled follow shot.
- The lobby picks the mode. Near the clubhouse cart pad, `E` or the button gets in or out.
- Remote players interpolate network poses and show the same mode.
- Join and move send `mode`: `walk` or `cart`. A message without `mode` stays a walker, so the smoke client still connects.

## Run

Node.js 20 or newer. One command starts the Socket.IO server and the Vite client together:

```bash
npm install
npm run dev
```

That runs:

| Process | Command | Address |
| --- | --- | --- |
| Socket.IO server | `npm run dev -w server` | `http://127.0.0.1:3001` (`PORT`, default 3001). `GET /health` |
| Vite client | `npm run dev -w client` | `http://0.0.0.0:5173` (port 5173). Proxies `/socket.io` to the server |

On this machine, open http://127.0.0.1:5173 twice with two nicknames. The browser only talks to port 5173. Vite forwards the socket to port 3001, so a phone does not open 3001.

Phone on the same Wi-Fi (Safari or Chrome): open `http://<this-machine-lan-ip>:5173`. Vite listens on `0.0.0.0`, so the LAN address works. Example: `http://192.168.0.20:5173`.

- Desktop golfer: WASD or arrows, Shift to run, Space to jump
- Desktop cart: W/S accelerate, A/D steer, Space to hop
- `E` near the cart pad switches mode. The same button is on screen when you are close.
- Phone: left stick to move (push it to the edge to run). Drag the rest of the screen to orbit the angled camera.
- Chat at the bottom. A bubble stays for a few seconds.
- Scorecard button shows the three nines.

Run the processes separately if you need to:

```bash
npm run dev -w server
npm run dev -w client
```

Checks and production (one process serves the built client and the socket on port 3001):

```bash
npm run typecheck
npm run build && npm start
npm run smoke
```

`npm start` sets `NODE_ENV=production`. Open `http://<lan-ip>:3001` on a phone after the build. `smoke` checks join, move, chat, and leave against the dev server on port 3001.
