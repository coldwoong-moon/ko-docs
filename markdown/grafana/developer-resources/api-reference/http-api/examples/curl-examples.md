<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/curl-examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# CLI 예제

이 가이드는 명령줄에서 Grafana HTTP API를 호출하여 연결을 확인하고, `/apis`에서 폴더와 대시보드를 생성 및 업데이트하고, 목록 응답을 페이지로 나누고, 오류 응답을 검사하는 방법을 보여 줍니다.

모든 예제에는 명령줄 도구마다 하나씩 두 개의 탭이 있습니다. 둘 다 같은 요청을 보내므로 자신의 워크플로에 맞는 도구를 선택하세요.

- **curl:** 범용 HTTP 클라이언트입니다. 모든 요청에 전체 URL과 `Authorization` 헤더를 전달하므로, 이미 자체 자격 증명을 관리하는 스크립트에는 `curl`이 잘 맞습니다.
- **gcx:** [Grafana CLI](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)입니다. 한 번 로그인하면 `gcx api`가 저장된 자격 증명으로 해당 Grafana 인스턴스에 각 요청을 보내므로 API 경로만 전달하면 됩니다.

## 시작하기 전에

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- **Grafana 인스턴스:** Grafana 12 이상을 실행하는 Grafana Cloud, Grafana Enterprise 또는 Grafana OSS에 대한 접근 권한입니다.
- **서비스 계정 토큰:** 폴더와 대시보드를 읽고 쓸 권한이 있는 서비스 계정입니다(예: **Editor** 또는 **Admin** 역할). [HTTP API의 인증 옵션](../authentication.md)을 참고하세요.
- **명령줄 도구:** 로컬에 설치된 `curl` 또는 [`gcx`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/installation/)입니다. 선택적으로 JSON 출력을 필터링하기 위해 `jq`를 설치합니다.

### 환경 변수 설정하기

두 도구는 같은 환경 변수를 사용합니다. 세션에서 한 번 설정합니다.

```sh
export GRAFANA_URL="<GRAFANA_URL>"
export GRAFANA_TOKEN="<SERVICE_ACCOUNT_TOKEN>"
export GRAFANA_NAMESPACE="<NAMESPACE>"
```

자리 표시자를 다음과 같이 바꿉니다.

- **`<GRAFANA_URL>`:** 끝에 슬래시가 없는 Grafana 인스턴스의 기본 URL입니다. 예: `https://my-stack.grafana.net` 또는 `http://localhost:3000`.
- **`<SERVICE_ACCOUNT_TOKEN>`:** 요청을 인증하는 서비스 계정 토큰입니다.
- **`<NAMESPACE>`:** `/apis` 엔드포인트의 리소스 네임스페이스입니다. Grafana Cloud에서는 `stacks-<STACK_ID>`, 자체 관리형 Grafana의 조직 `1`에는 `default`, 다른 조직에는 `org-<ORG_ID>`를 사용합니다.

### 인증 구성하기

각 도구는 서비스 계정 토큰을 서로 다르게 보냅니다.

- **curl:** `-H "Authorization: Bearer $GRAFANA_TOKEN"`으로 모든 요청에 토큰을 전달합니다. 이 페이지의 **curl** 예제에는 이미 이 헤더가 포함되어 있습니다.
- **gcx:** 같은 URL과 토큰으로 한 번 로그인합니다. `gcx`가 이를 저장하고 모든 요청에 토큰을 보내므로 **gcx** 예제에는 `Authorization` 헤더가 없습니다.

`gcx`로 로그인하려면 다음 명령을 실행합니다.

```sh
gcx login --server "$GRAFANA_URL" --token "$GRAFANA_TOKEN" --yes
```

네임스페이스가 `org-<ORG_ID>`이면 명령에 `--org-id <ORG_ID>`를 추가합니다.

!!! note

    Grafana OSS와 Grafana Enterprise에서는 HTTP 기본 인증으로 로컬 테스트를 인증할 수도 있습니다. `curl`에서는 `-H "Authorization: Bearer $GRAFANA_TOKEN"`을 `--user "<USERNAME>:<PASSWORD>"`로 바꿉니다. `gcx`에서는 `gcx login --server "$GRAFANA_URL" --basic-auth`로 로그인합니다. Grafana Cloud는 서비스 계정 토큰만 지원합니다.

## 연결과 인증 확인하기

간단한 읽기 요청 두 개를 실행하여 Grafana 인스턴스에 도달할 수 있는지, 토큰과 네임스페이스가 유효한지 확인합니다.

### 인스턴스 상태 확인하기

Grafana 서버에 도달할 수 있는지 확인하려면 인증되지 않은 `GET /api/health` 요청을 보냅니다.

```curl
curl -sS "$GRAFANA_URL/api/health"
```

```gcx
gcx api /api/health
```

정상 인스턴스는 데이터베이스 상태 및 버전과 함께 `200 OK`를 반환합니다.

```json
{
  "commit": "dc1d933b009",
  "database": "ok",
  "version": "12.0.0"
}
```

### 폴더를 나열하여 토큰과 네임스페이스 확인하기

`GRAFANA_TOKEN`과 `GRAFANA_NAMESPACE`를 모두 확인하려면 인증된 `GET /apis/folder.grafana.app/v1/namespaces/{namespace}/folders` 요청을 보냅니다.

```curl
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders?limit=5"
```

```gcx
gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders?limit=5"
```

유효한 요청은 `FolderList` 리소스와 함께 `200 OK`를 반환합니다.

```json
{
  "kind": "FolderList",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {},
  "items": [
    {
      "kind": "Folder",
      "apiVersion": "folder.grafana.app/v1",
      "metadata": {
        "name": "platform-observability",
        "namespace": "default",
        "uid": "KCtv1FXDsJmTYQoTgcPnfuwZhDZge3uMpXOefaOHjb4X",
        "resourceVersion": "1741343686000",
        "creationTimestamp": "2026-03-07T10:34:46Z"
      },
      "spec": {
        "title": "Platform Observability"
      }
    }
  ]
}
```

`401 Unauthorized`를 받으면 `GRAFANA_TOKEN`을 확인합니다. `403 Forbidden` 또는 `404 Not Found`를 받으면 `GRAFANA_NAMESPACE`가 스택(`stacks-<STACK_ID>`) 또는 조직(`default` 또는 `org-<ORG_ID>`)과 일치하는지 확인합니다.

## 리소스 생성, 읽기, 업데이트, 삭제하기

모든 `/apis` 리소스는 같은 외부 구조(`apiVersion`, `kind`, `metadata`, `spec`)를 공유하며 URL 경로에서 `metadata.name`으로 개별 항목을 식별합니다.

### 폴더 생성하기

변하지 않는 `metadata.name`(폴더 UID)과 `spec.title`을 지정하여 `POST /apis/folder.grafana.app/v1/namespaces/{namespace}/folders` 요청을 보냅니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "metadata": {
      "name": "service-health"
    },
    "spec": {
      "title": "Service Health"
    }
  }' \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders"
```

```gcx
gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders" \
  -d '{
    "metadata": {
      "name": "service-health"
    },
    "spec": {
      "title": "Service Health"
    }
  }'
```

Grafana는 `metadata.resourceVersion`을 포함하여 생성된 `Folder` 리소스와 함께 `201 Created`를 반환합니다.

```json
{
  "kind": "Folder",
  "apiVersion": "folder.grafana.app/v1",
  "metadata": {
    "name": "service-health",
    "namespace": "default",
    "uid": "X8momvVZnsXdOqvLD9I4ngqLVif2CgRWXHy9xb2UgjQX",
    "resourceVersion": "1741320415009",
    "creationTimestamp": "2026-03-07T10:40:00Z"
  },
  "spec": {
    "title": "Service Health"
  }
}
```

Grafana가 고유 식별자를 자동으로 생성하게 하려면 `metadata.name`을 생략하고 대신 `metadata`에 `"generateName": "svc-"`를 설정합니다.

### 폴더에 대시보드 생성하기

대시보드 리소스 정의를 `dashboard.json`에 저장합니다. `metadata.annotations["grafana.app/folder"]`를 폴더의 `metadata.name`(`service-health`)으로 설정하고, 대시보드 모델을 `spec` 안에 넣습니다.

```json
{
  "metadata": {
    "name": "api-latency-overview",
    "annotations": {
      "grafana.app/folder": "service-health"
    }
  },
  "spec": {
    "title": "API Latency Overview",
    "tags": ["api", "production"],
    "timezone": "browser",
    "schemaVersion": 41,
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "panels": [
      {
        "id": 1,
        "type": "timeseries",
        "title": "Request duration (p95)",
        "gridPos": {
          "h": 8,
          "w": 12,
          "x": 0,
          "y": 0
        },
        "datasource": {
          "type": "prometheus",
          "uid": "<PROMETHEUS_DATASOURCE_UID>"
        },
        "targets": [
          {
            "refId": "A",
            "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))"
          }
        ]
      }
    ]
  }
}
```

`<PROMETHEUS_DATASOURCE_UID>`를 인스턴스에 있는 Prometheus 데이터 소스의 UID로 바꿉니다(또는 먼저 빈 패널을 만들려면 `datasource`와 `targets`를 제거합니다).

두 도구 모두 `-d @dashboard.json`으로 파일에서 요청 본문을 읽습니다. 파일을 전달하여 `POST /apis/dashboard.grafana.app/v1/namespaces/{namespace}/dashboards`를 호출합니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d @dashboard.json \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards"
```

```gcx
gcx api "/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards" \
  -d @dashboard.json
```

Grafana는 저장된 `Dashboard` 리소스와 함께 `201 Created`를 반환합니다(`metadata.name`은 `api-latency-overview`이고 `metadata.generation`은 `1`입니다).

### 이름으로 대시보드 조회하기

컬렉션 경로에 `metadata.name`(`metadata.uid`가 아님)을 덧붙여 개별 리소스를 조회합니다.

```curl
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/api-latency-overview"
```

```gcx
gcx api "/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/api-latency-overview"
```

### 낙관적 동시성 제어로 리소스 업데이트하기

`PUT`으로 리소스를 업데이트할 때는 가장 최근 `GET` 응답의 `metadata.resourceVersion`을 포함합니다. 그 사이에 다른 사람이 리소스를 수정했다면 Grafana는 그 변경 사항을 조용히 덮어쓰는 대신 `409 Conflict`로 오래된 쓰기를 거부합니다.

`PUT /apis/folder.grafana.app/v1/namespaces/{namespace}/folders/{uid}`로 `service-health` 폴더의 이름을 바꾸려면 다음 명령을 실행합니다.

```curl
curl -sS -X PUT \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "metadata": {
      "name": "service-health",
      "resourceVersion": "<RESOURCE_VERSION>"
    },
    "spec": {
      "title": "Service Health (Production)"
    }
  }' \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/service-health"
```

```gcx
gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/service-health" \
  -X PUT \
  -d '{
    "metadata": {
      "name": "service-health",
      "resourceVersion": "<RESOURCE_VERSION>"
    },
    "spec": {
      "title": "Service Health (Production)"
    }
  }'
```

`<RESOURCE_VERSION>`을 폴더를 생성하거나 가져왔을 때 반환된 `metadata.resourceVersion` 값으로 바꿉니다.

### 목록 응답을 페이지로 나누기

`/apis`의 컬렉션 엔드포인트는 `limit`과 `continue` 쿼리 매개변수로 커서 페이지 매김을 지원합니다. 항목이 더 남아 있으면 응답에 `metadata.continue` 토큰이 포함됩니다.

대시보드의 첫 페이지를 가져옵니다.

```curl
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards?limit=25"
```

```gcx
gcx api "/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards?limit=25"
```

응답의 `metadata.continue`가 비어 있지 않으면 `metadata.continue`가 생략될 때까지 다음 요청에 이를 전달합니다.

```curl
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards?limit=25&continue=<CONTINUE_TOKEN>"
```

```gcx
gcx api "/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards?limit=25&continue=<CONTINUE_TOKEN>"
```

`<CONTINUE_TOKEN>`을 이전 응답의 `metadata.continue` 문자열로 바꿉니다.

### 리소스 삭제하기

대시보드를 먼저 삭제한 다음 빈 폴더를 삭제합니다. 비어 있지 않은 폴더를 삭제하면 `400 Bad Request`를 반환합니다.

`api-latency-overview` 대시보드를 삭제합니다.

```curl
curl -sS -X DELETE \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/api-latency-overview"
```

```gcx
gcx api "/apis/dashboard.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/dashboards/api-latency-overview" \
  -X DELETE
```

Grafana는 `Status` 확인과 함께 `200 OK`를 반환합니다.

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Success",
  "details": {
    "name": "api-latency-overview",
    "group": "dashboard.grafana.app",
    "kind": "dashboards",
    "uid": "Cc7fA5ffHY94NnHZyMxXvFlpFtOmkK3qkBcVZPKSPXcX"
  }
}
```

이제 빈 `service-health` 폴더를 삭제합니다.

```curl
curl -sS -X DELETE \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/service-health"
```

```gcx
gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/service-health" \
  -X DELETE
```

## 일반적인 오류 응답 처리하기

요청을 디버깅할 때는 HTTP 상태 코드와 JSON 오류 페이로드를 모두 검사합니다.

- **curl:** 응답과 함께 상태 코드를 출력하려면 `-i`(또는 `-w "\nHTTP %{http_code}\n"`)를 추가합니다.
- **gcx:** `gcx api`는 추가 플래그 없이도 실패한 요청의 상태 코드와 페이로드를 출력하고 0이 아닌 상태로 종료합니다.

`/apis` 아래의 리소스 엔드포인트는 구조화된 `Status` 객체로 오류를 반환합니다. 예를 들어 리소스 이름이 이미 존재하는 경우는 다음과 같습니다.

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "metadata": {},
  "status": "Failure",
  "message": "folders.folder.grafana.app \"service-health\" already exists",
  "reason": "AlreadyExists",
  "details": {
    "name": "service-health",
    "group": "folder.grafana.app",
    "kind": "folders"
  },
  "code": 409
}
```

상태 코드와 `reason` 필드를 사용하여 실패를 진단합니다.

| 상태 코드 | 일반적인 원인 | 해결 방법 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `400` | 형식이 잘못된 JSON, 누락된 필수 필드, 또는 비어 있지 않은 폴더나 파일로 프로비저닝된 대시보드를 삭제하려는 시도. | JSON 페이로드를 검증하고(예: `jq . dashboard.json`), 폴더를 삭제하기 전에 비웁니다. |
| `401` | 누락되었거나 만료되었거나 유효하지 않은 서비스 계정 토큰. | `curl`에서는 `GRAFANA_TOKEN`을 내보냈고 `Authorization: Bearer $GRAFANA_TOKEN`으로 전송되는지 확인합니다. `gcx`에서는 `gcx login`을 다시 실행합니다. |
| `403` | 서비스 계정에 필요한 RBAC 액션이나 폴더 범위가 없거나, 기본 인증 전용 엔드포인트를 토큰으로 호출함. | 엔드포인트 참고 페이지의 **필요한 권한** 표를 확인하고 누락된 역할이나 범위를 부여합니다. |
| `404` | 잘못된 `GRAFANA_NAMESPACE`, 존재하지 않는 리소스 `metadata.name`(또는 `metadata.name` 대신 `metadata.uid`를 전달함), 또는 존재하지 않는 대상 폴더. | 네임스페이스(`stacks-<STACK_ID>`, `default`, 또는 `org-<ORG_ID>`)를 확인하고 URL 경로에 `metadata.name`을 전달합니다. |
| `409` | `POST`에서 `AlreadyExists`, 또는 `PUT`에서 오래된 `metadata.resourceVersion`. | 기존 리소스를 업데이트하려면 `PUT`을 사용하거나, 최신 `resourceVersion`을 `GET`으로 가져와 업데이트를 다시 시도합니다. |
| `422` | `spec` 페이로드가 선택한 API 버전의 스키마 검증에 실패함. | `spec` 필드를 Grafana 인스턴스의 `/swagger` 또는 API 참고 페이지와 비교합니다. |

## 관련 자료

다음 가이드로 Grafana HTTP API를 계속 살펴보세요.

- **전체 프로비저닝 튜토리얼:** [조직의 서비스 계정 토큰과 대시보드 생성하기](create-api-tokens-for-org.md)를 참고하세요.
- **전체 경보 워크플로:** [수신 지점과 경보 규칙 생성하기](create-alert-rule-and-contact-point.md)를 참고하세요.
- **API 구조와 네임스페이스:** [Grafana의 API 구조](../apis.md)를 참고하세요.
- **대시보드 엔드포인트와 v2 스키마:** [대시보드 HTTP API](../dashboard.md)를 참고하세요.
- **폴더 엔드포인트:** [폴더 HTTP API](../folder.md)를 참고하세요.
