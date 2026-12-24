<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/resource-history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 리소스 기록 HTTP API

!!! note

    Grafana 12.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [대시보드 버전 API](api-legacy/dashboard_versions.md)는 아직 사용할 수 있으며, 중단을 피할 수 있도록 제거는 충분히 앞서 공지됩니다. 두 API가 어떻게 대응하는지와 마이그레이션 방법을 자세히 알아보려면 [레거시 대시보드 버전 API에서 마이그레이션하기](#migrate-from-the-legacy-dashboard-versions-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 [Swagger](https://play.grafana.org/swagger)에서 각 API의 명세를 참고하세요.**

새 Grafana API는 리소스의 버전 기록을 추적합니다. 특정 쿼리 매개변수와 함께 표준 List 엔드포인트를 사용하여 모든 리소스의 기록을 가져올 수 있습니다. 이 페이지에서는 대시보드를 예로 들어 리소스 기록을 나열하는 방법을 설명합니다. 같은 패턴이 모든 리소스에 적용됩니다.

**리소스 기록은 모든 안정(GA) API 버전(예: `v1`, `v2`)에서 사용할 수 있습니다**. 알파 또는 베타 버전에서는 지원하지 않을 수 있습니다.

## 요구 사항

리소스의 기록을 읽으려면 그 리소스를 읽을 권한이 필요합니다. 각 리소스에 필요한 권한은 해당 API 페이지의 요구 사항을 참고하세요. 예: [대시보드 API](dashboard.md#requirements).

## 엔드포인트

사용 가능한 엔드포인트는 다음과 같습니다.

**기본 경로:** `/apis/{group}/{version}/namespaces/{namespace}/`

`{group}`을 리소스의 API 그룹(예: `dashboard.grafana.app`)으로, `{version}`을 리소스의 API 버전(예: `v1`)으로 바꿉니다. `{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| GET | [리소스 기록 나열하기](#list-resource-history) | `{resource}?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=<NAME>` |
| GET | [특정 버전 가져오기](#retrieve-a-specific-version) | `{resource}/{name}?resourceVersion=<RESOURCE_VERSION>` |

## 리소스 기록 나열하기

`GET /apis/{group}/{version}/namespaces/{namespace}/{resource}?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=<NAME>`

특정 리소스의 버전 기록을 나열합니다. 두 개의 필수 쿼리 매개변수와 함께 표준 List 엔드포인트를 사용합니다.

**경로 매개변수**:

- `{group}`: 리소스의 API 그룹입니다. 예: `dashboard.grafana.app`.
- `{version}`: 리소스의 API 버전입니다. 예: `v1`.
- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{resource}`: 복수형으로 쓴 리소스 유형입니다. 예: `dashboards`.

**쿼리 매개변수**:

- **`labelSelector`**(필수): 일반 목록 대신 기록을 요청하려면 `grafana.app/get-history=true`로 설정해야 합니다.
- **`fieldSelector`**(필수): 특정 리소스를 식별하려면 `metadata.name=<NAME>`으로 설정해야 합니다. `<NAME>`은 리소스의 `metadata.name` 필드(Grafana UID)입니다.
- **`limit`**(선택 사항): 페이지당 반환할 기록 항목의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 토큰입니다.

기록 항목은 시간 역순(최신순)으로 반환됩니다.

### 요청 예

다음 요청은 `default` 네임스페이스에서 `metadata.name`이 `production-overview`인 대시보드의 버전 기록을 가져옵니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=production-overview HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "DashboardList",
  "apiVersion": "dashboard.grafana.app/v1",
  "metadata": {
    "resourceVersion": "1758777451428472",
    "continue": "eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ=="
  },
  "items": [
    {
      "kind": "Dashboard",
      "apiVersion": "dashboard.grafana.app/v1",
      "metadata": {
        "name": "production-overview",
        "namespace": "default",
        "uid": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
        "resourceVersion": "1758777451428472",
        "generation": 3,
        "creationTimestamp": "2026-03-01T08:00:00Z",
        "annotations": {
          "grafana.app/updatedBy": "user:u000000001",
          "grafana.app/updatedTimestamp": "2026-03-15T14:22:10Z",
          "grafana.app/message": "Added latency panel"
        }
      },
      "spec": {
        "title": "Production Overview",
        "schemaVersion": 41,
        ...
      }
    },
    {
      "kind": "Dashboard",
      "apiVersion": "dashboard.grafana.app/v1",
      "metadata": {
        "name": "production-overview",
        "namespace": "default",
        "uid": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
        "resourceVersion": "1758777451428100",
        "generation": 2,
        "creationTimestamp": "2026-03-01T08:00:00Z",
        "annotations": {
          "grafana.app/updatedBy": "user:u000000001",
          "grafana.app/updatedTimestamp": "2026-03-10T09:15:30Z",
          "grafana.app/message": "Updated thresholds"
        }
      },
      "spec": {
        "title": "Production Overview",
        "schemaVersion": 41,
        ...
      }
    }
  ]
}
```

`items` 배열의 각 항목은 리소스의 과거 버전을 나타냅니다. 다음 메타데이터 필드는 기록과 특히 관련이 있습니다.

- **`metadata.generation`**: 버전 번호입니다. spec이 변경되거나 다른 폴더로 이동하는 경우처럼 리소스가 변경될 때마다 증가합니다.
- **`metadata.resourceVersion`**: 이 특정 버전의 고유 식별자입니다. 페이지 나누기와 변경 감지에 사용합니다.
- **`metadata.creationTimestamp`**: 리소스가 처음 생성된 시각입니다. 이 값은 모든 버전에서 같습니다.
- **`metadata.annotations.grafana.app/updatedTimestamp`**: 이 특정 버전이 저장된 시각입니다. 첫 번째 버전에는 이 어노테이션이 없으므로 대신 `metadata.creationTimestamp`를 사용하세요.
- **`metadata.annotations.grafana.app/updatedBy`**: 이 버전을 저장한 사용자이며 `<user-type>:<uid>` 형식입니다.
- **`metadata.annotations.grafana.app/message`**: 업데이트 중에 설정된 선택적 커밋 메시지입니다. 이 어노테이션은 [리소스를 업데이트](dashboard.md#update-dashboard)할 때 설정할 수 있습니다.
- **`spec`**: 해당 버전 시점의 전체 리소스 spec입니다.

## 페이지 나누기

표준 List 요청의 페이지를 나누는 것과 같은 방식으로 `limit`과 `continue`를 사용하여 기록의 페이지를 나눌 수 있습니다.

### 페이지 나누기를 사용하는 요청 예

다음 예제는 페이지당 기록 항목 두 개를 반환하는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=production-overview&limit=2 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

응답에 `metadata.continue` 필드가 있으면 다음 요청에서 이를 `continue` 쿼리 매개변수로 전달하여 다음 페이지를 가져옵니다. 응답에 `continue` 필드가 없으면 마지막 페이지에 도달한 것입니다.

### 다음 페이지 요청 예

다음 예제는 이전 응답의 `continue` 토큰을 사용하여 다음 페이지를 요청하는 방법을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=production-overview&limit=2&continue=eyJvIjoxNTIsInYiOjE3NjE3MDQyMjQyMDcxODksInMiOmZhbHNlfQ== HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

## 특정 버전 가져오기

특정 과거 버전의 전체 리소스를 가져오려면 `resourceVersion` 쿼리 매개변수를 기록 목록의 `metadata.resourceVersion`으로 설정하여 표준 Get 엔드포인트를 사용합니다.

### 요청 예

다음 예제는 대시보드의 특정 버전을 가져오는 요청을 보여 줍니다.

```http
GET /apis/dashboard.grafana.app/v1/namespaces/default/dashboards/production-overview?resourceVersion=1758777451428100 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

### 응답 예

그러면 해당 버전 시점의 전체 리소스가 반환됩니다. 대시보드 응답의 예는 [대시보드 가져오기](dashboard.md#get-dashboard)를 참고하세요.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `200` | 정상. | 모든 엔드포인트 |
| `400` | 잘못된 요청(`fieldSelector` 누락, 잘못된 `labelSelector`). | [나열](#list-resource-history) |
| `400` | Grafana가 SQLKV 스토리지 백엔드를 사용할 때 리소스 버전이 최신 버전보다 더 새로운 경우입니다. 기본 SQL 백엔드는 사용 가능한 최신 버전을 `200`으로 반환합니다. | [가져오기](#retrieve-a-specific-version) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 리소스 또는 버전을 찾을 수 없음. | [가져오기](#retrieve-a-specific-version) |

## 레거시 대시보드 버전 API에서 마이그레이션하기

이 API는 레거시 [대시보드 버전 API](api-legacy/dashboard_versions.md)(`/api/dashboards/uid/:uid/versions`)를 대체합니다. 레거시 API는 대시보드에서만 작동하지만, 이 API는 안정 API 버전의 모든 리소스에서 작동합니다.

다음 표는 레거시 엔드포인트가 이 API에 어떻게 대응하는지 설명합니다.

| 레거시 엔드포인트 | 리소스 기록 엔드포인트 |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/dashboards/uid/:uid/versions` | `GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards?labelSelector=grafana.app/get-history=true&fieldSelector=metadata.name=<UID>` |
| `GET /api/dashboards/uid/:uid/versions/:version` | `GET /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards/<UID>?resourceVersion=<RESOURCE_VERSION>` |

다음 차이점을 고려하세요.

- **버전 식별자:** 레거시 API는 `version` 번호로 버전을 식별하며, 이는 `metadata.generation`과 같은 값입니다. 이 API는 `metadata.resourceVersion`을 사용하여 특정 버전을 가져옵니다. 버전 번호의 `resourceVersion`을 찾으려면 기록을 나열하고 `metadata.generation`이 그 번호와 일치하는 항목을 찾으세요.
- **페이지 나누기:** 레거시 `start` 쿼리 매개변수에 대응하는 것은 없습니다. 레거시 `continueToken` 쿼리 매개변수와 응답 필드는 `continue` 쿼리 매개변수와 `metadata.continue` 필드에 대응합니다. 자세한 내용은 [페이지 나누기](#pagination)를 참고하세요.
- **응답 형식:** 각 기록 항목은 전체 리소스 객체입니다. 버전 세부 정보는 `metadata`에 있고 대시보드는 `spec`에 있습니다.
- **사용자:** 레거시 `createdBy` 필드에는 사용자의 로그인 이름이 들어 있습니다. 이 API는 사용자를 `<user-type>:<uid>` 형식으로 반환합니다.
- **메시지:** 레거시 목록 엔드포인트는 첫 번째 버전의 메시지를 `Initial save`로 바꿉니다. 이 API는 저장된 메시지를 반환하며, 비어 있을 수 있습니다.

다음 표는 레거시 응답 필드가 이 API에 어떻게 대응하는지 설명합니다.

| 레거시 필드 | 리소스 기록 필드 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `id` | `metadata.generation` |
| `uid` | `metadata.name` |
| `dashboardId` | `metadata.labels.grafana.app/deprecatedInternalID` |
| `version` | `metadata.generation` |
| `parentVersion` | 대응하는 것이 없습니다. 값은 `metadata.generation`에서 1을 뺀 것입니다. |
| `restoredFrom` | 대응하는 것이 없습니다. 버전이 복원된 것이면 `metadata.annotations.grafana.app/message`는 `Restored from version <VERSION>`입니다. |
| `created` | `metadata.annotations.grafana.app/updatedTimestamp`. 어노테이션이 설정되지 않은 경우 `metadata.creationTimestamp` |
| `createdBy` | `metadata.annotations.grafana.app/updatedBy`. 첫 번째 버전의 경우 `metadata.annotations.grafana.app/createdBy` |
| `message` | `metadata.annotations.grafana.app/message` |
| `data` | `spec` |
