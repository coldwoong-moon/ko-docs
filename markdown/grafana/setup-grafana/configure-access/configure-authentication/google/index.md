<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/google/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google OAuth 인증 설정하기

Google OAuth를 활성화하려면 애플리케이션을 Google에 등록해야 합니다. Google이 사용할 클라이언트 ID와 비밀 키를 생성합니다.

!!! note

    사용자가 Google에서 다른 인증 공급자(Grafana.com 등)와 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다. 자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers) 문서를 참고하세요.

## Google OAuth 키 만들기

먼저 Google OAuth 클라이언트를 만들어야 합니다.

1. https://console.developers.google.com/apis/credentials 로 이동합니다.
1. 아직 프로젝트가 없으면 새 프로젝트를 만듭니다.
    1. 프로젝트 이름을 입력합니다. **Organization** 및 **Location** 필드는 모두 조직의 정보로 설정해야 합니다.
    1. **OAuth consent screen**에서 User Type으로 **External**을 선택합니다. **CREATE**를 클릭합니다.
    1. Grafana Cloud 인스턴스의 URL을 사용하여 요청된 정보를 작성합니다.
    1. 기본값을 그대로 사용하거나 동의 화면 옵션을 맞춤 설정합니다.
1. **Create Credentials**를 클릭한 다음 드롭다운 메뉴에서 **OAuth Client ID**를 클릭합니다.
1. 다음을 입력합니다.
    - **Application Type**: Web application
    - **Name**: Grafana
    - **Authorized JavaScript origins**: `https://<YOUR_GRAFANA_URL>`
    - **Authorized redirect URIs**: `https://<YOUR_GRAFANA_URL>/login/google`
    - `<YOUR_GRAFANA_URL>`을 Grafana 인스턴스의 URL로 바꿉니다.

        !!! note

            입력하는 URL은 Grafana Cloud 포털 URL이 아니라 Grafana 인스턴스 홈 페이지의 URL입니다.

1. Create를 클릭합니다.
1. 'OAuth Client' 모달에서 클라이언트 ID와 클라이언트 시크릿을 복사합니다.

## Grafana UI로 Google 인증 클라이언트 설정하기

Grafana 관리자는 Grafana 안에서 Google UI를 사용하여 Google OAuth 클라이언트를 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > Google** 페이지로 이동하여 양식을 작성합니다. Grafana 설정 파일에 현재 설정이 있으면 양식이 해당 값으로 미리 채워지고, 그렇지 않으면 기본값이 표시됩니다.

양식을 작성한 후 **Save**를 클릭합니다. 저장에 성공하면 Grafana가 새 설정을 적용합니다.

UI에서 변경한 내용을 기본값으로 재설정해야 하는 경우 **Reset**을 클릭합니다. 변경 내용을 재설정하면 Grafana는 Grafana 설정 파일의 설정(설정이 있는 경우) 또는 기본값을 적용합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 설정 변경이 모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 설정이 모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

## Terraform 공급자로 Google 인증 클라이언트 설정하기

```terraform
resource "grafana_sso_settings" "google_sso_settings" {
  provider_name = "google"
  oauth2_settings {
    name            = "Google"
    client_id       = "CLIENT_ID"
    client_secret   = "CLIENT_SECRET"
    allow_sign_up   = true
    auto_login      = false
    scopes          = "openid email profile"
    allowed_domains = "mycompany.com mycompany.org"
    hosted_domain   = "mycompany.com"
    use_pkce        = true
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)에서 확인하세요.

## Grafana 설정 파일로 Google 인증 클라이언트 설정하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 접근할 수 있는지 확인합니다.

### Grafana에서 Google OAuth 활성화하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 클라이언트 ID와 시크릿을 지정합니다. 예를 들면 다음과 같습니다.

```bash
[auth.google]
enabled = true
allow_sign_up = true
auto_login = false
client_id = CLIENT_ID
client_secret = CLIENT_SECRET
scopes = openid email profile
auth_url = https://accounts.google.com/o/oauth2/v2/auth
token_url = https://oauth2.googleapis.com/token
api_url = https://openidconnect.googleapis.com/v1/userinfo
allowed_domains = mycompany.com mycompany.org
hosted_domain = mycompany.com
use_pkce = true
```

콜백 URL이 올바르게 되려면 `[server]`의 `root_url` 옵션을 설정해야 할 수 있습니다.
예를 들어 프록시 뒤에서 Grafana를 제공하는 경우입니다.

Grafana 백엔드를 다시 시작합니다. 이제 로그인 페이지에 Google 로그인 버튼이
표시됩니다. 이제 Google 계정으로 로그인하거나 등록할 수 있습니다.
`allowed_domains` 옵션은 선택 사항이며 도메인은 공백으로 구분합니다.

`allow_sign_up` 옵션을 `true`로 설정하면 사용자가 Google 인증을 통해
등록하도록 허용할 수 있습니다. 이 옵션이 `true`로 설정되어 있으면
Google 인증으로 인증에 성공한 모든 사용자가
자동으로 등록됩니다.

Google의 OAuth 2.0 인증 API가 받아들이는 `hd` 쿼리 매개변수로 전달할 도메인을 지정할 수 있습니다.
Google의 OAuth [문서](https://developers.google.com/identity/openid-connect/openid-connect#hd-param)를 참고하세요.

!!! note

    Grafana 10.3.0부터 Google ID 토큰에서 가져온 `hd` 매개변수는 사용자의 호스팅된 도메인을 결정하는 데도 사용됩니다. Google Oauth `allowed_domains` 설정 옵션은 특정 도메인의 사용자로 접근을 제한하는 데 사용됩니다. `allowed_domains` 설정 옵션이 설정되어 있으면 Google ID 토큰의 `hd` 매개변수가 `allowed_domains` 설정 옵션과 일치해야 합니다. Google ID 토큰의 `hd` 매개변수가 `allowed_domains` 설정 옵션과 일치하지 않으면 사용자의 접근이 거부됩니다.

    계정이 google 워크스페이스에 속하지 않으면 `hd` 클레임을 사용할 수 없습니다.

    이 유효성 검사는 기본적으로 활성화되어 있습니다. 비활성화하려면 `validate_hd` 설정 옵션을 `false`로 설정합니다. 그러면 `allowed_domains` 설정 옵션은 이메일 클레임을 사용하여 도메인을 검증합니다.

#### PKCE

IETF의 [RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)은
"proof key for code exchange"(PKCE)를 도입했으며, 이는 일부 형태의
권한 부여 코드 가로채기 공격에 대한 추가 보호를 제공합니다.
PKCE는 [OAuth 2.1](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-03)에서 필수가 됩니다.

!!! note

    `[auth.google]` 섹션에서 `use_pkce`를 `false`로 설정하여 Grafana에서 PKCE를 비활성화할 수 있습니다.

#### 새로 고침 토큰 설정하기

사용자가 OAuth 공급자를 사용하여 로그인하면 Grafana는 접근 토큰이 만료되지 않았는지 확인합니다. 접근 토큰이 만료되면 Grafana는 제공된 새로 고침 토큰(있는 경우)을 사용하여 새 접근 토큰을 얻습니다.

Grafana는 새로 고침 토큰을 사용하여 사용자가 다시 로그인하지 않아도 새 접근 토큰을 얻습니다. 새로 고침 토큰이 없으면 Grafana는 접근 토큰이 만료된 후 사용자를 시스템에서 로그아웃시킵니다.

기본적으로 Grafana는 새로 고침 토큰을 요청하기 위해 권한 부여 요청에 `access_type=offline` 매개변수를 포함합니다.

Grafana v10.1.0부터 Google 공급자에서는 새로 고침 토큰 가져오기와 접근 토큰 만료 확인이 기본적으로 활성화되어 있습니다. 접근 토큰 만료 확인을 비활성화하려면 `use_refresh_token` 설정 값을 `false`로 설정합니다.

!!! note

    `accessTokenExpirationCheck` 기능 토글은 Grafana v10.3.0에서 제거되었으며, 새로 고침 토큰 가져오기와 접근 토큰 만료 확인을 설정하는 데 대신 `use_refresh_token` 설정 값이 사용됩니다.

#### JWT ID 토큰 유효성 검사 설정하기

기본적으로 Grafana는 암호화 서명을 검증하지 않고 ID 토큰에서 사용자 정보를 추출합니다. 보안을 강화하려면 JWT 서명 유효성 검사를 활성화하여 ID 토큰이 진짜이고 변조되지 않았는지 확인할 수 있습니다.

JWT ID 토큰 유효성 검사를 활성화하려면 다음을 수행합니다.

1. Grafana 설정 파일의 `[auth.google]` 섹션에서 `validate_id_token`을 `true`로 설정합니다.
2. `jwk_set_url`을 Google의 JSON 웹 키 집합(JWKS) 엔드포인트 URL로 설정합니다. 이 엔드포인트는 JWT 서명을 검증하는 데 사용되는 공개 키를 제공합니다.

    Google의 JWKS 엔드포인트는 다음과 같습니다: `https://www.googleapis.com/oauth2/v3/certs`

예제 설정:

```ini
[auth.google]
enabled = true
validate_id_token = true
jwk_set_url = https://www.googleapis.com/oauth2/v3/certs
client_id = <client id>
client_secret = <client secret>
scopes = openid email profile
```

!!! note

    JWT 유효성 검사가 활성화되면 Grafana는 성능을 개선하기 위해 JWKS 키를 캐시합니다. 캐시는 JWKS 엔드포인트 응답의 `Cache-Control` 헤더를 따릅니다. 캐시 만료가 지정되지 않으면 키는 기본적으로 5분 동안 캐시됩니다.

!!! caution

    `validate_id_token`을 `true`로 설정하면 `jwk_set_url`을 설정해야 합니다. JWK Set URL이 제공되지 않거나 ID 토큰 서명을 검증할 수 없으면 인증이 실패합니다.

#### 자동 로그인 설정하기

로그인 화면을 건너뛰고 자동으로 로그인을 시도하려면 `auto_login` 옵션을 true로 설정합니다.
여러 인증 공급자가 자동 로그인을 사용하도록 설정되어 있으면 이 설정은 무시됩니다.

```
auto_login = true
```

### 팀 동기화 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/products/cloud/)에서 사용할 수 있습니다.

팀 동기화를 사용하면 Google 그룹을 활용하여 사용자를 팀에 쉽게 추가할 수 있습니다. Google OAuth의 팀 동기화를 설정하려면 다음 예제를 참고하세요.

Google OAuth의 팀 동기화를 설정하려면 다음을 수행합니다.

1. [조직의 대시보드](https://console.cloud.google.com/apis/api/cloudidentity.googleapis.com/)에서 Google Cloud Identity API를 활성화합니다.

1. Grafana `[auth.google]` 설정에 `https://www.googleapis.com/auth/cloud-identity.groups.readonly` 스코프를 추가합니다.

    예:

    ```ini
    [auth.google]
    # ..
    scopes = openid email profile https://www.googleapis.com/auth/cloud-identity.groups.readonly
    ```

1. Grafana 팀의 `External group sync` 탭에서 팀 동기화를 설정합니다.
    Google 그룹의 외부 그룹 ID는 `dev@grafana.com` 같은 그룹의 이메일 주소입니다.

팀 동기화에 대해 더 알아보려면 [팀 동기화 설정하기](../../configure-team-sync.md)를 참고하세요.

#### 허용된 그룹 설정하기

하나 이상의 그룹의 구성원인 인증된 사용자로 접근을 제한하려면 `allowed_groups`를
쉼표나 공백으로 구분된 그룹 목록으로 설정합니다.

Google 그룹은 그룹 이메일 키로 참조합니다. 예를 들어 `developers@google.com`입니다.

!!! note

    그룹을 가져오려면 Grafana `[auth.google]` 스코프 설정에 `https://www.googleapis.com/auth/cloud-identity.groups.readonly` 스코프를 추가합니다.

#### 역할 매핑 설정하기

`skip_org_role_sync` 옵션이 활성화되어 있지 않으면 사용자의 역할은 사용자가 로그인할 때 Google에서 매핑된 역할로 설정됩니다. 매핑이 설정되어 있지 않으면 인스턴스의 기본 역할이 사용됩니다.

사용자의 역할은 `role_attribute_path` 설정 옵션의 [JMESPath](http://jmespath.org/examples.html) 표현식을 사용하여 가져옵니다.
서버 관리자 역할을 매핑하려면 `allow_assign_grafana_admin` 설정 옵션을 사용합니다.

유효한 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로 지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 `role_attribute_path` 및 `org_mapping` 표현식을 평가한 후 역할이 반환되지 않거나 유효하지 않은 역할이 반환되면 사용자의 접근을 거부합니다.

올바른 JMESPath 표현식을 쉽게 설정하려면 [JMESPath](http://jmespath.org/)로 이동하여 사용자 정의 페이로드로 표현식을 테스트하고 평가하세요.

!!! note

    기본적으로 `skip_org_role_sync` 옵션은 활성화되어 있습니다. Grafana v10.3.0 이상 버전에서는 `skip_org_role_sync` 옵션의 기본값이 false입니다.

##### 역할 매핑 예제

이 섹션에는 역할 매핑에 사용되는 JMESPath 표현식의 예가 포함되어 있습니다.

##### 조직 역할 매핑 예제

Google 통합은 `org_mapping` 설정에서 외부 사용자의 그룹을 사용하여 Google 그룹 멤버십에 따라 조직과 역할을 매핑합니다.

이 예제에서 사용자는 `org_foo` 조직에서 `Viewer` 역할을, `org_bar` 및 `org_baz` 조직에서 `Editor` 역할을 부여받습니다.

외부 사용자는 다음 Google 그룹에 속해 있습니다: `group-1` 및 `group-2`.

설정:

```ini
org_mapping = group-1:org_foo:Viewer group-2:org_bar:Editor *:org_baz:Editor
```

###### OAuth 토큰의 사용자 정보로 역할 매핑하기

이 예제에서 이메일이 `admin@company.com`인 사용자는 `Admin` 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```ini
role_attribute_path = email=='admin@company.com' && 'Admin' || 'Viewer'
skip_org_role_sync = false
```

###### 그룹으로 역할 매핑하기

이 예제에서 Google 그룹 'example-group@google.com'의 사용자는 `Editor` 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```ini
role_attribute_path = contains(groups[*], 'example-group@google.com') && 'Editor' || 'Viewer'
skip_org_role_sync = false
```

!!! note

    그룹을 가져오려면 Grafana `[auth.google]` 스코프 설정에 `https://www.googleapis.com/auth/cloud-identity.groups.readonly` 스코프를 추가합니다.

###### 서버 관리자 역할 매핑하기

이 예제에서 이메일이 `admin@company.com`인 사용자는 `Admin` 조직 역할과 함께 Grafana 서버 관리자 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```ini
allow_assign_grafana_admin = true
skip_org_role_sync = false
role_attribute_path = email=='admin@company.com' && 'GrafanaAdmin' || 'Viewer'
```

###### 모든 사용자에게 하나의 역할 매핑하기

이 예제에서는 ID 공급자로부터 받은 사용자 정보와 관계없이 모든 사용자에게 `Viewer` 역할이 할당됩니다.

```ini
role_attribute_path = "'Viewer'"
skip_org_role_sync = false
```

## 설정 옵션

다음 표는 다양한 Google OAuth 설정 옵션을 간략히 설명합니다. Grafana의 다른 설정과 마찬가지로 이러한 옵션을 환경 변수로 적용할 수 있습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](../../../configure-grafana/index.md#override-configuration-with-environment-variables)를 참고하세요.

| 설정 | 필수 | Cloud에서 지원 | 설명 | 기본값 |
| ---------------------------- | -------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `enabled` | 아니요 | 예 | Google 인증을 활성화합니다. | `false` |
| `name` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Google 인증을 가리키는 이름입니다. | `Google` |
| `icon` | 아니요 | 예 | Grafana 사용자 인터페이스에서 Google 인증에 사용되는 아이콘입니다. | `google` |
| `client_id` | 예 | 예 | 앱의 클라이언트 ID입니다. | |
| `client_secret` | 예 | 예 | 앱의 클라이언트 시크릿입니다. | |
| `auth_url` | 예 | 예 | Google OAuth 공급자의 권한 부여 엔드포인트입니다. | `https://accounts.google.com/o/oauth2/v2/auth` |
| `token_url` | 예 | 예 | OAuth2 접근 토큰을 얻는 데 사용되는 엔드포인트입니다. | `https://oauth2.googleapis.com/token` |
| `token_exchange_timeout` | 아니요 | 예 | OAuth 토큰 교환 요청의 타임아웃(초)입니다. `0`으로 설정하거나 설정하지 않으면 기본값은 `15`초입니다. | `15` |
| `api_url` | 예 | 예 | [OpenID UserInfo](https://connect2id.com/products/server/docs/api/userinfo)와 호환되는 사용자 정보를 얻는 데 사용되는 엔드포인트입니다. | `https://openidconnect.googleapis.com/v1/userinfo` |
| `auth_style` | 아니요 | 예 | OAuth2 공급자에 ID 토큰을 요청할 때 사용할 [OAuth2 AuthStyle](https://pkg.go.dev/golang.org/x/oauth2#AuthStyle)의 이름입니다. `client_id`와 `client_secret`이 Oauth2 공급자로 전송되는 방식을 결정합니다. 사용 가능한 값은 `AutoDetect`, `InParams`, `InHeader`입니다. | `AutoDetect` |
| `scopes` | 아니요 | 예 | 쉼표나 공백으로 구분된 OAuth2 스코프의 목록입니다. | `openid email profile` |
| `allow_sign_up` | 아니요 | 예 | Google 로그인을 통한 Grafana 사용자 생성을 제어합니다. `false`로 설정하면 기존 Grafana 사용자만 Google로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | 예 | `true`로 설정하면 사용자가 로그인 화면을 건너뛰고 자동으로 로그인할 수 있습니다. 여러 인증 공급자가 자동 로그인을 사용하도록 설정하면 이 설정은 무시됩니다. | `false` |
| `login_prompt` | 아니요 | 예 | 사용자가 Google로 로그인할 때의 사용자 상호 작용 유형을 나타냅니다. 사용 가능한 값은 `login`, `consent`, `select_account`입니다. | |
| `hosted_domain` | 아니요 | 예 | 해당 도메인의 사용자로 접근을 제한할 도메인을 지정합니다. 이 값은 `hd` 매개변수를 사용하여 권한 부여 요청에 추가됩니다. | |
| `validate_hd` | 아니요 | 예 | Google ID 토큰의 `hd` 매개변수 유효성 검사를 비활성화하려면 `false`로 설정합니다. 자세한 내용은 [Grafana에서 Google OAuth 활성화하기](#enable-google-oauth-in-grafana)를 참고하세요. | `true` |
| `role_attribute_strict` | 아니요 | 예 | `role_attribute_path` 또는 `org_mapping`을 사용하여 Grafana 조직 역할을 추출할 수 없는 경우 사용자 로그인을 거부하려면 `true`로 설정합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | `false` |
| `org_attribute_path` | 아니요 | 아니요 | Grafana 조직에서 역할로의 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 OAuth2 ID 토큰을 사용하여 표현식을 평가합니다. 값이 반환되지 않으면 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 평가 결과는 `org_mapping`에 따라 조직 역할에 매핑됩니다. 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `org_mapping` | 아니요 | 아니요 | 쉼표나 공백으로 구분된 `<ExternalOrgName>:<OrgIdOrName>:<Role>` 매핑의 목록입니다. 값은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. 외부 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `allow_assign_grafana_admin` | 아니요 | 아니요 | Grafana 서버 관리자 역할을 자동으로 동기화하려면 `true`로 설정합니다. 활성화된 경우 Google 사용자의 앱 역할이 `GrafanaAdmin`이면 Grafana는 사용자에게 서버 관리자 권한과 조직 관리자 역할을 부여합니다. 비활성화된 경우 사용자는 조직 관리자 역할만 받습니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑하기](#map-roles)를 참고하세요. | `false` |
| `skip_org_role_sync` | 아니요 | 예 | 사용자 역할의 자동 동기화를 중지하려면 `true`로 설정합니다. 이렇게 하면 Grafana 안에서 사용자의 조직 역할을 직접 설정할 수 있습니다. | `false` |
| `allowed_groups` | 아니요 | 예 | 쉼표나 공백으로 구분된 그룹의 목록입니다. 로그인하려면 사용자가 하나 이상의 그룹의 구성원이어야 합니다. `allowed_groups`를 설정하는 경우 [허용된 그룹 설정하기](#configure-allowed-groups)에 따라 `groups` 클레임을 포함하도록 Google도 설정해야 합니다. | |
| `allowed_organizations` | 아니요 | 예 | 쉼표나 공백으로 구분된 Azure 테넌트 식별자의 목록입니다. 로그인하려면 사용자가 하나 이상의 테넌트의 구성원이어야 합니다. | |
| `allowed_domains` | 아니요 | 예 | 쉼표나 공백으로 구분된 도메인의 목록입니다. 로그인하려면 사용자가 하나 이상의 도메인에 속해야 합니다. | |
| `tls_skip_verify_insecure` | 아니요 | 아니요 | `true`로 설정하면 클라이언트는 서버가 제시하는 모든 인증서와 그 인증서의 모든 호스트 이름을 받아들입니다. 이 모드는 SSL/TLS를 중간자 공격에 취약하게 만들므로 *테스트에만 사용해야 합니다*. | `false` |
| `tls_client_cert` | 아니요 | 아니요 | 인증서의 경로입니다. | |
| `tls_client_key` | 아니요 | 아니요 | 키의 경로입니다. | |
| `tls_client_ca` | 아니요 | 아니요 | 신뢰할 수 있는 인증 기관 목록의 경로입니다. | |
| `use_pkce` | 아니요 | 예 | [PKCE(Proof Key for Code Exchange)](https://datatracker.ietf.org/doc/html/rfc7636)를 사용하려면 `true`로 설정합니다. Grafana는 SHA256 기반 `S256` 챌린지 방법과 128바이트(base64url 인코딩) 코드 검증자를 사용합니다. | `true` |
| `use_refresh_token` | 아니요 | 예 | 새로 고침 토큰을 사용하고 접근 토큰 만료를 확인하도록 활성화합니다. 활성화하면 Grafana는 권한 부여 요청에 `promp=consent` 및 `access_type=offline` 매개변수를 자동으로 추가합니다. | `true` |
| `validate_id_token` | 아니요 | 예 | 활성화하면 Grafana는 JWKS 엔드포인트를 사용하여 ID 토큰의 JWT 서명을 검증합니다. 이는 토큰이 진짜이고 변조되지 않았는지 확인하여 보안을 강화합니다. | `false` |
| `jwk_set_url` | 아니요 | 예 | JWT ID 토큰 서명을 검증하는 데 사용되는 JSON 웹 키 집합(JWKS) 엔드포인트의 URL입니다. ID 토큰 유효성 검사가 활성화된 경우 필수입니다. Google의 경우 `https://www.googleapis.com/oauth2/v3/certs`를 사용합니다. | |
| `signout_redirect_url` | 아니요 | 예 | 사용자가 로그아웃한 후 리디렉션할 URL입니다. | |
