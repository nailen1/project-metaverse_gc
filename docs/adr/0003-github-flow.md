# 0003. GitHub Flow and conventional commits

Date: 2026-12-06
Status: accepted

## Context

첫 작업은 한 브랜치에 앱, 참고 메모, 도식 코스가 함께 들어가 `main` 으로 합쳐졌다. 이후 변경은 짧게 나누고, 항상 배포 가능한 `main` 을 유지하려고 한다.

## Decision

GitHub Flow 를 쓴다.

- `main` 은 트렁크이고 관례로 보호한다. 확인되고 소유자가 승인한 PR 만 머지된다.
- 직접 푸시하지 않는다. 히스토리를 강제 푸시하거나 다시 쓰지 않는다.
- 에이전트는 자기 PR 을 머지하지 않고 `main` 에 푸시하지 않는다. 머지는 소유자만 한다.
- 작업 브랜치는 `main` 에서 나온 `feat/`, `fix/`, `docs/`, `chore/` 이고, 한 가지 목적만 담는다.
- `main` 으로의 머지는 squash and merge 만 한다. PR 하나 = 커밋 하나이고, PR 제목이 그 메시지다.
- 제목과 커밋은 Conventional Commits 다. 타입은 `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `revert` 만 허용한다. `merge` 는 쓰지 않는다.
- 브랜치마다 PR 하나. 의존이 있으면 스택하고, PR 설명에 부모를 적는다.
- 머지된 브랜치는 재사용하지 않는다.

## Consequences

- 승인 전인 프로토타입을 `main` 에 다시 넣지 않는다. 보존 브랜치는 `feat/prototype-schematic-course` (`226a440`).
- 스펙과 ADR 은 `docs/` 브랜치에 둔다. 클라이언트 작업은 `feat/` 다.
- PR 제목은 `.github/workflows/pr-title.yml` 이 검사한다. 워크플로는 `main` 의 파일을 쓰므로, 이 브랜치가 `main` 에 들어간 다음부터 열린 PR 에 적용된다.
