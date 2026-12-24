<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 인가 보안 고려 사항

이 문서에서는 구현자가 MCP 클라이언트와 서버를 만들 때 반드시 고려해야 하는(**MUST**) 보안 요구 사항을 설명합니다.

또한 구현자는 [OAuth 2.1 섹션 7. "Security Considerations"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#name-security-considerations)에 설명된 OAuth 2.1 보안 모범 사례를 반드시 따라야 합니다(**MUST**).

## 토큰 대상 바인딩과 유효성 검사

[RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html) 리소스 지시자는 **인가 서버가 이 기능을 지원하는 경우** 토큰을 의도한 대상에 바인딩해 중요한 보안 이점을 제공합니다. 현재와 미래의 채택을 가능하게 하기 위해 다음을 따릅니다.

- MCP 클라이언트는 [리소스 매개변수 구현](index.md#resource-parameter-implementation) 섹션에 명시된 대로 인가 요청과 토큰 요청에 `resource` 매개변수를 반드시 포함해야 합니다(**MUST**)
- MCP 서버는 제시된 토큰이 자신이 사용하도록 발급되었는지 반드시 검증해야 합니다(**MUST**)

[보안 모범 사례 문서](../../../../docs/2026-07-28/tutorials/security/security_best_practices.md#token-passthrough)에서는 토큰 대상 유효성 검사가 중요한 이유와 토큰 패스스루가 명시적으로 금지되는 이유를 설명합니다.

## 토큰 탈취

클라이언트가 저장한 토큰이나 서버에 캐시되거나 로그에 기록된 토큰을 얻은 공격자는 리소스 서버에 정당해 보이는 요청으로 보호된 리소스에 접근할 수 있습니다.

클라이언트와 서버는 반드시 안전한 토큰 저장을 구현하고 [OAuth 2.1 섹션 7.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.1)에 설명된 OAuth 모범 사례를 따라야 합니다(**MUST**).

인가 서버는 유출된 토큰의 영향을 줄이기 위해 수명이 짧은 액세스 토큰을 발급하는 것이 좋습니다(**SHOULD**). 공개 클라이언트의 경우 인가 서버는 [OAuth 2.1 섹션 4.3.1 "Token Endpoint Extension"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-4.3.1)에 설명된 대로 리프레시 토큰을 반드시 순환해야 합니다(**MUST**).

## 통신 보안

구현은 [OAuth 2.1 섹션 1.5 "Communication Security"](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-1.5)를 반드시 따라야 합니다(**MUST**).

구체적으로는 다음과 같습니다.

1. 모든 인가 서버 엔드포인트는 반드시 HTTPS로 제공해야 합니다(**MUST**).
1. 모든 리디렉션 URI는 반드시 `localhost`이거나 HTTPS를 사용해야 합니다(**MUST**).

## 인가 코드 보호

인가 응답에 들어 있는 인가 코드에 접근한 공격자는 인가 코드를 액세스 토큰으로 교환하거나 다른 방식으로 인가 코드를 이용하려고 시도할 수 있습니다([OAuth 2.1 섹션 7.5](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5)에 자세히 설명됨).

이를 완화하기 위해 MCP 클라이언트는 [OAuth 2.1 섹션 7.5.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.5.2)에 따라 반드시 PKCE를 구현하고(**MUST**), 인가를 진행하기 전에 반드시 PKCE 지원을 확인해야 합니다(**MUST**). PKCE는 클라이언트가 비밀 검증자와 챌린지 쌍을 만들도록 요구해 원래 요청자만 인가 코드를 토큰으로 교환할 수 있게 함으로써 인가 코드 가로채기와 인젝션 공격을 방지하는 데 도움이 됩니다.

MCP 클라이언트는 [OAuth 2.1 섹션 4.1.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-4.1.1)의 요구에 따라 기술적으로 가능한 경우 반드시 `S256` 코드 챌린지 메서드를 사용해야 합니다(**MUST**).

OAuth 2.1과 PKCE 명세는 클라이언트가 PKCE 지원을 탐색하는 메커니즘을 정의하지 않으므로, MCP 클라이언트는 이 기능을 확인하기 위해 반드시 인가 서버 메타데이터에 의존해야 합니다(**MUST**).

- **OAuth 2.0 인가 서버 메타데이터**: `code_challenge_methods_supported`가 없으면 인가 서버는 PKCE를 지원하지 않는 것이며 MCP 클라이언트는 반드시 진행을 거부해야 합니다(**MUST**).

- **OpenID Connect Discovery 1.0**: [OpenID 제공자 메타데이터](https://openid.net/specs/openid-connect-discovery-1_0.html#ProviderMetadata)는 `code_challenge_methods_supported`를 정의하지 않지만, OpenID 제공자는 일반적으로 이 필드를 포함합니다. MCP 클라이언트는 제공자 메타데이터 응답에 `code_challenge_methods_supported`가 있는지 반드시 확인해야 합니다(**MUST**). 필드가 없으면 MCP 클라이언트는 반드시 진행을 거부해야 합니다(**MUST**).

OpenID Connect Discovery 1.0을 제공하는 인가 서버는 MCP 호환성을 보장하기 위해 메타데이터에 `code_challenge_methods_supported`를 반드시 포함해야 합니다(**MUST**).

## 혼합 공격

MCP 클라이언트가 상호작용하는 인가 서버 중 하나를 제어하는 공격자는 다른 정직한 인가 서버가 발급한 인가 코드나 토큰을 클라이언트가 자신에게 보내도록 시도할 수 있습니다([RFC9207 섹션 1](https://datatracker.ietf.org/doc/html/rfc9207#section-1)에 설명된 혼합 공격(mix-up attack)). [인가 응답 유효성 검사](index.md#authorization-response-validation)에서 필수 완화 조치를 명시합니다.

## 오픈 리디렉션

공격자는 사용자를 피싱 사이트로 유도하기 위해 악의적인 리디렉션 URI를 만들 수 있습니다.

MCP 클라이언트는 반드시 인가 서버에 리디렉션 URI를 등록해 두어야 합니다(**MUST**).

인가 서버는 리디렉션 공격을 방지하기 위해 정확한 리디렉션 URI를 사전 등록된 값과 비교해 반드시 검증해야 합니다(**MUST**).

MCP 클라이언트는 인가 코드 흐름에서 state 매개변수를 사용하고 검증하며, 원래 state를 포함하지 않거나 일치하지 않는 결과를 폐기하는 것이 좋습니다(**SHOULD**).

인가 서버는 [OAuth 2.1 섹션 7.12.2](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13#section-7.12.2)에 제시된 제안에 따라 사용자 에이전트를 신뢰할 수 없는 URI로 리디렉션하지 않도록 반드시 예방 조치를 취해야 합니다(**MUST**).

인가 서버는 리디렉션 URI를 신뢰하는 경우에만 사용자 에이전트를 자동으로 리디렉션하는 것이 좋습니다(**SHOULD**). URI를 신뢰할 수 없으면 인가 서버는 사용자에게 알리고 사용자의 올바른 결정에 맡길 수 있습니다(MAY).

## 클라이언트 ID 메타데이터 문서 보안

[클라이언트 ID 메타데이터 문서](client-registration.md#client-id-metadata-documents)를 구현할 때 인가 서버는 [OAuth 클라이언트 ID 메타데이터 문서 섹션 6](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00#name-security-considerations)에 자세히 설명된 보안 영향을 반드시 고려해야 합니다(**MUST**). 주요 고려 사항은 다음과 같습니다.

### 인가 서버 남용 방지

메타데이터 문서를 가져오는 인가 서버는 [OAuth 클라이언트 ID 메타데이터 문서: 서버 측 요청 위조(SSRF) 공격](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00#name-server-side-request-forgery)에 설명된 [서버 측 요청 위조(SSRF)](https://developer.mozilla.org/docs/Web/Security/Attacks/SSRF) 위험을 고려하는 것이 좋습니다(**SHOULD**).

### localhost 리디렉션 URI 위험

클라이언트 ID 메타데이터 문서만으로는 `localhost` URL 사칭을 방지할 수 없습니다.

인가 서버는 다음을 따릅니다.

- `localhost` 전용 리디렉션 URI에 대해 추가 경고를 표시하는 것이 좋습니다(**SHOULD**)
- 보안을 강화하기 위해 추가 증명 메커니즘을 요구할 수 있습니다(**MAY**)
- 인가 중에 리디렉션 URI 호스트 이름을 반드시 명확하게 표시해야 합니다(**MUST**)

### 신뢰 정책

인가 서버는 클라이언트 ID 메타데이터 문서 명세의 [섹션 6.4](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6.4)와 [섹션 6.8](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-00.html#section-6.8)에 설명된 대로 클라이언트 ID 메타데이터 문서를 수락하기 위한 도메인 기반 신뢰 정책을 구현할 수 있습니다(**MAY**).

## 혼동된 대리인 문제

공격자는 서드파티 API의 중개자 역할을 하는 MCP 서버를 악용해 [혼동된 대리인 취약점](../../../../docs/2026-07-28/tutorials/security/security_best_practices.md#confused-deputy-problem)을 일으킬 수 있습니다. 탈취한 인가 코드를 사용해 사용자 동의 없이 액세스 토큰을 얻을 수 있습니다.

정적 클라이언트 ID를 사용하는 MCP 프록시 서버는 서드파티 인가 서버(추가 동의가 필요할 수 있음)로 전달하기 전에 각 [동적으로 등록된 클라이언트](client-registration.md#dynamic-client-registration)에 대해 반드시 사용자 동의를 얻어야 합니다(**MUST**).

## 액세스 토큰 권한 제한

서버가 다른 리소스용으로 발급된 토큰을 받아들이면 공격자가 무단으로 접근하거나 다른 방식으로 MCP 서버를 침해할 수 있습니다.

MCP 서버는 요청을 처리하기 전에 액세스 토큰이 해당 MCP 서버용으로 발급되었는지 확인해 반드시 액세스 토큰을 검증하고(**MUST**), 권한이 없는 당사자에게 데이터가 반환되지 않도록 필요한 모든 조치를 취해야 합니다.

MCP 서버는 들어오는 토큰을 검증하기 위해 [OAuth 2.1 - 섹션 5.2](https://www.ietf.org/archive/id/draft-ietf-oauth-v2-1-13.html#section-5.2)의 지침을 반드시 따라야 합니다(**MUST**).

MCP 서버는 반드시 자신을 위해 의도된 토큰만 받아들여야 하며(**MUST**), 대상 클레임에 자신을 포함하지 않는 토큰을 반드시 거부하거나(**MUST**) 다른 방식으로 자신이 토큰의 의도된 수신자인지 확인해야 합니다. 자세한 내용은 [보안 모범 사례의 토큰 패스스루 섹션](../../../../docs/2026-07-28/tutorials/security/security_best_practices.md#token-passthrough)을 참고하세요.

MCP 서버가 업스트림 API에 요청하면 해당 API에 대해 OAuth 클라이언트 역할을 할 수 있습니다. 업스트림 API에서 사용하는 액세스 토큰은 업스트림 인가 서버가 발급한 별도의 토큰입니다. MCP 서버는 MCP 클라이언트에서 받은 토큰을 그대로 전달해서는 안 됩니다(**MUST NOT**).

MCP 클라이언트는 토큰을 요청하는 대상 리소스를 명시적으로 지정하기 위해 [RFC 8707 - Resource Indicators for OAuth 2.0](https://www.rfc-editor.org/rfc/rfc8707.html)에 정의된 `resource` 매개변수를 반드시 구현하고 사용해야 합니다(**MUST**). 이 요구 사항은 [RFC 9728 섹션 7.4](https://datatracker.ietf.org/doc/html/rfc9728#section-7.4)의 권장 사항과 일치합니다. 이렇게 하면 액세스 토큰이 의도한 리소스에 바인딩되어 다른 서비스에서 오용될 수 없습니다.
