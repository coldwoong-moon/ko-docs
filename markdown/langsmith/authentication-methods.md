<!-- 원문: https://docs.langchain.com/langsmith/authentication-methods | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 인증 방법

SAML SSO, OIDC SSO, 기본 인증을 포함해 LangSmith가 Cloud, BYOC, 셀프 호스팅 배포에서 지원하는 로그인 방법을 비교합니다.

LangSmith는 쉽게 가입하고 로그인할 수 있도록 여러 인증 방법을 지원합니다.

## Cloud

LangSmith Cloud는 다음 로그인 방법을 지원합니다. [BYOC](https://docs.langchain.com/langsmith/byoc) 조직은 LangSmith Cloud 컨트롤 플레인을 통해 로그인하므로 이 방법이 BYOC 조직에도 적용됩니다.

- **이메일과 비밀번호**: 사용자가 이메일 주소와 비밀번호로 LangSmith에 가입하고 로그인합니다.
- **소셜 제공자**: 사용자가 GitHub 또는 Google 자격 증명으로 로그인합니다.
- **SAML SSO**: Enterprise 고객은 [SAML SSO](https://docs.langchain.com/langsmith/user-management#set-up-saml-sso-for-your-organization)와 [SCIM](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)을 설정할 수 있습니다. 자세히 알아보려면 [데모를 신청](https://www.langchain.com/contact-sales)하세요.
- **OIDC SSO**: Enterprise 고객은 자체 OpenID Connect ID 제공자로 로그인하도록 [OIDC SSO](https://docs.langchain.com/langsmith/user-management#set-up-oidc-sso-for-your-organization)를 요청할 수 있습니다. 활성화하려면 [지원팀에 문의](https://support.langchain.com)하세요.

## 셀프 호스팅

셀프 호스팅 고객은 사용자가 LangSmith에 로그인하는 방식을 더 세밀하게 제어할 수 있습니다. 설정 옵션에 대한 더 자세한 설명은 [셀프 호스팅 문서](https://docs.langchain.com/langsmith/self-hosted)와 [Helm 차트](https://github.com/langchain-ai/helm/tree/main/charts/langsmith)를 참고하세요.

### OAuth 2.0과 OIDC를 사용한 SSO

프로덕션 설치에서는 외부 ID 제공자를 사용하도록 SSO를 설정해야 합니다. 그러면 사용자가 Auth0/Okta 같은 ID 플랫폼을 통해 로그인할 수 있습니다. LangSmith는 OIDC를 준수하는 거의 모든 제공자를 지원합니다. SSO 설정에 대한 자세한 내용은 [SSO 설정 안내](https://docs.langchain.com/langsmith/self-host-sso)를 참고하세요. IdP를 사용할 수 없게 될 때를 대비한 비상 자격 증명은 [복구 관리자 로그인](https://docs.langchain.com/langsmith/self-host-sso-recovery)을 참고하세요.

### 이메일/비밀번호(기본 인증)

이 인증 방법은 외부 ID 제공자가 필요하지 않으므로 설정할 것이 거의 없습니다. 셀프 호스팅 평가판에 가장 적합합니다. 자세한 내용은 [기본 인증 설정 안내](https://docs.langchain.com/langsmith/self-host-basic-auth)를 참고하세요.

### 없음

!!! warning

    이 인증 모드는 기본 인증이 출시된 뒤 제거될 예정입니다.

인증 방법을 하나도 활성화하지 않으면 셀프 호스팅 설치에서 로그인이나 가입이 필요하지 않습니다. 이 모드에서 지원하는 기능은 단일 조직과 워크스페이스로 제한되므로, 이 설정은 인프라 수준에서 설치를 확인할 때만 사용해야 합니다.

## 함께 보기

- [사용자 관리](https://docs.langchain.com/langsmith/user-management): LangSmith Cloud에서 접근 제어, SAML 또는 OIDC SSO, SCIM을 설정합니다.
- [SSO 조직의 사용자 접근 관리하기](https://docs.langchain.com/langsmith/jit-invite-sso): SSO 사용자의 JIT 프로비저닝과 초대를 제어합니다.
- [OAuth2.0과 OIDC로 SSO 설정하기](https://docs.langchain.com/langsmith/self-host-sso): 셀프 호스팅 설치에 SSO를 설정합니다.
- [이메일과 비밀번호를 사용한 기본 인증](https://docs.langchain.com/langsmith/self-host-basic-auth): 셀프 호스팅 설치에 기본 인증을 설정합니다.
- [Bring Your Own Cloud(BYOC)](https://docs.langchain.com/langsmith/byoc): 어떤 데이터가 LangSmith 컨트롤 플레인에 남고 어떤 데이터가 데이터 플레인에 남는지 알아봅니다.
