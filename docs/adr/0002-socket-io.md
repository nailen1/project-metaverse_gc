# 0002. Socket.IO for multiplayer and chat

Date: 2026-12-06
Status: accepted

## Context

v1 은 한 공간에서 입장, 퇴장, 위치, 텍스트 채팅을 나눠야 한다. 서버는 이미 Express + Socket.IO 이고, 방 이름은 `purunsol`, 접속 상태는 메모리에만 있다.

## Decision

멀티플레이어와 채팅 전송은 Socket.IO 를 유지한다. 메시지 형태는 `shared/protocol.ts` 에 둔다. 클라이언트가 React Three Fiber 로 바뀌어도 이 프로토콜을 먼저 재사용한다.

보이스, 영속 저장, 여러 방은 이 결정에 포함하지 않는다.

## Consequences

- 개발 중 Vite 가 `/socket.io` 를 서버로 넘긴다. 프로덕션은 서버가 `client/dist` 를 같이 연다.
- 위치 보간과 채팅 표시는 클라이언트 책임이다. 서버는 닉네임 정리, 이동 범위, 채팅 길이, 주기적 스냅샷을 맡는다.
- 서버를 바꿀 강한 이유(방 규모, 권한, 보이스)가 생기기 전에는 Colyseus 나 다른 스택으로 갈아타지 않는다.
