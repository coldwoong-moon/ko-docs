<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/manage-gateways/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Gateway와 Upstream 관리하기

Gateway를 만들고 변경하고, 자격 증명과 함께 MCP 서버를 등록하고, 도구 정책을 설정하고, Upstream을 제거합니다.

Gateway를 만들고, MCP(Model Context Protocol) 서버를 연결하고, 에이전트가 도구를 발견하고 결과를 받는 방법을 구성합니다.

이 안내서는 Iris 명령줄 인터페이스(CLI)를 사용한 자체 관리형 배포의 관리를 다룹니다. Redis Cloud는 [Gateway 만들기](https://redis.io/docs/latest/operate/iris/context-gateway/create-gateway/)와 [Gateway 관리하기](https://redis.io/docs/latest/operate/iris/context-gateway/manage-gateway/)를 참고하세요.

Redis에 저장된 레코드용 도구를 생성하려면 [Context Surface 관리하기](manage-context-surfaces.md)를 참고하세요.

## 시작하기 전에 {#before-you-begin}

다음이 필요합니다.

- 실행 중인 Context Gateway 배포.
- 그 관리 URL과 관리자 토큰.
- Python 3.11 이상.
- Gateway가 Streamable HTTP로 연결할 수 있는 MCP 서버.

관리 요청은 Gateway를 구성합니다. 에이전트는 별도의 자격 증명을 사용하여 MCP 엔드포인트를 통해 도구를 발견하고 호출합니다.

```mermaid
---
config:
  look: neo
---
flowchart LR
    Admin["Administrator"] -->|"Admin token"| Config["Gateway configuration"]
    Agent["Agent"] -->|"Agent credential"| Gateway["Gateway MCP endpoint"]
    Config -.->|"Configures"| Gateway
    Gateway -->|"Upstream credential"| Server["Connected MCP server"]
```

통합 Python SDK와 CLI를 설치합니다.

```bash
pip install redis-iris
```

관리 연결 값을 설정합니다.

```bash
export IRIS_CONTEXT_GATEWAY_SERVICE_URL='<administration-url>'
export IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN='<admin-token>'
```

스킴과 호스트를 포함한 관리 기본 URL을 사용하세요. CLI가 애플리케이션 프로그래밍 인터페이스(API) 경로를 추가합니다.

관리자 토큰은 배포의 모든 Gateway를 관리합니다. 에이전트와 애플리케이션 구성에 포함하지 마세요. [인증과 인가](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/authentication/)를 참고하세요.

### HTTP API 사용하기

컨트롤 플레인 API로 같은 작업을 수행할 수 있습니다. HTTP 예제는 Bash, cURL, jq를 사용합니다. 셸에서 다음 도우미를 정의하세요.

```bash
export GATEWAY_API="$IRIS_CONTEXT_GATEWAY_SERVICE_URL/iris/v1/context-gateway"
umask 077

gateway_api() {
  local method="$1" path="$2"
  shift 2
  curl --fail-with-body --silent --show-error \
    -X "$method" "$GATEWAY_API$path" \
    -H "Authorization: Bearer $IRIS_CONTEXT_GATEWAY_SERVICE_TOKEN" \
    -H 'Content-Type: application/json' "$@"
}
```

API 값은 대소문자를 구분합니다. JSON에서는 `FULL` 또는 `SEARCH`, `ENABLED` 또는 `DISABLED`를 사용하세요. CLI 옵션은 이 안내서에 나온 소문자 형식을 받습니다. Python 및 TypeScript SDK 선택은 [클라이언트 선택하기](mcp.md#choose-a-client)를 참고하세요.

## Gateway 만들기

Support라는 이름의 Gateway를 검색 모드로 만듭니다. 결과 처리를 구성하기 전에 도구를 연결하고 확인할 수 있도록 캐싱과 압축을 비활성화한 상태로 시작합니다.

=== "CLI"

    ```bash
    iris context-gateway service create \
      --name Support \
      --tool-exposure-mode search \
      --cache disabled \
      --compression disabled \
      --no-key
    ```

    반환된 Gateway ID를 복사합니다.

    ```bash
    export IRIS_CONTEXT_GATEWAY_ID='<gateway-id>'
    ```

    `--no-key` 옵션은 에이전트 키를 발급하지 않고 Gateway를 만듭니다.

=== "HTTP"

    ```bash
    gateway_api POST /gateways \
      --data '{
        "name": "Support",
        "toolExposureMode": "SEARCH",
        "cache": "DISABLED",
        "compression": "DISABLED"
      }' > gateway.json

    export IRIS_CONTEXT_GATEWAY_ID="$(jq -er '.gatewayId' gateway.json)"
    jq '{gatewayId, mcpEndpoint, revision}' gateway.json
    ```

에이전트 연결을 위해 반환된 `mcpEndpoint`를 저장하세요. Gateway ID는 `gw_`로, Upstream ID는 `up_`로 시작합니다. 직접 만들지 말고 반환된 ID를 복사하세요.

### 데이터베이스와 기능의 기본값

Gateway 데이터베이스는 캐시된 결과와 핸들을 저장합니다. 생성할 때 CLI에서는 `--database-id`로, API에서는 `databaseId`로 선택할 수 있습니다.

| 생성 설정 | 동작 |
| --- | --- |
| 데이터베이스를 지정하지 않음 | 구성되어 있으면 배포의 기본 Gateway 데이터베이스를 사용합니다. |
| 명시적 또는 기본 데이터베이스가 없음 | 캐싱과 압축이 비활성화됩니다. |
| 데이터베이스를 사용할 수 있고 기능 설정을 생략함 | 캐싱과 압축이 기본적으로 활성화되며, 압축 기능 확인을 거칩니다. |
| 기능을 명시적으로 비활성화함 | 이 예제와 같이 비활성화된 상태로 유지됩니다. |

HTTP 생성 요청에서 `databaseId`가 비어 있거나 `null`이면 `400`을 반환합니다. 응답은 확인된 데이터베이스를 `databaseBinding`으로 노출하며, 사용할 수 있으면 이름도 포함합니다.

배포 구성은 [기본 데이터베이스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/configuration/#default-databases)를 참고하세요.

## MCP 서버 연결하기 {#register-an-mcp-server}

서버를 Upstream으로 등록합니다. 그 엔드포인트는 Gateway에서 연결할 수 있어야 하고 배포의 아웃바운드 정책이 허용해야 합니다.

이 예제는 베어러 토큰을 받는 서버를 연결합니다.

```bash
export UPSTREAM_URL='<upstream-mcp-url>'
export UPSTREAM_TOKEN='<upstream-bearer-token>'
```

=== "CLI"

    ```bash
    iris context-gateway upstream add \
      --name 'Support tools' \
      --namespace support \
      --endpoint "$UPSTREAM_URL" \
      --bearer-secret env:UPSTREAM_TOKEN
    ```

    나중에 삭제가 도중에 중지될 경우 복구할 수 있도록 반환된 Upstream ID를 복사합니다.

    ```bash
    export UPSTREAM_ID='<upstream-id>'
    ```

=== "HTTP"

    ```bash
    jq -n \
      --arg endpoint "$UPSTREAM_URL" \
      --arg token "$UPSTREAM_TOKEN" '{
        name: "Support tools",
        namespace: "support",
        kind: "MCP",
        mcp: {
          endpoint: $endpoint,
          transport: "streamable-http",
          authentication: {methods: [{bearer: {value: $token}}]}
        }
      }' > upstream-create.json

    gateway_api POST "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams" \
      --data-binary @upstream-create.json > upstream.json

    rm upstream-create.json
    export UPSTREAM_ID="$(jq -er '.upstreamId' upstream.json)"
    jq '{upstreamId, revision, initialCatalogFailure}' upstream.json
    ```

마치면 셸에서 토큰을 제거합니다.

```bash
unset UPSTREAM_TOKEN
```

자격 증명은 쓰기 전용이며, Upstream을 검사해도 값이 반환되지 않습니다. 자격 증명이 들어 있는 요청 파일을 출력하거나 보관하지 마세요.

| 서버 인증 | CLI | HTTP 구성 |
| --- | --- | --- |
| 없음 | 인증 옵션 생략 | `"authentication": {"methods": []}` |
| 베어러 토큰 | `--bearer-secret env:UPSTREAM_TOKEN` | `authentication.methods`의 `{"bearer": {"value": "<upstream-key>"}}` |
| 사용자 지정 헤더 | `--header X-Api-Key --header-secret env:UPSTREAM_TOKEN` | `authentication.methods`의 `{"header": {"name": "X-Api-Key", "value": "<upstream-key>"}}` |

네임스페이스는 이 소스의 도구를 다른 Upstream과 구분합니다. 네임스페이스는 최대 32자입니다. `support` 네임스페이스에 있는 `get_ticket`이라는 도구는 `support__get_ticket`으로 노출됩니다. 이름 지정 규칙을 재현하지 말고 발견에서 반환된 이름을 사용하세요.

## 사용 가능한 도구 확인하기 {#inspect-the-tool-catalog}

Upstream과 그 카탈로그를 검사합니다.

=== "CLI"

    ```bash
    iris context-gateway upstream show support
    iris context-gateway upstream tools support
    ```

=== "HTTP"

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" > upstream.json
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID/tools" > tools.json
    jq . tools.json
    ```

카탈로그에 서버에서 예상한 도구가 들어 있는지 확인합니다.

초기 도구 발견에 실패해도 등록은 성공할 수 있습니다. 응답에 `initialCatalogFailure`가 포함되어 있으면 보고된 연결, 인증 또는 발견 문제를 해결한 다음 [카탈로그를 새로 고치세요](#refresh-or-disable-an-upstream).

```bash
iris context-gateway upstream refresh support
```

에이전트를 연결하기 전에 카탈로그를 다시 검사하세요. 카탈로그 목록은 발견을 확인해 줍니다. 실행을 확인하려면 이 Gateway용 에이전트 키를 발급하세요. 관리자에게 Identity Service 관리 URL과 토큰을 받은 다음 실행합니다.

```bash
export IRIS_IDENTITY_URL='<identity-service-url>'
export IRIS_IDENTITY_TOKEN='<identity-service-admin-token>'
iris context-gateway service key "$IRIS_CONTEXT_GATEWAY_ID" --write .env.gateway
```

이 파일에는 에이전트 연결 값이 들어 있습니다. 소스 관리에 포함하지 마세요. 접근 요구 사항은 [Gateway 인가와 권한](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/authentication/#gateway-authorization-and-grants)을 참고하세요.

연결 값을 로드하고 이 안내서에서 만든 검색 모드 Gateway에서 도구를 발견합니다.

```bash
set -a
source .env.gateway
set +a
iris --json context-gateway tools search '*'
```

실행할 도구를 선택하고, 입력 스키마를 검사하고, 일치하는 인수를 `tool-input.json`에 JSON 객체로 저장합니다. 발견에서 반환된 이름으로 호출하세요.

```bash
iris --json context-gateway tools call '<discovered-tool-name>' --input tool-input.json
```

결과가 성공이고 소스와 일치하는지 확인하세요. 준비된 진료소 데이터를 사용하는 별도의 단계별 안내는 [빠른 시작](quickstart.md)을 참고하세요.

## 기존 Gateway와 Upstream 찾기 {#list-and-inspect-gateways-and-upstreams}

| 작업 | 명령 |
| --- | --- |
| Gateway 나열 | `iris context-gateway service list` |
| 선택한 Gateway 검사 | `iris context-gateway service show "$IRIS_CONTEXT_GATEWAY_ID"` |
| 해당 Upstream 나열 | `iris context-gateway upstream list` |
| Upstream 검사 | `iris context-gateway upstream show support` |

Upstream 인수는 네임스페이스나 반환된 ID일 수 있습니다.

출력을 저장하거나 처리할 때는 `--json`을 `iris` 바로 뒤에 두세요.

```bash
iris --json context-gateway upstream list
```

### HTTP로 리소스 나열하기

HTTP 목록 작업은 `items`와 선택적 `nextCursor`가 들어 있는 페이지를 반환합니다.

```bash
gateway_api GET '/gateways?limit=50' > gateways.json
jq '.items[] | {gatewayId, name}' gateways.json
```

다른 페이지를 가져오려면 반환된 커서를 변경하지 않고 URL 인코딩하여 전달하세요.

```bash
cursor="$(jq -r '.nextCursor // empty' gateways.json)"
if [ -n "$cursor" ]; then
  gateway_api GET /gateways --get \
    --data-urlencode 'limit=50' \
    --data-urlencode "cursor=$cursor" > gateways-next.json
fi
```

Upstream 페이지를 나열하려면 `/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams`를 사용합니다.

## Gateway 변경하기

Gateway의 이름이나 발견 모드를 업데이트합니다.

```bash
iris context-gateway service update "$IRIS_CONTEXT_GATEWAY_ID" \
  --name 'Customer support' \
  --tool-exposure-mode search
```

모든 도구 정의를 직접 노출하려면 `--tool-exposure-mode full`을 사용하세요. [도구 노출 모드](concepts.md#tool-exposure-modes)를 참고하세요.

클라이언트는 다음에 도구 목록을 요청할 때 업데이트된 목록을 받습니다. 정의를 캐시하는 클라이언트는 로컬 목록을 새로 고쳐야 할 수 있습니다.

### 동시 변경 처리하기

CLI는 리소스를 변경하거나 삭제하기 전에 현재 리비전을 읽습니다. 다른 관리자가 먼저 변경하면 작업이 리비전 충돌로 실패할 수 있습니다.

명령을 반복하기 전에 리소스를 다시 검사하고 의도한 변경을 조정하세요.

HTTP로 업데이트할 때는 리소스를 읽고 현재 리비전을 `expectedRevision`으로 보냅니다.

```bash
gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID" > gateway.json
jq '{expectedRevision: .revision, toolExposureMode: "SEARCH"}' gateway.json > update.json
gateway_api PATCH "/gateways/$IRIS_CONTEXT_GATEWAY_ID" \
  --data-binary @update.json > gateway.json
```

리비전은 카운터가 아니라 불투명한 값으로 취급하세요. 오래된 리비전은 문제 유형 `/errors/revision-conflict`와 함께 `412`를 반환합니다.

## 캐싱과 압축 구성하기 {#turn-the-cache-and-compression-on-or-off}

두 기능 모두 Gateway 데이터베이스가 필요하며 배포와 Gateway에서 활성화되어 있어야 합니다.

캐싱에는 결과를 캐시할 도구마다 정책도 필요합니다. 압축은 활성화되어 있는 동안 대상이 되는 큰 결과에 적용되며, 도구 정책으로 그 동작을 바꿀 수 있습니다.

### Gateway 기능 활성화하기

관리자에게 등록된 Gateway 데이터베이스 ID를 받습니다.

```bash
export GATEWAY_DATABASE_ID='<gateway-database-id>'
```

=== "CLI"

    ```bash
    iris context-gateway service update "$IRIS_CONTEXT_GATEWAY_ID" \
      --database-id "$GATEWAY_DATABASE_ID" \
      --cache enabled \
      --compression enabled
    ```

=== "HTTP"

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID" > gateway.json
    jq --arg database "$GATEWAY_DATABASE_ID" \
      '{expectedRevision: .revision, databaseId: $database, cache: "ENABLED", compression: "ENABLED"}' \
      gateway.json > update.json
    gateway_api PATCH "/gateways/$IRIS_CONTEXT_GATEWAY_ID" --data-binary @update.json > gateway.json
    ```

Gateway 데이터베이스는 캐시된 결과와 핸들을 저장합니다. Context Surface의 소스 데이터베이스와는 별개입니다.

| 변경 | 구성할 내용 | 결과 |
| --- | --- | --- |
| 데이터베이스 추가 | 데이터베이스를 선택하고 원하는 기능을 명시적으로 활성화합니다 | 데이터베이스만 추가하면 기존 기능 설정이 유지됩니다. |
| 캐싱 비활성화 | `--cache disabled` | 캐시된 항목에는 여전히 TTL(time to live)이 적용됩니다. |
| 압축 비활성화 | `--compression disabled` | 핸들 도구가 발견에서 사라집니다. 저장된 핸들에는 여전히 만료가 적용됩니다. |
| 데이터베이스 분리 | 같은 업데이트에서 바인딩을 지우고 두 기능을 모두 비활성화합니다 | Gateway가 더 이상 그 데이터베이스를 캐싱이나 압축에 사용하지 않습니다. |

데이터베이스를 분리하려면 다음과 같이 합니다.

```bash
iris context-gateway service update "$IRIS_CONTEXT_GATEWAY_ID" \
  --clear-database \
  --cache disabled \
  --compression disabled
```

HTTP로 업데이트할 때는 `expectedRevision`과 함께 `databaseId: null`, `cache: "DISABLED"`, `compression: "DISABLED"`를 보내세요.

### 압축 데이터베이스 요구 사항

압축에는 Redis JSON을 지원하고 `volatile-*` 제거 정책이나 `noeviction`을 사용하는, 연결 가능한 데이터베이스가 필요합니다. 유한한 `maxmemory`와 `volatile-ttl`을 권장합니다.

- 자체 관리형 배포에서는 `noeviction`과 0인 `maxmemory`도 지원 중단 경고와 함께 여전히 통과합니다. 1.1 이전 릴리스는 `noeviction`만 받습니다.
- Redis Cloud Gateway 데이터베이스는 또한 기본 사용자가 활성화되고 공개 엔드포인트가 있는 활성 상태의 Pro 또는 Essentials 데이터베이스여야 하며, Active-Active일 수 없습니다.

| 상황 | 동작 |
| --- | --- |
| 적합하지 않은 데이터베이스로 압축을 명시적으로 활성화함 | 요청이 `400`으로 실패합니다. `errors[]`의 항목에 `/compression`을 식별하는 `pointer`가 있습니다. |
| 명시적 활성화 확인 중에 데이터베이스에 연결할 수 없음 | 요청이 `503`으로 실패합니다. |
| Gateway를 만들 때 압축을 지정하지 않았고 기능 확인에 실패함 | 압축이 비활성화된 상태로 Gateway가 만들어집니다. |

배포 설정과 메모리 제한은 [캐시와 압축](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/configuration/#cache-and-compression)을 참고하세요.

## 도구 정책 설정하기

정책은 한 Upstream 안의 도구 하나를 구성합니다. 노출된 이름 `support__get_ticket`이 아니라 `get_ticket`과 같이 Upstream 카탈로그에 있는 도구의 정확한 원래 이름을 사용하세요.

| 정책 | CLI 옵션 | API 필드 | 효과 |
| --- | --- | --- | --- |
| 캐시 수명 | `--cache-ttl` | `cache.ttlSeconds` | 대상이 되는 결과를 1~86400초(24시간) 동안 재사용합니다. |
| 핸들 수명 | `--compression-ttl` | `compression.ttlSeconds` | 캡처된 결과를 1~86400초(24시간) 동안 보존합니다. |
| 캡처 비활성화 | `--compression-capture never` | `compression.capture: "NEVER"` | 일반 호출은 결과를 인라인으로 반환합니다. 명시적 핸들 요청은 도구 오류를 반환합니다. |

도구의 압축 정책은 수명을 지정하거나 캡처를 비활성화할 수 있지만 둘 다 할 수는 없습니다. 캐시 정책은 독립적입니다.

### 도구 결과 캐시하기

캐싱할 수 있는 도구를 나열합니다.

```bash
iris context-gateway upstream tools support --cacheable-only
```

`readOnlyHint: false` 또는 `destructiveHint: true`를 선언한 도구는 캐시할 수 없습니다.

Gateway에서 캐싱을 활성화한 다음 정책을 설정합니다.

```bash
iris context-gateway policy set support '<original-tool-name>' --cache-ttl 60s
```

소스 데이터가 얼마나 빨리 바뀌는지를 반영하는 수명을 선택하세요. Gateway에 접근할 수 있는 모든 호출자가 캐시 항목을 공유합니다.

Gateway 캐싱이 비활성화되어 있으면 새로 만들거나 변경한 캐시 정책은 `400`을 반환합니다. 변경하지 않은 기존 정책은 저장된 상태로 남을 수 있습니다.

### 압축 사용자 지정하기

핸들 수명을 5분으로 설정합니다.

```bash
iris context-gateway policy set support '<original-tool-name>' --compression-ttl 5m
```

또는 해당 도구의 캡처를 막습니다.

```bash
iris context-gateway policy set support '<original-tool-name>' --compression-capture never
```

정책을 검사합니다.

```bash
iris context-gateway policy list support
```

지우려는 설정만 제거하세요. 캐시 정책을 제거하려면 다음과 같이 합니다.

```bash
iris context-gateway policy clear support '<original-tool-name>' --cache
```

대신 압축 재정의를 제거하려면 다음과 같이 합니다.

```bash
iris context-gateway policy clear support '<original-tool-name>' --compression
```

압축 재정의를 제거하면 그 도구에 대한 Gateway의 기본 동작이 복원됩니다.

### HTTP 업데이트에서 다른 정책 보존하기

CLI는 도구를 업데이트할 때 관련 없는 정책을 보존합니다. HTTP에서는 기존 정책 맵과 선택한 도구의 다른 설정을 직접 보존하세요.

예를 들어 다음 요청은 도구의 캐시 수명만 변경합니다.

```bash
export ORIGINAL_TOOL_NAME='<original-tool-name>'
gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" > upstream.json

jq --arg tool "$ORIGINAL_TOOL_NAME" '
  (.toolPolicies // {}) as $policies |
  {
    expectedRevision: .revision,
    toolPolicies: (
      $policies + {
        ($tool): (
          ($policies[$tool] // {}) + {
            cache: (($policies[$tool].cache // {}) + {ttlSeconds: 60})
          }
        )
      }
    )
  }
' upstream.json > update.json

gateway_api PATCH "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" \
  --data-binary @update.json > upstream.json
```

Upstream의 엔드포인트를 변경하면 응답의 `droppedToolPolicies`를 검사하세요. 새 카탈로그와 호환되지 않는 정책은 제거될 수 있습니다.

## Upstream 새로 고치거나 비활성화하기 {#refresh-or-disable-an-upstream}

MCP 서버에서 도구를 추가, 제거 또는 변경한 후 새로 고칩니다.

=== "CLI"

    ```bash
    iris context-gateway upstream refresh support
    ```

=== "HTTP"

    ```bash
    gateway_api POST "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID/refresh" > upstream.json
    ```

새로 고치면 새 카탈로그 리비전이 게시됩니다. 이전 리비전과 연결된 캐시된 결과는 더 이상 제공되지 않습니다.

### 도구 비활성화하거나 활성화하기 {#enable-or-disable-an-upstream}

Upstream의 도구를 발견에서 일시적으로 제거합니다.

=== "CLI"

    ```bash
    iris context-gateway upstream disable support
    ```

    다음과 같이 복원합니다.

    ```bash
    iris context-gateway upstream enable support
    ```

=== "HTTP"

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" > upstream.json
    jq '{expectedRevision: .revision, enabled: false}' upstream.json > update.json
    gateway_api PATCH "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" \
      --data-binary @update.json > upstream.json
    ```

    도구를 복원하려면 현재 리비전을 다시 읽고 `enabled: true`를 보내세요.

비활성화해도 등록은 보존됩니다.

## Upstream 자격 증명 업데이트하기 {#rotate-an-upstream-credential}

소스의 베어러 토큰이 바뀌면 등록된 자격 증명을 업데이트합니다.

```bash
export UPSTREAM_TOKEN='<replacement-upstream-token>'
```

=== "CLI"

    ```bash
    iris context-gateway upstream update support --bearer-secret env:UPSTREAM_TOKEN
    ```

    CLI는 명령이 변경하지 않는 인증 방법을 보존합니다.

=== "HTTP"

    이 안내서에서 등록한 베어러 전용 서버의 경우 현재 리비전으로 대체 인증 구성을 보냅니다.

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" > upstream.json
    jq --arg token "$UPSTREAM_TOKEN" '{
      expectedRevision: .revision,
      mcp: {authentication: {methods: [{bearer: {value: $token}}]}}
    }' upstream.json > credential-update.json
    gateway_api PATCH "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" \
      --data-binary @credential-update.json > upstream.json
    rm credential-update.json
    ```

    자격 증명이 들어 있는 요청 파일은 비공개로 유지하고 사용 후 제거하세요.

```bash
unset UPSTREAM_TOKEN
```

자격 증명을 외부 비밀 백엔드에서 직접 관리하고 교체한다면, 이전에 캐시된 결과가 더 이상 제공되지 않도록 교체 후 카탈로그를 새로 고치세요.

## Upstream 또는 Gateway 삭제하기 {#delete-an-upstream-or-a-gateway}

Gateway를 삭제하기 전에 모든 Upstream을 제거하세요. CLI에는 `--cascade` 플래그가 없습니다.

=== "CLI"

    Gateway가 더 이상 도구를 노출하지 않게 하려면 Upstream을 삭제합니다.

    ```bash
    iris context-gateway upstream delete support
    ```

    명령이 확인을 요청합니다. 삭제가 도중에 중지되면 저장한 Upstream ID로 반복하세요. 일부만 삭제된 Upstream은 목록에 더 이상 나타나지 않을 수 있습니다.

    모든 Upstream을 제거한 후 Gateway 삭제를 미리 봅니다.

    ```bash
    iris context-gateway service delete "$IRIS_CONTEXT_GATEWAY_ID" --dry-run
    ```

    그런 다음 삭제합니다.

    ```bash
    iris context-gateway service delete "$IRIS_CONTEXT_GATEWAY_ID"
    ```

=== "HTTP"

    각 리소스의 최신 리비전을 읽고 URL 인코딩하여 `expectedRevision`으로 전달합니다. 먼저 Upstream을 삭제하세요.

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID" > upstream.json
    revision="$(jq -er '.revision | @uri' upstream.json)"
    gateway_api DELETE "/gateways/$IRIS_CONTEXT_GATEWAY_ID/upstreams/$UPSTREAM_ID?expectedRevision=$revision"
    ```

    모든 Upstream을 제거한 후 Gateway를 삭제합니다.

    ```bash
    gateway_api GET "/gateways/$IRIS_CONTEXT_GATEWAY_ID" > gateway.json
    revision="$(jq -er '.revision | @uri' gateway.json)"
    gateway_api DELETE "/gateways/$IRIS_CONTEXT_GATEWAY_ID?expectedRevision=$revision"
    ```

삭제는 정리하기 전에 Upstream에 표시를 남깁니다. 정리가 중지되면 ID로 삭제를 반복하여 끝내세요. 읽기가 일부만 삭제된 Upstream을 찾을 수 없다고 보고할 때의 복구는 [불확실한 작업 재시도하기](limits.md#retry-uncertain-operations)를 참고하세요.

더 이상 필요하지 않은 에이전트 키를 취소하세요. [자격 증명 교체](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/operations/#rotate-credentials)를 참고하세요.

## 관련 안내서

- [Context Surface 관리하기](manage-context-surfaces.md): Redis 데이터를 쿼리하는 도구를 생성합니다.
- [에이전트와 통합하기](agent-integration.md): 에이전트 프레임워크를 연결합니다.
- [컨트롤 플레인 API 레퍼런스](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/control-plane-api-reference/): 요청 및 응답 스키마를 조회합니다.
- [제한과 오류](limits.md): 실패를 진단하고 충돌에서 복구합니다.
