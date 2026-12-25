# apps/web

web(Next.js)에서 작업할 때만 해당하는 규칙입니다. 공통 규칙은 [루트 AGENTS.md](../../AGENTS.md)에 있습니다.

- Next.js 코드를 쓰기 전에 설치된 버전의 문서(`node_modules/next/dist/docs/`)를 확인합니다. 학습한 내용과 사용법이나 파일 구조가 다를 수 있습니다.
- Next.js는 Webpack으로 실행합니다(`--webpack`). 이유는 [ARCHITECTURE](../../docs/ARCHITECTURE.md)에 있습니다.
- `src` 안은 아래처럼 나눕니다.
  - `app/`: 주소와 화면 틀. 기능 코드를 가져다 놓기만 합니다
  - `features/기능/`: 한 기능의 컴포넌트, 스타일, 데이터 훅, 쿼리. 예: `features/places/`
  - `components/`: 여러 기능이 함께 쓰는 UI. 처음 필요할 때 만듭니다
  - `lang/`: 언어 목록, 지금 주소의 언어를 읽는 훅, 언어별 화면 문구
  - `graphql/`: 모든 기능이 함께 쓰는 요청 도구
- 화면은 `app/[lang]/` 아래에 둡니다. 화면 안의 링크는 앞에 지금 언어를 붙입니다. 예: `/${lang}/places`. 새 화면을 만들면, 언어 없이 들어온 주소도 영어로 보내도록 `next.config.ts`의 `redirects`에 추가합니다.
- 화면에 보이는 글자는 컴포넌트에 직접 쓰지 않고 `lang/messages/`의 `en.ts`와 `ko.ts`에 함께 추가합니다.
- 여러 기능을 함께 보여 주는 화면은 그 화면의 폴더를 따로 만들어 가져다 씁니다. 예: `features/recommendation/`
- 컴포넌트 파일은 컴포넌트 이름과 같게(`EventList.tsx`, `EventList.css.ts`), 훅 파일은 훅 이름과 같게(`usePlaces.ts`) 짓습니다. `app/`의 파일과 폴더는 소문자로 짓습니다.
- GraphQL 쿼리는 쓰는 기능 폴더에 `.graphql` 파일로 두고, `src/graphql/request.ts`의 `request`로 보냅니다.
- `.graphql` 파일이나 server의 스키마가 바뀌면 이 폴더에서 `pnpm codegen`을 실행합니다. `src/graphql/generated/`는 직접 고치지 않고 함께 커밋합니다.
- server 주소는 환경변수 `SERVER_URL`로 바꿉니다. 없으면 `http://localhost:4000`을 씁니다. 빌드할 때 정해지므로 값을 바꾸면 다시 빌드합니다.
