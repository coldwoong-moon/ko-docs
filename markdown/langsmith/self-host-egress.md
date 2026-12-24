<!-- 원문: https://docs.langchain.com/langsmith/self-host-egress | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 청구와 운영 텔레메트리를 위한 이그레스

셀프 호스팅 LangSmith 인스턴스가 LangChain으로 보내는 청구, 운영, 사용량 텔레메트리와 선택적 텔레메트리를 비활성화하는 방법을 알아봅니다.

!!! info

    이 페이지는 오프라인(에어갭) 모드로 실행하지 않는 고객에게만 적용되며, 버전 0.9.0 이상을 제공하는 셀프 호스팅 LangSmith 인스턴스를 사용한다고 가정합니다.

셀프 호스팅 LangSmith는 플랫폼 데이터를 고객 환경에 저장합니다. 오프라인 모드로 실행하지 않는 한 LangSmith는 다음 텔레메트리를 위해 `https://beacon.langchain.com`으로의 이그레스가 필요합니다.

| 텔레메트리 | 보내는 내용 | 필수 |
|-----------|---------------|----------|
| [청구](#billing-telemetry) | 라이선스 확인, 구독/사용량 보고, 사용량 및 계약 조회 | 예 |
| [운영](#operational-telemetry) | 지원 진단용 로그, 메트릭, 트레이스 | 아니요, 비활성화 가능 |
| [사용량](#usage-telemetry) | 익명화된 사용량 메트릭과 조직 보안 연락처 이메일 주소 | 아니요, 비활성화 가능 |
| [모델 가격 동기화](#model-price-sync) | LangChain의 기본 모델 가격을 가져오기 위한 라이선스 키 | 아니요, 비활성화 가능 |

!!! warning

    **`https://beacon.langchain.com`으로의 이그레스는 필수입니다.** 고정 IP 주소는 [LangChain SaaS로의 수신](https://docs.langchain.com/langsmith/cloud-ip-allowlist#ingress-into-langchain-saas)을 참고하세요.

!!! note

    [Engine](engine-self-hosted.md)을 활성화하면 콘텐츠가 LangSmith Intelligence 또는 자체 모델 제공자로 전송됩니다. 자체 제공자를 사용하면 LangChain은 구성된 보고 엔드포인트를 통해 사용량 메타데이터만 받습니다. 필요한 대상은 [Engine용 LangSmith Intelligence](#langsmith-intelligence-for-engine)를 참고하세요.

## 청구 텔레메트리

오프라인 모드로 실행하지 않는 셀프 호스팅 LangSmith 인스턴스에는 청구 텔레메트리가 **필수**입니다. 여기에는 라이선스 확인, 구독/사용량 보고, 사용량 그래프와 계약 사용량 조회가 포함됩니다.

!!! info

    청구 텔레메트리는 **비활성화할 수 없습니다**. 이그레스 없이 실행해야 한다면 오프라인(에어갭) 라이선스에 대해 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

### 하는 일

- **라이선스 확인**: 시작할 때와 그 이후 주기적으로 LangSmith 라이선스 키를 검증합니다.
- **구독/사용량 보고**: 주문서의 사용 권한에 따라 청구를 위한 플랫폼 사용량 메트릭을 보고합니다.
- **사용량 그래프 조회**: 사용자가 [사용량 그래프](https://docs.langchain.com/langsmith/view-usage#usage-graph)를 열 때 월별 청구 대상 사용량을 가져옵니다. 인스턴스로 반환되는 데이터는 [사용량 그래프](#usage-graph)를 참고하세요.
- **계약 사용량 조회**: 사용자가 [계약 사용량](https://docs.langchain.com/langsmith/view-usage#contract-usage) 페이지를 열 때 계약의 약정과 사용량을 가져옵니다. 인스턴스로 반환되는 데이터는 [계약 사용량](#contract-usage)을 참고하세요.

### 수집하는 정보

- 라이선스 키 검증 요청
- 집계된 사용량(트레이스 수, 할당된 시트, 사용 중인 시트)
- 조직과 워크스페이스 식별자

### 페이로드 예

#### 라이선스 확인

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/verify`

**요청:**

```json
{
  "license": "<YOUR_LICENSE_KEY>"
}
```

**응답:**

```json
{
  "token": "Valid JWT" //Short-lived JWT token to avoid repeated license checks
}
```

#### 구독/사용량 보고

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/ingest-traces`

**요청:**

```json
{
  "license": "<YOUR_LICENSE_KEY>",
  "trace_transactions": [
    {
      "id": "af28dfea-5358-463d-a2dc-37df1da72498",
      "tenant_id": "3a1c2b6f-4430-4b92-8a5b-79b8b567bbc1",
      "session_id": "b26ae531-cdb3-42a5-8bcf-05355199fe27",
      "trace_count": 5,
      "start_insertion_time": "2025-01-06T10:00:00Z",
      "end_insertion_time": "2025-01-06T11:00:00Z",
      "start_interval_time": "2025-01-06T09:00:00Z",
      "end_interval_time": "2025-01-06T10:00:00Z",
      "status": "completed",
      "num_failed_send_attempts": 0,
      "transaction_type": "type1",
      "organization_id": "c5b5f53a-4716-4326-8967-d4f7f7799735"
    }
  ]
}
```

**응답:**

```json
{
  "inserted_count": 1 //Number of transactions successfully ingested
}
```

#### 사용량 그래프

온라인 라이선스가 있는 인스턴스에서 [사용량 그래프](https://docs.langchain.com/langsmith/view-usage#usage-graph)는 이 엔드포인트에서 월별 청구 대상 사용량을 읽습니다. LangSmith는 사용자가 사용량 그래프를 열 때마다 이를 호출하며 응답을 캐시하지 않습니다.

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/usage`

**요청:**

날짜는 예시입니다.

```json
{
  "license": "<YOUR_LICENSE_KEY>",
  "starting_on": "2026-11-01T00:00:00+00:00",
  "ending_before": "2026-12-01T00:00:00+00:00",
  "on_current_plan": true
}
```

**응답:**

응답은 월별 청구 대상 메트릭마다 항목이 하나씩 있는 목록입니다. 다음 표는 현재 각 항목에 포함된 필드를 나열합니다. 이 엔드포인트는 내부용이므로 LangSmith 버전에 따라 필드가 변경될 수 있습니다.

| 필드 | 설명 |
| --- | --- |
| `customer_id` | 라이선스의 LangChain 청구 고객 ID. |
| `billable_metric_id`, `billable_metric_name` | 항목이 집계하는 청구 대상 메트릭. |
| `start_timestamp`, `end_timestamp` | 해당 월의 시작과 끝. |
| `value` | 해당 월의 사용량. |
| `groups` | 워크스페이스별로 집계되는 메트릭의 워크스페이스 ID별 사용량. |

응답은 라이선스 키를 사용하는 모든 인스턴스를 포함하므로 `groups`에 다른 인스턴스의 워크스페이스 ID가 포함될 수 있습니다. 각 인스턴스는 현재 사용자가 읽을 수 있는 워크스페이스만 표시합니다.

#### 계약 사용량

`ingest-traces` 응답은 수집만 확인합니다. LangChain은 모든 인스턴스가 라이선스 키로 보고하는 사용량을 계약 조건과 결합합니다. [계약 사용량](https://docs.langchain.com/langsmith/view-usage#contract-usage) 페이지는 별도의 엔드포인트에서 결합된 정보를 다시 읽으므로 같은 라이선스 키를 사용하는 모든 인스턴스가 같은 계약 데이터를 표시합니다.

LangSmith는 사용자가 계약 사용량 페이지를 열 때만 이 엔드포인트를 호출합니다. 기본적으로 인스턴스는 응답을 Redis에 캐시합니다. 캐시된 데이터가 5분이 지나면 다음 페이지 조회에서 그 데이터를 표시하고 백그라운드에서 새로 고칩니다. 캐시된 데이터는 한 시간 뒤 만료됩니다. 오프라인(에어갭) 라이선스는 이 엔드포인트를 호출할 수 없으므로 오프라인 모드에서는 계약 사용량 페이지에 데이터가 없습니다.

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/contract-status`

**요청:**

```json
{
  "license_key": "<YOUR_LICENSE_KEY>"
}
```

**응답:**

응답에는 계약과 청구 데이터만 포함됩니다. 트레이스, 실행 데이터, 사용자 정보는 포함되지 않습니다. 다음 표는 현재 응답에 포함된 필드를 나열합니다. 이 엔드포인트는 내부용이므로 LangSmith 버전에 따라 필드가 변경될 수 있습니다.

| 필드 | 설명 |
| --- | --- |
| `type` | 계약 유형: `prepaid`, `unlimited`, 계약을 찾지 못하면 `null`. |
| `contract_name` | 활성 계약의 이름. |
| `contract_start`, `contract_end` | 활성 계약의 시작일과 종료일. |
| `has_upcoming_contract` | 활성 계약 이후에 갱신 계약이 예정되어 있는지 여부. |
| `balances` | 선불 약정 또는 크레딧당 항목 하나: `name`, `credit_type`, `balance_type`, `priority`, `commitment`, `used`, `remaining`, `start_date`, `end_date`. |
| `usage` | 계약 기간 합계: `total_usage`, `total_credits`, `total_overages`. |
| `monthly_usage` | 월별 사용량. `month`(`YYYY-MM`)와 `amount`로 구성되며, `by_product`에 선택적으로 제품별 내역이 있습니다. |
| `product_rates` | 사용 권한이 있는 제품. 각각 `name`, `price`, `unit`이 있습니다. |
| `unlimited_products` | 계약에서 무제한으로 사용할 수 있는 제품. |

## 운영 텔레메트리

v0.11부터 온라인 셀프 호스팅 LangSmith 설치는 기본적으로 메트릭, 트레이스, 로그를 `https://beacon.langchain.com`으로 보냅니다. [필수 청구 텔레메트리](#billing-telemetry)에 영향을 주지 않고 각 신호를 독립적으로 끌 수 있습니다.

### 하는 일

LangChain 지원팀은 이러한 신호를 사용해 설치의 문제를 해결합니다. 예를 들어 트레이스가 늦게 나타나면 큐 깊이로 백로그를 파악하고, 운영 트레이스로 어떤 처리 단계가 가장 오래 걸렸는지 확인하고, 로그로 데이터베이스 타임아웃을 식별할 수 있습니다.

| 신호 | 인스턴스가 보내는 내용 | Helm 설정 |
| --- | --- | --- |
| [메트릭](#operational-metrics) | 요청 수, 크기, 지연 시간, 큐 깊이, 데이터 저장소 성능 | `config.telemetry.metrics` |
| [트레이스](#operational-traces) | 내부 서비스 작업, 시간, 오류 상태 | `config.telemetry.traces` |
| [로그](#operational-log-messages) | 경고와 오류를 포함한 서비스 메시지. 타임스탬프와 진단 어트리뷰트가 포함됩니다 | `config.telemetry.logs` |

### 수집하는 정보

인스턴스는 OpenTelemetry Protocol(OTLP)을 사용해 HTTPS로 이러한 신호를 보냅니다. 페이로드에는 서비스 이름과 환경이 포함될 수 있습니다. LangSmith v0.19 이상에서는 설치 ID도 포함되며, `config.installationName`을 설정했다면 설치 이름도 포함됩니다. v0.18 이하에서는 세 신호 모두에 라이선스의 `customer.id`와 `customer.name`이 포함됩니다.

LangChain의 수집기는 라이선스를 사용해 조직을 식별하고 **수신한 후** 데이터를 필터링합니다.

- **메트릭:** 수집기는 [나열된 메트릭과 어트리뷰트](https://docs.langchain.com/langsmith/self-host-telemetry-metrics)만 보관합니다. 예를 들어 요청 경로는 수집기가 버리더라도 고객 환경을 벗어날 수 있습니다.
- **트레이스:** 수집기는 느리거나 실패한 요청을 포함해 LangSmith 내부 작업의 트레이스를 샘플링합니다. 운영 트레이스는 LangSmith가 요청을 처리하는 방식을 설명하며, 애플리케이션 LLM 트레이스의 프롬프트와 완성은 설명하지 않습니다.
- **로그:** 기본적으로 수집기는 오류를 포함해 경고 수준 이상의 로그를 보관합니다.

!!! info

    실제 페이로드 내용, 데이터베이스 레코드, 최종 사용자나 고객을 식별할 수 있는 데이터는 수집하지 않습니다. 모든 텔레메트리 데이터는 조직과 배포에 연결되지만 개별 사용자와는 연결되지 않습니다. 어떤 형태로든 **PII(개인 식별 정보)를 수집하지 않습니다**.

### 비활성화 방법

Helm 값 파일(`langsmith_config.yaml`)에서 전송을 중지하려는 각 신호를 `false`로 설정하세요. 이그레스 정책에 맞는 구성을 선택하세요.

=== "Disable all operational telemetry"

    ```yaml
    config:
      telemetry:
        logs: false
        metrics: false
        traces: false
    ```

=== "Metrics only"

    ```yaml
    config:
      telemetry:
        logs: false
        metrics: true
        traces: false
    ```

=== "Metrics and traces only"

    ```yaml
    config:
      telemetry:
        logs: false
        metrics: true
        traces: true
    ```

세 신호를 모두 끄더라도 라이선스 확인과 청구를 위해 `beacon.langchain.com`으로의 이그레스는 열어 두세요.

### 데이터 저장소 하나의 메트릭 비활성화하기

`queue` 배포는 PostgreSQL, Redis, ClickHouse, SmithDB 메트릭을 수집합니다. 나머지는 유지하면서 한 데이터 저장소의 메트릭 전송만 중지하려면 `queue.deployment.extraEnv`에서 해당 환경 변수를 `false`로 설정하세요. 예를 들어 SmithDB 메트릭 전송을 중지하려면 다음과 같이 합니다.

```yaml
queue:
  deployment:
    extraEnv:
      - name: ENABLE_SMITHDB_METRICS_CRON
        value: "false"
```

| 데이터 저장소 | 환경 변수 |
| --- | --- |
| PostgreSQL | `ENABLE_POSTGRES_METRICS_CRON` |
| Redis | `ENABLE_REDIS_METRICS_CRON` |
| ClickHouse | `ENABLE_CLICKHOUSE_METRICS_CRON` |
| SmithDB | `ENABLE_SMITHDB_METRICS_CRON`(LangSmith v0.18 이상) |

LangSmith 서비스는 자체 메트릭을 계속 보냅니다. 모든 메트릭을 중지하려면 `config.telemetry.metrics`를 `false`로 설정하세요.

### 페이로드 예

LangSmith v0.18 Python 백엔드는 HTTPS로 바이너리 Protobuf를 보냅니다. 이 예제는 수집기가 필터링하기 전의 같은 OTLP 데이터를 JSON으로 보여 줍니다. 예시 값을 사용하며 일부 어트리뷰트와 예외 세부 정보는 생략했습니다.

#### 운영 메트릭

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/v1/metrics`

백엔드가 1분 동안 456개의 `GET /sessions` 요청에 HTTP `200`을 반환했습니다. 이 개수는 해당 1분만 포함합니다(`aggregationTemporality: 1`, 즉 델타).

??? note "운영 메트릭 요청 보기"

    ```json
    {
      "resourceMetrics": [
        {
          "resource": {
            "attributes": [
              {"key": "env", "value": {"stringValue": "ls_self_hosted"}},
              {"key": "customer.id", "value": {"stringValue": "<CUSTOMER_ID_FROM_LICENSE>"}},
              {"key": "customer.name", "value": {"stringValue": "<CUSTOMER_NAME_FROM_LICENSE>"}}
            ]
          },
          "scopeMetrics": [
            {
              "scope": {"name": "langsmith.self_hosted"},
              "metrics": [
                {
                  "name": "self_hosted_langsmith_http_responses_total",
                  "description": "Total count of responses by method, path and status codes.",
                  "sum": {
                    "dataPoints": [
                      {
                        "asInt": "456",
                        "startTimeUnixNano": "1796126400000000000",
                        "timeUnixNano": "1796126460000000000",
                        "attributes": [
                          {"key": "method", "value": {"stringValue": "GET"}},
                          {"key": "path", "value": {"stringValue": "/sessions"}},
                          {"key": "status_code", "value": {"intValue": "200"}},
                          {"key": "app_name", "value": {"stringValue": "backend"}},
                          {"key": "team", "value": {"stringValue": "langsmith-obs"}}
                        ]
                      }
                    ],
                    "aggregationTemporality": 1,
                    "isMonotonic": true
                  }
                }
              ]
            }
          ]
        }
      ]
    }
    ```

#### 운영 트레이스

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/v1/traces`

백엔드가 `GET /sessions` 요청을 120ms에 처리했습니다. 서버 스팬(`kind: 2`)에는 40ms의 PostgreSQL 쿼리가 포함됩니다. 클라이언트 스팬(`kind: 3`)은 `parentSpanId`로 서버 스팬을 가리킵니다.

??? note "운영 트레이스 요청 보기"

    ```json
    {
      "resourceSpans": [
        {
          "resource": {
            "attributes": [
              {"key": "service.name", "value": {"stringValue": "langsmith-backend"}},
              {"key": "env", "value": {"stringValue": "ls_self_hosted"}},
              {"key": "customer.id", "value": {"stringValue": "<CUSTOMER_ID_FROM_LICENSE>"}},
              {"key": "customer.name", "value": {"stringValue": "<CUSTOMER_NAME_FROM_LICENSE>"}}
            ]
          },
          "scopeSpans": [
            {
              "scope": {"name": "opentelemetry.instrumentation.fastapi"},
              "spans": [
                {
                  "traceId": "71699b6fe85982c7c8995ea3d9c95df2",
                  "spanId": "3c191d03fa8be001",
                  "name": "GET /sessions",
                  "kind": 2,
                  "startTimeUnixNano": "1796126415000000000",
                  "endTimeUnixNano": "1796126415120000000",
                  "attributes": [
                    {"key": "http.route", "value": {"stringValue": "/sessions"}}
                  ]
                }
              ]
            },
            {
              "scope": {"name": "opentelemetry.instrumentation.asyncpg"},
              "spans": [
                {
                  "traceId": "71699b6fe85982c7c8995ea3d9c95df2",
                  "spanId": "0932abcd12345678",
                  "parentSpanId": "3c191d03fa8be001",
                  "name": "SELECT",
                  "kind": 3,
                  "startTimeUnixNano": "1796126415030000000",
                  "endTimeUnixNano": "1796126415070000000"
                }
              ]
            }
          ]
        }
      ]
    }
    ```

#### 운영 로그 메시지

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/v1/logs`

캐시 경고는 위 서버 스팬의 `traceId`와 `spanId`를 공유합니다. 오류는 별도의 요청에서 발생한 것입니다. 백엔드는 각 로그 메시지를 `body.stringValue`에 JSON 문자열로 형식화합니다.

??? note "운영 로그 메시지 요청 보기"

    ```json
    {
      "resourceLogs": [
        {
          "resource": {
            "attributes": [
              {"key": "service.name", "value": {"stringValue": "langsmith-backend"}},
              {"key": "env", "value": {"stringValue": "ls_self_hosted"}},
              {"key": "customer.id", "value": {"stringValue": "<CUSTOMER_ID_FROM_LICENSE>"}},
              {"key": "customer.name", "value": {"stringValue": "<CUSTOMER_NAME_FROM_LICENSE>"}}
            ]
          },
          "scopeLogs": [
            {
              "scope": {"name": "app.memoize"},
              "logRecords": [
                {
                  "timeUnixNano": "1796126415010000000",
                  "severityNumber": 13,
                  "severityText": "WARN",
                  "body": {
                    "stringValue": "{\"level\": \"warning\", \"message\": \"Failed to get cached result\"}"
                  },
                  "traceId": "71699b6fe85982c7c8995ea3d9c95df2",
                  "spanId": "3c191d03fa8be001"
                }
              ]
            },
            {
              "scope": {"name": "app.main"},
              "logRecords": [
                {
                  "timeUnixNano": "1796126420000000000",
                  "severityNumber": 17,
                  "severityText": "ERROR",
                  "body": {
                    "stringValue": "{\"level\": \"error\", \"message\": \"Exception in request\"}"
                  }
                }
              ]
            }
          ]
        }
      ]
    }
    ```

## 사용량 텔레메트리

사용량 텔레메트리는 LangSmith 인스턴스의 익명화된 사용량 메트릭 스냅샷을 수집합니다. 이 데이터는 LangChain이 플랫폼 도입 양상을 이해하고 제품 개발을 결정하는 데 도움이 됩니다. 스냅샷에는 LangChain의 공지를 받을 보안 연락처도 포함될 수 있습니다.

!!! info

    사용량 텔레메트리는 **기본적으로 활성화**되어 있으며 비활성화할 수 있습니다. 청구 텔레메트리와 달리 이 스냅샷을 LangChain으로 보낼지 여부를 완전히 제어할 수 있습니다.

### 하는 일

- 일정한 간격으로 집계된 사용량 메트릭을 수집합니다.
- 기능 도입과 플랫폼 성장에 대한 통찰을 제공합니다.
- LangChain이 실제 사용량을 기반으로 개선 사항과 새 기능의 우선순위를 정하는 데 도움을 줍니다.

### 수집하는 정보

- **플랫폼 메트릭**: 워크스페이스, 프로젝트, 실험, 데이터셋, 평가자, 기타 플랫폼 리소스의 수
- **기능 사용량**: 실행 규칙, 주석 큐, 프롬프트, 프롬프트 관련 활동의 수
- **사용자**: 등록된 사용자 총수와 최근 30일 동안 활성화된 PAT(Personal Access Token) 수
- **타임스탬프**: 스냅샷의 시간 범위(UTC 기준 시작/끝 타임스탬프)
- **보안 연락처**: 각 조직에 구성된 이메일 주소와 조직 및 설치 식별자

!!! info

    모든 메트릭은 **집계된 수치**일 뿐입니다. 메트릭에는 개별 리소스 데이터나 식별자가 포함되지 않습니다. 보안 연락처 이메일 주소와 연결된 식별자는 익명이 아닙니다.

phone-home과 사용량 보고가 활성화되어 있으면 연락처 보고도 기본적으로 활성화됩니다. 오프라인 인스턴스는 이 스냅샷을 보내지 않습니다. 주소를 업데이트하려면 [보안 연락처 관리하기](https://docs.langchain.com/langsmith/set-up-hierarchy#manage-security-contacts)를 참고하세요.

### 페이로드 예

이 예제는 선택적인 보안 연락처 보고를 제외한 사용량 메트릭을 보여 줍니다.

**엔드포인트:** `POST /v1/beacon/usage-snapshot`

**요청:**

```json
{
  "license_key": "<YOUR_LICENSE_KEY>",
  "from_timestamp": "2026-03-25T02:00:00+00:00",
  "to_timestamp": "2026-03-26T02:00:00+00:00",
  "measures": {
    "workspaces": 12,
    "users": 63,
    "projects": 87,
    "experiments": 34,
    "datasets": 15,
    "evaluators": 8,
    "run_rules": 5,
    "annotation_queues": 3,
    "annotation_queue_items_reviewed_24h": 41,
    "prompts": 22,
    "prompt_commits": 156,
    "prompt_pulls": 1043,
    "active_pats_30d": 47
  }
}
```

### 보안 연락처 보고 비활성화하기

사용량 텔레메트리는 유지하면서 보안 연락처 전송을 중지하려면 Helm 값의 `commonEnv`에 다음을 추가하고 다시 배포하세요.

```yaml
commonEnv:
  - name: PHONE_HOME_SECURITY_CONTACTS_REPORTING_ENABLED
    value: "false"
```

연락처 보고가 포함된 다음 사용량 스냅샷은 빈 목록을 보내 해당 설치에 대해 이전에 보고된 연락처를 지웁니다. 설치 식별자가 없는 스냅샷은 연락처를 지울 수 없습니다. phone-home이나 사용량 보고가 비활성화되어 있으면 스냅샷이 전송되지 않으므로 이 설정으로는 이전에 보고된 연락처가 지워지지 않습니다. 이 설정은 로컬 조직 설정에서 연락처를 제거하지 않습니다.

### 비활성화 방법

배포 구성에 다음 환경 변수를 설정해 사용량 텔레메트리를 비활성화할 수 있습니다.

```yaml
PHONE_HOME_USAGE_REPORTING_ENABLED: false
```

사용량 텔레메트리 보고를 영구적으로 비활성화하려면 Helm 구성의 `commonEnv` 섹션에 이를 추가하세요.

사용량 텔레메트리를 비활성화하면 모든 사용량 스냅샷이 중지되므로, LangChain은 설치가 이미 보고한 보안 연락처를 계속 보관합니다. 해당 연락처도 지우려면 다음과 같이 하세요.

1. [보안 연락처 보고를 비활성화](#disable-security-contact-reporting)합니다.
1. 다음 일일 사용량 스냅샷(기본값 02:00 UTC)이 빈 연락처 목록을 보낼 때까지 기다립니다.
1. `PHONE_HOME_USAGE_REPORTING_ENABLED`를 `false`로 설정합니다.

!!! warning

    사용량 텔레메트리를 비활성화해도 청구 또는 운영 텔레메트리에는 영향이 **없습니다**. 라이선스 확인과 구독/사용량 보고는 계속 정상적으로 동작합니다.

## 모델 가격 동기화

LangSmith v0.18 이상의 셀프 호스팅 인스턴스는 매시 정각에 beacon에서 LangChain의 기본 모델 가격을 가져옵니다. 동기화하지 않으면 신규 및 변경된 모델 가격은 LangSmith 릴리스로만 인스턴스에 반영됩니다. [비용 추적](cost-tracking.md)은 이 가격을 사용해 토큰 수에서 LLM 비용을 계산합니다.

동기화는 온라인 라이선스가 있는 인스턴스에서만 실행됩니다. 오프라인(에어갭) 인스턴스는 릴리스에서 모델 가격을 받습니다.

### 하는 일

인스턴스는 반환된 가격을 모든 워크스페이스에 적용되는 기본값으로 모델 가격 테이블에 씁니다. 이미 있고 변경되지 않은 가격은 건너뜁니다. beacon에 연결할 수 없으면 인스턴스는 현재 가격을 유지하고 다음 정각에 다시 시도합니다.

### 비활성화 방법

`queue.deployment.extraEnv`에서 `ENABLE_MODEL_PRICE_SYNC_CRON`을 `false`로 설정하세요.

```yaml
queue:
  deployment:
    extraEnv:
      - name: ENABLE_MODEL_PRICE_SYNC_CRON
        value: "false"
```

동기화를 비활성화해도 인스턴스는 각 릴리스에서 기본 모델 가격을 계속 받습니다.

### 페이로드 예

**엔드포인트:** `POST beacon.langchain.com/v1/beacon/model-prices`

**요청:**

```json
{
  "license_key": "<YOUR_LICENSE_KEY>",
  "supports_token_thresholds": true
}
```

**응답:**

응답은 가격의 `items` 목록과 항상 `null`인 `next_cursor`가 있는 객체입니다. 가격은 LangChain의 기본값이며 모든 고객에게 동일합니다. 다음 표는 현재 각 가격에 포함된 필드를 나열합니다. 이 엔드포인트는 내부용이므로 LangSmith 버전에 따라 필드가 변경될 수 있습니다.

| 필드 | 설명 |
| --- | --- |
| `name` | 모델 이름. |
| `provider` | 모델 제공자. |
| `match_path`, `match_pattern` | LangSmith가 실행에서 모델 이름을 찾는 위치와 대조하는 패턴. |
| `prompt_cost`, `completion_cost` | 입력 및 출력 토큰당 가격. 십진수 문자열입니다. |
| `prompt_cost_details`, `completion_cost_details` | 캐시된 토큰 등 토큰 유형별 가격 내역. |
| `start_time` | 가격이 적용되는 시작일. |
| `prompt_tokens_above` | 이 값을 넘으면 단계별 가격이 적용되는 입력 토큰 임곗값. |
| `priority_order` | 같은 모델과 일치하는 가격들을 LangSmith가 평가하는 순서. |

## Engine용 GitHub

[GitHub를 Engine에 연결](engine-self-hosted-github.md)하는 경우 LangSmith 서비스와 샌드박스 호스트에서 GitHub 인스턴스로의 아웃바운드 HTTPS를 허용하세요. 병합 후 자동 PR 연결과 이슈 완료를 위해 GitHub도 LangSmith의 웹훅 URL에 연결할 수 있어야 합니다.

이러한 연결은 모델 제공자 접근과 별개입니다. 필요한 호스트, 연결 방향, 사설 네트워크 구성은 [Engine의 GitHub 네트워크 요구 사항](engine-self-hosted-github.md#allow-network-access)을 참고하세요.

## Engine용 LangSmith Intelligence

[Engine](engine-self-hosted.md)은 LangSmith Intelligence(LSI)에 사용량을 보고하며, LSI는 Engine의 모델을 실행할 수도 있습니다. 자체 모델 제공자를 사용하면 LSI는 사용량 메타데이터만 받습니다. [에어갭 설치](engine-self-hosted.md#air-gapped-installations)는 LSI에 연결하지 않습니다.

[모델 제공자 선택](engine-self-hosted.md#choose-how-engine-runs-its-models)에 따라 `engine.intelligenceBaseUrl`에 구성된 엔드포인트로의 아웃바운드 HTTPS를 허용하세요.

- **LangSmith Intelligence:** `beacon.aws.langchain.com`. 이 트래픽을 사설 네트워크에 유지하려면 [AWS PrivateLink로 연결](engine-self-hosted-model-providers.md#connect-with-aws-privatelink)하세요.
- **자체 모델 제공자:** 사용량 보고를 위한 `beacon.langchain.com`. 이 페이지에서 이미 필수로 안내한 것과 같은 호스트입니다. 각 제공자의 API 엔드포인트로의 아웃바운드 HTTPS도 허용하세요.

!!! warning

    일반 아웃바운드 접근을 여는 대신 각 대상을 특정 허용 목록 항목으로 추가하세요. LangSmith Intelligence 요청은 LangSmith 라이선스 확인 중에 얻은 단기 라이선스 JWT로 인증합니다.

### 하는 일

- 조직이 LangSmith Intelligence를 선택하면 **Engine의 모델을 실행합니다**.
- Engine이 모델을 실행하는 방식과 관계없이 청구를 위해 **Engine의 사용량을 기록합니다**.

### 수집하는 정보

Engine이 LangSmith Intelligence에서 실행될 때 각 요청에는 Engine이 작업하는 데 필요한 트레이스 콘텐츠, 소스 코드, 중간 출력이 담길 수 있습니다. LangSmith Intelligence는 프롬프트나 완성 본문을 영속화하지 않습니다. Engine이 자체 모델 제공자에서 실행되면 LangSmith Intelligence는 사용량 메타데이터만 받습니다.

LangSmith Intelligence는 사용량 귀속과 청구를 위해 다음 메타데이터를 보관합니다.

- 사용량을 귀속하는 데 사용되는 계정, 워크스페이스, 프로젝트 식별자.
- 청구에 사용되는 모델과 토큰 사용량 메타데이터.

전체 데이터 흐름과 모델 제공자 약속은 [셀프 호스팅의 Engine](engine-self-hosted.md)을 참고하세요.

!!! info

    오프라인(에어갭) 셀프 호스팅에서는 자체 모델 제공자로 Engine을 실행할 수 있습니다. [에어갭 설치](engine-self-hosted.md#air-gapped-installations)를 참고하세요.

## 우리의 약속

다음 약속은 이 페이지에서 설명한 청구, 운영, 사용량 텔레메트리에 적용됩니다. LangChain은 위에서 설명한 보안 연락처 이메일 주소를 제외하고 해당 텔레메트리에 민감한 정보를 저장하지 않으며, 텔레메트리를 제3자와 공유하지 않습니다. 기본적으로 수집기는 오류를 포함해 경고 수준 이상의 운영 로그를 보관합니다. LangChain은 민감한 애플리케이션 데이터가 포함될 수 있는 로그 메시지를 수집하지 않습니다. Engine의 LangSmith Intelligence 사용은 [셀프 호스팅의 Engine](engine-self-hosted.md)에서 설명하는 별도의 데이터 흐름입니다. 전송되는 데이터에 대해 우려가 있다면 선택적 텔레메트리를 비활성화하거나 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.
