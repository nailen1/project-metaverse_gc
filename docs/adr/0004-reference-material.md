# 0004. Company site material is archived and may be used in the app

Date: 2026-12-06
Status: accepted

## Context

이 저장소는 유진레저 푸른솔 포천 골프클럽의 공식 프로젝트다. [https://www.purunsol.co.kr/](https://www.purunsol.co.kr/) 와 [https://www.purunsol.co.kr/Mobile/](https://www.purunsol.co.kr/Mobile/) 의 글과 이미지는 회사 자료이고, 이 프로젝트에서 쓰도록 허가되어 있다.

맵을 만들려면 홀 안내, 시설 사진, 약도, 로고, 페이지 원문이 저장소 안에 있어야 한다. 로그인·회원·예약 계정 페이지는 공개 소개가 아니다.

## Decision

`references/purunsol/` 에 공개 페이지의 원문과 이미지를 보관한다.

- 안내 문구: Official material of 유진레저 푸른솔 포천 골프클럽, used with permission for this official project.
- 이미지는 `references/purunsol/images/<section>/` 에 원본 파일명으로 둔다.
- 페이지 원문은 `references/purunsol/pages/` 에 둔다.
- 각 파일의 출처 URL 은 `INDEX.md` 에 적는다.
- 회사 로고, 사진, 문구는 앱 안에서 써도 된다. 클럽하우스 로고, 표지, 텍스처, 안내 패널이 그 예다.
- 앱은 `references/` 를 직접 불러오지 않는다. 필요한 파일만 크기와 해상도를 맞춰 `client` 의 에셋 폴더로 복사한다.
- 로그인, 회원 정보 수정, 예약 조회처럼 계정이 필요한 페이지는 저장하지 않는다.

## Consequences

- 참고 보관과 런타임 에셋이 분리된다. 사이트 개편본을 통째로 번들에 넣지 않는다.
- 다른 회사 사이트(장성 클럽, 계열사, 날씨)는 이 보관에 넣지 않는다.
- 스타일 참고로 삼은 외부 작품의 에셋은 여전히 가져오지 않는다. [ADR 0005](0005-visual-style.md).
