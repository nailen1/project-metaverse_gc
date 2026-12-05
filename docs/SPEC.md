# Product spec

기준일: 2026-12-06. 결정이 바뀌면 이 문서와 `docs/adr/` 를 같이 고친다.

## Goal

`project-metaverse_gc` 는 브라우저에서 여러 사람이 같은 3D 공간에 들어가는 메타버스 웹 앱이다.

메인 맵은 유진레저 푸른솔 포천 골프클럽(푸른솔GC 포천)의 코스와 시설을 스타일화해서 재현한 것이다. 배치와 숫자의 1차 출처는 [https://www.purunsol.co.kr/](https://www.purunsol.co.kr/) 와 [https://www.purunsol.co.kr/Mobile/](https://www.purunsol.co.kr/Mobile/) 이고, 저장소에 옮겨 둔 사실 메모는 [`references/purunsol/`](../references/purunsol/INDEX.md) 이다. 공식 사이트에 없는 지형·동선만 다른 공개 자료로 보완한다.

## v1 features

- 입장 시 닉네임
- 입장 화면에서 골퍼 또는 골프 카트를 고르고, 클럽하우스 카트 존에서 런타임에 갈아탄다. [ADR 0006](adr/0006-player-modes.md)
- 실시간 멀티플레이어 동기화 (입장, 퇴장, 이동)
- 공유 텍스트 채팅
- 홀마다 3D 표지와 라벨
- 마운틴·밸리·레이크 27홀. 파와 티별 거리는 공개 스코어카드
- 클럽하우스와 연습장, 주차장, 카트 도로를 장난감 같은 저폴리 모델로 표현
- 플레이어는 클럽하우스 앞에서 시작

## Visual style

Bruno Simon 포트폴리오(bruno-simon.com)의 느낌이다. 장난감 같은 저폴리, 부드러운 음영, 구워 둔 듯한 조명과 부드러운 그림자, 고정된 사선 추적 카메라, 물리로 밀고 넘어뜨리는 상호작용, 통통 튀는 반응, 월드 안의 떠 있는 3D 글자, 짧은 마이크로 애니메이션.

그 사이트의 에셋과 코드는 쓰지 않는다. 형태와 셰이더는 이 프로젝트가 만든 것이다. 클럽 홈페이지의 로고, 사진, 문구는 회사 자료이므로 충실도를 위해 쓸 수 있다. 런타임에서는 `references/` 를 직접 불러오지 않고, 필요한 것만 최적화해 클라이언트 에셋으로 복사한다.

## Stack

결정된 클라이언트는 React, TypeScript, React Three Fiber, `@react-three/drei`, `@react-three/rapier`, Vite 이다. 서버는 Socket.IO 를 유지한다. 자세한 이유는 [ADR 0001](adr/0001-react-three-fiber.md), [ADR 0002](adr/0002-socket-io.md), [ADR 0005](adr/0005-visual-style.md), [ADR 0006](adr/0006-player-modes.md).

승인 전 도식 코스는 `feat/prototype-schematic-course` 에 보존되어 있고 `main` 의 확정 내용이 아니다. 이후 클라이언트는 `feat/` 브랜치에서 이 스택으로 만든다.

## Map accuracy

공개된 사실로 맞추는 것:

- 27홀, 세 코스 이름, 홀 순서, 파, 블랙·블루·화이트·레이디 거리
- 홀 공략 페이지에서 읽히는 해저드의 종류와 대략의 좌우 (워터, 벙커, 바위)
- 시설 이름: 클럽하우스(프런트, 식당, 연회, 사우나), 연습장, 주차장, 스타트하우스 등 공개 소개에 있는 것
- 주소와 찾아오는 길의 큰 방향

근사 또는 아직 모르는 것:

- 홀 중심선의 실제 꺾임, 그린 모양, 벙커 개수와 정확한 위치
- 표고. 공개 DEM 을 쓰기 전까지는 코스 성격(산, 계곡, 호수)에 맞춘 완만한 높이
- 클럽하우스 외관, 창문, 지붕 형태. 장난감 모델이며 실사 복제가 아님
- 카트 도로와 그늘집의 정확한 자리

정확도를 올리려면 공식 홀 도면, 측량, 수치 표고가 필요하다. 회사 자료는 보관소에 두고, 앱에 넣을 때는 에셋 폴더로 복사한다.

## Non-goals

- 실제 스코어 기록, 예약, 회원 로그인
- 보이스 채팅
- 골프 공 물리와 샷 시뮬레이션을 v1 완료 조건으로 두지 않음
- Bruno Simon 작품의 에셋·코드 복제
- 로그인·회원·예약 계정 페이지를 보관하거나 앱에 재현
- 모바일 조작을 완료 조건으로 두지 않음 (있으면 보너스)

## Open questions

- 보이스 채팅을 넣을 시점과 방식
- 모바일 지원 범위
- 배포 대상 (한 프로세스의 Node, 정적 호스팅 + 별도 소켓, 기타)
- 공개 자료만으로 맞출 수 있는 지도 정확도의 한계를 어디까지 제품에 밝힐지

## References

- 제품 규칙: [`AGENTS.md`](../AGENTS.md)
- 공식 자료 보관: [`references/purunsol/`](../references/purunsol/INDEX.md). 회사 자료이며 이 프로젝트에서 허가된 사용이다.
- 공식 사이트: [https://www.purunsol.co.kr/](https://www.purunsol.co.kr/), [https://www.purunsol.co.kr/Mobile/](https://www.purunsol.co.kr/Mobile/)
