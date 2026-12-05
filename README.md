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
- The local player is a Rapier ball that can push crates. The camera is a fixed angled follow shot.
- Remote avatars interpolate network poses. The socket events are unchanged.

## Run

Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173 twice with two nicknames.

- WASD or arrow keys, Shift to run
- Fixed diagonal camera
- Chat at the bottom. A bubble stays for a few seconds
- Scorecard button shows the three nines

```bash
npm run typecheck
npm run build && npm start
npm run smoke
```

`smoke` checks join, move, chat, and leave against the dev server.
