<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/api-reference/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# MCP API 레퍼런스

Redis Context Gateway MCP 엔드포인트, 도구와 인수, 메타데이터 키, 오류에 대한 레퍼런스입니다.

에이전트는 데이터 플레인 API인 MCP(Model Context Protocol) 엔드포인트를 통해 Redis Context Gateway를 호출합니다. 플랫폼 팀은 [컨트롤 플레인 API 레퍼런스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/control-plane-api-reference/)를 통해 Gateway와 Upstream을 관리합니다.

연결 방법은 [MCP](mcp.md)를, 제한과 복구는 [제한과 오류](limits.md)를 참고하세요.

## 엔드포인트

| 항목 | 값 |
| --- | --- |
| 엔드포인트 | `POST <data-plane-base-url>/iris/data/v1/context-gateway/gateways/<gateway-id>/mcp`. Gateway의 `mcpEndpoint`입니다 |
| 전송 방식 | Streamable HTTP. 응답은 JSON 또는 서버 전송 이벤트 스트림일 수 있으므로 `Accept: application/json, text/event-stream`을 보내세요. |
| 자격 증명 | `Authorization: Bearer <key>` 또는 `X-Api-Key: <key>`의 에이전트 키, 또는 `Authorization: Bearer <token>`의 ID 공급자(IdP) 액세스 토큰 |
| 프로토콜 버전 | `2026-07-28`, `2025-11-25`, `2025-06-18`, `2025-03-26` |
| 로그인 메타데이터 | `GET <data-plane-base-url>/.well-known/oauth-protected-resource/iris/data/v1/context-gateway/gateways/<gateway-id>/mcp`. 배포에서 로그인을 켜면 자격 증명 없이 제공됩니다 |

MCP 메시지를 처리하기 전에, 엔드포인트는 유효한 자격 증명이 없으면 `401`, 존재하지 않거나 다른 테넌트에 속한 Gateway이면 `404`, 자격 증명에 이 Gateway에 대한 권한이 없거나 Gateway 또는 테넌트가 일시 중단되었으면 `403`으로 응답합니다. Gateway의 레코드를 읽을 수 없으면 `503`으로 응답합니다. 백오프를 적용하여 재시도하세요.

## 도구

### Upstream 도구

전체 모드(`toolExposureMode: FULL`)에서 `tools/list`는 활성화된 모든 Upstream의 모든 도구를 정규화된 이름인 `<namespace>__<sanitized-tool-name>`으로 반환합니다. `tools/call`에서는 반환된 이름을 그대로 사용하세요. 전체 이름은 최대 64자이며 문자, 숫자, 밑줄, 하이픈만 포함합니다. 각 정의는 Upstream의 입력 스키마, 출력 스키마, 어노테이션을 유지합니다. 원래 이름은 도구 식별 메타데이터에서 계속 확인할 수 있습니다.

### `search_tools`

검색 모드에서만 나열됩니다.

| 인수 | 타입 | 설명 |
| --- | --- | --- |
| `query` | string | 필수. 앞뒤 공백을 제거한 후 1~200자입니다. `*`는 모든 도구와 일치합니다. |
| `limit` | integer | 선택 사항. 1~100. 기본값은 `5`입니다. |

다른 인수는 모두 `invalid_arguments` 이유로 거부됩니다. 검색은 쿼리를 소문자로 바꾸고, 그 단어를 먼저 각 도구의 노출된 이름 및 원래 이름과, 그다음 제목 및 설명과 대조합니다. 동점은 노출된 이름으로 정렬되므로 같은 카탈로그와 쿼리에서는 순서가 안정적입니다.

결과는 `structuredContent`와 하나의 텍스트 부분에 들어 있습니다.

| 필드 | 설명 |
| --- | --- |
| `query` | 앞뒤 공백을 제거한 쿼리입니다. |
| `returned` | `tools`에 있는 정의의 수입니다. |
| `matched` | 쿼리와 일치하는 도구의 수입니다. |
| `truncated` | `returned`가 `matched`보다 작으면 `true`입니다. |
| `tools` | 일치하는 도구 정의이며 순위 순서입니다. |

### `run_tool`

검색 모드에서만 나열됩니다.

| 인수 | 타입 | 설명 |
| --- | --- | --- |
| `tool` | object | 필수. 정의의 `_meta["com.redis.context-gateway/tool"]`에서 복사한 `upstreamId`와 `originalName`입니다. 다른 멤버는 없습니다. |
| `toolArgs` | object | 필수. 객체로 된 도구의 인수이며, 인수가 없으면 `{}`입니다. |

결과는 도구의 결과입니다.

### 핸들 도구

Gateway에서 압축이 켜져 있으면 두 모드 모두에서 나열됩니다.

| 도구 | 인수 | 결과 |
| --- | --- | --- |
| `run_tool_as_handle` | 전체 모드: `name`과 `toolArgs`. 검색 모드: `run_tool`이 받는 것과 같은 `tool`과 `toolArgs`. | 보관된 결과의 스텁. 보관할 수 없으면 도구 오류. 알리지 않고 전체 결과로 대체하는 일은 없습니다. Upstream 자체의 도구 오류는 그 오류로 반환됩니다. |
| `page_results` | `handle`, `offset`(기본값 `0`), `limit` | 컬렉션의 경우 `offset`부터의 항목이며 `limit`은 1~100, 기본값 10. 텍스트의 경우 바이트이며 `limit`은 최대 16384, 기본값 4096. |
| `query_results` | `handle`, `jsonpath`, `offset`, `limit` 1~100, 기본값 20 | 보관된 결과에 대한 JSONPath 표현식의 일치 항목을 페이지로 나눈 것. |
| `count_results` | `handle`, 선택적 `jsonpath`와 `groupBy` | 캡처된 항목 또는 선택된 노드의 수를 셉니다. 두 인수를 모두 사용하면 먼저 노드를 선택한 다음 필드별로 묶습니다. |
| `aggregate_results` | `handle`, `jsonpath` | 선택된 숫자의 `count`, `sum`, `min`, `max`, `avg`와, 숫자가 아닌 값에 대한 `ignored`. |
| `describe_result` | `handle` | 미리 보기를 뺀, 보관된 결과의 설명. |
| `release_results` | `handle` | TTL(time to live)이 끝나기 전에 보관된 결과를 삭제합니다. |

핸들은 `h_` 뒤에 16진수 32자리가 붙은 것입니다. JSONPath 표현식은 RFC 9535를 따르고, `$`로 시작하고, 최대 1키비바이트(KiB)이며, 하위 세그먼트 `..`를 사용할 수 없습니다.

`groupBy`는 각 항목 안의 필드 하나를 지정합니다. 예를 들어 `state`, `/state`, `$.state`는 같은 필드를, `user.login` 또는 `/user/login`은 중첩된 필드를 가리킵니다. 그룹화된 응답에는 `groups`, `distinct`, `missing`이 포함됩니다. 응답 제한 때문에 그룹이 생략되면, 나열된 그룹이 전부라고 간주하기 전에 `groupsOmitted`와 `groupsWarning`을 확인하세요.

조건에 맞는 Context Surface 필터 또는 텍스트 쿼리에 대한 명시적 `run_tool_as_handle`은 이어지는 페이지도 캡처합니다. 행, 바이트, 시간, 동시 캡처 제한 때문에 수집이 일찍 중지될 수 있습니다. 같은 쿼리의 자동 캡처는 도구가 반환한 페이지만 보관하며, 그 핸들에 대한 `count_results`와 `aggregate_results`는 `invalid_arguments` 이유로 도구 오류를 반환합니다. 1.1 이전의 자체 관리형 릴리스는 자동 캡처도 이어서 수집합니다. 시맨틱 및 하이브리드 top-K 결과는 이어서 수집하지 않습니다. 핸들 설명과 작업 결과에서 `completeness`, `over`, `warning`을 확인하세요. 개수나 집계는 캡처된 행을 설명하며, 캡처되지 않은 레코드를 설명하지 않습니다.

일반적인 자동 캡처는 핸들을 저장할 수 없으면 원래의 인라인 결과를 반환할 수 있습니다. 반면 명시적 `run_tool_as_handle` 요청은 도구 오류를 반환합니다. 다른 핸들을 요청하기 전에 사용하지 않는 핸들을 해제하거나 쿼리를 좁히세요. 먼저 `completion`을 확인하세요. `dispatched`로 표시된 명시적 캡처 실패는 도구가 이미 실행되었다는 뜻이므로, 데이터를 변경하는 도구를 재시도하면 효과가 반복될 수 있습니다.

`iris` CLI의 개수 명령은 `--jsonpath` 또는 `--group-by` 중 하나만 받으며 둘 다 받지는 않습니다. 선택과 그룹화를 결합하려면 MCP를 직접 호출하세요.

## 메타데이터 키

Gateway는 `_meta`에 다음 항목을 추가합니다. 키로 읽고, 알지 못하는 멤버는 무시하세요.

| 키 | 위치 | 멤버 |
| --- | --- | --- |
| `com.redis.context-gateway/tool` | 각 도구 정의 | `upstreamId`, `originalName`, 카탈로그 리비전 |
| `com.redis.context-gateway/invocation` | 각 도구 결과 | `schemaVersion`과 `traceId`. `tool`과 `catalogRevision`은 Upstream 도구가 확인된 경우에만 있으며, 발견 호출이나 확인되지 않은 대상에는 없습니다. 캐시 적중 시 `cache`(`status` `hit`, `ageMs`). 알려진 경우 `upstream`(`serverName`, `serverVersion`). 호출이 Upstream에 도달한 경우 `upstreamDurationMs`. |
| `com.redis.context-gateway/handle` | 핸들 스텁 | 미리 보기와 다음 호출을 뺀 핸들과 그 설명 |
| `com.redis.context-gateway/failure` | 오류 플래그가 설정된 도구 결과 | `schemaVersion`, `reason`, `completion`, 캡처 실패에 대한 선택적 `handleOutcome`, 그리고 실패가 Upstream에서 발생한 경우 `stage`와 `upstreamCode` |

## 오류

실패는 두 가지 방식 중 하나로 클라이언트에 전달됩니다.

### JSON-RPC 오류

이 실패는 Upstream을 호출하기 전에 발생합니다. JSON-RPC `error.data`에는 `schemaVersion`, `reason`, `traceId`가 들어 있습니다.

| 코드 | `reason` | 원인 |
| --- | --- | --- |
| `-32602` | `unknown_tool` | 직접 호출한 `tools/call`이 Gateway가 노출하지 않는 도구를 지정했습니다. 도구를 다시 나열하고 반환된 이름을 사용하세요. |
| `-32602` | `invalid_request` | 요청이 유효한 도구 호출이 아닙니다. |
| `-32603` | `gateway_unavailable` | Gateway가 자체 레코드를 읽을 수 없었습니다. |

### 오류 플래그가 있는 도구 결과

`run_tool` 또는 `run_tool_as_handle`에 전달된 대상을 알 수 없거나 접근할 수 없으면 `isError: true`, `reason: unknown_tool`, `completion: not_dispatched`가 있는 도구 결과가 반환됩니다. 다른 도구 실패도 오류 결과와 `_meta`의 실패 항목을 반환합니다. Python MCP SDK에서는 `result.is_error`를 검사하세요. `reason`과 `completion`에 따라 처리하세요. 결과의 텍스트는 사람을 위해 작성된 것이며 어떤 릴리스에서든 바뀔 수 있습니다. 모든 이유와 재시도 방법은 [제한과 오류](limits.md)를 참고하세요.
