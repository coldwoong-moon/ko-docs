<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/admin/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 관리자 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 요구 사항

**관리자 API 엔드포인트를 사용하려면 기본 인증을 사용해야 하며, Grafana 사용자에게 Grafana 서버 관리자 권한이 있어야 합니다**. Grafana에 기본으로 프로비저닝되는 `admin` 사용자는 이 API 엔드포인트를 사용할 권한이 있습니다.

서비스 계정 토큰으로는 관리자 HTTP API에 인증할 수 없습니다. 서비스 계정은 하나의 조직과 하나의 조직 역할로 제한되며, [Grafana 서버 관리자 권한](../../../../administration/roles-and-permissions/index.md#grafana-server-administrators)을 부여할 수 없습니다.

Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 설정 가져오기

`GET /api/admin/settings`

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ------------- | ----------------------------------------------------------------------------------- |
| settings:read | settings:\*_<br>settings:auth.saml:_<br>settings:auth.saml:enabled(프로퍼티 수준) |

**요청 예**:

```http
GET /api/admin/settings
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "DEFAULT": {
    "app_mode":"production"
  },
  "analytics": {
    "google_analytics_ua_id":"",
    "reporting_enabled":"false"
  },
  "auth.anonymous":{
    "enabled":"true",
    "org_name":"Main Org.",
    "org_role":"Viewer"
  },
  "auth.basic":{
    "enabled":"false"
  },
  "auth.github":{
    "allow_sign_up":"false",
    "allowed_domains":"",
    "allowed_organizations":"",
    "api_url":"https://api.github.com/user",
    "auth_url":"https://github.com/login/oauth/authorize",
    "client_id":"some_id",
    "client_secret":"************",
    "enabled":"false",
    "scopes":"user:email,read:org",
    "team_ids":"",
    "token_url":"https://github.com/login/oauth/access_token"
  },
  "auth.google":{
    "allow_sign_up":"false","allowed_domains":"",
    "api_url":"https://www.googleapis.com/oauth2/v1/userinfo",
    "auth_url":"https://accounts.google.com/o/oauth2/auth",
    "client_id":"some_client_id",
    "client_secret":"************",
    "enabled":"false",
    "scopes":"https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email",
    "token_url":"https://accounts.google.com/o/oauth2/token"
  },
  "auth.ldap":{
    "config_file":"/etc/grafana/ldap.toml",
    "enabled":"false"
  },
  "auth.proxy":{
    "auto_sign_up":"true",
    "enabled":"false",
    "header_name":"X-WEBAUTH-USER",
    "header_property":"username"
  },
  "dashboards.json":{
    "enabled":"false",
    "path":"/var/lib/grafana/dashboards"
  },
  "database":{
    "host":"127.0.0.1:0000",
    "name":"grafana",
    "password":"************",
    "path":"grafana.db",
    "ssl_mode":"disable",
    "type":"sqlite3",
    "user":"root"
  },
  "emails":{
    "templates_pattern":"emails/*.html, emails/*.txt",
    "welcome_email_on_sign_up":"false",
    "content_types":"text/html"
  },
  "log":{
    "buffer_len":"10000",
    "level":"Info",
    "mode":"file"
  },
  "log.console":{
    "level":""
  },
  "log.file":{
    "daily_rotate":"true",
    "file_name":"",
    "level":"",
    "log_rotate":"true",
    "max_days":"7",
    "max_lines":"1000000",
    "max_lines_shift":"28",
    "max_size_shift":""
  },
  "paths":{
    "data":"/tsdb/grafana",
    "logs":"/logs/apps/grafana"},
    "security":{
    "admin_password":"************",
    "admin_user":"admin",
    "cookie_remember_name":"grafana_remember",
    "cookie_username":"grafana_user",
    "disable_gravatar":"false",
    "login_remember_days":"7",
    "secret_key":"************"
  },
  "server":{
    "cert_file":"",
    "cert_key":"",
    "certs_watch_interval": "0s",
    "domain":"mygraf.com",
    "enable_gzip":"true",
    "enforce_domain":"false",
    "http_addr":"127.0.0.1",
    "http_port":"0000",
    "protocol":"http",
    "root_url":"%(protocol)s://%(domain)s:%(http_port)s/",
    "router_logging":"true",
    "data_proxy_logging":"true",
    "static_root_path":"public"
  },
  "session":{
    "cookie_name":"grafana_sess",
    "cookie_secure":"false",
    "gc_interval_time":"",
    "provider":"file",
    "provider_config":"sessions",
    "session_life_time":"86400"
  },
  "smtp":{
    "cert_file":"",
    "enabled":"false",
    "from_address":"admin@grafana.localhost",
    "from_name":"Grafana",
    "ehlo_identity":"dashboard.example.com",
    "host":"localhost:25",
    "key_file":"",
    "password":"************",
    "skip_verify":"false",
    "user":""
  },
  "users":{
    "allow_org_create":"true",
    "allow_sign_up":"false",
    "auto_assign_org":"true",
    "auto_assign_org_role":"Viewer"
  }
}
```

## 설정 업데이트하기

`PUT /api/admin/settings`

!!! note

    Grafana Enterprise v8.0 이상에서 사용할 수 있습니다.

데이터베이스 설정을 업데이트하거나 제거하고 다시 로드합니다. `updates`와 `removals` 중 하나 또는 둘 다를 제공해야 합니다.

이 엔드포인트는 `auth.saml` 설정의 변경만 지원합니다.

이 엔드포인트는 Grafana의 설정 테이블에 기록하며, 이 테이블의 값은 `removals`로 제거할 때까지 구성 파일, 환경 변수, 명령줄 인수를 재정의합니다. Grafana는 저장된 값이 적용되고 있다는 표시를 하지 않으므로, 구성 파일을 편집하여 자격 증명을 교체해도 아무런 알림 없이 이전 값이 계속 사용됩니다. SSO 설정 API, 사용자 인터페이스, Terraform은 다른 테이블에 기록합니다. SAML의 경우 `DELETE /api/v1/sso-settings/saml`이 두 테이블을 모두 비웁니다. [저장된 설정 확인하기](../../../../setup-grafana/configure-grafana/settings-updates-at-runtime/index.md#check-for-stored-settings)를 참고하세요.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| -------------- | ----------------------------------------------------------------------------------- |
| settings:write | settings:\*_<br>settings:auth.saml:_<br>settings:auth.saml:enabled(프로퍼티 수준) |

**요청 예:**

```http
PUT /api/admin/settings
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "updates": {
    "auth.saml": {
      "enabled": "true"
    }
  },
  "removals": {
    "auth.saml": ["single_logout"]
  },
}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 32

{
  "message":"Settings updated"
}
```

상태 코드:

- **200** - 정상
- **400** - 잘못된 요청
- **401** - 인증되지 않음
- **403** - 금지됨
- **500** - 내부 서버 오류

## Grafana 통계

`GET /api/admin/stats`

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ----------------- | ----- |
| server.stats:read | n/a |

**요청 예**:

```http
GET /api/admin/stats
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "users":2,
  "orgs":1,
  "dashboards":4,
  "snapshots":2,
  "tags":6,
  "datasources":1,
  "playlists":1,
  "stars":2,
  "alerts":2,
  "activeUsers":1
}
```

## Grafana 사용 보고서 미리 보기

`GET /api/admin/usage-report-preview`

공급업체에 보낼 사용 보고서를 미리 봅니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

**요청 예**:

```http
GET /api/admin/usage-report-preview
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"version": "8_4_0",
	"metrics": {
		"stats.active_admins.count": 1,
		"stats.active_editors.count": 1,
		"stats.active_sessions.count": 0,
		"stats.active_users.count": 2,
		"stats.active_viewers.count": 0,
		"stats.admins.count": 1,
		"stats.alert_rules.count": 0,
		"stats.alerting.ds.other.count": 0,
		"stats.alerts.count": 5,
		"stats.annotations.count": 6,
		"stats.api_keys.count": 1
  }
}
```

## 전역 사용자

`POST /api/admin/users`

새 사용자를 만듭니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ------------ | ----- |
| users:create | n/a |

**요청 예**:

```http
POST /api/admin/users HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "name":"User",
  "email":"user@graf.com",
  "login":"user",
  "password":"userpassword",
  "OrgId": 1
}
```

`OrgId`는 선택적 매개변수이며, [auto_assign_org](../../../../setup-grafana/configure-grafana/index.md#auto-assign-org)가 `true`로 설정된 경우 새 사용자를 다른 조직에 할당하는 데 사용할 수 있습니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"id":5,"message":"User created"}
```

## 사용자의 비밀번호

`PUT /api/admin/users/:id/password`

특정 사용자의 비밀번호를 변경합니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | --------------- |
| users.password:write | global.users:\* |

**요청 예**:

```http
PUT /api/admin/users/2/password HTTP/1.1
Accept: application/json
Content-Type: application/json

{"password":"userpassword"}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message": "User password updated"}
```

## 권한

`PUT /api/admin/users/:id/permissions`

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ----------------------- | --------------- |
| users.permissions:write | global.users:\* |

**요청 예**:

```http
PUT /api/admin/users/2/permissions HTTP/1.1
Accept: application/json
Content-Type: application/json

{"isGrafanaAdmin": true}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message": "User permissions updated"}
```

## 전역 사용자 삭제하기

`DELETE /api/admin/users/:id`

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ------------ | --------------- |
| users:delete | global.users:\* |

**요청 예**:

```http
DELETE /api/admin/users/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message": "User deleted"}
```

## 사용자의 인증 토큰

`GET /api/admin/users/:id/auth-tokens`

사용자가 현재 로그인해 있는 모든 인증 토큰(기기)의 목록을 반환합니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | --------------- |
| users.authtoken:read | global.users:\* |

**요청 예**:

```http
GET /api/admin/users/1/auth-tokens HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
  {
    "id": 361,
    "isActive": false,
    "clientIp": "127.0.0.1",
    "browser": "Chrome",
    "browserVersion": "72.0",
    "os": "Linux",
    "osVersion": "",
    "device": "Other",
    "createdAt": "2019-03-05T21:22:54+01:00",
    "seenAt": "2019-03-06T19:41:06+01:00"
  },
  {
    "id": 364,
    "isActive": false,
    "clientIp": "127.0.0.1",
    "browser": "Mobile Safari",
    "browserVersion": "11.0",
    "os": "iOS",
    "osVersion": "11.0",
    "device": "iPhone",
    "createdAt": "2019-03-06T19:41:19+01:00",
    "seenAt": "2019-03-06T19:41:21+01:00"
  }
]
```

## 사용자의 인증 토큰 폐기하기

`POST /api/admin/users/:id/revoke-auth-token`

사용자의 지정한 인증 토큰(기기)을 폐기합니다. 발급된 인증 토큰(기기)의 사용자는 더 이상 로그인 상태가 아니며
다음 활동 시 다시 인증해야 합니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| --------------------- | --------------- |
| users.authtoken:write | global.users:\* |

**요청 예**:

```http
POST /api/admin/users/1/revoke-auth-token HTTP/1.1
Accept: application/json
Content-Type: application/json

{
  "authTokenId": 364
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message": "User auth token revoked"
}
```

## 사용자 로그아웃하기

`POST /api/admin/users/:id/logout`

사용자 로그아웃은 사용자의 모든 인증 토큰(기기)을 폐기합니다. 발급된 인증 토큰(기기)의 사용자는 더 이상 로그인 상태가 아니며
다음 활동 시 다시 인증해야 합니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) |
| ------------ | --------------- |
| users.logout | global.users:\* |

**요청 예**:

```http
POST /api/admin/users/1/logout HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message": "User auth token revoked"
}
```

## 프로비저닝 설정 다시 로드하기

`POST /api/admin/provisioning/dashboards/reload`

`POST /api/admin/provisioning/datasources/reload`

`POST /api/admin/provisioning/plugins/reload`

`POST /api/admin/provisioning/access-control/reload`

`POST /api/admin/provisioning/alerting/reload`

지정한 유형의 프로비저닝 구성 파일을 다시 로드하고 엔터티를 다시 프로비저닝합니다. 새로 프로비저닝된 엔터티가
데이터베이스에 저장될 때까지 반환하지 않습니다. 대시보드의 경우 대시보드 파일의 변경 사항 폴링을 중지한 다음,
반환 후 새 설정으로 다시 시작합니다.

**필요한 권한**

기본 인증(사용자 이름과 비밀번호)에서만 작동합니다. 자세한 내용은 [요구 사항](#requirements)을 참고하세요.

| 작업(Action) | 범위(Scope) | 프로비저닝 엔터티 |
| ------------------- | -------------------------- | ---------------- |
| provisioning:reload | provisioners:accesscontrol | accesscontrol |
| provisioning:reload | provisioners:dashboards | dashboards |
| provisioning:reload | provisioners:datasources | datasources |
| provisioning:reload | provisioners:plugins | plugins |
| provisioning:reload | provisioners:alerting | alerting |

**요청 예**:

```http
POST /api/admin/provisioning/dashboards/reload HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message": "Dashboards config reloaded"
}
```

## LDAP 설정 다시 로드하기

**이 엔드포인트는 관리자 API에서 제거되었습니다. Grafana 12.4.0부터 SSO 설정이 데이터베이스 또는 .toml 파일에서 LDAP 설정을 자동으로 다시 로드합니다.**

`POST /api/admin/ldap/reload`

**응답 예**:

```http
HTTP/1.1 410
Content-Type: application/json

{"message":"This endpoint has been removed. LDAP configuration is now loaded from SSO settings."}
```

## 데이터 암호화 키 교체하기

`POST /api/admin/encryption/rotate-data-keys`

데이터 암호화 키를 [교체합니다](../../../../setup-grafana/configure-security/configure-database-encryption/index.md#rotate-data-keys).

**요청 예**:

```http
POST /api/admin/encryption/rotate-data-keys HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 204
Content-Type: application/json
```

## 데이터 암호화 키 다시 암호화하기

`POST /api/admin/encryption/reencrypt-data-keys`

데이터 암호화 키를 [다시 암호화합니다](../../../../setup-grafana/configure-security/configure-database-encryption/index.md#re-encrypt-data-keys).

**요청 예**:

```http
POST /api/admin/encryption/reencrypt-data-keys HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 204
Content-Type: application/json
```

## 비밀 다시 암호화하기

`POST /api/admin/encryption/reencrypt-secrets`

비밀을 [다시 암호화합니다](../../../../setup-grafana/configure-security/configure-database-encryption/index.md#re-encrypt-secrets).

**요청 예**:

```http
POST /api/admin/encryption/reencrypt-secrets HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 204
Content-Type: application/json
```

## 비밀 롤백하기

`POST /api/admin/encryption/rollback-secrets`

비밀을 [롤백합니다](../../../../setup-grafana/configure-security/configure-database-encryption/index.md#roll-back-secrets).

**요청 예**:

```http
POST /api/admin/encryption/rollback-secrets HTTP/1.1
Accept: application/json
Content-Type: application/json
```

**응답 예**:

```http
HTTP/1.1 204
Content-Type: application/json
```
