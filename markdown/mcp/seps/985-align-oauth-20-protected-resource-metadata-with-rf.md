<!-- 원문: https://modelcontextprotocol.io/seps/985-align-oauth-20-protected-resource-metadata-with-rf | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-985: OAuth 2.0 보호된 리소스 메타데이터를 RFC 9728에 맞추기

OAuth 2.0 보호된 리소스 메타데이터를 RFC 9728에 맞추기

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 985 |
| **제목** | OAuth 2.0 보호된 리소스 메타데이터를 RFC 9728에 맞추기 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-07-16 |
| **작성자** | sunishsheth2009 |
| **후원자** | None |
| **PR** | [#985](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/985) |

---

## 초록

이 제안은 MCP 명세의 OAuth 2.0 보호된 리소스 메타데이터 처리를 [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728#name-obtaining-protected-resourc)에 맞춥니다.

현재 MCP 명세는 401 Unauthorized를 반환할 때 보호된 리소스 메타데이터의 위치를 나타내기 위해 HTTP WWW-Authenticate 헤더를 사용하도록 요구합니다. 그러나 [RFC 9728, 5절](https://datatracker.ietf.org/doc/html/rfc9728#section-5)은 다음과 같이 서술합니다.

“보호된 리소스는 RFC 9110에서 논의한 WWW-Authenticate HTTP 응답 헤더 필드를 사용해 보호된 리소스 메타데이터의 URL을 클라이언트에 반환할 수 있습니다(MAY).”

이는 MCP 명세가 RFC 준수를 유지하면서도 더 유연해질 수 있음을 시사합니다.

## 근거

많은 대규모 동적 멀티테넌트 환경은 백엔드 리소스 서버와 분리된 중앙 집중식 인증 서비스에 의존합니다. 이런 배포에서는 관심사의 분리와 인프라의 복잡성 때문에 백엔드 서비스에서 WWW-Authenticate 헤더를 주입하기가 쉽지 않습니다.

이런 시나리오에서 well-known URL로 메타데이터를 탐색하는 선택지가 있으면 MCP를 더 쉽게 채택할 수 있는 실용적인 길이 열립니다. 헤더만 요구하면 구성 요소 사이에 상당한 통신 부담이 생기며, 수백 또는 수천 개의 MCP 인스턴스가 동적으로 생성되고 제거될 때 특히 그렇습니다. 또한 특정한 관리형 MCP 서버가 있는 경우, 중앙 집중식 시스템 전반에 헤더를 채택하면 상당한 부담이 더해집니다.

이는 이제 메타데이터 엔드포인트를 탐지하는 로직을 구현해야 하는 클라이언트의 복잡성을 높이지만, 서버 배포의 마찰을 줄이고 더 폭넓은 채택을 촉진할 수 있습니다. 다음과 같은 절충점이 있습니다.

서버 개발자의 장점: 복잡한 헤더 주입을 피하고, 분산 환경에서의 통합이 단순해집니다.

클라이언트 개발자의 단점: 헤더가 없을 때 클라이언트가 메타데이터 탐색 로직으로 폴백해야 하므로 클라이언트의 복잡성이 증가합니다.

## 제안하는 상태

MCP 명세를 다음과 같이 업데이트합니다.

```
Clients MUST interpret the WWW-Authenticate header, and fallback to probing for metadata if not present.
Servers SHOULD return the WWW-Authenticate header
```

**RFC에서 조금 벗어나는 이유:**
WWW-Authenticate에 MAY 대신 SHOULD를 택한 것은 증분 인가 같은 다른 기능을 지원하기 쉬워지기 때문입니다(예: 도구를 요청했지만 추가 스코프가 필요해서, 그 스코프를 나타내는 WWW-Authenticate 챌린지를 받는 경우).

위 내용을 바탕으로 업데이트된 흐름은 다음과 같습니다.

- 토큰 없이 MCP 요청을 시도합니다.
- 401 Unauthorized 응답을 받으면 WWW-Authenticate 헤더를 확인합니다. 헤더가 있고 resource_metadata 매개변수를 포함하면 이를 사용해 리소스 메타데이터의 위치를 찾습니다.
- 헤더가 없거나 resource_metadata를 포함하지 않으면 /.well-known/oauth-protected-resource 요청으로 폴백합니다.

이 변경은 기존 기능을 제거하지 않으면서 더 유연한 배포 모델을 허용합니다.

```mermaid
sequenceDiagram
    participant C as Client
    participant M as MCP Server (Resource Server)
    participant A as Authorization Server

    Note over C: Attempt unauthenticated MCP request
    C->>M: MCP request without token
    M-->>C: HTTP 401 Unauthorized (may include WWW-Authenticate header)

    alt Header includes resource_metadata
        Note over C: Extract resource_metadata URL from header
        C->>M: GET resource_metadata URI
        M-->>C: Resource metadata with authorization server URL
    else No resource_metadata in header
        Note over C: Fallback to metadata probing
        C->>M: GET /.well-known/oauth-protected-resource
        alt Metadata found
            M-->>C: Resource metadata with authorization server URL
        else Metadata not found
            Note over C: Abort or use pre-configured values
        end
    end

    Note over C: Validate RS metadata,<br />build AS metadata URL

    C->>A: GET /.well-known/oauth-authorization-server
    A-->>C: Authorization server metadata

    Note over C,A: OAuth 2.1 authorization flow happens here

    C->>A: Token request
    A-->>C: Access token

    C->>M: MCP request with access token
    M-->>C: MCP response
    Note over C,M: MCP communication continues with valid token
```

## 하위 호환성

이 제안은 하위 호환성을 완전히 유지합니다.

(이미 명세에 있는) WWW-Authenticate 헤더 지원을 유지하며, MCP에서 반드시 지원해야 하는(MUST-support) 위치로 이미 정의된 .well-known 메타데이터 경로를 사용하는 폴백 메커니즘을 도입합니다.

메타데이터 탐지를 이미 지원하는 클라이언트는 향상된 상호 운용성의 이점을 얻습니다. 서버는 WWW-Authenticate 헤더를 내보내는 것이 현실적으로 어렵다면 그렇게 하지 않아도 되지만, 클라이언트의 복잡성을 줄이고 향후 확장성을 가능하게 하기 위해 여전히 권장됩니다.
