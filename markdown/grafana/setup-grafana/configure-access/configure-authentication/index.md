<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 인증 설정하기

Grafana는 사용자를 인증하는 여러 가지 방법을 제공합니다. 일부 인증 통합에서는 사용자 권한과 조직 멤버십도 동기화할 수 있습니다.

다음 표는 지원되는 모든 인증 방법과 각 방법에서 사용할 수 있는 기능을 보여 줍니다. [팀 동기화](../configure-team-sync.md), [활성 동기화](enhanced-ldap/index.md#active-ldap-synchronization), [SAML](saml/index.md)은 Grafana Enterprise와 Grafana Cloud에서 사용할 수 있습니다. Grafana 오픈 소스에서는 사용할 수 없습니다.

| 인증 방법 | 다중 조직 매핑 | 동기화 강제 | 역할 매핑 | Grafana 관리자 매핑 | 팀 동기화 | 허용된 그룹 | 활성 동기화 | 조직 역할 동기화 건너뛰기 | 자동 로그인 | 단일 로그아웃 | SCIM 지원 |
| :----------------------------------- | :---------------- | :----------- | :----------- | :-------------------- | :-------- | :------------- | :---------- | :---------------- | :--------- | :------------ | :----------- |
| [익명 접근](anonymous-auth/index.md) | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 |
| [인증 프록시](auth-proxy/index.md) | 아니요 | 예 | 예 | 아니요 | 예 | 아니요 | 해당 없음 | 아니요 | 해당 없음 | 해당 없음 | 해당 없음 |
| [Entra ID OAuth](entraid/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [기본 인증](grafana/index.md) | 예 | 해당 없음 | 예 | 예 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 |
| [일반 OAuth](generic-oauth/index.md) | 예 | 예 | 예 | 예 | 예 | 아니요 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [GitHub OAuth](github/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [GitLab OAuth](gitlab/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [Google OAuth](google/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [Grafana.com OAuth](grafana-cloud/index.md) | 아니요 | 아니요 | 예 | 아니요 | 해당 없음 | 해당 없음 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [Okta OAuth](okta/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 해당 없음 |
| [SAML](saml/index.md)(Enterprise 및 Cloud) | 예 | 예 | 예 | 예 | 예 | 예 | 해당 없음 | 예 | 예 | 예 | 예 |
| [LDAP](ldap/index.md) | 예 | 예 | 예 | 예 | 예 | 예 | 예 | 아니요 | 해당 없음 | 해당 없음 | 해당 없음 |
| [JWT 프록시](jwt/index.md) | 아니요 | 예 | 예 | 예 | 아니요 | 아니요 | 해당 없음 | 아니요 | 해당 없음 | 해당 없음 | 해당 없음 |

필드 설명:

**다중 조직 매핑:** 사용자를 여러 조직에 추가하고 역할을 매핑할 수 있음

**동기화 강제:** ID 공급자가 제공한 정보가 비어 있을 때 통합이 해당 사용자 필드 설정을 건너뛰는지, 아니면 기본값을 강제하는지 여부.

**역할 매핑:** 기본 조직에서 사용자의 역할을 매핑할 수 있음

**Grafana 관리자 매핑:** 기본 조직에서 사용자의 관리자 역할을 매핑할 수 있음

**팀 동기화:** IdP에 사전 정의된 그룹/팀에서 팀을 동기화할 수 있음

**허용된 그룹:** 특정 그룹의 구성원만 로그인하도록 허용함

**활성 동기화:** 사용자가 로그인하지 않아도 팀에 추가하고 프로필을 업데이트함

**조직 역할 동기화 건너뛰기:** 사용자의 조직 역할을 수정하고 이를 IdP에 다시 동기화하지 않을 수 있음

**자동 로그인:** 사용자가 로그인하지 않은 경우 자동으로 공급자 로그인 페이지로 리디렉션함 \* OAuth의 경우 설정된 유일한 공급자일 때만 작동함

**단일 로그아웃:** Grafana에서 로그아웃하면 공급자 세션에서도 로그아웃됨

**SCIM 지원:** SCIM 프로비저닝 지원. 지원되는 ID 공급자는 Entra ID와 Okta입니다.

## 여러 ID 공급자 설정하기

Grafana에서는 둘 이상의 인증 공급자를 설정할 수 있지만 같은 유형의 인증 공급자를 두 번 설정할 수는 없습니다.
예를 들어 [SAML](saml/index.md)(Enterprise 및 Cloud)과 [일반 OAuth](generic-oauth/index.md)를 함께 설정할 수 있지만 서로 다른 [일반 OAuth](generic-oauth/index.md) 설정을 두 개 가질 수는 없습니다.

> 참고: Grafana는 여러 ID 공급자가 같은 사용자를 확인하는 것을 지원하지 않습니다. 서로 다른 공급자 사이에 사용자 계정이 겹치지 않는지 확인하세요.

같은 유형의 ID 공급자가 여러 개 있는 시나리오에서는 다음과 같은 옵션이 있습니다.

- 각각 특정 ID 공급자로 설정된 서로 다른 Grafana 인스턴스를 사용합니다.
- ID 공급자가 계정 연합을 지원하는지 확인합니다. 지원하는 경우 한 번만 설정하고 ID 공급자가 다른 공급자의 계정을 연합하게 할 수 있습니다.
- ID 공급자가 SAML을 지원하면 [일반 OAuth](generic-oauth/index.md) 하나와 [SAML](saml/index.md)(Enterprise 및 Cloud) 하나를 설정할 수 있습니다.

## 같은 이메일 주소로 서로 다른 ID 공급자에 로그인하기

사용자가 여러 ID 공급자(예: Grafana.Com OAuth와 Google OAuth)에서 같은 이메일 주소를 사용하려는 경우 이메일 주소를 사용자의 고유 식별자로 사용하도록 Grafana를 설정할 수 있습니다. 이렇게 하려면 기본적으로 비활성화되어 있는 `oauth_allow_insecure_email_lookup` 옵션을 활성화합니다. 자세한 내용은 [이메일 조회 활성화하기](#enable-email-lookup) 섹션을 참고하세요.

이 옵션을 활성화하면 Grafana 인스턴스의 보안이 약해질 수 있습니다. 이 옵션을 활성화하는 경우 무단 접근을 막기 위해 `Allowed organization`, `Allowed groups`, `Allowed domains` 설정이 올바르게 구성되어 있는지 확인하세요.

## 다중 인증(MFA/2FA)

Grafana와 Grafana Cloud 포털에는 현재 다중 인증(MFA)에 대한 내장 지원이 포함되어 있지 않습니다.

Okta, Entra ID, Google Workspace처럼 MFA를 지원하는 외부 ID 공급자(IdP)를 통합할 것을 강력히 권장합니다. 외부 IdP를 사용하도록 Grafana 인스턴스를 설정하면 MFA를 활용하여 계정과 리소스를 효과적으로 보호할 수 있습니다.

## 로그인과 수명이 짧은 토큰

> 다음 내용은 Grafana 기본 인증, LDAP(인증 프록시 없음) 또는 OAuth 통합을 사용하는 경우에 적용됩니다.

Grafana는 수명이 짧은 토큰을 사용하여 인증된 사용자를 검증합니다.

다음 매개변수를 설정할 수 있습니다.

- `token_rotation_interval_minutes`: 활성 상태의 인증된 사용자에 대한 토큰 순환 간격을 지정합니다.
- `login_maximum_lifetime_duration`: 사용자가 다시 인증하라는 요청을 받기 전까지 인증된 상태로 유지되는 기간을 지정합니다.
- `login_maximum_inactive_lifetime_duration`: 비활성 상태의 인증된 사용자가 로그인된 상태로 유지되는 기간을 지정합니다.
    - 사용자는 Grafana 창을 닫고 `now + login_maximum_inactive_lifetime_duration` 전에 돌아와 세션을 계속할 수 있습니다.

### 강제 로그아웃

특정 상황에서는 세션이 자연스럽게 만료되기 전에 사용자가 다시 인증하도록 해야 할 수 있습니다. Grafana는 관리자의 세션 해지를 표준 기능으로 제공하지 않지만, 사용자를 강제로 로그아웃시켜야 하는 경우 다음과 같은 해결 방법이 있습니다.

- 데이터베이스에서 사용자의 토큰 `user_auth_token`을 삭제합니다. 이 방법에는 데이터베이스 접근이 필요하므로 Grafana Cloud 고객은 사용할 수 없습니다.
- `login_maximum_lifetime_duration`을 1분으로 설정하고 로그아웃이 적용될 때까지 기다린 다음(보통 10분 이내에 실행됩니다) `login_maximum_lifetime_duration`을 원래 값으로 되돌립니다.

사용 사례는 다음과 같습니다.

- SSO 마이그레이션: 새 IdP/권한을 적용하기 위해 재인증을 강제합니다.
- 보안 사고: 자격 증명 손상에 즉시 대응합니다.
- 권한 변경: 역할 변경이 즉시 적용되도록 합니다.
- 직원 퇴사: 세션 만료를 기다리지 않고 접근 권한을 취소합니다.

## SSO를 사용할 때의 세션 처리

SSO(싱글 사인온) 인증 방법을 사용할 때 Grafana는 설정에 따라 세션을 다르게 처리합니다.

### OAuth/OpenID Connect

- 새로 고침 토큰을 사용하지 않는 경우(기본값):
    - Grafana는 최대 `login_maximum_lifetime_duration`(기본값: 30일) 동안 유효한 세션을 만듭니다.
    - 이 기간 동안에는 사용자가 IdP에서 접근 권한을 잃더라도 세션이 유효하게 유지됩니다.
- 새로 고침 토큰을 활성화한 경우:
    - 사용자는 JWT 새로 고침 토큰을 받습니다. JWT가 만료되어 새로 고침 토큰으로 새 토큰을 얻을 때 Grafana는 IdP에서 접근 권한을 다시 검증합니다.
    - 사용자가 필수 그룹에서 제거되었거나 접근 권한이 취소되었으면 새로 고침이 실패하고 세션이 무효화됩니다.

### SAML

- SAML 인증에 성공하면 Grafana는 기본 세션 수명으로 세션을 만듭니다.
- SAML 단일 로그아웃(SLO)이 올바르게 설정되어 있으면 IdP 측에서 사용자의 접근 권한이 취소될 때 세션이 해지됩니다.
- SAML 단일 로그아웃(SLO)이 올바르게 설정되어 있으면 IdP 측에서 사용자의 접근 권한이 취소될 때 세션이 해지됩니다. SAML과 SLO 설정에 대한 자세한 내용은 [SAML 설정 문서](saml/index.md#configure-single-logout)를 참고하세요.

## 설정

예:

```bash
[auth]

# Login cookie name
login_cookie_name = grafana_session

# The maximum lifetime (duration) an authenticated user can be inactive before being required to login at next visit. Default is 7 days (7d). This setting should be expressed as a duration, e.g. 5m (minutes), 6h (hours), 10d (days), 2w (weeks), 1M (month). The lifetime resets at each successful token rotation (token_rotation_interval_minutes).
login_maximum_inactive_lifetime_duration =

# The maximum lifetime (duration) an authenticated user can be logged in since login time before being required to login. Default is 30 days (30d). This setting should be expressed as a duration, e.g. 5m (minutes), 6h (hours), 10d (days), 2w (weeks), 1M (month).
login_maximum_lifetime_duration =

# How often should auth tokens be rotated for authenticated users when being active. The default is every 10 minutes.
token_rotation_interval_minutes = 10

# The maximum lifetime (seconds) an API key can be used. If it is set all the API keys should have limited lifetime that is lower than this value.
api_key_max_seconds_to_live = -1

# Enforce user lookup based on email instead of the unique ID provided by the IdP.
oauth_allow_insecure_email_lookup = false
```

## 확장 인증 설정

### 이메일 조회 활성화하기

기본적으로 Grafana는 ID 공급자(IdP)가 제공하는 고유 ID로 사용자를 식별합니다.
하지만 다음과 같은 특정 경우에는 이메일로 사용자를 조회하는 것이 적절한 선택일 수 있습니다.

- ID 공급자가 단일 테넌트 설정인 경우.
- IdP가 고유하고 검증되었으며 편집할 수 없는 이메일을 제공하는 경우.
- 인프라가 보안을 손상시키지 않고 이메일 기반 식별을 허용하는 경우.

**중요 참고**: 이메일 기반 사용자 조회를 허용하도록 Grafana를 설정할 수 있지만, 잠재적인 보안 위험 때문에 대부분의 경우 이 접근 방식을 사용하지 않을 것을 강력히 권장합니다.
그래도 진행하기로 선택한 경우 다음 설정을 적용하여 이메일 조회를 활성화할 수 있습니다.

```bash
[auth]
oauth_allow_insecure_email_lookup = true
```

API를 사용하여 이메일 조회를 활성화할 수도 있습니다.

!!! note

    Grafana v10.4부터 [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](../../../introduction/grafana-cloud.md)에서 사용할 수 있습니다.

```
curl --request PUT \
  --url http://{slug}.grafana.com/api/admin/settings \
  --header 'Authorization: Bearer glsa_yourserviceaccounttoken' \
  --header 'Content-Type: application/json' \
  --data '{ "updates": { "auth": { "oauth_allow_insecure_email_lookup": "true" }}}'
```

마지막으로 UI에서 **Administration -> Authentication -> Auth settings**로 이동하여 활성화할 수도 있습니다.

### 자동 OAuth 로그인

로그인 화면을 건너뛰고 특정 OAuth 공급자로 자동으로 로그인을 시도하려면 true로 설정합니다.
여러 인증 공급자가 자동 로그인을 사용하도록 설정되어 있으면 이 설정은 무시됩니다.
기본값은 `false`입니다.

```bash
[auth.generic_oauth]
auto_login = true
```

### 자동 로그인 피하기

`disableAutoLogin=true` URL 매개변수를 사용하면 잘못된 설정 변경으로 정상적인 로그인이 되지 않는 상황에서 사용자가 자동 로그인 기능을 우회할 수 있습니다.
이 기능은 잘못된 설정의 문제를 해결하고 수정하기 위해 로그인 화면에 접근해야 할 때 특히 유용합니다.

#### 사용 방법

1. Grafana URL에 `disableAutoLogin=true`를 쿼리 매개변수로 추가합니다.
    - 예: `grafana.example.net/login?disableAutoLogin=true` 또는 `grafana.example.net/login?disableAutoLogin`
1. 그러면 자동 로그인 메커니즘을 우회하여 표준 로그인 화면으로 리디렉션됩니다.
1. 설정 문제를 수정하고 로그인 설정을 테스트합니다.

이 기능은 OAuth와 SAML 모두에서 사용할 수 있습니다. 문제를 해결한 후 자동 로그인 기능을 다시 활성화하려면 매개변수를 제거하거나 설정을 되돌리세요.

### 로그아웃 메뉴 숨기기

로그아웃 메뉴 링크를 숨기려면 아래에 설명된 옵션을 true로 설정합니다. 인증 프록시나 JWT 인증을 사용하는 경우에 유용합니다.

```bash
[auth]
disable_signout_menu = true
```

### 로그아웃 후 URL 리디렉션

Grafana에서 로그아웃한 후 사용자를 리디렉션할 URL입니다. 예를 들어 OAuth 공급자에서도 로그아웃하도록 하는 데 사용할 수 있습니다.

일반 OAuth의 예:

```bash
[auth.generic_oauth]
signout_redirect_url =
```

### 원격 로그아웃

프로필 페이지 아래쪽에서 로그인 세션을 제거하여 다른 장치에서 로그아웃할 수 있습니다.
Grafana 관리자 사용자라면 Server Admin / Edit User 뷰에서 모든 사용자에 대해 같은 작업을 할 수 있습니다.

### 보호된 역할

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](../../../introduction/grafana-cloud.md)에서 사용할 수 있습니다.

기본적으로 인증 공급자를 설정하면 Grafana는 기존 사용자를 새 인증 체계로 편입합니다. 예를 들어 로그인이 `jsmith@example.com`인 사용자를 기본 인증으로 만든 다음 `jsmith@example.com`이 계정으로 있는 SAML 인증을 설정하면, 그 사용자가 SAML로 로그인할 때 인증 유형이 SAML로 변경됩니다.

`protected_roles` 프로퍼티를 사용하여 특정 역할에 대해 이러한 사용자 편입을 비활성화할 수 있습니다.

```bash
[auth.security]
protected_roles = server_admins org_admins
```

`protected_roles`의 값은 보호할 역할을 공백으로 구분한 목록이어야 합니다. 유효한 역할은 `viewers`, `editors`, `org_admins`, `server_admins`, `all`(다른 역할의 상위 집합)입니다.
