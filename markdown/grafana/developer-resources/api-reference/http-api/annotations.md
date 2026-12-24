<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 어노테이션 API

!!! note

    Grafana 12.4 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [어노테이션 API](api-legacy/annotations.md)는 아직 사용할 수 있으며, 중단을 피할 수 있도록 제거는 충분히 앞서 공지됩니다. 두 API가 어떻게 대응하는지와 마이그레이션 방법을 자세히 알아보려면 [레거시 어노테이션 API에서 마이그레이션하기](#migrate-from-the-legacy-annotations-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [annotation.grafana.app/v0alpha1](https://play.grafana.org/swagger?api=annotation.grafana.app-v0alpha1)을 참고하세요.**

    이 API는 `alpha` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

어노테이션은 텍스트와 태그로 시간상의 지점이나 영역을 표시합니다. `dashboardUID`가 있는 어노테이션은 해당 대시보드에 속하며, 단일 패널에 속할 수도 있습니다. `dashboardUID`가 없는 어노테이션은 조직 어노테이션이며, Grafana 어노테이션 데이터 소스를 사용하는 모든 대시보드에 표시할 수 있습니다.

## 시작하기 전에

**이 API는 알파(`v0alpha1`)이며 변경될 수 있습니다**. 버전 관리에 대한 자세한 내용은 [새 API 버전 관리](apis.md#version)를 참고하세요.

사용 가능 여부는 Grafana를 실행하는 환경에 따라 다릅니다.

- **Grafana Cloud:** API가 점진적으로 출시되고 있으며 아직 스택에서 사용하지 못할 수 있습니다.
- **자체 관리형 Grafana:** API는 기본적으로 비활성화되어 있습니다. 활성화하려면 Grafana 설정의 [`[annotations.app_platform]`](../../../setup-grafana/configure-grafana/index.md#annotationsapp_platform) 절에서 `enabled = true`를 설정하세요.

**경보 어노테이션은 아직 이 API에서 사용할 수 없습니다**

## 요구 사항

Grafana Enterprise 또는 Grafana Cloud를 실행하는 경우, `annotations:read`나 `annotations:create`처럼 해당 작업에 맞는 `annotations` 작업(action)이 어노테이션 유형과 일치하는 범위로 필요합니다.

- **조직 어노테이션**(`dashboardUID` 없음): `annotations:*`, `annotations:type:*` 또는 `annotations:type:organization`.
- **대시보드 어노테이션**: `dashboards:*` 또는 `dashboards:uid:<DASHBOARD_UID>`. 또는 대시보드가 들어 있는 폴더에 대한 동등한 `folders:*`나 `folders:uid:<FOLDER_UID>` 범위.

태그를 나열하려면 `annotations:type:organization` 범위의 `annotations:read`가 필요합니다. 작업과 범위의 전체 목록은 [역할 기반 접근 제어 권한](../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ----------------------------------------------------------------------------------- | -------------------- |
| GET | [어노테이션 나열하기](#list-annotations) | `annotations` |
| GET | [어노테이션 검색하기](#search-annotations) | `search` |
| GET | [어노테이션 태그 찾기](#find-annotation-tags) | `tags` |
| GET | [어노테이션 가져오기](#get-an-annotation) | `annotations/{name}` |
| POST | [어노테이션 만들기](#create-an-annotation) | `annotations` |
| POST | [Graphite 형식으로 어노테이션 만들기](#create-an-annotation-in-graphite-format) | `graphite` |
| PUT | [어노테이션 업데이트하기](#update-an-annotation) | `annotations/{name}` |
| PATCH | [어노테이션 패치하기](#patch-an-annotation) | `annotations/{name}` |
| DELETE | [어노테이션 삭제하기](#delete-an-annotation) | `annotations/{name}` |

## 어노테이션 리소스

다음 예제는 어노테이션 리소스를 보여 줍니다.

```json
{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Deployed version 1.2.3",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production"]
  }
}
```

`metadata.name`은 요청 경로에서 어노테이션을 식별합니다. Grafana는 어노테이션을 만들 때 이 값을 할당하고 `metadata.annotations["grafana.app/createdBy"]`를 어노테이션을 만든 사용자로 설정합니다.

`spec`에는 다음 필드가 있습니다.

| 필드 | 유형 | 필수 | 설명 |
| -------------- | --------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text` | string | 예 | 어노테이션의 텍스트입니다. |
| `time` | integer | 예 | Unix 밀리초 단위로 나타낸 어노테이션의 시작 시각입니다. `0`보다 커야 하며 최대 일주일 뒤의 미래까지 지정할 수 있습니다. |
| `timeEnd` | integer | 아니요 | Unix 밀리초 단위로 나타낸 어노테이션의 종료 시각입니다. 어노테이션을 영역으로 만들려면 설정합니다. 기본값은 `time`입니다. `time`보다 앞서거나 일주일보다 더 뒤의 미래여서는 안 됩니다. |
| `dashboardUID` | string | 아니요 | 어노테이션이 속한 대시보드의 UID입니다. 조직 어노테이션을 만들려면 생략합니다. |
| `panelID` | integer | 아니요 | `dashboardUID`로 설정한 대시보드 안에서 어노테이션이 속한 패널의 ID입니다. 대시보드의 모든 패널에 어노테이션을 표시하려면 생략합니다. |
| `tags` | array of string | 아니요 | 어노테이션을 분류하고 필터링하는 데 사용하는 태그입니다. |
| `scopes` | array of string | 아니요 | 어노테이션이 적용되는 범위(scope)의 이름입니다. Grafana Cloud에서만 사용할 수 있습니다. 자체 관리형 Grafana는 이 필드를 무시합니다. |

만든 후에 업데이트할 수 있는 필드는 `text`와 `tags`뿐입니다.

## 어노테이션 나열하기

`GET /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations`

네임스페이스의 어노테이션을 한 번에 최대 `limit`개까지 나열합니다. 시간 범위, 대시보드, 패널, 태그 또는 작성자로 어노테이션을 필터링하려면 [어노테이션 검색하기](#search-annotations)를 사용하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

### 요청 예

다음 예제는 어노테이션을 나열하는 요청을 보여 줍니다.

```http
GET /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations?limit=2 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "AnnotationList",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {},
  "items": [
    {
      "kind": "Annotation",
      "apiVersion": "annotation.grafana.app/v0alpha1",
      "metadata": {
        "name": "a-123",
        "namespace": "default",
        "annotations": {
          "grafana.app/createdBy": "user:abc123"
        }
      },
      "spec": {
        "text": "Deployed version 1.2.3",
        "time": 1760000000000,
        "timeEnd": 1760000000000,
        "dashboardUID": "dashboard-uid-1",
        "panelID": 2,
        "tags": ["deploy", "production"]
      }
    }
  ]
}
```

## 어노테이션 검색하기

`GET /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/search`

쿼리 매개변수와 일치하는 어노테이션을 찾습니다. 결과는 최신순으로 반환됩니다. 어노테이션의 `time`부터 `timeEnd`까지의 범위가 `from`부터 `to`까지의 범위와 겹치면 시간 범위와 일치하는 것입니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

| 매개변수 | 유형 | 설명 |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dashboardUID` | string | 선택 사항입니다. 이 UID를 가진 대시보드의 어노테이션만 반환합니다. |
| `panelID` | integer | 선택 사항입니다. 이 ID를 가진 패널의 어노테이션만 반환합니다. |
| `from` | integer | 선택 사항입니다. Unix 밀리초 단위로 나타낸 시간 범위의 시작입니다. |
| `to` | integer | 선택 사항입니다. Unix 밀리초 단위로 나타낸 시간 범위의 끝입니다. |
| `limit` | integer | 선택 사항입니다. 한 페이지에 반환할 어노테이션의 최대 수입니다. 기본값은 `100`입니다. |
| `continue` | string | 선택 사항입니다. 이전 페이지의 `metadata.continue` 값입니다. 이 값을 반환한 요청과 같은 `limit`을 함께 사용하세요. |
| `tag` | string | 선택 사항입니다. 이 태그가 있는 어노테이션만 반환합니다. 여러 태그로 필터링하려면 매개변수를 반복해서 지정합니다. |
| `tagsMatchAny` | boolean | 선택 사항입니다. `true`이면 태그 중 하나라도 있는 어노테이션을 반환합니다. `false`이면 어노테이션에 모든 태그가 있어야 합니다. 기본값은 `false`입니다. |
| `createdBy` | string | 선택 사항입니다. 이 UID를 가진 사용자가 만든 어노테이션만 반환합니다. |
| `scope` | string | 선택 사항입니다. 이 범위(scope)가 있는 어노테이션만 반환합니다. 여러 범위로 필터링하려면 매개변수를 반복해서 지정합니다. Grafana Cloud에서만 사용할 수 있습니다. 자체 관리형 Grafana는 이를 무시합니다. |
| `scopesMatchAny` | boolean | 선택 사항입니다. `true`이면 범위 중 하나라도 있는 어노테이션을 반환합니다. `false`이면 어노테이션에 모든 범위가 있어야 합니다. 기본값은 `true`입니다. Grafana Cloud에서만 사용할 수 있습니다. 자체 관리형 Grafana는 이를 무시합니다. |

### 요청 예

다음 예제는 어노테이션을 검색하는 요청을 보여 줍니다.

```http
GET /apis/annotation.grafana.app/v0alpha1/namespaces/default/search?dashboardUID=dashboard-uid-1&from=1759990000000&to=1760010000000&tag=deploy&limit=50 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "metadata": {
    "continue": "<CONTINUE_TOKEN>"
  },
  "items": [
    {
      "metadata": {
        "name": "a-123",
        "namespace": "default",
        "annotations": {
          "grafana.app/createdBy": "user:abc123"
        }
      },
      "spec": {
        "text": "Deployed version 1.2.3",
        "time": 1760000000000,
        "timeEnd": 1760000000000,
        "dashboardUID": "dashboard-uid-1",
        "panelID": 2,
        "tags": ["deploy", "production"]
      }
    }
  ]
}
```

`metadata.continue`가 비어 있거나 없으면 더 이상 결과가 없는 것입니다. 그렇지 않으면 그 값을 `continue` 매개변수로 전달하여 다음 페이지를 가져옵니다.

## 어노테이션 태그 찾기

`GET /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/tags`

어노테이션에서 사용하는 태그를 각 태그를 사용하는 어노테이션 수와 함께 나열합니다. 태그는 조직 전체에 적용되므로 목록과 개수에는 조직의 모든 어노테이션이 포함됩니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- `contains`: 문자열. 선택 사항입니다. 이 값이 포함된 태그만 반환합니다.
- `limit`: 정수. 선택 사항입니다. 반환할 태그의 최대 수입니다. 기본값은 `100`입니다.

### 요청 예

다음 예제는 어노테이션 태그를 찾는 요청을 보여 줍니다.

```http
GET /apis/annotation.grafana.app/v0alpha1/namespaces/default/tags?contains=prod&limit=10 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "tags": [
    {
      "tag": "production",
      "count": 12
    }
  ]
}
```

## 어노테이션 가져오기

`GET /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations/{name}`

이름으로 어노테이션을 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 어노테이션의 `metadata.name`입니다.

### 요청 예

다음 예제는 어노테이션을 가져오는 요청을 보여 줍니다.

```http
GET /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations/a-123 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Deployed version 1.2.3",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production"]
  }
}
```

## 어노테이션 만들기

`POST /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations`

어노테이션을 만듭니다. `metadata.generateName`을 `a-`로 설정하면 Grafana가 이름을 할당합니다. 영역 어노테이션을 만들려면 `timeEnd`를 설정합니다. 조직 어노테이션을 만들려면 `dashboardUID`를 생략합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

### 요청 예

다음 예제는 어노테이션을 만드는 요청을 보여 줍니다.

```http
POST /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "generateName": "a-"
  },
  "spec": {
    "text": "Deployed version 1.2.3",
    "time": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production"]
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Deployed version 1.2.3",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production"]
  }
}
```

## Graphite 형식으로 어노테이션 만들기

`POST /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/graphite`

Graphite와 호환되는 이벤트 형식을 사용하여 조직 어노테이션을 만듭니다. Grafana는 `what`과 `data`를 줄바꿈으로 구분하여 어노테이션 텍스트로 합칩니다. `tags` 필드는 여러 태그를 공백으로 구분한 문자열일 수도 있습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**필수 JSON 본문 필드**:

- `what`: 이벤트의 제목입니다.
- `tags`: 이벤트의 태그이며, 문자열 배열이거나 태그를 공백으로 구분한 단일 문자열입니다.

**선택적 JSON 본문 필드**:

- `when`: Unix **초** 단위로 나타낸 이벤트의 시각입니다. 기본값은 현재 시각입니다.
- `data`: 이벤트에 대한 추가 세부 정보입니다.

### 요청 예

다음 예제는 Graphite 형식으로 어노테이션을 만드는 요청을 보여 줍니다.

```http
POST /apis/annotation.grafana.app/v0alpha1/namespaces/default/graphite HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "what": "Event - deploy",
  "tags": ["deploy", "production"],
  "when": 1760000000,
  "data": "version 1.2.3"
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-124",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Event - deploy\nversion 1.2.3",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "tags": ["deploy", "production"]
  }
}
```

## 어노테이션 업데이트하기

`PUT /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations/{name}`

어노테이션을 교체합니다. `metadata.name`과 `metadata.namespace`를 포함하여 어노테이션 전체를 제공하세요. `text`와 `tags`만 변경할 수 있습니다. `time`, `timeEnd`, `dashboardUID`, `panelID` 값은 기존 어노테이션과 일치해야 하며, 만든 후에는 수정할 수 없습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 어노테이션의 `metadata.name`입니다.

### 요청 예

다음 예제는 어노테이션을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations/a-123 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default"
  },
  "spec": {
    "text": "Deployed version 1.2.4",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production", "hotfix"]
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Deployed version 1.2.4",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "production", "hotfix"]
  }
}
```

## 어노테이션 패치하기

`PATCH /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations/{name}`

JSON 병합 패치를 사용하여 제공한 필드만 업데이트합니다. [어노테이션 업데이트하기](#update-an-annotation)와 같은 제한이 적용됩니다. `text`와 `tags`만 변경할 수 있으며, `time`, `timeEnd`, `dashboardUID`, `panelID`는 만든 후에 수정할 수 없습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 어노테이션의 `metadata.name`입니다.

### 요청 예

다음 예제는 어노테이션을 패치하는 요청을 보여 줍니다.

```http
PATCH /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations/a-123 HTTP/1.1
Accept: application/json
Content-Type: application/merge-patch+json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "spec": {
    "text": "Deployed version 1.2.4",
    "tags": ["deploy", "hotfix"]
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "Annotation",
  "apiVersion": "annotation.grafana.app/v0alpha1",
  "metadata": {
    "name": "a-123",
    "namespace": "default",
    "annotations": {
      "grafana.app/createdBy": "user:abc123"
    }
  },
  "spec": {
    "text": "Deployed version 1.2.4",
    "time": 1760000000000,
    "timeEnd": 1760000000000,
    "dashboardUID": "dashboard-uid-1",
    "panelID": 2,
    "tags": ["deploy", "hotfix"]
  }
}
```

## 어노테이션 삭제하기

`DELETE /apis/annotation.grafana.app/v0alpha1/namespaces/{namespace}/annotations/{name}`

어노테이션을 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 어노테이션의 `metadata.name`입니다.

### 요청 예

다음 예제는 어노테이션을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/annotation.grafana.app/v0alpha1/namespaces/default/annotations/a-123 HTTP/1.1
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

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-annotations), [검색](#search-annotations), [찾기](#find-annotation-tags), [가져오기](#get-an-annotation), [Graphite 형식으로 어노테이션 만들기](#create-an-annotation-in-graphite-format), [업데이트](#update-an-annotation), [패치](#patch-an-annotation), [삭제](#delete-an-annotation) |
| `201` | 생성됨. | [어노테이션 만들기](#create-an-annotation) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 `time`이 없거나, `timeEnd`가 `time`보다 앞서거나, `metadata.name`과 `metadata.generateName`이 모두 설정되지 않은 경우입니다. | [어노테이션 만들기](#create-an-annotation) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 `what`이 비어 있거나, `tags`의 형식이 잘못되었거나, `when`이 일주일보다 더 뒤의 미래인 경우입니다. | [Graphite 형식으로 어노테이션 만들기](#create-an-annotation-in-graphite-format) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 `time`이 없거나, `timeEnd`가 `time`보다 앞서거나, 변경할 수 없는 필드가 변경된 경우입니다. | [업데이트](#update-an-annotation) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 패치가 유효한 JSON이 아니거나 변경할 수 없는 필드를 변경하는 경우입니다. | [패치](#patch-an-annotation) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 선택자가 지원되지 않거나, `continue` 토큰이 유효하지 않거나 `limit`과 일치하지 않는 경우입니다. | [나열](#list-annotations), [검색](#search-annotations) |
| `400` | 요청이 유효하지 않습니다. 예를 들어 쿼리 매개변수를 함께 사용할 수 없는 경우입니다. | [찾기](#find-annotation-tags) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨([나열](#list-annotations), [검색](#search-annotations), [가져오기](#get-an-annotation)의 경우 네임스페이스가 자신의 조직에 속하지 않을 때만 해당). | 모든 엔드포인트 |
| `404` | 어노테이션이 없거나 접근 권한이 없습니다. | [가져오기](#get-an-annotation) |
| `404` | 어노테이션이 없습니다. | [업데이트](#update-an-annotation), [패치](#patch-an-annotation) |
| `404` | 어노테이션이 없거나 읽기 권한이 없습니다. | [삭제](#delete-an-annotation) |
| `409` | 충돌(같은 `metadata.name`을 가진 어노테이션이 이미 있음). | [어노테이션 만들기](#create-an-annotation) |
| `410` | 어노테이션이 삭제되었습니다. 삭제된 어노테이션을 보관하는 스토리지 백엔드만 이 코드를 반환합니다. 기본 `legacy-sql` 백엔드에서는 삭제된 어노테이션이 `404`를 반환합니다. | [가져오기](#get-an-annotation), [업데이트](#update-an-annotation), [패치](#patch-an-annotation) |

## 레거시 어노테이션 API에서 마이그레이션하기

이 API는 레거시 [어노테이션 API](api-legacy/annotations.md)(`/api/annotations`)를 대체합니다.

**경보 어노테이션은 아직 이 API에서 사용할 수 없습니다**. 당분간은 레거시 API를 사용하여 작업하세요.

다음 표는 레거시 API가 이 API에 어떻게 대응하는지 설명합니다.

| 레거시 API | 새 API |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 숫자 `id`로 어노테이션을 식별합니다. | `metadata.name`으로 어노테이션을 식별합니다. |
| `POST /api/annotations`는 `message`와 `id`를 반환합니다. | `POST /annotations`는 생성된 어노테이션을 반환합니다. |
| 쿼리 매개변수를 사용하는 `GET /api/annotations`. | 쿼리 매개변수를 사용하는 `GET /search`. |
| `dashboardId`와 `dashboardUID`, `panelId`. | `dashboardUID`와 `panelID`. `dashboardId`는 지원되지 않습니다. |
| `tags`(반복)와 `matchAny`. | `tag`(반복)와 `tagsMatchAny`. |
| `userId` 필터. | 사용자 UID를 받는 `createdBy` 필터. |
| 응답의 `userId`, `userName`, `login`, `email`, `avatarUrl`. | 작성자는 `metadata.annotations["grafana.app/createdBy"]`에 `user:<UID>` 형식으로 들어 있습니다. |
| `alertId`, `alertName`, `newState`, `prevState`, `type`. | 사용할 수 없습니다. |
| `data`. | 사용할 수 없습니다. |
| `PUT`과 `PATCH`로 `time`과 `timeEnd`를 변경할 수 있습니다. | `PUT`과 `PATCH`로 `text`와 `tags`를 업데이트할 수 있습니다. `time`, `timeEnd`, `dashboardUID`, `panelID`는 만든 후에 수정할 수 없습니다. |
| `tag` 필터를 사용하는 `GET /api/annotations/tags`. 태그는 `result`에 있습니다. | `contains` 필터를 사용하는 `GET /tags`. 태그는 응답의 최상위 수준에 있습니다. |
| `GET /api/annotations/tags`에는 `annotations:read`가 필요합니다. | `GET /tags`에는 `annotations:type:organization` 범위의 `annotations:read`가 필요합니다. |
| `POST /api/annotations/mass-delete`. | 사용할 수 없습니다. 어노테이션을 개별적으로 삭제하세요. |
| `POST /api/annotations/graphite`. | 같은 요청 본문을 사용하는 `POST /graphite`. 응답은 생성된 어노테이션입니다. |
