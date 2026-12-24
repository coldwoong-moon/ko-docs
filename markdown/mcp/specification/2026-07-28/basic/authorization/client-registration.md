<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 클라이언트 등록

MCP는 세 가지 클라이언트 등록 메커니즘을 지원합니다. 시나리오에 따라 선택하세요.

- **[클라이언트 ID 메타데이터 문서](#client-id-metadata-documents)**: 클라이언트와 서버 사이에 사전 관계가 없는 경우(가장 일반적)
- **[사전 등록](#pre-registration)**: 클라이언트와 서버 사이에 기존 관계가 있는 경우
- **[동적 클라이언트 등록](#dynamic-client-registration)**: 하위 호환성이나 특정 요구 사항이 있는 경우

모든 옵션을 지원하는 클라이언트는 다음 우선순위를 사용하는 것이 좋습니다(**SHOULD**).

1. 클라이언트가 해당 서버에 대해 사전 등록된 클라이언트 정보를 가지고 있으면 이를 사용합니다
2. 인가 서버가 지원을 나타내면(OAuth 인가 서버 메타데이터의 `client_id_metadata_document_supported`를 통해) 클라이언트 ID 메타데이터 문서를 사용합니다
3. 인가 서버가 지원하면(OAuth 인가 서버 메타데이터의 `registration_endpoint`를 통해) 대체 수단으로 동적 클라이언트 등록을 사용합니다
4. 다른 옵션을 사용할 수 없으면 사용자에게 클라이언트 정보를 입력하도록 요청합니다

## Client ID Metadata Document

MCP 클라이언트와 인가 서버는 클라이언트 등록에 [OAuth 클라이언트 ID 메타데이터 문서](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)에 명시된 OAuth 클라이언트 ID 메타데이터 문서를 지원하는 것이 좋습니다(**SHOULD**).

이 방식을 사용하면 클라이언트가 HTTPS URL을 클라이언트 식별자로 사용할 수 있으며, URL은 클라이언트 메타데이터가 있는 JSON 문서를 가리킵니다. 이는 서버와 클라이언트 사이에 기존 관계가 없는 일반적인 MCP 시나리오를 해결합니다.

### 구현 요구 사항

클라이언트 ID 메타데이터 문서를 지원하는 MCP 구현은 [OAuth 클라이언트 ID 메타데이터 문서](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)에 명시된 요구 사항을 반드시 따라야 합니다(**MUST**). 주요 요구 사항은 다음과 같습니다.

**MCP 클라이언트:**

- 클라이언트는 RFC 요구 사항에 따라 메타데이터 문서를 반드시 HTTPS URL에서 호스팅해야 합니다(**MUST**)
- `client_id` URL은 반드시 "https" 스킴을 사용하고 경로 구성 요소를 포함해야 합니다(**MUST**). 예: `https://example.com/client.json`
- 메타데이터 문서에는 최소한 `client_id`, `client_name`, `redirect_uris` 프로퍼티가 반드시 포함되어야 합니다(**MUST**)
- 클라이언트는 메타데이터의 `client_id` 값이 문서 URL과 정확히 일치하도록 반드시 보장해야 합니다(**MUST**)
- 클라이언트는 [클라이언트 ID 메타데이터 문서 섹션 6.2](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6.2)에 설명된 대로 적절한 JWKS 설정과 함께 클라이언트 인증(예: 토큰 엔드포인트에 대한 요청)에 `private_key_jwt`를 사용할 수 있습니다(**MAY**)

**인가 서버:**

- URL 형식의 client_id를 만나면 메타데이터 문서를 가져오는 것이 좋습니다(**SHOULD**)
- 가져온 문서의 `client_id`가 URL과 정확히 일치하는지 반드시 검증해야 합니다(**MUST**)
- HTTP 캐시 헤더를 준수해 메타데이터를 캐시하는 것이 좋습니다(**SHOULD**)
- 인가 요청에 제시된 리디렉션 URI를 메타데이터 문서의 리디렉션 URI와 비교해 반드시 검증해야 합니다(**MUST**)
- 문서 구조가 유효한 JSON이고 필수 필드를 포함하는지 반드시 검증해야 합니다(**MUST**)
- [클라이언트 ID 메타데이터 문서 섹션 6](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6)과 [클라이언트 ID 메타데이터 문서 보안](security-considerations.md#client-id-metadata-document-security)의 보안 고려 사항을 따르는 것이 좋습니다(**SHOULD**)

### 메타데이터 문서 예

```json
{
  "client_id": "https://app.example.com/oauth/client-metadata.json",
  "client_name": "Example MCP Client",
  "client_uri": "https://app.example.com",
  "logo_uri": "https://app.example.com/logo.png",
  "redirect_uris": [
    "http://127.0.0.1:3000/callback",
    "http://localhost:3000/callback"
  ],
  "grant_types": ["authorization_code"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}
```

### 클라이언트 ID 메타데이터 문서 흐름

다음 다이어그램은 클라이언트 ID 메타데이터 문서를 사용할 때의 전체 흐름을 보여 줍니다.

```mermaid
sequenceDiagram
    participant User
    participant Client as MCP Client
    participant Server as Authorization Server
    participant Metadata as Metadata Endpoint<br/>(Client's HTTPS URL)
    participant Resource as MCP Server

    Note over Client,Metadata: Client hosts metadata at<br/>https://app.example.com/oauth/client-metadata.json

    User->>Client: Initiates connection to MCP Server
    Client->>Server: Authorization Request<br/>client_id=https://app.example.com/oauth/client-metadata.json<br/>redirect_uri=http://localhost:3000/callback

    Server->>User: Authentication prompt
    User->>Server: Provides credentials
    Note over Server: Authenticates user

    Note over Server: Detects URL-formatted client_id

    Server->>Metadata: GET https://app.example.com/oauth/client-metadata.json
    Metadata-->>Server: JSON Metadata Document<br/>{client_id, client_name, redirect_uris, ...}

    Note over Server: Validates:<br/>1. client_id matches URL<br/>2. redirect_uri in allowed list<br/>3. Document structure valid<br/>4. (Optional) Domain allowed via trust policy

    alt Validation Success
        Server->>User: Display consent page with client_name
        User->>Server: Approves access
        Server->>Client: Authorization code via redirect_uri
        Client->>Server: Exchange code for token<br/>client_id=https://app.example.com/oauth/client-metadata.json
        Server-->>Client: Access token
        Client->>Resource: MCP requests with access token
        Resource-->>Client: MCP responses
    else Validation Failure
        Server->>User: Error response<br/>error=invalid_client or invalid_request
    end

    Note over Server: Cache metadata for future requests<br/>(respecting HTTP cache headers)
```

### CIMD 지원 알리기

인가 서버는 OAuth 인가 서버 메타데이터에 다음 프로퍼티를 포함해 클라이언트 ID 메타데이터 문서를 사용하는 클라이언트를 지원함을 알립니다.

```json
{
  "client_id_metadata_document_supported": true
}
```

MCP 클라이언트는 이 기능을 확인하는 것이 좋으며(**SHOULD**), 사용할 수 없으면 [동적 클라이언트 등록](#dynamic-client-registration)이나 [사전 등록](#pre-registration)으로 대체할 수 있습니다(**MAY**).

## 사전 등록

MCP 클라이언트는 사전 등록 흐름에서 제공되는 것과 같은 정적 클라이언트 자격 증명 옵션을 지원하는 것이 좋습니다(**SHOULD**). 다음과 같은 방법이 있습니다.

1. MCP 클라이언트가 해당 인가 서버와 상호작용할 때 사용할 클라이언트 ID(및 해당하는 경우 클라이언트 자격 증명)를 하드코딩합니다.
2. 사용자가 직접 OAuth 클라이언트를 등록한 뒤(예: 서버가 호스팅하는 설정 인터페이스를 통해) 이러한 세부 정보를 입력할 수 있는 UI를 제공합니다.

## 동적 클라이언트 등록

!!! warning "Warning"

    **사용 중단됨**: 동적 클라이언트 등록은 프로토콜 버전 `2026-07-28`부터 사용 중단되었습니다([PR #2858](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2858)). [기능 수명 주기 정책](https://modelcontextprotocol.io/community/feature-lifecycle)에 따라 제거 대상이 되기 전까지 해당 리비전의 릴리스 후 최소 12개월 동안 명세에 남습니다. 새 구현에서는 대신 [클라이언트 ID 메타데이터 문서](#client-id-metadata-documents)를 사용하는 것이 좋습니다. 이 옵션은 클라이언트 ID 메타데이터 문서를 지원하지 않는 인가 서버와의 하위 호환성을 위해 계속 사용할 수 있습니다. [사용 중단된 기능 레지스트리](../../deprecated.md)를 참고하세요.

MCP 클라이언트와 인가 서버는 MCP 클라이언트가 사용자 상호작용 없이 OAuth 클라이언트 ID를 얻을 수 있도록 OAuth 2.0 동적 클라이언트 등록 프로토콜 [RFC7591](https://datatracker.ietf.org/doc/html/rfc7591)을 지원할 수 있습니다(**MAY**). 이 옵션은 이전 버전의 MCP 인가 명세와의 하위 호환성을 위해 포함되었습니다.

### 애플리케이션 타입과 리디렉션 URI 제약 조건

인가 서버가 OpenID Connect(OIDC)와 동적 클라이언트 등록을 지원하면, [OpenID Connect Dynamic Client Registration 1.0](https://openid.net/specs/openid-connect-registration-1_0.html)에 정의된 `application_type` 매개변수에 따라 리디렉션 URI에 추가 제약 조건을 강제할 수 있습니다.

MCP 클라이언트는 동적 클라이언트 등록 중에 반드시 적절한 `application_type`을 지정해야 합니다(**MUST**). 생략하면 OIDC에서는 기본값이 `"web"`이 되며, 이는 네이티브 방식의 리디렉션 URI와 충돌할 수 있습니다. OIDC가 아닌 서버는 이 매개변수를 안전하게 무시합니다.

- **네이티브 애플리케이션**(데스크톱 애플리케이션, 모바일 앱, CLI 도구, `localhost`로 접근하는 로컬 호스팅 웹 애플리케이션)은 `application_type: "native"`를 사용하는 것이 좋습니다(**SHOULD**)
- **웹 애플리케이션**(로컬이 아닌 호스트에서 제공되는 원격 브라우저 기반 애플리케이션)은 `application_type: "web"`을 사용하는 것이 좋습니다(**SHOULD**)

MCP 클라이언트는 인가 서버가 OIDC를 구현할 때 리디렉션 URI 제약 조건으로 인한 등록 실패를 처리할 준비가 반드시 되어 있어야 합니다(**MUST**). 등록 요청이 거부되면 클라이언트는 사용자나 개발자에게 의미 있는 오류를 표시하는 것이 좋습니다(**SHOULD**). 클라이언트는 조정된 `application_type`이나, 주어진 애플리케이션 타입에 대한 인가 서버의 요구 사항을 준수하는 리디렉션 URI로 등록을 재시도할 수 있습니다(**MAY**).

## 인가 서버 바인딩

사전 등록된 자격 증명을 사용하거나 동적 클라이언트 등록으로 얻은 클라이언트 자격 증명을 영구 저장하는 클라이언트는, 인가 서버의 `issuer` 식별자를 키로 사용해 그 자격 증명을 발급한 특정 인가 서버와 반드시 연관시켜야 합니다(**MUST**). 인가 서버가 변경되면(업데이트된 [보호된 리소스 메타데이터](authorization-server-discovery.md#authorization-server-location)로 감지함) 클라이언트는 다른 인가 서버의 클라이언트 자격 증명을 재사용해서는 안 되며(**MUST NOT**), 반드시 새 인가 서버에 다시 등록해야 합니다(**MUST**).

사전 등록된 자격 증명은 본질적으로 특정 인가 서버에 한정됩니다. 보호된 리소스 메타데이터가 나타내는 인가 서버가 자격 증명을 등록한 인가 서버와 더 이상 일치하지 않으면, 클라이언트는 일치하지 않는 자격 증명을 조용히 사용하려고 시도하지 말고 오류를 표시하는 것이 좋습니다(**SHOULD**).

클라이언트 ID 메타데이터 문서를 기반으로 하는 클라이언트 ID는 인가 서버가 필요할 때 해석하는 자체 호스팅 HTTPS URL이므로 인가 서버 간에 이식할 수 있습니다. 인가 서버가 변경되어도 다시 등록할 필요가 없습니다.
