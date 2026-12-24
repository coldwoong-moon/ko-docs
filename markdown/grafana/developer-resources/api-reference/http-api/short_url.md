<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/short_url/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 짧은 URL HTTP API

!!! note

    Grafana 12.4 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [짧은 URL API](api-legacy/short_url.md)는 아직 사용할 수 있으며, 중단을 피할 수 있도록 제거는 충분히 앞서 공지됩니다. 두 API가 어떻게 대응하는지와 마이그레이션 방법을 자세히 알아보려면 [레거시 짧은 URL API에서 마이그레이션하기](#migrate-from-the-legacy-short-url-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [shorturl.grafana.app/v1beta1](https://play.grafana.org/swagger?api=shorturl.grafana.app-v1beta1)을 참고하세요.**

    이 API는 `beta` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

이 API를 사용하여 단축 URL을 만듭니다. 짧은 URL은 복잡한 쿼리 매개변수가 포함된 긴 URL을 더 작고 단순한 형식으로 나타냅니다.

## 요구 사항

짧은 URL은 역할 기반 접근 제어를 사용하지 않습니다. None 역할의 사용자를 포함하여 로그인한 모든 사용자가 짧은 URL을 만들고, 가져오고, 해석할 수 있습니다. 짧은 URL을 나열하고, 업데이트하고, 삭제하려면 Admin 역할이 필요합니다. 나열하면 조직의 모든 짧은 URL이 노출되므로 나열은 관리자로 제한됩니다. 업데이트와 삭제는 다른 사용자가 만든 짧은 URL을 변경하거나 제거할 수 있으므로 제한됩니다. 자세한 내용은 [조직 역할](../../../administration/roles-and-permissions/index.md#organization-roles)을 참고하세요.

## 엔드포인트

다음 표에는 주요 엔드포인트가 나열되어 있습니다. Swagger 문서에는 짧은 URL을 검색하고, 짧은 URL 모음을 삭제하고, `PATCH`로 부분 업데이트를 적용하고, `status` 하위 리소스를 읽거나 업데이트하는 엔드포인트도 있습니다.

**기본 경로:** `/apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------- | ----------------------- |
| GET | [짧은 URL 나열하기](#list-short-urls) | `shorturls` |
| GET | [짧은 URL 가져오기](#get-a-short-url) | `shorturls/{name}` |
| GET | [짧은 URL 해석하기](#resolve-a-short-url) | `shorturls/{name}/goto` |
| POST | [짧은 URL 만들기](#create-a-short-url) | `shorturls` |
| PUT | [짧은 URL 업데이트하기](#update-a-short-url) | `shorturls/{name}` |
| DELETE | [짧은 URL 삭제하기](#delete-a-short-url) | `shorturls/{name}` |

## 짧은 URL 나열하기

`GET /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls`

조직의 모든 짧은 URL을 반환합니다. `limit` 쿼리 매개변수를 사용하여 반환되는 짧은 URL의 최대 수를 제어합니다. 더 많은 짧은 URL을 가져오려면 응답의 `continue` 토큰을 사용하여 다음 페이지를 가져오세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택 사항): 반환할 짧은 URL의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 continue 토큰입니다.

**필요한 권한**: Admin 역할.

### 요청 예

다음 예제는 짧은 URL을 나열하는 요청을 보여 줍니다.

```http
GET /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "ShortURLList",
  "apiVersion": "shorturl.grafana.app/v1beta1",
  "metadata": {},
  "items": [
    {
      "kind": "ShortURL",
      "apiVersion": "shorturl.grafana.app/v1beta1",
      "metadata": {
        "name": "AT76wBvGk",
        "namespace": "default",
        "resourceVersion": "1762325460",
        "creationTimestamp": "2026-11-05T06:51:00Z"
      },
      "spec": {
        "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
      },
      "status": {
        "lastSeenAt": 0
      }
    }
  ]
}
```

## 짧은 URL 가져오기

`GET /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}`

지정한 이름의 짧은 URL을 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 짧은 URL의 고유 식별자입니다. 짧은 URL 응답의 `metadata.name` 필드입니다.

**필요한 권한**: 인증된 모든 사용자.

### 요청 예

다음 예제는 짧은 URL을 가져오는 요청을 보여 줍니다.

```http
GET /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls/AT76wBvGk HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "ShortURL",
  "apiVersion": "shorturl.grafana.app/v1beta1",
  "metadata": {
    "name": "AT76wBvGk",
    "namespace": "default",
    "resourceVersion": "1762325460",
    "creationTimestamp": "2026-11-05T06:51:00Z"
  },
  "spec": {
    "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
  },
  "status": {
    "lastSeenAt": 1762325712000
  }
}
```

응답에는 다음 필드가 있습니다.

- **metadata.name** – 짧은 URL의 고유 식별자입니다.
- **spec.path** – 짧은 URL이 연결되는 경로입니다. Grafana [`root_url`](../../../setup-grafana/configure-grafana/index.md#root_url)을 기준으로 하는 상대 경로입니다.
- **status.lastSeenAt** – 누군가가 짧은 URL을 마지막으로 사용한 시각입니다. Unix 에포크 이후의 밀리초 단위입니다. 초깃값은 `0`입니다.

## 짧은 URL 해석하기

`GET /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}/goto`

짧은 URL이 연결되는 전체 URL로 리디렉션합니다. Grafana는 자신의 [`root_url`](../../../setup-grafana/configure-grafana/index.md#root_url)과 짧은 URL의 `spec.path`로 전체 URL을 만들고 `status.lastSeenAt`을 업데이트합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 짧은 URL의 고유 식별자입니다.

**쿼리 매개변수**:

- **`redirect`**(선택 사항): 리디렉션하는 대신 JSON 본문으로 전체 URL을 반환하려면 `false`로 설정합니다.

**필요한 권한**: 인증된 모든 사용자.

### 요청 예

다음 예제는 짧은 URL을 해석하는 요청을 보여 줍니다.

```http
GET /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls/AT76wBvGk/goto HTTP/1.1
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 302 Found
Location: https://grafana.example.com/d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894
```

### `redirect=false`를 사용하는 요청 예

다음 예제는 리디렉션하는 대신 응답 본문으로 전체 URL을 반환하는 `redirect=false` 요청을 보여 줍니다.

```http
GET /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls/AT76wBvGk/goto?redirect=false HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "url": "https://grafana.example.com/d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
}
```

## 짧은 URL 만들기

`POST /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls`

짧은 URL을 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**필요한 권한**: 인증된 모든 사용자.

### 요청 예

다음 예제는 짧은 URL을 만드는 요청을 보여 줍니다.

```http
POST /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "metadata": {
    "generateName": "dash-"
  },
  "spec": {
    "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
  }
}
```

JSON 본문 스키마:

- **metadata.name** – 짧은 URL의 고유 식별자입니다. 직접 제공하지 않으려면 `metadata.generateName`을 원하는 접두사로 설정하면 Grafana가 이름의 나머지를 생성합니다.
- **spec.path** – 단축할 경로입니다. Grafana [`root_url`](../../../setup-grafana/configure-grafana/index.md#root_url)을 기준으로 하는 상대 경로입니다. 예: `d/TxKARsmGz/new-dashboard` 또는 `explore?from=123&to=456`.

경로는 상대 경로여야 합니다. Grafana는 다음 경로를 거부합니다.

- `/`로 시작하는 절대 경로
- `../` 또는 `..\`가 포함된 경로
- `//` 또는 `\`로 시작하는 경로
- `https://`나 `javascript:` 같은 URL 스킴이 포함된 경로

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201
Content-Type: application/json

{
  "kind": "ShortURL",
  "apiVersion": "shorturl.grafana.app/v1beta1",
  "metadata": {
    "name": "dash-7xkq2",
    "namespace": "default",
    "resourceVersion": "1762325460",
    "creationTimestamp": "2026-11-05T06:51:00Z"
  },
  "spec": {
    "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
  },
  "status": {
    "lastSeenAt": 0
  }
}
```

짧은 URL을 공유하려면 `<GRAFANA_URL>/goto/<NAME>?orgId=<ORG_ID>`를 사용합니다. 여기서 `<NAME>`은 응답의 `metadata.name`입니다.

## 짧은 URL 업데이트하기

`PUT /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}`

이름으로 식별되는 기존 짧은 URL을 교체합니다. 짧은 URL 최신 버전의 `metadata.resourceVersion`을 포함하여 전체 객체를 제공하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 짧은 URL의 고유 식별자입니다.

**필요한 권한**: Admin 역할.

### 요청 예

다음 예제는 짧은 URL을 업데이트하는 요청을 보여 줍니다.

```http
PUT /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls/AT76wBvGk HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "kind": "ShortURL",
  "apiVersion": "shorturl.grafana.app/v1beta1",
  "metadata": {
    "name": "AT76wBvGk",
    "resourceVersion": "1762325460"
  },
  "spec": {
    "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=now-6h&to=now"
  }
}
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200
Content-Type: application/json

{
  "kind": "ShortURL",
  "apiVersion": "shorturl.grafana.app/v1beta1",
  "metadata": {
    "name": "AT76wBvGk",
    "namespace": "default",
    "resourceVersion": "1762325999",
    "creationTimestamp": "2026-11-05T06:51:00Z"
  },
  "spec": {
    "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=now-6h&to=now"
  },
  "status": {
    "lastSeenAt": 1762325712000
  }
}
```

## 짧은 URL 삭제하기

`DELETE /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}`

이름으로 식별되는 기존 짧은 URL을 삭제합니다. 이 작업은 되돌릴 수 없습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 짧은 URL의 고유 식별자입니다.

**필요한 권한**: Admin 역할.

### 요청 예

다음 예제는 짧은 URL을 삭제하는 요청을 보여 줍니다.

```http
DELETE /apis/shorturl.grafana.app/v1beta1/namespaces/default/shorturls/AT76wBvGk HTTP/1.1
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
| ----- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-short-urls), [가져오기](#get-a-short-url), [업데이트](#update-a-short-url), [삭제](#delete-a-short-url) |
| `200` | `redirect=false`인 경우 정상. | [해석](#resolve-a-short-url) |
| `201` | 생성됨. | [만들기](#create-a-short-url) |
| `201` | 짧은 URL이 없고 요청 본문에 `metadata.resourceVersion`이 포함되지 않은 경우 생성됨. | [업데이트](#update-a-short-url) |
| `302` | 찾음. 전체 URL로 리디렉션합니다. | [해석](#resolve-a-short-url) |
| `400` | 잘못된 요청(유효하지 않은 JSON 또는 잘못된 `metadata.name`). | [만들기](#create-a-short-url), [업데이트](#update-a-short-url) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨(조직 관리자만 짧은 URL을 나열할 수 있음). | [나열](#list-short-urls) |
| `403` | 접근 거부됨. | [가져오기](#get-a-short-url), [해석](#resolve-a-short-url) |
| `403` | 접근 거부됨 또는 경로가 잘못됨. | [만들기](#create-a-short-url) |
| `403` | 접근 거부됨(조직 관리자만 짧은 URL을 업데이트할 수 있음) 또는 경로가 잘못됨. | [업데이트](#update-a-short-url) |
| `403` | 접근 거부됨(조직 관리자만 짧은 URL을 삭제할 수 있음). | [삭제](#delete-a-short-url) |
| `404` | 짧은 URL을 찾을 수 없음. | [가져오기](#get-a-short-url), [해석](#resolve-a-short-url), [삭제](#delete-a-short-url) |
| `409` | 충돌(같은 이름의 짧은 URL이 이미 있음). | [만들기](#create-a-short-url) |
| `409` | 충돌(짧은 URL을 읽은 후 변경되거나 삭제됨). | [업데이트](#update-a-short-url) |

## 레거시 짧은 URL API에서 마이그레이션하기

새 API는 레거시 `/api/short-urls` 엔드포인트와 요청 및 응답의 형태가 다르므로 URL만 바꾸는 것으로는 충분하지 않습니다. 다음 표는 엔드포인트가 어떻게 대응하는지 보여 줍니다.

| 레거시 엔드포인트 | 새 엔드포인트 |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `POST /api/short-urls` | `POST /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls` |
| `GET /api/short-urls/:uid` | `GET /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}` |
| `GET /goto/:uid` | `GET /apis/shorturl.grafana.app/v1beta1/namespaces/{namespace}/shorturls/{name}/goto` |

마이그레이션할 때 다음 차이점을 고려하세요.

- **요청 본문:** 레거시 `path`와 `uid` 필드는 `spec.path`와 `metadata.name`으로 옮겨졌습니다.
- **응답 본문:** 레거시 API는 `uid`와 바로 공유할 수 있는 `url`을 반환합니다. 새 API는 전체 `ShortURL` 객체를 반환하므로, [짧은 URL 만들기](#create-a-short-url)에서 설명한 대로 `metadata.name`으로 공유할 URL을 만드세요.
- **새 작업:** 새 API는 짧은 URL의 나열, 업데이트, 삭제도 지원하며, 여기에는 Admin 역할이 필요합니다.
