# Contributing

`main` 에는 확인되고 소유자가 승인한 작업만 둔다.

## Branches

- `main` 은 관례로 보호된다. 직접 푸시하지 않고, 히스토리를 다시 쓰지 않는다.
- 작업은 `main` 에서 갈라진 짧은 브랜치에서 한다.
- 접두사: `feat/`, `fix/`, `docs/`, `chore/`. 한 브랜치에 한 가지 변경.
- 브랜치마다 PR 하나. 앞선 PR 이 필요하면 그 브랜치 위에 스택하고, 설명에 부모 PR 을 적는다.
- 머지는 소유자가 한다. 에이전트를 포함해 작성자가 자기 PR 을 머지하지 않는다.
- 승인되지 않은 실험은 `main` 에 두지 않는다. 도식 프로토타입은 `feat/prototype-schematic-course` 에 보존되어 있다.

## Commits

Conventional Commits 를 쓴다.

- `feat:` 기능
- `fix:` 버그
- `docs:` 문서
- `chore:` 툴링, 되돌리기, 정리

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
