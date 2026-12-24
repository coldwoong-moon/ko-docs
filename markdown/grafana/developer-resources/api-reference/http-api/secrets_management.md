<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/secrets_management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시크릿 관리 API

!!! note

    Grafana 12.2 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [secret.grafana.app/v1beta1](https://play.grafana.org/swagger?api=secret.grafana.app-v1beta1)을 참고하세요.**

    이 API는 `beta` 단계이므로 향후 릴리스에서 변경될 수 있습니다.

Grafana 시크릿 관리 API를 사용하면 Grafana 인스턴스 안의 다른 서비스와 애플리케이션이 사용하는 시크릿을 관리할 수 있습니다.

## 요구 사항

Grafana Enterprise 또는 Grafana Cloud를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/secret.grafana.app/v1beta1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ----------------------------------------------- | --------------------- |
| POST | [보안 값 생성하기](#create-a-secure-value) | `securevalues` |
| GET | [보안 값 목록 조회하기](#list-secure-values) | `securevalues` |
| GET | [보안 값 조회하기](#get-a-secure-value) | `securevalues/{name}` |
| PUT | [보안 값 업데이트하기](#update-a-secure-value) | `securevalues/{name}` |
| DELETE | [보안 값 삭제하기](#delete-a-secure-value) | `securevalues/{name}` |

## 복호화 주체

decrypters 필드는 어떤 서비스와 앱이 시크릿 값을 복호화할 수 있는지 보안 값에 알려 주는 허용 목록입니다.

현재 사용할 수 있는 복호화 주체는 다음과 같습니다.

- `k6-cloud`(Grafana Cloud k6용)
- `provisioning.grafana.app`(GitSync/프로비저닝용)
- `synthetic-monitoring`(Synthetic Monitoring 검사용)

## 보안 값 생성하기

`POST /apis/secret.grafana.app/v1beta1/namespaces/{namespace}/securevalues`

새 보안 값을 생성합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**요청 본문**:

- `metadata.name`: 네임스페이스 안에서 고유한 보안 값의 이름입니다. 최대 40자까지 사용합니다.
- `metadata.generateName`: `metadata.name`을 생략할 때 Grafana가 사용하는 선택적 접두사입니다. 접미사를 포함하여 생성된 전체 이름은 40자 이하여야 합니다.
- `spec.description`: 이 보안 값의 용도를 설명하는 짧은 설명입니다. 필수입니다. 최대 25자입니다.
- `spec.value`: 저장할 시크릿 값입니다. 필수입니다. 최대 24576바이트입니다.
- `spec.decrypters`: 이 보안 값을 복호화할 수 있는 서비스 목록입니다. 최대 64개 항목이며, 지원되는 값의 목록은 [복호화 주체](#decrypters)의 참고 사항을 확인하세요.

**필요한 권한**:

설명은 [소개](#secrets-management-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------------- | ----------------------------------------- |
| `secret.securevalues:create` | <ul><li>`secret.securevalues:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 보안 값을 생성하는 요청을 보여 줍니다.

```http
POST /apis/secret.grafana.app/v1beta1/namespaces/default/securevalues HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "api-key"
  },
  "spec": {
    "description": "External API Key",
    "value": "secret-api-key-12345",
    "decrypters": ["synthetic-monitoring"]
  }
}
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=UTF-8
Content-Length: 343

{
  "apiVersion": "secret.grafana.app/v1beta1",
  "kind": "SecureValue",
  "metadata": {
    "name": "api-key",
    "namespace": "default",
    "uid": "f1e2d3c4-b5a6-7890-abcd-ef1234567890",
    "creationTimestamp": "2024-01-15T10:35:00Z"
  },
  "spec": {
    "description": "External API Key",
    "decrypters": ["synthetic-monitoring"]
  },
  "status": {}
}
```

!!! note

    `spec.value` 필드는 API 엔드포인트에서 절대 반환되지 않습니다. 사용자는 시크릿을 복호화할 수 없습니다.

## 보안 값 목록 조회하기

`GET /apis/secret.grafana.app/v1beta1/namespaces/{namespace}/securevalues`

네임스페이스의 모든 보안 값을 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- `labelSelector`: 레이블로 보안 값을 필터링합니다.

**필요한 권한**:

설명은 [소개](#secrets-management-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------------- | ----------------------------------------- |
| `secret.securevalues:read` | <ul><li>`secret.securevalues:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 보안 값 목록을 조회하는 요청을 보여 줍니다.

```http
GET /apis/secret.grafana.app/v1beta1/namespaces/default/securevalues HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 383

{
  "apiVersion": "secret.grafana.app/v1beta1",
  "kind": "SecureValueList",
  "metadata": {
    "resourceVersion": "12345"
  },
  "items": [
    {
      "apiVersion": "secret.grafana.app/v1beta1",
      "kind": "SecureValue",
      "metadata": {
        "name": "database-password",
        "namespace": "default",
        "creationTimestamp": "2024-01-15T10:30:00Z"
      },
      "spec": {
        "description": "Production DB Password",
        "decrypters": ["synthetic-monitoring"]
      },
      "status": {}
    }
  ]
}
```

## 보안 값 조회하기

`GET /apis/secret.grafana.app/v1beta1/namespaces/{namespace}/securevalues/{name}`

특정 보안 값의 세부 정보를 가져옵니다. 시크릿 값은 반환하지 않습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 보안 값의 이름입니다.

**필요한 권한**:

설명은 [소개](#secrets-management-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------------- | ----------------------------------------- |
| `secret.securevalues:read` | <ul><li>`secret.securevalues:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 보안 값을 조회하는 요청을 보여 줍니다.

```http
GET /apis/secret.grafana.app/v1beta1/namespaces/default/securevalues/api-key HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 294

{
  "apiVersion": "secret.grafana.app/v1beta1",
  "kind": "SecureValue",
  "metadata": {
    "name": "api-key",
    "namespace": "default",
    "uid": "f1e2d3c4-b5a6-7890-abcd-ef1234567890",
    "creationTimestamp": "2024-01-15T10:35:00Z"
  },
  "spec": {
    "description": "External API Key",
    "decrypters": ["synthetic-monitoring"]
  },
  "status": {}
}
```

## 보안 값 업데이트하기

`PUT /apis/secret.grafana.app/v1beta1/namespaces/{namespace}/securevalues/{name}`

기존 보안 값을 새 사양으로 교체합니다.
이름이 40자를 초과하는 기존 보안 값도 계속 업데이트할 수 있습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 보안 값의 이름입니다.

**요청 본문**:

- `spec.description`: 이 보안 값의 용도를 설명하는 짧은 설명입니다. 필수입니다. 최대 25자입니다.
- `spec.value`: 저장할 시크릿 값입니다. 필수입니다. 최대 24576바이트입니다.
- `spec.decrypters`: 이 보안 값을 복호화할 수 있는 서비스 목록입니다. 최대 64개 항목이며, 지원되는 값의 목록은 [복호화 주체](#decrypters)의 참고 사항을 확인하세요.

**필요한 권한**:

설명은 [소개](#secrets-management-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------------------- | ----------------------------------------- |
| `secret.securevalues:write` | <ul><li>`secret.securevalues:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 보안 값을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/secret.grafana.app/v1beta1/namespaces/default/securevalues/api-key HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "api-key"
  },
  "spec": {
    "description": "External API Key",
    "value": "new-value-12345",
    "decrypters": ["synthetic-monitoring"]
  }
}
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 282

{
  "apiVersion": "secret.grafana.app/v1beta1",
  "kind": "SecureValue",
  "metadata": {
    "name": "api-key",
    "namespace": "default",
    "uid": "f1e2d3c4-b5a6-7890-abcd-ef1234567890",
    "creationTimestamp": "2024-01-15T10:35:00Z"
  },
  "spec": {
    "description": "External API Key",
    "decrypters": ["synthetic-monitoring"]
  }
}
```

## 보안 값 삭제하기

`DELETE /apis/secret.grafana.app/v1beta1/namespaces/{namespace}/securevalues/{name}`

보안 값을 영구적으로 삭제합니다. 기반이 되는 저장된 시크릿 값도 함께 삭제됩니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 보안 값의 이름입니다.

**필요한 권한**:

설명은 [소개](#secrets-management-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------------------- | ----------------------------------------- |
| `secret.securevalues:delete` | <ul><li>`secret.securevalues:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 보안 값을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/secret.grafana.app/v1beta1/namespaces/default/securevalues/api-key HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 65

{
  "apiVersion": "v1",
  "kind": "Status",
  "status": "Success",
  "code": 200
}
```

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `200` | 성공. | [목록 조회](#list-secure-values), [조회](#get-a-secure-value), [업데이트](#update-a-secure-value), [삭제](#delete-a-secure-value) |
| `201` | 생성됨. | [생성](#create-a-secure-value) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [생성](#create-a-secure-value), [업데이트](#update-a-secure-value) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 찾을 수 없음. | [조회](#get-a-secure-value), [업데이트](#update-a-secure-value), [삭제](#delete-a-secure-value) |
| `409` | 충돌(같은 이름의 보안 값이 이미 존재함). | [생성](#create-a-secure-value) |
| `422` | 유효하지 않은 보안 값. 예를 들어 필수 필드가 누락되었거나 필드 값이 유효하지 않은 경우입니다. | [생성](#create-a-secure-value) |
| `422` | 유효하지 않은 보안 값. 예를 들어 필드 값이 유효하지 않거나 `value`와 `ref`를 서로 전환하는 경우입니다. | [업데이트](#update-a-secure-value) |
