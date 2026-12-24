<!-- 원문: https://modelcontextprotocol.io/seps/1046-support-oauth-client-credentials-flow-in-authoriza | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1046: 인가에서 OAuth 클라이언트 자격 증명 흐름 지원

인가에서 OAuth 클라이언트 자격 증명 흐름 지원

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1046 |
| **제목** | 인가에서 OAuth 클라이언트 자격 증명 흐름 지원 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-07-23 |
| **작성자** | Darin McAdams ([@D-McAdams](https://github.com/D-McAdams) ) |
| **후원자** | 없음 |
| **PR** | [#1046](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1046) |

---

## 초록

기계 간(machine-to-machine) 시나리오를 가능하게 하기 위해 인가 명세에 OAuth 클라이언트 자격 증명 흐름을 추가할 것을 권장합니다.

### 동기

원래의 인가 명세에는 클라이언트 자격 증명 흐름이 언급되어 있었지만 이후 리비전에서 빠졌습니다. 따라서 현재 명세는 대화형 인가에 참여할 최종 사용자가 없는 기계 간 시나리오를 해결하는 방법에 대해 아무 언급이 없습니다.

### 명세

인가 명세를 개정하여 OAuth 클라이언트 자격 증명 흐름을 허용되는 것으로 나열합니다. OAuth 2.1이 확립한 패턴을 준수하여, 명세는 RFC 753(JWT 어서션)에 정의된 비대칭 방식의 사용을 권장하되(RECOMMENDED) 클라이언트 시크릿도 허용합니다.

구현자를 위한 지침으로, 여러 흐름과 각각이 적용되는 경우를 설명하도록 명세 개요도 업데이트합니다. 또한 흔한 질문에 답하기 위해, 구현자가 정의된 것 외의 다른 인가 시나리오를 구현할 수 있음을 나타내도록 명세를 업데이트하고, 명세는 기본 요구 사항을 정의한다는 점을 강조합니다.

### 근거

상호운용성을 극대화하고 SDK 복잡성을 최소화하기 위해, 이 변경은 클라이언트 자격 증명 흐름을 의도적으로 두 가지 선택지로 제한합니다.

1. RFC 7523에 따른 JWT 어서션(RECOMMENDED)
2. HTTP Basic 인증을 통한 클라이언트 시크릿(기존 시스템과의 호환성을 극대화하기 위해 허용)

mTLS 같은 다른 선택지는 포함하지 않습니다.

명세는 RFC 7523(JWT 어서션)의 사용을 장려하지만, JWT 내용을 채우는 방법이나 JWT를 검증하기 위해 클라이언트의 JWKS URI를 발견하는 방법은 아직 명시하지 않습니다. 명세의 향후 개정에서 이를 명시하면 유익할 것입니다. 그러나 이러한 프로필을 정의할 수 있는 다른 RFC가 성숙할 때까지 현재로서는 명시하지 않은 채로 두었습니다. 여기서 말하는 다른 RFC에는 (JWT 내용을 명시하기 위한) [WIMSE Headless JWT Authentication](https://www.ietf.org/archive/id/draft-levy-wimse-headless-jwt-authentication-01.html)과 (JWKS URI를 명시하기 위한) [클라이언트 ID 메타데이터](https://datatracker.ietf.org/doc/draft-parecki-oauth-client-id-metadata-document/)가 포함됩니다. 이 리비전은 이러한 향후 프로필을 위한 확장성을 의도적으로 남겨 둡니다. 현실적으로 이는 최대한 빨리 솔루션을 출시해야 하는 구현자는 현재 널리 지원되는 클라이언트 시크릿을 사용할 가능성이 가장 높고, JWT 어서션 패턴은 더 장기적인 방향을 나타낸다는 뜻입니다.

### 하위 호환성

이 변경은 완전히 하위 호환됩니다. 새로운 인가 흐름을 도입하지만 기존 흐름은 변경하지 않습니다.

### 보안 영향

명세는 기존 OAuth 보안 지침을 참조합니다.
