<!-- 원문: https://docs.docker.com/security/provisioning/scim/provision-scim/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SCIM 프로비저닝 설정

**구독:** Business<br>
**대상:** 관리자

## 지원되는 속성

System for Cross-domain Identity Management(SCIM)는 속성을 사용해 ID 공급자(IdP)와 Docker 간에 사용자 정보를 동기화합니다. 싱글 사인온(SSO)을 사용할 때 사용자를 프로비저닝하고 중복 계정을 방지하려면 이 속성을 매핑하세요.

Docker는 다음 SCIM 속성을 지원합니다.

| 속성 | 설명 |
| :--- | :--- |
| `userName` | 사용자의 기본 이메일 주소. 고유 식별자로 사용됨 |
| `externalId` | IdP에서 사용자를 나타내는 식별자. SCIM이 값을 저장함 |
| `name.givenName` | 사용자의 이름 |
| `name.familyName` | 사용자의 성 |
| `active` | 사용자의 활성화 여부. 사용자를 프로비저닝 해제하려면 `false`로 설정 |

지원되는 속성과 SCIM에 대한 자세한 내용은 [Docker Hub API SCIM 레퍼런스](https://docs.docker.com/reference/api/hub/latest/#tag-scim)를 참고하세요.

!!! important "Important"

    Just-in-Time(JIT) 프로비저닝은 SSO를 구성할 때 기본적으로 켜져 있습니다. SCIM을 설정하기 전에 [SCIM이 JIT와 함께 동작하는 방식](index.md#choose-how-scim-works-with-jit)을 검토한 다음 어떤 방법으로 프로비저닝을 관리할지 결정하세요.

## Docker에서 SCIM 활성화하기

SCIM을 활성화하는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **SSO connections** 표에서 연결의 **Actions** 아이콘을 선택한 다음 **Enable SCIM**을 선택합니다.
1. **Enable SCIM provisioning** 대화 상자에서 **Enable**을 선택합니다.
1. **SCIM Base URL**과 **API Token**을 복사한 다음 IdP에 값을 붙여 넣습니다.

**SCIM Base URL**과 **API Token**을 다시 보려면 **Actions** 아이콘을 선택한 다음 **Edit SCIM**을 선택하세요.

## IdP에서 SCIM 활성화하기

IdP 인터페이스는 이 단계와 다를 수 있습니다. 자세한 내용은 사용하는 IdP의 문서를 참고하세요.

- [Okta](https://help.okta.com/en-us/Content/Topics/Apps/Apps_App_Integration_Wizard_SCIM.htm)
- [Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/user-provisioning)

!!! note "Note"

    Microsoft Entra ID는 동일한 비갤러리 애플리케이션에서 SCIM과 OIDC를 함께 지원하지 않습니다. OIDC 연결의 경우 SCIM 프로비저닝용으로 별도의 비갤러리 애플리케이션을 만드세요.

=== "Okta"

    ### 1단계: SCIM 활성화하기

    1. Okta에 로그인하고 **Admin**을 선택해 관리자 포털을 엽니다.
    1. SSO 연결을 구성할 때 만든 애플리케이션을 엽니다.
    1. 애플리케이션 페이지에서 **General** 탭을 선택한 다음 **Edit App Settings**를 선택합니다.
    1. SCIM 프로비저닝을 활성화한 다음 **Save**를 선택합니다.
    1. **Provisioning**을 선택한 다음 **Edit SCIM Connection**을 선택합니다.
    1. Okta에서 SCIM을 구성하려면 다음 값과 설정으로 연결을 설정합니다.

        - **SCIM connector base URL**: Docker Home의 **SCIM Base URL**
        - **Unique identifier field for users**: `email`
        - **Supported provisioning actions**: **Push New Users** 및 **Push Profile Updates**
        - **Authentication Mode**: **HTTP Header**
        - **Authorization**: Docker Home의 **API Token**

    1. **Test Connector Configuration**을 선택합니다.
    1. 테스트 결과를 검토하고 **Save**를 선택합니다.

    ### 2단계: 동기화 활성화하기

    1. Okta에서 **Provisioning**을 선택합니다.
    1. **To App**을 선택한 다음 **Edit**를 선택합니다.
    1. **Create Users**, **Update User Attributes**, **Deactivate Users**를 활성화합니다.
    1. **Save**를 선택합니다.
    1. 불필요한 매핑을 제거합니다. 필요한 매핑은 다음과 같습니다.

        - Username
        - Given name
        - Family name
        - Email

    다음으로 [역할 매핑을 설정](#set-up-role-mapping)하세요.

=== "Entra ID (OIDC)"

    Microsoft는 동일한 비갤러리 애플리케이션에서 SCIM과 OIDC를 함께 지원하지 않습니다. SCIM 프로비저닝을 위해 Entra ID에 두 번째 비갤러리 애플리케이션을 만들어야 합니다.

    ### 1단계: 별도의 SCIM 앱 만들기

    1. Microsoft Entra 관리 센터에서 **Microsoft Entra ID** > **Enterprise Applications** > **New application**으로 이동합니다.
    1. **Create your own application**을 선택합니다.
    1. 애플리케이션 이름을 지정하고 **Integrate any other application you don't find in the gallery**를 선택합니다.
    1. **Create**를 선택합니다.

    ### 2단계: SCIM 프로비저닝 구성하기

    1. 새 SCIM 애플리케이션에서 **Provisioning** > **Get started**로 이동합니다.
    1. **Provisioning Mode**를 **Automatic**으로 설정합니다.
    1. **Admin Credentials**에서 다음을 설정합니다.

        - **Tenant URL**: Docker Home의 **SCIM Base URL**을 붙여 넣습니다.
        - **Secret Token**: Docker Home의 **SCIM API token**을 붙여 넣습니다.

    1. **Test Connection**을 선택해 확인합니다.
    1. **Save**를 선택해 자격 증명을 저장합니다.

    다음으로 [역할 매핑을 설정](#set-up-role-mapping)하세요.

=== "Entra ID (SAML 2.0)"

    1. Microsoft Entra 관리 센터에서 **Microsoft Entra ID** > **Enterprise Applications**로 이동해 Docker SAML 앱을 선택합니다.
    1. **Provisioning** > **Get started**를 선택합니다.
    1. **Provisioning Mode**를 **Automatic**으로 설정합니다.
    1. **Admin Credentials**에서 다음을 설정합니다.

        - **Tenant URL**: Docker Home의 **SCIM Base URL**을 붙여 넣습니다.
        - **Secret Token**: Docker Home의 **SCIM API token**을 붙여 넣습니다.

    1. **Test Connection**을 선택해 확인합니다.
    1. **Save**를 선택해 자격 증명을 저장합니다.

    다음으로 [역할 매핑을 설정](#set-up-role-mapping)하세요.

## 역할 매핑 설정하기

IdP에 선택적 SCIM 속성을 추가해 사용자에게 [Docker 역할](../../roles-and-permissions/core-roles.md)을 할당할 수 있습니다. 이 속성은 SSO 구성에 설정된 기본 역할 및 팀 값을 재정의합니다.

!!! note "Note"

    역할 매핑은 SCIM과 Just-in-Time(JIT) 프로비저닝에서 모두 지원됩니다. JIT의 경우 역할 매핑은 사용자가 처음 프로비저닝될 때만 적용됩니다.

다음 표에는 지원되는 선택적 사용자 수준 속성이 나와 있습니다.

| 속성 | 가능한 값 | 참고 |
| :--- | :--- | :--- |
| `dockerRole` | `member`, `editor` 또는 `owner` | 기본 역할을 재정의함. 설정하지 않으면 사용자는 `member` 역할을 가짐 |
| `dockerOrg` | `moby` 같은 Docker 조직 이름 | 기본 조직을 재정의함. `dockerOrg`와 `dockerTeam`이 설정되어 있으면 사용자는 이 조직의 팀에 프로비저닝됨 |
| `dockerTeam` | `developers` 같은 Docker 팀 이름 | 기본 조직 또는 지정된 조직의 팀에 사용자를 프로비저닝함. 팀이 없으면 SCIM이 팀을 만듦. [그룹 매핑](group-mapping.md)을 사용해 사용자를 여러 팀이나 조직에 할당할 수도 있음 |

이 속성의 외부 네임스페이스는 `urn:ietf:params:scim:schemas:extension:docker:2.0:User`입니다. IdP에서 Docker용 사용자 지정 SCIM 속성을 만들 때 이 값을 입력하세요.

=== "Okta"

    ### 1단계: Okta에서 역할 매핑 설정하기

    1. [SSO](../../authentication/single-sign-on/connect.md)와 SCIM을 설정합니다.
    1. Okta 관리자 포털에서 **Directory**로 이동해 **Profile Editor**를 선택한 다음 **User (Default)**를 선택합니다.
    1. **Add Attribute**를 선택하고 추가할 역할, 조직 또는 팀의 값을 구성합니다. 이름이 정확할 필요는 없습니다.
    1. **Profile Editor**로 돌아가 애플리케이션을 선택합니다.
    1. **Add Attribute**를 선택하고 필요한 값을 입력합니다. **External Name**과 **External Namespace**는 정확해야 합니다.

        - 조직/팀/역할 매핑의 외부 이름 값은 이전 표에 나온 대로 `dockerOrg`, `dockerTeam`, `dockerRole`입니다.
        - 외부 네임스페이스는 모두 `urn:ietf:params:scim:schemas:extension:docker:2.0:User`로 동일합니다.

    1. 속성을 만든 뒤 페이지 상단으로 이동해 **Mappings**를 선택한 다음 **Okta User to YOUR APP**을 선택합니다.
    1. 새로 만든 속성으로 이동해 변수 이름을 외부 이름에 매핑한 다음 **Save Mappings**를 선택합니다. JIT 프로비저닝을 사용하는 경우 다음 단계를 계속 진행합니다.
    1. **Applications**로 이동해 **YOUR APP**을 선택합니다.
    1. **General**, **SAML Settings**, **Edit**를 차례로 선택합니다.
    1. **Step 2**를 선택하고 사용자 속성에서 Docker 변수로의 매핑을 구성합니다.

    ### 2단계: 사용자별로 역할 할당하기

    1. Okta 관리자 포털에서 **Directory**를 선택한 다음 **People**을 선택합니다.
    1. **Profile**을 선택한 다음 **Edit**를 선택합니다.
    1. **Attributes**를 선택하고 속성을 원하는 값으로 업데이트합니다.

    ### 3단계: 그룹별로 역할 할당하기

    1. Okta 관리자 포털에서 **Directory**를 선택한 다음 **People**을 선택합니다.
    1. **YOUR GROUP**을 선택한 다음 **Applications**를 선택합니다.
    1. **YOUR APPLICATION**을 열고 **Edit** 아이콘을 선택합니다.
    1. 속성을 원하는 값으로 업데이트합니다.

    사용자에게 아직 속성이 설정되어 있지 않으면, 그룹에 추가된 사용자는 프로비저닝될 때 이 속성을 상속합니다.

=== "Entra ID (SAML 2.0 and OIDC)"

    ### 1단계: 속성 매핑 구성하기

    1. [SCIM 프로비저닝 설정](#enable-scim-in-docker)을 완료합니다.
    1. Microsoft Entra 관리 센터에서 **Microsoft Entra ID** > **Enterprise Applications**를 열고 SCIM 애플리케이션을 선택합니다.
    1. **Provisioning** > **Mappings** > **Provision Microsoft Entra ID Users**로 이동합니다.
    1. 다음 매핑을 추가하거나 업데이트합니다.

        - `userPrincipalName` -> `userName`
        - `mail` -> `emails.value`
        - 선택 사항. [매핑 방법](#set-up-role-mapping) 중 하나를 사용해 `dockerRole`, `dockerOrg` 또는 `dockerTeam`을 매핑합니다.

    1. 동기화 오류를 방지하기 위해 지원되지 않는 속성을 제거합니다.
    1. 선택 사항. **Mappings** > **Provision Microsoft Entra ID Groups**로 이동합니다.

        - 그룹 프로비저닝에서 오류가 발생하면 **Enabled**를 **No**로 설정합니다.
        - 활성화하는 경우 그룹 매핑을 신중하게 테스트합니다.

    1. **Save**를 선택해 매핑을 적용합니다.

    ### 2단계: 역할 매핑 방법 선택하기

    다음 방법 중 하나를 사용해 `dockerRole`, `dockerOrg` 또는 `dockerTeam`을 매핑할 수 있습니다.

    #### 식 매핑

    `member`, `editor`, `owner` 같은 Docker 역할만 할당하면 되는 경우 이 방법을 사용하세요.

    1. **Edit Attribute** 보기에서 매핑 유형을 **Expression**으로 설정합니다.
    1. **Expression** 필드에 다음을 입력합니다.

        1. App Roles가 Docker 역할과 정확히 일치하면 다음을 사용합니다. `SingleAppRoleAssignment([appRoleAssignments])`
        1. 일치하지 않으면 switch 식을 사용합니다. `Switch(SingleAppRoleAssignment([appRoleAssignments]), "My Corp Admins", "owner", "My Corp Editors", "editor", "My Corp Users", "member")`

    1. 다음을 설정합니다.

        - **Target attribute**: `urn:ietf:params:scim:schemas:extension:docker:2.0:User:dockerRole`
        - **Match objects using this attribute**: No
        - **Apply this mapping**: Always

    1. 변경 사항을 저장합니다.

    !!! warning "Warning"

        이 방법에서는 `dockerOrg`나 `dockerTeam`을 사용할 수 없습니다. 식 매핑은 하나의 속성에만 사용할 수 있습니다.

    #### 직접 매핑

    여러 속성(`dockerRole` + `dockerTeam`)을 매핑해야 하는 경우 이 방법을 사용하세요.

    1. 각 Docker 속성마다 고유한 Entra 확장 속성(`extensionAttribute1`, `extensionAttribute2` 등)을 선택합니다.
    1. **Edit Attribute** 보기에서 다음을 설정합니다.

        - 매핑 유형을 **Direct**로 설정합니다.
        - **Source attribute**를 선택한 확장 속성으로 설정합니다.
        - **Target attribute**를 다음 중 하나로 설정합니다.

            - `dockerRole: urn:ietf:params:scim:schemas:extension:docker:2.0:User:dockerRole`
            - `dockerOrg: urn:ietf:params:scim:schemas:extension:docker:2.0:User:dockerOrg`
            - `dockerTeam: urn:ietf:params:scim:schemas:extension:docker:2.0:User:dockerTeam`

        - **Apply this mapping**을 **Always**로 설정합니다.

    1. 변경 사항을 저장합니다.

    Microsoft Graph로 확장 속성 값을 할당합니다.

    ### 3단계: 사용자와 그룹 할당하기

    두 매핑 방법 모두 다음 단계를 따릅니다.

    1. SCIM 앱에서 **Users and Groups** > **Add user/group**으로 이동합니다.
    1. Docker에 프로비저닝할 사용자나 그룹을 선택합니다.
    1. **Assign**을 선택합니다.

    식 매핑을 사용하는 경우:

    1. **App registrations** > 해당 SCIM 앱 > **App Roles**로 이동합니다.
    1. Docker 역할과 일치하는 App Roles를 만듭니다.
    1. **Users and Groups**에서 사용자나 그룹을 App Roles에 할당합니다.

    직접 매핑을 사용하는 경우:

    1. [Microsoft Graph Explorer](https://developer.microsoft.com/en-us/graph/graph-explorer)로 이동해 테넌트 관리자로 로그인합니다.
    1. Microsoft Graph API를 사용해 속성 값을 할당합니다. PATCH 요청 예시는 다음과 같습니다.

    ```bash
    PATCH https://graph.microsoft.com/v1.0/users/{user-id}
    Content-Type: application/json

    {
      "onPremisesExtensionAttributes": {
        "extensionAttribute1": "owner",
        "extensionAttribute2": "moby",
        "extensionAttribute3": "developers"
      }
    }
    ```

    !!! note "Note"

        각 SCIM 필드에는 서로 다른 확장 속성을 사용해야 합니다. Microsoft Graph는 이전에 온프레미스 디렉터리에서 동기화된 적이 없는 클라우드 전용 사용자에 대해 이 속성을 업데이트할 수 있습니다.

자세한 내용은 사용하는 IdP의 문서를 참고하세요.

- [Okta](https://help.okta.com/en-us/Content/Topics/users-groups-profiles/usgp-add-custom-user-attributes.htm)
- [Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/customize-application-attributes#provisioning-a-custom-extension-attribute-to-a-scim-compliant-application)

## SCIM 프로비저닝 테스트하기

역할 매핑을 완료한 뒤 구성을 수동으로 테스트할 수 있습니다.

=== "Okta"

    1. Okta 관리자 포털에서 **Directory > People**로 이동합니다.
    1. SCIM 애플리케이션에 할당한 사용자를 선택합니다.
    1. **Provision User**를 선택합니다.
    1. 몇 초 기다린 다음 [Docker Home](https://app.docker.com)에서 Docker **Members**를 확인합니다.
    1. 사용자가 나타나지 않으면 **Reports > System Log**의 로그를 검토하고 앱의 SCIM 설정을 확인합니다.

=== "Entra ID (OIDC and SAML 2.0)"

    1. Microsoft Entra 관리 센터에서 **Microsoft Entra ID** > **Enterprise Applications**로 이동해 SCIM 앱을 선택합니다.
    1. **Provisioning** > **Provision on demand**로 이동합니다.
    1. 사용자나 그룹을 선택하고 **Provision**을 선택합니다.
    1. [Docker Home](https://app.docker.com)의 Docker **Members**에 사용자가 나타나는지 확인합니다.
    1. 필요하면 **Provisioning logs**에서 오류를 확인합니다.

## SCIM 비활성화하기

JIT 프로비저닝이 켜져 있는 동안에만 SCIM을 비활성화할 수 있습니다. SCIM이 꺼지면 사용자는 조직에 남아 있지만 IdP의 변경 사항은 더 이상 동기화되지 않습니다. 이러한 사용자를 프로비저닝 해제하려면 조직에서 수동으로 제거하세요.

1. [Docker Home](https://app.docker.com)에 로그인합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **SSO connections** 표에서 **Actions** 아이콘을 선택합니다.
1. JIT가 꺼져 있으면 **Enable JIT provisioning**을 선택한 다음 **Enable**을 선택합니다. **Actions** 메뉴를 다시 엽니다.
1. **Disable SCIM**을 선택합니다.
1. **Disable**을 선택해 확인합니다.

## 다음 단계

- [그룹 매핑](group-mapping.md)을 설정하세요.
- [프로비저닝 문제 해결](../troubleshoot-provisioning.md)을 참고하세요.
