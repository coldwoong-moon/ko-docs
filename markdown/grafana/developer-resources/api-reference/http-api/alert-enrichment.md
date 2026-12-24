<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/alert-enrichment/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 보강 HTTP API

!!! note

    Grafana Cloud에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [alertenrichment.grafana.app/v1beta1](https://play.grafana.org/swagger?api=alertenrichment.grafana.app-v1beta1)을 참고하세요.**

    이 API는 `beta` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

이 API를 사용하여 Grafana Cloud에서 [경보 보강(alert enrichment)](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/)을 관리합니다. `AlertEnrichment` 리소스는 경보가 발생할 때 하나 이상의 보강 단계를 실행하고, 경보 알림이 전달되기 전에 데이터 소스 쿼리 결과, 어노테이션, AI가 생성한 설명, 조사 링크 같은 추가 컨텍스트를 첨부합니다.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana Cloud 스택:** 경보 보강은 Grafana Cloud에서만 사용할 수 있습니다.
- **API 인증:** Grafana Cloud 서비스 계정 토큰으로 요청을 인증합니다. [HTTP API 인증](authentication.md)을 참고하세요.

## 요구 사항

전역 경보 보강 리소스를 관리하려면 **Admin** 기본 역할이 필요합니다. 규칙별 경보 보강(`spec.alertRuleUids`)의 경우 **Viewer** 기본 역할의 사용자는 설정을 읽을 수 있고, **Editor** 또는 **Admin** 기본 역할의 사용자는 설정을 만들고, 업데이트하고, 삭제할 수 있습니다.

세분화된 역할 기반 접근 제어(RBAC) 권한과 역할에 대한 자세한 내용은 [Grafana Alerting의 RBAC 설정하기](../../../alerting/set-up/configure-rbac/index.md#alert-enrichments)와 [경보 보강](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/#manage-access-to-enrichments)을 참고하세요.

## 경보 보강

`AlertEnrichment` 리소스(`alert-enrichments`)는 보강 파이프라인과, 발생한 경보 중 어떤 경보가 이를 실행할지 제어하는 일치 기준을 정의합니다.

### 스키마

`AlertEnrichment` 리소스의 `metadata`와 `spec`에는 다음 필드가 있습니다.

- **`metadata.name`:** 스택 네임스페이스 안에서 보강을 가리키는 고유 식별자입니다. 만들 때 `metadata.name`을 제공하거나, Grafana가 생성하도록 `metadata.generateName`을 설정합니다.
- **`spec.title`:** 필수입니다. 보강의 표시 제목입니다.
- **`spec.description`:** 선택 사항입니다. 보강이 무엇을 추가하는지에 대한, 사람이 읽을 수 있는 설명입니다.
- **`spec.alertRuleUids`:** 이 보강이 적용되는 경보 규칙 UID의 선택적 목록입니다. 비어 있으면 설정된 매처를 충족하는 모든 규칙에 전역으로 적용됩니다.
- **`spec.labelMatchers`:** 보강이 실행되려면 경보가 일치해야 하는 레이블 매처의 선택적 목록입니다(`type`, `name`, `value`. 여기서 `type`은 `=`, `!=`, `=~` 또는 `!~`).
- **`spec.annotationMatchers`:** 경보가 일치해야 하는 어노테이션 매처(`type`, `name`, `value`)의 선택적 목록입니다.
- **`spec.receivers`:** 보강을 제한할 수신자(수신 지점) 이름의 선택적 목록입니다. 비어 있으면 모든 수신자에 대해 보강이 실행됩니다.
- **`spec.steps`:** 파이프라인 단계의 순서 있는 필수 목록입니다. 각 단계에는 다음을 설정합니다.
    - **`type`:** `enricher`(단일 보강 단계를 실행) 또는 `conditional`(`conditional.if`를 평가하고 `then` 또는 `else` 단계로 분기).
    - **`timeout`:** 단계의 최대 실행 시간입니다. 예: `"5s"`.
    - **`enricher`:** `type`이 `enricher`일 때의 단계 설정입니다. `enricher.type`을 다음 값 중 하나로 설정하고 이에 대응하는 설정 필드를 함께 지정합니다.
        - **`assign`**(`assign.annotations`): 경보에 하나 이상의 어노테이션(`name`과 Go 템플릿 `value`)을 설정합니다.
        - **`dsquery`**(`dataSource`): Grafana 데이터 소스를 쿼리합니다(`type: "logs"`와 `logs.dataSourceType`, `logs.dataSourceUid`, `logs.expr`, 선택적 `logs.maxLines`를 사용하거나, `type: "raw"`와 `raw.request`, 선택적 `raw.refId`를 사용).
        - **`external`**(`external.url`): 경보 페이로드를 외부 HTTP 엔드포인트 URL로 보냅니다.
        - **`explain`**(`explain.annotation`): AI/LLM 설명을 생성하여 지정한 어노테이션 키에 저장합니다.
        - **`asserts`**(`asserts: {}`): 근본 원인 분석(RCA) Workbench 링크를 추가합니다.
        - **`sift`**(`sift: {}`): Sift 조사를 시작하고 그 링크를 추가합니다. Sift는 사용 중단되었으며 곧 지원이 종료됩니다. 새 설정에는 대신 `assistant`를 사용하세요.
        - **`assistant`**(`assistant: {}`): Grafana Assistant 조사를 시작하고 그 링크를 추가합니다.
        - **`loop`**(`loop: {}`) 또는 **`querySample`**(`querySample: {}`): Loop 또는 규칙 쿼리 샘플 단계를 실행합니다.

### 엔드포인트

다음 표에는 `AlertEnrichment` 리소스의 주요 엔드포인트가 나열되어 있습니다. Swagger 명세에는 컬렉션 엔드포인트의 `DELETE`와 watch 쿼리 매개변수도 있습니다.

**기본 경로:** `/apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/`

`{namespace}`를 `stacks-<STACK_ID>` 형식의 스택 네임스페이스로 바꿉니다. Grafana Cloud의 네임스페이스에 대해 자세히 알아보려면 [API 개요](apis.md#grafana-cloud)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------------------------------- | -------------------------- |
| GET | [경보 보강 리소스 나열하기](#list-alert-enrichment-resources) | `alert-enrichments` |
| GET | [경보 보강 가져오기](#get-an-alert-enrichment) | `alert-enrichments/{name}` |
| POST | [경보 보강 만들기](#create-an-alert-enrichment) | `alert-enrichments` |
| PUT | [경보 보강 업데이트하기](#update-an-alert-enrichment) | `alert-enrichments/{name}` |
| PATCH | [경보 보강 패치하기](#patch-an-alert-enrichment) | `alert-enrichments/{name}` |
| DELETE | [경보 보강 삭제하기](#delete-an-alert-enrichment) | `alert-enrichments/{name}` |

#### 경보 보강 리소스 나열하기

`GET /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments`

스택 네임스페이스의 `AlertEnrichment` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: `stacks-<STACK_ID>` 형식의 Grafana Cloud 스택 네임스페이스입니다.

**쿼리 매개변수**:

- **`limit`**(선택 사항): 페이지당 반환할 `AlertEnrichment` 리소스의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 `metadata.continue` 토큰입니다.
- **`labelSelector`**(선택 사항): `metadata.labels`로 `AlertEnrichment` 리소스를 필터링합니다.
- **`fieldSelector`**(선택 사항): 선택 가능한 필드로 `AlertEnrichment` 리소스를 필터링합니다.

##### 요청 예

다음 예제는 스택의 `AlertEnrichment` 리소스를 나열합니다.

```http
GET /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

`stacks-123456`을 스택 네임스페이스로, `<SERVICE_ACCOUNT_TOKEN>`을 서비스 계정 토큰으로 바꿉니다.

##### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "kind": "AlertEnrichmentList",
  "apiVersion": "alertenrichment.grafana.app/v1beta1",
  "metadata": {
    "resourceVersion": "1762938000000000"
  },
  "items": [
    {
      "kind": "AlertEnrichment",
      "apiVersion": "alertenrichment.grafana.app/v1beta1",
      "metadata": {
        "name": "attach-recent-logs",
        "namespace": "stacks-123456",
        "uid": "e3b0c442-98fc-1c14-9afb-f4c8996fb924",
        "resourceVersion": "1762938000000000",
        "creationTimestamp": "2026-11-12T09:00:00Z"
      },
      "spec": {
        "title": "Attach recent error logs",
        "description": "Adds recent Loki error logs to critical alerts",
        "labelMatchers": [
          {
            "type": "=",
            "name": "severity",
            "value": "critical"
          }
        ],
        "steps": [
          {
            "type": "enricher",
            "timeout": "5s",
            "enricher": {
              "type": "dsquery",
              "dataSource": {
                "type": "logs",
                "logs": {
                  "dataSourceType": "loki",
                  "dataSourceUid": "<LOKI_DATASOURCE_UID>",
                  "expr": "{service_name=\"checkout\"} |= \"error\"",
                  "maxLines": 5
                }
              }
            }
          }
        ]
      }
    }
  ]
}
```

#### 경보 보강 가져오기

`GET /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments/{name}`

`metadata.name`으로 `AlertEnrichment` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: Grafana Cloud 스택 네임스페이스(`stacks-<STACK_ID>`)입니다.
- `{name}`: 경보 보강의 `metadata.name`입니다.

##### 요청 예

다음 예제는 경보 보강을 가져옵니다.

```http
GET /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments/attach-recent-logs HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 [경보 보강 리소스 나열하기](#list-alert-enrichment-resources)에 나온 `AlertEnrichment` 객체와 함께 `200 OK`를 반환합니다.

#### 경보 보강 만들기

`POST /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments`

`AlertEnrichment` 리소스를 만듭니다. `metadata.name`을 제공하거나, Grafana가 고유한 이름을 생성하도록 `metadata.generateName`을 설정합니다.

**경로 매개변수**:

- `{namespace}`: Grafana Cloud 스택 네임스페이스(`stacks-<STACK_ID>`)입니다.

##### 요청 예

다음 예제는 심각한 경보에 형식이 지정된 분류(triage) 어노테이션을 설정하는 보강을 만듭니다.

```http
POST /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "alertenrichment.grafana.app/v1beta1",
  "kind": "AlertEnrichment",
  "metadata": {
    "name": "add-runbook-note"
  },
  "spec": {
    "title": "Add runbook note",
    "description": "Adds a formatted triage note from alert labels",
    "labelMatchers": [
      {
        "type": "=",
        "name": "severity",
        "value": "critical"
      }
    ],
    "steps": [
      {
        "type": "enricher",
        "timeout": "5s",
        "enricher": {
          "type": "assign",
          "assign": {
            "annotations": [
              {
                "name": "triage_note",
                "value": "Check service {{ $labels.service }} in {{ $labels.cluster }}"
              }
            ]
          }
        }
      }
    ]
  }
}
```

##### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "kind": "AlertEnrichment",
  "apiVersion": "alertenrichment.grafana.app/v1beta1",
  "metadata": {
    "name": "add-runbook-note",
    "namespace": "stacks-123456",
    "uid": "9a1b2c3d-4e5f-6789-abcd-0123456789ab",
    "resourceVersion": "1762938060000000",
    "generation": 1,
    "creationTimestamp": "2026-11-12T09:01:00Z"
  },
  "spec": {
    "title": "Add runbook note",
    "description": "Adds a formatted triage note from alert labels",
    "labelMatchers": [
      {
        "type": "=",
        "name": "severity",
        "value": "critical"
      }
    ],
    "steps": [
      {
        "type": "enricher",
        "timeout": "5s",
        "enricher": {
          "type": "assign",
          "assign": {
            "annotations": [
              {
                "name": "triage_note",
                "value": "Check service {{ $labels.service }} in {{ $labels.cluster }}"
              }
            ]
          }
        }
      }
    ]
  }
}
```

#### 경보 보강 업데이트하기

`PUT /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments/{name}`

기존 `AlertEnrichment` 리소스를 교체합니다. 동시 덮어쓰기를 방지하려면 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: Grafana Cloud 스택 네임스페이스(`stacks-<STACK_ID>`)입니다.
- `{name}`: 경보 보강의 `metadata.name`입니다.

##### 요청 예

다음 예제는 앞에서 만든 보강을 업데이트합니다.

```http
PUT /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments/add-runbook-note HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "alertenrichment.grafana.app/v1beta1",
  "kind": "AlertEnrichment",
  "metadata": {
    "name": "add-runbook-note",
    "resourceVersion": "1762938060000000"
  },
  "spec": {
    "title": "Add runbook note",
    "description": "Adds a formatted triage note for critical and error alerts",
    "labelMatchers": [
      {
        "type": "=~",
        "name": "severity",
        "value": "critical|error"
      }
    ],
    "steps": [
      {
        "type": "enricher",
        "timeout": "5s",
        "enricher": {
          "type": "assign",
          "assign": {
            "annotations": [
              {
                "name": "triage_note",
                "value": "Check service {{ $labels.service }} in {{ $labels.cluster }}"
              }
            ]
          }
        }
      }
    ]
  }
}
```

##### 응답 예

응답은 업데이트된 `AlertEnrichment` 리소스 및 증가한 `metadata.resourceVersion`과 함께 `200 OK`를 반환합니다.

#### 경보 보강 패치하기

`PATCH /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments/{name}`

`application/merge-patch+json`, `application/json-patch+json` 또는 `application/strategic-merge-patch+json`을 사용하여 `AlertEnrichment` 리소스에 부분 업데이트를 적용합니다.

**경로 매개변수**:

- `{namespace}`: Grafana Cloud 스택 네임스페이스(`stacks-<STACK_ID>`)입니다.
- `{name}`: 경보 보강의 `metadata.name`입니다.

##### 요청 예

다음 예제는 `spec.description`만 업데이트합니다.

```http
PATCH /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments/add-runbook-note HTTP/1.1
Accept: application/json
Content-Type: application/merge-patch+json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "spec": {
    "description": "Updated description for runbook triage notes"
  }
}
```

##### 응답 예

응답은 업데이트된 `AlertEnrichment` 리소스와 함께 `200 OK`를 반환합니다.

#### 경보 보강 삭제하기

`DELETE /apis/alertenrichment.grafana.app/v1beta1/namespaces/{namespace}/alert-enrichments/{name}`

`metadata.name`으로 `AlertEnrichment` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: Grafana Cloud 스택 네임스페이스(`stacks-<STACK_ID>`)입니다.
- `{name}`: 경보 보강의 `metadata.name`입니다.

##### 요청 예

다음 예제는 경보 보강을 삭제합니다.

```http
DELETE /apis/alertenrichment.grafana.app/v1beta1/namespaces/stacks-123456/alert-enrichments/add-runbook-note HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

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

### 세부 정보

`spec.alertRuleUids`가 생략되거나 비어 있으면 보강은 `labelMatchers`, `annotationMatchers`, `receivers`와 일치하는 경보 전체에 전역으로 적용됩니다. `spec.alertRuleUids`에 경보 규칙 UID가 하나 이상 나열되어 있으면 보강은 해당 규칙에 대해서만 실행됩니다. 전역 및 규칙별 범위 지정이 접근에 미치는 영향은 [요구 사항](#requirements)을 참고하세요.

## 상태 코드

이 페이지의 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-alert-enrichment-resources), [가져오기](#get-an-alert-enrichment), [업데이트](#update-an-alert-enrichment), [패치](#patch-an-alert-enrichment), [삭제](#delete-an-alert-enrichment) |
| `201` | 생성됨. | [만들기](#create-an-alert-enrichment) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 잘못된 매처 또는 기간 구문). | [만들기](#create-an-alert-enrichment) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [업데이트](#update-an-alert-enrichment) |
| `400` | 잘못된 요청(유효하지 않은 JSON 또는 패치). | [패치](#patch-an-alert-enrichment) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 경보 보강을 찾을 수 없음. | [가져오기](#get-an-alert-enrichment), [업데이트](#update-an-alert-enrichment), [패치](#patch-an-alert-enrichment), [삭제](#delete-an-alert-enrichment) |
| `409` | 충돌(같은 `metadata.name`을 가진 경보 보강이 이미 있음). | [만들기](#create-an-alert-enrichment) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-an-alert-enrichment), [패치](#patch-an-alert-enrichment) |
| `422` | 스키마 유효성 검사 오류. | [만들기](#create-an-alert-enrichment), [업데이트](#update-an-alert-enrichment), [패치](#patch-an-alert-enrichment) |

## 관련 자료

다음 리소스를 활용하여 경보 보강과 Grafana Alerting API 작업을 이어 가세요.

- **경보 보강 안내서:** [경보 보강](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/alert-enrichment/)을 참고하세요.
- **경보 규칙 HTTP API:** [경보 규칙 HTTP API](alert-rules.md)를 참고하세요.
- **경보 알림 HTTP API:** [경보 알림 HTTP API](alert-notifications.md)를 참고하세요.
- **API 구조:** [Grafana의 API 구조](apis.md)를 참고하세요.
