<!-- 원문: https://modelcontextprotocol.io/seps/2468-recommend-issuer-claim-for-auth | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2468: MCP 인증 응답에 발급자(iss) 매개변수 권장

MCP 인증 응답에 발급자(iss) 매개변수 권장

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2468 |
| **제목** | MCP 인증 응답에 발급자(iss) 매개변수 권장 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-03-25 |
| **작성자** | Emily Lauber ([@EmLauber](https://github.com/EmLauber)) |
| **후원자** | [@pcarleton](https://github.com/pcarleton) |
| **PR** | [#2468](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2468) |

---

## 초록

이 SEP는 인가 혼합 공격(mix-up attack)을 완화하기 위해 Model Context Protocol(MCP) 인가 응답에 명시적인 발급자(iss) 매개변수를 포함하도록 권장하고 그 유효성 검사를 요구할 것을 제안합니다. 인가 응답을 특정 인가 서버의 신원에 바인딩하면 MCP 클라이언트는 예상하지 않은 발급자에게서 온 응답을 안정적으로 감지하고 거부할 수 있으며, 여러 ID 제공자(IdP)가 있는 환경에서 프로토콜의 견고성이 향상됩니다. 이 SEP는 [RFC9207](https://datatracker.ietf.org/doc/rfc9207/)에 정의된 명세를 따릅니다.

## 동기

Model Context Protocol은 여러 인가 서버, ID 제공자, 중개자가 공존하는 환경에서 점점 더 많이 사용되고 있습니다. 이러한 환경에서는 OAuth 혼합 공격이 현실적인 위협이 됩니다. 혼합 공격은 공격자가 클라이언트로 하여금 인가 응답을 잘못된 인가 서버와 연관 짓게 만드는 것으로, 토큰 유출이나 권한 상승으로 이어질 수 있습니다.

OAuth 명세는 혼합 공격에 대한 두 가지 완화책을 설명합니다. 발급자(*iss*) 매개변수를 요구하거나, 클라이언트가 상호 작용하는 발급자마다 고유한 redirect_uri를 사용하는 것입니다. 발급자별로 고유한 redirect_uri는 Client ID Metadata Document(권장되는 등록 방식)에서는 불가능하며, 동적 클라이언트 등록에서는 운영 비용이 큽니다. 따라서 MCP 환경에서는 발급자 완화책을 활용할 것을 권장합니다.

MCP 인가 응답에 명시적인 iss 매개변수를 요구하면 응답을 올바른 인가 서버에 바인딩하고 구조적으로 혼합 공격을 방지하는, 단순하고 상호 운용 가능하며 잘 알려진 메커니즘을 얻습니다. 다만 모든 인가 서버가 발급자 매개변수를 보내는 것은 아니므로, 이 SEP는 발급자가 제공된 경우 클라이언트가 이를 검증하는 것을 MUST로, MCP 시나리오를 지원하는 인가 서버에 대해서는 SHOULD로 제안합니다. 향후 SEP와 릴리스에서 SHOULD를 MUST로 변경할 수 있습니다.

## 명세

### 발급자 매개변수 요구 사항

MCP 인가 서버는 [RFC9207](https://datatracker.ietf.org/doc/html/rfc9207#section-2)에 정의된 대로 오류 응답을 포함한 인가 응답에 발급자(*iss*) 매개변수를 포함해야 합니다(SHOULD). 이를 포함하는 인가 서버는 반드시 인가 서버 메타데이터에 `authorization_response_iss_parameter_supported: true`를 설정해 이를 알려야 합니다(MUST).

`iss` 매개변수는 반드시 다음을 충족해야 합니다(MUST).

- 메타데이터 탐색을 통해 알려진 발급자 식별자와 정확히 일치할 것
- 쿼리나 프래그먼트 구성 요소 없이 `https` 스킴을 사용하는 URL일 것([RFC 8414 2절](https://datatracker.ietf.org/doc/html/rfc8414#section-2))

### 클라이언트 유효성 검사 요구 사항

MCP 클라이언트는 반드시 다음과 같이 인가 응답의 *iss* 매개변수를 검증해야 합니다(MUST).

- 인가 요청에 대해 예상되는 발급자 확인하기
- 받은 *iss* 값을 예상 발급자와 비교하기
- 값이 정확히 일치하지 않으면 인가 응답 거부하기

발급자 유효성 검사에 실패하면 클라이언트는 반드시 응답을 유효하지 않은 것으로 취급하고 인가 플로를 중단해야 합니다(**MUST**).

## 근거

iss 값은 이미 OpenID Connect와 JWT 기반 토큰 유효성 검사에서 사용됩니다. 그 사용을 MCP 인가 응답으로 확장하면 다음과 같은 이점이 있습니다.

- 기존 생태계의 지식과 도구를 활용함
- MCP 전용 보안 메커니즘의 도입을 피함
- 배포 환경에 명확하고 감사 가능한 보안을 제공함

### 검토한 대안

MCP 전용 발급자 바인딩 필드 도입

- 확립된 OAuth/OIDC 메커니즘을 재사용하기 위해 거부했습니다.

발급자마다 고유한 redirect_uri 요구

- CIMD 메타데이터 문서는 정적이므로 모든 발급자를 열거할 수 없습니다. DCR에서는 기술적으로 가능하지만, DCR은 MCP 배포에서 운영상의 단점이 있어 보안 속성을 여기에 의존하는 것은 바람직하지 않습니다. RFC 9207은 모든 등록 방식에서 동일하게 동작합니다.

서버가 지원을 알리지 않을 때 `iss` 폐기(RFC 9207 §2.4 SHOULD의 엄격한 적용)

- RFC 9207 §2.4는 `authorization_response_iss_parameter_supported`를 설정하지 않은 서버에서 온 `iss`가 담긴 응답을 클라이언트가 폐기해야 한다고(SHOULD) 권장하지만, 그 결정을 명시적으로 로컬 정책에 맡깁니다("specific guidance is out of scope"). 이 SEP는 대신 비교를 명시합니다. 기록된 발급자는 항상 클라이언트가 RFC 8414 §3.3에 따라 이미 검증한 메타데이터 문서에서 오므로, `iss`가 있으면 진본 기준값과 대조할 수 있습니다. 불일치 시의 거부는 여전히 무조건적이므로, 유일한 동작 차이는 `iss`가 그 기준값과 일치하는 응답을 받아들인다는 것이며 이는 완화가 아닙니다. 실제로 인가 서버는 메타데이터가 업데이트되기 전에 `iss`를 내보내기 시작하는 경우가 많으며, 그 기간에 폐기하면 보안상의 이점 없이 정당한 플로를 거부하게 됩니다.

## 하위 호환성

`iss` 매개변수는 전송 수준에서 추가적인 변경입니다. 클라이언트 유효성 검사는 인가 서버가 `authorization_response_iss_parameter_supported: true`를 알리지만 콜백 처리에서 아직 `iss`를 SDK에 전달하지 않는 호스트의 동작을 변경합니다. 이러한 플로는 호스트가 리디렉션 URI에서 `code`와 함께 `iss`를 추출할 때까지 거부됩니다. SDK는 기존 호출 위치가 계속 컴파일되도록 콜백 시그니처를 추가적인 방식으로 넓힐 것으로 예상됩니다(예: 선택적인 `iss` 인수). 지원을 알리지 않는 인가 서버는 영향을 받지 않습니다. 함께 추가된 RFC 8414 3.3절의 메타데이터 유효성 검사 요구 사항은 기존 RFC의 MUST를 다시 기술한 것입니다. 아직 이를 적용하지 않던 클라이언트는 업그레이드할 때 잠재된 발급자 설정 오류가 드러날 수 있습니다.

## 보안 영향

이 제안은 혼합 공격에 대한 완화책이며, 메커니즘 자체의 보안 고려 사항은 [RFC9207 4절](https://datatracker.ietf.org/doc/html/rfc9207#section-4)에 문서화되어 있습니다. 특히 이 완화책은 클라이언트가 리디렉션 전에 예상 발급자를 확정하는 것과 비교가 정확한 단순 문자열 비교인 것에 의존합니다. MCP [보안 모범 사례](../docs/2026-07-28/tutorials/security/security_best_practices.md)도 참고하세요.

## 참조 구현

- Go SDK: [modelcontextprotocol/go-sdk#859](https://github.com/modelcontextprotocol/go-sdk/pull/859)
- TypeScript SDK: [modelcontextprotocol/typescript-sdk#1957](https://github.com/modelcontextprotocol/typescript-sdk/pull/1957)

둘 다 리디렉션 전에 예상 발급자를 기록하고 받은 `iss`가 있으면 비교하며, 값이 없는 경우에는 서버가 지원을 알렸을 때만 거부합니다.

---

### 감사의 말

Auth Mix-Up Attack Prevention 워킹 그룹에서 검토와 토론에 참여해 준 Sam Morrow, Max Gerber, Aaron Parecki, Stephen Halter, Nate Barbettini, Karl McGuinness, Den Delimarsky에게 감사드립니다.
