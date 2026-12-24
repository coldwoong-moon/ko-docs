<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/dashboard/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 API

!!! note

    Grafana 12.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 더 알아보려면 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    이 API는 레거시 `/api/dashboards/*` 엔드포인트를 대체하지만, 모든 레거시 엔드포인트에 정확히 일치하는 엔드포인트가 있는 것은 아닙니다.

    **이 문서에는 API의 최신 버전이 포함되어 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [dashboard.grafana.app/v1](https://play.grafana.org/swagger?api=dashboard.grafana.app-v1)과 [dashboard.grafana.app/v2](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2)를 참고하세요.**

## API 버전

대시보드 API는 같은 대시보드를 두 가지 스키마로 제공합니다. 보내고 받으려는 대시보드 JSON에 맞는 버전을 선택하세요.

| 버전 | 대시보드 스키마 | Swagger |
| ------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `v1` | `spec`에 `panels`, `templating`, `time`이 있는 클래식 JSON 모델 | [dashboard.grafana.app/v1](https://play.grafana.org/swagger?api=dashboard.grafana.app-v1) |
| `v2` | `spec`에 `elements`, `layout`, `variables`, `timeSettings`가 있는 대시보드 스키마 v2 | [dashboard.grafana.app/v2](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2) |

두 버전은 같은 엔드포인트, 쿼리 매개변수, 권한을 사용합니다. 경로의 버전과 `spec`의 형태만 달라집니다. 예를 들어 v2 스키마로 대시보드를 다루려면 `/apis/dashboard.grafana.app/v2/namespaces/{namespace}/dashboards`를 사용합니다.

Grafana가 변환해 주므로, 저장된 스키마와 관계없이 어느 버전으로든 모든 대시보드를 읽을 수 있습니다. 자세한 내용은 [v2 스키마 사용하기](#use-the-v2-schema)를 참고하세요.

Grafana는 이전 버전인 `v0alpha1`, `v1beta1`, `v2alpha1`, `v2beta1`도 제공합니다. 대신 `v1` 또는 `v2`를 사용하세요.

!!! note

    `dashboard.grafana.app` API 그룹은 이 문서에서 다루지 않는 다른 리소스도 제공합니다.

    - **라이브러리 패널:** `v0alpha1`의 `librarypanels` 리소스입니다.
    - **스냅샷:** `v0alpha1`의 `snapshots` 리소스입니다.
    - **검색:** `v0alpha1`의 `search` 엔드포인트입니다.
    - **노트북:** `v2beta1`의 `notebooks` 리소스입니다. [노트북 HTTP API](notebooks.md)를 참고하세요.
    - **전역 변수:** `v2`의 `variables` 리소스입니다. Grafana는 같은 스키마를 사용하는 `v2beta1`에서도 이를 제공합니다.

    노트북과 전역 변수는 해당 기능이 활성화된 경우에만 사용할 수 있습니다. 이 리소스의 엔드포인트는 다음 Swagger 페이지를 참고하세요. 라이브러리 패널, 스냅샷, 검색은 [dashboard.grafana.app/v0alpha1](https://play.grafana.org/swagger?api=dashboard.grafana.app-v0alpha1), 노트북은 [dashboard.grafana.app/v2beta1](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2beta1), 전역 변수는 [dashboard.grafana.app/v2](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2)입니다.

[v2 스키마 사용하기](#use-the-v2-schema)를 제외한 다음 절의 예제는 `v1`을 사용합니다.

## 요구 사항

Grafana Enterprise 또는 Grafana Cloud를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/dashboard.grafana.app/v1/namespaces/{namespace}/`

`{namespace}`를 자신의 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용할지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------------------------------- | ---------------------- |
| POST | [대시보드 생성하기](#create-dashboard) | `dashboards` |
| PUT | [대시보드 업데이트하기](#update-dashboard) | `dashboards/{uid}` |
| GET | [대시보드 조회하기](#get-dashboard) | `dashboards/{uid}` |
| GET | [대시보드 조회하기(DTO 형식)](#retrieve-additional-access-information) | `dashboards/{uid}/dto` |
| GET | [대시보드 목록 조회하기](#list-dashboards) | `dashboards` |
| DELETE | [대시보드 삭제하기](#delete-dashboard) | `dashboards/{uid}` |

## 대시보드 생성하기

`POST /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards`

새 대시보드를 생성합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**:

설명은 [소개](#dashboard-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards:create` | <ul><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
| `dashboards:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 대시보드를 생성하는 요청을 보여 줍니다.

```http
POST /apis/dashboard.grafana.app/v1/namespaces/default/dashboards HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "gdxccn",
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b"
    },
  },
  "spec": {
    "annotations": {
    "list": [
      {
        "datasource": {
          "type": "datasource",
          "uid": "grafana"
        },
        "enable": true,
        "hide": false,
        "iconColor": "red",
        "name": "Example annotation",
        "target": {
          "limit": 100,
          "matchAny": false,
          "tags": [],
          "type": "dashboard"
        }
      }]
    },
    "editable": true,
    "fiscalYearStartMonth": 0,
    "graphTooltip": 0,
    "links": [
      {
        "asDropdown": false,
        "icon": "external link",
        "includeVars": false,
        "keepTime": false,
        "tags": [],
        "targetBlank": false,
        "title": "Example Link",
        "tooltip": "",
        "type": "dashboards",
        "url": ""
      }
    ],
    "panels": [
      {
        "datasource": {
          "type": "datasource",
          "uid": "grafana"
        },
        "description": "With a description",
        "fieldConfig": {
          "defaults": {
            "color": {
              "mode": "palette-classic"
            },
            "custom": {
              "axisBorderShow": false,
              "axisCenteredZero": false,
              "axisColorMode": "text",
              "axisLabel": "",
              "axisPlacement": "auto",
              "barAlignment": 0,
              "barWidthFactor": 0.6,
              "drawStyle": "line",
              "fillOpacity": 0,
              "gradientMode": "none",
              "hideFrom": {
                "legend": false,
                "tooltip": false,
                "viz": false
              },
              "insertNulls": false,
              "lineInterpolation": "linear",
              "lineWidth": 1,
              "pointSize": 5,
              "scaleDistribution": {
                "type": "linear"
              },
              "showPoints": "auto",
              "spanNulls": false,
              "stacking": {
                "group": "A",
                "mode": "none"
              },
              "thresholdsStyle": {
                "mode": "off"
              }
            },
            "mappings": [],
            "thresholds": {
              "mode": "absolute",
              "steps": [
                {
                  "color": "green"
                },
                {
                  "color": "red",
                  "value": 80
                }
              ]
            }
          },
          "overrides": []
        },
        "gridPos": {
          "h": 8,
          "w": 12,
          "x": 0,
          "y": 0
        },
        "id": 1,
        "options": {
          "legend": {
            "calcs": [],
            "displayMode": "list",
            "placement": "bottom",
            "showLegend": true
          },
          "tooltip": {
            "hideZeros": false,
            "mode": "single",
            "sort": "none"
          }
        },
        "pluginVersion": "12.0.0",
        "targets": [
          {
            "datasource": {
              "type": "datasource",
              "uid": "grafana"
            },
            "refId": "A"
          }
        ],
        "title": "Example panel",
        "type": "timeseries"
      }
    ],
    "preload": false,
    "schemaVersion": 41,
    "tags": ["example"],
    "templating": {
      "list": [
        {
          "current": {
            "text": "",
            "value": ""
          },
          "definition": "",
          "description": "example description",
          "label": "ExampleLabel",
          "name": "ExampleVariable",
          "options": [],
          "query": "",
          "refresh": 1,
          "regex": "cluster",
          "type": "query"
        }
      ]
    },
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "timepicker": {},
    "timezone": "browser",
    "title": "Example Dashboard",
    "version": 0
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – Grafana [고유 식별자](apis.md#name-name)입니다. 이 값을 제공하지 않으려면 대신 metadata.generateName을 무작위로 생성되는 `uid`에 사용할 접두사로 설정합니다(빈 문자열일 수 없습니다).
- **metadata.annotations.grafana.app/folder** - 선택적 필드로, 대시보드를 생성할 폴더의 고유 식별자입니다.
- **spec** – 대시보드 JSON입니다.

!!! note

    metadata 필드의 사용자 지정 레이블과 어노테이션은 일부 인스턴스에서 지원되며, 이 API가 정식 출시되면 모든 인스턴스에서 완전히 지원될 예정입니다. 인스턴스에서 아직 지원되지 않으면 무시됩니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=UTF-8
Content-Length: 485

{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "gdxccn",
    "namespace": "default",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX",
    "resourceVersion": "1",
    "generation": 1,
    "creationTimestamp": "2025-04-24T20:35:29Z",
    "labels": {
      "grafana.app/deprecatedInternalID": "11"
    },
    "annotations": {
      "grafana.app/createdBy": "service-account:dejwtrofg77y8d",
      "grafana.app/folder": "fef30w4jaxla8b"
    },
    "managedFields": [
      {
        "manager": "curl",
        "operation": "Update",
        "apiVersion": "dashboard.grafana.app/v0alpha1",
        "time": "2025-04-24T20:35:29Z",
        "fieldsType": "FieldsV1",
        "fieldsV1": {
          "f:spec": {
            "f:annotations": {
              ".": {},
              "f:list": {}
            },
            "f:editable": {},
            "f:fiscalYearStartMonth": {},
            "f:graphTooltip": {},
            "f:links": {},
            "f:panels": {},
            "f:preload": {},
            "f:schemaVersion": {},
            "f:tags": {},
            "f:templating": {
              ".": {},
              "f:list": {}
            },
            "f:time": {
              ".": {},
              "f:from": {},
              "f:to": {}
            },
            "f:timepicker": {},
            "f:timezone": {},
            "f:title": {},
            "f:version": {}
          }
        }
      }
    ]
  },
  "spec": {
    "annotations": {
      "list": [
        {
          "datasource": {
            "type": "datasource",
            "uid": "grafana"
          },
          "enable": true,
          "hide": false,
          "iconColor": "red",
          "name": "Example annotation",
          "target": {
            "limit": 100,
            "matchAny": false,
            "tags": [],
            "type": "dashboard"
          }
        }
      ]
    },
    "editable": true,
    "fiscalYearStartMonth": 0,
    "graphTooltip": 0,
    "links": [
      {
        "asDropdown": false,
        "icon": "external link",
        "includeVars": false,
        "keepTime": false,
        "tags": [],
        "targetBlank": false,
        "title": "Example Link",
        "tooltip": "",
        "type": "dashboards",
        "url": ""
      }
    ],
    "panels": [
      {
        "datasource": {
          "type": "datasource",
          "uid": "grafana"
        },
        "description": "With a description",
        "fieldConfig": {
          "defaults": {
            "color": {
              "mode": "palette-classic"
            },
            "custom": {
              "axisBorderShow": false,
              "axisCenteredZero": false,
              "axisColorMode": "text",
              "axisLabel": "",
              "axisPlacement": "auto",
              "barAlignment": 0,
              "barWidthFactor": 0.6,
              "drawStyle": "line",
              "fillOpacity": 0,
              "gradientMode": "none",
              "hideFrom": {
                "legend": false,
                "tooltip": false,
                "viz": false
              },
              "insertNulls": false,
              "lineInterpolation": "linear",
              "lineWidth": 1,
              "pointSize": 5,
              "scaleDistribution": {
                "type": "linear"
              },
              "showPoints": "auto",
              "spanNulls": false,
              "stacking": {
                "group": "A",
                "mode": "none"
              },
              "thresholdsStyle": {
                "mode": "off"
              }
            },
            "mappings": [],
            "thresholds": {
              "mode": "absolute",
              "steps": [
                {
                  "color": "green"
                },
                {
                  "color": "red",
                  "value": 80
                }
              ]
            }
          },
          "overrides": []
        },
        "gridPos": {
          "h": 8,
          "w": 12,
          "x": 0,
          "y": 0
        },
        "id": 1,
        "options": {
          "legend": {
            "calcs": [],
            "displayMode": "list",
            "placement": "bottom",
            "showLegend": true
          },
          "tooltip": {
            "hideZeros": false,
            "mode": "single",
            "sort": "none"
          }
        },
        "pluginVersion": "12.0.0",
        "targets": [
          {
            "datasource": {
              "type": "datasource",
              "uid": "grafana"
            },
            "refId": "A"
          }
        ],
        "title": "Example panel",
        "type": "timeseries"
      }
    ],
    "preload": false,
    "schemaVersion": 41,
    "tags": [
      "example"
    ],
    "templating": {
      "list": [
        {
          "current": {
            "text": "",
            "value": ""
          },
          "definition": "",
          "description": "example description",
          "label": "ExampleLabel",
          "name": "ExampleVariable",
          "options": [],
          "query": "",
          "refresh": 1,
          "regex": "cluster",
          "type": "query"
        }
      ]
    },
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "timepicker": {},
    "timezone": "browser",
    "title": "Example Dashboard"
  },
  "status": {}
```

## 대시보드 업데이트하기

`PUT /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/{uid}`

대시보드 `uid`로 기존 대시보드를 업데이트합니다. 해당 `uid`를 가진 대시보드가 없고 요청 본문에 `metadata.resourceVersion`이 없으면 Grafana는 대시보드를 생성하고 `201 Created`를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 대시보드의 고유 식별자입니다. 대시보드 응답의 `metadata.uid` 필드가 *아니라* `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#dashboard-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards:write` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 대시보드를 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/gdxccn HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "gdxccn",
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b",
      "grafana.app/message": "commit message"
    }
  },
  "spec": {
    "title": "New dashboard - updated",
    "schemaVersion": 41,
    ...
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – [고유 식별자](apis.md#name-name)입니다.
- **metadata.annotations.grafana.app/folder** - 선택적 필드로, 대시보드를 생성할 폴더의 고유 식별자입니다.
- **metadata.annotations.grafana.app/message** - 선택적 필드로, 버전 이력의 커밋 메시지를 설정합니다.
- **spec** – 대시보드 JSON입니다.

!!! note

    metadata 필드의 사용자 지정 레이블과 어노테이션은 일부 인스턴스에서 지원되며, 이 API가 정식 출시되면 모든 인스턴스에서 완전히 지원될 예정입니다. 인스턴스에서 아직 지원되지 않으면 무시됩니다.

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 485

{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "gdxccn",
    "namespace": "default",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX",
    "resourceVersion": "2",
    "generation": 2,
    "creationTimestamp": "2025-03-06T19:57:18Z",
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b",
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2025-03-07T02:58:36Z"
    }
  },
  "spec": {
    "schemaVersion": 41,
    "title": "New dashboard - updated",
    ...
  }
}
```

## 대시보드 조회하기

`GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/{uid}`

대시보드 `uid`로 대시보드를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 대시보드의 고유 식별자입니다. 대시보드 응답의 `metadata.uid` 필드가 *아니라* `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#dashboard-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards:read` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 대시보드를 조회하는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/gdxccn HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 485

{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "name": "gdxccn",
    "namespace": "default",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX",
    "resourceVersion": "2",
    "generation": 2,
    "creationTimestamp": "2025-03-06T19:57:18Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2025-03-07T02:58:36Z"
    }
  },
  "spec": {
    "schemaVersion": 41,
    "title": "New dashboard - updated",
    ...
  }
}
```

### 추가 접근 정보 조회하기

`GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/{uid}/dto`

추가 접근 정보와 함께 대시보드를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 대시보드의 고유 식별자입니다. 대시보드 응답의 `metadata.uid` 필드가 *아니라* `metadata.name` 필드에 해당합니다.

#### 요청 예제

다음 예제는 추가 접근 정보와 함께 대시보드를 조회하는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/gdxccn/dto HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

#### 응답 예제

`GET` 응답에는 공개 대시보드인지 여부나 요청한 사용자의 대시보드 권한(admin, editor) 같은 데이터를 담은 추가 `access` 섹션이 포함됩니다. 응답의 나머지 부분은 [대시보드 조회하기](#get-dashboard)의 응답을 참고하세요.

## 대시보드 목록 조회하기

`GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards`

주어진 조직의 모든 대시보드를 나열합니다. `limit` 쿼리 매개변수로 반환되는 최대 대시보드 수를 제어할 수 있습니다. 그런 다음 반환된 `continue` 토큰을 사용하여 대시보드의 다음 페이지를 가져올 수 있습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택): 반환할 최대 대시보드 수입니다.
- **`continue`**(선택): 다음 페이지를 가져오기 위한 이전 응답의 continue 토큰입니다.

**필요한 권한**:

설명은 [소개](#dashboard-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards:read` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 대시보드 목록을 조회하는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards?limit=1 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 644

{
  "kind": "DashboardList",
  "apiVersion": "dashboard.grafana.app/v1alpha1",
  "metadata": {
    "resourceVersion": "1741315830000",
    "continue": "eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ=="
  },
  "items": [
    {
      "kind": "Dashboard",
      "apiVersion": "dashboard.grafana.app/v1alpha1",
      "metadata": {
        "name": "gpqcmf",
        "namespace": "default",
        "uid": "VQyL7pNTpfGPNlPM6HRJSePrBg5dXmxr4iPQL7txLtwX",
        "resourceVersion": "1",
        "generation": 1,
        "creationTimestamp": "2025-03-06T19:50:30Z",
        "annotations": {
          "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedTimestamp": "2025-03-06T19:50:30Z"
        }
      },
      "spec": {
        "schemaVersion": 41,
        "title": "New dashboard",
        "uid": "gpqcmf",
        "version": 1,
        ...
      }
    }
  ]
}
```

`metadata.continue` 필드에는 다음 페이지를 가져올 토큰이 들어 있습니다.

### continue 토큰을 사용하는 후속 요청 예제

다음 예제는 이전 응답의 `continue` 토큰을 사용하여 다음 페이지를 요청하는 것을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards?limit=1&continue=eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ== HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 후속 응답 예제

다음 예제는 다음 페이지의 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8

{
  "kind": "DashboardList",
  "apiVersion": "dashboard.grafana.app/v1alpha1",
  "items": [
    {
      "kind": "Dashboard",
      "apiVersion": "dashboard.grafana.app/v1alpha1",
      "metadata": {
        "name": "hpqcmg",
        "namespace": "default",
        "uid": "WQyL7pNTpfGPNlPM6HRJSePrBg5dXmxr4iPQL7txLtwY",
        "resourceVersion": "1",
        "generation": 1,
        "creationTimestamp": "2025-03-06T19:51:31Z",
        "annotations": {
          "grafana.app/createdBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
          "grafana.app/updatedTimestamp": "2025-03-06T19:51:31Z"
        }
      },
      "spec": {
        "schemaVersion": 41,
        "title": "Another dashboard",
        "uid": "hpqcmg",
        "version": 1,
        ...
      }
    }
  ]
}
```

메타데이터에 `continue` 필드가 없는 응답을 받을 때까지 갱신된 `continue` 토큰으로 계속 요청합니다. 그런 응답은 마지막 페이지에 도달했음을 나타냅니다.

## 대시보드 이력 목록 조회하기

특정 쿼리 매개변수와 함께 목록 엔드포인트를 사용하여 대시보드의 전체 버전 이력을 가져올 수 있습니다. 자세한 내용과 예제는 [리소스 이력 HTTP API](https://grafana.com/docs/grafana/latest/developers/http_api/resource-history/)를 참고하세요.

## 대시보드 삭제하기

`DELETE /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/{uid}`

대시보드 `uid`로 대시보드를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{uid}`: 대시보드의 고유 식별자입니다. 대시보드 응답의 `metadata.uid` 필드가 *아니라* `metadata.name` 필드에 해당합니다.

**필요한 권한**:

설명은 [소개](#dashboard-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `dashboards:delete` | <ul><li>`dashboards:*`</li><li>`dashboards:uid:*`</li><li>`folders:*`</li><li>`folders:uid:*`</li></ul> |
{ .no-spacing-list }

### 요청 예제

다음 예제는 대시보드를 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/gdxccn HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Content-Length: 78

{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Success",
  "details": {
    "name": "gdxccn",
    "group": "dashboard.grafana.app",
    "kind": "dashboards",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX"
  }
}
```

## v2 스키마 사용하기

대시보드 스키마 v2로 대시보드를 생성, 업데이트하고 읽으려면 경로에 `v2` 버전을 사용합니다. 엔드포인트, 쿼리 매개변수, 필요한 권한, 상태 코드는 `v1`과 같습니다.

v2 스키마에서 패널은 `spec.elements`에 한 번 정의되고 `spec.layout`에 의해 대시보드에 배치됩니다. 변수, 시간 설정, 어노테이션에는 각각 최상위 필드가 있습니다.

### v2 스키마로 대시보드 생성하기

`POST /apis/dashboard.grafana.app/v2/namespaces/{namespace}/dashboards`

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용할지 더 알아보려면 [API 개요](apis.md)를 참고하세요.

#### 요청 예제

다음 예제는 v2 스키마로 대시보드를 생성하는 요청을 보여 줍니다.

```http
POST /apis/dashboard.grafana.app/v2/namespaces/default/dashboards HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "name": "gdxccn",
    "annotations": {
      "grafana.app/folder": "fef30w4jaxla8b"
    }
  },
  "spec": {
    "title": "Example Dashboard",
    "description": "",
    "tags": ["example"],
    "cursorSync": "Off",
    "preload": false,
    "editable": true,
    "links": [],
    "annotations": [],
    "variables": [],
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
      "panel-1": {
        "kind": "Panel",
        "spec": {
          "id": 1,
          "title": "Example panel",
          "description": "With a description",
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
      "kind": "GridLayout",
      "spec": {
        "items": [
          {
            "kind": "GridLayoutItem",
            "spec": {
              "x": 0,
              "y": 0,
              "width": 12,
              "height": 8,
              "element": {
                "kind": "ElementReference",
                "name": "panel-1"
              }
            }
          }
        ]
      }
    }
  }
}
```

JSON 본문 스키마는 다음과 같습니다.

- **metadata.name** – Grafana [고유 식별자](apis.md#name-name)입니다. 이 값을 제공하지 않으려면 `metadata.generateName`을 생성될 UID에 사용할 접두사로 설정합니다.
- **metadata.annotations.grafana.app/folder** – 선택. 대시보드를 생성할 폴더의 고유 식별자입니다.
- **spec.title**, **spec.description**, **spec.tags** – 대시보드의 제목, 설명, 태그입니다.
- **spec.elements** – 대시보드의 패널과 라이브러리 패널이며, 대시보드 안에서 고유한 이름을 키로 사용합니다.
    - **data** – 패널의 쿼리입니다. 각 쿼리는 `group`을 데이터 소스 유형으로, `datasource.name`을 데이터 소스 UID로 설정합니다.
    - **vizConfig** – 패널의 시각화입니다. `group`은 시각화 플러그인 ID입니다. 예: `timeseries`.
- **spec.layout** – 대시보드에 요소를 배치하는 방법입니다. 각 레이아웃 항목은 이름으로 요소를 참조합니다. 레이아웃은 `GridLayout`, `AutoGridLayout`, `RowsLayout` 또는 `TabsLayout`일 수 있습니다.
- **spec.variables** – 대시보드 변수입니다.
- **spec.timeSettings** – 기본 시간 범위, 시간대, 새로 고침 설정입니다.
- **spec.annotations** – 대시보드의 어노테이션 쿼리입니다.
- **spec.links** – 다른 대시보드나 외부 웹사이트로 가는 링크입니다.
- **spec.cursorSync** – 패널이 십자선이나 툴팁을 공유하는지 여부입니다. `Off`, `Crosshair`, 또는 `Tooltip`입니다.

#### 응답 예제

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=UTF-8

{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v2",
  "metadata": {
    "name": "gdxccn",
    "namespace": "default",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX",
    "resourceVersion": "1",
    "generation": 1,
    "creationTimestamp": "2026-11-05T06:51:00Z",
    "annotations": {
      "grafana.app/createdBy": "service-account:dejwtrofg77y8d",
      "grafana.app/folder": "fef30w4jaxla8b"
    }
  },
  "spec": {
    "title": "Example Dashboard",
    ...
  },
  "status": {}
}
```

### 다른 스키마로 저장된 대시보드 읽기

저장된 스키마와 일치하지 않는 버전으로 대시보드를 읽으면 Grafana가 변환합니다. 예를 들어 `v1`로 저장된 대시보드를 `v2` 엔드포인트로 읽을 수 있습니다.

변환에 실패하면 응답에 `status.conversion` 객체가 포함됩니다.

```json
{
  "kind": "Dashboard",
  "apiVersion": "dashboard.grafana.app/v2",
  "metadata": {
    "name": "gdxccn",
    ...
  },
  "spec": {
    ...
  },
  "status": {
    "conversion": {
      "failed": true,
      "storedVersion": "v1",
      "error": "<CONVERSION_ERROR>"
    }
  }
}
```

`status.conversion` 객체에는 다음 필드가 있습니다.

- **failed** – 변환에 실패했는지 여부입니다. `true`이면 응답의 `spec`이 유효하지 않습니다. `storedVersion`의 버전으로 대시보드를 다시 읽으세요.
- **storedVersion** – 대시보드를 저장한 버전입니다. 이 버전으로 대시보드를 읽으면 항상 성공합니다.
- **error** – 변환 오류 메시지입니다.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 성공. | [업데이트](#update-dashboard), [조회](#get-dashboard), [추가 정보 조회](#retrieve-additional-access-information), [목록 조회](#list-dashboards), [삭제](#delete-dashboard) |
| `201` | 생성됨. | [대시보드 생성하기](#create-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
| `201` | 대시보드가 없는 경우 생성됨. | [업데이트](#update-dashboard) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 누락되었거나 유효하지 않은 필드). | [대시보드 생성하기](#create-dashboard), [업데이트](#update-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
| `400` | 잘못된 요청(대시보드가 파일로 프로비저닝됨). | [삭제](#delete-dashboard) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. 예를 들어 폴더에 접근할 수 없거나 대시보드 할당량에 도달한 경우입니다. | [대시보드 생성하기](#create-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
| `403` | 접근 거부됨. 예를 들어 폴더에 접근할 수 없는 경우입니다. | [업데이트](#update-dashboard) |
| `403` | 접근 거부됨. | [조회](#get-dashboard), [추가 정보 조회](#retrieve-additional-access-information), [목록 조회](#list-dashboards), [삭제](#delete-dashboard) |
| `404` | 폴더가 존재하지 않음. | [대시보드 생성하기](#create-dashboard), [업데이트](#update-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
| `404` | 찾을 수 없음. | [조회](#get-dashboard), [추가 정보 조회](#retrieve-additional-access-information), [삭제](#delete-dashboard) |
| `409` | 충돌(같은 `uid`를 가진 대시보드가 이미 존재함). | [대시보드 생성하기](#create-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
| `409` | 충돌(읽은 이후 대시보드가 변경됨). | [업데이트](#update-dashboard) |
| `422` | 대시보드가 스키마와 일치하지 않음. | [대시보드 생성하기](#create-dashboard), [업데이트](#update-dashboard), [v2 스키마로 대시보드 생성하기](#create-a-dashboard-with-the-v2-schema) |
