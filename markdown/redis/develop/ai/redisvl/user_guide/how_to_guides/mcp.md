<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/mcp/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL MCP 실행하기

이 안내서에서는 기존 Redis 인덱스에 대해 RedisVL MCP 서버를 실행하고, 동작을 구성하고, 노출하는 MCP 도구를 사용하는 방법을 보여 줍니다.

상위 수준 설계는 [RedisVL MCP](../../concepts/mcp.md)를 참고하세요.

## 시작하기 전에

RedisVL MCP는 다음이 모두 이미 충족되어 있다고 가정합니다.

- Python 3.11 이상이 있음
- Search 기능을 사용할 수 있는 Redis가 있음
- Redis 인덱스가 이미 존재함
- 서버가 사용할 텍스트 필드와 벡터 필드를 알고 있음
- 구성에 필요한 벡터라이저 제공자 의존성을 설치함

MCP 추가 패키지를 설치합니다.

```bash
pip install redisvl[mcp]
```

추가 패키지는 FastMCP 2.13.0 이상 4 미만을 설치합니다. 이전 릴리스에서는 서버가 동작하지 않으므로, FastMCP를 직접 고정한다면 이 범위 안에 머무르세요.

벡터라이저에 제공자 추가 패키지가 필요하다면 그것도 설치합니다.

```bash
pip install redisvl[mcp,openai]
```

## 서버 시작하기

stdio(기본값)로 서버를 실행합니다.

```bash
uvx --from redisvl[mcp] rvl mcp --config /path/to/mcp.yaml
```

원격 MCP 클라이언트를 위해 Streamable HTTP로 실행합니다. 루프백이 아닌 호스트(`--host 0.0.0.0`)에 바인딩하려면 JWT 인증([RedisVL MCP 인증하기](mcp_authentication.md) 참고) 또는 명시적인 `--allow-unauthenticated` 플래그가 필요합니다. 그렇지 않으면 서버가 시작을 거부합니다.

```bash
uvx --from redisvl[mcp] rvl mcp --config /path/to/mcp.yaml --transport streamable-http --host 0.0.0.0 --port 8000 --allow-unauthenticated
```

SSE로 실행합니다.

```bash
uvx --from redisvl[mcp] rvl mcp --config /path/to/mcp.yaml --transport sse --host 0.0.0.0 --port 9000 --allow-unauthenticated
```

!!! warning "경고"

    Streamable HTTP 및 SSE 엔드포인트는 **기본적으로 인증되지 않습니다**. 인증 없이 루프백이 아닌 호스트에 바인딩하면 `--allow-unauthenticated`를 전달하지 않는 한 안전하게 실패하며, 인증 없이 루프백에 바인딩하면 경고만 표시합니다. 실제 배포에서는 `--allow-unauthenticated`를 사용하는 대신 JWT 인증을 활성화하세요([RedisVL MCP 인증하기](mcp_authentication.md) 참고). `--read-only`를 사용하지 않으면 서버에 접근할 수 있는 모든 클라이언트에 `upsert-records` 도구도 노출됩니다.

### 전송 보안(Host / Origin 검증) {#transport-security-host-origin-validation}

HTTP 전송에서 서버는 도구를 실행하기 전에 요청의 `Host` 및 `Origin` 헤더를 허용 목록에 대해 검증합니다. 이는 **기본적으로 켜져** 있으며 [DNS 리바인딩](https://en.wikipedia.org/wiki/DNS_rebinding)을 방어합니다. 이것이 없으면 악의적인 웹 페이지가 자체 호스트 이름을 `127.0.0.1`로 다시 바인딩하고 피해자의 브라우저를 사용하여, 루프백에 바인딩된 서버를 포함한 로컬 MCP 서버에 접근할 수 있습니다.

- **Host:** 허용 목록은 바인드 주소에서 자동으로 도출됩니다. 루프백 바인드는 `localhost`, `127.0.0.1`, `[::1]`을 (포트 유무와 관계없이) 허용하므로 로컬 MCP 클라이언트는 구성 없이 동작합니다.
- **Origin:** `Origin` 헤더가 없는 요청(브라우저가 아닌 MCP 클라이언트에서 일반적임)은 항상 통과합니다. 교차 사이트 `Origin`이 있는 요청은 해당 출처가 명시적으로 허용 목록에 있지 않으면 거부됩니다.

클라이언트에 보이는 `Host`가 바인드 주소와 다른 배포(리버스 프록시, 또는 공개 호스트 이름으로 접근하는 `--host 0.0.0.0` 바인드)에서만 이를 구성하면 됩니다. `REDISVL_MCP_ALLOWED_HOSTS` / `REDISVL_MCP_ALLOWED_ORIGINS` 환경 변수나 구성의 `server.transport_security` 블록을 사용하세요.

```yaml
server:
  redis_url: ${REDIS_URL}
  transport_security:
    allowed_hosts: [mcp.example.com]          # extra Host values to accept
    allowed_origins: [https://app.example.com]  # browser origins to accept
    # allow_any_origin: true                   # trust upstream Origin validation
    # enabled: false                           # disable when a trusted proxy validates
```

!!! note "참고"

    이미 `Host`/`Origin`을 검증하는 리버스 프록시나 게이트웨이 뒤에서는, 프록시가 다시 쓴 헤더가 거부되지 않도록 `server.transport_security.enabled: false`(또는 `allow_any_origin: true`)를 설정하세요.

upsert 없이 검색만 노출하려면 읽기 전용 모드로 실행합니다.

```bash
uvx --from redisvl[mcp] rvl mcp --config /path/to/mcp.yaml --read-only
```

### CLI 플래그

| 플래그 | 기본값 | 목적 |
|---------------|-------------|-----------------------------------------------------------|
| `--config`    | 없음 | MCP YAML 구성 경로(필수) |
| `--transport` | `stdio`     | 전송 프로토콜: `stdio`, `sse` 또는 `streamable-http` |
| `--host`      | `127.0.0.1` | 바인드 주소(`sse`와 `streamable-http`에서만 사용) |
| `--port`      | `8000`      | 바인드 포트(`sse`와 `streamable-http`에서만 사용) |
| `--read-only` | 꺼짐 | 모든 인덱스에서 쓰기 비활성화(전역 읽기 전용) |

### 환경 변수

환경 변수로 부팅 설정을 제어할 수도 있습니다.

| 변수 | 목적 |
|------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `REDISVL_MCP_CONFIG`                     | MCP YAML 구성 경로 |
| `REDISVL_MCP_READ_ONLY`                  | `true`로 설정하면 `upsert-records` 비활성화 |
| `REDISVL_MCP_TOOL_SEARCH_DESCRIPTION`    | 기본 검색 도구 설명 텍스트 설정. 단일 인덱스 서버에서 RedisVL은 스키마에서 도출한 타입이 있는 필터, `exists`, `return_fields` 힌트를 덧붙입니다. 다중 인덱스 서버에서는 클라이언트에 `list-indexes`를 호출하고 `index`를 전달하도록 안내하는 메모를 덧붙입니다 |
| `REDISVL_MCP_TOOL_UPSERT_DESCRIPTION`    | upsert 도구 설명 재정의 |
| `REDISVL_MCP_ALLOWED_HOSTS`              | HTTP 전송에서 (바인드에서 도출한 기본값에 더해) 허용할 추가 `Host` 헤더 값의 쉼표로 구분된 목록 |
| `REDISVL_MCP_ALLOWED_ORIGINS`            | HTTP 전송에서 허용할 브라우저 `Origin` 값의 쉼표로 구분된 목록 |
| `REDISVL_MCP_ALLOW_ANY_ORIGIN`           | `true`로 설정하면 모든 `Origin` 허용(신뢰할 수 있는 프록시 설정용) |
| `REDISVL_MCP_TRANSPORT_SECURITY_ENABLED` | `false`로 설정하면 Host/Origin 검증 비활성화(예: 검증하는 프록시 뒤에서) |

## 원격 MCP 클라이언트 연결하기

Streamable HTTP 또는 SSE 전송을 사용할 때는 MCP 클라이언트가 서버 URL을 가리키게 합니다.

- **Streamable HTTP**: `http://<host>:<port>/mcp`
- **SSE**: `http://<host>:<port>/sse`

**참고:** 여기에서 `<host>`는 서버를 시작할 때 사용한 바인드 주소입니다. 기본값 `127.0.0.1`은 같은 컴퓨터의 연결만 받습니다. 다른 컴퓨터의 연결을 허용하려면 `--host 0.0.0.0`으로 서버를 시작하고 클라이언트 URL에 컴퓨터의 실제 IP나 호스트 이름을 사용하세요. `0.0.0.0` 바인드에는 단일한 표준 `Host`가 없으므로, 클라이언트에 보이는 호스트 이름을 `REDISVL_MCP_ALLOWED_HOSTS`(또는 `server.transport_security.allowed_hosts`)에 추가하세요. 그렇지 않으면 Host 검증이 해당 요청을 거부합니다. [전송 보안](#transport-security-host-origin-validation)을 참고하세요.

예를 들어 `192.168.1.10:8000`에서 실행 중인 Streamable HTTP 서버에 연결하도록 원격 MCP 클라이언트를 구성하려면 다음과 같이 합니다.

```json
{
  "mcpServers": {
    "redisvl": {
      "url": "http://192.168.1.10:8000/mcp",
      "transport": "streamable-http"
    }
  }
}
```

## 구성 예제

이 예제는 하나의 논리 MCP 서버를 `knowledge`라는 기존 Redis 인덱스 하나에 바인딩합니다. 구성된 인덱스가 하나인 경우가 가장 단순한 배포이며, 호출자는 인덱스 이름을 지정할 필요가 전혀 없습니다. 같은 서버에서 여러 인덱스를 노출하려면 아래의 [다중 인덱스]()를 참고하세요.

구성은 `${REDIS_URL}`과 `${OPENAI_API_KEY}`를 환경 변수 자리 표시자로 사용합니다. 이 값은 서버가 시작될 때 해석됩니다. `${VAR:-default}`를 사용하여 대체 값을 제공할 수도 있습니다.

```yaml
server:
  redis_url: ${REDIS_URL}

indexes:
  knowledge:
    redis_name: knowledge

    vectorizer:
      class: OpenAITextVectorizer
      model: text-embedding-3-small
      api_config:
        api_key: ${OPENAI_API_KEY}

    schema_overrides:
      fields:
        - name: embedding
          type: vector
          attrs:
            dims: 1536
            datatype: float32

    search:
      type: hybrid
      params:
        text_scorer: BM25STD
        stopwords: english
        vector_search_method: KNN
        combination_method: LINEAR
        linear_text_weight: 0.3

    runtime:
      text_field_name: content
      vector_field_name: embedding
      default_embed_text_field: content
      default_limit: 10
      max_limit: 25
      max_result_window: 1000
      max_upsert_records: 64
      skip_embedding_if_present: true
      startup_timeout_seconds: 30
      request_timeout_seconds: 60
      max_concurrency: 16
```

### 이 구성의 의미

- `redis_name`은 Redis에 이미 존재하는 인덱스를 가리켜야 합니다
- `search.type`은 모든 MCP 호출자의 검색 동작을 고정합니다
- `runtime.text_field_name`은 `fulltext` 및 `hybrid` 검색에 필요합니다
- `runtime.vector_field_name`은 `vector` 및 `hybrid` 검색에 필요하며, 일반 전문 검색 배포에서는 선택 사항입니다
- `runtime.default_embed_text_field`는 upsert 중에 서버가 임베딩을 생성해야 할 때만 필요합니다
- `vectorizer`는 쿼리 임베딩과 서버 측 임베딩에 필요하지만, fulltext 전용 구성에서는 선택 사항입니다
- `runtime.max_result_window`는 최대 `offset + limit`을 제한하여 깊은 페이징을 제한합니다
- `runtime.startup_timeout_seconds`는 바인딩의 세 가지 시작 단계를 제한합니다. 하나의 마감 시간을 공유하는 Redis 연결과 첫 번째 `INFO`, 그다음 인덱스 읽기, 그다음 벡터라이저 구축입니다
- `schema_overrides`는 Redis에서 검색한 불완전한 필드 속성을 보완하는 데만 사용합니다

### Fulltext 전용 구성

벡터를 사용하지 않는 배포에서는 벡터 전용 설정을 완전히 생략합니다.

```yaml
server:
  redis_url: ${REDIS_URL}

indexes:
  knowledge:
    redis_name: knowledge

    search:
      type: fulltext
      params:
        text_scorer: BM25STD
        stopwords: english

    runtime:
      text_field_name: content
      default_limit: 10
      max_limit: 25
      max_result_window: 1000
      max_upsert_records: 64
      skip_embedding_if_present: true
      startup_timeout_seconds: 30
      request_timeout_seconds: 60
      max_concurrency: 16
```

### 다중 인덱스

`indexes` 매핑에는 둘 이상의 바인딩이 들어갈 수 있습니다. 각 항목은 논리 ID를 키로 하고, `redis_name`을 통해 자체 기존 Redis 인덱스를 가리키며, 자체 `search`, `runtime`, 선택적 `vectorizer`를 가집니다. 아래 예제는 같은 서버에서 쓰기 가능한 벡터 인덱스 `knowledge`와 읽기 전용 전문 검색 인덱스 `tickets`를 함께 노출합니다.

```yaml
server:
  redis_url: ${REDIS_URL}

indexes:
  knowledge:
    redis_name: knowledge
    description: Internal runbooks and operational guidance.

    vectorizer:
      class: OpenAITextVectorizer
      model: text-embedding-3-small
      api_config:
        api_key: ${OPENAI_API_KEY}

    search:
      type: vector

    runtime:
      text_field_name: content
      vector_field_name: embedding
      default_embed_text_field: content
      default_limit: 10
      max_limit: 25

  tickets:
    redis_name: support-tickets
    description: Read-only mirror of resolved support tickets.
    read_only: true

    search:
      type: fulltext
      params:
        text_scorer: BM25STD
        stopwords: english

    runtime:
      text_field_name: body
      default_limit: 10
      max_limit: 50
```

참고:

- 각 바인딩은 시작할 때 독립적으로 검사하고 검증합니다. 시작은 전부 아니면 전무입니다. 어느 바인딩이라도 실패하면 서버가 시작되지 않습니다.
- 선택적인 인덱스별 `description` 및 `read_only` 플래그는 `list-indexes`를 통해 표시됩니다.
- 서버 전체가 전역 읽기 전용 모드가 아니더라도 `read_only: true`는 해당 바인딩이 쓰기를 거부하게 합니다. `knowledge`는 여전히 쓰기 가능하므로 `upsert-records` 도구가 등록되며, `tickets`를 대상으로 하는 upsert는 `forbidden`으로 거부됩니다.
- 단일 인덱스 구성은 변경 없이 계속 동작합니다. 바인딩을 추가해도 유일한 바인딩인 경우의 동작은 바뀌지 않습니다.

### 인덱스 선택

다중 인덱스 서버에서 `search-records`와 `upsert-records`는 대상 논리 ID를 지정하는 선택적 `index` 인수를 받습니다.

- 정확히 하나의 인덱스가 구성되어 있으면 `index`를 생략할 수 있으며 해당 바인딩으로 해석됩니다.
- 여러 인덱스가 구성되어 있을 때 `index`를 생략하면 `invalid_request`가 반환됩니다. 알 수 없는 ID도 `invalid_request`를 반환합니다.
- 클라이언트는 먼저 [`list-indexes`]()를 호출하여 사용 가능한 ID와 필터링 가능한 필드를 알아내야 합니다.

### 사용자 정의 도구 프로필

**프로필**은 일부 인수를 미리 채우고 고정하여 `search-records`를 자체 이름과 설명으로 게시합니다. Python 없이 구성만으로 이루어지며, 기본 제공 도구 호출로 해석되므로 같은 제한, 읽기 전용 정책, 인증 범위 지정, 오류 계약을 상속합니다.

```yaml
server:
  redis_url: redis://localhost:6379
  builtin_tools:
    search-records: disabled          # the curated tool replaces it

indexes:
  tickets:
    redis_name: support-tickets
    search:
      type: fulltext
    runtime:
      text_field_name: body
      default_limit: 5
      max_limit: 20

custom_tools:
  - name: search-resolved-tickets
    based_on: search-records
    index: tickets
    description: >
      Search resolved customer support tickets by relevance.
      Use this to find how a similar problem was fixed before.
    lock:
      return_fields: [subject, resolution, created_at]
      filter: { field: status, op: eq, value: resolved }
    params:
      limit: { expose: true, max: 10 }
      filter: { expose: true }
```

클라이언트가 `search-resolved-tickets`에서 보는 것은 다음과 같습니다.

- `query`(필수), `limit`(≤ 10), `offset`, `filter`. 그 외에는 없습니다.
- `index` 인수 없음: 바인딩은 구성의 `index:`로 고정됩니다.
- `return_fields` 인수 없음: 프로젝션을 잠그면 계약에서 제거됩니다.
- `filter`는 **객체** 형태만 받습니다. 원시 문자열 필터는 거부됩니다. 규격을 준수하는 클라이언트에서는 공개된 스키마가, 그 외에는 도구 자체가 거부합니다.

알아 둘 만한 규칙은 다음과 같습니다.

- **`params`에 나열하지 않은 것은 모두 노출된 상태로 유지됩니다.** 필터만 잠그면 기본 제공 도구 계약의 나머지는 그대로 유지됩니다.
- **잠긴 필터와 호출자 필터는 AND로 결합됩니다.** 호출자는 잠긴 범위 안에서 좁힐 수 있지만 절대 그 이상으로 넓힐 수 없습니다. 호출자의 `or`는 잠긴 AND를 대체하는 것이 아니라 그 안에 중첩됩니다.
- **`params.limit.max`는 어느 쪽이든 결과 수를 제한합니다.** 생략된 `limit`은 `default_limit`으로 넘어가지 않고 상한이 적용되며, 상한을 넘는 명시적 요청은 `invalid_request`를 반환합니다. `expose: false`를 사용하면 상한이 고정된 결과 수가 됩니다. 상한은 바인딩의 `max_limit`을 초과할 수 없습니다. 이는 접근 가능한 총 데이터가 아니라 페이지 크기를 제한합니다. `offset`은 여전히 `max_result_window` 안에서 페이징합니다.
- **`suppress_schema_hints: true`**는 설명에서 자동 생성된 필터/반환 필드 힌트를 제거합니다. 기본적으로 힌트는 모델이 여전히 사용할 수 있는 인수에 대해서만 덧붙습니다.
- **`index`는 정확히 하나의 인덱스가 구성된 경우에만 생략할 수 있습니다.**

`builtin_tools`는 프로필과 독립적입니다. 이를 사용하여 기본 제공 도구를 공개하지 않을 수 있습니다. 예를 들어 읽기만 해야 하는 서버에서는 `upsert-records: disabled`를 사용합니다. 다중 인덱스 서버에서 `list-indexes`를 비활성화하면 경고가 로깅됩니다. `search-records`가 클라이언트에 인덱스 ID를 알아내기 위해 이를 호출하라고 안내하기 때문입니다.

잘못된 구성은 첫 호출이 아니라 시작할 때 실패합니다. 기본 제공 도구와 충돌하거나 예약된 `redisvl-`/`redisvl_` 접두사를 사용하는 이름, 중복된 이름, 누락되었거나 알 수 없는 `index`, `max_limit`을 넘는 상한, `query` 숨기기, `return_fields`를 노출하면서 동시에 잠그기, 인덱스에 없는 필드를 지정하는 잠긴 필터나 프로젝션이 여기에 해당합니다. 인식되지 않는 키도 거부되므로, `lock`의 오타는 잠긴 것처럼 보이지만 아무것도 강제하지 않는 도구를 조용히 만들어 내는 대신 분명하게 실패합니다.

### 클레임 주입을 사용한 테넌트 범위 지정

테넌트가 하나의 인덱스를 공유할 때 프로필은 모델이 필터를 전달할 것이라고 신뢰하는 대신 호출자의 검증된 토큰에서 테넌트를 가져올 수 있습니다. 여기에는 인증이 필요하므로 예제에서 이를 구성합니다. 해당 블록의 나머지는 [RedisVL MCP 인증하기](mcp_authentication.md)를 참고하세요.

인덱스에는 모든 문서에 태그로 된 테넌트가 필요합니다. ID 제공자가 하나의 대소문자 형태를 보장하지 않는 한 `CASESENSITIVE`로 선언하세요. 그렇지 않으면 태그 필드는 `Acme`와 `acme`를 같은 테넌트로 취급합니다.

```yaml
# The RedisVL schema the index was created from
index:
  name: customer-kb
  prefix: kb
fields:
  - name: content
    type: text
  - name: org_id
    type: tag
    attrs:
      case_sensitive: true
```

그런 다음 프로필이 이를 가리키게 합니다.

```yaml
server:
  redis_url: redis://localhost:6379
  builtin_tools:
    search-records: disabled          # both built-ins reach the index unscoped,
    upsert-records: disabled          # so the server refuses to start with either on
  auth:
    type: jwt
    jwks_uri: ${MCP_JWKS_URI}
    issuer: ${MCP_ISSUER}
    audience: api://redisvl-mcp
    required_claims: [exp, iat, "https://acme.example/org"]

indexes:
  customer_kb:
    redis_name: customer-kb
    search:
      type: fulltext
    runtime:
      text_field_name: content

custom_tools:
  - name: search-customer-kb
    index: customer_kb
    description: Search this customer's knowledge base.
    lock:
      inject:
        - field: org_id
          from: claim
          claim: "https://acme.example/org"
          required: true
```

HTTP로 제공합니다.

```bash
rvl mcp --config /path/to/mcp_config.yaml --transport streamable-http
```

클라이언트가 `search-customer-kb`에서 보는 것은 다음과 같습니다.

- `query`(필수), `limit`, `offset`, `filter`, `return_fields`. `org_id`에 대한 인수는 없습니다. 그래도 `org_id`를 전달하는 호출은 거부됩니다.
- 필드 힌트에 `content`는 나열하지만 `org_id`는 나열하지 않는 설명.
- 자체 테넌트의 결과만. `org_id`를 지정하는 `filter`는 주입된 값과 AND로 결합되므로 다른 테넌트를 지정하면 아무것도 반환하지 않습니다. `return_fields`를 잠가 제외하지 않는 한 결과에는 여전히 `org_id`가 포함되며, 항상 호출자 자신의 값입니다.

테넌트 범위 없이 같은 Redis 인덱스에 접근할 수 있는 다른 것이 있으면 서버는 시작을 거부합니다. `search-records`, 해당 인덱스에 대한 모든 바인딩이 `read_only`가 아닌 경우의 `upsert-records`, `lock.inject`가 다른(없는 경우 포함) 해당 인덱스의 다른 사용자 정의 도구, 또는 이에 바인딩된 모든 코드 도구가 여기에 해당합니다. `redis_name`을 공유하는 바인딩은 같은 인덱스이므로, 하나의 문서 집합에 대한 벡터 도구와 전문 검색 도구는 같은 범위를 주입해야 합니다. 이러한 각 경로는 모든 호출자에게 프로필을 우회하는 길을 제공하며, 쓰기는 다른 테넌트의 문서를 작성자 자신의 것으로 다시 태그할 수 있습니다. 문서는 서버 외부에서 수집하고, ID 제공자가 내보내는 그대로 `org_id`를 표시하세요.

내부 지원 검색처럼 여러 테넌트에 걸쳐 읽어야 하는 도구는 자체 인증이 있는 별도의 서버에 두어야 합니다. 한 서버의 모든 도구는 같은 읽기 범위 뒤에 있으므로 어떤 테넌트든 이를 호출할 수 있습니다.

`required_claims`에 테넌트 클레임을 나열하면 검증기가 도구를 실행하기 전에 해당 클레임이 없는 토큰을 거부합니다. 이는 존재 여부만 확인합니다. 프로필은 여전히 모든 호출에서 값을 검증하며, 누락되었거나, 비어 있거나, 목록 값이거나, 그 밖에 사용할 수 없는 클레임은 쿼리를 실행하기 전에 `forbidden` 오류로 거부합니다.

서버는 인증이 없거나, `stdio`를 사용하거나, 인덱스가 인덱싱된 태그로 보유하지 않은 필드에 대해서는 주입하는 프로필의 시작을 거부합니다. `stdio` 확인은 서버를 `rvl mcp` 또는 `run_async`로 시작할 때 적용됩니다. 보장이 무엇을 포함하고 무엇에 의존하는지는 [RedisVL MCP](../../concepts/mcp.md)의 위협 모델을 읽어 보세요.

### Python에서 등록하는 코드 도구

도구에 프로필로 표현할 수 없는 로직이 필요하다면, 비동기 함수로 작성하고 서버를 실행하기 전에 서버에 등록하세요. 이는 자체 Python 프로세스에서 시작하는 서버에 적합합니다.

```python
from typing import cast

from redisvl.mcp import MCPSettings, RedisVLMCPServer, ToolContext, WritableIndexHandle
from redisvl.query import FilterQuery
from redisvl.query.filter import Tag

server = RedisVLMCPServer(MCPSettings(config="/path/to/mcp_config.yaml"))

@server.code_tool(index="tickets")
async def open_tickets_for_product(ctx: ToolContext, product: str, limit: int = 5) -> dict:
    """List open support tickets for a product."""
    query = FilterQuery(
        filter_expression=(Tag("status") == "open") & (Tag("product") == product),
        return_fields=["subject", "created_at"],
        num_results=limit,
    )
    return {"tickets": await ctx.index.query(query)}

@server.code_tool(index="tickets", writes=True, scope="tickets.triage")
async def delete_spam_ticket(ctx: ToolContext, ticket_id: str) -> dict:
    """Delete a support ticket that triage has marked as spam."""
    index = cast(WritableIndexHandle, ctx.index)
    ticket = await index.fetch(ticket_id)
    if ticket is None or ticket.get("status") != "spam":
        raise ValueError(f"ticket {ticket_id} is not marked as spam")
    return {"deleted": await index.drop_documents(ticket_id)}

server.run(transport="streamable-http", host="127.0.0.1", port=8000)
```

클라이언트가 보는 것은 다음과 같습니다.

- `product`(필수)와 `limit`을 받고 docstring으로 설명되는 `open-tickets-for-product`.
- `ticket_id`를 받는 `delete-spam-ticket`. 인증이 구성되어 있으면 호출자에게 서버의 읽기 및 쓰기 범위와 `tickets.triage`가 필요하고, 구성되어 있지 않으면 범위를 확인하지 않습니다. 어느 쪽이든 이 도구는 이미 스팸으로 표시되지 않은 것은 삭제하지 않습니다.
- 두 도구 모두 컨텍스트나 인덱스에 대한 인수는 없습니다.

알아 둘 만한 규칙은 다음과 같습니다.

- **코드 도구는 `ctx.index`를 통해서만 Redis에 접근합니다.** 여기에는 읽기 메서드가 있고, `writes=True`로 등록한 도구에는 몇 가지 제한된 쓰기가 추가됩니다. 레코드는 전체 Redis 키가 아니라 문서 ID로 주소를 지정하므로 도구는 인덱스의 키 접두사 아래에 머무릅니다. 이는 접두사가 겹치는 인덱스를 분리하지 못하며, 비어 있거나 구분자 문자로만 이루어진 접두사는 모든 키를 포함합니다. 접두사가 여러 개인 인덱스에서 ID는 첫 번째 접두사만 가리킵니다. `load`는 문서 ID를 반환하고, `ctx.index.document_id(hit["id"])`는 검색 결과의 키를 문서 ID로 바꿉니다. Redis 클라이언트는 없으며 인덱스를 만들거나, 삭제하거나, 지울 방법도 없습니다.
- **쓰기 도구는 타입 검사기를 위해 캐스트가 필요합니다.** `ctx.index`의 타입은 `IndexHandle`입니다. `writes=True`로 등록한 도구에서는 `delete-spam-ticket`이 보여 주는 것처럼 `cast(WritableIndexHandle, ctx.index)`가 타입 검사기에 쓰기 메서드를 제공합니다. 두 타입 모두 `redisvl.mcp`에서 내보냅니다.
- **모든 호출에는 제한이 있습니다.** 각 `ctx.index` 호출은 동시성 상한 아래의 슬롯 하나를 차지하고 바인딩의 `request_timeout_seconds`로 제한되며, 전체 도구 호출도 같은 타임아웃으로 제한됩니다.
- **문제를 보고하려면 예외를 발생시키세요.** `ValueError`는 `invalid_request`로 클라이언트에 도달하며, 오류 코드를 직접 선택하려면 `RedisVLMCPError`를 발생시키세요. 이렇게 발생시킨 오류에는 서버가 부분 쓰기 경고를 추가하지 않으므로, 도구가 이미 레코드를 기록했을 수 있다면 메시지에 그렇게 적으세요.
- **시작하기 전에 등록하세요.** 도구는 첫 시작 시 한 번 등록되므로, 그 이후에 등록한 도구는 거부됩니다.

프로필이 `lock.inject`로 범위를 지정한 인덱스에 바인딩된 코드 도구는 시작을 거부합니다. 테넌트 범위를 적용한다는 것을 보여 주는 것이 없기 때문입니다. 전체 계약은 [RedisVL MCP](../../concepts/mcp.md)의 코드 도구 절을 읽어 보세요.

### 모듈에서 로드하는 코드 도구

`rvl mcp`에서 코드 도구를 제공하려면 모듈에 넣고, 각각을 `@code_tool`로 표시하고, 구성에 모듈 이름을 지정합니다. `@code_tool`은 `server.code_tool`과 같은 인수를 받지만 함수를 표시하기만 합니다. 모듈이 `code_tool_modules`에 나열되어 있지 않으면 아무것도 등록되지 않습니다. Python에서 서버를 구축할 때는 대신 `server.code_tool`을 사용하세요.

```python
# myapp/support_tools.py
from redisvl.mcp import ToolContext, code_tool
from redisvl.query import CountQuery
from redisvl.query.filter import Tag

@code_tool(index="tickets", namespace="support")
async def count_open_tickets(ctx: ToolContext, product: str) -> dict:
    """Count open support tickets for a product."""
    open_for_product = (Tag("status") == "open") & (Tag("product") == product)
    return {"open": await ctx.index.query(CountQuery(open_for_product))}
```

```yaml
server:
  redis_url: redis://localhost:6379
  allow_code_tools: true
  code_tool_modules: [myapp.support_tools]

indexes:
  tickets:
    redis_name: support-tickets
    search:
      type: fulltext
    runtime:
      text_field_name: body
```

```bash
PYTHONPATH=/path/to/project rvl mcp --config /path/to/mcp_config.yaml
```

클라이언트는 `product`를 받는 `support-count-open-tickets`를 봅니다.

알아 둘 만한 규칙은 다음과 같습니다.

- **`allow_code_tools: true`가 필요합니다.** 모듈을 가져오면 서버의 권한으로 코드가 실행되므로, 이것 없이 `code_tool_modules`를 나열하는 구성은 로드에 실패합니다. 기본값은 `false`입니다.
- **모듈을 가져올 수 있어야 합니다.** 패키지로 설치하거나 해당 디렉터리를 `PYTHONPATH`에 넣으세요. `rvl`은 작업 디렉터리를 가져오기 경로에 추가하지 않습니다. `uvx`에서는 모듈과 모듈이 가져오는 모든 것이 `uvx`가 구축하는 환경에 설치되어 있어야 합니다. 예를 들어 `--with`로 패키지 이름을 지정합니다.
- **표시된 함수만 등록됩니다.** 같은 모듈의 도우미는 게시되지 않으며, 나열된 두 번째 모듈로 가져온 도구는 한 번만 등록됩니다.
- **아무것도 추가하지 않는 모듈은 시작을 실패시킵니다.** 가져올 수 없거나 `@code_tool` 함수가 없는 모듈은 이름과 함께 보고됩니다.

## 도구 계약

RedisVL MCP는 구현이 소유하는 작은 계약을 노출합니다.

### `list-indexes`

`list-indexes`는 항상 사용할 수 있으며 인수를 받지 않습니다. 다중 인덱스 서버에서 어떤 논리 ID가 존재하는지, 각각을 어떻게 필터링하는지 알아내려면 먼저 호출하세요.

응답 페이로드 예:

```json
{
  "indexes": [
    {
      "id": "knowledge",
      "description": "Internal runbooks and operational guidance.",
      "upsert_available": true,
      "fields": [
        { "name": "title", "type": "text" },
        { "name": "category", "type": "tag" },
        { "name": "rating", "type": "numeric" }
      ],
      "limits": { "max_limit": 25 }
    },
    {
      "id": "tickets",
      "description": "Read-only mirror of resolved support tickets.",
      "upsert_available": false,
      "fields": [
        { "name": "category", "type": "tag" }
      ],
      "limits": { "max_limit": 50 }
    }
  ]
}
```

참고:

- `upsert_available`은 바인딩의 유효한 쓰기 가능 여부를 반영합니다(전역 읽기 전용 **또는** 인덱스별 `read_only` 플래그)
- `fields`는 인덱스에서 검색한 필터링 가능한 필드를 나열합니다. 벡터 필드와 구성된 임베딩 소스 텍스트 필드는 의도적으로 생략됩니다
- `limits`에는 명시적으로 구성한 런타임 제한(`max_limit`이나 `max_upsert_records` 등)만 포함되며, 기본값은 반환하지 않습니다
- 기반 Redis 인덱스 이름(`redis_name`)은 절대 노출되지 않습니다
- `description`은 해당 바인딩에 구성된 경우에만 나타납니다

### `search-records`

인수:

- `index`(선택 사항. 여러 인덱스가 구성된 경우 필수)
- `query`
- `limit`
- `offset`
- `filter`
- `return_fields`

요청 페이로드 예:

```json
{
  "index": "knowledge",
  "query": "incident response runbook",
  "limit": 2,
  "offset": 0,
  "filter": {
    "and": [
      { "field": "category", "op": "eq", "value": "operations" },
      { "field": "rating", "op": "gte", "value": 4 }
    ]
  },
  "return_fields": ["title", "content", "category", "rating"]
}
```

응답 페이로드 예:

```json
{
  "index": "knowledge",
  "search_type": "hybrid",
  "offset": 0,
  "limit": 2,
  "results": [
    {
      "id": "knowledge:runbook:eu-failover",
      "score": 0.82,
      "score_type": "hybrid_score",
      "record": {
        "title": "EU failover runbook",
        "content": "Restore traffic after a regional failover.",
        "category": "operations",
        "rating": 5
      }
    }
  ]
}
```

참고:

- `index`는 논리 바인딩을 선택합니다. 단일 인덱스 서버에서만 생략하세요. 해석된 ID는 응답에 다시 표시됩니다
- `search_type`은 요청 인수가 아니라 응답 메타데이터입니다
- `return_fields`를 생략하면 RedisVL MCP는 벡터가 아닌 모든 필드를 반환합니다
- 구성된 벡터 필드를 반환하는 것은 거부됩니다
- `filter`는 원시 문자열이나 JSON DSL 객체를 받습니다
- `search-records` 도구 설명에는 타입이 있는 JSON DSL 필터 필드, 객체 필터 `exists` 지원, 유효한 `return_fields`에 대해 스키마에서 도출한 힌트가 포함됩니다
- `offset + limit`은 `runtime.max_result_window` 안에 있어야 합니다
- 시작 시 MCP가 예약한 점수 메타데이터 필드 이름을 사용하는 스키마를 거부합니다.
    `id`, `__key`, `key`, `score`, `vector_distance`, `__score`, `text_score`, `vector_similarity`, `hybrid_score`

### `upsert-records`

인수:

- `index`(선택 사항. 여러 인덱스가 구성된 경우 필수)
- `records`
- `id_field`
- `skip_embedding_if_present`

요청 페이로드 예:

```json
{
  "index": "knowledge",
  "records": [
    {
      "doc_id": "doc-42",
      "content": "Updated operational guidance for failover handling.",
      "category": "operations",
      "rating": 5
    }
  ],
  "id_field": "doc_id"
}
```

응답 페이로드 예:

```json
{
  "index": "knowledge",
  "status": "success",
  "keys_upserted": 1,
  "keys": ["knowledge:doc-42"]
}
```

참고:

- `index`는 논리 바인딩을 선택합니다. 단일 인덱스 서버에서만 생략하세요. 해석된 ID는 응답에 다시 표시됩니다
- 모든 바인딩이 읽기 전용이면(전역 읽기 전용 모드이거나 모든 바인딩이 `read_only: true`를 설정하면) 이 도구는 등록되지 않습니다
- 읽기 전용 바인딩을 대상으로 하는 쓰기는, 다른 바인딩이 쓰기 가능하여 도구가 등록되어 있더라도 데이터가 변경되기 전에 `forbidden`으로 거부됩니다
- 서버 측 임베딩이 구성되어 있으면 임베딩이 필요한 레코드에 `runtime.default_embed_text_field`가 포함되어야 합니다
- `skip_embedding_if_present`가 `true`이면 구성된 벡터 필드가 이미 포함된 레코드는 재임베딩을 건너뛸 수 있습니다
- 벡터 필드가 구성되어 있지만 서버 측 임베딩이 비활성화되어 있으면 호출자가 벡터를 명시적으로 제공해야 합니다
- 연결 끊김 등으로 도중에 실패한 쓰기는 이미 일부 레코드를 저장했을 수 있으며, 오류 메시지에 그렇게 표시됩니다. 재시도가 새 키로 다시 저장하지 않고 해당 레코드를 덮어쓰도록 `id_field`를 전달하세요

## 검색 예제

### 검색 우선 다중 인덱스 흐름

다중 인덱스 서버에서는 먼저 `list-indexes`를 호출하고, 응답에서 논리 ID를 고른 다음 `index`로 전달합니다.

```json
{
  "index": "knowledge",
  "query": "cache invalidation incident",
  "limit": 3,
  "return_fields": ["title", "content", "category"]
}
```

같은 `index` 인수가 `upsert-records` 쓰기를 특정 바인딩으로 라우팅합니다.

```json
{
  "index": "knowledge",
  "records": [
    { "doc_id": "doc-7", "content": "New runbook entry", "category": "operations" }
  ],
  "id_field": "doc_id"
}
```

단일 인덱스 서버에서는 `index`를 완전히 생략할 수 있으며, 아래 예제는 이 하위 호환 형태를 보여 줍니다.

### 읽기 전용 벡터 검색

어시스턴트가 데이터를 검색하기만 해야 할 때는 읽기 전용 모드를 사용합니다.

```bash
uvx --from redisvl[mcp] rvl mcp --config /path/to/mcp.yaml --read-only
```

`search.type`이 `vector`이면 호출자는 쿼리, 필터, 페이지네이션, 필드 프로젝션만 보냅니다.

```json
{
  "query": "cache invalidation incident",
  "limit": 3,
  "return_fields": ["title", "content", "category"]
}
```

### 원시 문자열 필터

원시 Redis 필터 문자열을 변경 없이 전달합니다.

```json
{
  "query": "science",
  "filter": "@category:{science}",
  "return_fields": ["content", "category"]
}
```

### JSON DSL 필터

DSL은 논리 연산자와 타입을 검사하는 필드 연산자를 지원합니다.

```json
{
  "query": "science",
  "filter": {
    "and": [
      { "field": "category", "op": "eq", "value": "science" },
      { "field": "rating", "op": "gte", "value": 4 }
    ]
  },
  "return_fields": ["content", "category", "rating"]
}
```

### 페이지네이션과 필드 프로젝션

```json
{
  "query": "science",
  "limit": 1,
  "offset": 1,
  "return_fields": ["content", "category"]
}
```

### `schema_overrides`를 사용한 하이브리드 검색

Redis 검사로 완전한 벡터 속성을 복구할 수 없을 때는 `schema_overrides`를 사용한 다음 하이브리드 동작을 구성에 유지합니다.

```yaml
schema_overrides:
  fields:
    - name: embedding
      type: vector
      attrs:
        algorithm: flat
        dims: 1536
        datatype: float32
        distance_metric: cosine

search:
  type: hybrid
  params:
    text_scorer: BM25STD
    stopwords: english
    vector_search_method: KNN
    combination_method: LINEAR
    linear_text_weight: 0.3
```

MCP 호출자는 여전히 같은 형태의 요청을 보냅니다.

```json
{
  "query": "legacy cache invalidation flow",
  "filter": { "field": "category", "op": "eq", "value": "release-notes" },
  "return_fields": ["title", "content", "release_version"]
}
```

## Upsert 예제

### 새 레코드 자동 임베딩하기

레코드에 구성된 벡터 필드가 없으면 RedisVL MCP는 `runtime.default_embed_text_field`를 임베딩하고 결과를 기록합니다.

```json
{
  "records": [
    {
      "content": "First upserted document",
      "category": "science",
      "rating": 5
    },
    {
      "content": "Second upserted document",
      "category": "health",
      "rating": 4
    }
  ]
}
```

### `id_field`로 기존 레코드 업데이트하기

```json
{
  "records": [
    {
      "doc_id": "doc-1",
      "content": "Updated content",
      "category": "engineering",
      "rating": 5
    }
  ],
  "id_field": "doc_id"
}
```

### `skip_embedding_if_present`로 재임베딩 제어하기

```json
{
  "records": [
    {
      "doc_id": "doc-2",
      "content": "Existing content",
      "category": "science",
      "rating": 4
    }
  ],
  "id_field": "doc_id",
  "skip_embedding_if_present": false
}
```

upsert 중에 서버가 임베딩을 다시 생성하게 하려면 `skip_embedding_if_present`를 `false`로 설정합니다. 대부분의 경우 호출자는 벡터 필드를 생략하고 서버가 `runtime.default_embed_text_field`에서 임베딩을 관리하게 해야 합니다.

### 임베딩 없는 일반 쓰기

fulltext 전용 인덱스의 경우 `upsert-records`는 벡터라이저나 벡터 필드 구성 없이 레코드를 기록할 수 있습니다.

```json
{
  "records": [
    {
      "content": "Updated FAQ entry",
      "category": "support",
      "rating": 5
    }
  ]
}
```

벡터 필드를 구성했지만 서버 측 임베딩 지원을 생략했다면, 호출자는 서버가 벡터를 생성하기를 기대하지 말고 각 레코드에 벡터를 보내야 합니다.

## 문제 해결

### MCP 의존성 누락

`rvl mcp`가 선택적 의존성이 누락되었다고 보고하면 MCP 추가 패키지를 설치하세요.

```bash
pip install redisvl[mcp]
```

구성된 벡터라이저에 제공자 SDK가 필요하다면 해당 제공자 추가 패키지도 설치하세요. fulltext 전용 구성에서는 벡터라이저를 완전히 생략할 수 있습니다.

### 구성된 Redis 인덱스가 존재하지 않음

서버는 기존 인덱스에만 바인딩합니다. 먼저 인덱스를 만든 다음 `indexes.<id>.redis_name`이 해당 인덱스 이름을 가리키게 하세요.

### 필수 환경 변수 누락

YAML 값은 `${VAR}` 및 `${VAR:-default}` 치환을 지원합니다. 필수 변수가 누락되면 서버가 도구를 등록하기 전에 시작이 실패합니다.

### 벡터라이저 차원 불일치

벡터라이저의 dims가 구성된 벡터 필드의 dims와 일치하지 않으면 시작이 실패합니다. 임베딩 모델과 유효한 벡터 필드 차원이 일치하는지 확인하세요.

### 하이브리드 구성에는 네이티브 런타임 지원이 필요함

일부 하이브리드 매개변수는 Redis 8.4 이상이 필요한 네이티브 하이브리드 검색(`FT.HYBRID`)에 의존합니다. 이전 서버에서는 `knn_ef_runtime` 같은 네이티브 전용 매개변수를 제거하거나 Redis를 업그레이드하세요.

### 클레임 주입에는 인증이 필요함

`lock.inject`가 있는 프로필은 인증이 활성화되어 있지 않거나 서버가 `stdio`로 실행될 때 시작을 거부합니다. 어느 쪽도 검증된 토큰을 제공할 수 없기 때문입니다. `server.auth`를 구성하고 `sse`나 `streamable-http`로 제공하세요. 이 확인은 서버가 Redis에 연결하기 전에 실행되므로 Redis에 접근할 수 없을 때도 보고합니다.

### 클레임 주입이 범위가 지정되지 않은 경로를 거부함

`lock.inject`가 있는 프로필은 해당 Redis 인덱스에 `search-records`, 이에 대한 쓰기 가능한 바인딩의 `upsert-records`, `lock.inject`가 다른(없는 경우 포함) 다른 사용자 정의 도구, 또는 이에 바인딩된 코드 도구를 통해서도 접근할 수 있는 동안 시작을 거부합니다. `redis_name`을 공유하는 바인딩은 같은 인덱스입니다. 오류는 Redis 인덱스와 이에 대한 바인딩, 발견한 각 경로, 각 도구의 주입된 범위를 알려 줍니다. `server.builtin_tools`에서 기본 제공 도구를 비활성화하고, 인덱스에 대한 모든 바인딩을 `read_only`로 표시하고, 인덱스의 모든 사용자 정의 도구에 같은 `lock.inject`를 지정하세요. 코드 도구는 다른 인덱스에 바인딩하세요. 여러 테넌트에 걸쳐 읽어야 하는 도구는 자체 인증이 있는 별도의 서버로 옮기세요.

### 클레임 주입이 모든 요청을 `forbidden`으로 실패시킴

토큰은 검증되었지만 클레임을 사용할 수 없습니다. 누락되었거나, 비어 있거나, 공백으로 채워져 있거나, 단일 문자열이 아니거나, 제어 문자나 백틱을 포함하는 경우입니다. 오류는 클레임과 도구의 이름을 알려 줍니다. `https://acme.example/org` 같은 JWT 클레임 이름은 정확히 일치해야 하므로, 구성에서 `claim` 이름을 잘못 적은 것이 흔한 원인입니다.

### 코드 도구가 시작 시 실패함

오류는 도구의 이름을 알려 줍니다. 여러 인덱스가 구성되어 있는데 `index`가 누락되었거나 구성된 바인딩이 아닌 이름을 지정했거나, 다른 사용자 정의 도구가 이미 그 이름을 사용하고 있거나, 읽기 전용인 바인딩이나 서버에 `writes=True`로 등록된 경우입니다. 서버가 시작된 후 등록한 코드 도구는 `RuntimeError`로 거부됩니다. `run`, `run_async` 또는 `startup`을 호출하기 전에 모든 도구를 등록하세요. 코드 도구나 이들이 바인딩하는 인덱스가 변경된 경우 같은 프로세스에서 다시 시작해도 `RuntimeError`로 실패합니다. 대신 프로세스를 다시 시작하세요.

### 코드 도구 모듈이 로드되지 않음

`server.code_tool_modules`를 나열하는 구성은 `server.allow_code_tools`가 `true`가 아니면 로드에 실패합니다. 옵트인을 설정한 경우, 나열된 모듈이 가져오기 경로에 없거나 가져오는 중에 예외가 발생하여 가져올 수 없을 때, 그리고 `@code_tool`로 표시된 함수를 정의하지 않을 때 시작이 실패합니다. 오류는 모듈의 이름을 알려 줍니다. 프로젝트 외부의 디렉터리에서, 같은 환경과 같은 `PYTHONPATH`로 `python -c "import myapp.support_tools"`를 실행하여 서버 프로세스가 모듈을 가져올 수 있는지 확인하세요. 프로젝트 내부에서 실행하면 `python -c`는 작업 디렉터리에서 가져오지만 `rvl`은 그렇게 하지 않으므로, 서버는 실패하는데 확인은 통과할 수 있습니다.
