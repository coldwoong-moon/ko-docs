<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/github/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# GitHub OAuth 인증 설정하기

Grafana에는 사용자의 신원을 확인하는 다양한 인증 방법이 있습니다. 인증 설정은 어떤 사용자가 Grafana에 접근할 수 있고 어떤 방법으로 로그인할 수 있는지를 결정합니다.
인증 공급자 통합이 반환하는 정보에 따라 Grafana에서 사용자의 역할과 팀 멤버십을 자동으로 업데이트하도록 설정할 수도 있습니다.

인증 방법을 결정할 때는 현재의 ID 및 접근 관리 시스템과 필요한 구체적인 인증 및 권한 부여 기능을 고려하는 것이 중요합니다.
사용 가능한 인증 옵션과 각 옵션이 지원하는 기능의 전체 목록은 [인증 설정하기](../index.md)를 참고하세요.

이 주제에서는 GitHub OAuth 인증을 설정하는 방법을 설명합니다.

!!! note

    사용자가 GitHub에서 다른 인증 공급자(Grafana.com 등)와 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다. 자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers) 문서를 참고하세요.

## 시작하기 전에

GitHub OAuth 앱을 만드는 방법을 알고 있는지 확인하세요. 자세한 내용은 [OAuth 앱 만들기](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)에 대한 GitHub 문서를 참고하세요.

### GitHub OAuth 앱 만들기

1. GitHub 계정에 로그인합니다.
    **Profile > Settings > Developer settings**에서 **OAuth Apps**를 선택합니다.
1. **New OAuth App**을 클릭합니다.
1. 필요한 곳에 Grafana 홈페이지 URL을 사용하여 필드를 작성합니다.
    **Authorization callback URL** 필드에 다음을 입력합니다: `https://<YOUR-GRAFANA-URL>/login/github` .
1. 클라이언트 ID를 기록해 둡니다.
1. 클라이언트 시크릿을 생성한 다음 기록해 둡니다.

## Grafana UI로 GitHub 인증 클라이언트 설정하기

Grafana 관리자는 Grafana 안에서 GitHub UI를 사용하여 GitHub OAuth 클라이언트를 설정할 수 있습니다. 이렇게 하려면 **Administration > Authentication > GitHub** 페이지로 이동하여 양식을 작성합니다. Grafana 설정 파일에 현재 설정이 있으면 양식이 해당 값으로 미리 채워집니다. 그렇지 않으면 기본값이 표시됩니다.

양식을 작성한 후 **Save**를 클릭합니다. 저장에 성공하면 Grafana가 새 설정을 적용합니다.

UI에서 변경한 내용을 기본값으로 재설정해야 하는 경우 **Reset**을 클릭합니다. 변경 내용을 재설정하면 Grafana는 Grafana 설정 파일의 설정(설정이 있는 경우) 또는 기본값을 적용합니다.

!!! note

    Grafana를 고가용성 모드로 실행하는 경우 설정 변경이 모든 Grafana 인스턴스에 즉시 적용되지 않을 수 있습니다. 설정이 모든 Grafana 인스턴스에 전파될 때까지 몇 분 정도 기다려야 할 수 있습니다.

자세한 내용은 [설정 옵션](#configuration-options)을 참고하세요.

## Terraform 공급자로 GitHub 인증 클라이언트 설정하기

```terraform
resource "grafana_sso_settings" "github_sso_settings" {
  provider_name = "github"
  oauth2_settings {
    name                  = "Github"
    client_id             = "YOUR_GITHUB_APP_CLIENT_ID"
    client_secret         = "YOUR_GITHUB_APP_CLIENT_SECRET"
    allow_sign_up         = true
    auto_login            = false
    scopes                = "user:email,read:org"
    team_ids              = "150,300"
    allowed_organizations = "[\"My Organization\", \"Octocats\"]"
    allowed_domains       = "mycompany.com mycompany.org"
    role_attribute_path   = "[login=='octocat'][0] && 'GrafanaAdmin' || 'Viewer'"
  }
}
```

`grafana_sso_settings` 리소스 사용에 대한 전체 레퍼런스는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/sso_settings)에서 확인하세요.

## Grafana 설정 파일로 GitHub 인증 클라이언트 설정하기

[Grafana 설정 파일](../../../configure-grafana/index.md#configuration-file-location)에 접근할 수 있는지 확인합니다.

### GitHub 인증 설정하기

Grafana에서 GitHub 인증을 설정하려면 다음 단계를 따릅니다.

1. GitHub에 OAuth 애플리케이션을 만듭니다.
1. GitHub OAuth 앱의 콜백 URL을 `http://<my_grafana_server_name_or_ip>:<grafana_server_port>/login/github`로 설정합니다.

    콜백 URL이 브라우저를 통해 Grafana에 접근할 때 사용하는 전체 HTTP 주소에 `/login/github` 경로를 덧붙인 것인지 확인하세요.

    콜백 URL이 올바르게 되려면 Grafana 설정 파일의 `[server]` 섹션에서 `root_url` 옵션을 설정해야 할 수 있습니다. 예를 들어 프록시 뒤에서 Grafana를 제공하는 경우입니다.

1. 다음 표를 참고하여 Grafana 설정 파일의 `[auth.github]` 섹션에 있는 필드 값을 업데이트합니다.

    | 필드 | 설명 |
    | ---------------------------- | ----------------------------------------------------------------------------------- |
    | `client_id`, `client_secret` | 이 값은 GitHub OAuth 앱의 클라이언트 ID 및 클라이언트 시크릿과 일치해야 합니다. |
    | `enabled` | GitHub 인증을 활성화합니다. 이 값을 `true`로 설정합니다. |

    기타 GitHub [설정 옵션](#configuration-options) 목록을 검토하고 필요에 따라 작성합니다.

1. [역할 매핑 설정하기](#configure-role-mapping).
1. 선택 사항: [팀 동기화 설정하기](../../configure-team-sync.md).
1. Grafana를 재시작합니다.

    이제 로그인 페이지에 GitHub 로그인 버튼이 표시되고 GitHub 계정으로 로그인하거나 등록할 수 있습니다.

### 역할 매핑 설정하기

`skip_org_role_sync` 옵션이 활성화되어 있지 않으면 사용자의 역할은 사용자가 로그인할 때 GitHub에서 가져온 역할로 설정됩니다.

사용자의 역할은 `role_attribute_path` 설정 옵션의 [JMESPath](http://jmespath.org/examples.html) 표현식을 사용하여 가져옵니다.
서버 관리자 역할을 매핑하려면 `allow_assign_grafana_admin` 설정 옵션을 사용합니다.
자세한 내용은 [설정 옵션](#configuration-options)을 참고하세요.

유효한 역할을 찾을 수 없으면 사용자에게 [`auto_assign_org_role` 옵션](../../../configure-grafana/index.md#auto_assign_org_role)으로 지정된 역할이 할당됩니다.
`role_attribute_strict = true`로 설정하여 이 기본 역할 할당을 비활성화할 수 있습니다. 이 설정은 `role_attribute_path` 및 `org_mapping` 표현식을 평가한 후 역할이 반환되지 않거나 유효하지 않은 역할이 반환되면 사용자의 접근을 거부합니다.

`org_mapping` 설정 옵션을 사용하여 GitHub 팀 멤버십에 따라 사용자를 조직에 할당하고 역할을 지정할 수 있습니다. 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. 조직 역할 매핑(`org_mapping`)과 일반 역할 매핑(`role_attribute_path`)이 모두 지정되면 사용자는 매핑된 두 역할 중 더 높은 역할을 받습니다.

올바른 JMESPath 표현식을 쉽게 설정하려면 [JMESPath](http://jmespath.org/)로 이동하여 사용자 정의 페이로드로 표현식을 테스트하고 평가하세요.

#### 역할 매핑 예제

이 섹션에는 역할 매핑에 사용되는 JMESPath 표현식의 예가 포함되어 있습니다.

##### 조직 역할 매핑 예제

GitHub 통합은 `org_mapping` 설정에서 외부 사용자의 팀을 사용하여 GitHub 팀 멤버십에 따라 조직과 역할을 매핑합니다.

이 예제에서 사용자는 `org_foo` 조직에서 `Viewer` 역할을, `org_bar` 및 `org_baz` 조직에서 `Editor` 역할을 부여받습니다.

외부 사용자는 다음 GitHub 팀에 속해 있습니다: `@my-github-organization/my-github-team-1` 및 `@my-github-organization/my-github-team-2`.

설정:

```ini
org_mapping = @my-github-organization/my-github-team-1:org_foo:Viewer @my-github-organization/my-github-team-2:org_bar:Editor *:org_baz:Editor
```

##### GitHub 사용자 정보로 역할 매핑하기

이 예제에서 로그인이 `octocat`인 사용자는 `Admin` 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```bash
role_attribute_path = [login=='octocat'][0] && 'Admin' || 'Viewer'
```

##### GitHub 팀으로 역할 매핑하기

이 예제에서 GitHub 팀 `my-github-team`의 사용자는 `Editor` 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```bash
role_attribute_path = contains(groups[*], '@my-github-organization/my-github-team') && 'Editor' || 'Viewer'
```

##### 여러 GitHub 팀으로 역할 매핑하기

이 예제에서 GitHub 팀 `admins`와 `devops`의 사용자는 `Admin` 역할을,
GitHub 팀 `engineers`와 `managers`의 사용자는 `Editor` 역할을,
GitHub 팀 `qa`의 사용자는 `Viewer` 역할을 부여받고,
다른 모든 사용자는 `None` 역할을 부여받습니다.

```bash
role_attribute_path = contains(groups[*], '@my-github-organization/admins') && 'Admin' || contains(groups[*], '@my-github-organization/devops') && 'Admin' || contains(groups[*], '@my-github-organization/engineers') && 'Editor' || contains(groups[*], '@my-github-organization/managers') && 'Editor' || contains(groups[*], '@my-github-organization/qa') && 'Viewer' || 'None'
```

##### 서버 관리자 역할 매핑하기

이 예제에서 로그인이 `octocat`인 사용자는 `Admin` 조직 역할과 함께 Grafana 서버 관리자 역할을 부여받습니다.
다른 모든 사용자는 `Viewer` 역할을 부여받습니다.

```bash
role_attribute_path = [login=='octocat'][0] && 'GrafanaAdmin' || 'Viewer'
```

##### 모든 사용자에게 하나의 역할 매핑하기

이 예제에서는 ID 공급자로부터 받은 사용자 정보와 관계없이 모든 사용자에게 `Viewer` 역할이 할당됩니다.

```ini
role_attribute_path = "'Viewer'"
skip_org_role_sync = false
```

### Grafana의 GitHub 설정 예제

이 섹션에는 Grafana 설정 파일의 GitHub 설정 예가 포함되어 있습니다.

```bash
[auth.github]
enabled = true
client_id = YOUR_GITHUB_APP_CLIENT_ID
client_secret = YOUR_GITHUB_APP_CLIENT_SECRET
scopes = user:email,read:org
auth_url = https://github.com/login/oauth/authorize
token_url = https://github.com/login/oauth/access_token
api_url = https://api.github.com/user
allow_sign_up = true
auto_login = false
team_ids = 150,300
allowed_organizations = ["My Organization", "Octocats"]
allowed_domains = mycompany.com mycompany.org
role_attribute_path = [login=='octocat'][0] && 'GrafanaAdmin' || 'Viewer'
```

## 팀 동기화 설정하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/products/cloud/)에서 사용할 수 있습니다

팀 동기화를 사용하면 GitHub 조직의 팀을 Grafana 안의 팀에 매핑할 수 있습니다. 그러면 사용자가 적절한 팀에 자동으로 할당됩니다.
각 사용자의 팀은 사용자가 로그인할 때 동기화됩니다.

GitHub 팀은 두 가지 방법으로 참조할 수 있습니다.

- `https://github.com/orgs/<org>/teams/<slug>`
- `@<org>/<slug>`

예: `https://github.com/orgs/grafana/teams/developers` 또는 `@grafana/developers`.

팀 동기화에 대해 더 알아보려면 [팀 동기화 설정하기](../../configure-team-sync.md)를 참고하세요.

## 설정 옵션

아래 표는 모든 GitHub OAuth 설정 옵션을 설명합니다. Grafana의 다른 설정과 마찬가지로 이러한 옵션을 환경 변수로 적용할 수 있습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](../../../configure-grafana/index.md#override-configuration-with-environment-variables)를 참고하세요.

!!! note

    설정 옵션에 콜론이 포함된 JMESPath 표현식이 필요하면 파싱 오류를 방지하기 위해 전체 표현식을 따옴표로 묶습니다. 예: `role_attribute_path: "role:view"`

| 설정 | 필수 | Cloud에서 지원 | 설명 | 기본값 |
| ---------------------------- | -------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `enabled` | 아니요 | 예 | GitHub OAuth 인증을 허용할지 여부입니다. | `false` |
| `name` | 아니요 | 예 | Grafana 사용자 인터페이스에서 GitHub 인증을 가리키는 데 사용되는 이름입니다. | `GitHub` |
| `icon` | 아니요 | 예 | Grafana 사용자 인터페이스에서 GitHub 인증에 사용되는 아이콘입니다. | `github` |
| `client_id` | 예 | 예 | GitHub OAuth 앱이 제공하는 클라이언트 ID입니다. | |
| `client_secret` | 예 | 예 | GitHub OAuth 앱이 제공하는 클라이언트 시크릿입니다. | |
| `auth_url` | 예 | 예 | GitHub OAuth 공급자의 권한 부여 엔드포인트입니다. | `https://github.com/login/oauth/authorize` |
| `token_url` | 예 | 예 | GitHub OAuth 접근 토큰을 얻는 데 사용되는 엔드포인트입니다. | `https://github.com/login/oauth/access_token` |
| `token_exchange_timeout` | 아니요 | 예 | OAuth 토큰 교환 요청의 타임아웃(초)입니다. `0`으로 설정하거나 설정하지 않으면 기본값은 `15`초입니다. | `15` |
| `api_url` | 예 | 예 | [OpenID UserInfo](https://connect2id.com/products/server/docs/api/userinfo)와 호환되는 GitHub 사용자 정보를 얻는 데 사용되는 엔드포인트입니다. | `https://api.github.com/user` |
| `scopes` | 아니요 | 예 | 쉼표나 공백으로 구분된 GitHub OAuth 스코프의 목록입니다. | `user:email,read:org` |
| `allow_sign_up` | 아니요 | 예 | GitHub 로그인을 통한 새 Grafana 사용자 생성을 허용할지 여부입니다. `false`로 설정하면 기존 Grafana 사용자만 GitHub OAuth로 로그인할 수 있습니다. | `true` |
| `auto_login` | 아니요 | 예 | `true`로 설정하면 사용자가 로그인 화면을 건너뛰고 자동으로 로그인할 수 있습니다. 여러 인증 공급자가 자동 로그인을 사용하도록 설정하면 이 설정은 무시됩니다. | `false` |
| `login_prompt` | 아니요 | 예 | 사용자가 GitHub로 로그인할 때의 사용자 상호 작용 유형을 나타냅니다. 사용 가능한 값은 `login`, `consent`, `select_account`입니다. | |
| `role_attribute_path` | 아니요 | 예 | Grafana 역할 조회에 사용할 [JMESPath](http://jmespath.org/examples.html) 표현식입니다. Grafana는 먼저 UserInfo 엔드포인트에서 얻은 사용자 정보를 사용하여 표현식을 평가합니다. 역할을 찾을 수 없으면 Grafana는 GitHub의 [`/api/user/teams`](https://docs.github.com/en/rest/teams/teams#list-teams-for-the-authenticated-user) 엔드포인트에서 얻은 GitHub 팀에 매핑되는 `groups` 키가 있는 JSON 데이터를 만들고 이 데이터를 사용하여 표현식을 평가합니다. 평가 결과는 유효한 Grafana 역할(`None`, `Viewer`, `Editor`, `Admin` 또는 `GrafanaAdmin`)이어야 합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#org-roles-mapping-example)를 참고하세요. | |
| `role_attribute_strict` | 아니요 | 예 | `role_attribute_path` 또는 `org_mapping`을 사용하여 Grafana 조직 역할을 추출할 수 없는 경우 사용자 로그인을 거부하려면 `true`로 설정합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#org-roles-mapping-example)를 참고하세요. | `false` |
| `org_mapping` | 아니요 | 아니요 | 쉼표나 공백으로 구분된 `<ExternalGitHubTeamName>:<OrgIdOrName>:<Role>` 매핑의 목록입니다. 값은 "모든 사용자"를 의미하는 `*`일 수 있습니다. Role은 선택 사항이며 `None`, `Viewer`, `Editor`, `Admin` 값을 가질 수 있습니다. 외부 조직에서 역할로의 매핑에 대한 자세한 내용은 [조직 역할 매핑 예제](#org-roles-mapping-example)를 참고하세요. | |
| `skip_org_role_sync` | 아니요 | 예 | 사용자 역할의 자동 동기화를 중지하려면 `true`로 설정합니다. | `false` |
| `allow_assign_grafana_admin` | 아니요 | 아니요 | Grafana 서버 관리자 역할의 자동 동기화를 활성화하려면 `true`로 설정합니다. 이 옵션이 `true`로 설정되어 있고 사용자에 대해 `role_attribute_path`를 평가한 결과가 `GrafanaAdmin`이면 Grafana는 사용자에게 서버 관리자 권한과 조직 관리자 역할을 부여합니다. 이 옵션이 `false`로 설정되어 있고 사용자에 대해 `role_attribute_path`를 평가한 결과가 `GrafanaAdmin`이면 Grafana는 사용자에게 조직 관리자 역할만 부여합니다. 사용자 역할 매핑에 대한 자세한 내용은 [역할 매핑 설정하기](#configure-role-mapping)를 참고하세요. | `false` |
| `allowed_organizations` | 아니요 | 예 | 쉼표나 공백으로 구분된 조직의 목록입니다. 로그인하려면 사용자가 하나 이상의 조직의 구성원이어야 합니다. | |
| `allowed_domains` | 아니요 | 예 | 쉼표나 공백으로 구분된 도메인의 목록입니다. 로그인하려면 사용자가 하나 이상의 도메인에 속해야 합니다. | |
| `team_ids` | 아니요 | 예 | 팀 ID의 정수 목록입니다. 설정하면 로그인하려면 사용자가 지정된 팀 중 하나의 구성원이어야 합니다. | |
| `tls_skip_verify_insecure` | 아니요 | 아니요 | `true`로 설정하면 클라이언트는 서버가 제시하는 모든 인증서와 그 인증서의 모든 호스트 이름을 받아들입니다. 이 모드는 SSL/TLS를 중간자 공격에 취약하게 만들므로 *테스트에만 사용해야 합니다*. | `false` |
| `tls_client_cert` | 아니요 | 아니요 | 인증서의 경로입니다. | |
| `tls_client_key` | 아니요 | 아니요 | 키의 경로입니다. | |
| `tls_client_ca` | 아니요 | 아니요 | 신뢰할 수 있는 인증 기관 목록의 경로입니다. | |
| `signout_redirect_url` | 아니요 | 예 | 사용자가 로그아웃한 후 리디렉션할 URL입니다. | |
