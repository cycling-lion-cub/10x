# apps/cron

cron(NestJS, 데이터 수집)에서 작업할 때만 해당하는 규칙입니다. 공통 규칙은 [루트 AGENTS.md](../../AGENTS.md)에, 수집 규칙은 [데이터 수집 계약](../../docs/specs/contracts/collection.md)에 있습니다.

- 요청을 기다리는 서버가 아니라, 수집을 한 번 하고 꺼지는 프로그램입니다.
- `pnpm collect`는 실제 TourAPI를 부르므로 하루 호출 한도를 씁니다. 테스트에서는 부르지 않고, 실제 응답과 같은 모양의 가짜 응답을 씁니다.
- TourAPI 요청 주소에는 인증키가 들어 있습니다. 주소를 기록이나 오류 문구에 남기지 않습니다.
