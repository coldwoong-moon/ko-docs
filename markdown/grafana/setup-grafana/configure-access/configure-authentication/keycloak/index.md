<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/keycloak/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Keycloak OAuth2 인증 설정하기

Keycloak OAuth2 인증을 사용하면 사용자가 Keycloak 자격 증명으로 Grafana에 로그인할 수 있습니다. 이 가이드에서는 Keycloak을 Grafana의 인증 공급자로 설정하는 방법을 설명합니다.

이 공급자에서 사용할 수 있는 추가 설정 옵션은 [일반 OAuth 인증](../generic-oauth/index.md)을 참고하세요.

!!! note

    Keycloak에서 다른 인증 공급자(Grafana.com 등)와 같은 이메일 주소를 사용하는 경우 사용자가 올바르게 연결되도록 추가 설정을 해야 합니다. 자세한 내용은 [같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기](../index.md#using-the-same-email-address-to-login-with-different-identity-providers) 문서를 참고하세요.

콜백 URL이 올바르게 되려면 `[server]`의 `root_url` 옵션을 설정해야 할 수 있습니다.
예를 들어 프록시 뒤에서 Grafana를 제공하는 경우입니다.

예제 설정:

```ini
[auth.generic_oauth]
enabled = true
name = Keycloak-OAuth
allow_sign_up = true
client_id = YOUR_APP_CLIENT_ID
client_secret = YOUR_APP_CLIENT_SECRET
scopes = openid email profile offline_access roles
email_attribute_path = email
login_attribute_path = username
name_attribute_path = full_name
auth_url = https://<PROVIDER_DOMAIN>/realms/<REALM_NAME>/protocol/openid-connect/auth
token_url = https://<PROVIDER_DOMAIN>/realms/<REALM_NAME>/protocol/openid-connect/token
api_url = https://<PROVIDER_DOMAIN>/realms/<REALM_NAME>/protocol/openid-connect/userinfo
role_attribute_path = contains(roles[*], 'admin') && 'Admin' || contains(roles[*], 'editor') && 'Editor' || 'Viewer'
```

예를 들어 `<PROVIDER_DOMAIN>`은 `keycloak-demo.grafana.org`가 될 수 있고
`<REALM_NAME>`은 `grafana`가 될 수 있습니다.

Keycloak의 `kc_idp_hint` 매개변수를 설정하려면 `kc_idp_hint` 매개변수를 포함하도록 `auth_url` 설정을 변경해야 합니다. 예를 들어 Google ID 공급자를 힌트로 주려면 다음과 같이 합니다.

```ini
auth_url = https://<PROVIDER_DOMAIN>/realms/<REALM_NAME>/protocol/openid-connect/auth?kc_idp_hint=google
```

!!! note

    id_token에 필요한 사용자 정보가 모두 들어 있으면 api_url은 필요하지 않으며, 로그인 과정에 지연을 더할 수 있습니다.
    api_url은 대체 수단으로 사용하거나 사용자의 그룹 멤버십이 150개를 넘는 경우에 유용합니다.

## Keycloak 설정

1. 다음 설정으로 Keycloak에 클라이언트를 만듭니다.

- Client ID: `grafana-oauth`
- Enabled: `ON`
- Client Protocol: `openid-connect`
- Access Type: `confidential`
- Standard Flow Enabled: `ON`
- Implicit Flow Enabled: `OFF`
- Direct Access Grants Enabled: `ON`
- Root URL: `<grafana_root_url>`
- Valid Redirect URIs: `<grafana_root_url>/login/generic_oauth`
- Web Origins: `<grafana_root_url>`
- Admin URL: `<grafana_root_url>`
- Base URL: `<grafana_root_url>`

예를 들어 `<grafana_root_url>`은 `https://play.grafana.org`가 될 수 있습니다.
나열되지 않은 설정 옵션은 기본값으로 두면 됩니다.

2. 클라이언트 스코프 설정에서 *Assigned Default Client Scopes*는 다음과 일치해야 합니다.

```
email
offline_access
profile
roles
```

!!! warning

    이러한 스코프는 `id_token`에 그룹 클레임을 추가하지 않습니다. 그룹 클레임이 없으면 팀 동기화가 작동하지 않습니다. 팀 동기화는 이 문서의 뒷부분에서 다룹니다.

3. 위의 예제 설정에서 역할 매핑이 작동하려면
    다음 역할을 만들어 사용자에게 할당해야 합니다.

```
admin
editor
viewer
```

## 팀 동기화

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/products/cloud/)에서 사용할 수 있습니다.

[팀 동기화](../../configure-team-sync.md)는 ID 공급자의 그룹을 Grafana 팀에 매핑할 수 있는 기능입니다. 이는 사용자의 그룹 멤버십에 따라 특정 대시보드나 폴더에 대한 접근 권한을 부여하려는 경우에 유용합니다.

팀 동기화를 활성화하려면 Keycloak의 클라이언트 설정에 `groups` 매퍼를 추가해야 합니다.
그러면 id_token에 `groups` 클레임이 추가됩니다. 그런 다음 `groups` 클레임을 사용하여 그룹을 Grafana의 팀에 매핑할 수 있습니다.

1. 클라이언트 설정에서 `Mappers`로 이동하여 다음 설정으로 매퍼를 만듭니다.

- Name: `Group Mapper`
- Mapper Type: `Group Membership`
- Token Claim Name: `groups`
- Full group path: `OFF`
- Add to ID token: `ON`
- Add to access token: `OFF`
- Add to userinfo: `ON`

2. Grafana 설정에 다음 옵션을 추가합니다.

```ini
[auth.generic_oauth]
groups_attribute_path = groups
```

따옴표나 콜론 같은 특수 문자가 포함된 중첩 그룹을 사용하는 경우 JMESPath 파서가 무해한 reverse 함수를 수행하게 하여 Grafana가 중첩 그룹을 올바르게 평가하도록 할 수 있습니다. 다음 예제는 `Global`이라는 상위 그룹과 그룹 목록이 들어 있는 중첩 그룹 `department`를 보여 줍니다.

```ini
[auth.generic_oauth]
groups_attribute_path = reverse("Global:department")
```

## 단일 로그아웃 활성화하기

단일 로그아웃을 활성화하려면 Grafana 설정에 다음 옵션을 추가해야 합니다.

```ini
[auth.generic_oauth]
signout_redirect_url = https://<PROVIDER_DOMAIN>/realms/<REALM_NAME>/protocol/openid-connect/logout?post_logout_redirect_uri=https%3A%2F%2F<GRAFANA_DOMAIN>%2Flogin
```

예를 들어 `<PROVIDER_DOMAIN>`은 `keycloak-demo.grafana.org`,
`<REALM_NAME>`은 `grafana`, `<GRAFANA_DOMAIN>`은 `play.grafana.org`가 될 수 있습니다.

!!! note

    Grafana는 단일 로그아웃에 ID 토큰 힌트를 지원합니다. Grafana는 인증 방법으로 OAuth를 감지하면 로그아웃 요청에 `id_token_hint` 매개변수를 자동으로 추가합니다.

## Grafana 관리자 할당 허용하기

Grafana가 받은 애플리케이션 역할이 `GrafanaAdmin`이면 Grafana는 사용자에게 서버 관리자 권한을 부여합니다.

이는 일부 사용자에게 서버 관리자 권한을 부여하려는 경우에 유용합니다.
Grafana는 또한 사용자에게 기본 조직의 `Admin` 역할을 할당합니다.

```ini
role_attribute_path = contains(roles[*], 'grafanaadmin') && 'GrafanaAdmin' || contains(roles[*], 'admin') && 'Admin' || contains(roles[*], 'editor') && 'Editor' || 'Viewer'
allow_assign_grafana_admin = true
```

### 새로 고침 토큰 설정하기

사용자가 OAuth 공급자를 사용하여 로그인하면 Grafana는 접근 토큰이 만료되지 않았는지 확인합니다. 접근 토큰이 만료되면 Grafana는 제공된 새로 고침 토큰(있는 경우)을 사용하여 새 접근 토큰을 얻습니다.

Grafana는 새로 고침 토큰을 사용하여 사용자가 다시 로그인하지 않아도 새 접근 토큰을 얻습니다. 새로 고침 토큰이 없으면 Grafana는 접근 토큰이 만료된 후 사용자를 시스템에서 로그아웃시킵니다.

Keycloak에서 새로 고침 토큰을 활성화하려면 다음을 수행합니다.

1. `[auth.generic_oauth]`의 `scopes`에 `offline_access`를 추가합니다.

1. `[auth.generic_oauth]` 설정에 `use_refresh_token = true`를 추가합니다.
