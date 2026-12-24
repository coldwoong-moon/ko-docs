<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/changelog | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 주요 변경 사항

이 문서는 이전 리비전인 [2025-11-25](https://modelcontextprotocol.io/specification/2025-11-25) 이후 Model Context Protocol(MCP) 명세의 변경 사항을 나열합니다.

## 주요 변경

1. Streamable HTTP 트랜스포트에서 프로토콜 수준의 세션과 `Mcp-Session-Id` 헤더를 제거했습니다. 목록 엔드포인트(`tools/list`, `resources/list`, `prompts/list`)는 더 이상 연결별로 달라지지 않습니다. 호출에 걸친 상태가 필요한 서버는 서버가 발급한 명시적인 핸들을 일반 도구 인수로 전달해 사용합니다([SEP-2567](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2567)).

2. MCP를 무상태로 만들었습니다. `initialize`/`notifications/initialized` 핸드셰이크를 제거했습니다. 이제 모든 요청이 `_meta`에 프로토콜 버전과 클라이언트 지원 기능을 담습니다(`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientCapabilities`). 클라이언트는 각 요청에서 자신을 식별하는 것이 좋으며(SHOULD)(`io.modelcontextprotocol/clientInfo`), 서버는 각 결과의 `_meta`에서 자신을 식별하는 것이 좋습니다(SHOULD)(`io.modelcontextprotocol/serverInfo`). 버전이 일치하지 않으면 `UnsupportedProtocolVersionError`를 반환합니다([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)).

3. `server/discover`를 추가했습니다. 서버는 지원하는 프로토콜 버전, 지원 기능, 신원을 알리기 위해 이 RPC를 반드시 구현해야 합니다(MUST). 클라이언트는 버전을 미리 선택하기 위해 다른 요청보다 먼저 이를 호출하거나, STDIO에서 하위 호환성 프로브로 사용할 수 있습니다(MAY)([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)).

4. HTTP GET 엔드포인트와 `resources/subscribe`/`resources/unsubscribe`를 `subscriptions/listen`으로 대체했습니다. 이는 선택한 서버에서 클라이언트로의 변경 알림을 위한 오래 유지되는 단일 POST 응답 스트림입니다. 클라이언트는 특정 유형(`toolsListChanged`, `promptsListChanged`, `resourcesListChanged`, `resourceSubscriptions`)을 선택하고, 서버는 이를 확인한 뒤 알림에 `io.modelcontextprotocol/subscriptionId` 태그를 붙입니다. `notifications/progress`와 `notifications/message` 같은 요청 범위 알림은 `subscriptions/listen` 스트림이 아니라 계속해서 관련 요청의 응답 스트림으로 전달됩니다([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)).

5. `ping`, `logging/setLevel`, `notifications/roots/list_changed`를 제거했습니다. 이제 로그 수준은 `_meta`의 `io.modelcontextprotocol/logLevel`로 요청별로 설정합니다. 서버는 이 필드가 없는 요청에 대해 `notifications/message`를 내보내서는 안 됩니다(MUST NOT)([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)).

6. 실험적 작업 기능을 핵심 프로토콜에서 공식 확장(`io.modelcontextprotocol/tasks`)으로 옮겼습니다. 다시 설계된 확장은 블로킹 `tasks/result` 메서드를 `tasks/get`을 통한 폴링과 클라이언트에서 서버로 입력을 보내는 새로운 `tasks/update`로 대체하고, `tasks/list`를 제거하며, 요청별 선택 없이도 서버가 자발적으로 작업 핸들을 반환할 수 있게 합니다([SEP-2663](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2663)).

7. `roots/list`, `sampling/createMessage`, `elicitation/create` 같은 서버가 시작하는 요청을 보내던 이전 방식을 대체하는 다중 왕복 요청(Multi Round-Trip Requests, MRTR) 패턴을 도입했습니다. 서버는 `InputRequiredResult`(`resultType: "input_required"`)를 반환하며, 그 `inputRequests` 필드에 요청을 처리하는 데 필요한 추가 정보에 대한 요청을 담습니다. 클라이언트는 원래 요청을 재시도할 때 `inputResponses`로 요청된 정보를 제공합니다. ([SEP-2322](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2322)).

8. 이제 모든 결과에 필수 `resultType` 필드가 있습니다. 일반 결과는 `"complete"`, [다중 왕복 요청](basic/patterns/mrtr.md)의 중간 결과는 `"input_required"`입니다. 클라이언트는 이 필드를 생략한 이전 프로토콜 서버의 결과를 반드시 `"complete"`로 취급해야 합니다(**MUST**)([SEP-2322](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2322)).

9. Streamable HTTP 트랜스포트에서 SSE 스트림 재개와 메시지 재전송(`Last-Event-ID` 헤더와 SSE 이벤트 ID)을 제거했습니다. 응답 스트림이 끊어지면 진행 중인 요청을 잃으며, 클라이언트는 이를 새 요청 ID를 가진 새 요청으로 반드시 다시 보내야 합니다(**MUST**)([SEP-2575](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2575)).

## 사소한 변경

1. 핵심 프로토콜을 넘어서는 선택적 [확장](../../extensions/overview.md)을 지원하기 위해 `ClientCapabilities`와 `ServerCapabilities`에 `extensions` 필드를 추가했습니다.
2. `_meta` 키(`traceparent`, `tracestate`, `baggage`)에 대한 OpenTelemetry 추적 컨텍스트 전파 규약을 문서화했습니다([SEP-414](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/414)).
3. 서버는 클라이언트 측 캐싱을 가능하게 하고 LLM 프롬프트 캐시 적중률을 높이기 위해 `tools/list`에서 도구를 결정적인 순서로 반환하는 것이 좋습니다(**SHOULD**).
4. Streamable HTTP POST 요청에 표준 MCP 요청 헤더(`Mcp-Method`, `Mcp-Name`)를 요구하고, `x-mcp-header`를 통해 도구 매개변수에서 가져온 사용자 정의 헤더 지원을 추가했습니다([SEP-2243](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2243)).
5. 새로운 `CacheableResult` 인터페이스를 통해 `server/discover`, `tools/list`, `prompts/list`, `resources/list`, `resources/read`, `resources/templates/list`가 반환하는 결과에 `ttlMs`와 `cacheScope` 필드를 요구합니다. `ttlMs`는 클라이언트가 응답을 캐시하고 폴링을 줄일 수 있게 하는 신선도 힌트(밀리초)이며, `cacheScope`(`"public"` 또는 `"private"`)는 공유 중개자가 응답을 캐시할 수 있는지 제어합니다. 두 필드 모두 기존 `listChanged` 알림을 보완합니다([SEP-2549](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2549), [PR #2855](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2855)).
6. JSON-RPC 명세에 맞추기 위해 리소스를 찾을 수 없음 오류 코드를 `-32002`에서 `-32602`(Invalid Params)로 변경했습니다([SEP-2164](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2164)).
7. 인가 서버는 [RFC 9207](https://datatracker.ietf.org/doc/html/rfc9207)에 따라 인가 응답에 `iss` 매개변수를 포함하는 것이 좋으며(**SHOULD**), MCP 클라이언트는 인가 코드를 사용하기 전에 존재하는 `iss`를 기록된 발급자와 반드시 비교해 검증해야 합니다(**MUST**)([SEP-2468](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2468)).
8. OpenID Connect 리디렉션 URI 충돌을 피하기 위해 MCP 클라이언트가 동적 클라이언트 등록 중에 적절한 `application_type`을 지정하도록 요구합니다([SEP-837](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/837)).
9. 클라이언트 자격 증명이 그것을 발급한 인가 서버에 바인딩된다는 점을 명확히 했습니다. 클라이언트는 저장된 자격 증명의 키로 반드시 발급자 식별자를 사용해야 하고(**MUST**), 다른 인가 서버에 재사용해서는 안 되며(**MUST NOT**), 인가 서버가 바뀌면 반드시 다시 등록해야 합니다(**MUST**)([SEP-2352](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2352)).
10. 모든 JSON Schema 2020-12 키워드를 허용하도록 `inputSchema`와 `outputSchema`를, 모든 JSON 값을 허용하도록 `structuredContent`를 완화했습니다. `$ref` 해석 요구 사항과 조합 키워드 리소스 한도를 추가했습니다([SEP-2106](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2106)).
11. 둘 다 `2025-11-25`에서 도입된 `notifications/elicitation/complete` 알림과 URL 모드 사용자 입력 요청의 `elicitationId` 필드를 제거했습니다. [다중 왕복 요청](basic/patterns/mrtr.md) 패턴에서는 클라이언트가 원래 요청을 재시도해 대역 외 상호작용의 결과를 알게 되므로, 서버가 시작하는 완료 신호와 이를 연관시키는 데 사용하던 식별자는 더 이상 프로토콜에 맞지 않습니다. 재시도에 걸쳐 사용자 입력 요청을 연관시켜야 하는 서버는 자체 식별자를 `requestState`에 인코딩합니다.
12. JSON-RPC 서버 오류 범위를 나누는 [오류 코드 할당 정책](basic/index.md#error-codes)을 정의했습니다. `-32000`에서 `-32019`는 계속 구현에서 정의하고(기존 SDK 사용은 그대로 인정됨), `-32020`에서 `-32099`는 MCP 명세용으로 예약됩니다. 이에 따라 이 리비전의 이전 초안에서 도입된 오류 코드의 번호를 다시 매겼습니다. `HeaderMismatch` `-32001` → `-32020`, `MissingRequiredClientCapability` `-32003` → `-32021`, `UnsupportedProtocolVersion` `-32004` → `-32022`입니다. 또한 이전에는 트랜스포트 설명에만 있던 `HeaderMismatchError`를 스키마에 추가했습니다.

## 사용 중단

여기에 나열된 기능은 여전히 명세의 일부이지만 [기능 수명 주기 및 사용 중단 정책](https://modelcontextprotocol.io/community/feature-lifecycle)에 따라 제거될 예정입니다. 새 구현에서는 채택하지 않는 것이 좋습니다. [사용 중단된 기능 레지스트리](deprecated.md)는 현재 사용 중단 상태인 모든 기능을 추적합니다.

1. 루트, 샘플링, 로깅 기능을 사용 중단합니다([SEP-2577](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2577)). 이 기능들은 사용 중단 기간 동안 완전히 동작하지만, 새 구현에서는 지원을 추가하지 않는 것이 좋습니다. 제안하는 마이그레이션 방법은 다음과 같습니다. 루트 대신 도구 매개변수, 리소스 URI, 서버 설정으로 디렉터리나 파일을 전달하고, 샘플링 대신 LLM 제공자 API와 직접 통합하고, 로깅 대신 `stderr`(stdio)에 기록하거나 OpenTelemetry를 사용합니다.

2. HTTP+SSE 트랜스포트(프로토콜 버전 `2025-03-26`부터 사용 중단됨)를 기능 수명 주기 정책에 따라 사용 중단 상태로 재분류합니다([SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596)). [Streamable HTTP](basic/transports/streamable-http.md)로 마이그레이션하세요.

3. `includeContext` 값 `"thisServer"`와 `"allServers"`(프로토콜 버전 `2025-11-25`부터 소프트 사용 중단됨)를 사용 중단 상태로 재분류합니다([SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596)). 필드를 생략하거나 `"none"`을 사용하세요. 이 값들은 늦어도 샘플링 기능 자체가 제거될 때 함께 제거됩니다.

4. 클라이언트 등록 메커니즘으로서의 OAuth 2.0 동적 클라이언트 등록 프로토콜([RFC7591](https://datatracker.ietf.org/doc/html/rfc7591))을 [클라이언트 ID 메타데이터 문서](basic/authorization/client-registration.md#client-id-metadata-documents)로 대체하고 사용 중단합니다([PR #2858](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2858)). 클라이언트 ID 메타데이터 문서를 지원하지 않는 인가 서버와의 하위 호환성을 위해 계속 사용할 수 있습니다.

## 그 밖의 스키마 변경

1. `schema.json`은 이제 minimum/maximum/default의 TypeScript 정의가 단지 `integers`가 아니라 `number`라는 점을 올바르게 반영합니다. 이는 `--defaultNumberType integer`를 사용해 생성기를 실행했기 때문에 생긴 문제였습니다([PR#2710](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2710)).

## 거버넌스와 절차 업데이트

1. 활성, 사용 중단, 제거라는 기능 상태, 최소 12개월의 사용 중단 기간, [사용 중단된 기능 레지스트리](deprecated.md)를 정의하는 명세의 [기능 수명 주기 및 사용 중단 정책](https://modelcontextprotocol.io/community/feature-lifecycle)을 채택합니다([SEP-2596](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2596)).

## 절차 변경

1. `seps/` 디렉터리의 마크다운 파일, PR에서 도출한 번호, 후원자 책임, PR 레이블을 통한 상태 관리로 PR 기반 SEP 워크플로를 공식화했습니다([SEP-1850](https://github.com/modelcontextprotocol/specification/pull/1850)).

## 전체 변경 로그

마지막 프로토콜 리비전 이후의 모든 변경 사항의 전체 목록은 [GitHub](https://github.com/modelcontextprotocol/specification/compare/2025-11-25...2026-07-28)에서 확인하세요.
