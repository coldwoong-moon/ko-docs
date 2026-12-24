<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/intent-router/developer-guide/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Intent Router 개발자 안내서

Python, TypeScript, Iris CLI 또는 HTTP를 통해 애플리케이션을 Redis Intent Router에 연결하고 인텐트를 다룹니다.

이 페이지는 애플리케이션에 Intent Router를 추가하는 출발점입니다. 통합이 따르는 단계를 보여 주고, Python 패키지, TypeScript 클라이언트, Iris 명령줄 인터페이스(CLI), HTTP(Hypertext Transfer Protocol) 요청 중에서 선택하도록 돕고, Router에 연결하는 방법을 설명합니다. 그런 다음 각 작업을 자세히 다루는 페이지를 안내합니다.

## 통합 워크플로

1. Router의 데이터 플레인 엔드포인트, ID, 그리고 해당 Router에 대한 권한이 있는 에이전트 키를 얻습니다.
1. Router의 인텐트와 예시 표현을 작성합니다.
1. 들어오는 각 쿼리를 일치시키고 가장 좋은 인텐트의 대상에 따라 디스패치합니다.
1. 잘못된 인텐트와 일치하거나 아무것과도 일치하지 않는 쿼리에 대한 예시를 추가합니다.

플랫폼 팀이 Router와 에이전트 키를 만듭니다. [Router 관리하기](manage-routers.md)를 참고하세요.

## 클라이언트 선택하기

| 클라이언트 | 사용하는 경우 | 패키지와 안내 |
|:-------|:------------|:------------------|
| Python | 애플리케이션이나 에이전트가 Python을 사용합니다. | [`redis-iris`](https://pypi.org/project/redis-iris/)를 설치하고 [빠른 시작](quickstart.md)을 따르세요. `IntentRouter`는 `match`, `define`, `add_examples`와 같은 메서드로 인텐트를 일치시키고 작성합니다. `client` 프로퍼티는 이 메서드들이 감싸지 않는 작업을 위해 생성된 데이터 플레인 클라이언트를 노출하고, `service` 프로퍼티는 Router를 관리합니다. 생성된 클라이언트의 메서드는 응답을 `.headers`와 `.result`로 반환합니다. |
| TypeScript | 애플리케이션이나 에이전트가 JavaScript 또는 TypeScript를 사용합니다. | `npm install @redis-iris/intent-router`로 [`@redis-iris/intent-router`](https://www.npmjs.com/package/@redis-iris/intent-router)를 설치하세요. `IntentRouter`는 데이터 플레인을, `IntentRouterService`는 컨트롤 플레인을 호출합니다. 메서드는 위치 인수를 받고 요청 옵션은 마지막에 오며, `{ headers, result }`를 반환합니다. |
| CLI | 셸, 스크립트 또는 지속적 통합에서 작업합니다. | `iris intent-router` 명령은 같은 [`redis-iris`](https://pypi.org/project/redis-iris/) 패키지에 포함되어 있습니다. |
| HTTP | 언어에 독립적인 접근이 필요하거나 패키지 의존성을 원하지 않습니다. | 패키지가 필요 없습니다. [API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/api-reference/)에 나온 대로 요청을 보내세요. |

`redis-iris` 패키지에는 Python 3.11 이상이 필요합니다. TypeScript 클라이언트에는 Node.js 22 이상이 필요합니다. TypeScript 클라이언트는 생성된 클라이언트이며, Python의 `redis-iris` 패키지에 해당하는 통합 소프트웨어 개발 키트(SDK)가 아닙니다.

## Router에 연결하기

데이터 플레인 요청에는 다음이 필요합니다.

- 데이터 플레인의 기본 URL.
- `rtr_`로 시작하는 Router의 ID.
- Router에 대한 권한이 있는 에이전트 키. 모든 요청에 베어러 토큰으로 보냅니다. 일치에는 `read`가, 작성에는 `write`가 필요합니다.

이 값들을 `IRIS_INTENT_ROUTER_URL`, `IRIS_INTENT_ROUTER_ID`, `IRIS_INTENT_ROUTER_API_KEY`로 내보내세요. CLI는 이 변수들을 읽고, Python에서는 `IntentRouter.from_env()`가 이 변수들로 클라이언트를 만듭니다. TypeScript 클라이언트는 환경을 읽지 않으므로 예제에서는 같은 값을 생성자에 전달합니다.

관리 요청은 컨트롤 플레인으로 가며, 플랫폼 팀이 보유한 컨트롤 플레인의 URL과 관리자 토큰이 필요합니다. Python 패키지와 CLI는 이를 `IRIS_INTENT_ROUTER_SERVICE_URL`과 `IRIS_INTENT_ROUTER_SERVICE_TOKEN`에서 읽습니다. [Router 관리하기](manage-routers.md#before-you-begin)를 참고하세요.

관리자 토큰을 애플리케이션 구성에 넣지 마세요. 에이전트 키로는 Router를 만들거나 변경하거나 삭제할 수 없습니다.

## 인텐트 다루기

인텐트를 한 번에 하나씩 만들거나 교체하고(Python에서는 `define`, CLI에서는 `intents add`), 일괄 작업으로 여러 개를 한 번에 추가하고(`define_many` 또는 `intents add --file`), 인텐트의 구성과 별도로 예시를 관리합니다. [인텐트와 예시 관리하기](manage-intents.md)를 참고하세요.

## 쿼리 일치시키기

각 쿼리를 `match`로 보내고 가장 좋은 항목의 대상을 읽습니다. 빈 리스트는 충분히 가까운 인텐트가 없다는 뜻입니다. [쿼리 일치시키기](match.md)를 참고하세요.

## 오류 처리하기

모든 클라이언트는 HTTP 상태와 문제 `type`을 담은 오류를 발생시킵니다. `type`을 기준으로 처리하세요. 서비스하지 않는 Router의 `409`, 임베딩 공급자의 `424`, 또는 `503`은 백오프를 적용하여 재시도할 가치가 있습니다. `412`는 인텐트를 읽은 후 인텐트가 변경되었다는 뜻입니다. `401`은 키가 유효하지 않다는 뜻이고, `403`은 작업에 필요한 동작 권한이 키에 없다는 뜻입니다. [서비스 제한과 오류](limits.md#handle-request-errors)를 참고하세요.

## 참고 자료

- [빠른 시작](quickstart.md)
- [Python 및 CLI 패키지 레퍼런스](https://pypi.org/project/redis-iris/)
- [TypeScript 클라이언트 레퍼런스](https://www.npmjs.com/package/@redis-iris/intent-router)
- [데이터 플레인 API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/api-reference/)
- [컨트롤 플레인 API 레퍼런스](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/control-plane-api-reference/)
