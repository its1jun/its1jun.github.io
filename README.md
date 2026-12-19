# its1jun.github.io

## 구조

```
index.html          틀 (페이지 자리 + 컴포넌트 슬롯)
js/main.js          시작점
js/config.js        페이지 등록
js/core/            로더, 라우터
css/                공통 변수, 애니메이션
components/이름/    화면에 계속 남는 기능 (이름.html / .css / .js)
pages/이름/         #이름 으로 바뀌는 화면 (이름.html, 선택: .css / .js)
data/               JSON 데이터
assets/             audio, images, videos
```

## 페이지 추가

1. `pages/about/about.html` 을 만든다.
2. `js/config.js` 의 `PAGES` 에 `about: { title: "소개" },` 를 추가한다.
3. `<a href="#about">` 으로 연결한다.

전용 CSS/JS 가 필요하면 `about.css`, `about.js` 를 만들고 `css: true, js: true` 를 적는다.

```js
export function mount(root) {
  const timer = setInterval(() => {}, 1000);
  return () => clearInterval(timer);   // 페이지를 떠날 때 정리
}
```

- 페이지 CSS 는 다른 곳에 번지지 않도록 `.page-about` 같은 클래스 아래에 쓴다.
- 요소는 `root.querySelector()` 로 찾는다.

## 컴포넌트 추가

1. `components/gallery/` 에 `gallery.html`, `gallery.css`, `gallery.js` 를 만든다.
2. `gallery.js` 는 `export function mount(root) {}` 를 가진다. `root` 는 HTML 의 첫 번째 요소.
3. `index.html` 에 `<div data-component="gallery"></div>` 를 추가한다.

## 곡 추가

`assets/audio/` 에 mp3 를 넣고 `data/playlist.json` 에 `{ "src": "...", "title": "...", "artist": "..." }` 를 추가한다. (`artist` 는 생략 가능)

## 문구 / 링크 수정

`data/profile.json` 의 값만 바꾸면 홈 화면과 메뉴에 반영된다.

- `hero_name`(첫 화면의 큰 이름), `name`(Profile 의 Name, 사진 설명), `handle`, `tagline`, `bio`, `birthday`, `mbti`, `school_job`
- `links` 의 `instagram` / `youtube` / `github` 각각 `url`(주소), `label`(카드에 보이는 글씨)
- `hero_name` 을 비우면 `name` 과 같은 이름이 첫 화면에도 나온다.
- `handle` 은 `@` 없이 적는다. (히어로의 `@its1jun`, Nickname, 푸터, 탭 제목에 같이 쓰인다)
- 비워 두거나 `Uncertain` 으로 두면 HTML 에 적힌 기본 글씨가 그대로 보인다.

새 문구는 HTML 요소에 `data-field="키"` 를 붙이고 JSON 에 같은 키를 추가한다.
(`data-prefix`, `data-suffix`, `data-attr` 사용법은 `js/core/profile.js` 맨 위 설명 참고)
링크 플랫폼을 새로 늘리려면 HTML 에 카드/아이콘을 추가하고 `data-link="이름"` 을 붙인다.

## 규칙

- 폴더와 파일 이름은 영문 소문자, 숫자, `-`, `_`
- HTML 조각 맨 끝에는 `</body>` 를 둔다. (Live Server 자동 새로고침용)
- 여러 곳에서 쓰는 값은 `css/base.css`, 한 곳에서만 쓰는 값은 그 CSS 파일에 둔다.

## 실행

VS Code Live Server 또는 GitHub Pages 에서 연다. (파일 더블클릭으로는 동작하지 않음)
