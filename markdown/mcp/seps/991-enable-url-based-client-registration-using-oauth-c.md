<!-- 원문: https://modelcontextprotocol.io/seps/991-enable-url-based-client-registration-using-oauth-c | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-991: OAuth 클라이언트 ID 메타데이터 문서를 사용한 URL 기반 클라이언트 등록 지원

OAuth 클라이언트 ID 메타데이터 문서를 사용한 URL 기반 클라이언트 등록 지원

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 991 |
| **제목** | OAuth 클라이언트 ID 메타데이터 문서를 사용한 URL 기반 클라이언트 등록 지원 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-07-07 |
| **작성자** | Paul Carleton ([@pcarleton](https://github.com/pcarleton)) Aaron Parecki ([@aaronpk](https://github.com/aaronpk)) |
| **후원자** | 없음 |
| **PR** | [#991](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/991) |

---

## 초록

이 SEP는 Model Context Protocol(MCP)의 추가 클라이언트 등록 메커니즘으로 [draft-parecki-oauth-client-id-metadata-document-03](https://datatracker.ietf.org/doc/draft-parecki-oauth-client-id-metadata-document/)에 명시된 OAuth 클라이언트 ID 메타데이터 문서를 채택할 것을 제안합니다. 이 방식에서는 OAuth 클라이언트가 HTTPS URL을 클라이언트 식별자로 사용할 수 있으며, 그 URL은 클라이언트 메타데이터가 담긴 JSON 문서를 가리킵니다. 이는 서버와 클라이언트 사이에 기존 관계가 없는 MCP의 흔한 시나리오를 구체적으로 해결하여, 서버가 접근 정책에 대한 완전한 통제권을 유지하면서도 사전 조율 없이 클라이언트를 신뢰할 수 있게 합니다.

## 동기

Model Context Protocol은 현재 두 가지 클라이언트 등록 방식을 지원합니다.

1. **사전 등록**: 클라이언트 개발자나 사용자가 각 서버에 클라이언트를 수동으로 등록해야 합니다
2. **동적 클라이언트 등록(DCR)**: 인가 서버의 등록 엔드포인트에 클라이언트 메타데이터를 보내 필요한 시점에 등록할 수 있습니다.

클라이언트가 이전에 접한 적 없는 서버에 자주 연결해야 하는 MCP의 사용 사례에서는 두 방식 모두 상당한 한계가 있습니다.

- 개발자의 사전 등록은 클라이언트가 출시될 때 서버가 아직 존재하지 않을 수 있으므로 비현실적입니다
- 사용자의 사전 등록은 자격 증명을 수동으로 관리해야 하므로 사용자 경험이 나빠집니다
- DCR에서는 서버가 끝없이 커지는 데이터베이스를 관리하고, 만료를 처리하고, 스스로 주장한 메타데이터를 신뢰해야 합니다

### 대상 사용 사례: 기존 관계 없음

이 제안은 다음과 같은 MCP의 흔한 시나리오를 구체적인 대상으로 합니다.

- 사용자가 자신이 발견한 서버에 클라이언트를 연결하려고 합니다
- 클라이언트 개발자는 이 서버에 대해 들어 본 적이 없습니다
- 서버 운영자는 이 클라이언트에 대해 들어 본 적이 없습니다
- 양쪽은 사전 조율 없이 신뢰를 수립해야 합니다

기존 관계가 있는 시나리오에서는 사전 등록이 여전히 최적의 해법입니다. 하지만 MCP의 가치는 임의의 클라이언트와 서버를 연결하는 능력에서 나오므로, "기존 관계 없음" 사례를 해결하는 것이 매우 중요합니다.

이와 관련하여, MCP 서버는 클라이언트보다 훨씬 많습니다(웹 브라우저가 API보다 훨씬 많은 것과 비슷합니다). 흔한 시나리오는 MCP 서버 개발자가 자신이 신뢰하는 클라이언트 집합으로 사용을 제한하려는 경우입니다.

### 핵심 혁신: 사전 조율 없이 서버가 통제하는 신뢰

클라이언트 ID 메타데이터 문서는 다음과 같은 독특한 신뢰 모델을 가능하게 합니다.

1. **서버가 본 적 없는 클라이언트를 신뢰할 수 있습니다.** 근거는 다음과 같습니다.
    - 메타데이터를 호스팅하는 HTTPS 도메인
    - 메타데이터 내용 자체
    - 도메인 평판과 보안 정책

2. 유연한 정책을 통해 **서버가 완전한 통제권을 유지합니다**.
    - **개방형 서버**: 모든 HTTPS client_id를 받아들여 상호 운용성을 극대화할 수 있습니다
    - **보호된 서버**: 신뢰할 수 있는 도메인이나 특정 클라이언트로 제한할 수 있습니다

3. **클라이언트의 사전 조율이 필요 없습니다**.
    - 클라이언트가 서버에 대해 미리 알 필요가 없습니다
    - 클라이언트는 자신의 메타데이터 문서만 호스팅하면 됩니다
    - 신뢰는 사전 등록이 아니라 클라이언트의 도메인에서 비롯됩니다

## 명세 변경 사항

명세에 대한 변경은 클라이언트 ID 메타데이터 문서를 SHOULD로 추가하고 DCR을 MAY로 바꾸는 것입니다. 이 시나리오에서는 클라이언트 ID 메타데이터 문서가 더 나은 기본 선택지라고 생각하기 때문입니다.

주로 링크된 RFC의 문구에 의존하며, 그 대부분을 반복하지 않는 것을 목표로 합니다. 아래는 명시해야 할 내용의 짧은 버전입니다.

```mermaid
  sequenceDiagram
      participant User
      participant Client as MCP Client
      participant Server as Authorization Server
      participant Metadata as Metadata Endpoint<br/>(Client's HTTPS URL)
      participant Resource as MCP Server

      Note over Client,Metadata: Client hosts metadata at<br/>https://app.example.com/oauth/metadata.json

      User->>Client: Initiates connection to MCP Server
      Client->>Server: Authorization Request<br/>client_id=https://app.example.com/oauth/metadata.json<br/>redirect_uri=http://localhost:3000/callback

      Note over Server: Authenticates user


      Note over Server: Detects URL-formatted client_id

      Server->>Metadata: GET https://app.example.com/oauth/metadata.json
      Metadata-->>Server: JSON Metadata Document<br/>{client_id, client_name, redirect_uris, ...}

      Note over Server: Validates:<br/>1. client_id matches URL<br/>2. redirect_uri in allowed list<br/>3. Document structure valid<br/>4. Domain allowed via trust policy

      alt Validation Success
          Server->>User: Display consent page with client_name
          User->>Server: Approves access
          Server->>Client: Authorization code via redirect_uri
          Client->>Server: Exchange code for token<br/>client_id=https://app.example.com/oauth/metadata.json
          Server-->>Client: Access token
          Client->>Resource: MCP requests with access token
          Resource-->>Client: MCP responses
      else Validation Failure
          Server->>User: Error response<br/>error=invalid_client or invalid_request
      end

      Note over Server: Cache metadata for future requests<br/>(respecting HTTP cache headers)
```

### 클라이언트 요구 사항

- 클라이언트는 반드시 RFC 요구 사항에 따라 HTTPS URL에 자신의 메타데이터 문서를 호스팅해야 합니다(MUST)
- client_id URL은 반드시 "https" 스킴을 사용하고 경로 구성 요소를 포함해야 합니다(MUST)
- 메타데이터 문서는 반드시 유효한 JSON이어야 하며 최소한 다음을 포함해야 합니다(MUST).
    - `client_id`: 문서 URL과 정확히 일치
    - `client_name`: 인가 프롬프트에 표시할 사람이 읽을 수 있는 이름
    - `redirect_uris`: 허용된 리디렉션 URI의 배열
    - `token_endpoint_auth_method`: 공개 클라이언트는 "none"

클라이언트 메타데이터가 공개 키 정보를 제공할 수 있으므로 클라이언트는 `token_endpoint_auth_method`에 `private_key_jwt`를 사용할 수 있습니다.

### 서버 요구 사항

- 서버는 URL 형식의 client_id를 접하면 메타데이터 문서를 가져와야 합니다(SHOULD)
- 서버는 가져온 문서에 일치하는 client_id가 있는지 반드시 검증해야 합니다(MUST)
- 서버는 HTTP 헤더를 준수하며 메타데이터를 캐시해야 합니다(SHOULD)(최대 24시간 권장)
- 서버는 리디렉션 URI가 메타데이터 문서의 URI와 일치하는지 반드시 검증해야 합니다(MUST)

### 디스커버리

- 서버는 OAuth 메타데이터 `client_id_metadata_document_supported: true`를 통해 지원 여부를 알립니다
- 클라이언트는 지원 여부를 감지하고, 지원되지 않으면 DCR이나 사전 등록으로 폴백할 수 있습니다

메타데이터 문서의 예는 다음과 같습니다.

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

### 기존 MCP 인가와의 통합

이 제안은 사전 등록 및 DCR과 더불어 세 번째 등록 선택지로 클라이언트 ID 메타데이터 문서를 추가합니다. 서버는 이러한 방식을 어떤 조합으로든 지원할 수 있습니다(MAY).

- 사전 등록은 변경되지 않습니다
- DCR은 변경되지 않습니다
- 클라이언트 ID 메타데이터 문서는 URL 형식의 client_id로 감지하며, 서버의 지원 여부는 OAuth 메타데이터로 알립니다.

## 근거

### "기존 관계 없음" 문제를 해결하는 이유

조율이 필요한 사전 등록이나 서버가 등록 데이터베이스를 관리해야 하는 DCR과 달리, 클라이언트 ID 메타데이터 문서는 다음을 제공합니다.

1. **검증 가능한 신원**: HTTPS URL이 식별자이자 신뢰의 기준점 역할을 합니다
2. **조율이 필요 없음**: 클라이언트는 메타데이터를 게시하고 서버는 이를 사용합니다
3. **유연한 신뢰 정책**: 서버는 클라이언트의 변경을 요구하지 않고 자체 신뢰 기준을 정합니다
4. **안정적인 식별자**: DCR의 일시적인 ID와 달리 URL은 안정적이고 감사할 수 있습니다

### 리디렉션 URI 증명

클라이언트 ID 메타데이터 문서의 핵심 이점은 리디렉션 URI를 증명한다는 점입니다.

1. HTTPS를 통해 **메타데이터 문서가 리디렉션 URI를 클라이언트 신원에 암호학적으로 결속합니다**
2. **서버는 메타데이터의 리디렉션 URI가 공격자가 제공한 것이 아니라 클라이언트가 통제하는 것임을 신뢰할 수 있습니다**
3. 스스로 주장하는 등록에서 흔한 **리디렉션 URI 조작 공격을 방지합니다**

### 이 방식의 위험

#### 위험: localhost URL 사칭

클라이언트 ID 메타데이터 문서의 한계는 그 자체만으로는 localhost URL 사칭을 막을 수 없다는 점입니다. 공격자는 다음과 같이 임의의 클라이언트라고 주장할 수 있습니다.

1. 정상 클라이언트의 메타데이터 URL을 자신의 client_id로 제공합니다
2. 정상 클라이언트가 사용하는 것과 같은 localhost 포트에 바인딩합니다
3. 사용자가 승인할 때 인가 코드를 가로챕니다

이 공격이 우려되는 이유는 서버에는 올바른 메타데이터 문서가 보이고 사용자에게는 올바른 클라이언트 이름이 보여 탐지하기 어렵기 때문입니다.

플랫폼별 증명(iOS DeviceCheck, Android Play Integrity)으로 이 문제를 해결할 수 있지만, 이러한 증명은 어디서나 사용할 수 있는 것이 아닙니다. 이 방식은 개발자가 백엔드 서비스를 운영하여 DeviceCheck / Play Integrity 서명을 받아들이고, `token_endpoint_auth_method`의 `private_key_jwt` 인증에 사용할 수 있는 JWT를 반환하는 식으로 동작합니다.

플랫폼별 증명이 필요 없으면서도 공격 비용을 높이는 비슷한 방식으로, JWKS와 클라이언트 개발자가 호스팅하는 서버 측 구성 요소가 서명한 수명이 짧은 JWT를 사용할 수 있습니다. 이 구성 요소는 클라이언트의 표준 로그인 흐름처럼 플랫폼별 증명이 아닌 다른 증명 메커니즘을 사용해 클라이언트의 신원을 증명할 수 있습니다. 수명이 짧은 JWT를 사용하면 자격 증명 유출과 재사용의 위험이 줄지만 완전히 없어지지는 않습니다. 공격자가 여전히 정상 클라이언트의 서명 엔드포인트로 요청을 프록시할 수 있기 때문입니다.

이 위험을 완전히 완화하는 것은 이 제안의 범위를 벗어납니다. 이 제안에는 localhost 리디렉션 시나리오에서 DCR과 같은 위험이 있습니다.

서버는 localhost 전용 클라이언트에 대해 추가 경고를 표시해야 합니다(SHOULD).

#### 위험: 서버 측 요청 위조(SSRF)

인가 서버는 알 수 없는 클라이언트로부터 URL을 입력으로 받아 그 URL을 가져옵니다. 악의적인 클라이언트는 이를 이용해 인가 서버를 대신하여 메타데이터가 아닌 요청을 보낼 수 있습니다. 예를 들어 인가 서버가 접근할 수 있는 비공개 관리 엔드포인트에 해당하는 URL을 보낼 수 있습니다.

가져오기 요청을 시작하기 전에 URL과 그 URL이 해석되는 IP를 검증하면 이를 방지할 수 있습니다.

#### 위험: 분산 서비스 거부(DDoS)

마찬가지로 공격자는 여러 인가 서버를 활용해 MCP가 아닌 서버에 서비스 거부 공격을 수행하려 할 수 있습니다.

가져오기 요청에는 추가적인 증폭이 없고(즉 클라이언트가 요청하는 데 드는 대역폭이 대상 서버로 보내는 요청의 대역폭과 대략 같음), 각 인가 서버가 이러한 메타데이터 가져오기 결과를 적극적으로 캐시할 수 있으므로 매력적인 DDoS 수단이 될 가능성은 낮습니다.

#### 위험: 참조하는 명세의 성숙도

클라이언트 ID 메타데이터 문서에 대한 RFC는 아직 초안입니다. Bluesky 플랫폼에서 구현되었지만 비준되지 않았고 그 외에서는 널리 채택되지도 않았으며, 시간이 지나면서 바뀔 수 있습니다. 우리의 의도는 기존 구현의 중단과 호환성 문제를 최소화하면서 이후의 초안과 최종 표준에 맞춰 발전하고 정렬해 나가는 것입니다.

이 방식에는 아직 드러나지 않은 구현상의 어려움이나 프로토콜의 결함이 있을 위험이 있습니다. 하지만 DCR은 비준되었는데도, 개발자가 MCP 같은 개방형 생태계에서 사용하려 할 때 겪는 구현상의 어려움이 많습니다. 그러한 어려움이 이 제안의 동기입니다.

#### 위험: 클라이언트, 특히 로컬 클라이언트의 구현 부담

이 명세에 따르면 클라이언트는 HTTPS URL 뒤에 메타데이터 파일을 호스팅해야 하므로 추가 인프라가 필요합니다. 이 명세가 없다면 예를 들어 클라이언트는 순전히 데스크톱 애플리케이션일 수 있습니다.

정적 JSON 파일을 호스팅하는 일은 비교적 간단하고, 알려진 대부분의 클라이언트에는 클라이언트를 소개하거나 다운로드 링크를 제공하는 웹 페이지가 있으므로, 이 엔드포인트를 호스팅하는 부담은 작을 것으로 예상합니다.

#### 위험: 인가 방식의 파편화

MCP의 인가는 이미 클라이언트와 서버가 완전히 구현하기에 어렵습니다. 이를 올바르게 수행하는 방법과 모범 사례에 대한 질문은 커뮤니티에서 가장 흔한 질문에 속합니다. 인가 흐름에 또 하나의 갈래를 추가하면 더 복잡해지고 파편화될 수 있습니다. 그러면 명세를 제대로 따르는 개발자가 줄어들고, 결과적으로 호환성과 개방형 생태계라는 약속이 훼손됩니다.

이 제안은 리디렉션 URI를 신뢰하는 더 명확한 메커니즘과 더 적은 운영 오버헤드를 제공하여 인가 서버와 리소스 서버 개발자의 상황을 단순하게 만들고자 합니다. 이 제안은 그 단순함이 대부분의 사람에게 분명히 더 나은 선택지라는 점에 달려 있으며, 이는 더 많은 채택을 이끌어 결국 가장 널리 지원되는 선택지가 되게 할 것입니다. 이것이 분명히 더 나은 선택지라고 믿지 않는다면 이 제안을 채택하지 않아야 합니다.

이 제안은 개방형 서버와 사용할 수 있는 클라이언트를 제한하려는 서버 모두에 통일된 메커니즘을 제공하기도 합니다. 이 제안의 대안들은 클라이언트와 서버가 개방형 사용 사례와 보호된 사용 사례에 서로 다른 메커니즘을 구현해야 합니다.

## 고려한 대안

1. **소프트웨어 명세서(Software Statement)로 강화한 DCR**: 더 복잡하며 JWKS 호스팅과 JWT 서명이 필요합니다
2. **의무적 사전 등록**: MCP의 분산된 생태계에서 개발자 경험과 사용자 경험이 나쁩니다
3. **상호 TLS**: 클라이언트 인증 기관을 신뢰해야 하므로 개방형 생태계에서는 비현실적입니다
4. **현상 유지**: 서버 구현자가 현재 겪는 고충이 계속됩니다

가장 흔한 개방형 생태계 사용 사례에서 클라이언트 ID 메타데이터 문서는 DCR보다 모든 면에서 개선된 방식입니다. 향후 OS 수준 증명이나 jwks_uri 같은 것을 더 잘 지원하도록 확장할 수도 있습니다.

## 하위 호환성

이 제안은 완전한 하위 호환성을 갖습니다.

- 기존에 사전 등록된 클라이언트는 변경 없이 계속 동작합니다
- 기존 DCR 구현은 변경 없이 계속 동작합니다
- 서버는 클라이언트 ID 메타데이터 문서를 점진적으로 채택할 수 있습니다
- 클라이언트는 지원 여부를 감지하고 다른 방법으로 폴백할 수 있습니다

## 프로토타입 구현

프로토타입 구현은 [여기](https://github.com/modelcontextprotocol/typescript-sdk/pull/839)에서 볼 수 있으며 다음을 보여 줍니다.

1. 클라이언트 측 메타데이터 문서 호스팅
2. 서버 측 메타데이터 가져오기와 검증
3. 기존 MCP OAuth 흐름과의 통합
4. 적절한 오류 처리와 폴백 동작

## 보안 영향

1. **피싱 방지**: 클라이언트 호스트 이름을 눈에 잘 띄게 표시합니다
2. **SSRF 보호**: URL을 검증하고, 응답 크기를 제한하고, 요청에 타임아웃을 두고, 아웃바운드 요청의 속도를 제한합니다

### 모범 사례

- 사용자를 인증한 뒤에만 클라이언트 메타데이터를 가져옵니다
- 아웃바운드 메타데이터 가져오기에 요청 속도 제한을 구현합니다
- 새 도메인, 알 수 없는 도메인, localhost 도메인에 대한 추가 경고를 고려합니다
- 모니터링을 위해 메타데이터 가져오기 실패를 로그에 기록합니다

## 참고 자료

- [draft-parecki-oauth-client-id-metadata-document-03](https://www.ietf.org/archive/id/draft-parecki-oauth-client-id-metadata-document-03.txt)
- [OAuth 2.1](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/)
- [RFC 7591 - OAuth 2.0 동적 클라이언트 등록](https://www.rfc-editor.org/rfc/rfc7591.html)
- [MCP 명세 - 인가](https://modelcontextprotocol.org/docs/spec/authorization)
- [Model Context Protocol에서 OAuth 클라이언트 등록의 진화](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1027/)
