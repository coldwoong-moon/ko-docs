<!-- 원문: https://docs.langchain.com/langsmith/data-export | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 데이터 대량 내보내기

LangSmith 트레이스 데이터를 Parquet 형식으로 S3 호환 버킷에 내보냅니다.

!!! info

    **플랜 제한 적용**

    2026년 8월 3일 이후에 가입한 고객은 [LangSmith Enterprise 플랜](https://www.langchain.com/pricing)에서만 대량 내보내기를 사용할 수 있습니다. 2026년 8월 3일 이전(당일 포함)에 가입한 고객은 2027년 2월 1일까지 Plus 또는 Enterprise 플랜에서 대량 내보내기를 사용할 수 있습니다.

LangSmith의 대량 데이터 내보내기를 사용하면 특정 에이전트 환경과 날짜 범위의 트레이스 데이터를 [Parquet](https://parquet.apache.org/docs/overview/) 형식으로 S3 호환 버킷에 내보낼 수 있습니다. 필드는 [실행 데이터 형식](run-data-format.md)과 일치합니다. BigQuery, Snowflake, Redshift, Jupyter 노트북 같은 도구에서 오프라인으로 분석할 때 유용합니다.

이 페이지에서는 다음 방법을 다룹니다.

- 내보내기 대상 만들기.
- 예약 내보내기와 필드 필터링을 포함해 내보내기 작업을 만들고 설정하기.
- 내보내기 진행 상황 모니터링하기.

## 시작하기 전에

내보내기는 데이터 양에 따라 시간이 걸릴 수 있으며, LangSmith는 동시에 실행할 수 있는 내보내기 수를 제한합니다. 대량 내보내기의 실행 타임아웃은 72시간입니다. 자세한 내용은 [자동 재시도 동작](data-export-monitor.md#automatic-retry-behavior)을 참고하세요. 시작하고 나면 LangSmith가 오케스트레이션과 [내보내기 과정의 복원력](data-export-monitor.md#failure-modes-and-retry-policy)을 자동으로 처리합니다.

## 1. 대상 만들기

대상은 LangSmith가 내보낸 데이터를 어디에 쓸지 알려 줍니다. 이 요청을 하기 전에 다음이 필요합니다.

- [LangSmith API 키](create-account-api-key.md)와 [워크스페이스 ID](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-a-workspace).
- LangSmith에 **쓰기 권한**이 부여된 S3 또는 S3 호환 버킷([필요한 권한](data-export-destinations.md#permissions-required) 참고).
- 버킷 이름, 접두사, 그리고 AWS 리전(AWS S3의 경우) 또는 엔드포인트 URL(GCS, MinIO 또는 기타 S3 호환 제공자의 경우).
- 버킷의 액세스 키와 비밀 키.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My S3 Destination",
    "config": {
      "bucket_name": "your-s3-bucket-name",
      "prefix": "root_folder_prefix",
      "region": "your aws s3 region",
      "endpoint_url": "your endpoint url for s3 compatible buckets"
    },
    "credentials": {
      "access_key_id": "YOUR_S3_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_S3_SECRET_ACCESS_KEY"
    }
  }'
```

자격 증명은 암호화된 형태로 안전하게 저장됩니다. API는 저장하기 전에 대상과 자격 증명이 유효한지 검증합니다. 요청이 실패하면 [대상 오류 디버깅하기](data-export-destinations.md#debug-destination-errors)를 참고하세요.

응답의 `id`를 저장하세요. 내보내기 작업을 만들 때 필요합니다.

권한 설정, 제공자별 설정(AWS S3, GCS, MinIO), 자격 증명 옵션은 [대량 내보내기 대상 관리하기](data-export-destinations.md)를 참고하세요.

## 2. 내보내기 작업 만들기

내보내기 작업은 에이전트 환경(또는 워크스페이스의 모든 실험)과 날짜 범위를 대상으로 합니다. 다음이 필요합니다.

- [이전 단계](#1-create-a-destination)에서 얻은 대상 `id`.
- `session_id`로 전달하는 에이전트 환경의 `tracer_session_id` 또는 `"all_experiments": true`. ID를 복사하려면 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 환경 이름 옆의 **ID** 배지를 클릭하고 **Tracing Project ID**를 복사하세요.
- UTC ISO 8601 형식의 `start_time`과 `end_time`.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "your_destination_id",
    "session_id": "project_uuid",
    "start_time": "2024-01-01T00:00:00Z",
    "end_time": "2024-01-03T00:00:00Z",
    "format_version": "v2_beta"
  }'
```

`start_time`은 포함되고 `end_time`은 제외됩니다. 내보내기에는 `run.start_time >= start_time`이고 `run.start_time < end_time`인 모든 실행이 포함됩니다.

내보내기 진행 상황을 모니터링하려면 응답의 `id`를 저장하세요.

`filter`에 [v2 쿼리 구문](filter-traces.md#query-syntax)을 사용해 내보낼 실행을 선택합니다. 예를 들어 `run_type:llm AND status:error`는 오류가 있는 LLM 실행과 일치합니다. 시간 범위의 모든 실행을 내보내려면 `filter`를 생략하세요.

LangSmith는 내보내기를 만들 때 필터를 확인하고 유효하지 않으면 `400` 오류로 거부합니다. 필터는 최대 5,000자입니다.

!!! note

    **셀프 호스팅 LangSmith.** V2 필터에는 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb-features)와 Helm 버전 `0.18.0-rc.50` 이상(애플리케이션 버전 `0.18.19rc1` 이상)이 필요합니다. ClickHouse나 이전 설치에서는 `and(eq(run_type, "llm"), eq(status, "error"))` 같은 [레거시 함수 스타일 구문](trace-query-syntax.md#filter-query-language)을 사용하세요.

!!! note

    **LangSmith Cloud 한도: 워크스페이스당 시간당 대량 내보내기 생성 250회**

    [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서 각 워크스페이스는 시간당 최대 250개의 대량 내보내기를 만들 수 있습니다. 이 한도에는 일회성 내보내기와 [예약된 대량 내보내기](#schedule-recurring-exports)가 생성한 내보내기가 모두 포함되므로, 활성 일정이 많은 워크스페이스는 시간당 한도의 일부를 자동으로 사용합니다.

    워크스페이스가 한도에 도달하면 이전 생성 요청이 60분 이동 구간을 벗어날 때까지 새 생성 요청은 429로 거부됩니다. 한도를 높이려면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

    [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)는 기본적으로 이 한도를 적용하지 않습니다.

### 모든 실험 내보내기

`session_id`로 단일 에이전트 환경을 대상으로 하는 대신 워크스페이스의 모든 실험을 내보내려면 `all_experiments: true`를 설정합니다. LangSmith는 데이터셋에 대해 평가를 실행할 때마다 실험을 만듭니다.

`all_experiments`와 `session_id`는 함께 사용할 수 없습니다. 정확히 하나만 설정하세요.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "your_destination_id",
    "all_experiments": true,
    "start_time": "2024-01-01T00:00:00Z",
    "end_time": "2024-02-01T00:00:00Z",
    "format_version": "v2_beta"
  }'
```

LangSmith는 실행 시점에 실험 세션 집합을 확인하므로, 작업을 제출한 뒤 오케스트레이터가 처리를 시작하기 전에 만든 실험도 내보내기에 포함됩니다.

같은 `all_experiments` 플래그를 [예약 내보내기](#schedule-recurring-exports)에서도 사용할 수 있습니다. `end_time`을 제공하는 대신 `interval_hours`를 포함하고 `end_time`을 생략하세요.

!!! note

    **Cloud 한도: 내보내기당 실험 250개**

    [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서 각 `all_experiments` 내보내기에는 최대 250개의 실험이 포함됩니다. 더 내보내려면 다음과 같이 하세요.

    - 완료된 `all_experiments` 내보내기를 쿼리해 어떤 실험이 포함되었는지 확인한 다음, 나머지 실험은 `session_id`를 사용해 표준 대량 내보내기를 만듭니다.
    - 또는 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의해 워크스페이스의 한도 상향을 요청합니다.

    [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)에는 내보내기당 한도가 없습니다.

### 반복 내보내기 예약하기

!!! note

    LangSmith Helm 버전 `0.10.42` 이상(애플리케이션 버전 `0.10.109` 이상)이 필요합니다

예약 내보내기는 주기적으로 실행을 수집해 설정된 대상으로 내보냅니다. 예약 내보내기를 만들려면 `interval_hours`를 포함하고 `end_time`을 생략합니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "your_destination_id",
    "session_id": "project_uuid",
    "start_time": "2024-01-01T00:00:00Z",
    "interval_hours": 1,
    "format_version": "v2_beta"
  }'
```

- `interval_hours`는 1 이상 168(1주) 이하여야 합니다.
- 예약 내보내기에서는 `end_time`을 생략해야 합니다. 일회성 내보내기에는 여전히 필요합니다.
- 생성된 각 내보내기는 `start_time`부터 `start_time + interval_hours`까지를 포괄하며, 이후 실행마다 `interval_hours`만큼 앞으로 이동합니다. `end_time`은 제외되므로 연속된 내보내기는 겹치지 않습니다.
- 생성된 내보내기는 `end_time`이 최근인 상태로 제출된 실행을 고려해 `end_time + 10 minutes`에 실행됩니다.
- 생성된 내보내기에는 `source_bulk_export_id` 어트리뷰트가 채워져 있습니다. 취소하려면 개별적으로 취소해야 합니다. 원본 내보내기를 취소해도 이미 생성된 내보내기는 취소되지 **않습니다**.
- 예약 내보내기를 중지하려면 [취소](data-export-monitor.md#stop-an-export)하세요.

!!! note

    **LangSmith Cloud 한도: 워크스페이스당 예약 대량 내보내기 200개**

    [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서 각 워크스페이스는 활성 **예약**(반복) 대량 내보내기를 동시에 최대 200개까지 가질 수 있습니다. 즉, `interval_hours` 값으로 설정된 내보내기를 말합니다. 이 한도는 실행 횟수가 아니라 **일정**의 수를 제한합니다. 지금까지 수천 번의 내보내기 실행을 만든 일정도 하나로 계산됩니다.

    일회성(반복되지 않는) 대량 내보내기에는 이 한도가 적용되지 않습니다.

    워크스페이스가 한도에 도달하면 기존 일정을 [취소](data-export-monitor.md#stop-an-export)할 때까지 새 예약 내보내기 요청이 `429`로 거부됩니다. 한도를 높이려면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

    [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)는 기본적으로 이 한도를 적용하지 않습니다.

**예제**

`start_time=2025-07-16T00:00:00Z`, `interval_hours=6`으로 예약 대량 내보내기를 만들면 다음과 같습니다.

| 내보내기 | 시작 시각 | 종료 시각 | 실행 시각 |
| ------ | -------------------- | -------------------- | -------------------- |
| 1      | 2025-07-16T00:00:00Z | 2025-07-16T06:00:00Z | 2025-07-16T06:10:00Z |
| 2      | 2025-07-16T06:00:00Z | 2025-07-16T12:00:00Z | 2025-07-16T12:10:00Z |
| 3      | 2025-07-16T12:00:00Z | 2025-07-16T18:00:00Z | 2025-07-16T18:10:00Z |

### 내보낼 필드 제한하기

!!! note

    LangSmith Helm 버전 `0.12.11` 이상(애플리케이션 버전 `0.12.42` 이상)이 필요합니다. 일회성 내보내기와 예약 내보내기에서 모두 지원됩니다.

`export_fields` 매개변수로 포함할 필드를 제한하면 내보내기 속도를 높이고 파일 크기를 줄일 수 있습니다. `export_fields`를 생략하면 `feedbacks`를 제외한 모든 필드가 포함됩니다.

피드백 코멘트는 명시적으로 선택해야 합니다. 포함하려면 다른 관련 필드와 함께 `export_fields`에 `feedbacks`를 추가하세요.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "your_destination_id",
    "session_id": "project_uuid",
    "start_time": "2024-01-01T00:00:00Z",
    "end_time": "2024-01-03T00:00:00Z",
    "export_fields": ["id", "name", "run_type", "start_time", "end_time", "status", "total_tokens", "total_cost"],
    "is_rollup_disabled": true,
    "format_version": "v2_beta"
  }'
```

!!! tip

    `inputs`와 `outputs`를 제외하면 특히 큰 실행에서 내보내기 성능이 크게 향상되고 파일 크기가 줄어듭니다. 분석에 필요한 경우에만 이 필드를 포함하세요.

    내보내기에 토큰이나 비용 필드가 포함되면(기본적으로 포함됨) `is_rollup_disabled`를 `true`로 설정해 속도를 높일 수도 있습니다. LangSmith가 트레이스 수준 집계 계산을 건너뛰기 때문입니다. 그러면 루트 실행은 전체 트레이스의 합계 대신 자체 토큰 및 비용 값을 담습니다. `is_rollup_disabled`의 기본값은 `false`이며 SmithDB에서 읽는 내보내기에만 적용됩니다.

### 압축

`compression` 필드를 설정해 내보낸 Parquet 파일의 압축 방식을 제어합니다. 생략하면 LangSmith는 `zstandard`를 사용합니다.

허용되는 값: `zstandard`, `gzip`, `snappy`, `none`. BigQuery에 불러올 때는 `snappy`를 사용하세요. [트레이스 데이터를 BigQuery로 내보내기](big-query-bulk-export.md)를 참고하세요.

!!! note

    Helm 차트 0.17.0부터 [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)도 `compression`을 생략하면 `zstandard`를 기본으로 사용합니다. 차트 0.16 이하에서 셀프 호스팅의 기본값은 `gzip`입니다. 기본값을 재정의하려면 `FF_BULK_EXPORT_DEFAULT_COMPRESSION` 환경 변수를 설정하세요.

### 내보낼 수 있는 필드

기본적으로 대량 내보내기에는 각 실행의 다음 필드가 포함됩니다.

**식별자와 계층:**

| 필드 | 설명 |
|-------|-------------|
| `id` | 실행 ID |
| `tenant_id` | 워크스페이스/테넌트 ID |
| `session_id` | 에이전트 환경의 `tracer_session_id` 또는 실험 ID |
| `trace_id` | 트레이스 ID |
| `parent_run_id` | 부모 실행 ID |
| `parent_run_ids` | 모든 부모 실행 ID의 리스트 |
| `reference_example_id` | 데이터셋의 일부인 경우 예제에 대한 참조 |

**기본 메타데이터:**

| 필드 | 설명 |
|-------|-------------|
| `name` | 실행 이름 |
| `run_type` | 실행 유형(예: "chain", "llm", "tool") |
| `start_time` | 시작 타임스탬프(UTC) |
| `end_time` | 종료 타임스탬프(UTC) |
| `status` | 실행 상태(예: "success", "error", "cancelled", "interrupted") |
| `is_root` | 루트 수준 실행인지 여부 |
| `dotted_order` | 계층적 정렬 문자열 |
| `trace_tier` | 트레이스 등급/보존 수준 |

**실행 데이터:**

| 필드 | 설명 |
|-------|-------------|
| `inputs` | 실행 입력(JSON) |
| `outputs` | 실행 출력(JSON) |
| `error` | 실패한 경우 오류 메시지 |
| `extra` | 추가 메타데이터(JSON) |
| `events` | 실행 이벤트(JSON) |

**태그와 피드백:**

| 필드 | 설명 |
|-------|-------------|
| `tags` | 태그 리스트 |
| `feedback_stats` | 피드백 통계(JSON). 집계 제한은 다음 참고 사항을 확인하세요. |
| `feedbacks` | 피드백 코멘트와 키(JSON) |

!!! note

    **`feedback_stats` 집계 제한**

    `feedback_stats` 필드에는 문자열 타입 피드백의 값별 분포만 포함됩니다. 문자열이 아닌 값(숫자, 불리언, 복합 타입)의 피드백은 이 분포에서 제외됩니다. 문자열이 아닌 피드백 값을 분석하려면 원시 피드백 데이터를 별도로 내보내세요.

**토큰 사용량과 비용:**

| 필드 | 설명 |
|-------|-------------|
| `total_tokens` | 총 토큰 수 |
| `prompt_tokens` | 프롬프트 토큰 수 |
| `completion_tokens` | 완성 토큰 수 |
| `total_cost` | 총비용 |
| `prompt_cost` | 프롬프트 비용 |
| `completion_cost` | 완성 비용 |
| `first_token_time` | 첫 토큰까지의 시간 |

### 파티션 구조

데이터는 다음과 같은 Hive 파티션 구조로 버킷에 내보내집니다.

```
<bucket>/<prefix>/export_id=<export_id>/tenant_id=<tenant_id>/session_id=<session_id>/runs/year=<year>/month=<month>/day=<day>
```

## 3. 내보내기 모니터링하기

[이전 단계](#2-create-an-export-job)에서 얻은 `id`를 사용해 내보내기 상태를 폴링합니다.

```bash
curl --request GET \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/{export_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID'
```

응답의 `status` 필드는 `CREATED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`, `TIMEDOUT` 중 하나입니다. 내보내기는 데이터 양에 따라 시간이 걸릴 수 있습니다. 상태가 `COMPLETED`이면 버킷에서 Parquet 파일을 사용할 수 있습니다.

실행을 나열하고, 내보내기를 중지하고, 실패를 진단하는 방법은 [대량 내보내기 모니터링과 문제 해결](data-export-monitor.md)을 참고하세요.
