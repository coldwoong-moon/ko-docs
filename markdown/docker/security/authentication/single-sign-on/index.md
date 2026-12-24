<!-- 원문: https://docs.docker.com/security/authentication/single-sign-on/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 싱글 사인온 개요

**구독:** Business<br>
**대상:** 관리자

싱글 사인온(SSO)을 사용하면 사용자가 ID 제공업체(IdP)를 통해 인증하여 Docker에 접근할 수 있습니다. Docker는 모든 SAML 2.0 ID 제공업체를 지원하며, OpenID Connect(OIDC)의 경우 Microsoft Entra ID(이전 명칭 Azure AD)를 지원합니다. 연결된 모든 조직을 포함한 회사 전체 또는 단일 조직에 SSO를 구성할 수 있습니다. SSO에는 Docker Business 구독 또는 [AI Governance](../../../accounts/organization/manage/manage-licenses.md) 라이선스가 필요합니다.

!!! note "Note"

    SSO를 사용하면 ID 제공업체가 비밀번호를 관리합니다. Docker의 [비밀번호 요구 사항](../../../accounts/individual/create-account.md#password-requirements)은 이메일 주소와 비밀번호를 사용하는 Docker 계정에만 적용됩니다.

## SSO의 작동 방식

사용자가 Docker Desktop이나 Docker Hub에 로그인하면 로그인 흐름에 따라 IdP의 로그인 페이지로 이동합니다. IdP는 로그인을 승인하거나 거부합니다.

```mermaid title="Sign-in when the IdP accepts the user"
sequenceDiagram
  actor User
  participant App as Docker Desktop<br/>or<br/>Docker Hub
  participant Login as Docker Login
  participant IdP as Your IdP

  User->>App: Open the app
  App->>Login: Start authentication
  Login->>IdP: Send the user to your IdP
  IdP->>User: Prompt for credentials
  User->>IdP: Enter credentials
  IdP->>Login: Confirm the user
  Login->>App: Return the user to the app
```

## SSO 설정하기

SSO 설정은 Docker와 IdP를 오가며 진행하는 여러 단계의 절차입니다.

```mermaid title="SSO setup flow"
flowchart LR
  %% Link the columns to each other. A link into a step inside a
  %% column makes that column run left to right.
  subgraph configure["Configure SSO"]
    direction TB
    A["1. Add a domain"] --> B["2. Verify your domain"]
    B --> C["3. Create an SSO connection in Docker"]
    C --> D{{"4. Create an SSO connection in your IdP"}}
    D --> E["5. Connect Docker to your IdP"]
    E --> F["6. Test the connection"]
  end

  subgraph post["Post-setup"]
    direction TB
    G["Provision users"]
    H["Optional: Enforce SSO / Desktop sign-in"]
    I["Manage SSO configuration"]
    G --> H --> I
  end

  configure -->|"After the connection works"| post

  classDef step fill:#ffffff,stroke:#6b7280,color:#111827
  class A,B,C,D,E,F,G,H,I step
  style configure fill:#dbeafe,stroke:#2563eb,stroke-width:2px
  style post fill:#fef9c3,stroke:#ca8a04,stroke-width:2px
```

설정을 마치면 사용자는 회사 이메일 주소로 Docker 서비스에 로그인합니다. SSO 연결의 기본값인 [JIT(Just-in-Time) 프로비저닝](../../provisioning/just-in-time.md)이 켜져 있으면, 각 사용자가 처음 로그인할 때 JIT가 그 사용자를 조직과 팀에 추가합니다.

!!! important "Important"

    SSO가 강제되면 Docker CLI는 비밀번호 로그인을 거부합니다. CLI에 로그인하려면 개인 액세스 토큰(PAT)을 사용하세요.

## 다음 단계

- [SSO 구성](connect.md)을 시작합니다.
- [FAQ](../../../faqs/security.md)를 읽어 봅니다.
- [SSO 문제를 해결](troubleshoot-sso.md)합니다.
