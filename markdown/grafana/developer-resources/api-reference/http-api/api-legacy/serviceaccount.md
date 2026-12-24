<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/serviceaccount/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 서비스 계정 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.
> Grafana Cloud 인스턴스에서는 Bearer 토큰을 사용하여 인증하세요. 이 절의 예제는 온프레미스 Grafana 인스턴스용인 기본 인증을 기준으로 합니다.

## 페이징으로 서비스 계정 검색하기

`GET /api/serviceaccounts/search?perpage=10&page=1&query=myserviceaccount`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | ----- |
| serviceaccounts:read | n/a |

**요청 예**:

```http
GET /api/serviceaccounts/search?perpage=10&page=1&query=mygraf HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

`perpage` 매개변수의 기본값은 `1000`이고 `page` 매개변수의 기본값은 `1`입니다. 응답의 `totalCount` 필드는 사용자 목록의 페이지를 나누는 데 사용할 수 있습니다. 예를 들어 `totalCount`가 사용자 100명이고 `perpage` 매개변수가 10으로 설정되어 있으면 사용자 페이지는 10개입니다. `query` 매개변수는 선택 사항이며, `name` 중 하나에 쿼리 값이 포함된 결과를 반환합니다. 공백이 있는 쿼리 값은 URL 인코딩해야 합니다. 예: `query=Jane%20Doe`.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json
{
	"totalCount": 2,
	"serviceAccounts": [
		{
			"id": 1,
			"name": "grafana",
			"login": "sa-grafana",
			"orgId": 1,
			"isDisabled": false,
			"role": "Viewer",
			"tokens": 0,
			"avatarUrl": "/avatar/85ec38023d90823d3e5b43ef35646af9",
			"accessControl": {
				"serviceaccounts:delete": true,
				"serviceaccounts:read": true,
				"serviceaccounts:write": true
			}
		},
		{
			"id": 2,
			"name": "test",
			"login": "sa-test",
			"orgId": 1,
			"isDisabled": false,
			"role": "Viewer",
			"tokens": 0,
			"avatarUrl": "/avatar/8ea890a677d6a223c591a1beea6ea9d2",
			"accessControl": {
				"serviceaccounts:delete": true,
				"serviceaccounts:read": true,
				"serviceaccounts:write": true
			}
		}
	],
	"page": 1,
	"perPage": 10
}
```

## 서비스 계정 만들기

`POST /api/serviceaccounts`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------------- | ----- |
| serviceaccounts:create | n/a |

**요청 예**:

```http
POST /api/serviceaccounts HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=

{
  "name": "grafana",
  "role": "Viewer",
  "isDisabled": false
}
```

**응답 예**:

```http
HTTP/1.1 201
Content-Type: application/json

{
	"id": 1,
	"name": "test",
	"login": "sa-test",
	"orgId": 1,
	"isDisabled": false,
	"createdAt": "2022-03-21T14:35:33Z",
	"updatedAt": "2022-03-21T14:35:33Z",
	"avatarUrl": "/avatar/8ea890a677d6a223c591a1beea6ea9d2",
	"role": "Viewer",
	"teams": []
}
```

[RBAC HTTP API](access_control.md#set-user-role-assignments)를 사용하여 서비스 계정에 고정 역할과 사용자 지정 역할을 설정할 수 있습니다.

## ID로 서비스 계정 가져오기

`GET /api/serviceaccounts/:id`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | --------------------- |
| serviceaccounts:read | serviceaccounts:id:\* |

**요청 예**:

```http
GET /api/serviceaccounts/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"id": 1,
	"name": "test",
	"login": "sa-test",
	"orgId": 1,
	"isDisabled": false,
	"createdAt": "2022-03-21T14:35:33Z",
	"updatedAt": "2022-03-21T14:35:33Z",
	"avatarUrl": "/avatar/8ea890a677d6a223c591a1beea6ea9d2",
	"role": "Viewer",
	"teams": []
}
```

## 서비스 계정 업데이트하기

`PATCH /api/serviceaccounts/:id`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| --------------------- | --------------------- |
| serviceaccounts:write | serviceaccounts:id:\* |

**요청 예**:

```http
PATCH /api/serviceaccounts/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=

{
  "name": "test",
	"role": "Editor"
}
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"id": 2,
	"name": "test",
	"login": "sa-grafana",
	"orgId": 1,
	"isDisabled": false,
	"createdAt": "2022-03-21T14:35:44Z",
	"updatedAt": "2022-03-21T14:35:44Z",
	"avatarUrl": "/avatar/8ea890a677d6a223c591a1beea6ea9d2",
	"role": "Editor",
	"teams": []
}
```

[RBAC HTTP API](access_control.md#set-user-role-assignments)를 사용하여 서비스 계정에 고정 역할과 사용자 지정 역할을 설정할 수 있습니다.

## 서비스 계정 삭제하기

`DELETE /api/serviceaccounts/:id`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------------- | --------------------- |
| serviceaccounts:delete | serviceaccounts:id:\* |

**요청 예**:

```http
DELETE /api/serviceaccounts/2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"message": "Service account deleted"
}
```

---

## 서비스 계정 토큰 가져오기

`GET /api/serviceaccounts/:id/tokens`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| -------------------- | --------------------- |
| serviceaccounts:read | serviceaccounts:id:\* |

**요청 예**:

```http
GET /api/serviceaccounts/2/tokens HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
	{
		"id": 1,
		"name": "grafana",
		"role": "Viewer",
		"created": "2022-03-23T10:31:02Z",
		"expiration": null,
		"secondsUntilExpiration": 0,
		"hasExpired": false
	}
]
```

## 서비스 계정 토큰 만들기

`POST /api/serviceaccounts/:id/tokens`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| --------------------- | --------------------- |
| serviceaccounts:write | serviceaccounts:id:\* |

**요청 예**:

```http
POST /api/serviceaccounts/2/tokens HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=

{
	"name": "grafana",
	"secondsToLive": 604800
}
```

`secondsToLive`의 기본값은 0이며, 이는 서비스 계정 토큰이 만료되지 않는다는 의미입니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"id": 7,
	"name": "grafana",
	"key": "EXAMPLE_API_KEY"
}
```

## 서비스 계정 토큰 삭제하기

`DELETE /api/serviceaccounts/:id/tokens/:tokenId`

**필요한 권한**

설명은 [소개](#service-account-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| --------------------- | --------------------- |
| serviceaccounts:write | serviceaccounts:id:\* |

**요청 예**:

```http
DELETE /api/serviceaccounts/2/tokens/1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Basic YWRtaW46YWRtaW4=
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
	"message": "API key deleted"
}
```
