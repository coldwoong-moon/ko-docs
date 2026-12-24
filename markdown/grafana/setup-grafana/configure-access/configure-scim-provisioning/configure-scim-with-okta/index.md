<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-scim-provisioning/configure-scim-with-okta/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Okta로 SCIM 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

이 가이드에서는 Grafana에서 사용자 및 팀 관리를 자동화하기 위해 Okta로 SCIM 프로비저닝을 설정하는 방법을 설명합니다.

## 사전 요구 사항

Okta로 SCIM을 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- SCIM 프로비저닝이 활성화된 Grafana Enterprise 또는 유료 Grafana Cloud 계정.
- Grafana와 Okta 양쪽의 관리자 접근 권한
- [Okta로 설정된 SAML 인증](../../configure-authentication/saml/configure-saml-with-okta/index.md)
- Grafana에서 활성화된 SCIM 기능

!!! note

    **중요한 SAML 및 SCIM 설정:**
    Okta로 SCIM 프로비저닝을 사용하면서 인증에 SAML을 함께 사용하는 경우 사용자 식별자를 올바르게 맞추는 것이 매우 중요합니다.
    이것이 보안에 중요한 이유와 설정 방법에 대한 자세한 내용은 기본 [SCIM 프로비저닝 문서](../index.md)를 참고하세요.

    Okta SAML 애플리케이션이 안정적이고 고유한 식별자(Grafana SCIM `externalId`에 매핑됨)를 SAML 클레임으로 보내도록 설정되어 있는지 확인합니다. 그런 다음 이 클레임을 사용하도록 Grafana SAML 설정을 구성합니다. 일반적인 Okta SAML 설정은 [Okta로 SAML 설정하기](../../configure-authentication/saml/configure-saml-with-okta/index.md)를 참고하세요.

## Grafana에서 SCIM 설정하기

Grafana에서 SCIM 프로비저닝을 활성화하려면 서비스 계정을 만들고 Okta의 SCIM 요청을 인증하는 데 사용할 접근 토큰을 생성합니다.

### 서비스 계정 만들기

1. **Administration > Users and access > Service accounts**로 이동합니다.
1. **Add service account**를 클릭합니다.
1. 서비스 계정의 표시 이름을 입력합니다(예: "SCIM provisioning").
1. **Role** 선택기에서 기본 역할을 **No basic role**로 설정합니다.
1. 같은 **Role** 선택기에서 서비스 계정에 다음 역할을 선택합니다.
    - **User administration: Writer (organizational)**: 사용자 동기화에 필요합니다(조직에서 사용자 생성, 읽기, 업데이트, 제거).
    - **Teams: Writer**: 그룹 동기화에 필요합니다(팀 생성, 읽기, 업데이트, 삭제와 팀 멤버십 관리).
1. 서비스 계정의 새 토큰을 만들고 안전하게 저장합니다. 이 토큰은 Okta 설정에 사용됩니다.

## Okta에서 SCIM 설정하기

Grafana와 사용자 및 팀을 자동으로 동기화하려면 Okta에서 SAML 인증과 SCIM 프로비저닝을 모두 설정합니다. 먼저 SAML 애플리케이션을 만든 다음 그 애플리케이션에 SCIM 프로비저닝을 활성화하고 설정합니다.

### SCIM 프로비저닝 활성화하기

1. Okta에서 SAML App Integration의 **General** 탭으로 이동합니다.
2. SCIM 프로비저닝을 활성화합니다.
    - 새 프로비저닝 탭이 나타납니다.

### 프로비저닝 설정 구성하기

SCIM을 통한 사용자 프로비저닝을 활성화하려면 커넥터 URL, 인증 모드, 지원되는 프로비저닝 동작을 지정하여 Grafana의 SCIM 통합 설정을 구성합니다. 다음 단계에 따라 통합을 완료합니다.

### SCIM 통합 설정하기

**Integration** 탭에서 다음을 설정합니다.

- **SCIM Connector base URL:**

    **Administration > Authentication > SCIM**의 SCIM UI에서 완성된 SCIM Connector base URL을 직접 복사할 수 있습니다. UI에는 Tenant URL로 표시됩니다. 스택 도메인과 스택 ID도 SCIM UI에서 찾을 수 있습니다.

    또는 URL을 직접 구성할 수도 있습니다.

    - Grafana Cloud 인스턴스의 경우:

        ```
        https://{stack-name}.grafana.net/apis/scim.grafana.app/v0alpha1/namespaces/stacks-{stack-id}
        ```
        `{stack-name}`과 `{stack-id}`를 Grafana Cloud 스택 이름과 ID로 바꿉니다.

    - 자체 호스팅 인스턴스의 경우:

        ```
        https://{your-grafana-domain}/apis/scim.grafana.app/v0alpha1/namespaces/default
        ```
        `{your-grafana-domain}`을 Grafana 인스턴스의 도메인(예: `grafana.yourcompany.com`)으로 바꿉니다.

- **Unique identifier field:** userName
- **Supported provisioning actions:**
    - Import New Users and Profile Updates
    - Push New Users
    - Push Profile Updates
- **Authentication Mode:** HTTP Header
- **Authorization:** Bearer {your-grafana-service-account-token}
- **Test Connector Configuration**을 클릭한 다음 설정을 저장합니다.

**To App** 탭에서 다음을 활성화합니다.

- Create Users
- Update User Attributes
- Deactivate Users

설정을 완료한 후 다음을 수행합니다.

1. Okta에서 SCIM 커넥터를 테스트합니다.
2. 애플리케이션에 테스트 사용자를 할당합니다.
3. 사용자가 Grafana에 프로비저닝되었는지 확인합니다.
