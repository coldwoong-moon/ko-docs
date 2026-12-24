<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/okta/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Okta OIDC 인증 설정하기

Grafana에는 사용자의 신원을 확인하는 다양한 인증 방법이 있습니다. 인증 설정은 어떤 사용자가 Grafana에 접근할 수 있고 어떤 방법으로 로그인할 수 있는지를 결정합니다.
인증 공급자 통합이 반환하는 정보에 따라 Grafana에서 사용자의 역할과 팀 멤버십을 자동으로 업데이트하도록 설정할 수도 있습니다.

인증 방법을 결정할 때는 현재의 ID 및 접근 관리 시스템과 필요한 구체적인 인증 및 권한 부여 기능을 고려하는 것이 중요합니다.
사용 가능한 인증 옵션과 각 옵션이 지원하는 기능의 전체 목록은 [인증 설정하기](../index.md)를 참고하세요.

!!! note

    사용자가 Okta에서 다른 인증 공급자(Grafana.com 등)와 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다. 자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers) 문서를 참고하세요.

## 시작하기 전에

이 가이드를 따라 하려면 Okta 워크스페이스에 OIDC 앱을 만들 권한이 있는지 확인하세요.

## Okta 앱 만들기

1. Okta Admin Console의 **Applications** 메뉴에서 **Create App Integration**을 선택합니다.
1. **Sign-in method**로 **OIDC - OpenID Connect**를 선택합니다.
1. **Application type**으로 **Web Application**을 선택하고 **Next**를 클릭합니다.
1. **New Web App Integration Operations**를 설정합니다.
    - **App integration name**: 앱의 이름을 선택합니다.
    - **Logo (optional)**: 로고를 추가합니다.
    - **Grant type**: **Authorization Code**와 **Refresh Token**을 선택합니다.
    - **Sign-in redirect URIs**: 기본 설정을 Grafana Cloud Okta 경로로 바꾸고 &lt;YOUR_ORG&gt;를 Grafana 조직의 이름으로 바꿉니다: https://&lt;YOUR_ORG&gt;.grafana.net/login/okta. 온프레미스 설치의 경우 Grafana 서버 URL을 사용합니다: http://<my_grafana_server_name_or_ip>:<grafana_server_port>/login/okta.
    - **Sign-out redirect URIs (optional)**: 기본 설정을 Grafana Cloud Okta 경로로 바꾸고 &lt;YOUR_ORG&gt;를 Grafana 조직의 이름으로 바꿉니다: https://&lt;YOUR_ORG&gt;.grafana.net/logout. 온프레미스 설치의 경우 Grafana 서버 URL을 사용합니다: http://<my_grafana_server_name_or_ip>:<grafana_server_port>/logout.
    - **Base URIs (optional)**: 기본 URI를 추가합니다.
    - **Controlled access**: 앱 통합을 조직의 모든 사람에게 할당할지, 선택한 그룹에만 할당할지 선택합니다. 이 옵션은 앱을 만든 후에 할당할 수 있습니다.

1. 다음을 기록해 둡니다.
    - **ClientID**
    - **Client Secret**
    - **Auth URL**
        예: https://&lt;TENANT_ID&gt;.okta.com/oauth2/v1/authorize
    - **Token URL**
        예: https://&lt;TENANT_ID&gt;.okta.com/oauth2/v1/token
    - **API URL**
        예: https://&lt;TENANT_ID&gt;.okta.com/oauth2/v1/userinfo

### Okta와 Grafana의 역할 매핑 설정하기

1. **Okta Admin Console**에서 **Directory > Profile Editor**를 선택합니다.
1. 이전에 만든 Okta 애플리케이션 프로필을 선택합니다(기본 이름은 `<App name> User`입니다).
1. **Add Attribute**를 선택하고 다음 필드를 작성합니다.
    - **Data Type**: string
    - **Display Name**: 의미 있는 이름. 예를 들어 `Grafana Role`입니다.
    - **Variable Name**: 의미 있는 이름. 예를 들어 `grafana_role`입니다.
    - **Description (optional)**: 역할에 대한 설명.
    - **Enum**: **Define enumerated list of values**를 선택하고 다음을 추가합니다.
        - 표시 이름: Admin 값: Admin
        - 표시 이름: Editor 값: Editor
        - 표시 이름: Viewer 값: Viewer

    나머지 어트리뷰트는 선택 사항이며 필요에 따라 설정할 수 있습니다.

1. **Save**를 클릭합니다.
1. (선택 사항) 기본 User 프로필에 역할 어트리뷰트를 추가할 수 있습니다. 이렇게 하려면 [선택 사항: User(기본) Okta 프로필에 역할 어트리뷰트 추가하기](#optional-add-the-role-attribute-to-the-user-default-okta-profile) 섹션의 단계를 따르세요.

### Groups 클레임 설정하기

1. **Okta Admin Console**에서 **Application > Applications**를 선택합니다.
1. 만든 OpenID Connect 애플리케이션을 선택합니다.
1. **Sign On** 탭으로 이동하여 **OpenID Connect ID Token** 섹션에서 **Edit**를 클릭합니다.
1. **Group claim type** 섹션에서 **Filter**를 선택합니다.
1. **Group claim filter** 섹션에서 기본 이름 `groups`를 그대로 두고(상자가 비어 있으면 추가하고) **Matches regex**를 선택한 다음 정규 표현식 `.*`를 추가합니다.
1. **Save**를 클릭합니다.
1. 페이지 위쪽의 **Back to applications** 링크를 클릭합니다.
1. **More** 버튼 드롭다운 메뉴에서 **Refresh Application Data**를 클릭합니다.
1. Grafana의 Okta 통합에서 **Scopes** 필드에 `groups` 스코프를 포함합니다.
    Terraform이나 Grafana 설정 파일에서는 `scopes` 필드에 `groups` 스코프를 포함합니다.

!!! note

    `groups` 클레임을 다르게 설정하는 경우 `groups` 클레임이 문자열 배열인지 확인하세요.

#### 선택 사항: User(기본) Okta 프로필에 역할 어트리뷰트 추가하기

Okta 디렉터리의 모든 사용자에 대해 역할을 설정하려면 User(기본) Okta 프로필에 역할 어트리뷰트를 추가할 수 있습니다.

1. **Directory** 섹션으로 돌아가 **Profile Editor**를 선택합니다.
1. User(기본) Okta 프로필을 선택하고 **Add Attribute**를 클릭합니다.
1. **3단계**에서 한 것과 같은 방법으로 모든 어트리뷰트를 설정합니다.
1. **Add Mapping**을 선택하여 새 어트리뷰트를 추가합니다.
    예: **user.grafana_role -> grafana_role**.
1. 사용자에게 역할을 추가하려면 **Directory**에서 사용자를 선택하고 **Profile -> Edit**를 클릭합니다.
1. 새 어트리뷰트에서 옵션을 선택하고 **Save**를 클릭합니다.
1. `Role attribute path`(Terraform과 설정 파일에서는 `role_attribute_path`)를 `<YOUR_ROLE_VARIABLE>`로 설정하여 Okta 통합을 업데이트합니다. 예를 들어 설정을 사용하는 경우 `role_attribute_path = grafana_role`입니다.

## Grafana UI로 Okta 인증 클라이언트 설정하기

Grafana 관리자는 Grafana 안에서 Okta UI를 사용하여 Okta OAuth2 클라이언트를 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > Okta** 페이지로 이동하여 양식을 작성합니다. Grafana 설정 파일에 현재 설정이 있으면 양식이 해당 값으로 미리 채워지고, 그렇지 않으면 기본값이 표시됩니다.

양식을 작성한 후 **Save**를 클릭합니다. 저장에 성공하면 Grafana가 새 설정을 적용합니다.

UI에서 변경한 내용을 기본값으로 재설정해야 하는 경우 **Reset**을 클릭합니다. 변경 내용을 재설정하면 Grafana는 Grafana 설정 파일의 설정(설정이 있는 경우) 또는 기본값을 적용합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 설정 변경이 모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 설정이 모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

자세한 내용은 [설정 옵션](#configuration-options)을 참고하세요.

## Terraform 공급자로 Okta 인증 클라이언트 설정하기

```terraform
resource "grafana_sso_settings" "okta_sso_settings" {
  provider_name = "okta"
  oauth2_settings {
    name                  = "Okta"
    auth_url              = "https://<okta tenant id>.okta.com/oauth2/v1/authorize"
    token_url             = "https://<okta tenant id>.okta.com/oauth2/v1/token"
    api_url               = "https://<okta tenant id>.okta.com/oauth2/v1/userinfo"
    client_id             = "CLIENT_ID"
    client_secret         = "CLIENT_SECRET"
    allow_sign_up         = true
    auto_login            = false
    scopes                = "openid profile email offline_access"
    role_attribute_path   = "contains(groups[*], 'Example::DevOps') && 'Admin' || 'None'"
    role_attribute_strict = true
    allowed_groups        = "Example::DevOps,Example::Dev,Example::QA"
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)에서 확인하세요.

## Grafana 설정 파일로 Okta 인증 클라이언트 설정하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 접근할 수 있는지 확인합니다.

### 단계

Okta OIDC 통합을 사용하여 Okta OIDC 공급자를 Grafana와 통합하려면 다음 단계를 따릅니다.

1. [Okta 앱 만들기](#create-an-okta-app) 단계를 따라 Okta에 OIDC 앱을 만듭니다.

1. 다음 표를 참고하여 Grafana 설정 파일의 `[auth.okta]` 섹션에 있는 필드 값을 업데이트합니다.

    | 필드 | 설명 |
    | ----------- | ----------------------------------------------------------------------------------------------------------- |
    | `client_id` | 이 값은 Okta OIDC 앱의 클라이언트 ID와 일치해야 합니다. |
    | `auth_url` | OIDC 공급자의 권한 부여 엔드포인트입니다. `https://<okta-tenant-id>.okta.com/oauth2/v1/authorize` |
    | `token_url` | Okta OIDC 공급자의 토큰 엔드포인트입니다. `https://<okta-tenant-id>.okta.com/oauth2/v1/token` |
    | `api_url` | Okta OIDC 공급자의 사용자 정보 엔드포인트입니다. `https://<tenant-id>.okta.com/oauth2/v1/userinfo` |
    | `enabled` | Okta OIDC 인증을 활성화합니다. 이 값을 `true`로 설정합니다. |

1. 기타 Okta OIDC [설정 옵션](#configuration-options) 목록을 검토하고 필요에 따라 작성합니다.

1. 선택 사항: [새로 고침 토큰 설정하기](#configure-a-refresh-token).
1. [역할 매핑 설정하기](#configure-role-mapping).
1. 선택 사항: [팀 동기화 설정하기](#configure-team-synchronization-enterprise-only).
1. Grafana를 재시작합니다.

    이제 로그인 페이지에 Okta OIDC 로그인 버튼이 표시되고 OIDC 공급자로 로그인하거나 등록할 수 있습니다.

다음은 위의 안내에 따라 설정했을 때 최소한으로 작동하는 통합의 예입니다.

```ini
[auth.okta]
name = Okta
icon = okta
enabled = true
allow_sign_up = true
client_id = <client id>
scopes = openid profile email offline_access
auth_url = https://<okta tenant id>.okta.com/oauth2/v1/authorize
token_url = https://<okta tenant id>.okta.com/oauth2/v1/token
api_url = https://<okta tenant id>.okta.com/oauth2/v1/userinfo
role_attribute_path = grafana_role
role_attribute_strict = true
allowed_groups = "Example::DevOps" "Example::Dev" "Example::QA"
```

### 새로 고침 토큰 설정하기

사용자가 OAuth 공급자를 사용하여 로그인하면 Grafana는 접근 토큰이 만료되지 않았는지 확인합니다. 접근 토큰이 만료되면 Grafana는 제공된 새로 고침 토큰(있는 경우)을 사용하여 사용자가 다시 로그인하지 않아도 새 접근 토큰을 얻습니다.

새로 고침 토큰이 없으면 Grafana는 접근 토큰이 만료된 후 사용자를 시스템에서 로그아웃시킵니다.

`Refresh Token`을 활성화하려면 Okta 애플리케이션 설정으로 이동하여 다음을 수행합니다.

1. `General` 탭에서 `General Settings` 섹션을 찾습니다.
1. `Grant Type` 옵션에서 `Refresh Token` 체크박스를 활성화합니다.

설정 파일에서 `[auth.okta]` 섹션의 `scopes`에 `offline_access`를 추가하고 `use_refresh_token`을 `true`로 설정합니다.

### JWT ID 토큰 유효성 검사 설정하기

기본적으로 Grafana는 암호화 서명을 검증하지 않고 ID 토큰에서 사용자 정보를 추출합니다. 보안을 강화하려면 JWT 서명 유효성 검사를 활성화하여 ID 토큰이 진짜이고 변조되지 않았는지 확인할 수 있습니다.

JWT ID 토큰 유효성 검사를 활성화하려면 다음을 수행합니다.

1. Grafana 설정 파일의 `[auth.okta]` 섹션에서 `validate_id_token`을 `true`로 설정합니다.
2. `jwk_set_url`을 Okta 테넌트의 JSON 웹 키 집합(JWKS) 엔드포인트 URL로 설정합니다. 이 엔드포인트는 JWT 서명을 검증하는 데 사용되는 공개 키를 제공합니다.

    Okta의 JWKS 엔드포인트는 다음과 같습니다: `https://<tenant-id>.okta.com/oauth2/v1/keys`

예제 설정:

```ini
[auth.okta]
enabled = true
validate_id_token = true
jwk_set_url = https://<tenant-id>.okta.com/oauth2/v1/keys
client_id = <client id>
client_secret = <client secret>
scopes = openid profile email groups
```

!!! note

    JWT 유효성 검사가 활성화되면 Grafana는 성능을 개선하기 위해 JWKS 키를 캐시합니다. 캐시는 JWKS 엔드포인트 응답의 `Cache-Control` 헤더를 따릅니다. 캐시 만료가 지정되지 않으면 키는 기본적으로 5분 동안 캐시됩니다.

!!! caution

    `validate_id_token`을 `true`로 설정하면 `jwk_set_url`을 설정해야 합니다. JWK Set URL이 제공되지 않거나 ID 토큰 서명을 검증할 수 없으면 인증이 실패합니다.

### 역할 매핑 설정하기

!!! note

    `skip_org_role_sync` 옵션이 활성화되어 있지 않으면 사용자의 역할은 사용자가 로그인할 때 인증 공급자에서 가져온 역할로 설정됩니다.

사용자의 역할은 `api_url`(`/userinfo` OIDC 엔드포인트) 엔드포인트 페이로드에 대해 `role_attribute_path` 설정 옵션의 [JMESPath](http://jmespath.org/examples.html) 표현식을 사용하여 가져옵니다.

유효한 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로 지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 `role_attribute_path` 및 `org_mapping` 표현식을 평가한 후 역할이 반환되지 않거나 유효하지 않은 역할이 반환되면 사용자의 접근을 거부합니다.

`org_attribute_path` 및 `org_mapping` 설정 옵션을 사용하여 사용자를 조직에 할당하고 역할을 지정할 수 있습니다. 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. 조직 역할 매핑(`org_mapping`)과 일반 역할 매핑(`role_attribute_path`)이 모두 지정되면 사용자는 매핑된 두 역할 중 더 높은 역할을 받습니다.

Grafana 서버 관리자 역할을 매핑할 수 있게 하려면 `allow_assign_grafana_admin` 설정 옵션을 사용합니다.
자세한 내용은 [설정 옵션](../generic-oauth/index.md#configuration-options)을 참고하세요.

[Okta 앱 만들기](#create-an-okta-app)에서 역할을 저장하는 사용자 정의 어트리뷰트를 Okta에 만들었습니다. `role_attribute_path` 설정 옵션을 사용자 정의 어트리뷰트 이름으로 설정하면(`role_attribute_path = grafana_role`) 이 어트리뷰트를 사용하여 역할을 Grafana 역할에 매핑할 수 있습니다.

사용자의 그룹에 따라 역할을 매핑하려면 사용자 정보 엔드포인트의 `groups` 어트리뷰트를 사용할 수 있습니다. 예를 들면 `role_attribute_path = contains(groups[*], 'Example::DevOps') && 'Admin' || 'None'`입니다. JMESPath 표현식의 더 많은 예는 일반 OAuth 페이지의 [JMESPath 예제](../generic-oauth/index.md#role-mapping-examples)에서 확인할 수 있습니다.

Okta에서 사용자 정보에 사용자 정의 클레임을 추가하는 방법을 알아보려면 [사용자 정의 클레임 추가하기](https://developer.okta.com/docs/guides/customize-tokens-returned-from-okta/main/#add-a-custom-claim-to-a-token)를 참고하세요.

#### 조직 역할 매핑 예제

!!! note

    자체 관리형 Grafana 설치에서 사용할 수 있습니다.

이 예제에서 `org_mapping`은 `groups` 어트리뷰트를 소스(`org_attribute_path`)로 사용하여 현재 사용자를 여러 조직과 역할에 매핑합니다. 사용자는 `Group 1` 그룹의 구성원이면 `org_foo` 조직에서 `Viewer` 역할을, `Group 2` 그룹의 구성원이면 `org_bar` 조직에서 `Editor` 역할을, 그리고 `org_baz`(OrgID=3) 조직에서 `Editor` 역할을 부여받습니다.

설정:

```ini
org_attribute_path = groups
org_mapping = ["Group 1:org_foo:Viewer", "Group 2:org_bar:Editor", "*:3:Editor"]
```

### 팀 동기화 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/products/cloud/)에서 사용할 수 있습니다.

팀 동기화를 사용하면 Okta 그룹을 Grafana 안의 팀에 연결할 수 있습니다. 그러면 사용자가 적절한 팀에 자동으로 할당됩니다.

사용자가 올바른 팀에 자동으로 추가되도록 Okta 그룹을 Grafana의 팀에
매핑하세요.

Okta 그룹은 `Admins`나 `Editors` 같은 그룹 이름으로 참조할 수 있습니다.

팀 동기화에 대해 더 알아보려면 [팀 동기화 설정하기](../../configure-team-sync.md)를 참고하세요.

## 설정 옵션

다음 표는 다양한 Okta OIDC 설정 옵션을 간략히 설명합니다. Grafana의 다른 설정과 마찬가지로 이러한 옵션을 환경 변수로 적용할 수 있습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](../../../configure-grafana/index.md#override-configuration-with-environment-variables)를 참고하세요.

!!! note

    설정 옵션에 콜론이 포함된 JMESPath 표현식이 필요하면 파싱 오류를 방지하기 위해 전체 표현식을 따옴표로 묶습니다. 예: `role_attribute_path: "role:view"`

| 설정 | 필수 | Cloud에서 지원 | 설명 | 기본값 |
| ------------------------ | -------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `enabled` | 아니요 | 예 | Okta OIDC 인증을 활성화합니다. | `false` |
| `name` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Okta OIDC 인증을 가리키는 이름입니다. | `Okta` |
| `icon` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Okta OIDC 인증에 사용되는 아이콘입니다. | `okta` |
| `client_id` | 예 | 예 | Okta OIDC 앱이 제공하는 클라이언트 ID입니다. | |
| `client_secret` | 예 | 예 | Okta OIDC 앱이 제공하는 클라이언트 시크릿입니다. | |
| `auth_url` | 예 | 예 | Okta OIDC 공급자의 권한 부여 엔드포인트입니다. | |
| `token_url` | 예 | 예 | Okta OIDC 접근 토큰을 얻는 데 사용되는 엔드포인트입니다. | |
| `token_exchange_timeout` | 아니요 | 예 | OAuth 토큰 교환 요청의 타임아웃(초)입니다. `0`으로 설정하거나 설정하지 않으면 기본값은 `15`초입니다. | `15` |
| `api_url` | 예 | 예 | 사용자 정보를 얻는 데 사용되는 엔드포인트입니다. | |
| `scopes` | 아니요 | 예 | 쉼표나 공백으로 구분된 Okta OIDC 스코프의 목록입니다. | `openid profile email groups` |
| `allow_sign_up` | 아니요 | 예 | Okta OIDC 로그인을 통한 Grafana 사용자 생성을 제어합니다. `false`로 설정하면 기존 Grafana 사용자만 Okta OIDC로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | 예 | `true`로 설정하면 사용자가 로그인 화면을 건너뛰고 자동으로 로그인할 수 있습니다. 여러 인증 공급자가 자동 로그인을 사용하도록 설정하면 이 설정은 무시됩니다. | `false` |
| `role_attribute_path` | 아니요 | 예 | Grafana 역할 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 Okta OIDC ID 토큰을 사용하여 표현식을 평가합니다. 역할을 찾을 수 없으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 평가 결과는 유효한 Grafana 역할(`None`, `Viewer`, `Editor`, `Admin` 또는 `GrafanaAdmin`)이어야 합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | |
| `role_attribute_strict` | 아니요 | 예 | `role_attribute_path` 또는 `org_mapping`을 사용하여 Grafana 조직 역할을 추출할 수 없는 경우 사용자 로그인을 거부하려면 `true`로 설정합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | `false` |
| `org_attribute_path` | 아니요 | 아니요 | Grafana 조직에서 역할로의 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. 평가 결과는 `org_mapping`에 따라 조직 역할에 매핑됩니다. 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `org_mapping` | 아니요 | 아니요 | 쉼표나 공백으로 구분된 `<ExternalOrgName>:<OrgIdOrName>:<Role>` 매핑의 목록입니다. 값은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. 외부 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `skip_org_role_sync` | 아니요 | 예 | 사용자 역할의 자동 동기화를 중지하려면 `true`로 설정합니다. 이렇게 하면 Grafana 안에서 사용자의 조직 역할을 직접 설정할 수 있습니다. | `false` |
| `allowed_groups` | 아니요 | 예 | 쉼표나 공백으로 구분된 그룹의 목록입니다. 로그인하려면 사용자가 하나 이상의 그룹의 구성원이어야 합니다. | |
| `allowed_domains` | 아니요 | 예 | 쉼표나 공백으로 구분된 도메인의 목록입니다. 로그인하려면 사용자가 하나 이상의 도메인에 속해야 합니다. | |
| `use_pkce` | 아니요 | 예 | [PKCE(Proof Key for Code Exchange)](https://datatracker.ietf.org/doc/html/rfc7636)를 사용하려면 `true`로 설정합니다. Grafana는 SHA256 기반 `S256` 챌린지 방법과 128바이트(base64url 인코딩) 코드 검증자를 사용합니다. | `true` |
| `use_refresh_token` | 아니요 | 예 | 새로 고침 토큰을 사용하고 접근 토큰 만료를 확인하려면 `true`로 설정합니다. | `false` |
| `validate_id_token` | 아니요 | 예 | 활성화하면 Grafana는 JWKS 엔드포인트를 사용하여 ID 토큰의 JWT 서명을 검증합니다. 이는 토큰이 진짜이고 변조되지 않았는지 확인하여 보안을 강화합니다. | `false` |
| `jwk_set_url` | 아니요 | 예 | JWT ID 토큰 서명을 검증하는 데 사용되는 JSON 웹 키 집합(JWKS) 엔드포인트의 URL입니다. ID 토큰 유효성 검사가 활성화된 경우 필수입니다. Okta의 경우 `https://<tenant-id>.okta.com/oauth2/v1/keys`를 사용합니다. | |
| `signout_redirect_url` | 아니요 | 예 | 사용자가 로그아웃한 후 리디렉션할 URL입니다. | |
