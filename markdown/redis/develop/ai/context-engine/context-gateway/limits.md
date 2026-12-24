<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/limits/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 제한과 오류

도구 및 결과 제한, 도구 호출 실패 이유, 컨트롤 플레인 오류 유형, 충돌, 재시도 지침을 확인합니다.

이 페이지에서 제한을 확인하고, 오류를 해석하고, 실패하거나 중단된 작업에서 복구하세요. 실패 응답만으로는 작업이 실행되었는지 알 수 없습니다.

[MCP API 레퍼런스](api-reference.md)는 MCP(Model Context Protocol) 도구, 인수, 메타데이터를 정의합니다. [컨트롤 플레인 API 레퍼런스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/control-plane-api-reference/)는 관리 요청과 필드 형식을 정의합니다.

## 제한과 구성 가능한 기본값 {#tool-and-result-limits}

고정 제한은 API가 적용합니다. 배포 기본값은 관리자가 변경할 수 있습니다. 요청 옵션과 도구 정책은 문서화된 범위 안에서 적용됩니다. 기본값에 의존하기 전에 배포의 설정을 확인하세요.

### 리소스 필드와 이름 지정

| 항목 | 고정 제약 |
| --- | --- |
| Gateway 및 Upstream `name` | 1~128자. 보이는 내용이 있어야 하고 제어 문자나 줄 바꿈은 없어야 합니다. |
| Gateway 및 Upstream ID | 서버가 생성한 `gw_` 및 `up_` 접두사 뒤에 소문자 16진수 32자가 옵니다. 직접 만들지 말고 반환된 ID를 복사하세요. |
| Upstream 네임스페이스 | 소문자와 숫자 1~32자이며, 그 사이에 하이픈 하나를 사용할 수 있습니다. |
| Gateway `databaseId` | 문자, 숫자, 하이픈 1~32자. |

### 도구 발견

| 항목 | 고정 제한 | 요청 기본값 |
| --- | --- | --- |
| `search_tools` 쿼리 | 1~200자. | 필수. |
| `search_tools` 결과 제한 | 1~100. | `5`. |

발견은 응답 크기 상한에서도 멈출 수 있습니다. `truncated`가 true이면 쿼리를 좁히세요. `limit`을 늘리는 것은 반환된 수가 그 제한에 도달했을 때만 도움이 됩니다. [잘린 발견 결과 처리하기](mcp.md#handle-truncated-discovery-results)를 참고하세요.

### 캐싱과 저장된 결과

| 설정 | 기본값 또는 제한 | 구성 |
| --- | --- | --- |
| 캐시 TTL(time to live) | 1~86400초. | 도구별 `cache.ttlSeconds`. |
| 자동 캡처 임계값 | 기본값 32키비바이트(KiB). | 배포 설정 `compression.inline_max_bytes`. |
| 캡처된 결과의 최대 크기 | 기본값 8메비바이트(MiB). | 배포 설정 `compression.max_capture_bytes`. |
| 핸들 수명 | 기본값 15분, 최대 24시간. | 배포 설정 `compression.ttl`. 도구 정책에서 1~86400초로 재정의할 수 있습니다. |
| 핸들 미리 보기 | 기본적으로 처음 3개 항목이며 2KiB로 제한됩니다. | 배포 설정 `compression.preview_items`와 `compression.preview_bytes`. |

캡처 임계값을 초과한다고 해서 핸들이 보장되지는 않습니다. 캡처는 배포와 Gateway의 압축 설정, 도구 정책, 결과의 대상 여부, 스토리지 가용성에도 좌우됩니다. 자동 캡처는 완전한 인라인 결과로 대체될 수 있습니다. `run_tool_as_handle`을 통한 명시적 캡처는 핸들을 만들 수 없으면, 소스 도구가 이미 실행되었더라도 도구 오류를 반환합니다.

[압축 구성](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/configuration/)과 [저장된 결과 다루기](mcp.md#work-with-stored-results)를 참고하세요.

### Context Surface

| 항목 | 제한 또는 기본값 | 동작 |
| --- | --- | --- |
| 데이터 모델 | JSON 최대 1MiB로 고정. | 제출하기 전에 모델을 줄이세요. |
| 도구 결과 페이지 | 최대 100개 레코드. | 한 페이지에 일치하는 모든 레코드가 포함되지 않을 수 있습니다. |
| 핸들을 위해 수집되는 레코드 | 기본값 10,000행. `compression.max_surface_items`로 구성할 수 있습니다. | 대상이 되는 필터 또는 텍스트 쿼리의 명시적 `run_tool_as_handle` 캡처는 바이트 및 시간 제한 안에서 여러 페이지에 걸쳐 계속될 수 있습니다. 자동 캡처에는 반환된 페이지만 들어 있습니다. 시맨틱 및 하이브리드 top-K 결과는 이어서 수집되지 않습니다. |

성공한 검색이나 캡처도 불완전할 수 있습니다. 캡처된 행의 개수를 소스의 총계로 취급하기 전에 `completeness`, `over`, `warning`을 검사하세요. 핸들의 페이지를 넘겨도 캡처되지 않은 레코드는 가져올 수 없습니다. [저장된 결과 해석](mcp.md#inspect-retrieve-and-release)을 참고하세요.

백그라운드 인덱싱 때문에 검색 결과가 불완전할 수도 있습니다. [인덱싱이 끝날 때까지 기다리기](manage-context-surfaces.md#allow-indexing-to-finish)를 참고하세요.

### 에이전트 키 취소

취소는 Identity Service 캐시 수명 안에 적용되며, 기본값은 300초입니다. 키 교체나 취소를 계획할 때 관리자에게 이 배포 설정을 확인하세요.

## MCP 실패와 안전한 재시도 {#tool-call-failures}

먼저 응답 유형을 식별하세요. HTTP 연결 또는 인증 실패로 MCP 응답 자체를 받지 못할 수 있습니다. 이러한 실패는 [MCP 문제 해결](mcp.md#troubleshoot-the-connection)을 참고하세요. MCP 안에서 실패한 호출은 JSON-RPC 오류이거나 오류 플래그가 설정된 도구 결과일 수 있습니다.

실패를 처리할 때는 기계가 읽을 수 있는 `reason` 값을 사용하세요. 메시지와 결과 텍스트는 사람에게 문제를 설명하기 위한 것이며 릴리스마다 바뀔 수 있습니다.

### 재시도가 안전한지 판단하기

도구 실패 메타데이터는 `_meta["com.redis.context-gateway/failure"]`에 있습니다. 그 `completion` 필드는 Gateway가 호출을 디스패치했는지를 설명합니다.

| `completion` | 의미 | 재시도 지침 |
| --- | --- | --- |
| `not_dispatched` | Upstream에 새 호출을 보내지 않았습니다. 기존에 캐시된 결과의 캡처 실패를 나타낼 수도 있습니다. | 원인을 해결한 후 횟수가 제한된 재시도를 사용하세요. 캐시된 결과를 더 이상 사용할 수 없으면 재시도가 여전히 Upstream을 호출할 수 있습니다. |
| `dispatched` | 도구가 실행되었지만 결과를 요청한 핸들로 저장할 수 없었습니다. | 핸들을 얻기 위해서만 변경 도구를 반복하지 마세요. 먼저 완료된 작업을 확인하세요. |
| `unknown` | Upstream이 호출을 실행했을 수 있습니다. | 변경 도구를 재시도하기 전에 상태를 다시 읽으세요. 읽기 전용 호출은 횟수가 제한된 백오프로 재시도할 수 있습니다. |

명시적 캡처 실패에는 스토리지 또는 정책 결과를 식별하는 `handleOutcome`이 포함됩니다. 그 `completion`은 도구가 실행되었으면 `dispatched`이고, Gateway가 캐시에서 응답했으면 `not_dispatched`입니다. 핸들이 없다고 해서 결과가 없었거나 작업이 수행되지 않았다는 뜻은 아닙니다.

캐시 적중은 `_meta["com.redis.context-gateway/invocation"]`의 `cache.status: hit`와 `cache.ageMs`로 보고됩니다. 캐시 적중 메타데이터가 없다고 해서 실행되었다는 증거도 아닙니다. 유효성 검사나 인가가 먼저 호출을 중지했을 수 있습니다.

완료 여부가 없거나 불확실하면 변경 호출을 반복해도 안전하다고 가정하지 마세요. [불확실한 작업 재시도하기](#retry-uncertain-operations)를 따르세요.

### JSON-RPC 오류

이 오류는 Upstream을 호출하기 전에 발생합니다. `error.data`에는 `reason`과 운영자에게 전달할 `traceId`가 들어 있습니다.

| 코드 | `reason` | 의미 |
| --- | --- | --- |
| `-32602` | `unknown_tool` | 직접 `tools/call`이 Gateway가 노출하지 않는 도구를 지정합니다. 도구를 다시 나열하고 반환된 이름을 사용하세요. |
| `-32602` | `invalid_request` | 요청이 유효한 도구 호출이 아닙니다. 재시도하기 전에 요청을 수정하세요. |
| `-32603` | `gateway_unavailable` | Gateway가 자체 레코드를 읽을 수 없었습니다. 횟수가 제한된 백오프로 재시도하세요. |

### 오류 플래그가 있는 도구 결과

실패 메타데이터에는 `reason`과 `completion`이 들어 있습니다. Upstream 실패에는 `stage`도 들어 있고, Upstream JSON-RPC 오류에는 `upstreamCode`도 들어 있습니다. 도구 실패를 조사할 때는 `_meta["com.redis.context-gateway/invocation"]`의 `traceId`를 운영자에게 전달하세요.

| `reason` | 의미 | 복구 |
| --- | --- | --- |
| `unknown_tool` | `run_tool` 또는 `run_tool_as_handle` 대상을 알 수 없거나 접근할 수 없습니다. 호출은 `not_dispatched`였습니다. | 도구를 다시 발견하고 반환된 식별 정보를 복사하세요. |
| `invalid_arguments` | 인수가 Gateway 도구나 Context Surface 도구의 입력 스키마와 일치하지 않습니다. MCP Upstream 인수는 서버로 그대로 전달됩니다. | 발견한 입력 스키마를 검사하고 인수를 수정하세요. |
| `upstream_unavailable` | Gateway가 Upstream에 연결할 수 없었습니다. | 재시도하기 전에 Upstream 가용성과 `completion`을 확인하세요. |
| `upstream_credentials_unavailable` | Gateway가 비밀 백엔드에서 Upstream의 자격 증명을 읽을 수 없었습니다. | 관리자에게 비밀 백엔드와 저장된 자격 증명을 확인해 달라고 요청하세요. |
| `upstream_rejected_credentials` | Upstream이 Gateway가 보낸 자격 증명을 거부했습니다. | 관리자에게 Upstream 자격 증명을 수정해 달라고 요청하세요. |
| `upstream_permission_denied` | Upstream이 자격 증명은 수락했지만 호출을 거부했습니다. | Upstream이 사용하는 자격 증명의 권한을 확인하세요. |
| `upstream_error` | Upstream이 오류를 반환했습니다. | `stage`와 `upstreamCode`가 있으면 검사하세요. 재시도하기 전에 보고된 원인을 해결하세요. |
| `unsupported_upstream_result` | Upstream이 Gateway가 전달할 수 없는 결과를 반환했습니다. | Upstream 소유자에게 MCP 응답 형식을 확인해 달라고 요청하세요. 호출을 반복하기 전에 완료 여부를 확인하세요. |
| `timeout` | 호출이 제시간에 끝나지 않았습니다. | 완료 여부로 달리 확인되지 않는 한 실행이 불확실하다고 취급하세요. 변경 호출을 반복하기 전에 상태를 다시 읽으세요. |
| `connection_lost` | 호출 중에 Upstream 연결이 닫혔습니다. | 변경 호출을 반복하기 전에 완료 여부를 확인하고 상태를 다시 읽으세요. |
| `unknown_handle` | 핸들이 만료되었거나, 해제되었거나, 다른 호출자에게 속합니다. | 안전한 경우에만 소스 도구를 다시 호출하세요. 다른 호출자는 그 핸들을 사용할 수 없습니다. |
| `handle_storage_full` | 메모리 허용 제한이나 메모리 부족 응답 때문에 명시적 캡처가 핸들을 저장할 수 없었습니다. 핸들을 해제하거나, 쿼리를 좁히거나, 용량을 늘리세요. | 캡처를 다시 요청하기 전에 `completion`을 확인하세요. |
| `handle_not_created` | 결과 크기, 형식 또는 정책과 같은 다른 이유로 명시적 캡처가 핸들을 만들 수 없었습니다. `handleOutcome`과 설명을 검사하세요. | 캡처 문제를 해결하고, 캡처를 다시 요청하기 전에 `completion`을 확인하세요. |
| `gateway_unavailable` | 핸들 도구가 Gateway 데이터베이스를 읽을 수 없었습니다. | 횟수가 제한된 백오프로 읽기를 재시도하세요. 실패가 계속되면 관리자에게 Gateway 데이터베이스를 확인해 달라고 요청하세요. |
| `embedding_unavailable` | Context Surface의 시맨틱 또는 하이브리드 검색 도구가 임베딩 서비스에 연결할 수 없었습니다. | 검색을 재시도하기 전에 관리자에게 임베딩 서비스를 확인해 달라고 요청하세요. |
| `embedding_model_unsupported` | 배포가 Context Surface에 기록된 임베딩 모델을 제공하지 않습니다. 호출은 `not_dispatched`였습니다. | 의미로 검색하지 않는 도구를 사용하거나, 관리자에게 그 임베딩 모델을 구성해 달라고 요청하세요. |

### 원시 Python MCP 오류 읽기

직접 Python MCP 세션을 사용할 때는 결과 데이터를 사용하기 전에 오류 플래그를 검사하세요. 예를 들어 `result = await session.call_tool(name, arguments)` 다음에는 다음과 같이 합니다.

```python
if result.is_error:
    metadata = result.meta or {}
    failure = metadata.get("com.redis.context-gateway/failure", {})
    print(failure.get("reason"), failure.get("completion"))
else:
    print(result.structured_content)
```

JSON-RPC 실패는 별도로 잡으세요. 이는 도구 결과가 아니라 프로토콜 예외입니다. [Python MCP 세션 열기](mcp.md#connect-a-client)를 참고하세요. 전송 실패도 도구 결과와 별개입니다.

## Python 클라이언트 오류 처리 {#python-client-errors}

`redis_iris.ContextGateway`에서 `call()`은 성공한 응답이나 `not_dispatched`로 표시되지 않은 도구 오류에 대해 `ToolResult`를 반환합니다. `not_dispatched`로 표시된 Gateway 도구 오류는 캐시된 결과의 명시적 캡처 실패를 포함하여 `ToolError`를 발생시킵니다. 거부된 자격 증명이나 존재하지 않는 Gateway는 `ConfigurationError`를 발생시킵니다. 프로토콜 실패, 네트워크 실패, 타임아웃은 다른 예외를 발생시킬 수 있습니다.

`gateway`를 만들고 도구를 발견한 후 이러한 경우를 별도로 처리하세요.

```python
from redis_iris.errors import ConfigurationError, ToolError

try:
    result = gateway.call(tool_name, arguments)
except ConfigurationError as error:
    print("Check the Gateway endpoint and credentials:", error)
except ToolError as error:
    print("The Gateway did not dispatch the call:", error.reason)
else:
    if result.is_error:
        failure = result.meta.get("com.redis.context-gateway/failure", {})
        print(failure.get("reason"), failure.get("completion"), result.as_text())
    else:
        print(result.data)
```

`gateway.client.connect()`를 통해 얻은 원시 세션은 대신 MCP 결과 객체를 반환합니다. 원시 세션 예제와 같이 `is_error`, `structured_content`, `meta`를 사용하세요. 전송 및 프로토콜 예외를 오류 플래그가 있는 성공한 응답과 분리하세요.

완료 여부가 불확실할 때 예외 클래스만으로 재시도 안전성을 추론하지 마세요. [불확실한 작업 재시도하기](#retry-uncertain-operations)를 따르세요.

## 컨트롤 플레인 API 오류 {#control-plane-errors}

컨트롤 플레인 오류는 문제 세부 정보(problem details)입니다. HTTP 상태, 문제 `type`, `errors[]` 항목에 따라 조치하세요. 각 항목은 `pointer`의 JSON Pointer로 본문 멤버를, 또는 `parameter`로 경로/쿼리 인수를 식별하고 `detail`에서 문제를 설명합니다. 사람이 읽을 수 있는 세부 정보를 오류 코드로 해석하지 마세요.

| 상태 | 문제 유형 | 조치 |
| --- | --- | --- |
| `400` | `/errors/invalid-data` | `errors[]`에 나온 멤버를 수정하세요. |
| `401` | `/errors/authentication-failed` | 관리자 토큰을 확인하세요. 여기에서는 에이전트 키를 받지 않습니다. |
| `403` | `/errors/insufficient-permissions` | Gateway를 관리할 수 있는 자격 증명을 사용하세요. |
| `404` | `/errors/gateway-not-found`, `/errors/upstream-not-found` | 식별자를 확인하세요. 삭제 중인 Gateway나 Upstream은 찾을 수 없는 것으로 표시됩니다. |
| `408` | `/errors/timeout` | 쓰기를 반복하기 전에 리소스를 읽으세요. |
| `409` | [충돌 해결하기](#resolve-conflicts)를 참고하세요. | 요청을 반복하기 전에 현재 상태를 읽으세요. |
| `412` | `/errors/revision-conflict` | 현재 상태를 가져와 의도한 변경을 조정한 다음, 현재 리비전으로 제출하세요. |
| `413` | `/errors/payload-too-large` | 재시도하기 전에 요청 크기를 줄이세요. |
| `422` | `/errors/resource-unavailable` | Upstream을 업데이트하거나 새로 고치는 중에 데이터베이스나 자격 증명을 사용할 수 없었습니다. 참조된 데이터베이스나 자격 증명을 확인하세요. |
| `423` | `/errors/resource-suspended` | Gateway 또는 그 테넌트가 일시 중단되었습니다. 관리자에게 상태를 확인해 달라고 요청하세요. |
| `424` | `/errors/resource-unavailable`, `/errors/database-out-of-memory` | Upstream이나 Gateway 데이터베이스와 같은 의존성이 실패했습니다. |
| `500` | `/errors/unexpected-error` | 추적 식별자를 보관하고 계속되는 실패를 보고하세요. |
| `503` | `/errors/service-unavailable` | 준비 상태를 확인하세요. 읽기는 횟수가 제한된 백오프로 재시도하세요. 쓰기는 [재시도하기 전에 상태를 다시 읽으세요](#recover-an-uncertain-control-plane-write). |

### 충돌 해결하기 {#resolve-conflicts}

업데이트와 삭제는 리소스의 현재 `revision`을 `expectedRevision`으로 받습니다. 리비전은 불투명한 값으로 취급하세요. 오래된 리비전은 `/errors/revision-conflict`와 함께 `412`를 반환합니다. 현재 리비전으로 다시 제출하기 전에 현재 상태를 가져와 의도한 변경을 조정하세요. 변경하지 않은 요청에 새 리비전만 바꿔 넣으면 다른 업데이트를 덮어쓸 수 있습니다. 그 밖의 상태 충돌은 `409`를 반환합니다.

| 문제 유형 | 조치 |
| --- | --- |
| `/errors/namespace-conflict` | Gateway의 다른 Upstream이 그 네임스페이스를 사용합니다. 다른 네임스페이스를 선택하세요. |
| `/errors/gateway-not-empty` | Gateway를 삭제하기 전에 Gateway의 Upstream을 삭제하세요. |
| `/errors/catalog-publication-conflict` | 도구를 발견하는 동안 Upstream이 변경되어 아무것도 게시되지 않았습니다. 카탈로그를 다시 새로 고치세요. |
| `/errors/gateway-mutation-in-progress` | Gateway의 데이터베이스 바인딩에 대한 다른 변경이 실행 중입니다. 완료된 후 재시도하세요. |
| `/errors/surface-mutation-in-progress` | Surface에 대한 다른 변경이 실행 중입니다. 완료된 후 재시도하세요. |
| `/errors/gateway-deleting` | Gateway가 삭제되는 중이며 다른 변경을 받지 않습니다. |

## 불확실한 작업 재시도하기 {#retry-uncertain-operations}

읽기와 `not_dispatched`를 보고하는 도구 호출에는 원인을 수정한 후 백오프를 적용한 횟수가 제한된 재시도를 사용하세요. 읽기 전용 도구 호출은 변경을 중복시키지 않고 반복할 수 있습니다. `dispatched`, `unknown`이거나 완료 여부가 없는 변경 도구는 다시 호출해도 안전한지 결정하기 전에 Upstream의 상태를 검사하세요.

`dispatched` 명시적 캡처 실패는 핸들이 만들어지지 않았더라도 도구가 이미 실행되었다는 뜻입니다. 핸들을 얻기 위해서만 변경 도구를 재시도하지 마세요.

### 불확실한 컨트롤 플레인 쓰기 복구하기 {#recover-an-uncertain-control-plane-write}

타임아웃이나 잃어버린 응답은 쓰기가 실패했다는 증거가 아닙니다.

1. Gateway 또는 Upstream의 현재 상태를 읽습니다.
2. 의도한 변경이 이미 적용되었는지 확인합니다.
3. 쓰기가 더 필요하면 현재 상태와 조정하고 현재 리비전을 사용합니다.

원래 쓰기를 무작정 다시 실행하거나 리비전만 바꾸지 마세요.

### 중단된 Upstream 삭제 재개하기

도중에 중지된 삭제는 정리가 끝나지 않은 상태에서 Upstream을 삭제 표시된 채로 남길 수 있습니다. 그러면 읽기가 `404`를 반환하지만, 정리가 완료되었다는 뜻은 아닙니다.

같은 Upstream ID로 삭제를 반복하여 끝내세요. [Upstream 삭제하기](manage-gateways.md#delete-an-upstream-or-a-gateway)와 [Context Surface 인덱스 정리](manage-context-surfaces.md#if-index-cleanup-fails)를 참고하세요.
