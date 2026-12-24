<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-team-role-mapping/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML의 팀 동기화 설정하기

!!! note

    [Grafana Enterprise](../../../../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

SAML 팀 동기화를 사용하려면 [`assertion_attribute_groups`](../../../../configure-grafana/enterprise-configuration/index.md#assertion_attribute_groups)를 사용자 그룹을 저장하는 어트리뷰트 이름으로 설정합니다. 그러면 Grafana는 SAML 어설션에서 추출한 어트리뷰트 값을 사용하여 External group sync 탭에 설정된 같은 이름의 그룹에 사용자를 추가합니다.

!!! warning

    Grafana에서는 SAML 그룹 어트리뷰트가 그룹마다 별도의 `AttributeValue` 요소로 설정되어 있어야 합니다. 하나의 `AttributeValue` 안에 쉼표나 다른 문자로 구분하여 여러 그룹을 포함하지 마세요. 그렇게 하면 그룹이 올바르게 파싱되지 않습니다. 예:

    ```xml
    <saml2:Attribute ...>
        <saml2:AttributeValue ...>admins_group</saml2:AttributeValue>
        <saml2:AttributeValue ...>division_1</saml2:AttributeValue>
    </saml2:Attribute>
    ```

!!! note

    팀 동기화를 사용하면 SAML의 사용자를 Grafana 팀에 동기화할 수 있습니다. Grafana에 팀을 자동으로 만들지는 않습니다. 이 기능을 사용하려면 먼저 Grafana에서 팀을 만들어야 합니다.

다음과 같은 부분 SAML 어설션이 있다고 가정합니다.

```xml
<saml2:Attribute
    Name="groups"
    NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:unspecified">
    <saml2:AttributeValue
        xmlns:xs="http://www.w3.org/2001/XMLSchema"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:type="xs:string">admins_group
    </saml2:AttributeValue>
    <saml2:AttributeValue
        xmlns:xs="http://www.w3.org/2001/XMLSchema"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:type="xs:string">division_1
    </saml2:AttributeValue>
</saml2:Attribute>
```

설정은 다음과 같습니다.

```ini
[auth.saml]
# ...
assertion_attribute_groups = groups
```

원하는 팀의 *External group sync* 탭에 입력할 수 있는 유효한 `External Group ID`는 다음과 같습니다.

- `admins_group`
- `division_1`

[팀 동기화에 대해 더 알아보기](../../../configure-team-sync.md)

# SAML의 역할 동기화 설정하기

역할 동기화를 사용하면 ID 공급자의 사용자 역할을 Grafana에 매핑할 수 있습니다. 역할 동기화를 활성화하려면 역할 어트리뷰트와 Editor, Admin, Grafana Admin 역할에 사용할 수 있는 값을 설정합니다. 사용자 역할에 대한 자세한 내용은 [역할 및 권한](../../../../../administration/roles-and-permissions/index.md)을 참고하세요.

1. 설정 파일에서 [`assertion_attribute_role`](../../../../configure-grafana/enterprise-configuration/index.md#assertion_attribute_role) 옵션을 역할 정보를 추출할 어트리뷰트 이름으로 설정합니다.
1. [`role_values_none`](../../../../configure-grafana/enterprise-configuration/index.md#role_values_none) 옵션을 `None` 역할에 매핑되는 값으로 설정합니다.
1. [`role_values_viewer`](../../../../configure-grafana/enterprise-configuration/index.md#role_values_viewer) 옵션을 `Viewer` 역할에 매핑되는 값으로 설정합니다.
1. [`role_values_editor`](../../../../configure-grafana/enterprise-configuration/index.md#role_values_editor) 옵션을 `Editor` 역할에 매핑되는 값으로 설정합니다.
1. [`role_values_admin`](../../../../configure-grafana/enterprise-configuration/index.md#role_values_admin) 옵션을 조직 `Admin` 역할에 매핑되는 값으로 설정합니다.
1. [`role_values_grafana_admin`](../../../../configure-grafana/enterprise-configuration/index.md#role_values_grafana_admin) 옵션을 `Grafana Admin` 역할에 매핑되는 값으로 설정합니다.

사용자 역할이 설정된 값 중 어느 것과도 일치하지 않으면 `auto_assign_org_role` 설정 옵션으로 지정된 역할이 할당됩니다. `auto_assign_org_role` 필드가 설정되어 있지 않으면 사용자 역할은 기본적으로 `Viewer`가 됩니다.

Grafana의 역할과 권한에 대한 자세한 내용은 [역할 및 권한](../../../../../administration/roles-and-permissions/index.md)을 참고하세요.

예제 설정:

```ini
[auth.saml]
assertion_attribute_role = role
role_values_none = none
role_values_viewer = external
role_values_editor = editor, developer
role_values_admin = admin, operator
role_values_grafana_admin = superadmin
```

**중요**: 역할 동기화가 설정되어 있으면 Grafana에서 직접 변경한 사용자 역할과 조직 멤버십은 다음 사용자 로그인 시 덮어써집니다. 대신 IdP에서 사용자 조직과 역할을 할당하세요.

사용자 조직과 역할을 IdP와 동기화하지 않으려면 `skip_org_role_sync` 설정 옵션을 사용할 수 있습니다.

예제 설정:

```ini
[auth.saml]
skip_org_role_sync = true
```

## Okta로 역할 동기화 설정하기

이 섹션에서는 SAML 어설션에 그룹 멤버십을 보내도록 Okta를 설정한 다음 그 그룹을 사용하여 Grafana에서 역할을 할당하는 방법을 보여 줍니다.

### 1단계: 그룹을 보내도록 Okta 설정하기

1. Okta Admin에서 **Applications** > **Applications**로 이동하여 Grafana SAML 앱을 엽니다.
1. **Sign On** 탭을 연 다음 SAML 2.0 섹션에서 **Edit**를 클릭합니다.
1. **GROUP ATTRIBUTE STATEMENTS**로 스크롤합니다.
1. 다음 설정으로 그룹 어트리뷰트를 추가합니다.

    | 필드 | 값 |
    | ---------- | -------------------------- |
    | **Name** | `Group` |
    | **Filter** | Matches regular expression |
    | **Value** | `.*` |

1. **Save**를 클릭합니다.

이 설정은 사용자가 속한 모든 Okta 그룹을 SAML 어설션의 `Group` 어트리뷰트로 보냅니다.

!!! note

    특정 그룹만 보내려면 정규 표현식 필터를 변경합니다. 예를 들어 `grafana-.*`는 `grafana-`로 시작하는 그룹만 보냅니다.

### 2단계: 그룹을 역할에 매핑하도록 Grafana 설정하기

`assertion_attribute_role`을 그룹 어트리뷰트의 이름으로 설정하여 그룹 어트리뷰트를 역할 할당에 사용합니다.

```ini
[auth.saml]
# Use the Group attribute (sent from Okta) for role assignment
assertion_attribute_groups = Group
assertion_attribute_role = Group

# Map Okta group names to Grafana roles
role_values_admin = grafana-admins
role_values_editor = grafana-editors
role_values_viewer = grafana-viewers
```

다음과 같이 설정합니다.

- `grafana-admins` Okta 그룹의 사용자는 Admin 역할을 받습니다.
- `grafana-editors` Okta 그룹의 사용자는 Editor 역할을 받습니다.
- `grafana-viewers` Okta 그룹의 사용자는 Viewer 역할을 받습니다.
- 어떤 그룹과도 일치하지 않는 사용자는 `auto_assign_org_role`로 지정된 역할을 받습니다(기본값은 Viewer).

!!! note

    그룹 이름은 대소문자를 구분합니다. Grafana 설정의 그룹 이름이 Okta 그룹 이름과 정확히 일치하는지 확인하세요.

Grafana Cloud 사용자이고 UI를 통해 SAML을 설정하려면 다음을 수행합니다.

1. **Administration** > **Authentication** > **Configure SAML**로 이동합니다.
1. **User mapping** 섹션에서 다음을 설정합니다.
    - **Groups attribute**: `Group`
    - **Role attribute**: `Group`
1. **Role mapping** 섹션에서 각 역할에 해당하는 Okta 그룹 이름을 입력합니다.
1. **Save**를 클릭합니다.
