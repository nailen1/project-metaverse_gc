# Agent notes

이 저장소에서 코드를 다루는 에이전트가 지킬 규칙이다. 사람과 충돌하면 저장소 문서(`docs/SPEC.md`, `docs/adr/`)를 먼저 고치고 코드를 맞춘다.

## Stack

- 목표 클라이언트: React, TypeScript, Vite, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`. [ADR 0001](docs/adr/0001-react-three-fiber.md).
- 서버: Node.js, Express, Socket.IO. 메시지 형식은 `shared/protocol.ts`. [ADR 0002](docs/adr/0002-socket-io.md).
- `main` 의 클라이언트는 아직 Three.js 직접 사용이다. 새 클라이언트 작업은 목표 스택으로 옮기는 쪽에서 한다. 서버를 다른 멀티플레이 프레임워크로 바꾸지 않는다.
- Node.js 20 이상. npm workspaces (`client`, `server`).

## Folders

| Path | Role |
| --- | --- |
| `client/` | 브라우저 앱 |
| `server/` | Socket.IO 방, 정적 파일(프로덕션) |
| `shared/` | 프로토콜과 홀·코스 데이터 |
| `references/purunsol/` | 공식 사이트에서 옮긴 사실 메모. 앱에 넣지 않음 |
| `docs/SPEC.md` | 제품 목표, 범위, 열린 질문 |
| `docs/adr/` | 결정 기록 |
| `scripts/smoke.mjs` | 소켓 둘의 입장·이동·채팅·퇴장 |

홀 숫자와 코스 id 는 `shared/` 에 둔다. 씬 컴포넌트는 그 데이터를 읽어 그린다.

## Run and test

```bash
npm install
npm run dev          # client http://localhost:5173 , server http://127.0.0.1:3001
npm run typecheck
npm run smoke        # dev 서버가 떠 있어야 함
npm run build && npm start
```

UI 나 씬을 바꾸면 브라우저에서 입장, 이동, 다른 세션과의 채팅까지 확인한다. 헤드리스 스모크만으로 화면 변경을 끝내지 않는다.

## Git

[ADR 0003](docs/adr/0003-github-flow.md).

- `main` 에 직접 푸시하지 않는다. force-push 로 `main` 을 다시 쓰지 않는다.
- 브랜치 접두사: `feat/`, `fix/`, `docs/`, `chore/`. 한 브랜치에 한 목적.
- 커밋: `feat:`, `fix:`, `docs:`, `chore:`.
- PR 은 `main` 대상 하나. 의존이 있으면 스택하고 설명에 적는다.
- 시크릿, `.env`, 로그인 세션을 커밋하지 않는다.

## References

`references/purunsol/` 는 내부 사실 메모다. [ADR 0004](docs/adr/0004-reference-material.md).

- 사진, 로고, 약도, 페이지 원문을 받지 말고 커밋하지 않는다.
- 클라이언트 import, 텍스처, UI 이미지로 쓰지 않는다.
- 맵에 필요한 새 사실은 짧은 문장과 출처 URL 로만 추가한다.
- 인게임 모델과 글은 여기서 새로 만든다. [ADR 0005](docs/adr/0005-visual-style.md).

## When a decision changes

`docs/SPEC.md` 와 해당 ADR 을 같은 PR 에서 고친다. ADR 을 지우지 말고 status 를 바꾸거나 다음 번호로 대체 결정을 추가한다.
