# 0003. GitHub Flow and conventional commits

Date: 2026-12-06
Status: accepted

## Context

첫 작업은 한 브랜치에 앱, 참고 메모, 도식 코스가 함께 들어가 `main` 으로 합쳐졌다. 이후 변경은 짧게 나누고, 항상 배포 가능한 `main` 을 유지하려고 한다.

## Decision

GitHub Flow 를 쓴다.

- `main` 은 트렁크. 직접 푸시하지 않는다. 히스토리를 강제 푸시하거나 다시 쓰지 않는다.
- 작업 브랜치는 `feat/`, `fix/`, `docs/`, `chore/` 로 시작하고, 한 가지 목적만 담는다.
- 커밋 메시지는 Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- 브랜치마다 `main` 을 대상으로 한 PR 하나. 의존이 있으면 스택하고, PR 설명에 부모를 적는다.
- 리뷰 후 머지한다. 머지된 브랜치는 재사용하지 않는다.

## Consequences

- 스펙과 ADR 은 `docs/spec` 처럼 `docs/` 브랜치에 둔다.
- 클라이언트 이전과 코스 맵은 `feat/` 로 나누고, 이 문서 PR 이 필요하면 그 위에 스택한다.
- CI 가 생기면 install, typecheck, build 를 PR 에서 돌린다. 아직 `main` 에는 워크플로가 없다.
