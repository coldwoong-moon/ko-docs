<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/licensing/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Enterprise 라이선스 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

라이선스는 Grafana Enterprise에서만 사용할 수 있습니다. [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에 대해 자세히 알아보세요.

!!! caution

    서비스 계정 토큰으로는 라이선스 HTTP API에 인증할 수 없습니다.
    서비스 계정은 하나의 조직과 하나의 조직 역할로 제한됩니다.
    서비스 계정에는 [Grafana 서버 관리자 권한](../../../../administration/roles-and-permissions/index.md#grafana-server-administrators)을 부여할 수 없습니다.

    이 API 엔드포인트를 사용하려면 기본 인증을 사용해야 하며, Grafana 사용자에게 Grafana 서버 관리자 권한이 있어야 합니다.

    Grafana에 기본으로 프로비저닝되는 `admin` 사용자는 이 API 엔드포인트를 사용할 권한이 있습니다.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 라이선스 사용 가능 여부 확인하기

> **참고:** Grafana Enterprise v7.4 이상에서 사용할 수 있습니다.

`GET /api/licensing/check`

유효한 라이선스를 사용할 수 있는지 확인합니다.

**필요한 권한**

설명은 [소개](#enterprise-license-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------- | ----- |
| licensing:read | n/a |

### 예제

**요청 예:**

```http
GET /api/licensing/check
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 4

true
```

상태 코드:

- **200** - 정상

## 라이선스 추가하기

!!! note

    Grafana Enterprise v7.4 이상에서 사용할 수 있습니다.

`POST /api/licensing/token`

Grafana 인스턴스에 라이선스를 적용합니다.

**필요한 권한**

설명은 [소개](#enterprise-license-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| --------------- | ----- |
| licensing:write | n/a |

### 예제

**요청 예:**

```http
POST /licensing/token
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0aGlzIjoiaXMiLCJub3QiOiJhIiwidmFsaWQiOiJsaWNlbnNlIn0.bxDzxIoJlYMwiEYKYT_l2s42z0Y30tY-6KKoyz9RuLE"}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 357

{
"status":0,
"jti":"",
"iss":"",
"sub":"",
"iat":0,
"exp":0,
"nbf":0,
"lexp":0,
"lid":"",
"limit_by":"",
"included_users":0,
"lic_exp_warn_days":0,
"tok_exp_warn_days":0,
"update_days":0,
"prod":null,
"company":"",
"account":"",
"slug":"",
"usage_billing":false,
"max_concurrent_user_sessions":0,
"details_url":"",
"trial":false,
"trial_exp":0,
"anonymousRatio":0
}

```

응답은 JSON 데이터이며, 특정 값은 의도적으로 표시하지 않았습니다.
사용 가능한 필드는 사전 통지 없이 언제든지 변경될 수 있습니다. API를 사용하여 라이선스 상태를 확인하는 방법은 [라이선스 사용 가능 여부 확인하기](#check-license-availability)를 참고하세요.

상태 코드:

- **200** - 정상
- **400** - 잘못된 요청
- **500** - 내부 서버 오류(자세한 내용은 서버 로그 참고)

## 라이선스 강제 새로 고침을 수동으로 수행하기

!!! note

    Grafana Enterprise v7.4 이상에서 사용할 수 있습니다.

`POST /api/licensing/token/renew`

라이선스 발급자에게 새 토큰을 수동으로 요청합니다.

**필요한 권한**

설명은 [소개](#enterprise-license-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| --------------- | ----- |
| licensing:write | n/a |

### 예제

**요청 예:**

```http
POST /api/licensing/token/renew
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 357

{
  "jti":"2",
  "iss":"https://grafana.com",
  "sub":"https://play.grafana.org/"
  "lid":"1",
  "included_users":15,
  "lic_exp_warn_days":30,
  "tok_exp_warn_days":2,
  "update_days":1,
  "prod":["grafana-enterprise"],
  "company":"Grafana Labs"
}
```

응답은 디버깅 용도로 제공되는 JSON 데이터입니다.
사용 가능한 필드는 사전 통지 없이 언제든지 변경될 수 있습니다.

상태 코드:

- **200** - 정상
- **401** - 인증되지 않음
- **403** - 접근 거부됨

## 데이터베이스에서 라이선스 제거하기

!!! note

    Grafana Enterprise v7.4 이상에서 사용할 수 있습니다.

`DELETE /api/licensing/token`

Grafana 데이터베이스에 저장된 라이선스를 제거합니다.

**필요한 권한**

설명은 [소개](#enterprise-license-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------- | ----- |
| licensing:delete | n/a |

### 예제

**요청 예:**

```http
DELETE /api/licensing/token
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{"instance": "http://play.grafana.org/"}
```

JSON 본문 스키마:

- **instance** – 라이선스를 삭제할 인스턴스의 루트 URL입니다. 필수입니다.

**응답 예:**

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
Content-Length: 2

{}
```

상태 코드:

- **202** - 수락됨. 라이선스가 제거되었거나 존재하지 않았습니다.
- **401** - 인증되지 않음
- **403** - 접근 거부됨
- **422** - 처리할 수 없는 엔터티. 잘못된 인스턴스 이름이 제공되었습니다.
