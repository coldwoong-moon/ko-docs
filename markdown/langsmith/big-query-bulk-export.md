<!-- 원문: https://docs.langchain.com/langsmith/big-query-bulk-export | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 데이터를 BigQuery로 내보내기

GCS로의 대량 내보내기를 사용해 LangSmith 트레이스 데이터를 BigQuery에 불러옵니다.

!!! info

    **플랜 제한 적용**

    2026년 8월 3일 이후에 가입한 고객은 [LangSmith Enterprise 플랜](https://www.langchain.com/pricing)에서만 대량 내보내기를 사용할 수 있습니다. 2026년 8월 3일 이전(당일 포함)에 가입한 고객은 2027년 2월 1일까지 Plus 또는 Enterprise 플랜에서 대량 내보내기를 사용할 수 있습니다.

LangSmith는 트레이스 데이터를 Parquet 형식으로 Google Cloud Storage(GCS) 버킷에 내보낼 수 있습니다. 거기에서 외부 테이블(GCS에서 바로 쿼리)이나 네이티브 테이블(BigQuery 저장소로 복사)로 BigQuery에 불러올 수 있습니다.

이 안내에서는 다음을 다룹니다.

- LangSmith용 GCS 버킷과 HMAC 자격 증명 설정하기.
- 대량 내보내기 대상과 내보내기 작업 만들기.
- 내보낸 데이터를 BigQuery에 불러오기.

대량 내보내기 설정 옵션에 대한 전체 내용은 [트레이스 데이터 대량 내보내기](data-export.md)와 [대량 내보내기 대상 관리하기](data-export-destinations.md)를 참고하세요.

## 사전 준비

- LangSmith [에이전트 환경](agent-environments.md)의 트레이스.
- [`gcloud` CLI 설치](https://docs.cloud.google.com/sdk/docs/install-sdk). (설정에 Google Cloud 콘솔을 사용할 수도 있습니다.)

## 1. GCS 버킷 만들기

LangSmith 내보내기 전용 GCS 버킷을 만듭니다. 전용 버킷을 사용하면 다른 데이터에 영향을 주지 않고 범위가 한정된 권한을 부여하기 쉽습니다.

```bash
gcloud storage buckets create gs://YOUR_BUCKET_NAME \
  --location=US \
  --uniform-bucket-level-access
```

지연 시간을 최소화하고 리전 간 송신 요금을 피하려면 BigQuery 데이터셋과 가까운 리전을 선택하세요.

## 2. 서비스 계정을 만들고 접근 권한 부여하기

LangSmith가 GCS에 데이터를 쓰는 데 사용할 GCP 서비스 계정을 만듭니다.

```bash
gcloud iam service-accounts create langsmith-bulk-export \
  --display-name="LangSmith Bulk Export"
```

서비스 계정에 버킷 쓰기 권한을 부여합니다. 최소 필수 권한은 `storage.objects.create`입니다. `storage.objects.delete` 부여는 선택 사항이지만 권장합니다. LangSmith는 대상 검증 중에 만든 임시 테스트 파일을 정리하는 데 이 권한을 사용합니다. 이 권한이 없으면 버킷에 `tmp/` 폴더가 남을 수 있습니다.

사전 정의된 역할 "Storage Object Admin"은 필수 권한과 권장 권한을 모두 포함합니다.

```bash
gcloud storage buckets add-iam-policy-binding gs://YOUR_BUCKET_NAME \
  --member="serviceAccount:langsmith-bulk-export@YOUR_PROJECT.iam.gserviceaccount.com" \
  --role="roles/storage.objectAdmin"
```

대신 최소한의 사용자 지정 역할을 사용하려면 다음만 부여하세요.

- `storage.objects.create`(필수)
- `storage.objects.delete`(선택 사항, 테스트 파일 정리용)
- `storage.objects.get`(선택 사항이지만 권장, 파일 크기 확인용)
- `storage.multipartUploads.create`(선택 사항이지만 권장, 큰 파일 업로드용)

## 3. HMAC 키 생성하기

LangSmith는 S3 호환 XML API로 GCS에 연결하며, 여기에는 서비스 계정 JSON 키가 아니라 HMAC 키가 필요합니다.

서비스 계정의 HMAC 키를 생성합니다.

```bash
gcloud storage hmac create \
  langsmith-bulk-export@YOUR_PROJECT.iam.gserviceaccount.com
```

출력의 `accessId`와 `secret`을 저장하세요. GCP Console의 **Cloud Storage > Settings > Interoperability > Create a key for a service account**에서도 HMAC 키를 생성할 수 있습니다.

## 4. 대량 내보내기 대상 만들기

LangSmith에서 GCS 버킷을 가리키는 대상을 만듭니다. GCS S3 호환 API를 사용하려면 `endpoint_url`을 `https://storage.googleapis.com`으로 설정하세요.

[LangSmith API 키](create-account-api-key.md)와 [워크스페이스 ID](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-a-workspace)가 필요합니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "GCS for BigQuery",
    "config": {
      "bucket_name": "YOUR_BUCKET_NAME",
      "prefix": "YOUR_PREFIX",
      "endpoint_url": "https://storage.googleapis.com"
    },
    "credentials": {
      "access_key_id": "YOUR_HMAC_ACCESS_ID",
      "secret_access_key": "YOUR_HMAC_SECRET"
    }
  }'
```

`prefix`는 버킷 안에서 LangSmith가 내보낸 파일을 쓸 경로입니다. 예: `langsmith-exports`나 `data/traces`. 버킷 구성에 맞는 값을 선택하세요.

LangSmith는 대상을 저장하기 전에 테스트 쓰기로 자격 증명을 검증합니다. 요청이 `400` 오류를 반환하면 [대상 오류 디버깅하기](data-export-destinations.md#debug-destination-errors)를 참고하세요.

응답의 `id`를 저장하세요. 다음 단계에서 필요합니다.

### 임시 검증 파일

대상을 만들 때(그리고 [자격 증명을 교체할 때](#credential-rotation)) LangSmith는 쓰기 권한을 확인하기 위해 `YOUR_PREFIX/tmp/`에 임시 `.txt` 파일을 쓴 다음 삭제를 시도합니다. 삭제는 최선 노력 방식입니다. 서비스 계정에 `storage.objects.delete`가 없으면 파일이 삭제되지 않고 `tmp/` 폴더가 버킷에 남습니다.

`tmp/` 폴더는 내보내기에 영향을 주지 않지만 범위가 넓은 GCS URI 글롭(예: `gs://YOUR_BUCKET_NAME/YOUR_PREFIX/*`)에는 포함됩니다.

## 5. 대량 내보내기 작업 만들기

특정 에이전트 환경을 대상으로 하는 내보내기를 만듭니다. BigQuery와 호환되도록 `format_version: v2_beta`를 사용하세요. BigQuery가 올바르게 처리하는 UTC 시간대 인식 타임스탬프를 만듭니다.

`session_id`로 전달할 환경의 `tracer_session_id`가 필요합니다. 이를 얻으려면 [에이전트 환경을 확인](resolve-an-agent.md#resolve-an-agent-and-query-its-runs)하고 반환된 `session_id`를 사용하세요. UI에서는 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 환경 이름 옆의 **ID** 배지를 클릭하고 **Tracing Project ID**를 복사하세요.

**일회성 내보내기:**

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "YOUR_DESTINATION_ID",
    "session_id": "YOUR_SESSION_ID",
    "start_time": "2024-01-01T00:00:00Z",
    "end_time": "2024-02-01T00:00:00Z",
    "format_version": "v2_beta",
    "compression": "snappy"
  }'
```

**예약(반복) 내보내기:**

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "bulk_export_destination_id": "YOUR_DESTINATION_ID",
    "session_id": "YOUR_SESSION_ID",
    "start_time": "2024-01-01T00:00:00Z",
    "interval_hours": 24,
    "format_version": "v2_beta",
    "compression": "snappy"
  }'
```

대량 내보내기의 기본 압축은 `zstandard`입니다. Snappy는 빠르고 BigQuery에서 널리 지원되므로 이 예제에서는 `snappy`를 설정합니다. 필드 필터링과 필터 표현식을 포함한 모든 옵션은 [트레이스 데이터 대량 내보내기](data-export.md#2-create-an-export-job)를 참고하세요.

!!! note

    [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)에서 기본값은 `gzip`입니다. 기본값을 바꾸려면 `FF_BULK_EXPORT_DEFAULT_COMPRESSION` 환경 변수를 설정하세요.

### 출력 파일 구조

내보낸 파일은 Hive 파티션 경로 구조로 GCS에 저장됩니다.

```
gs://YOUR_BUCKET_NAME/YOUR_PREFIX/export_id=<uuid>/tenant_id=<uuid>/session_id=<uuid>/resource=runs/year=<year>/month=<month>/day=<day>/<filename>.parquet
```

Hive 파티션 감지를 활성화하면 경로의 파티션 열(`export_id`, `tenant_id`, `session_id`, `resource`, `year`, `month`, `day`)을 BigQuery에서 쿼리할 수 있는 열로 사용할 수 있습니다.

## 6. BigQuery에 데이터 불러오기

BigQuery는 내보낸 데이터에 접근하는 두 가지 방법을 제공합니다. 둘 다 먼저 BigQuery 서비스 계정에 GCS 버킷 읽기 권한을 부여해야 합니다. 필요에 따라 선택하세요.

- **외부 테이블:** 데이터가 GCS에 그대로 있고 BigQuery가 그 자리에서 쿼리합니다. BigQuery 저장 비용은 없지만 쿼리 성능은 네이티브 저장소보다 느립니다. [필요한 역할](https://docs.cloud.google.com/bigquery/docs/query-cloud-storage-data#required-roles)을 참고하세요.
- **네이티브 테이블:** 데이터가 BigQuery 저장소로 복사됩니다. 쿼리가 더 빠르고 BigQuery 기능을 완전히 지원하지만 BigQuery 저장 비용이 발생합니다. [필요한 권한](https://docs.cloud.google.com/bigquery/docs/cloud-storage-transfer#required_permissions)을 참고하세요.

### 테이블 만들기

=== "External table"

    외부 테이블은 데이터를 BigQuery로 복사하지 않고 GCS에서 직접 쿼리합니다.

    1. BigQuery 콘솔의 **Explorer** 창에서 프로젝트와 데이터셋을 펼칩니다.
    1. 데이터셋의 **Actions** 메뉴(점 세 개)를 클릭하고 **Create table**을 선택합니다.
    1. **Source**에서:

        - **Create table from**을 **Google Cloud Storage**로 설정합니다.
        - 파일 경로를 `gs://YOUR_BUCKET_NAME/YOUR_PREFIX/export_id=*`로 설정합니다. `export_id=*`를 사용하면 BigQuery의 범위가 Hive 파티션 내보내기 디렉터리로 한정되고, 대상 검증 중 LangSmith가 쓰는 `tmp/` 폴더가 제외됩니다([임시 검증 파일](#temporary-validation-file) 참고).
        - **File format**을 **Parquet**으로 설정합니다.

    1. **Source data partitioning**을 선택한 다음:

        - **Source URI prefix**를 `gs://YOUR_BUCKET_NAME/YOUR_PREFIX`로 설정합니다.
        - **Partition inference mode**를 **Automatically infer types**로 설정합니다.

    1. **Destination**에서:

        - 프로젝트와 데이터셋을 선택합니다.
        - 테이블 이름을 입력합니다. 예: `langsmith_runs`.
        - **Table type**을 **External table**로 설정합니다.

    1. **Schema**에서 **Auto-detect**를 활성화합니다.
    1. **Create table**을 클릭합니다.

    파티션 경로 열(`export_id`, `tenant_id`, `session_id`, `resource`, `year`, `month`, `day`)은 쿼리할 수 있는 열로 사용할 수 있습니다. 파티션 프루닝을 활성화하려면 쿼리에서 `year`, `month`, `day`로 필터링하세요.

=== "Native table"

    네이티브 테이블은 최대 쿼리 성능을 위해 Parquet 데이터를 BigQuery 저장소로 전송합니다.

    1. Google Cloud 콘솔의 [데이터 전송 페이지](https://console.cloud.google.com/bigquery/transfers)로 이동해 **+ Create transfer**를 선택합니다.
    1. **Source type**에서 **Google Cloud Storage**를 선택합니다.
    1. **Transfer name**을 입력합니다. 필요하면 나중에 전송을 편집할 수 있습니다.
    1. **Schedule option**을 선택합니다. 내보내기를 반복하지 않으려면 **On demand**를 선택하고 내보내기를 직접 시작할 수 있습니다.

    1. BigQuery 콘솔의 **Explorer** 창에서 프로젝트와 데이터셋을 펼칩니다.
    1. 데이터셋의 **Actions** 메뉴(점 세 개)를 클릭하고 **Create table**을 선택합니다.
    1. **Source**에서:

        - **Create table from**을 **Google Cloud Storage**로 설정합니다.
        - 파일 경로를 `gs://YOUR_BUCKET_NAME/YOUR_PREFIX/export_id=*`로 설정합니다. `export_id=*`를 사용하면 대상 검증 중 LangSmith가 쓰는 `tmp/` 폴더가 제외됩니다([임시 검증 파일](#temporary-validation-file) 참고).
        - **File format**을 **Parquet**으로 설정합니다.

    1. **Source data partitioning**을 선택한 다음:

        - **Source URI prefix**를 `gs://YOUR_BUCKET_NAME/YOUR_PREFIX`로 설정합니다.
        - **Partition inference mode**를 **Automatically infer types**로 설정합니다.

    1. **Destination**에서:

        - 프로젝트와 데이터셋을 선택합니다.
        - 테이블 이름을 입력합니다. 예: `langsmith_runs`.
        - **Table type**을 **Native table**로 설정합니다.

    1. **Advanced options**에서 새 테이블이면 **Write preference**를 **Write if empty**로 설정합니다.
    1. **Create table**을 클릭합니다.

    BigQuery가 불러오기 작업을 실행해 데이터를 복사합니다. Hive 파티션 열은 테이블에 일반 열로 나타납니다. 사용할 수 있는 데이터 열의 전체 목록은 [내보낼 수 있는 필드](data-export.md#exportable-fields)를 참고하세요.

## 자격 증명 교체

활성 내보내기를 중단하지 않고 HMAC 키를 교체하려면 다음과 같이 합니다.

1. GCP에서 같은 서비스 계정의 **새 HMAC 키를 생성**합니다.
2. 새 자격 증명으로 **PATCH 엔드포인트를 호출**합니다.

    ```bash
    curl --request PATCH \
      --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/YOUR_DESTINATION_ID' \
      --header 'Content-Type: application/json' \
      --header 'X-API-Key: YOUR_API_KEY' \
      --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
      --data '{
        "credentials": {
          "access_key_id": "NEW_HMAC_ACCESS_ID",
          "secret_access_key": "NEW_HMAC_SECRET"
        }
      }'
    ```

    LangSmith는 저장하기 전에 테스트 쓰기로 새 자격 증명을 검증합니다. 검증하는 동안 버킷에 새 `tmp/` 파일이 나타날 수 있습니다([임시 검증 파일](#temporary-validation-file) 참고).

3. 진행 중인 모든 내보내기 실행이 완료될 때까지 **이전 HMAC 키를 활성 상태로 유지**합니다. 전환 기간에는 두 자격 증명 세트가 동시에 유효합니다.
4. 이전 HMAC 키를 사용하는 진행 중인 실행이 없음을 확인한 뒤 GCP에서 **이전 HMAC 키를 삭제**합니다.

전체 내용은 [대상 자격 증명 교체하기](data-export-destinations.md#rotate-destination-credentials)를 참고하세요.

## 문제 해결

| 증상 | 유력한 원인 | 해결 방법 |
|---------|--------------|-----|
| 대상 생성 시 `400 Access denied` | HMAC 자격 증명에 쓰기 권한이 없음 | 서비스 계정에 버킷에 대한 `storage.objects.create`가 있는지 확인 |
| `400 Key ID you provided does not exist` | HMAC 액세스 ID가 유효하지 않음 | GCP에서 HMAC 키를 다시 생성 |
| `400 Invalid endpoint` | 엔드포인트 URL의 형식이 잘못됨 | 정확히 `https://storage.googleapis.com`을 사용 |
| BigQuery 테이블에 행이 없음 | 내보내기가 아직 완료되지 않음 | `GET /api/v1/bulk-exports/{export_id}`로 내보내기 상태 확인 |
| BigQuery 파티션 프루닝이 동작하지 않음 | 소스 URI 접두사가 올바르지 않음 | 소스 URI 접두사가 첫 파티션 키 앞에서 끝나는지 확인. 예: `gs://BUCKET/PREFIX` |
| BigQuery가 `tmp/` 파일을 가져옴 | 파일 경로 글롭의 범위가 넓음 | 파일 경로에 `*` 대신 `export_id=*` 사용 |

추가 오류 코드와 내보내기 상태에 대한 자세한 내용은 [대량 내보내기 모니터링과 문제 해결](data-export-monitor.md)을 참고하세요.
