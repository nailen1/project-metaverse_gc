# 0001. React Three Fiber, drei, Rapier, Vite, TypeScript

Date: 2026-12-06
Status: accepted

## Context

첫 클라이언트는 Vite + TypeScript + Three.js 로 직접 씬, 입력, 카메라를 짜 두었다. 이후 맵은 물리로 밀리는 장난감 세계가 되어야 하고, UI(로비, 채팅, 스코어카드)와 3D 가 한 앱 안에 있다.

## Decision

클라이언트 스택은 다음으로 고정한다.

- React + TypeScript
- Vite
- `@react-three/fiber`
- `@react-three/drei`
- `@react-three/rapier`

기존 Three.js 클라이언트는 `feat/` 브랜치에서 이 스택으로 옮긴다. 서버 언어와 프로세스는 이 결정의 범위 밖이다.

## Consequences

- 씬은 React 컴포넌트로 나눈다. 홀 데이터는 그대로 데이터로 두고 렌더링과 분리한다.
- 이동, 충돌, 넘어지는 소품은 Rapier 가 맡는다. 손수 만든 AABB 충돌은 플레이어 조작에서 뺀다.
- drei 는 텍스트, 환경, 카메라 보조에 쓴다. 외부 예제 씬을 통째로 가져오지 않는다.
- `main` 의 현재 코드는 아직 이 스택이 아니다. README 와 이 ADR 이 어긋나 있으면 ADR 과 `docs/SPEC.md` 가 목표 스택이다.
