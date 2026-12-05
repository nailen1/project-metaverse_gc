# Contributing

`main` 에는 확인되고 소유자가 승인한 작업만 둔다.

## Branches

- `main` 은 관례로 보호된다. 직접 푸시하지 않고, 히스토리를 다시 쓰지 않는다.
- 작업은 `main` 에서 갈라진 짧은 브랜치에서 한다.
- 접두사: `feat/`, `fix/`, `docs/`, `chore/`. 한 브랜치에 한 가지 변경.
- 브랜치마다 PR 하나. 앞선 PR 이 필요하면 그 브랜치 위에 스택하고, 설명에 부모 PR 을 적는다.
- 머지는 소유자만 한다. 에이전트를 포함한 작성자는 자기 PR 을 머지하지 않고, `main` 에 푸시하지 않는다.
- 승인되지 않은 실험은 `main` 에 두지 않는다. 도식 프로토타입은 `feat/prototype-schematic-course` 에 보존되어 있다.

## Commits

Conventional Commits 만 쓴다. `main` 에는 squash merge 만 하므로, PR 제목이 그 커밋 메시지다.

- `feat:` 기능
- `fix:` 버그
- `docs:` 문서
- `chore:` 툴링과 정리
- `refactor:` 동작은 같고 구조만 바꿈
- `test:` 테스트
- `ci:` 워크플로
- `revert:` 되돌리기

`merge:` 는 쓰지 않는다. 범위는 선택이다 (`feat(client): ...`).

## Merge

- Squash and merge 만 한다. 머지 커밋과 rebase merge 는 쓰지 않는다.
- PR 하나 = `main` 위의 커밋 하나. PR 제목이 그 메시지다.
- 제목 형식은 `.github/workflows/pr-title.yml` 이 검사한다. 워크플로는 `main` 에 있는 파일을 기준으로 돌아가므로, 이 문서가 `main` 에 들어간 다음 PR 부터 막힌다.
- 머지는 소유자가 한다. 에이전트는 머지 버튼을 누르지 않고 `main` 에 푸시하지 않는다.

## Checks

```bash
npm install
npm run typecheck
npm run dev
npm run smoke
```

UI 와 씬을 바꾼 PR 은 브라우저에서 입장, 이동, 두 세션 채팅을 확인한다.

## References

`references/purunsol/` 는 유진레저 푸른솔 포천 골프클럽 공식 자료이며, 이 프로젝트에서 허가된 사용이다. 앱에 쓸 로고·사진·문구는 그 폴더를 직접 참조하지 말고 클라이언트 에셋으로 복사한다. 결정 기록은 `docs/adr/` 이다.
