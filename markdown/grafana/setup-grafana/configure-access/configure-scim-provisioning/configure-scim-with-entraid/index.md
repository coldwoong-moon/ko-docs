<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-scim-provisioning/configure-scim-with-entraid/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Entra ID로 SCIM 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

이 가이드에서는 Grafana에서 사용자 및 팀 관리를 자동화하기 위해 Entra ID로 SCIM 프로비저닝을 설정하는 방법을 설명합니다.

!!! note

    **중요한 SAML 및 SCIM 설정:**
    Entra ID로 SCIM 프로비저닝을 사용하면서 인증에 SAML을 함께 사용하는 경우 사용자 식별자를 올바르게 맞추는 것이 매우 중요합니다.
    이것이 보안에 중요한 이유와 설정 방법에 대한 자세한 내용은 기본 [SCIM 프로비저닝 문서](../index.md)를 참고하세요.

    Entra ID SCIM 설정을 위해 SAML 클레임과 Grafana SAML 설정을 구성하는 구체적인 방법은 [Entra ID를 사용한 SAML 인증 문서](../../configure-authentication/saml/configure-saml-with-entraid/index.md)를 참고하세요.

## 사전 요구 사항

Entra ID로 SCIM을 설정하기 전에 다음이 준비되어 있는지 확인합니다.

- SCIM 프로비저닝이 활성화된 Grafana Enterprise 또는 유료 Grafana Cloud 계정.
- Grafana와 Entra ID 양쪽의 관리자 접근 권한
- Grafana에서 활성화된 SCIM 기능

## Grafana에서 SCIM 설정하기

Grafana에서 SCIM 프로비저닝을 활성화하려면 서비스 계정을 만들고 Entra ID의 SCIM 요청을 인증하는 데 사용할 서비스 계정 토큰을 생성합니다.

### 서비스 계정 만들기

1. **Administration > Users and access > Service accounts**로 이동합니다.
1. **Add service account**를 클릭합니다.
1. 서비스 계정의 표시 이름을 입력합니다(예: "SCIM provisioning").
1. **Role** 선택기에서 기본 역할을 **No basic role**로 설정합니다.
1. 같은 **Role** 선택기에서 서비스 계정에 다음 역할을 선택합니다.
    - **User administration: Writer (organizational)**: 사용자 동기화에 필요합니다(조직에서 사용자 생성, 읽기, 업데이트, 제거).
    - **Teams: Writer**: 그룹 동기화에 필요합니다(팀 생성, 읽기, 업데이트, 삭제와 팀 멤버십 관리).
1. 서비스 계정의 새 토큰을 만들고 안전하게 저장합니다. 이 토큰은 Entra ID 설정에 사용됩니다.

## Entra ID에서 SCIM 설정하기

Grafana와 사용자 및 팀을 자동으로 동기화하려면 Entra ID에서 엔터프라이즈 애플리케이션을 설정합니다. 이 과정에는 새 애플리케이션을 만들고 인증과 프로비저닝을 모두 설정하는 작업이 포함됩니다.

### 엔터프라이즈 애플리케이션 만들기

1. Azure Portal Entra ID(Entra ID)를 엽니다.
2. **+ Add** 드롭다운을 클릭합니다.
3. **Add Enterprise Application**을 클릭합니다.
4. **+ Create Your Own Application**을 클릭합니다.
5. 애플리케이션의 이름을 지정하고 **non-gallery**를 선택합니다.

### 프로비저닝 설정하기

1. 애플리케이션 개요에서 **Provisioning**을 선택합니다.
2. **+ New Configuration**을 클릭합니다.
3. 다음 설정을 구성합니다.

- **Tenant URL:**

    **Administration > Authentication > SCIM**의 SCIM UI에서 테넌트 URL을 직접 복사할 수 있습니다. 스택 도메인과 스택 ID도 SCIM UI에서 찾을 수 있습니다.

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

- **Secret Token:** Grafana의 서비스 계정 토큰을 입력합니다.

4. **Test connection**을 클릭하여 설정을 확인합니다.
5. **Create**를 클릭하여 설정을 저장합니다.

### 어트리뷰트 매핑 설정하기

Tenant URL과 Secret Token을 설정한 후 Entra ID 엔터프라이즈 애플리케이션의 같은 **Provisioning** 설정 안에 있는 **Mappings** 섹션으로 이동한 다음 **Provision Microsoft Entra ID Users**를 클릭합니다. 여기에서 필수인 `externalId`를 포함하여 Entra ID 어트리뷰트가 Grafana의 SCIM 어트리뷰트에 어떻게 대응하는지 정의합니다.

!!! note

    - 업무용 이메일 주소만 지원됩니다. 이메일 매핑에 `emails[type eq "work"].value`를 사용하도록 Entra ID를 설정해야 합니다.
    - Grafana의 `externalId` 어트리뷰트는 필수입니다. Entra ID는 이를 사용하여 사용자와 그룹을 고유하게 식별합니다. Entra ID의 어트리뷰트 하나를 Grafana의 `externalId` 어트리뷰트에 매핑해야 합니다. 이 Entra ID 어트리뷰트는 **각 개별 사용자에 대한 안정적이고 고유한 식별자**여야 합니다(예를 들어 Entra ID의 `objectId` 어트리뷰트가 이 목적으로 흔히 사용됩니다).

다음 필수 어트리뷰트를 설정합니다.

| Entra ID 어트리뷰트 | Grafana 어트리뷰트 |
| ------------------------------------------------------------- | ------------------------------ |
| `userPrincipalName` | `userName` |
| `mail` | `emails[type eq "work"].value` |
| `displayName` | `displayName` |
| `objectId` | `externalId` |
| `Switch([IsSoftDeleted], , "False", "True", "True", "False")` | `active` |

!!! note

    프로비저닝 중에 ID 공급자가 Grafana에서 사용하지 않는 사용자 어트리뷰트를 보내면 해당 어트리뷰트는 문제 없이 무시됩니다.

### 프로비저닝 활성화하기

Entra ID 엔터프라이즈 애플리케이션의 **Overview** 페이지에서 위쪽 작업 표시줄의 **Start provisioning**을 클릭합니다.

### 그룹 프로비저닝 설정하기

그룹 동기화를 활성화하려면 다음을 수행합니다.

1. 프로비저닝에서 **Groups** 탭으로 이동합니다.
2. **Group provisioning**을 활성화합니다.
3. Grafana와 동기화할 그룹을 선택합니다.
4. 변경 사항을 저장합니다.

## 통합 테스트하기

설정을 완료한 후 다음을 수행합니다.

1. Entra ID에서 SCIM 커넥터를 테스트합니다.
2. 애플리케이션에 테스트 사용자를 할당합니다.
3. 사용자가 Grafana에 프로비저닝되었는지 확인합니다.
4. 그룹 동기화를 설정했다면 테스트합니다.
