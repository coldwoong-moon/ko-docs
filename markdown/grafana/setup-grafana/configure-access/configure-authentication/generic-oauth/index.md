<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/generic-oauth/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 일반 OAuth 인증 설정하기

Grafana에는 사용자의 신원을 확인하는 다양한 인증 방법이 있습니다. 인증 설정은 어떤 사용자가 Grafana에 접근할 수 있고 어떤 방법으로 로그인할 수 있는지를 결정합니다.
인증 공급자 통합이 반환하는 정보에 따라 Grafana에서 사용자의 역할과 팀 멤버십을 자동으로 업데이트하도록 설정할 수도 있습니다.

인증 방법을 결정할 때는 현재의 ID 및 접근 관리 시스템과 필요한 구체적인 인증 및 권한 부여 기능을 고려하는 것이 중요합니다.
사용 가능한 인증 옵션과 각 옵션이 지원하는 기능의 전체 목록은 [인증 설정하기](../index.md)를 참고하세요.

Grafana는 다음 인증 공급자를 위한 OAuth2 통합을 제공합니다.

- [Entra ID OAuth](../entraid/index.md)
- [GitHub OAuth](../github/index.md)
- [GitLab OAuth](../gitlab/index.md)
- [Google OAuth](../google/index.md)
- [Grafana Com OAuth](../grafana-cloud/index.md)
- [Keycloak OAuth](../keycloak/index.md)
- [Okta OAuth](../okta/index.md)

OAuth2 공급자가 목록에 없으면 일반 OAuth 인증을 사용할 수 있습니다.

이 주제에서는 여러 가지 방법으로 일반 OAuth 인증을 설정하는 방법을 설명하고, 특정 OAuth2 공급자를 사용한 [일반 OAuth 설정 예제](#examples-of-setting-up-generic-oauth)를 제공합니다.

## 시작하기 전에

이 가이드를 따라 하려면 다음이 필요합니다.

- OAuth2 공급자에서 OAuth2 애플리케이션을 만드는 방법을 알고 있는지 확인하세요. 자세한 내용은 OAuth2 공급자의 문서를 참고하세요.
- ID 공급자가 `sub` 클레임 같은 OpenID UserInfo 호환 정보를 반환하는지 확인하세요.
- 새로 고침 토큰을 사용하는 경우 OAuth2 공급자에서 설정하는 방법을 알고 있는지 확인하세요. 자세한 내용은 OAuth2 공급자의 문서를 참고하세요.

!!! note

    사용자가 Entra ID에서 다른 인증 공급자(Grafana.com 등)와 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다. 자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers) 문서를 참고하세요.

## Grafana UI로 일반 OAuth 인증 클라이언트 설정하기

Grafana 관리자는 Grafana 안에서 Generic OAuth UI를 사용하여 일반 OAuth 클라이언트를 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > Generic OAuth** 페이지로 이동하여 양식을 작성합니다. Grafana 설정 파일에 현재 설정이 있으면 양식이 해당 값으로 미리 채워지고, 그렇지 않으면 기본값이 표시됩니다.

양식을 작성한 후 **Save**를 클릭하여 설정을 저장합니다. 저장에 성공하면 Grafana가 새 설정을 적용합니다.

UI에서 변경한 내용을 기본값으로 재설정해야 하는 경우 **Reset**을 클릭합니다. 변경 내용을 재설정하면 Grafana는 Grafana 설정 파일의 설정(설정이 있는 경우) 또는 기본값을 적용합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 설정 변경이 모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 설정이 모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

자세한 내용은 [설정 옵션](#configuration-options)을 참고하세요.

## Terraform 공급자로 일반 OAuth 인증 클라이언트 설정하기

```terraform
resource "grafana_sso_settings" "generic_sso_settings" {
  provider_name = "generic_oauth"
  oauth2_settings {
    name              = "Auth0"
    auth_url          = "https://<domain>/authorize"
    token_url         = "https://<domain>/oauth/token"
    api_url           = "https://<domain>/userinfo"
    client_id         = "<client id>"
    client_secret     = "<client secret>"
    allow_sign_up     = true
    auto_login        = false
    scopes            = "openid profile email offline_access"
    use_pkce          = true
    use_refresh_token = true
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)를 참고하세요.

## Grafana 설정 파일로 일반 OAuth 인증 클라이언트 설정하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 접근할 수 있는지 확인합니다.

### 단계

일반 OAuth 인증을 사용하여 OAuth2 공급자를 Grafana와 통합하려면 다음 단계를 따릅니다.

1. 선택한 OAuth2 공급자에 OAuth2 애플리케이션을 만듭니다.
1. OAuth2 앱의 콜백 URL을 `http://<my_grafana_server_name_or_ip>:<grafana_server_port>/login/generic_oauth`로 설정합니다.

    콜백 URL이 브라우저를 통해 Grafana에 접근할 때 사용하는 전체 HTTP 주소에 `/login/generic_oauth` 경로를 덧붙인 것인지 확인하세요.

    콜백 URL이 올바르게 되려면 Grafana 설정 파일의 `[server]` 섹션에서 `root_url` 옵션을 설정해야 할 수 있습니다. 예를 들어 프록시 뒤에서 Grafana를 제공하는 경우입니다.

1. 다음 표를 참고하여 Grafana 설정 파일의 `[auth.generic_oauth]` 섹션에 있는 필드 값을 업데이트합니다.

    | 필드 | 설명 |
    | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | `client_id`, `client_secret` | 이 값은 OAuth2 앱의 클라이언트 ID 및 클라이언트 시크릿과 일치해야 합니다. |
    | `auth_url` | OAuth2 공급자의 권한 부여 엔드포인트입니다. |
    | `api_url` | OAuth2 공급자의 사용자 정보 엔드포인트입니다. 이 엔드포인트가 반환하는 정보는 [OpenID UserInfo](https://connect2id.com/products/server/docs/api/userinfo)와 호환되어야 합니다. |
    | `enabled` | 일반 OAuth 인증을 활성화합니다. 이 값을 `true`로 설정합니다. |

    기타 일반 OAuth [설정 옵션](#configuration-options) 목록을 검토하고 필요에 따라 작성합니다.

1. 선택 사항: [새로 고침 토큰 설정하기](#configure-a-refresh-token):

    a. Grafana 설정 파일의 `[auth.generic_oauth]` 섹션에서 `scopes` 필드에 OAuth2 공급자가 사용하는 새로 고침 토큰 스코프를 추가합니다.

    b. Grafana 설정 파일의 `[auth.generic_oauth]` 섹션에서 `use_refresh_token`을 `true`로 설정합니다.

    c. 필요한 경우 공급자에서 새로 고침 토큰을 활성화합니다.

1. [역할 매핑 설정하기](#configure-role-mapping).
1. 선택 사항: [팀 동기화 설정하기](../../configure-team-sync.md).
1. Grafana를 재시작합니다.

    이제 로그인 페이지에 일반 OAuth 로그인 버튼이 표시되고 OAuth2 공급자로 로그인하거나 등록할 수 있습니다.

### 로그인 설정하기

Grafana는 OAuth2 ID 토큰, OAuth2 UserInfo 엔드포인트에서 가져온 사용자 정보 또는 OAuth2 접근 토큰에서 사용자의 로그인을 확인할 수 있습니다.
Grafana는 로그인을 찾을 때까지 나열된 순서대로 이러한 소스를 살펴봅니다.
로그인을 찾을 수 없으면 사용자의 로그인은 사용자의 이메일 주소로 설정됩니다.

!!! important

    일반 OAuth로 등록하고 로그인하려면 이메일이 필요합니다. 다른 클레임(예: `sub`)에서 `login`을 매핑하더라도 Grafana에서는 여전히 사용자에게 이메일이 있어야 합니다. 공급자가 이메일 클레임을 반환하는지 확인하거나 Grafana가 이메일을 확인할 수 있도록 `email_attribute_path`를 설정하세요. `email` 스코프를 포함할 것을 강력히 권장합니다(OIDC 공급자의 경우 `openid profile email`을 사용합니다).

Oauth2 공급자가 사용자의 로그인을 반환하는 방식에 따라 무엇을 설정해야 하는지는 다음 표를 참고하세요.

| 로그인의 소스 | 필요한 설정 |
| ------------------------------------------------------------------------------- | ------------------------------------------------ |
| OAuth2 ID 토큰의 `login` 또는 `username` 필드. | 해당 없음 |
| OAuth2 ID 토큰의 다른 필드. | `login_attribute_path` 설정 옵션을 설정합니다. |
| UserInfo 엔드포인트의 사용자 정보에 있는 `login` 또는 `username` 필드. | 해당 없음 |
| UserInfo 엔드포인트의 사용자 정보에 있는 다른 필드. | `login_attribute_path` 설정 옵션을 설정합니다. |
| OAuth2 접근 토큰의 `login` 또는 `username` 필드. | 해당 없음 |
| OAuth2 접근 토큰의 다른 필드. | `login_attribute_path` 설정 옵션을 설정합니다. |

#### 로그인에 `sub` 클레임 사용하기

대부분의 OAuth2 공급자는 `sub` 클레임으로 안정적인 주체 식별자를 노출합니다. `login_attribute_path`를 `sub`로 설정하면 이를 사용하여 Grafana 로그인을 채울 수 있습니다. 이메일은 여전히 필요하므로 Grafana가 사용자의 이메일을 확인할 수 있는지도 확인하세요(예: `email` 스코프를 포함하거나 `email_attribute_path`로 사용자 정의 필드를 매핑).

예제 설정:

```ini
[auth.generic_oauth]
enabled = true
scopes = openid profile email
login_attribute_path = sub
# If your provider does not return `email` at the top level, map it explicitly
# email_attribute_path = user.email
```

### 표시 이름 설정하기

Grafana는 OAuth2 ID 토큰, OAuth2 UserInfo 엔드포인트에서 가져온 사용자 정보 또는 OAuth2 접근 토큰에서 사용자의 표시 이름을 확인할 수 있습니다.
Grafana는 표시 이름을 찾을 때까지 나열된 순서대로 이러한 소스를 살펴봅니다.
표시 이름을 찾을 수 없으면 대신 사용자의 로그인이 표시됩니다.

Oauth2 공급자가 사용자의 이름을 반환하는 방식에 따라 무엇을 설정해야 하는지는 다음 표를 참고하세요.

| 표시 이름의 소스 | 필요한 설정 |
| ---------------------------------------------------------------------------------- | ----------------------------------------------- |
| OAuth2 ID 토큰의 `name` 또는 `display_name` 필드. | 해당 없음 |
| OAuth2 ID 토큰의 다른 필드. | `name_attribute_path` 설정 옵션을 설정합니다. |
| UserInfo 엔드포인트의 사용자 정보에 있는 `name` 또는 `display_name` 필드. | 해당 없음 |
| UserInfo 엔드포인트의 사용자 정보에 있는 다른 필드. | `name_attribute_path` 설정 옵션을 설정합니다. |
| OAuth2 접근 토큰의 `name` 또는 `display_name` 필드. | 해당 없음 |
| OAuth2 접근 토큰의 다른 필드. | `name_attribute_path` 설정 옵션을 설정합니다. |

### 이메일 주소 설정하기

Grafana는 OAuth2 ID 토큰, OAuth2 UserInfo 엔드포인트에서 가져온 사용자 정보, OAuth2 접근 토큰 또는 OAuth2 `/emails` 엔드포인트에서 사용자의 이메일 주소를 확인할 수 있습니다.
Grafana는 이메일 주소를 찾을 때까지 나열된 순서대로 이러한 소스를 살펴봅니다.
이메일을 찾을 수 없으면 사용자의 이메일 주소는 빈 문자열로 설정됩니다.

Oauth2 공급자가 사용자의 이메일 주소를 반환하는 방식에 따라 무엇을 설정해야 하는지는 다음 표를 참고하세요.

| 이메일 주소의 소스 | 필요한 설정 |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| OAuth2 ID 토큰의 `email` 필드. | 해당 없음 |
| OAuth2 ID 토큰의 `attributes` 맵. | `email_attribute_name` 설정 옵션을 설정합니다. 기본적으로 Grafana는 `email:primary` 키에서 이메일을 찾습니다. |
| OAuth2 ID 토큰의 `upn` 필드. | 해당 없음 |
| UserInfo 엔드포인트의 사용자 정보에 있는 `email` 필드. | 해당 없음 |
| UserInfo 엔드포인트의 사용자 정보에 있는 다른 필드. | `email_attribute_path` 설정 옵션을 설정합니다. |
| OAuth2 접근 토큰의 `email` 필드. | 해당 없음 |
| OAuth2 접근 토큰의 `attributes` 맵. | `email_attribute_name` 설정 옵션을 설정합니다. 기본적으로 Grafana는 `email:primary` 키에서 이메일을 찾습니다. |
| OAuth2 접근 토큰의 `upn` 필드. | 해당 없음 |
| OAuth2 접근 토큰의 다른 필드. | `email_attribute_path` 설정 옵션을 설정합니다. |
| OAuth2 공급자의 `/emails` 엔드포인트에서 <br /> 기본으로 표시된 이메일 주소(`api_url`로 설정한 URL에 <br /> `/emails`를 덧붙여 얻음) | 해당 없음 |

### 새로 고침 토큰 설정하기

사용자가 OAuth2 공급자를 사용하여 로그인하면 Grafana는 접근 토큰이 만료되지 않았는지 확인합니다. 접근 토큰이 만료되면 Grafana는 제공된 새로 고침 토큰(있는 경우)을 사용하여 새 접근 토큰을 얻습니다.

Grafana는 새로 고침 토큰을 사용하여 사용자가 다시 로그인하지 않아도 새 접근 토큰을 얻습니다. 새로 고침 토큰이 없으면 Grafana는 접근 토큰이 만료된 후 사용자를 시스템에서 로그아웃시킵니다.

새로 고침 토큰을 사용하도록 일반 OAuth를 설정하려면 `use_refresh_token` 설정 옵션을 `true`로 설정하고 필요한 경우 다음 단계 중 하나 또는 둘 다를 수행합니다.

1. Grafana 설정 파일의 `[auth.generic_oauth]` 섹션에서 `scopes` 필드에 추가 스코프를 넣습니다.
1. 공급자에서 새로 고침 토큰을 활성화합니다.

!!! note

    `accessTokenExpirationCheck` 기능 토글은 Grafana v10.3.0에서 제거되었으며, 새로 고침 토큰 가져오기와 접근 토큰 만료 확인을 설정하는 데 대신 `use_refresh_token` 설정 값이 사용됩니다.

### JWT ID 토큰 유효성 검사 설정하기

기본적으로 Grafana는 암호화 서명을 검증하지 않고 ID 토큰에서 사용자 정보를 추출합니다. 보안을 강화하려면 JWT 서명 유효성 검사를 활성화하여 ID 토큰이 진짜이고 변조되지 않았는지 확인할 수 있습니다.

JWT ID 토큰 유효성 검사를 활성화하려면 다음을 수행합니다.

1. Grafana 설정 파일의 `[auth.generic_oauth]` 섹션에서 `validate_id_token`을 `true`로 설정합니다.
2. `jwk_set_url`을 OAuth2 공급자의 JSON 웹 키 집합(JWKS) 엔드포인트 URL로 설정합니다. 이 엔드포인트는 JWT 서명을 검증하는 데 사용되는 공개 키를 제공합니다.

    일반적인 JWKS 엔드포인트 위치:

    - OIDC 공급자: `https://<provider-domain>/.well-known/jwks.json`
    - Auth0: `https://<tenant>.auth0.com/.well-known/jwks.json`
    - Keycloak: `https://<keycloak-domain>/realms/<realm>/.well-known/openid-configuration`(`jwks_uri`가 들어 있음)

예제 설정:

```ini
[auth.generic_oauth]
enabled = true
validate_id_token = true
jwk_set_url = https://your-provider.com/.well-known/jwks.json
client_id = <client id>
client_secret = <client secret>
auth_url = https://your-provider.com/authorize
token_url = https://your-provider.com/token
api_url = https://your-provider.com/userinfo
```

!!! note

    JWT 유효성 검사가 활성화되면 Grafana는 성능을 개선하기 위해 JWKS 키를 캐시합니다. 캐시는 JWKS 엔드포인트 응답의 `Cache-Control` 헤더를 따릅니다. 캐시 만료가 지정되지 않으면 키는 기본적으로 5분 동안 캐시됩니다.

!!! caution

    `validate_id_token`을 `true`로 설정하면 `jwk_set_url`을 설정해야 합니다. JWK Set URL이 제공되지 않거나 ID 토큰 서명을 검증할 수 없으면 인증이 실패합니다.

### 역할 매핑 설정하기

`skip_org_role_sync` 옵션이 활성화되어 있지 않으면 사용자의 역할은 사용자가 로그인할 때 인증 공급자에서 가져온 역할로 설정됩니다.

사용자의 역할은 `role_attribute_path` 설정 옵션의 [JMESPath](http://jmespath.org/examples.html) 표현식을 사용하여 가져옵니다.
Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 역할을 찾을 수 없으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 그래도 역할을 찾을 수 없으면 OAuth2 접근 토큰을 사용하여 표현식을 평가합니다.
서버 관리자 역할을 매핑하려면 `allow_assign_grafana_admin` 설정 옵션을 사용합니다.
자세한 내용은 [설정 옵션](#configuration-options)을 참고하세요.

유효한 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로 지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 `role_attribute_path` 및 `org_mapping` 표현식을 평가한 후 역할이 반환되지 않거나 유효하지 않은 역할이 반환되면 사용자의 접근을 거부합니다.

`org_attribute_path` 및 `org_mapping` 설정 옵션을 사용하여 사용자를 조직에 할당하고 역할을 지정할 수 있습니다. 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. 조직 역할 매핑(`org_mapping`)과 일반 역할 매핑(`role_attribute_path`)이 모두 지정되면 사용자는 매핑된 두 역할 중 더 높은 역할을 받습니다.

올바른 JMESPath 표현식을 쉽게 설정하려면 [JMESPath](http://jmespath.org/)로 이동하여 사용자 정의 페이로드로 표현식을 테스트하고 평가하세요.

!!! note

    `org_attribute_path`를 사용할 때 JMESPath 표현식이 반환하는 값은 문자열이 아니라 배열이어야 합니다.

#### 역할 매핑 예제

이 섹션에는 역할 매핑에 사용되는 JMESPath 표현식의 예가 포함되어 있습니다.

##### 사용자 조직 역할 매핑하기

이 예제에서 사용자는 `Editor` 역할을 부여받습니다. 할당되는 역할은 `role` 프로퍼티의 값에 따라 결정되며, 이 값은 `Admin`, `Editor`, `Viewer`, `None` 같은 유효한 Grafana 역할이어야 합니다.

페이로드:

```json
{
    ...
    "role": "Editor",
    ...
}
```

설정:

```bash
role_attribute_path = role
```

다음의 더 복잡한 예제에서 사용자는 `Admin` 역할을 부여받습니다. 사용자가 OAuth2 공급자의 `admin` 그룹의 구성원이기 때문입니다.
사용자가 `editor` 그룹의 구성원이면 `Editor` 역할을, 그렇지 않으면 `Viewer` 역할을 부여받습니다.

페이로드:

```json
{
    ...
    "groups": [
        "engineer",
        "admin",
    ],
    ...
}
```

설정:

```bash
role_attribute_path = contains(groups[*], 'admin') && 'Admin' || contains(groups[*], 'editor') && 'Editor' || 'Viewer'
```

##### 서버 관리자 역할 매핑하기

다음 예제에서 사용자는 Grafana 서버 관리자 역할을 부여받습니다.

페이로드:

```json
{
    ...
    "roles": [
        "admin",
    ],
    ...
}
```

설정:

```ini
role_attribute_path = contains(roles[*], 'admin') && 'GrafanaAdmin' || contains(roles[*], 'editor') && 'Editor' || 'Viewer'
allow_assign_grafana_admin = true
```

##### 모든 사용자에게 하나의 역할 매핑하기

이 예제에서는 ID 공급자로부터 받은 사용자 정보와 관계없이 모든 사용자에게 `Viewer` 역할이 할당됩니다.

설정:

```ini
role_attribute_path = "'Viewer'"
skip_org_role_sync = false
```

#### 조직 역할 매핑

`org_mapping` 필드는 공백이나 쉼표로 구분된 `"<ExternalName>:<OrgIdOrName>:<Role>"` 매핑의 목록을 받습니다.

`ExternalName` 또는 `OrgIdOrName`을 모든 값과 일치하는 `*`로 바꿀 수 있습니다.

부분 일치에서는 `*`를 이름의 일부로 취급합니다(예: `*-org`는 `my-org`와 일치하지 않습니다)

##### 조직 역할 매핑 예제

이 예제에서 사용자는 `org_foo` 조직에서 `Viewer` 역할을, `org_bar` 및 `org_baz` 조직에서 `Editor` 역할을 부여받습니다.

사용자가 `admin` 그룹의 구성원이면 Grafana 서버 관리자 역할을 부여받습니다.

페이로드:

```json
{
  "roles": ["org_foo", "org_bar", "another_org"]
}
```

설정:

```ini
role_attribute_path = contains(roles[*], 'admin') && 'GrafanaAdmin' || 'None'
allow_assign_grafana_admin = true
org_attribute_path = roles
org_mapping = org_foo:org_foo:Viewer org_bar:org_bar:Editor *:org_baz:Editor
```

## 팀 동기화 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 요금제 고객이 사용할 수 있습니다. 가격 정보는 [가격](https://grafana.com/pricing/)을 방문하거나 영업 팀에 문의하세요.

팀 동기화를 사용하면 OAuth2 그룹을 Grafana 안의 팀에 연결할 수 있습니다. 그러면 사용자가 적절한 팀에 자동으로 할당됩니다.
각 사용자의 팀은 사용자가 로그인할 때 동기화됩니다.

일반 OAuth 그룹은 `8bab1c86-8fba-33e5-2089-1d1c80ec267d`나 `myteam` 같은 그룹 ID로 참조할 수 있습니다.
그룹 정보는 OAuth2 ID 토큰, UserInfo 엔드포인트의 사용자 정보 또는 OAuth2 접근 토큰에서 추출할 수 있습니다.
`groups_attribute_path` 설정 옵션을 사용하여 Grafana에서 OAuth2 그룹을 설정하는 방법에 대한 정보는 [설정 옵션](#configuration-options)을 참고하세요.

팀 동기화에 대해 더 알아보려면 [팀 동기화 설정하기](../../configure-team-sync.md)를 참고하세요.

### 팀 동기화 예제

설정:

```bash
groups_attribute_path = groups
```

페이로드:

```json
{
    ...
    "groups": [
        "engineers",
        "analysts",
    ],
    ...
}
```

## 설정 옵션

다음 표는 다양한 일반 OAuth 설정 옵션을 간략히 설명합니다. Grafana의 다른 설정과 마찬가지로 이러한 옵션을 환경 변수로 적용할 수 있습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](../../../configure-grafana/index.md#override-configuration-with-environment-variables)를 참고하세요.

!!! note

    설정 옵션에 콜론이 포함된 JMESPath 표현식이 필요하면 파싱 오류를 방지하기 위해 전체 표현식을 따옴표로 묶습니다. 예: `role_attribute_path: "role:view"`

| 설정 | 필수 | Cloud에서 지원 | 설명 | 기본값 |
| ---------------------------- | -------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `enabled` | 아니요 | 예 | 일반 OAuth 인증을 활성화합니다. | `false` |
| `name` | 아니요 | 예 | Grafana 사용자 인터페이스에서 일반 OAuth 인증을 가리키는 이름입니다. | `OAuth` |
| `icon` | 아니요 | 예 | Grafana 사용자 인터페이스에서 일반 OAuth 인증에 사용되는 아이콘입니다. | `signin` |
| `client_id` | 예 | 예 | OAuth2 앱이 제공하는 클라이언트 ID입니다. | |
| `client_secret` | 예 | 예 | OAuth2 앱이 제공하는 클라이언트 시크릿입니다. | |
| `auth_url` | 예 | 예 | OAuth2 공급자의 권한 부여 엔드포인트입니다. | |
| `token_url` | 예 | 예 | OAuth2 접근 토큰을 얻는 데 사용되는 엔드포인트입니다. | |
| `token_exchange_timeout` | 아니요 | 예 | OAuth 토큰 교환 요청의 타임아웃(초)입니다. `0`으로 설정하거나 설정하지 않으면 기본값은 `15`초입니다. | `15` |
| `api_url` | 예 | 예 | [OpenID UserInfo](https://connect2id.com/products/server/docs/api/userinfo)와 호환되는 사용자 정보를 얻는 데 사용되는 엔드포인트입니다. | |
| `auth_style` | 아니요 | 예 | OAuth2 공급자에 ID 토큰을 요청할 때 사용할 [OAuth2 AuthStyle](https://pkg.go.dev/golang.org/x/oauth2#AuthStyle)의 이름입니다. `client_id`와 `client_secret`이 Oauth2 공급자로 전송되는 방식을 결정합니다. 사용 가능한 값은 `AutoDetect`, `InParams`, `InHeader`입니다. | `AutoDetect` |
| `scopes` | 아니요 | 예 | 쉼표나 공백으로 구분된 OAuth2 스코프의 목록입니다. | `user:email` |
| `empty_scopes` | 아니요 | 예 | 인증 중에 빈 스코프를 사용하려면 `true`로 설정합니다. | `false` |
| `allow_sign_up` | 아니요 | 예 | 일반 OAuth 로그인을 통한 Grafana 사용자 생성을 제어합니다. `false`로 설정하면 기존 Grafana 사용자만 일반 OAuth로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | 예 | `true`로 설정하면 사용자가 로그인 화면을 건너뛰고 자동으로 로그인할 수 있습니다. 여러 인증 공급자가 자동 로그인을 사용하도록 설정하면 이 설정은 무시됩니다. | `false` |
| `login_prompt` | 아니요 | 예 | 사용자가 IdP로 로그인할 때의 사용자 상호 작용 유형을 나타냅니다. 사용 가능한 값은 `login`, `consent`, `select_account`입니다. | |
| `id_token_attribute_name` | 아니요 | 예 | 반환된 OAuth2 토큰에서 ID 토큰을 추출하는 데 사용되는 키의 이름입니다. | `id_token` |
| `login_attribute_path` | 아니요 | 예 | 사용자 ID 토큰에서 사용자 로그인을 조회하는 데 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. 사용자 로그인을 가져오는 방법에 대한 자세한 내용은 [로그인 설정하기](#configure-login)를 참고하세요. | |
| `name_attribute_path` | 아니요 | 예 | 사용자 ID 토큰에서 사용자 이름을 조회하는 데 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. 이 이름은 사용자의 표시 이름으로 사용됩니다. 사용자 표시 이름을 가져오는 방법에 대한 자세한 내용은 [표시 이름 설정하기](#configure-display-name)를 참고하세요. | |
| `email_attribute_path` | 아니요 | 예 | 사용자 정보에서 사용자 이메일을 조회하는 데 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. 사용자 이메일을 가져오는 방법에 대한 자세한 내용은 [이메일 주소 설정하기](#configure-email-address)를 참고하세요. | |
| `email_attribute_name` | 아니요 | 예 | OAuth2 ID 토큰의 `attributes` 맵 안에서 사용자 이메일을 조회하는 데 사용할 키의 이름입니다. 사용자 이메일을 가져오는 방법에 대한 자세한 내용은 [이메일 주소 설정하기](#configure-email-address)를 참고하세요. | `email:primary` |
| `role_attribute_path` | 아니요 | 예 | Grafana 역할 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 역할을 찾을 수 없으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 그래도 역할을 찾을 수 없으면 OAuth2 접근 토큰을 사용하여 표현식을 평가합니다. 평가 결과는 유효한 Grafana 역할(`None`, `Viewer`, `Editor`, `Admin` 또는 `GrafanaAdmin`)이어야 합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | |
| `role_attribute_strict` | 아니요 | 예 | `role_attribute_path` 또는 `org_mapping`을 사용하여 Grafana 조직 역할을 추출할 수 없는 경우 사용자 로그인을 거부하려면 `true`로 설정합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | `false` |
| `skip_org_role_sync` | 아니요 | 예 | 사용자 역할의 자동 동기화를 중지하려면 `true`로 설정합니다. 이렇게 하면 Grafana 안에서 사용자의 조직 역할을 직접 설정할 수 있습니다. | `false` |
| `org_attribute_path` | 아니요 | 아니요 | Grafana 조직에서 역할로의 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 값이 반환되지 않으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 그래도 값이 반환되지 않으면 OAuth2 접근 토큰을 사용하여 표현식을 평가합니다. 평가 결과는 `org_mapping`에 따라 조직 역할에 매핑됩니다. 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `org_mapping` | 아니요 | 아니요 | 쉼표나 공백으로 구분된 `<ExternalOrgName>:<OrgIdOrName>:<Role>` 매핑의 목록입니다. 값은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. 외부 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `allow_assign_grafana_admin` | 아니요 | 아니요 | Grafana 서버 관리자 역할의 자동 동기화를 활성화하려면 `true`로 설정합니다. 이 옵션이 `true`로 설정되어 있고 사용자에 대해 `role_attribute_path`를 평가한 결과가 `GrafanaAdmin`이면 Grafana는 사용자에게 서버 관리자 권한과 조직 관리자 역할을 부여합니다. 이 옵션이 `false`로 설정되어 있고 사용자에 대해 `role_attribute_path`를 평가한 결과가 `GrafanaAdmin`이면 Grafana는 사용자에게 조직 관리자 역할만 부여합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | `false` |
| `groups_attribute_path` | 아니요 | 예 | 사용자 그룹 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 그룹을 찾을 수 없으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 그래도 그룹을 찾을 수 없으면 OAuth2 접근 토큰을 사용하여 표현식을 평가합니다. 평가 결과는 그룹의 문자열 배열이어야 합니다. | |
| `allowed_groups` | 아니요 | 예 | 쉼표나 공백으로 구분된 그룹의 목록입니다. 로그인하려면 사용자가 하나 이상의 그룹의 구성원이어야 합니다. `allowed_groups`를 설정하는 경우 `groups_attribute_path`도 설정해야 합니다. | |
| `allowed_organizations` | 아니요 | 예 | 쉼표나 공백으로 구분된 조직의 목록입니다. 로그인하려면 사용자가 하나 이상의 조직의 구성원이어야 합니다. | |
| `allowed_domains` | 아니요 | 예 | 쉼표나 공백으로 구분된 도메인의 목록입니다. 로그인하려면 사용자가 하나 이상의 도메인에 속해야 합니다. | |
| `team_ids` | 아니요 | 예 | 팀 ID의 문자열 목록입니다. 설정하면 로그인하려면 사용자가 지정된 팀 중 하나의 구성원이어야 합니다. `team_ids`를 설정하는 경우 `teams_url`과 `team_ids_attribute_path`도 설정해야 합니다. | |
| `team_ids_attribute_path` | 아니요 | 예 | `teams_url` 엔드포인트가 반환한 결과 안에서 Grafana 팀 ID를 조회하는 데 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. | |
| `teams_url` | 아니요 | 예 | 팀 ID를 쿼리하는 데 사용되는 URL입니다. 설정하지 않으면 기본값은 `/teams`입니다. `teams_url`을 설정하는 경우 `team_ids_attribute_path`도 설정해야 합니다. | |
| `tls_skip_verify_insecure` | 아니요 | 아니요 | `true`로 설정하면 클라이언트는 서버가 제시하는 모든 인증서와 그 인증서의 모든 호스트 이름을 받아들입니다. 이 모드는 SSL/TLS를 중간자 공격에 취약하게 만들므로 *테스트에만 사용해야 합니다*. | `false` |
| `tls_client_cert` | 아니요 | 아니요 | 인증서의 경로입니다. | |
| `tls_client_key` | 아니요 | 아니요 | 키의 경로입니다. | |
| `tls_client_ca` | 아니요 | 아니요 | 신뢰할 수 있는 인증 기관 목록의 경로입니다. | |
| `use_pkce` | 아니요 | 예 | [PKCE(Proof Key for Code Exchange)](https://datatracker.ietf.org/doc/html/rfc7636)를 사용하려면 `true`로 설정합니다. Grafana는 SHA256 기반 `S256` 챌린지 방법과 128바이트(base64url 인코딩) 코드 검증자를 사용합니다. | `false` |
| `use_refresh_token` | 아니요 | 예 | 새로 고침 토큰을 사용하고 접근 토큰 만료를 확인하려면 `true`로 설정합니다. | `false` |
| `validate_id_token` | 아니요 | 예 | ID 토큰의 JWT 서명 유효성 검사를 활성화하려면 `true`로 설정합니다. 활성화하면 `jwk_set_url`을 설정해야 합니다. | `false` |
| `jwk_set_url` | 아니요 | 예 | JWT ID 토큰 서명을 검증하는 데 사용되는 JSON 웹 키 집합(JWKS) 엔드포인트의 URL입니다. `validate_id_token`이 `true`로 설정된 경우 필수입니다. | |
| `signout_redirect_url` | 아니요 | 예 | 사용자가 로그아웃한 후 리디렉션할 URL입니다. | |

## 일반 OAuth 설정 예제

이 섹션에는 일반 OAuth 통합을 설정하는 예가 포함되어 있습니다.

### Descope로 OAuth2 설정하기

Descope로 일반 OAuth 인증을 설정하려면 다음 단계를 따릅니다.

1. [여기](https://app.descope.com/gettingStarted)에서 Descope 프로젝트를 만들고 시작하기 마법사를 진행하여 인증을 설정합니다. 이미 Descope 프로젝트가 설정되어 있으면 이 단계를 건너뛸 수 있습니다.

1. `Sign Up or In` 이외의 흐름을 사용하려면 콘솔의 **IdP Applications** 메뉴로 이동하여 IdP 애플리케이션을 선택합니다. 그런 다음 **Flow Hosting URL** 쿼리 매개변수 `?flow=sign-up-or-in`을 변경하여 사용할 흐름 ID를 바꿉니다.

1. **Save**를 클릭합니다.

1. **Settings** 탭의 값을 사용하여 Grafana 설정 파일의 `[auth.generic_oauth]` 섹션을 업데이트합니다.

    !!! note

        클라이언트 ID(Descope Project ID)는 [Project Settings](https://app.descope.com/settings/project)에서 얻을 수 있습니다. 클라이언트 시크릿(Descope Access Key)은 [Access Keys](https://app.descope.com/accesskeys)에서 생성할 수 있습니다.

    ```bash
    [auth.generic_oauth]
    enabled = true
    allow_sign_up = true
    auto_login = false
    team_ids =
    allowed_organizations =
    name = Descope
    client_id = <Descope Project ID>
    client_secret = <Descope Access Key>
    scopes = openid profile email descope.claims descope.custom_claims
    auth_url = https://api.descope.com/oauth2/v1/authorize
    token_url = https://api.descope.com/oauth2/v1/token
    api_url = https://api.descope.com/oauth2/v1/userinfo
    use_pkce = true
    use_refresh_token = true
    ```

### Auth0로 OAuth2 설정하기

!!! note

    Auth0 "audience" 기능에 대한 지원은 현재 Grafana에서 사용할 수 없습니다. 역할과 권한에 대해 사용 가능한 옵션은 [여기](../../../../administration/roles-and-permissions/index.md)에 설명되어 있습니다.

Auth0로 일반 OAuth 인증을 설정하려면 다음 단계를 따릅니다.

1. 다음 매개변수를 사용하여 Auth0 애플리케이션을 만듭니다.
    - Name: Grafana
    - Type: Regular Web Application

1. 애플리케이션의 **Settings** 탭으로 이동하여 **Allowed Callback URLs**를 `https://<grafana domain>/login/generic_oauth`로 설정합니다.

1. **Save Changes**를 클릭합니다.

1. **Settings** 탭의 값을 사용하여 Grafana 설정 파일의 `[auth.generic_oauth]` 섹션을 업데이트합니다.

    ```bash
    [auth.generic_oauth]
    enabled = true
    allow_sign_up = true
    auto_login = false
    team_ids =
    allowed_organizations =
    name = Auth0
    client_id = <client id>
    client_secret = <client secret>
    scopes = openid profile email offline_access
    auth_url = https://<domain>/authorize
    token_url = https://<domain>/oauth/token
    api_url = https://<domain>/userinfo
    use_pkce = true
    use_refresh_token = true
    ```

### Bitbucket으로 OAuth2 설정하기

Bitbucket으로 일반 OAuth 인증을 설정하려면 다음 단계를 따릅니다.

1. BitBucket에서 **Settings > Workspace setting > OAuth consumers**로 이동합니다.

1. **Add consumer**를 선택하고 다음 매개변수를 사용하여 애플리케이션을 만듭니다.
    - Allowed Callback URLs: `https://<grafana domain>/login/generic_oauth`

1. **Save**를 클릭합니다.

1. 소비자 설명의 `Key`와 `Secret` 값을 사용하여 Grafana 설정 파일의 `[auth.generic_oauth]` 섹션을 업데이트합니다.

    ```bash
    [auth.generic_oauth]
    name = BitBucket
    enabled = true
    allow_sign_up = true
    auto_login = false
    client_id = <client key>
    client_secret = <client secret>
    scopes = account email
    auth_url = https://bitbucket.org/site/oauth2/authorize
    token_url = https://bitbucket.org/site/oauth2/access_token
    api_url = https://api.bitbucket.org/2.0/user
    teams_url = https://api.bitbucket.org/2.0/user/permissions/workspaces
    team_ids_attribute_path = values[*].workspace.slug
    team_ids =
    allowed_organizations =
    use_refresh_token = true
    ```

기본적으로 **Authorization Code Grant**의 응답에는 새로 고침 토큰이 포함됩니다.

### OneLogin으로 OAuth2 설정하기

OneLogin으로 일반 OAuth 인증을 설정하려면 다음 단계를 따릅니다.

1. 다음 설정으로 OneLogin에 새 사용자 정의 커넥터를 만듭니다.
    - Name: Grafana
    - Sign On Method: OpenID Connect
    - Redirect URI: `https://<grafana domain>/login/generic_oauth`
    - Signing Algorithm: RS256
    - Login URL: `https://<grafana domain>/login/generic_oauth`

1. Grafana 커넥터에 앱을 추가합니다.
    - Display Name: Grafana

1. 앱 세부 정보 페이지의 **SSO** 탭에 있는 클라이언트 ID와 클라이언트 시크릿을 사용하여 Grafana 설정 파일의 `[auth.generic_oauth]` 섹션을 업데이트합니다.

    OneLogin 도메인은 OneLogin에 접근하는 데 사용하는 URL과 일치합니다.

    ```bash
    [auth.generic_oauth]
    name = OneLogin
    enabled = true
    allow_sign_up = true
    auto_login = false
    client_id = <client id>
    client_secret = <client secret>
    scopes = openid email name
    auth_url = https://<onelogin domain>.onelogin.com/oidc/2/auth
    token_url = https://<onelogin domain>.onelogin.com/oidc/2/token
    api_url = https://<onelogin domain>.onelogin.com/oidc/2/me
    team_ids =
    allowed_organizations =
    ```

### Dex로 OAuth2 설정하기

[Dex IdP](https://dexidp.io/)로 일반 OAuth 인증을 설정하려면 다음 단계를
따릅니다.

1. Dex 설정 YAML 파일에 Grafana를 클라이언트로 추가합니다.

    ```yaml
    staticClients:
      - id: <client id>
        name: Grafana
        secret: <client secret>
        redirectURIs:
          - 'https://<grafana domain>/login/generic_oauth'
    ```

    !!! note

        다른 많은 OAuth2 공급자와 달리 Dex는 `<client secret>`을 제공하지 않습니다.
        대신 예를 들어 `openssl rand -hex 20`으로 시크릿을 생성할 수 있습니다.

2. Grafana 설정의 `[auth.generic_oauth]` 섹션을 업데이트합니다.

    ```bash
    [auth.generic_oauth]
    name = Dex
    enabled = true
    client_id = <client id>
    client_secret = <client secret>
    scopes = openid email profile groups offline_access
    auth_url = https://<dex base uri>/auth
    token_url = https://<dex base uri>/token
    api_url = https://<dex base uri>/userinfo
    ```

    `<dex base uri>`는 Dex의 `issuer: ` 설정에 해당합니다(예: Dex
    도메인이며 `/dex` 같은 경로를 포함할 수 있음). [새로 고침 토큰](#configure-a-refresh-token)을 사용할 때는
    `offline_access` 스코프가 필요합니다.
