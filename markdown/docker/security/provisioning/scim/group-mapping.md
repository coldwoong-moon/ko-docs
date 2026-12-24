<!-- 원문: https://docs.docker.com/security/provisioning/scim/group-mapping/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ID 공급자 그룹을 Docker 팀에 매핑

**구독:** Business<br>
**대상:** 관리자

그룹 매핑은 ID 공급자(IdP)의 그룹을 Docker 조직의 팀과 동기화합니다. 예를 들어 IdP에서 개발자를 `moby:backend` 그룹에 추가하면 그룹 매핑이 이 개발자를 `moby` 조직의 `backend` 팀에 추가합니다.

SAML SSO, SCIM 또는 둘 다를 통해 팀 멤버십을 관리하려면 그룹 매핑을 사용하세요.

!!! tip "Tip"

    사용자를 여러 조직이나 팀에 추가하려면 그룹 매핑을 사용하세요. 각 사용자를 하나의 조직이나 팀에 할당하려면 SCIM [사용자 수준 속성](provision-scim.md#set-up-role-mapping)을 사용할 수 있습니다.

## 사전 요구 사항

시작하기 전에 다음이 필요합니다.

- 조직에 구성된 SSO
- Docker Home과 ID 공급자에 대한 관리자 접근 권한

## 그룹 매핑의 동작 방식

그룹 매핑은 IdP 속성을 사용해 Docker 팀 멤버십을 동기화된 상태로 유지합니다.

- SAML SSO에서는 사용자가 로그인할 때 IdP가 그룹 멤버십을 보냅니다.
- SCIM에서는 IdP가 프로비저닝 일정에 따라 그룹 멤버십을 동기화합니다.
- 그룹 매핑은 이메일 주소로 사용자를 식별합니다. 각 Docker 계정에는 고유한 이메일 주소가 있어야 합니다.
- 매핑된 그룹이 존재하지 않는 팀을 참조하면 그룹 매핑이 팀을 만듭니다.

## 그룹 매핑 설정하기

그룹 매핑을 구성하는 방법은 다음과 같습니다.

- IdP에서 Docker의 이름 지정 형식으로 그룹을 만듭니다.
- 그룹 데이터를 보내도록 IdP를 구성합니다.
- 그룹에 사용자를 추가합니다.
- 멤버십이 동기화되는지 테스트합니다.

그룹 매핑은 SAML SSO만으로 사용하거나, 사용자 수명 주기 관리를 위해 SCIM과 함께 사용할 수 있습니다.

### 그룹 이름 지정 형식

IdP에서 `organization:team` 형식으로 그룹을 만드세요.

예를 들면 다음과 같습니다.

- "moby" 조직의 "developers" 팀: `moby:developers`
- 여러 조직에 대한 접근: `moby:backend` 및 `whale:desktop`

그룹이 동기화될 때 팀이 아직 없으면 그룹 매핑이 자동으로 팀을 만듭니다.

### 지원되는 속성

| 속성 | 설명 |
| :--- | :--- |
| `id` | UUID 형식의 고유한 그룹 ID. 이 속성은 읽기 전용입니다. |
| `displayName` | `organization:team` 형식의 그룹 이름. |
| `members` | 이 그룹의 구성원인 사용자 목록. |
| `members(x).value` | 그룹에 속한 사용자의 고유 ID. |

## SSO로 그룹 매핑 구성하기

SAML 인증 방법을 사용하는 SSO 연결에서 그룹 매핑을 사용하세요.

!!! note "Note"

    SSO를 통한 그룹 매핑은 Microsoft Entra ID OIDC 인증 방법에서 지원되지 않습니다. OIDC 연결의 그룹을 동기화하려면 SCIM을 사용하세요.

=== "Okta"

    IdP 인터페이스는 이 단계와 다를 수 있습니다. 자세한 내용은 [Okta 문서](https://help.okta.com/oie/en-us/content/topics/apps/define-group-attribute-statements.htm)를 참고하세요.

    그룹 매핑을 설정하는 방법은 다음과 같습니다.

    1. Okta에 로그인하고 애플리케이션을 엽니다.
    1. 애플리케이션의 **SAML Settings** 페이지로 이동합니다.
    1. **Group Attribute Statements (optional)**에서 다음 값을 구성합니다.

        - **Name**: `groups`
        - **Name format**: `Unspecified`
        - **Filter**: **Starts with** 및 `organization:`. 여기서 `organization`은 Docker 조직 이름입니다.

    1. **Directory**를 선택한 다음 **Groups**를 선택해 그룹을 만듭니다.
    1. Docker 조직 및 팀 이름과 일치하는 그룹을 `organization:team` 형식으로 추가합니다.
    1. 그룹에 사용자를 할당합니다.

    다음에 사용자가 로그인하면 그룹 매핑이 정의한 팀에 사용자를 할당합니다.

=== "Entra ID"

    IdP 인터페이스는 이 단계와 다를 수 있습니다. 자세한 내용은 [Microsoft Entra ID 문서](https://learn.microsoft.com/en-us/entra/identity/hybrid/connect/how-to-connect-fed-group-claims)를 참고하세요.

    그룹 매핑을 설정하는 방법은 다음과 같습니다.

    1. Entra ID에 로그인하고 애플리케이션을 엽니다.
    1. **Manage**를 선택한 다음 **Single sign-on**을 선택합니다.
    1. **Add a group claim**을 선택합니다.
    1. **Group Claims**에서 **Groups assigned to the application**을 선택하고 소스 속성을 **Cloud-only group display names**로 지정합니다.
    1. **Advanced options**를 선택한 다음 **Filter groups** 옵션을 선택합니다.
    1. 다음과 같이 속성을 구성합니다.

        - **Attribute to match**: `Display name`
        - **Match with**: `Contains`
        - **String**: `:`

    1. **Save**를 선택합니다.
    1. **Groups** > **All groups** > **New group**을 선택해 그룹을 만듭니다.
    1. 그룹에 사용자를 할당합니다.

    다음에 사용자가 로그인하면 그룹 매핑이 정의한 팀에 사용자를 할당합니다.

## SCIM으로 그룹 매핑 구성하기

IdP의 프로비저닝 일정에 따라 멤버십을 동기화하려면 SCIM과 함께 그룹 매핑을 사용하세요. 시작하기 전에 [SCIM을 설정](provision-scim.md#enable-scim-in-docker)하세요.

=== "Okta"

    IdP 인터페이스는 이 단계와 다를 수 있습니다. 자세한 내용은 [Okta 문서](https://help.okta.com/en-us/Content/Topics/users-groups-profiles/usgp-enable-group-push.htm)를 참고하세요.

    그룹을 설정하는 방법은 다음과 같습니다.

    1. Okta에 로그인하고 애플리케이션을 엽니다.
    1. **Applications**, **Provisioning**, **Integration**을 차례로 선택합니다.
    1. **Edit**를 선택하고 **Push Groups**를 활성화한 다음 **Save**를 선택합니다. 애플리케이션에 **Push Groups** 탭이 나타납니다.
    1. **Directory**로 이동해 **Groups**를 선택하고 그룹을 만듭니다.
    1. Docker 조직 및 팀 이름과 일치하는 그룹을 `organization:team` 형식으로 추가합니다.
    1. 그룹에 사용자를 할당합니다.
    1. **Integration**으로 돌아간 다음 **Push Groups**를 선택합니다.
    1. **Push Groups**를 선택한 다음 **Find groups by rule**을 선택합니다.
    1. 다음과 같이 규칙별로 그룹을 구성합니다.

        - `Sync groups with Docker` 같은 규칙 이름을 입력합니다.
        - 이름으로 그룹을 일치시킵니다. 예를 들어 **Starts with**와 `moby:`를 사용하거나, 여러 조직의 경우 **Contains**와 `:`를 사용합니다.
        - 그룹이나 할당이 변경된 뒤 동기화하려면 **Immediately push groups by rule**을 활성화합니다.

    **Pushed Groups** 열의 **By rule**에서 규칙을 찾으세요. 일치하는 그룹이 그룹 표에 나타납니다.

    이 표에서 그룹을 푸시하는 방법은 다음과 같습니다.

    1. **Group in Okta**를 선택합니다.
    1. **Push Status** 드롭다운을 선택합니다.
    1. **Push Now**를 선택합니다.

=== "Entra ID"

    IdP 인터페이스는 이 단계와 다를 수 있습니다. 자세한 내용은 [Microsoft Entra ID 문서](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups)를 참고하세요.

    1. Entra ID에 로그인하고 애플리케이션으로 이동합니다.
    1. 애플리케이션에서 **Provisioning**을 선택한 다음 **Mappings**를 선택합니다.
    1. **Provision Microsoft Entra ID Groups**를 선택합니다.
    1. **Enabled**를 **Yes**로 설정합니다.
    1. 다음 속성 매핑을 확인합니다.

        - `displayName`을 `displayName`으로
        - `objectId`를 `externalId`로
        - `members`를 `members`로

    1. **Save**를 선택합니다.

    다음으로 그룹 매핑을 설정합니다.

    1. **Users and groups**로 이동합니다.
    1. **Add user/group**을 선택합니다.
    1. `organization:team` 형식을 사용하는 그룹을 선택합니다.
    1. **Assign**을 선택합니다.
    1. **Provisioning**으로 이동해 **Start provisioning**을 선택합니다.

    동기화를 확인하려면 **Monitor**를 선택한 다음 **Provisioning logs**를 선택하세요. Docker Home에서 매핑된 팀에 구성원이 나타나는지 확인하세요.

동기화가 끝나면 그룹 매핑이 IdP에서 매핑된 조직과 팀에 사용자를 추가합니다.

!!! tip "Tip"

    사용자를 자동으로 프로비저닝하고 프로비저닝 해제하려면 [SCIM을 활성화](provision-scim.md)하세요. SSO를 통한 그룹 매핑은 팀 멤버십을 관리하지만 사용자를 프로비저닝 해제하지는 않습니다.

## 다음 단계

- 조직 구성원에게 [역할을 할당](../../roles-and-permissions/core-roles.md)하세요.
- 조직에 [로그인을 강제](../../../desktop/enterprise/enforce-sign-in/index.md)하세요.
