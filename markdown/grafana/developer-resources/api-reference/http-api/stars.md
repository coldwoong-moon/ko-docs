<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/stars/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 컬렉션 HTTP API

!!! note

    Grafana 13.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    이 API는 [사용자 API](api-legacy/user.md#star-a-dashboard)의 레거시 `POST` 및 `DELETE` `/api/user/stars/dashboard/uid/{dashboard_uid}` 엔드포인트를 대체합니다. 이 엔드포인트는 사용 중단되었지만 아직 사용할 수 있으며, 중단을 피할 수 있도록 제거는 충분히 앞서 공지됩니다. 두 API가 어떻게 대응하는지와 마이그레이션 방법을 자세히 알아보려면 [마이그레이션 단계](#migration-steps)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [collections.grafana.app/v1alpha1](https://play.grafana.org/swagger?api=collections.grafana.app-v1alpha1)을 참고하세요.**

    이 API는 `alpha` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

컬렉션 API인 `/apis/collections.grafana.app/*`는 Grafana 리소스를 컬렉션으로 묶도록 설계되었습니다. 현재는 별표 기능을 제공합니다. Grafana에서 리소스에 별표를 표시하거나 해제하고, 사용자가 별표 표시한 리소스 목록을 관리할 수 있습니다.

**새로운 통합에는 컬렉션 API를 사용하세요**.

## 요구 사항

별표는 개별 사용자에게 속합니다. 자신의 별표만 읽고 변경할 수 있으며, Admin 역할의 사용자는 조직에 있는 모든 사용자의 별표에 접근할 수 있습니다. 자세한 내용은 [조직 역할](../../../administration/roles-and-permissions/index.md#organization-roles)을 참고하세요.

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 | 대체되는 엔드포인트 |
| ------ | --------------------------------------- | ----------------------------------------- | --------------------------------------------- |
| PUT | [리소스에 별표 표시하기](#star-a-resource) | `stars/{name}/update/{group}/{kind}/{id}` | /api/user/stars/dashboard/uid/{dashboard_uid} |
| DELETE | [리소스의 별표 해제하기](#unstar-a-resource) | `stars/{name}/update/{group}/{kind}/{id}` | /api/user/stars/dashboard/uid/{dashboard_uid} |
| GET | [별표 나열하기](#list-stars) | `stars` | |
| GET | [별표 가져오기](#get-stars) | `stars/{name}` | |
| POST | [별표 만들기](#create-stars) | `stars` | |
| PUT | [별표 교체하기](#replace-stars) | `stars/{name}` | |
| PATCH | [별표 패치하기](#patch-stars) | `stars/{name}` | |
| DELETE | [별표 삭제하기](#delete-stars) | `stars/{name}` | |

## 리소스에 별표 표시하기

`PUT /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}/update/{group}/{kind}/{id}`

로그인한 사용자에 대해 리소스에 별표를 표시합니다. 종류마다 엔드포인트가 하나씩 있는 대신, 하나의 엔드포인트 형태가 별표를 표시할 수 있는 모든 리소스를 처리합니다. `{group}`, `{kind}`, `{id}`는 별표를 표시할 리소스를 식별합니다.

!!! note

    Grafana가 별표에 레거시 스토리지를 사용하는 경우 대시보드에만 별표를 표시할 수 있습니다. 폴더 같은 다른 종류에 대한 요청은 오류와 함께 실패합니다. 이는 [별표 만들기](#create-stars), [별표 교체하기](#replace-stars), [별표 패치하기](#patch-stars)에도 적용됩니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`. 조직 관리자는 조직에 있는 다른 사용자의 `Stars` 리소스를 사용할 수도 있습니다.
    - `{user_uid}`는 로그인한 사용자의 UID이며, 사용자 이름이나 숫자 ID가 아닙니다. GET /api/user가 반환하는 UID 필드에서 확인하세요. 자세한 내용은 [마이그레이션 단계](#migration-steps)를 참고하세요.
- `{group}`: 리소스의 API 그룹이며 `<RESOURCE>.grafana.app` 형식입니다. 예: `dashboard.grafana.app` 또는 `folder.grafana.app`.
- `{kind}`: 리소스의 종류입니다. 예: `Dashboard` 또는 `Folder`.
- `{id}`: 리소스 UID이며, 레거시 경로에서 사용하는 것과 같은 값입니다.

### 요청 예

없습니다. 별표를 표시할 대상은 URL 경로에 모두 인코딩되며, JSON 본문은 필요하지 않고 읽지도 않습니다.

### 응답 예

응답은 업데이트된 `Stars` 리소스가 아니라 `Status` 객체입니다. 업데이트된 `Stars` 리소스를 가져오려면 [별표 가져오기](#get-stars)를 사용하세요. 다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "code": 200
}
```

## 리소스의 별표 해제하기

`DELETE /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}/update/{group}/{kind}/{id}`

로그인한 사용자에 대해 리소스의 별표를 해제합니다. `{group}`, `{kind}`, `{id}`는 별표를 해제할 리소스를 식별합니다. 별표 표시한 마지막 리소스의 별표를 해제하면 Grafana는 `Stars` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`. 조직 관리자는 조직에 있는 다른 사용자의 `Stars` 리소스를 사용할 수도 있습니다.
    - `{user_uid}`는 로그인한 사용자의 UID이며, 사용자 이름이나 숫자 ID가 아닙니다. GET /api/user가 반환하는 UID 필드에서 확인하세요. 자세한 내용은 [마이그레이션 단계](#migration-steps)를 참고하세요.
- `{group}`: 리소스의 API 그룹이며 `<RESOURCE>.grafana.app` 형식입니다. 예: `dashboard.grafana.app` 또는 `folder.grafana.app`.
- `{kind}`: 리소스의 종류입니다. 예: `Dashboard` 또는 `Folder`.
- `{id}`: 리소스 UID이며, 레거시 경로에서 사용하는 것과 같은 값입니다.

### 요청 예

없습니다. 별표를 해제할 대상은 URL 경로에 모두 인코딩되며, JSON 본문은 필요하지 않고 읽지도 않습니다.

### 응답 예

응답은 업데이트된 `Stars` 리소스가 아니라 `Status` 객체입니다. 업데이트된 `Stars` 리소스를 가져오려면 [별표 가져오기](#get-stars)를 사용하세요. 다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "code": 200
}
```

사용자의 `Stars` 리소스가 없으면 응답은 `204 No Content`입니다.

자세한 내용은 [리소스에 별표 표시하기](#star-a-resource)를 참고하세요.

## 별표 나열하기

`GET /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars`

`Stars` 리소스를 나열합니다. 각 `Stars` 리소스에는 한 사용자가 별표 표시한 리소스가 들어 있습니다. 응답은 요청하는 주체에 따라 달라집니다.

- **사용자:** 응답에는 자신의 `Stars` 리소스만 포함되며, 별표 표시한 것이 없으면 빈 목록입니다.
- **서비스 계정:** 응답에는 네임스페이스에 있는 모든 사용자의 `Stars` 리소스가 포함됩니다.
- **익명 사용자:** 응답은 빈 목록입니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택 사항): 반환할 `Stars` 리소스의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 continue 토큰입니다.
- **`labelSelector`**(선택 사항): 레이블이 선택자와 일치하는 `Stars` 리소스만 반환합니다.
- **`fieldSelector`**(선택 사항): 필드가 선택자와 일치하는 `Stars` 리소스만 반환합니다. 예: `metadata.name=user-a1b2c3d4`.

### 요청 예

다음 예제는 별표를 나열하는 요청을 보여 줍니다.

```http
GET /apis/collections.grafana.app/v1alpha1/namespaces/default/stars HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "StarsList",
  "apiVersion": "collections.grafana.app/v1alpha1",
  "metadata": {
    "resourceVersion": "1762790400000000"
  },
  "items": [
    {
      "kind": "Stars",
      "apiVersion": "collections.grafana.app/v1alpha1",
      "metadata": {
        "name": "user-a1b2c3d4",
        "namespace": "default",
        "resourceVersion": "1762790400000000",
        "creationTimestamp": "2026-11-10T16:00:00Z"
      },
      "spec": {
        "resource": [
          {
            "group": "dashboard.grafana.app",
            "kind": "Dashboard",
            "names": ["abc123", "def456"]
          }
        ]
      }
    }
  ]
}
```

## 별표 가져오기

`GET /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}`

사용자가 별표 표시한 모든 리소스가 들어 있는, 지정한 이름의 `Stars` 리소스를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`.

### 요청 예

다음 예제는 별표를 가져오는 요청을 보여 줍니다.

```http
GET /apis/collections.grafana.app/v1alpha1/namespaces/default/stars/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Stars",
  "apiVersion": "collections.grafana.app/v1alpha1",
  "metadata": {
    "name": "user-a1b2c3d4",
    "namespace": "default",
    "resourceVersion": "1762790400000000",
    "creationTimestamp": "2026-11-10T16:00:00Z"
  },
  "spec": {
    "resource": [
      {
        "group": "dashboard.grafana.app",
        "kind": "Dashboard",
        "names": ["abc123", "def456"]
      }
    ]
  }
}
```

## 별표 만들기

`POST /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars`

사용자의 `Stars` 리소스를 만듭니다. 기존 `Stars` 리소스에 단일 리소스를 추가하려면 대신 [리소스에 별표 표시하기](#star-a-resource)를 사용하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**요청 본문**:

- `metadata.name`: 필수입니다. `Stars` 리소스의 이름이며 `user-{user_uid}` 형식입니다.
- `spec.resource`: 필수입니다. 별표 표시한 리소스를 리소스 유형별로 묶은 목록입니다. 각 항목에는 `group`(예: `dashboard.grafana.app`), `kind`(예: `Dashboard`), 그리고 해당 유형에서 별표 표시한 리소스의 UID 목록인 `names`가 있습니다.

### 요청 예

다음 예제는 별표를 만드는 요청을 보여 줍니다.

```http
POST /apis/collections.grafana.app/v1alpha1/namespaces/default/stars HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "user-a1b2c3d4"
  },
  "spec": {
    "resource": [
      {
        "group": "dashboard.grafana.app",
        "kind": "Dashboard",
        "names": ["abc123", "def456"]
      }
    ]
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "kind": "Stars",
  "apiVersion": "collections.grafana.app/v1alpha1",
  "metadata": {
    "name": "user-a1b2c3d4",
    "namespace": "default",
    "resourceVersion": "1762790400000000",
    "creationTimestamp": "2026-11-10T16:00:00Z"
  },
  "spec": {
    "resource": [
      {
        "group": "dashboard.grafana.app",
        "kind": "Dashboard",
        "names": ["abc123", "def456"]
      }
    ]
  }
}
```

## 별표 교체하기

`PUT /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}`

지정한 이름의 `Stars` 리소스를 교체합니다. `spec.resource`의 목록이 사용자가 별표 표시한 모든 리소스를 대체합니다. Grafana가 별표에 통합 스토리지를 사용하는 경우 변경 사항을 덮어쓰지 않도록 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요. 레거시 스토리지는 `metadata.resourceVersion`을 무시합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`.

**요청 본문**:

- `metadata.name`: 필수입니다. `Stars` 리소스의 이름이며 `user-{user_uid}` 형식입니다.
- `spec.resource`: 필수입니다. 별표 표시한 리소스를 리소스 유형별로 묶은 목록입니다. 각 항목에는 `group`(예: `dashboard.grafana.app`), `kind`(예: `Dashboard`), 그리고 해당 유형에서 별표 표시한 리소스의 UID 목록인 `names`가 있습니다.

### 요청 예

다음 예제는 별표를 교체하는 요청을 보여 줍니다.

```http
PUT /apis/collections.grafana.app/v1alpha1/namespaces/default/stars/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "user-a1b2c3d4",
    "resourceVersion": "1762790400000000"
  },
  "spec": {
    "resource": [
      {
        "group": "dashboard.grafana.app",
        "kind": "Dashboard",
        "names": ["abc123"]
      },
      {
        "group": "folder.grafana.app",
        "kind": "Folder",
        "names": ["fold789"]
      }
    ]
  }
}
```

### 응답 예

응답에는 업데이트된 `Stars` 리소스가 포함됩니다. 예는 [별표 가져오기](#get-stars)의 응답을 참고하세요.

## 별표 패치하기

`PATCH /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}`

제공한 필드만 업데이트합니다. `application/merge-patch+json` 콘텐츠 유형으로 JSON 병합 패치를 사용하세요. 병합 패치는 배열을 통째로 교체하므로 `spec.resource`에는 별표 표시한 리소스의 전체 목록이 있어야 합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`.

### 요청 예

다음 예제는 별표를 패치하는 요청을 보여 줍니다.

```http
PATCH /apis/collections.grafana.app/v1alpha1/namespaces/default/stars/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Content-Type: application/merge-patch+json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "spec": {
    "resource": [
      {
        "group": "dashboard.grafana.app",
        "kind": "Dashboard",
        "names": ["abc123", "def456", "ghi789"]
      }
    ]
  }
}
```

### 응답 예

응답에는 업데이트된 `Stars` 리소스가 포함됩니다. 예는 [별표 가져오기](#get-stars)의 응답을 참고하세요.

## 별표 삭제하기

`DELETE /apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/{name}`

지정한 이름의 `Stars` 리소스를 삭제하며, 그러면 사용자의 모든 별표가 제거됩니다. 단일 리소스를 제거하려면 대신 [리소스의 별표 해제하기](#unstar-a-resource)를 사용하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 로그인한 사용자의 `Stars` 리소스 이름이며 `user-{user_uid}` 형식입니다. 예: `user-a1b2c3d4`.

### 요청 예

다음 예제는 별표를 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/collections.grafana.app/v1alpha1/namespaces/default/stars/user-a1b2c3d4 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Success",
  "details": {
    "name": "user-a1b2c3d4",
    "group": "collections.grafana.app",
    "kind": "stars"
  }
}
```

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [별표 표시](#star-a-resource), [별표 해제](#unstar-a-resource), [나열](#list-stars), [가져오기](#get-stars), [교체](#replace-stars), [패치](#patch-stars), [삭제](#delete-stars) |
| `201` | 생성됨. | [만들기](#create-stars) |
| `201` | `Stars` 리소스가 없고 Grafana가 별표에 통합 스토리지를 사용하는 경우 생성됨. | [교체](#replace-stars) |
| `204` | 콘텐츠 없음(사용자의 `Stars` 리소스가 없음). | [별표 해제](#unstar-a-resource) |
| `400` | 잘못된 요청(경로가 `{group}/{kind}/{id}`로 끝나지 않음). | [별표 표시](#star-a-resource), [별표 해제](#unstar-a-resource) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 누락되거나 잘못된 필드). | [만들기](#create-stars), [교체](#replace-stars) |
| `400` | 잘못된 요청(유효하지 않은 JSON 또는 패치). | [패치](#patch-stars) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨(`Stars` 리소스가 다른 사용자에게 속하며, 요청자가 조직 관리자가 아님). | [별표 표시](#star-a-resource), [별표 해제](#unstar-a-resource) |
| `403` | 접근 거부됨. | [나열](#list-stars), [가져오기](#get-stars), [교체](#replace-stars), [패치](#patch-stars), [삭제](#delete-stars) |
| `403` | 접근 거부됨(조직 관리자만 `POST`로 `Stars` 리소스를 만들 수 있음. 다른 사용자는 [리소스에 별표 표시하기](#star-a-resource) 또는 [별표 교체하기](#replace-stars)를 사용할 수 있음). | [만들기](#create-stars) |
| `404` | Stars 리소스를 찾을 수 없음. | [가져오기](#get-stars), [패치](#patch-stars) |
| `404` | Grafana가 별표에 레거시 스토리지를 사용하는 경우 Stars 리소스를 찾을 수 없음. | [교체](#replace-stars) |
| `404` | Grafana가 별표에 통합 스토리지를 사용하는 경우 Stars 리소스를 찾을 수 없음. 레거시 스토리지는 리소스가 없으면 `200`을 반환합니다. | [삭제](#delete-stars) |
| `409` | 충돌(같은 이름의 `Stars` 리소스가 이미 있음). Grafana가 별표에 레거시 스토리지를 사용하는 경우에는 기존 리소스를 교체하고 대신 `201`을 반환합니다. | [만들기](#create-stars) |
| `409` | Grafana가 별표에 통합 스토리지를 사용하는 경우 충돌(`Stars` 리소스를 읽은 후 변경됨). 레거시 스토리지는 `metadata.resourceVersion`을 무시합니다. | [교체](#replace-stars), [패치](#patch-stars) |

## 마이그레이션 단계

`/api/user/stars/*`에서 `/apis/collections.grafana.app/*`로 마이그레이션하려면 다음 단계를 따르세요.

1. 통합에서 `POST`/`PUT` 또는 `DELETE` `/api/user/stars/dashboard/uid/{uid}`를 직접 호출하는 곳을 모두 찾습니다. 이미 새 API를 호출하는 Grafana UI 자체는 건너뜁니다.
1. `GET /api/user`를 사용하여 로그인한 사용자의 UID를 확인하고 세션 동안 캐시합니다.
1. Grafana 인스턴스나 스택이 App Platform API 호출에 사용하는 네임스페이스를 확인합니다.
1. 호출을 `/apis/collections.grafana.app/v1alpha1/namespaces/{namespace}/stars/user-{user_uid}/update/dashboard.grafana.app/Dashboard/{dashboard_uid}`에 대한 `PUT`(별표 표시) 또는 `DELETE`(별표 해제)로 바꾸며, **요청 본문은 넣지 않습니다**.
1. 응답 처리를 업데이트합니다. 별표 표시와 해제 모두 `200`을 성공으로 처리합니다. 사용자가 별표 표시한 리소스가 없으면 별표 해제는 `204`를 반환할 수도 있습니다.
1. `GET /api/user/stars`를 읽는 코드는 그대로 둡니다. 이 변경의 영향을 받지 않습니다.

### 마이그레이션 예

레거시 API의 다음 호출은

```
  curl -X POST \
    -H "Authorization: Bearer $TOKEN" \
    "https://<your-grafana>/api/user/stars/dashboard/uid/abc123"
```

다음과 같이 바뀝니다.

```
  USER_UID=$(curl -s -H "Authorization: Bearer $TOKEN" \
    "https://<your-grafana>/api/user" | jq -r .uid)

  curl -X PUT \
    -H "Authorization: Bearer $TOKEN" \
    "https://<your-grafana>/apis/collections.grafana.app/v1alpha1/namespaces/default/stars/user-${USER_UID}/update/dashboard.grafana.app/Dashboard/abc123"
```

별표 해제의 동작도 동일하며, `PUT` 대신 `DELETE`를 사용합니다.
