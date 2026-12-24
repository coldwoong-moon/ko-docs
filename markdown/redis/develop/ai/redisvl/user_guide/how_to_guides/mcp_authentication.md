<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/mcp_authentication/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL MCP 인증하기

이 안내서에서는 RedisVL MCP 서버가 HTTP 전송에서 클라이언트를 인증하는 방법과
읽기 및 쓰기 접근을 제어하는 방법을 설명합니다. 또한 RedisVL이 강제하는 것과
게이트웨이나 정책 계층에 속하는 것 사이의 경계를 설명합니다.

!!! note "참고"

    인증은 HTTP 전송(`streamable-http`, `sse`)에만 적용됩니다.
    `stdio` 전송은 네트워크에 노출되지 않는 로컬 하위 프로세스이며 절대
    인증하지 않습니다.

!!! note "참고"

    인증은 **전송 보안**(Host/Origin 검증)과는 별개의 문제입니다. 전송 보안은
    HTTP 전송에서 항상 켜져 있으며 인증과 독립적으로 DNS 리바인딩을
    방어합니다. [전송 보안](mcp.md#transport-security-host-origin-validation)을
    참고하세요. 두 계층은 함께 적용됩니다. 인증은 *누가* 호출할 수 있는지
    결정하고, Host/Origin 보호 장치는 주장하는 authority가 허용 목록에 없는
    요청을 거부합니다.

## RedisVL이 강제하는 것

RedisVL은 기존 ID 프로바이더(IdP)가 발급한 bearer **JWT**를 검증합니다.
OAuth 인증 서버를 실행하지 않으며 토큰을 발급하지 않습니다.

요청마다 다음을 확인합니다.

- **서명**: JWKS 엔드포인트 또는 정적 공개 키로 확인합니다.
- **발급자**(`iss`): 사용자의 IdP에서 발급한 토큰만 허용합니다.
- **대상**(`aud`): 다른 서비스용으로 발급된 토큰을 이 서버에 재사용할 수
    없게 합니다(RFC 8707).
- **만료**: 과거의 `exp`가 있으면 거부하며, 토큰에는 `exp`와 `iat`가
    있어야 합니다(`required_claims`로 구성 가능). 따라서 절대 만료되지 않을,
    만료 시간이 없는 토큰은 거부됩니다.
- **필수 스코프**: 연결하는 데 필요하며, (선택적으로) `search-records`를 호출하기 위한
    **읽기 스코프**와 `upsert-records`를 호출하기 위한 **쓰기 스코프**가 있습니다.

!!! note "참고"

    이는 **대략적인** 인가입니다. 호출자가 연결할 수 있는지, 읽거나 쓸 수 있는지를 결정합니다. 토큰 클레임을 Redis ACL 사용자나 테넌트별 인덱스에 매핑하지는 **않습니다**. 사용자 정의 도구 프로필은 추가로 쿼리 범위를 테넌트 클레임으로 지정할 수 있습니다. [인가 경계]()를 참고하세요.

## OAuth: RedisVL이 처리하는 부분

OAuth 용어로 RedisVL MCP는 **리소스 서버**입니다. ID 프로바이더가 발급한
액세스 토큰을 검증합니다. OAuth 로그인 흐름을 실행하지 않으며 토큰을
발급하지 않습니다.

```mermaid
flowchart LR
    Client -->|1 - OAuth login flow| IdP[Identity Provider]
    IdP -->|2 - issues JWT access token| Client
    Client -->|3 - Bearer JWT| MCP[RedisVL MCP]
    MCP -->|validates token| Redis[(Redis)]
```

1단계와 2단계(토큰 획득)는 클라이언트와 IdP가 처리합니다. RedisVL은
3단계의 검증만 수행합니다. 그 결과는 다음과 같습니다.

- 모든 OAuth 2.0 / OIDC 프로바이더(예: Auth0, Okta, Azure AD
    / Entra, Cognito, Keycloak)와 함께 동작합니다. `jwks_uri`가 프로바이더를 가리키게 하고
    그 토큰을 검증하면 됩니다.
- RedisVL은 대화형 "...(으)로 로그인" 흐름을 중개하지 않으며 토큰을
    발행하지 않습니다.

서버 자체가 대화형 브라우저 로그인을 진행하거나(OAuth 프록시), 토큰을
발급하는 자체 인증 서버로 동작하기를 원하는 경우에만 토큰 검증 이상의 것이
필요합니다. 둘 다 현재는 범위를 벗어납니다. 대화형 로그인이 필요해지면
`auth.type` 스위치 뒤에 단일 범용 `oauth-proxy` 옵션을 추가할 수
있습니다. 호출자가 이미 토큰을 보유하고 있는 엔터프라이즈 및 에이전트
배포에서는 JWT 검증으로 충분합니다.

## 요청 흐름

```mermaid
sequenceDiagram
    actor User
    participant IdP as Identity Provider
    participant MCP as RedisVL MCP Server
    participant Redis

    User->>IdP: Authenticate
    IdP-->>User: Signed JWT (iss, aud, scopes/roles)
    User->>MCP: MCP request + Bearer JWT
    MCP->>MCP: Validate signature (JWKS / public key)
    MCP->>MCP: Check issuer + audience
    alt token invalid / wrong audience / missing connect scope
        MCP-->>User: 401 Unauthorized
    else token valid
        MCP->>MCP: Gate tool by read / write scope
        alt scope present
            MCP->>Redis: Search or upsert (single configured ACL user)
            Redis-->>MCP: Results
            MCP-->>User: Tool result
        else scope missing
            MCP-->>User: Forbidden
        end
    end
```

## JWT 인증 구성하기

MCP 구성에 `server.auth` 블록을 추가합니다. 시크릿은 `${ENV}` 치환으로
주입할 수 있습니다.

```yaml
server:
  redis_url: ${REDIS_URL:-redis://localhost:6379}
  auth:
    type: jwt
    jwks_uri: ${MCP_JWKS_URI}          # or set public_key for a static key
    issuer: ${MCP_ISSUER}
    audience: api://redisvl-mcp
    required_scopes: [kb.read]         # required to connect
    required_claims: [exp, iat]        # claims every token must carry (default)
    read_scope: kb.search.read         # required for search-records
    write_scope: kb.search.write       # required for upsert-records

indexes:
  knowledge:
    redis_name: docs_index
    search:
      type: fulltext
    runtime:
      text_field_name: content
```

모든 필드는 YAML 블록보다 우선하는 `REDISVL_MCP_AUTH_*` 환경 변수로도
설정할 수 있습니다.

## 인가 클레임 선택하기

ID 프로바이더마다 인가 정보를 서로 다른 클레임에 담습니다. 기본 JWT 스코프
클레임은 `scp`(또는 `scope`)입니다. 일부 엔터프라이즈 프로바이더는 대신
표준 스코프 집합에 나타나지 않는 **`roles`** 클레임에 인가 정보를
담습니다.

```mermaid
flowchart TD
    A[Validated JWT claims] --> B{authorization_claim}
    B -->|scp / scope| C["access.scopes<br/>e.g. kb.read"]
    B -->|roles| D["access.claims.roles<br/>e.g. kb.search.read"]
    C --> E[Check read_scope / write_scope]
    D --> E
    E -->|present| F[Allow tool]
    E -->|absent| G[Deny tool]
```

읽기 및 쓰기 제어가 올바른 위치를 읽도록 인가 값을 담고 있는 클레임을
설정합니다.

```yaml
server:
  auth:
    type: jwt
    # ...
    authorization_claim: roles   # default: scp
    read_scope: kb.search.read
    write_scope: kb.search.write
```

그러면 `roles`에 `kb.search.read`가 있으므로 다음과 같은 토큰이 읽기 제어를
통과합니다.

```json
{
  "iss":   "https://your-idp.example/{tenant}/v2.0",
  "aud":   "api://redisvl-mcp",
  "sub":   "nitin",
  "roles": ["kb.search.read"],
  "scp":   "kb.read"
}
```

## 인가 경계

RedisVL MCP는 호출자를 인증하고, 읽기와 쓰기를 구분하여 제어하며, 사용자 정의 도구 프로필이 실행하는 모든 쿼리의 범위를 토큰에 담긴 테넌트로 지정할 수 있습니다. 토큰 클레임을 특정 Redis ACL 사용자나 테넌트별 인덱스로 변환하지는 **않습니다**. 모든 호출자는 시작할 때 설정된 서버의 Redis 연결을 공유합니다.

RedisVL 안에서 테넌트별로 쿼리 범위를 지정하려면 프로필에 `lock.inject`를 추가하세요. [RedisVL MCP 실행하기](mcp.md)의 클레임 주입을 사용한 테넌트 범위 지정을 참고하세요. 그러면 그 필터만이 테넌트를 분리하는 유일한 수단이 되므로, 이에 의존하기 전에 [RedisVL MCP](../../concepts/mcp.md)의 위협 모델을 읽으세요.

쿼리 필터가 아니라 Redis 자체가 강제하는 격리는 MCP 서버 앞의 **게이트웨이나 정책 계층**에 속합니다. 이 계층은 토큰을 검증하고, 클레임과 Redis ID의 바인딩을 조회하고, 일치하는 자격 증명을 주입합니다.

```mermaid
flowchart LR
    subgraph Gateway["Gateway / policy layer (out of scope for RedisVL)"]
        T[Validate token] --> M["Map claims to<br/>Redis user + index"]
    end
    subgraph RedisVL["RedisVL MCP (this guide)"]
        A[Validate JWT] --> S[Gate read / write by scope] --> I["Inject tenant filter<br/>(profiles with lock.inject)"]
    end
    Client --> Gateway --> RedisVL --> Redis[(Redis)]
```

인증, 읽기/쓰기 인가, 테넌트 범위 쿼리에는 RedisVL의 JWT 검증을 사용하세요. 테넌트별 Redis ACL 강제가 필요하면 그 위에 게이트웨이를 추가하세요.

이러한 게이트웨이나 리버스 프록시가 연결을 종료하고 다시 쓴 `Host` 헤더를
전달하는 경우, 프록시가 다시 쓴 `Host`가 Host/Origin 보호 장치에 의해
거부되지 않도록 `server.transport_security.enabled: false`를 설정하세요(또는
`server.transport_security.allowed_hosts`로 공개 호스트를 선언하세요).

## 함께 보기

- [RedisVL MCP 실행하기](mcp.md): RedisVL MCP 서버를 실행하고 구성합니다.
- [RedisVL MCP](../../concepts/mcp.md): 사용자 정의 도구 프로필, 테넌트 범위 지정, 위협 모델입니다.
