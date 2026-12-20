# CLAUDE.md

졸업생 특강(1·2일차) 강의용 웹페이지 프로젝트.

## 파일 구조

- `index.html` — 1일차 페이지
- `day2.html` — 2일차 페이지 (index.html과 CSS·JS 공유)
- `padong-app/` — 파동 App 퍼블리싱 결과물 (1일차 '이미지를 코딩으로 구현'에 iframe으로 들어감, 자체 CSS·JS 사용)
- `css/style.css` — 스타일 (강의 페이지 CSS는 이 파일에서만 수정)
- `js/main.js` — 동작
- `images/` — 페이지에 쓰는 이미지 (`images/wishtag/`, `images/side/`, `images/company/`, `images/padong/` 등 주제별 폴더)

## 이미지 관리 규칙

- 캡처나 이미지 작업을 마치면, 결과를 확인한 뒤 **페이지에서 쓰지 않는 이미지는 삭제**한다.
- "쓰는 이미지"는 `index.html`, `day2.html`, `css/style.css`에서 경로로 참조하는 파일이다. 삭제하기 전에 세 파일에서 파일명을 검색해 실제로 참조되지 않는지 확인한다.
- 무엇을 삭제했는지 사용자에게 목록으로 알린다.
- 작업용 폴더(`.playwright-mcp/` 등)는 그대로 두어도 된다.
