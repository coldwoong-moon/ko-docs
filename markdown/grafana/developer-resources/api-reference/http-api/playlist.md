<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/playlist/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 재생 목록 API

!!! note

    Grafana 12.4 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [playlist.grafana.app/v1](https://play.grafana.org/swagger?api=playlist.grafana.app-v1)을 참고하세요.**

## 요구 사항

기본적으로 Viewer 역할의 사용자는 재생 목록을 읽을 수 있고, Editor 또는 Admin 역할의 사용자는 재생 목록을 만들고, 업데이트하고, 삭제할 수도 있습니다. None 역할의 사용자도 재생 목록을 읽을 수 있습니다. `playlistsRBAC` 기능 토글이 켜져 있으면 접근에 `playlists:read`와 `playlists:write` 작업을 대신 사용합니다. 관련 고정 역할은 [RBAC 역할 정의](../../../administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/index.md)를 참고하세요. 기본 접근에 대한 자세한 내용은 [조직 역할](../../../administration/roles-and-permissions/index.md#organization-roles)을 참고하세요.

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/playlist.grafana.app/v1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------- | ------------------ |
| GET | [재생 목록 나열하기](#list-playlists) | `playlists` |
| GET | [재생 목록 가져오기](#get-a-playlist) | `playlists/{name}` |
| POST | [재생 목록 만들기](#create-a-playlist) | `playlists` |
| PUT | [재생 목록 업데이트하기](#update-a-playlist) | `playlists/{name}` |
| DELETE | [재생 목록 삭제하기](#delete-a-playlist) | `playlists/{name}` |

## 재생 목록 나열하기

`GET /apis/playlist.grafana.app/v1/namespaces/{namespace}/playlists`

지정한 네임스페이스의 모든 재생 목록을 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

### 요청 예

다음 예제는 재생 목록을 나열하는 요청을 보여 줍니다.

```http
GET /apis/playlist.grafana.app/v1/namespaces/default/playlists HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "PlaylistList",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {},
  "items": [
    {
      "kind": "Playlist",
      "apiVersion": "playlist.grafana.app/v1",
      "metadata": {
        "name": "my-playlist-uid",
        "namespace": "default",
        "resourceVersion": "1234567890",
        "creationTimestamp": "2024-01-15T10:30:00Z"
      },
      "spec": {
        "title": "My Playlist",
        "interval": "5m",
        "items": [
          {
            "type": "dashboard_by_uid",
            "value": "dashboard-uid-1"
          },
          {
            "type": "dashboard_by_tag",
            "value": "important"
          }
        ]
      }
    }
  ]
}
```

## 재생 목록 가져오기

`GET /apis/playlist.grafana.app/v1/namespaces/{namespace}/playlists/{name}`

이름으로 특정 재생 목록을 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 재생 목록의 UID입니다.

### 요청 예

다음 예제는 재생 목록을 가져오는 요청을 보여 줍니다.

```http
GET /apis/playlist.grafana.app/v1/namespaces/default/playlists/my-playlist-uid HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Playlist",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {
    "name": "my-playlist-uid",
    "namespace": "default",
    "resourceVersion": "1234567890",
    "creationTimestamp": "2024-01-15T10:30:00Z"
  },
  "spec": {
    "title": "My Playlist",
    "interval": "5m",
    "items": [
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-1"
      },
      {
        "type": "dashboard_by_tag",
        "value": "important"
      }
    ]
  }
}
```

## 재생 목록 만들기

`POST /apis/playlist.grafana.app/v1/namespaces/{namespace}/playlists`

새 재생 목록을 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

### 요청 예

다음 예제는 재생 목록을 만드는 요청을 보여 줍니다.

```http
POST /apis/playlist.grafana.app/v1/namespaces/default/playlists HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "Playlist",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {
    "name": "my-new-playlist-uid"
  },
  "spec": {
    "title": "My New Playlist",
    "interval": "5m",
    "items": [
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-1",
        "interval": "30s"
      },
      {
        "type": "dashboard_by_tag",
        "value": "monitoring"
      }
    ]
  }
}
```

각 항목에는 해당 항목에 대해 재생 목록의 `spec.interval`을 재정의하는 선택적 `interval`을 지정할 수 있습니다. 숫자 뒤에 `ms`, `s`, `m` 또는 `h`를 붙여 사용합니다. 생략하면 항목은 `spec.interval`을 사용합니다.

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "kind": "Playlist",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {
    "name": "my-new-playlist-uid",
    "namespace": "default",
    "resourceVersion": "1234567891",
    "creationTimestamp": "2024-01-15T10:35:00Z"
  },
  "spec": {
    "title": "My New Playlist",
    "interval": "5m",
    "items": [
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-1"
      },
      {
        "type": "dashboard_by_tag",
        "value": "monitoring"
      }
    ]
  }
}
```

## 재생 목록 업데이트하기

`PUT /apis/playlist.grafana.app/v1/namespaces/{namespace}/playlists/{name}`

기존 재생 목록을 업데이트합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하여 재생 목록 전체를 제공합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 재생 목록의 UID입니다.

### 요청 예

다음 예제는 재생 목록을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/playlist.grafana.app/v1/namespaces/default/playlists/my-playlist-uid HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "Playlist",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {
    "name": "my-playlist-uid",
    "namespace": "default",
    "resourceVersion": "1234567890"
  },
  "spec": {
    "title": "My Updated Playlist",
    "interval": "10m",
    "items": [
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-1"
      },
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-2"
      },
      {
        "type": "dashboard_by_tag",
        "value": "updated-tag"
      }
    ]
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Playlist",
  "apiVersion": "playlist.grafana.app/v1",
  "metadata": {
    "name": "my-playlist-uid",
    "namespace": "default",
    "resourceVersion": "1234567892",
    "creationTimestamp": "2024-01-15T10:30:00Z"
  },
  "spec": {
    "title": "My Updated Playlist",
    "interval": "10m",
    "items": [
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-1"
      },
      {
        "type": "dashboard_by_uid",
        "value": "dashboard-uid-2"
      },
      {
        "type": "dashboard_by_tag",
        "value": "updated-tag"
      }
    ]
  }
}
```

## 재생 목록 삭제하기

`DELETE /apis/playlist.grafana.app/v1/namespaces/{namespace}/playlists/{name}`

재생 목록을 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 재생 목록의 UID입니다.

### 요청 예

다음 예제는 재생 목록을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/playlist.grafana.app/v1/namespaces/default/playlists/my-playlist-uid HTTP/1.1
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
  "code": 200
}
```

## 재생 목록 항목 유형

재생 목록 항목은 세 가지 유형을 지원합니다.

- `dashboard_by_uid`: UID로 특정 대시보드를 포함합니다.
- `dashboard_by_tag`: 특정 태그가 있는 모든 대시보드를 포함합니다.
- `dashboard_by_id`: (사용 중단됨) 내부 ID로 대시보드를 포함합니다.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-playlists), [가져오기](#get-a-playlist), [업데이트](#update-a-playlist), [삭제](#delete-a-playlist) |
| `201` | 생성됨. | [만들기](#create-a-playlist) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [만들기](#create-a-playlist), [업데이트](#update-a-playlist) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 재생 목록을 찾을 수 없음. | [가져오기](#get-a-playlist), [업데이트](#update-a-playlist), [삭제](#delete-a-playlist) |
| `409` | 충돌(같은 `metadata.name`을 가진 재생 목록이 이미 있음). | [만들기](#create-a-playlist) |
| `409` | 충돌(재생 목록을 읽은 후 변경됨). | [업데이트](#update-a-playlist) |
| `422` | 유효하지 않은 재생 목록. 예를 들어 `metadata.resourceVersion`이 누락된 경우입니다. | [업데이트](#update-a-playlist) |
