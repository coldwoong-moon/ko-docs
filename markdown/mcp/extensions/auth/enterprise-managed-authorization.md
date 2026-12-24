<!-- 원문: https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 엔터프라이즈 관리형 인가

ID 공급자를 통한 엔터프라이즈 환경의 중앙 집중식 MCP 접근 제어

엔터프라이즈 관리형 인가 확장(`io.modelcontextprotocol/enterprise-managed-authorization`)을 사용하면 조직이 기존 ID 공급자(IdP)를 통해 MCP 서버 접근을 중앙에서 제어할 수 있습니다. 직원마다 각 MCP 서버를 개별적으로 인가하는 대신, 조직의 IT 팀이나 보안 팀이 한곳에서 접근 정책을 관리합니다.

- **[명세](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/enterprise-managed-authorization/2026-07-28/enterprise-managed-authorization.mdx)**: 엔터프라이즈 관리형 인가 확장의 전체 기술 명세입니다.

## 개념

표준 MCP 배포에서는 각 사용자가 독립적으로 MCP 클라이언트에 각 MCP 서버에 대한 접근을 인가합니다. 소비자용 애플리케이션에는 이런 사용자 주도 모델이 이상적입니다. 자신의 데이터에 무엇이 접근하는지를 개인이 통제할 수 있기 때문입니다.

엔터프라이즈 환경에서는 이 모델이 불편과 보안 공백을 만듭니다.

- 직원이 조직에서 사용하는 모든 MCP 서버의 인가 세부 사항을 이해해야 할 필요는 없습니다
- 각 사용자가 독립적으로 인가하면 보안 팀이 일관된 접근 정책을 적용할 수 없습니다
- 신규 직원이 입사하면 수십 개의 서비스를 수동으로 인가해야 합니다
- 퇴사 처리 시 모든 서비스에서 개별적으로 접근 권한을 취소해야 합니다

엔터프라이즈 관리형 인가는 조직의 IdP를 권한 있는 의사 결정자로 도입해 이 문제를 해결합니다. IdP는 직원이 어떤 MCP 서버에 어떤 조건으로 접근할 수 있는지를 제어합니다. 직원은 이메일, Slack, 그 밖의 업무 도구에 사용하는 것과 같은 자격 증명인 회사 ID로 인증하고, IdP는 조직 정책에 따라 MCP 서버 접근을 허용하거나 거부합니다.

## 사용하는 경우

다음과 같은 경우에 엔터프라이즈 관리형 인가를 사용합니다.

- IT 부서가 모든 업무용 애플리케이션의 접근을 관리하는 **기업 환경에 MCP를 배포하는 경우**
- **조직의 접근 정책을 적용하는 경우**: 권한 있는 직원만 특정 MCP 서버에 접근하도록 보장해야 합니다
- **접근 제어를 중앙 집중화하는 경우**: 단일 관리 콘솔에서 MCP 서버 접근 권한을 추가하거나 취소하려고 합니다
- **규정 준수 요구 사항을 충족하는 경우**: 조직에 모든 MCP 서버 접근에 대한 감사 가능한 인가 기록이 필요합니다
- **직원 경험을 단순화하는 경우**: 직원이 서비스별 인가 흐름 없이 기존 회사 SSO 자격 증명으로 MCP 도구에 접근해야 합니다

## 동작 방식

이 확장은 엔터프라이즈 IdP가 MCP 클라이언트와 MCP 서버 사이의 중개자 역할을 하는 위임 인가 흐름을 확립합니다. MCP 클라이언트는 ID 어설션 JWT 인가 그랜트(Identity Assertion JWT Authorization Grant), 줄여서 ID-JAG라는 특별한 유형의 토큰을 엔터프라이즈 IdP에 요청합니다. 그런 다음 MCP 클라이언트는 ID-JAG를 MCP 서버의 인가 서버가 발급하는 액세스 토큰으로 교환합니다.

```mermaid
sequenceDiagram
    participant UA as Browser
    participant C as MCP Client
    participant IdP as Enterprise IdP
    participant MAS as MCP Authorization Server
    participant MRS as MCP Resource Server

    C-->>UA: Redirect to IdP
    UA->>IdP: Redirect to IdP
    Note over IdP: User Logs In
    IdP-->>UA: IdP Authorization Code
    UA->>C: IdP Authorization Code
    C->>IdP: Token Request with IdP Authorization Code
    IdP-->>C: ID Token

    note over C: User is logged<br/>in to MCP Client.<br/>Client stores ID Token.

    C->>IdP: Exchange ID Token for ID-JAG
    note over IdP: Evaluate Policy
    IdP-->>C: Responds with ID-JAG
    C->>MAS: Token Request with ID-JAG
    note over MAS: Validate ID-JAG
    MAS-->>C: MCP Access Token

    loop
    C->>MRS: Call MCP API with Access Token
    MRS-->>C: MCP Response with Data
    end

```

이 흐름의 핵심은 다음과 같습니다.

1. **중앙 집중식 정책**: 엔터프라이즈 IdP가 승인된 MCP 서버의 레지스트리와 각 서버의 접근 정책을 유지합니다. 관리자는 기존 ID 관리 도구에서 이를 구성합니다.

2. **싱글 사인온**: 직원은 회사 자격 증명으로 한 번만 인증합니다. IdP는 서버별 추가 인가 프롬프트 없이 승인된 MCP 서버에 접근할 수 있는 토큰을 발급합니다.

3. **정책 적용**: IdP는 토큰을 발급하기 전에 접근 정책(그룹 멤버십, 역할 할당, 조건부 접근 규칙)을 평가합니다. 권한이 없는 직원은 적절한 오류를 받으며, MCP 클라이언트는 권한이 없는 서버의 토큰을 절대로 받지 못합니다.

4. **중앙 집중식 취소**: 직원의 MCP 서버 접근 권한 취소는 IdP 수준에서 이루어지며 모든 MCP 클라이언트에 즉시 적용됩니다. 클라이언트별, 서버별로 취소할 필요가 없습니다.

## 구현 가이드

### MCP 클라이언트

엔터프라이즈 관리형 인가를 지원하려면 클라이언트는 다음을 반드시 수행해야 합니다.

1. 요청별 지원 기능에 **지원을 선언**합니다.

```jsonc
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "...",
  "params": {
    // Other fields...
    "_meta": {
      // Other fields...
      "io.modelcontextprotocol/clientCapabilities": {
        "extensions": {
          "io.modelcontextprotocol/enterprise-managed-authorization": {},
        },
      },
    },
  },
}
```

2. **SSO를 지원**합니다. 사용자는 엔터프라이즈 IdP를 사용해 MCP 클라이언트에 인증하는 것이 좋습니다. 로그인할 때 발급된 ID 어설션(OpenID ID 토큰 또는 SAML 어설션)을 나중에 사용할 수 있도록 저장합니다.

3. **ID-JAG를 처리**합니다. 서버가 엔터프라이즈 관리형 인가가 필요하다고 알리면, 앞서 얻은 ID 어설션을 사용해 엔터프라이즈 IdP의 토큰 엔드포인트에 ID-JAG를 요청합니다. 이는 다음 매개변수를 사용하는 토큰 교환([RFC 8693](https://datatracker.ietf.org/doc/html/rfc8693)) 요청입니다.
    - `requested_token_type`: `urn:ietf:params:oauth:token-type:id-jag`
    - `subject_token`과 `subject_token_type`: ID 어설션과 그 유형입니다. SAML 클라이언트는 그 대신 어설션을 리프레시 토큰으로 교환해 보낼 수 있습니다.
    - `audience`: MCP 인가 서버의 발급자 식별자
    - `resource`: MCP 서버의 리소스 식별자. 이 매개변수는 선택 사항입니다. 포함하면 ID-JAG에 대해 발급되는 액세스 토큰의 대상이 해당 MCP 서버로 제한됩니다. 생략하면 동작은 인가 서버에 따라 달라집니다. 예를 들어 인가 서버는 기본 리소스를 사용하거나 [`invalid_target`](https://datatracker.ietf.org/doc/html/rfc8707#section-2) 오류로 요청을 거부할 수 있습니다.

    `urn:ietf:params:oauth:grant-type:jwt-bearer` 그랜트를 사용해 이 ID-JAG를 MCP 인가 서버의 토큰 엔드포인트에서 액세스 토큰으로 교환합니다. 사용자를 MCP 인가 서버의 인가 엔드포인트로 리디렉션하지 않습니다.

4. **조직 구성을 지원**합니다. 관리자가 엔터프라이즈 IdP의 엔드포인트를 구성할 수 있게 하며, 일반적으로 사용자별 설정이 아니라 조직 수준 설정을 사용합니다.

5. **토큰 스코프를 준수**합니다. 엔터프라이즈 IdP가 발급한 토큰에는 표준 MCP 인가와 다른 스코프 제한이 있을 수 있습니다. 스코프 오류를 매끄럽게 처리합니다.

### MCP 서버

엔터프라이즈 관리형 인가를 요구하려면 다음과 같이 합니다.

1. 서버의 인가 메타데이터에 **확장을 선언**해 클라이언트가 엔터프라이즈 관리형 흐름을 반드시 사용해야 함을 알립니다.

2. **IdP 관리 API와 통합**합니다(선택 사항). 엔터프라이즈 관리자가 IdP 관리 콘솔에서 접근 정책을 구성할 수 있도록 서버의 리소스 디스크립터를 게시합니다.

### MCP 인가 서버

1. 엔터프라이즈 IdP가 발급한 **ID-JAG의 유효성을 검사**합니다. 일반적으로 IdP의 JWKS 엔드포인트를 기준으로 JWT 서명을 검증하고 토큰의 대상, 발급자, 만료 시간을 확인하는 것을 뜻합니다.

2. **IdP 클레임을 권한에 매핑**합니다. ID-JAG 토큰에는 서버가 직원이 누구이고 무엇에 접근할 수 있는지 판단하는 데 사용하는 클레임(스코프와 리소스 정보)이 들어 있습니다. 이 클레임을 기반으로 인가 로직을 정의합니다.

3. **계정 연결을 처리**합니다. ID-JAG 토큰에는 항상 subject 클레임이 있으며, 엔터프라이즈 ID를 시스템의 기존 계정에 연결하는 데 사용할 수 있는 email 클레임이 추가로 있을 수 있습니다. subject 클레임을 사용자의 기본적이고 안정적인 식별자로 사용하고, 엔터프라이즈 관리형 인가를 구성하기 전에 만들어진 기존 계정과 맞춰 볼 때는 email 클레임으로 대체합니다.

## 클라이언트 지원

!!! note "Note"

    이 확장의 지원 여부는 클라이언트마다 다릅니다. 확장은 명시적으로 사용을 선택해야 하며 기본적으로 활성화되는 일은 없습니다.

MCP 클라이언트별 현재 구현 상태는 [클라이언트 지원표](../client-matrix.md)에서 확인하세요. 엔터프라이즈 관리형 인가에는 일반적으로 MCP 클라이언트 애플리케이션 외에도 조직 IT 팀의 클라이언트 수준 지원이 필요합니다.

## 구현 지원 현황

!!! note "Note"

    이 목록이 전부는 아닙니다. 문서화된 지원만 기록하므로, 제품이 없거나 칸이 비어 있다고 해서 해당 역할이 지원되지 않는다는 뜻은 아닙니다.

MCP 클라이언트 외에 두 제품이 이 흐름에 참여합니다. ID-JAG를 발급하는 엔터프라이즈 IdP와, 이를 받아들여 액세스 토큰을 반환하는 MCP 서버의 인가 서버입니다. 한 제품이 두 역할을 모두 맡을 수 있습니다. 표에는 하나 이상의 역할에 대해 공개 문서가 있는 제품을 나열하며, 공급업체가 직접 붙인 릴리스 표시를 사용합니다. **정식 제공**(사전 릴리스 표시가 없는 프로덕션 릴리스), **얼리 액세스**(요금제, 환경, 요청에 따라 제한됨), **실험적**(공급업체의 사전 릴리스 표시)입니다.

IETF OAuth 워킹 그룹은 [draft-ietf-oauth-identity-assertion-authz-grant](https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/)에서 ID-JAG를 정의합니다. 구현마다 따르는 초안 리비전이 다르므로 각 공급업체의 문서에서 대상 리비전을 확인하세요.

| 제품 | ID-JAG 발급 | ID-JAG 수락 | 참고 |
| --- | --- | --- | --- |
| [Athenz](https://github.com/AthenZ/athenz/blob/master/docs/zts_token_exchange_requirements.md) | 정식 제공 | 정식 제공 | 오픈 소스. ZTS가 토큰 교환을 통해 ID-JAG를 발급하고 JWT bearer 그랜트를 통해 수락합니다. |
| [Auth0](https://auth0.com/docs/ai-agents-mcp/cross-app-access) | | 얼리 액세스 | Resource Apps용 Cross App Access. Enterprise, B2B Pro, B2B Essential 요금제에서 얼리 액세스로 제공합니다. Auth0는 외부 OIDC 또는 SAML 엔터프라이즈 연결의 ID-JAG를 검증합니다. |
| [AuthPlane](https://github.com/authplane/authserver/blob/main/docs/guides/federation/enterprise-managed-auth-xaa.md) | | 정식 제공 | MCP용 자체 호스팅 인가 서버. JWT bearer 그랜트를 통해 ID-JAG를 수락하며 v0.2.0부터 기본적으로 활성화되어 있습니다. |
| [Descope](https://docs.descope.com/agentic-identity-hub/enterprise-managed-authorization/validate-id-jags) | 정식 제공 | 정식 제공 | Agentic Identity Hub가 토큰 교환을 통해 에이전트용 [ID-JAG를 발급](https://docs.descope.com/agentic-identity-hub/enterprise-managed-authorization/issue-id-jags)합니다. Descope는 MCP 서버의 인가 서버로서 테넌트별 신뢰할 수 있는 발급자를 기준으로 ID-JAG를 검증하고 Descope 액세스 토큰을 반환합니다. |
| [Janssen Project](https://docs.jans.io/stable/janssen-server/auth-server/endpoints/identity-assertion-authz-grant/) | 정식 제공 | 정식 제공 | 2.2.0부터 제공. `identity_assertion_authz_grant` 기능 플래그로 제어하며 기본적으로 꺼져 있고, 초안 리비전 04를 대상으로 합니다. |
| [Keycloak](https://www.keycloak.org/securing-apps/identity-assertion-jwt-authorization-grant) | | 실험적 | 26.7.0부터 `identity-assertion-jwt` 기능 플래그로 수락 역할을 제공합니다. 가이드는 초안 리비전 01을 대상으로 합니다. |
| [Okta](https://developer.okta.com/docs/concepts/xaa/) | 정식 제공 | 정식 제공 | Cross App Access(XAA). [발급](https://developer.okta.com/docs/guides/xaa-agent-to-app/main/)은 Identity Engine 조직의 Okta SSO에 포함되며, 리소스 앱별로 사용자당 월 250개의 ID-JAG로 제한됩니다. 더 많은 양에는 Okta for AI Agents가 필요합니다. [사용자 지정 인가 서버](https://developer.okta.com/docs/guides/ai-agent-token-exchange/authserver/main/)는 Okta for AI Agents와 함께 JWT bearer 그랜트를 통해 Okta가 발급한 ID-JAG를 수락합니다. |
| [Ping Identity](https://docs.pingidentity.com/pingfederate/13.1/release_notes/pf_release_notes_131.html#identity-assertion-jwt-authorization-grant-id-jag) | 정식 제공 | 정식 제공 | PingFederate 13.1 이상. SP 연결에서 토큰 교환을 통해 ID-JAG를 발급하고, OAuth 어설션 그랜트 IdP 연결에서 [ID-JAG를 수락](https://docs.pingidentity.com/pingfederate/13.1/administrators_reference_guide/pf_configuring_oauth_assertion_grant_idp_connection.html)합니다. |
| [Scalekit](https://docs.scalekit.com/mcp/auth-methods/xaa/) | | 얼리 액세스 | Enterprise 요금제. Scalekit이 요청에 따라 워크스페이스별로 XAA를 활성화합니다. |
| [Stytch](https://stytch.com/docs/connected-apps/guides/cross-app-access) | | 정식 제공 | B2B 프로젝트의 Connected Apps가 JWT bearer 그랜트를 통해 외부 인력용 IdP의 ID-JAG를 Stytch 액세스 토큰으로 교환합니다. |
| [ThunderID](https://thunderid.dev/docs/use-cases/ai-agents/mcp-authorization/enterprise-managed-authorization/) | 정식 제공 | 정식 제공 | LF Decentralized Trust의 오픈 소스 IAM 프로젝트, 1.0 이상. 두 역할을 모두 다루는 전용 엔터프라이즈 관리형 인가 가이드를 제공합니다. |
| [WorkOS AuthKit](https://workos.com/docs/authkit/mcp#cross-app-access) | | 얼리 액세스 | WorkOS가 요청에 따라 환경별로 Cross App Access를 활성화하며, 그 뒤에는 서버 코드를 변경할 필요가 없습니다. Standalone MCP Auth에서는 지원되지 않습니다. |

ID-JAG를 수락하는 서버 프레임워크로는 Cloudflare의 [`workers-oauth-provider`](https://github.com/cloudflare/workers-oauth-provider)(0.7.0부터 실험적 `enterpriseManagedAuthorization` 옵션 제공)와 [FastMCP](https://gofastmcp.com/servers/auth/oauth-proxy#identity-assertion-sep-990) 4.0 이상(베타)이 있습니다. [oauth.net의 Cross-App Access 디렉터리](https://oauth.net/cross-app-access/)는 요청하는 애플리케이션도 다루는 커뮤니티 목록입니다. MCP 클라이언트 지원 여부는 [클라이언트 지원표](../client-matrix.md)를 참고하세요.

## 관련 자료

- **[ext-auth 저장소](https://github.com/modelcontextprotocol/ext-auth)**: 소스 코드와 참조 구현
- **[전체 명세](https://github.com/modelcontextprotocol/ext-auth/blob/main/specification/stable/enterprise-managed-authorization/2026-07-28/enterprise-managed-authorization.mdx)**: 규범적 요구 사항이 담긴 기술 명세
- **[SEP-990](https://modelcontextprotocol.io/seps/990-enable-enterprise-idp-policy-controls-during-mcp-o)**: 최초 제안: Enable Enterprise IdP Policy Controls
- **[MCP 인가](../../specification/2026-07-28/basic/authorization/index.md)**: 핵심 MCP 인가 명세
