<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/folder/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 폴더 HTTP API

!!! note

    Grafana 12.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [folder.grafana.app/v1](https://play.grafana.org/swagger?api=folder.grafana.app-v1)을 참고하세요.**

## 요구 사항

Grafana Enterprise 또는 Grafana Cloud를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

**기본 경로:** `/apis/folder.grafana.app/v1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ----------------------------------------- | --------------- |
| GET | [모든 폴더 조회하기](#get-all-folders) | `folders` |
| GET | [`uid`로 폴더 조회하기](#get-folder-by-uid) | `folders/{uid}` |
| POST | [폴더 생성하기](#create-folder) | `folders` |
| PUT | [폴더 업데이트하기](#update-folder) | `folders/{uid}` |
| DELETE | [폴더 삭제하기](#delete-folder) | `folders/{uid}` |

## 모든 폴더 조회하기

`GET /apis/folder.grafana.app/v1/namespaces/{namespace}/folders`

주어진 조직에서 인증된 사용자가 볼 권한이 있는 모든 폴더를 반환합니다. 반환되는 최대 대시보드 수를 제어하려면 `limit` 쿼리 매개변수를 사용하세요. 대시보드를 더 가져오려면 응답에 제공된 `continue` 토큰을 활용하여 다음 페이지를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택): 반환할 최대 폴더 수입니다.
- **`continue`**(선택): 다음 페이지를 가져오기 위한 이전 응답의 continue 토큰입니다.

**필요한 권한**:

설명은 [소개](#folder-http-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | ----------- |
| `folders:read` | `folders:*` |

### 요청 예제

다음 예제는 모든 폴더를 조회하는 요청을 보여 줍니다.

```http
GET /apis/folder.grafana.app/v1/namespaces/default/folders?limit=1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json
{
  "kind": "FolderList",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "continue": "eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ=="
  },
  "items": [
    {
      "kind": "Folder",
      "apiVersion": "folder.grafana.app/v1",
      "metadata": {
        "name": "aef30vrzxs3y8d",
        "namespace": "default",
        "uid": "KCtv1FXDsJmTYQoTgcPnfuwZhDZge3uMpXOefaOHjb4X",
        "resourceVersion": "1741343686000",
        "creationTimestamp": "2025-03-07T10:34:46Z",
        "annotations": {
          "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedTimestamp": "2025-03-07T10:34:46Z"
        }
      },
      "spec": {
        "title": "example"
      }
    }
  ]
}
```

`metadata.continue` 필드에는 다음 페이지를 가져올 토큰이 들어 있습니다.

### continue 토큰을 사용하는 후속 요청 예제

다음 예제는 이전 응답의 `continue` 토큰을 사용하여 다음 페이지를 요청하는 것을 보여 줍니다.

```http
GET /apis/folder.grafana.app/v1/namespaces/default/folders?limit=1&continue=eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ== HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 후속 응답 예제

다음 예제는 다음 페이지의 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json
{
  "kind": "FolderList",
  "apiVersion": "folder.grafana.app/v1",
  "items": [
    {
      "kind": "Folder",
      "apiVersion": "folder.grafana.app/v1",
      "metadata": {
        "name": "bef30vrzxs3y8e",
        "namespace": "default",
        "uid": "YCtv1FXDsJmTYQoTgcPnfuwZhDZge3uMpXOefaOHjb5Y",
        "resourceVersion": "1741343687000",
        "creationTimestamp": "2025-03-07T10:35:47Z",
        "annotations": {
          "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedTimestamp": "2025-03-07T10:35:47Z"
        }
      },
      "spec": {
        "title": "another folder"
      }
    }
  ]
}
```

메타데이터에 `continue` 필드가 없는 응답을 받을 때까지 갱신된 `continue` 토큰으로 계속 요청합니다. 그런 응답은 마지막 페이지에 도달했음을 나타냅니다.

## `uid`로 폴더 조회하기

`GET /apis/folder.grafana.app/v1/namespaces/{namespace}/folders/{uid}`

주어진 폴더 `uid`에 해당하는 폴더를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 폴더의 고유 식별자입니다. 폴더 응답의 `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#folder-http-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| -------------- | ----------- |
| `folders:read` | `folders:*` |

### 요청 예제

다음 예제는 UID로 폴더를 조회하는 요청을 보여 줍니다.

```http
GET /apis/folder.grafana.app/v1/namespaces/default/folders/aef30vrzxs3y8d HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json
{
  "kind": "Folder",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "name": "aef30vrzxs3y8d",
    "namespace": "default",
    "uid": "KCtv1FXDsJmTYQoTgcPnfuwZhDZge3uMpXOefaOHjb4X",
    "resourceVersion": "1741343686000",
    "creationTimestamp": "2025-03-07T10:34:46Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2025-03-07T10:34:46Z",
      "grafana.app/folder": "fef30w4jaxla8b"
    }
  },
  "spec": {
    "title": "test"
  }
}
```

상위 폴더의 `uid`를 담고 있는 `grafana.app/folder` 어노테이션에 주목하세요.

## 폴더 생성하기

`POST /apis/folder.grafana.app/v1/namespaces/{namespace}/folders`

새 폴더를 생성합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**:

설명은 [소개](#folder-http-api)의 참고 사항을 확인하세요.

`folders:create`는 폴더와 하위 폴더를 생성할 수 있게 합니다. `folders:uid:general` 범위로 부여하면 루트 수준 폴더를 생성할 수 있습니다. 그렇지 않으면 지정한 폴더 아래에 하위 폴더를 생성할 수 있습니다.

| 액션 | 범위 |
| ---------------- | ----------- |
| `folders:create` | `folders:*` |
| `folders:write` | `folders:*` |

### 요청 예제

다음 예제는 폴더를 생성하는 요청을 보여 줍니다.

```http
POST /apis/folder.grafana.app/v1/namespaces/default/folders HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "aef30vrzxs3y8d",
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b"
    }
  },
  "spec": {
    "title": "child-folder"
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – Grafana [고유 식별자](apis.md#name-name)입니다. 이 값을 제공하지 않으려면 metadata.generateName을 `uid`에 사용할 접두사로 설정합니다.
- **metadata.annotations.grafana.app/folder** - 선택적 필드로, 폴더를 생성할 상위 폴더의 고유 식별자입니다. 중첩 폴더가 활성화되어 있어야 합니다.
- **spec.title** – 폴더의 제목입니다.

!!! note

    metadata 필드의 사용자 지정 레이블과 어노테이션은 일부 인스턴스에서 지원되며, 이 API가 정식 출시되면 모든 인스턴스에서 완전히 지원될 예정입니다. 인스턴스에서 아직 지원되지 않으면 무시됩니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201
Content-Type: application/json
{
  "kind": "Folder",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "name": "eef33r1fprd34d",
    "namespace": "default",
    "uid": "X8momvVZnsXdOqvLD9I4ngqLVif2CgRWXHy9xb2UgjQX",
    "resourceVersion": "1741320415009",
    "creationTimestamp": "2025-03-07T04:06:55Z",
    "labels": {
      "grafana.app/deprecatedInternalID": "1159"
    },
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b",
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb"
    }
  },
  "spec": {
    "title": "child-folder"
  }
}
```

## 폴더 업데이트하기

`PUT /apis/folder.grafana.app/v1/namespaces/{namespace}/folders/{uid}`

`uid`로 식별되는 기존 폴더를 업데이트합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 폴더의 고유 식별자입니다. 폴더 응답의 `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#folder-http-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| --------------- | ----------- |
| `folders:write` | `folders:*` |

### 요청 예제

다음 예제는 폴더를 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/folder.grafana.app/v1/namespaces/default/folders/fef30w4jaxla8b HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "fef30w4jaxla8b",
    "annotations": {
      "grafana.app/folder": "xkj92m5pqw3vn4"
    }
  },
  "spec": {
    "title": "updated title"
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – 폴더의 [고유 식별자](apis.md#name-name)입니다.
- **metadata.annotations.grafana.app/folder** - 선택적 필드로, 폴더가 위치할 상위 폴더의 고유 식별자입니다. 폴더를 다른 상위 폴더 아래로 옮기려면 이 값을 업데이트합니다. 중첩 폴더가 활성화되어 있어야 합니다.
- **spec.title** – 폴더의 제목입니다.

!!! note

    metadata 필드의 사용자 지정 레이블과 어노테이션은 일부 인스턴스에서 지원되며, 이 API가 정식 출시되면 모든 인스턴스에서 완전히 지원될 예정입니다. 인스턴스에서 아직 지원되지 않으면 무시됩니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Folder",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "name": "fef30w4jaxla8b",
    "namespace": "default",
    "uid": "YaWLsFrMwEaTlIQwX2iMnhHlJuZHtZugps50BQoyjXEX",
    "resourceVersion": "1741345736000",
    "creationTimestamp": "2025-03-07T11:08:56Z",
    "annotations": {
      "grafana.app/folder": "xkj92m5pqw3vn4",
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2025-03-07T11:08:56Z"
    }
  },
  "spec": {
    "title": "updated title"
  }
}
```

## 폴더 삭제하기

`DELETE /apis/folder.grafana.app/v1/namespaces/{namespace}/folders/{uid}`

UID로 식별되는 기존의 빈 폴더를 삭제합니다. 이 작업은 되돌릴 수 없습니다.

폴더에 하위 폴더, 대시보드, 변수, 라이브러리 패널, 경보 규칙 또는 기록 규칙이 있으면 요청은 `400 Bad Request`로 실패합니다. 먼저 폴더 내용을 옮기거나 삭제하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 폴더의 고유 식별자입니다. 폴더 응답의 `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#folder-http-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ---------------- | ----------- |
| `folders:delete` | `folders:*` |

### 요청 예제

다음 예제는 폴더를 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/folder.grafana.app/v1/namespaces/default/folders/fef30w4jaxla8b HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Folder",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "name": "fef30w4jaxla8b",
    "namespace": "default",
    "uid": "YaWLsFrMwEaTlIQwX2iMnhHlJuZHtZugps50BQoyjXEX",
    "resourceVersion": "1741345736000",
    "creationTimestamp": "2025-03-07T11:08:56Z",
    "annotations": {
      "grafana.app/folder": "xkj92m5pqw3vn4",
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2025-03-07T11:08:56Z"
    }
  },
  "spec": {
    "title": "updated title"
  }
}
```

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 성공. | [모든 폴더 조회하기](#get-all-folders), [`uid`로 폴더 조회하기](#get-folder-by-uid), [업데이트](#update-folder), [삭제](#delete-folder) |
| `201` | 생성됨. | [생성](#create-folder) |
| `201` | 폴더가 없는 경우 생성됨. | [업데이트](#update-folder) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드, 또는 상위 폴더가 존재하지 않음). | [생성](#create-folder) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드). | [업데이트](#update-folder) |
| `400` | 잘못된 요청(폴더가 비어 있지 않음. 예를 들어 하위 폴더, 대시보드, 변수, 라이브러리 패널, 경보 규칙 또는 기록 규칙이 있음). | [삭제](#delete-folder) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 폴더를 찾을 수 없음. | [`uid`로 폴더 조회하기](#get-folder-by-uid), [삭제](#delete-folder) |
| `404` | 상위 폴더가 존재하지 않음. | [업데이트](#update-folder) |
| `409` | 충돌(같은 `uid`를 가진 폴더가 이미 존재함). | [생성](#create-folder) |
| `409` | 충돌(읽은 이후 폴더가 변경됨). | [업데이트](#update-folder) |
