<!-- 원문: https://modelcontextprotocol.io/seps/990-enable-enterprise-idp-policy-controls-during-mcp-o | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-990: MCP OAuth 흐름에서 엔터프라이즈 IdP 정책 제어 지원

MCP OAuth 흐름에서 엔터프라이즈 IdP 정책 제어 지원

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 990 |
| **제목** | MCP OAuth 흐름에서 엔터프라이즈 IdP 정책 제어 지원 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-06-04 |
| **작성자** | Aaron Parecki ([@aaronpk](https://github.com/aaronpk)) |
| **후원자** | 없음 |
| **PR** | [#646](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/646) |

---

## 초록

이 확장은 기존 엔터프라이즈 신원 인프라를 활용하여 기업 환경에서 MCP 클라이언트의 안전하고 상호 운용 가능한 인가를 돕도록 설계되었습니다.

- 최종 사용자는 조직 안의 개별 서비스에 MCP 클라이언트를 수동으로 연결하고 인가할 필요가 없어집니다.
- 엔터프라이즈 관리자는 조직 안에서 사용할 수 있는 MCP 서버를 파악하고 제어할 수 있게 됩니다.

## 어떻게 테스트했나요?

[여기](https://github.com/oktadev/okta-cross-app-access-mcp)에 이 확장의 종단 간 구현이 있으며, 일부 파트너와 함께 MCP 구현을 진행하고 있습니다.

## 호환성이 깨지는 변경

이 확장은 엔터프라이즈 IdP 아래에서 사용할 때의 대안을 제공하여 기존 OAuth 프로필을 보강하도록 설계되었습니다. MCP 클라이언트는 필요할 때 이 프로필을 선택적으로 사용할 수 있습니다.

## 추가 맥락

이 문제에 대한 더 자세한 배경은 이에 관한 제 블로그 게시물에서 볼 수 있습니다.

[엔터프라이즈에 준비된 MCP](https://aaronparecki.com/2025/05/12/27/enterprise-ready-mcp)

5월에 열린 MCP Dev Summit에서도 이 내용을 발표했습니다.

흐름의 개요는 다음과 같습니다.

```mermaid
sequenceDiagram
    participant UA as Browser
    participant C as MCP Client
    participant MAS as MCP Authorization Server
    participant MRS as MCP Resource Server
    participant IdP as Identity Provider

    rect rgb(255,255,225)
    C-->>UA: Redirect to IdP
    UA->>+IdP: Redirect to IdP
    Note over IdP: User Logs In
    IdP-->>-UA: IdP Authorization Code
    UA->>C: IdP Authorization Code
    C->>+IdP: Token Request with IdP Authorization Code
    IdP-->-C: ID Token
    end

    note over C: User is logged<br>in to MCP Client.<br>Client stores ID Token.

    C->+IdP: Exchange ID Token for ID-JAG
    note over IdP: Evaluate Policy
    IdP-->-C: Responds with ID-JAG
    C->+MAS: Token Request with ID-JAG
    note over MAS: Validate ID-JAG
    MAS-->-C: MCP Access Token

    loop
    C->>+MRS: Call MCP API with Access Token
    MRS-->>-C: MCP Response with Data
    end
```

!!! important "Important"
    **상태:** 검토 준비됨
