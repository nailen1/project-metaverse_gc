# 푸른솔 포천 · 함께 걷기

브라우저에서 여러 사람이 같이 걷는 3D 골프 코스입니다. 무대는 푸른솔GC 포천의 **도식**입니다. 마운틴, 밸리, 레이크 27홀의 파와 블랙 티 거리, 해저드 위치는 공개 스코어카드를 따르고, 동선과 나무, 클럽하우스 모양은 이 프로젝트가 걷기 좋게 새로 배치한 것입니다. 공식 사진과 약도는 넣지 않았습니다. 숫자와 출처는 [`references/purunsol/INDEX.md`](references/purunsol/INDEX.md)에 있습니다.

## 로컬 실행

Node.js 20 이상이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:5173](http://localhost:5173) 을 엽니다. 같은 주소로 창을 두 개 열고 서로 다른 닉네임으로 입장하면 상대 아바타가 보이고, 채팅이 양쪽과 말풍선에 나타납니다.

- 서버: [http://127.0.0.1:3001](http://127.0.0.1:3001) Socket.IO. 상태 확인은 `/health`
- 개발 중 클라이언트는 Vite가 소켓을 서버로 넘깁니다.

조작:

- `WASD` 또는 방향키로 이동, `Shift` 로 빨리 걷기
- 마우스를 드래그하거나 화면을 클릭해 포인터 잠금 후 시점을 돌립니다
- 터치 화면은 왼쪽 드래그로 이동, 오른쪽 드래그로 시점
- 채팅 입력 중에는 이동 키가 먹지 않습니다
- 스코어카드 버튼으로 세 코스의 거리를 봅니다
- 오른쪽 아래 미니맵에 나와 다른 사람이 점으로 표시됩니다

티 박스 가까이 가면 왼쪽 위에 그 홀의 파, 블랙 티 거리, 짧은 해저드 메모가 나옵니다.

한 프로세스로 실행하려면 클라이언트를 먼저 빌드합니다.

```bash
npm run build
npm start
```

[http://localhost:3001](http://localhost:3001) 에서 페이지와 소켓이 같이 열립니다. 포트는 `PORT` 로 바꿉니다.

타입 검사와 접속 테스트:

```bash
npm run typecheck
npm run dev   # 다른 터미널
npm run smoke
```

`smoke` 는 소켓 둘을 붙여 입장, 이동, 채팅, 퇴장을 확인합니다.

## 구성

| 경로 | 역할 |
| --- | --- |
| `client/` | Vite, TypeScript, Three.js. 코스, 아바타, 입력, 채팅 UI |
| `server/` | Socket.IO 방 하나. 입장, 위치, 채팅 |
| `shared/` | 메시지 형식과 홀 데이터 |
| `references/purunsol/` | 공개 페이지에서 옮긴 사실 메모 |

이후 붙이기 쉬운 자리:

- 보이스: `client/src/net/` 옆에 오디오 채널
- 방 나누기: 서버의 `ROOM` 을 로비에서 고르게
- 아바타 모델: `client/src/avatar/avatar.ts` 를 glTF로 교체
- 공 물리, 스코어 기록: 홀 데이터는 `shared/holes.ts`

## 배포

한 서버에 같이 두는 방법이 단순합니다. 정적 파일과 소켓을 같은 출처에서 제공합니다.

1. `npm install`
2. `npm run build`
3. `NODE_ENV=production PORT=3001 npm start`

Railway, Render, Fly.io 같은 Node 호스트에 이 명령을 넣으면 됩니다. 빌드 결과 `client/dist` 가 이미지 안에 있어야 합니다.

클라이언트를 다른 호스트에 둘 때는 빌드 전에 `VITE_SERVER_URL` 을 소켓 서버 주소로 지정합니다. 서버는 `CORS_ORIGIN` 에 그 출처를 넣습니다. 비우면 요청 출처를 반영합니다.

이 버전은 메모리에만 사람을 둡니다. 프로세스가 다시 시작되면 방이 비고, 여러 인스턴스는 서로를 보지 못합니다. 이용자가 늘면 Redis 어댑터와 방 이름을 붙이면 됩니다.

---

# Purunsol Pocheon · walk together

A browser space where several people walk a **schematic** of the Purunsol GC Pocheon golf club. Par and black-tee meters for the Mountain, Valley, and Lake nines follow the public scorecard. The routing, trees, and clubhouse are laid out for walking in this project. Official photos and route drawings are not included. Facts and sources live in [`references/purunsol/INDEX.md`](references/purunsol/INDEX.md).

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Open that URL twice, pick two nicknames, and each window shows the other avatar. Chat shows in the panel and in a bubble over the speaker.

- Realtime server: Socket.IO on [http://127.0.0.1:3001](http://127.0.0.1:3001). `GET /health` reports the player count.
- Vite proxies `/socket.io` to that server during development.

Controls:

- `WASD` or arrow keys. `Shift` walks faster.
- Drag the mouse, or click the view to lock the pointer and look around.
- On a touch screen, drag the left side to move and the right side to look.
- Keys do not move you while the chat field is focused.
- The scorecard button lists all three nines.
- The minimap marks you and everyone else.

Standing on a tee shows that hole's par, black-tee distance, and a short hazard note.

Single process:

```bash
npm run build
npm start
```

Then open [http://localhost:3001](http://localhost:3001). Override the port with `PORT`.

Checks:

```bash
npm run typecheck
npm run dev   # separate terminal
npm run smoke
```

`smoke` connects two sockets and checks join, movement, chat, and leave.

## Layout

| Path | Role |
| --- | --- |
| `client/` | Vite, TypeScript, Three.js. Course, avatars, input, chat |
| `server/` | One Socket.IO room for presence, poses, and chat |
| `shared/` | Message types and hole facts |
| `references/purunsol/` | Factual notes taken from the public club pages |

Places meant for later features:

- Voice next to `client/src/net/`
- More rooms by choosing the server `ROOM` from the lobby
- Custom avatars by replacing the capsule in `client/src/avatar/avatar.ts` with a glTF
- Ball physics or scoring on top of `shared/holes.ts`

## Deploy

The simple host is one Node process serving the static client and the socket on the same origin.

1. `npm install`
2. `npm run build`
3. `NODE_ENV=production PORT=3001 npm start`

That command fits a Node host such as Railway, Render, or Fly.io. The image needs `client/dist`.

To host the client elsewhere, set `VITE_SERVER_URL` to the socket origin before `npm run build`, and set `CORS_ORIGIN` on the server to that site. If `CORS_ORIGIN` is unset, the server reflects the request origin.

Presence is in memory. A restart clears the room, and two server processes do not share players. A Socket.IO Redis adapter is the usual next step if you run more than one process.
