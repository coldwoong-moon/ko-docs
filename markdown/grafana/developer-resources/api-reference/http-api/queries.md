<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 쿼리 HTTP API

!!! note

    Grafana 12.2 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [쿼리 기록 API](api-legacy/query_history.md)는 계속 사용할 수 있습니다. 이 API는 그 API와 관련이 있지만 완전한 대체 API는 아닙니다. 두 API가 어떻게 대응되는지 더 알아보려면 [레거시 쿼리 기록 API와의 차이점](#differences-from-the-legacy-query-history-api)을 참고하세요.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [queries.grafana.app/v1](https://play.grafana.org/swagger?api=queries.grafana.app-v1)을 참고하세요.**

이 API를 사용하여 쿼리 라이브러리라고도 하는 [저장된 쿼리](../../../visualizations/panels-visualizations/query-transform-data/index.md#saved-queries)를 관리합니다. 저장된 쿼리는 하나 이상의 데이터 소스 쿼리를 제목, 설명, 태그와 함께 저장하므로 자신과 팀이 Explore와 대시보드에서 재사용할 수 있습니다.

## 시작하기 전에

저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

## 요구 사항

기본적으로 Viewer 역할을 가진 사용자는 저장된 쿼리를 읽을 수 있고, Editor 역할을 가진 사용자는 저장된 쿼리를 생성, 업데이트, 삭제할 수도 있습니다. 관련 액션과 고정 역할은 [RBAC 역할 정의](../../../administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/index.md)를 참고하세요.

## 엔드포인트

다음 표는 주요 엔드포인트를 나열합니다. Swagger 문서에는 저장된 쿼리를 검색하고, 저장된 쿼리 컬렉션을 삭제하고, `PATCH`로 부분 업데이트를 적용하고, 템플릿 변수를 바꾸어 저장된 쿼리를 렌더링하는 엔드포인트도 포함되어 있습니다.

**기본 경로:** `/apis/queries.grafana.app/v1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------- | ---------------- |
| GET | [저장된 쿼리 목록 조회하기](#list-saved-queries) | `queries` |
| GET | [저장된 쿼리 조회하기](#get-a-saved-query) | `queries/{name}` |
| POST | [저장된 쿼리 생성하기](#create-a-saved-query) | `queries` |
| PUT | [저장된 쿼리 업데이트하기](#update-a-saved-query) | `queries/{name}` |
| DELETE | [저장된 쿼리 삭제하기](#delete-a-saved-query) | `queries/{name}` |

## 저장된 쿼리 목록 조회하기

`GET /apis/queries.grafana.app/v1/namespaces/{namespace}/queries`

조직의 저장된 쿼리를 반환합니다. 반환되는 최대 저장된 쿼리 수를 제어하려면 `limit` 쿼리 매개변수를 사용하세요. 저장된 쿼리를 더 가져오려면 응답의 `continue` 토큰을 사용하여 다음 페이지를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택): 반환할 최대 저장된 쿼리 수입니다.
- **`continue`**(선택): 다음 페이지를 가져오기 위한 이전 응답의 continue 토큰입니다.
- **`labelSelector`**(선택): 레이블이 선택자와 일치하는 저장된 쿼리만 반환합니다.

**필요한 권한**: `queries:read`

### 요청 예제

다음 예제는 저장된 쿼리 목록을 조회하는 요청을 보여 줍니다.

```http
GET /apis/queries.grafana.app/v1/namespaces/default/queries?limit=1 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "QueryList",
  "apiVersion": "queries.grafana.app/v1",
  "metadata": {
    "continue": "eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ=="
  },
  "items": [
    {
      "kind": "Query",
      "apiVersion": "queries.grafana.app/v1",
      "metadata": {
        "name": "cpu-usage-by-instance",
        "namespace": "default",
        "uid": "65327fce-c545-489d-ada5-16f909453d12",
        "resourceVersion": "1762325460000",
        "creationTimestamp": "2026-11-05T06:51:00Z",
        "annotations": {
          "grafana.app/createdBy": "user:u000000001"
        }
      },
      "spec": {
        "title": "CPU usage by instance",
        "description": "Non-idle CPU usage, grouped by instance",
        "tags": ["cpu", "node"],
        "isVisible": true,
        "isLocked": false,
        "targets": [
          {
            "variables": {},
            "properties": {
              "refId": "A",
              "datasource": {
                "type": "prometheus",
                "uid": "prometheus-uid"
              },
              "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[5m]))"
            }
          }
        ]
      }
    }
  ]
}
```

메타데이터에 `continue` 필드가 없는 응답을 받을 때까지 갱신된 `continue` 토큰으로 계속 요청합니다. 그런 응답은 마지막 페이지에 도달했다는 뜻입니다.

## 저장된 쿼리 조회하기

`GET /apis/queries.grafana.app/v1/namespaces/{namespace}/queries/{name}`

주어진 이름을 가진 저장된 쿼리를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 저장된 쿼리의 고유 식별자입니다. 저장된 쿼리 응답의 `metadata.name` 필드에 해당합니다.

**필요한 권한**: `queries:read`

### 요청 예제

다음 예제는 저장된 쿼리를 조회하는 요청을 보여 줍니다.

```http
GET /apis/queries.grafana.app/v1/namespaces/default/queries/cpu-usage-by-instance HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Query",
  "apiVersion": "queries.grafana.app/v1",
  "metadata": {
    "name": "cpu-usage-by-instance",
    "namespace": "default",
    "uid": "65327fce-c545-489d-ada5-16f909453d12",
    "resourceVersion": "1762325460000",
    "creationTimestamp": "2026-11-05T06:51:00Z",
    "annotations": {
      "grafana.app/createdBy": "user:u000000001"
    }
  },
  "spec": {
    "title": "CPU usage by instance",
    "description": "Non-idle CPU usage, grouped by instance",
    "tags": ["cpu", "node"],
    "isVisible": true,
    "isLocked": false,
    "targets": [
      {
        "variables": {},
        "properties": {
          "refId": "A",
          "datasource": {
            "type": "prometheus",
            "uid": "prometheus-uid"
          },
          "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[5m]))"
        }
      }
    ]
  }
}
```

## 저장된 쿼리 생성하기

`POST /apis/queries.grafana.app/v1/namespaces/{namespace}/queries`

저장된 쿼리를 생성합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**: `queries:write`

### 요청 예제

다음 예제는 저장된 쿼리를 생성하는 요청을 보여 줍니다.

```http
POST /apis/queries.grafana.app/v1/namespaces/default/queries HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "generateName": "cpu-"
  },
  "spec": {
    "title": "CPU usage by instance",
    "description": "Non-idle CPU usage, grouped by instance",
    "tags": ["cpu", "node"],
    "isVisible": true,
    "isLocked": false,
    "targets": [
      {
        "variables": {},
        "properties": {
          "refId": "A",
          "datasource": {
            "type": "prometheus",
            "uid": "prometheus-uid"
          },
          "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[5m]))"
        }
      }
    ]
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – 저장된 쿼리의 고유 식별자입니다. 이 값을 제공하지 않으려면 `metadata.generateName`을 원하는 접두사로 설정하면 Grafana가 이름의 나머지를 생성합니다.
- **spec.title** – 저장된 쿼리의 제목입니다.
- **spec.description** – 저장된 쿼리의 설명입니다. 설명을 넣지 않으려면 빈 문자열을 사용합니다.
- **spec.tags** – 저장된 쿼리를 정리하고 찾기 위한 태그 목록입니다. 태그를 넣지 않으려면 빈 목록을 사용합니다.
- **spec.isVisible** – 저장된 쿼리가 쿼리 라이브러리에 표시되는지 여부입니다.
- **spec.isLocked** – 저장된 쿼리가 UI에서 잠긴 것으로 표시되는지 여부입니다. 이 플래그는 UI 표시만 제어합니다. 권한은 별도로 적용됩니다.
- **spec.targets** – 저장할 데이터 소스 쿼리입니다.
    - **properties** – 데이터 소스 플러그인이 사용하는 형식의 쿼리입니다. `refId`와 `datasource`를 포함합니다.
    - **variables** – 쿼리에서 템플릿 변수를 바꿀 위치입니다. 쿼리가 템플릿 변수를 사용하지 않으면 빈 객체를 사용합니다.
- **spec.vars** – 선택. 저장된 쿼리가 사용하는 템플릿 변수이며, 각각 `key`와 선택적 `defaultValues`를 가집니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201
Content-Type: application/json

{
  "kind": "Query",
  "apiVersion": "queries.grafana.app/v1",
  "metadata": {
    "name": "cpu-7xkq2",
    "namespace": "default",
    "uid": "a1f3c2e4-9b7d-4c1e-8f2a-3d5b6c7e8f90",
    "resourceVersion": "1762325460000",
    "creationTimestamp": "2026-11-05T06:51:00Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb"
    }
  },
  "spec": {
    "title": "CPU usage by instance",
    "description": "Non-idle CPU usage, grouped by instance",
    "tags": ["cpu", "node"],
    "isVisible": true,
    "isLocked": false,
    "targets": [
      {
        "variables": {},
        "properties": {
          "refId": "A",
          "datasource": {
            "type": "prometheus",
            "uid": "prometheus-uid"
          },
          "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[5m]))"
        }
      }
    ]
  }
}
```

## 저장된 쿼리 업데이트하기

`PUT /apis/queries.grafana.app/v1/namespaces/{namespace}/queries/{name}`

이름으로 식별되는 기존 저장된 쿼리를 교체합니다. 저장된 쿼리 최신 버전의 `metadata.resourceVersion`을 포함하여 전체 객체를 제공합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 저장된 쿼리의 고유 식별자입니다.

**필요한 권한**: `queries:write`

### 요청 예제

다음 예제는 저장된 쿼리를 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/queries.grafana.app/v1/namespaces/default/queries/cpu-usage-by-instance HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "Query",
  "apiVersion": "queries.grafana.app/v1",
  "metadata": {
    "name": "cpu-usage-by-instance",
    "resourceVersion": "1762325460000"
  },
  "spec": {
    "title": "CPU usage by instance",
    "description": "Non-idle CPU usage over 1 minute, grouped by instance",
    "tags": ["cpu", "node"],
    "isVisible": true,
    "isLocked": true,
    "targets": [
      {
        "variables": {},
        "properties": {
          "refId": "A",
          "datasource": {
            "type": "prometheus",
            "uid": "prometheus-uid"
          },
          "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[1m]))"
        }
      }
    ]
  }
}
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Query",
  "apiVersion": "queries.grafana.app/v1",
  "metadata": {
    "name": "cpu-usage-by-instance",
    "namespace": "default",
    "uid": "65327fce-c545-489d-ada5-16f909453d12",
    "resourceVersion": "1762325999000",
    "creationTimestamp": "2026-11-05T06:51:00Z",
    "annotations": {
      "grafana.app/createdBy": "user:u000000001",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2026-11-05T07:00:00Z"
    }
  },
  "spec": {
    "title": "CPU usage by instance",
    "description": "Non-idle CPU usage over 1 minute, grouped by instance",
    "tags": ["cpu", "node"],
    "isVisible": true,
    "isLocked": true,
    "targets": [
      {
        "variables": {},
        "properties": {
          "refId": "A",
          "datasource": {
            "type": "prometheus",
            "uid": "prometheus-uid"
          },
          "expr": "sum by (instance) (rate(node_cpu_seconds_total{mode!=\"idle\"}[1m]))"
        }
      }
    ]
  }
}
```

## 저장된 쿼리 삭제하기

`DELETE /apis/queries.grafana.app/v1/namespaces/{namespace}/queries/{name}`

이름으로 식별되는 기존 저장된 쿼리를 삭제합니다. 이 작업은 되돌릴 수 없습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 저장된 쿼리의 고유 식별자입니다.

**필요한 권한**: `queries:write`

### 요청 예제

다음 예제는 저장된 쿼리를 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/queries.grafana.app/v1/namespaces/default/queries/cpu-usage-by-instance HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Success",
  "code": 200
}
```

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `200` | 성공. | [목록 조회](#list-saved-queries), [조회](#get-a-saved-query), [업데이트](#update-a-saved-query), [삭제](#delete-a-saved-query) |
| `201` | 생성됨. | [생성](#create-a-saved-query) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [생성](#create-a-saved-query), [업데이트](#update-a-saved-query) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [목록 조회](#list-saved-queries), [조회](#get-a-saved-query), [삭제](#delete-a-saved-query) |
| `403` | 접근 거부됨. 예를 들어 참조된 모든 데이터 소스에 대한 쿼리 권한이 없는 경우입니다. | [생성](#create-a-saved-query) |
| `403` | 접근 거부됨. 예를 들어 업데이트된 쿼리에서 참조된 모든 데이터 소스에 대한 쿼리 권한이 없는 경우입니다. | [업데이트](#update-a-saved-query) |
| `404` | 저장된 쿼리를 찾을 수 없거나, 참조된 모든 데이터 소스에 대한 쿼리 권한이 없음. | [조회](#get-a-saved-query), [삭제](#delete-a-saved-query) |
| `404` | 저장된 쿼리를 찾을 수 없거나, 기존 쿼리에서 참조된 모든 데이터 소스에 대한 쿼리 권한이 없음. | [업데이트](#update-a-saved-query) |
| `409` | 충돌(같은 `metadata.name`을 가진 저장된 쿼리가 이미 존재함). | [생성](#create-a-saved-query) |
| `409` | 충돌(읽은 이후 저장된 쿼리가 변경됨). | [업데이트](#update-a-saved-query) |

## 레거시 쿼리 기록 API와의 차이점

저장된 쿼리 API와 레거시 [쿼리 기록 API](api-legacy/query_history.md)는 모두 데이터 소스 쿼리를 서버에 저장하지만 용도가 다릅니다.

- **쿼리 기록**은 각 사용자가 Explore에서 실행한 쿼리를 기록하여 나중에 다시 찾을 수 있게 합니다.
- **저장된 쿼리**는 제목, 설명, 태그와 함께 저장하고 조직과 공유하기로 선택한 쿼리입니다.

서버에 쿼리를 보관하기 위해 쿼리 기록 API를 사용하고 있다면 대신 저장된 쿼리 API를 사용할 수 있습니다. 다음 표는 엔드포인트가 어떻게 대응되는지 보여 줍니다.

| 레거시 엔드포인트 | 저장된 쿼리 엔드포인트 |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| `POST /api/query-history` | `POST /apis/queries.grafana.app/v1/namespaces/{namespace}/queries` |
| `GET /api/query-history` | `GET /apis/queries.grafana.app/v1/namespaces/{namespace}/queries` |
| `PATCH /api/query-history/:uid` | `PATCH /apis/queries.grafana.app/v1/namespaces/{namespace}/queries/{name}` |
| `DELETE /api/query-history/:uid` | `DELETE /apis/queries.grafana.app/v1/namespaces/{namespace}/queries/{name}` |
| `POST` 및 `DELETE /api/query-history/star/:uid` | 대응하는 엔드포인트 없음 |

다음 차이점을 고려하세요.

- **가용성:** 저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.
- **요청 본문:** 레거시 `datasourceUid`와 `queries` 필드는 `spec.targets`에 대응되며, 각 target의 `properties`에는 `datasource`를 포함하여 쿼리 하나가 들어 있습니다. 레거시 `comment` 필드는 `spec.description`에 대응됩니다.
- **검색:** `searchString`, `sort`, `onlyStarred`, `from`/`to` 같은 레거시 검색 매개변수는 목록 엔드포인트에 직접 대응하는 것이 없습니다. 저장된 쿼리를 필터링하려면 Swagger에 문서화된 검색 엔드포인트를 사용하세요.
- **별표:** 저장된 쿼리에는 별표 표시 상태가 없습니다.
