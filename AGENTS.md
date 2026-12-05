# Agent notes

이 저장소에서 코드를 다루는 에이전트가 지킬 규칙이다. 사람과 충돌하면 저장소 문서(`docs/SPEC.md`, `docs/adr/`)를 먼저 고치고 코드를 맞춘다.

## Stack

- 목표 클라이언트: React, TypeScript, Vite, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`. [ADR 0001](docs/adr/0001-react-three-fiber.md).
- 서버: Node.js, Express, Socket.IO. 메시지 형식은 `shared/protocol.ts`. [ADR 0002](docs/adr/0002-socket-io.md).
- 승인 전 Three.js 프로토타입은 `feat/prototype-schematic-course` 에만 있다. `main` 으로 다시 넣지 않는다. 새 클라이언트는 목표 스택으로 `feat/` 에서 만든다. 서버를 다른 멀티플레이 프레임워크로 바꾸지 않는다.
- Node.js 20 이상. npm workspaces (`client`, `server`).

## Folders

| Path | Role |
| --- | --- |
| `client/` | 브라우저 앱 |
| `server/` | Socket.IO 방, 정적 파일(프로덕션) |
| `shared/` | 프로토콜과 홀·코스 데이터 |
| `references/purunsol/` | 회사 공식 사이트 원문·이미지 보관. 앱은 여기 경로를 직접 import 하지 않음 |
| `client/` assets | 게임에서 쓰는 로고·사진·문구. `references/` 에서 필요한 것만 최적화해 복사 |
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

- `main` 은 관례로 보호한다. 확인되고 소유자가 승인한 작업만 들어간다.
- `main` 에 직접 푸시하지 않는다. force-push 로 `main` 을 다시 쓰지 않는다. 에이전트도 푸시하지 않는다.
- 머지는 squash and merge 만 한다. 머지 커밋과 rebase merge 는 쓰지 않는다. PR 하나 = `main` 위의 커밋 하나이고, PR 제목이 그 커밋 메시지다.
- 에이전트는 PR 을 머지하지 않는다. 머지 버튼은 소유자만 누른다.
- 모든 작업은 `main` 에서 나온 `feat/`, `fix/`, `docs/`, `chore/` 브랜치에서 한다. 한 브랜치에 한 목적.
- PR 제목과 커밋은 Conventional Commits 다. 허용 타입은 `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`, `revert:` 이다. `merge:` 는 쓰지 않는다. 범위는 선택이다.
- 제목은 `.github/workflows/pr-title.yml` 이 검사한다. 이 검사는 워크플로가 `main` 에 있는 동안 열린 PR 에 적용된다.
- PR 은 하나. 의존이 있으면 스택하고 설명에 적는다. 승인 전에는 `main` 을 베이스로 두되, `main` 을 되돌리는 PR 이 열려 있으면 그 브랜치 위에 쌓아 승인되지 않은 코드를 다시 넣지 않는다.
- 시크릿, `.env`, 로그인 세션을 커밋하지 않는다.

## References

`references/purunsol/` 는 유진레저 푸른솔 포천 골프클럽의 공식 자료다. 이 프로젝트에서 허가된 사용이다. [ADR 0004](docs/adr/0004-reference-material.md).

- 공개 페이지의 사진, 로고, 약도, 페이지 원문을 보관한다. 로그인·회원·예약 계정 페이지는 열지 않는다.
- 로고, 사진, 문구는 클럽하우스, 표지, 텍스처, 안내 패널에 쓸 수 있다.
- 앱은 `references/` 를 직접 import 하지 않는다. 쓸 파일만 최적화해 클라이언트 에셋 폴더로 복사한다.
- Bruno Simon 포트폴리오의 에셋과 코드는 가져오지 않는다. [ADR 0005](docs/adr/0005-visual-style.md).

## When a decision changes

`docs/SPEC.md` 와 해당 ADR 을 같은 PR 에서 고친다. ADR 을 지우지 말고 status 를 바꾸거나 다음 번호로 대체 결정을 추가한다.
