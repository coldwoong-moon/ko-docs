<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/notebooks/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 노트북 HTTP API

!!! note

    Grafana 13.2 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [dashboard.grafana.app/v2beta1](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2beta1)을 참고하세요.**

    이 API는 `beta` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

이 API를 사용하여 [노트북](../../../visualizations/notebooks/index.md)을 관리합니다. 노트북은 텍스트, 코드, 시각화 패널을 하나의 문서에 결합하므로 문제를 조사하고, 발견한 내용을 설명하고, 근거 데이터를 팀과 공유할 수 있습니다.

## 시작하기 전에

**이 API는 베타(`v2beta1`)이며 변경될 수 있습니다**. 버전 관리에 대한 자세한 내용은 [새 API 버전 관리](apis.md#version)를 참고하세요.

노트북은 공개 프리뷰 상태이며 기본적으로 비활성화되어 있습니다. 활성화하려면 `dashboard.notebooks` [기능 토글](../../../setup-grafana/configure-grafana/feature-toggles/index.md)을 켜세요. 기능 토글이 꺼져 있으면 이 페이지의 엔드포인트에 대한 요청은 `403`을 반환합니다.

노트북은 폴더에 저장할 수 없습니다. `grafana.app/folder` 어노테이션을 설정하는 요청은 거부됩니다.

## 요구 사항

기본적으로 Viewer 역할의 사용자는 조직의 모든 노트북을 읽을 수 있고, Editor 역할의 사용자는 노트북을 만들고, 업데이트하고, 삭제할 수도 있습니다. 접근을 사용자 지정하려면 `notebooks:read`, `notebooks:create`, `notebooks:write`, `notebooks:delete` 작업을 사용하세요. 자세한 내용은 [역할 기반 접근 제어 권한](../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

다음 표에는 주요 엔드포인트가 나열되어 있습니다. Swagger 문서에는 `PATCH`로 부분 업데이트를 적용하고, 노트북 모음을 삭제하고, 노트북을 검색하고, 노트북 키를 나열하는 엔드포인트도 있습니다.

**기본 경로:** `/apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------- | ------------------ |
| GET | [노트북 나열하기](#list-notebooks) | `notebooks` |
| GET | [노트북 가져오기](#get-a-notebook) | `notebooks/{name}` |
| POST | [노트북 만들기](#create-a-notebook) | `notebooks` |
| PUT | [노트북 업데이트하기](#update-a-notebook) | `notebooks/{name}` |
| DELETE | [노트북 삭제하기](#delete-a-notebook) | `notebooks/{name}` |

## 노트북 구조

노트북 spec은 [대시보드 v2 spec](dashboard.md#use-the-v2-schema)과 비슷하지만 노트북 레이아웃을 사용합니다. 다음과 같은 필드가 있습니다.

- **title** – 노트북의 제목입니다. 제목 없이 노트북을 만들면 Grafana가 UTC 기준 생성 시각에 따라 이름을 붙입니다. 예: `Notebook 2026-11-05 07:30`.
- **description** – 선택 사항입니다. 노트북의 설명입니다.
- **tags** – 노트북에 연결된 태그입니다. 태그가 없으면 `[]`를 사용합니다.
- **timeSettings** – 노트북의 기본 시간 범위입니다. `from`, `to`, `timezone` 등 대시보드 v2 `timeSettings`와 같은 필드를 사용합니다. Grafana는 항상 `hideTimepicker`를 `false`로 설정합니다.
- **elements** – 요소 이름을 키로 하는 노트북 콘텐츠의 맵입니다. 각 요소는 다음 중 하나입니다.
    - **Cell** – 서술형 콘텐츠입니다. `spec.content`는 `text`가 있는 `Markdown` 콘텐츠이거나, `language`, `code`와 선택적으로 `highlight`(줄 번호 목록) 및 `annotation`이 있는 `Code` 콘텐츠입니다.
    - **Panel** – 쿼리가 포함된 시각화 패널이며 대시보드 v2 패널 형식입니다.
    - **LibraryPanel** – 라이브러리 패널에 대한 참조입니다.
- **layout** – 요소의 순서입니다. `kind`는 `NotebookLayout`이어야 하며, Grafana는 `GridLayout` 같은 대시보드 레이아웃이 있는 요청을 거부합니다. `spec.cells`는 `NotebookLayoutItem` 객체의 순서 있는 목록이며, 각 객체에는 다음 필드가 있습니다.
    - **element** – `elements`의 항목에 대한 참조입니다. `kind`는 `ElementReference`로, `name`은 요소 이름으로 설정합니다.
    - **source** – 셀을 작성한 주체입니다. `user` 또는 `assistant`입니다.
    - **collapsed** – 선택 사항입니다. UI에서 셀 본문을 숨길지 여부입니다.

## 노트북 나열하기

`GET /apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/notebooks`

조직의 노트북을 반환합니다. `limit` 쿼리 매개변수를 사용하여 반환되는 노트북의 최대 수를 제어합니다. 더 많은 노트북을 가져오려면 응답의 `continue` 토큰을 사용하여 다음 페이지를 가져오세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택 사항): 반환할 노트북의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 continue 토큰입니다.

**필요한 권한**: `notebooks:read`

### 요청 예

다음 예제는 노트북을 나열하는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v2beta1/namespaces/default/notebooks?limit=1 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "NotebookList",
  "apiVersion": "dashboard.grafana.app/v2beta1",
  "metadata": {
    "resourceVersion": "1762327800000000",
    "continue": "eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ=="
  },
  "items": [
    {
      "kind": "Notebook",
      "apiVersion": "dashboard.grafana.app/v2beta1",
      "metadata": {
        "name": "high-latency-investigation",
        "namespace": "default",
        "resourceVersion": "1762327800000000",
        "creationTimestamp": "2026-11-05T07:30:00Z"
      },
      "spec": {
        "title": "High latency investigation",
        "tags": ["incident"],
        ...
      }
    }
  ]
}
```

## 노트북 가져오기

`GET /apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/notebooks/{name}`

지정한 이름의 노트북을 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: `metadata.name`에 있는 노트북의 이름입니다.

**필요한 권한**: `notebooks:read`

### 요청 예

다음 예제는 노트북을 가져오는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v2beta1/namespaces/default/notebooks/high-latency-investigation HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

응답에는 전체 노트북이 포함됩니다. 예는 [노트북 만들기](#create-a-notebook)의 응답을 참고하세요.

## 노트북 만들기

`POST /apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/notebooks`

노트북을 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**: `notebooks:create`

### 요청 예

다음 노트북에는 Markdown 셀과 그 뒤를 잇는 시계열 패널이 있습니다.

```http
POST /apis/dashboard.grafana.app/v2beta1/namespaces/default/notebooks HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "high-latency-investigation"
  },
  "spec": {
    "title": "High latency investigation",
    "tags": ["incident"],
    "timeSettings": {
      "from": "now-6h",
      "to": "now",
      "timezone": "browser",
      "autoRefresh": "",
      "autoRefreshIntervals": ["5s", "10s", "30s", "1m", "5m", "15m", "30m", "1h", "2h", "1d"],
      "hideTimepicker": false,
      "fiscalYearStartMonth": 0
    },
    "elements": {
      "cell-1": {
        "kind": "Cell",
        "spec": {
          "content": {
            "kind": "Markdown",
            "spec": {
              "text": "## Summary\nLatency increased after the 07:00 deployment."
            }
          }
        }
      },
      "panel-1": {
        "kind": "Panel",
        "spec": {
          "id": 1,
          "title": "Targets up",
          "links": [],
          "data": {
            "kind": "QueryGroup",
            "spec": {
              "queries": [
                {
                  "kind": "PanelQuery",
                  "spec": {
                    "refId": "A",
                    "hidden": false,
                    "query": {
                      "kind": "DataQuery",
                      "group": "prometheus",
                      "version": "v0",
                      "datasource": {
                        "name": "prometheus-uid"
                      },
                      "spec": {
                        "expr": "up"
                      }
                    }
                  }
                }
              ],
              "transformations": [],
              "queryOptions": {}
            }
          },
          "vizConfig": {
            "kind": "VizConfig",
            "group": "timeseries",
            "version": "13.0.0",
            "spec": {
              "options": {},
              "fieldConfig": {
                "defaults": {},
                "overrides": []
              }
            }
          }
        }
      }
    },
    "layout": {
      "kind": "NotebookLayout",
      "spec": {
        "cells": [
          {
            "kind": "NotebookLayoutItem",
            "spec": {
              "element": {
                "kind": "ElementReference",
                "name": "cell-1"
              },
              "source": "user"
            }
          },
          {
            "kind": "NotebookLayoutItem",
            "spec": {
              "element": {
                "kind": "ElementReference",
                "name": "panel-1"
              },
              "source": "user"
            }
          }
        ]
      }
    }
  }
}
```

JSON 본문 스키마:

- **metadata.name** – 선택 사항입니다. 노트북의 고유 식별자입니다. Grafana가 생성하게 하려면 대신 `metadata.generateName`을 사용하세요.
- **spec** – 노트북 콘텐츠입니다. 자세한 내용은 [노트북 구조](#notebook-structure)를 참고하세요.

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201
Content-Type: application/json

{
  "kind": "Notebook",
  "apiVersion": "dashboard.grafana.app/v2beta1",
  "metadata": {
    "name": "high-latency-investigation",
    "namespace": "default",
    "uid": "b6b4ea2a-0d4b-4b6f-9a0b-5d2a1c0f0e11",
    "resourceVersion": "1762327800000000",
    "generation": 1,
    "creationTimestamp": "2026-11-05T07:30:00Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb"
    }
  },
  "spec": {
    "title": "High latency investigation",
    "tags": ["incident"],
    ...
  }
}
```

## 노트북 업데이트하기

`PUT /apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/notebooks/{name}`

지정한 이름의 노트북을 교체합니다. 다른 사용자가 변경한 내용을 덮어쓰지 않도록, 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하여 노트북 전체를 보내세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 노트북의 이름입니다.

**필요한 권한**: `notebooks:write`

### 요청 예

다음 예제는 노트북을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/dashboard.grafana.app/v2beta1/namespaces/default/notebooks/high-latency-investigation HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "high-latency-investigation",
    "resourceVersion": "1762327800000000"
  },
  "spec": {
    "title": "High latency investigation - resolved",
    "tags": ["incident", "resolved"],
    ...
  }
}
```

JSON 본문 스키마:

- **metadata.name** – 노트북의 이름입니다. 경로의 `name`과 일치해야 합니다.
- **metadata.resourceVersion** – 선택 사항입니다. 업데이트하려는 리소스 버전입니다. 노트북을 읽은 후 변경되었다면 요청은 `409`로 실패합니다.
- **spec** – 노트북의 전체 콘텐츠입니다. 자세한 내용은 [노트북 구조](#notebook-structure)를 참고하세요.

응답에는 업데이트된 노트북이 포함됩니다.

### 응답 예

응답에는 업데이트된 노트북이 포함됩니다. 예는 [노트북 만들기](#create-a-notebook)의 응답을 참고하세요.

## 노트북 삭제하기

`DELETE /apis/dashboard.grafana.app/v2beta1/namespaces/{namespace}/notebooks/{name}`

지정한 이름의 노트북을 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 노트북의 이름입니다.

**필요한 권한**: `notebooks:delete`

### 요청 예

다음 예제는 노트북을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/dashboard.grafana.app/v2beta1/namespaces/default/notebooks/high-latency-investigation HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Success",
  "details": {
    "name": "high-latency-investigation",
    "group": "dashboard.grafana.app",
    "kind": "notebooks",
    "uid": "b6b4ea2a-0d4b-4b6f-9a0b-5d2a1c0f0e11"
  }
}
```

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-notebooks), [가져오기](#get-a-notebook), [업데이트](#update-a-notebook), [삭제](#delete-a-notebook) |
| `201` | 생성됨. | [만들기](#create-a-notebook) |
| `201` | 노트북이 없는 경우 생성됨. | [업데이트](#update-a-notebook) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [만들기](#create-a-notebook), [업데이트](#update-a-notebook) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨 또는 노트북이 활성화되지 않음. | 모든 엔드포인트 |
| `404` | 찾을 수 없음. | [가져오기](#get-a-notebook), [삭제](#delete-a-notebook) |
| `409` | 충돌(같은 `metadata.name`을 가진 노트북이 이미 있음). | [만들기](#create-a-notebook) |
| `409` | 충돌(노트북을 읽은 후 변경됨). | [업데이트](#update-a-notebook) |
| `422` | 유효하지 않은 노트북. 예를 들어 `grafana.app/folder` 어노테이션을 설정했거나 셀 ID가 잘못된 경우입니다. | [만들기](#create-a-notebook), [업데이트](#update-a-notebook) |
