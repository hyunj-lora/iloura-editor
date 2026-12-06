# 우먼핏 2026 마지막 모집 · 캐러셀 편집기

1080×1350 스토리 라벨형 캐러셀 11장을 브라우저에서 직접 고치고 PNG로 내려받는 편집기.
원본 제작 스크립트는 `downloads/womanfit_carousel_2026_12_v2/make_slides.py` (PIL)이고,
이 편집기는 같은 결과를 Canvas로 재현합니다.

- 주소: https://hyunj-lora.github.io/iloura-editor/womanfit-2026/
- 구성: `index.html`(화면·스타일), `app.js`(Canvas 렌더·PNG/ZIP 내보내기), `data.js`(11장 프리셋), `photos/`(배경 사진 13장 + `thumbs/`), `fonts/`(Pretendard 서브셋 woff2)
- 고친 내용은 브라우저 localStorage에, 올린 사진은 IndexedDB에 저장됩니다. 서버로는 아무것도 보내지 않습니다.
- 라벨 규격: 흰 라벨 `rgba(255,255,255,.96)` + `#111`, 딥그린 라벨 `rgba(24,56,45,.969)` + 흰색,
  모서리 8px, 좌우 여백 20px, 세로 여백 10px, 줄 간격 12px, 왼쪽 시작 62px(줄마다 오프셋), 상단 70px / 하단 62px.
- 내보내기: 현재 장 `womanfit-2026-NN.png`, 전체 11장 `womanfit-2026-carousel-YYYYMMDD.zip`(무압축 store ZIP).
- 사진만 저장: `올린 사진 저장`(현재 장 배경 사진만, 글씨·라벨 없음) · `전체 11장 사진 ZIP`. 파일명 `womanfit-2026-photo-NN.jpg`.
  프리셋 사진은 `photos/` 원본 파일 그대로, 올려서 바꾼 사진은 올린 원본 파일 그대로 내려받습니다(원본은 IndexedDB에 함께 보관, 공간이 모자라면 압축본).
  아이폰·아이패드는 공유 시트('사진에 저장')로, 그 밖에는 일반 다운로드로 저장됩니다.

프리셋 문구를 바꾸려면 `data.js`의 `SLIDES`를 고치고, 그 장의 저장값이 남아 있는 브라우저에서는
`이 장 초기화`를 눌러야 새 프리셋이 보입니다.
