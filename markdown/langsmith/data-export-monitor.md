<!-- 원문: https://docs.langchain.com/langsmith/data-export-monitor | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 대량 내보내기 모니터링과 문제 해결

대량 내보내기 상태를 모니터링하고, 실행 중인 내보내기를 관리하고, 실패 문제를 해결합니다.

[내보내기 작업을 만든](data-export.md#2-create-an-export-job) 뒤에는 이 페이지의 API를 사용해 진행 상황을 추적하고, 개별 실행을 살펴보고, 필요하면 중지할 수 있습니다. 이 페이지에서는 LangSmith가 실패를 자동으로 처리하는 방법과, 재시도를 모두 소진한 뒤 내보내기가 실패했을 때 해야 할 일도 다룹니다.

이 페이지에서는 다음 내용을 설명합니다.

- 특정 내보내기의 [상태 모니터링](#monitor-export-status)과 [실행 나열](#list-runs-for-an-export).
- 워크스페이스의 [모든 내보내기 나열](#list-all-exports).
- [내보내기 중지](#stop-an-export).
- 자동 재시도 동작, 실패 시나리오, 상태 수명 주기, 동시성 한도, 진행 상황 추적을 포함한 [실패 모드와 재시도 정책](#failure-modes-and-retry-policy).
- [실패한 내보내기 문제 해결](#troubleshooting-failed-exports).

!!! note

    **셀프 호스팅, GCP EU, GCP APAC, AWS US SaaS의 경우**

    셀프 호스팅 설치, GCP EU(`eu.api.smith.langchain.com`), GCP APAC(`apac.api.smith.langchain.com`), AWS US(`aws.api.smith.langchain.com`)에서는 아래 요청의 LangSmith URL을 알맞게 바꾸세요.

## 내보내기 상태 모니터링하기

내보내기 작업의 상태를 모니터링하려면 다음 cURL 명령을 사용합니다.

```bash
curl --request GET \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/{export_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID'
```

`{export_id}`를 모니터링하려는 내보내기의 ID로 바꾸세요. 이 명령은 지정한 내보내기 작업의 현재 상태를 가져옵니다.

## 내보내기의 실행 나열하기

내보내기는 일반적으로 내보낼 특정 날짜 파티션에 해당하는 여러 실행으로 나뉩니다.
특정 내보내기와 연결된 모든 실행을 나열하려면 다음 cURL 명령을 사용합니다.

```bash
curl --request GET \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/{export_id}/runs' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID'
```

이 명령은 지정한 내보내기와 관련된 모든 실행을 가져오며 실행 ID, 상태, 생성 시각, 내보낸 행 수 등의 세부 정보를 제공합니다.

## 모든 내보내기 나열하기

모든 내보내기 작업 목록을 가져오려면 다음 cURL 명령을 사용합니다.

```bash
curl --request GET \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID'
```

이 명령은 모든 내보내기 작업의 목록을 현재 상태 및 생성 타임스탬프와 함께 반환합니다.

## 내보내기 중지하기

기존 내보내기를 중지하려면 다음 cURL 명령을 사용합니다.

```bash
curl --request PATCH \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/{export_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "status": "Cancelled"
}'
```

`{export_id}`를 취소하려는 내보내기의 ID로 바꾸세요. 취소한 작업은 다시 시작할 수 없으므로
대신 새 내보내기 작업을 만들어야 합니다.

## 실패 모드와 재시도 정책

LangSmith 대량 내보내기는 복원력을 보장하기 위해 일시적인 실패와 인프라 문제를 자동으로 처리합니다.

각 대량 내보내기는 여러 *실행*으로 나뉘며, 각 실행은 [특정 날짜 파티션](data-export.md#partitioning-scheme)(보통 일 단위)의 데이터를 처리합니다. 실행은 독립적으로 처리되므로 다음이 가능합니다.

- 서로 다른 기간의 병렬 처리.
- 실행별 독립적인 재시도 로직.
- 중단된 경우 특정 체크포인트에서 재개.

내보내기의 각 실행(날짜 범위)에는 자체 [실패 처리](#failure-scenarios)와 [재시도 예산](#automatic-retry-behavior)이 있습니다. 재시도를 모두 소진한 뒤 실행이 실패하면 전체 내보내기가 `FAILED`로 표시됩니다.

### 자동 재시도 동작

내보내기 작업은 일시적인 실패를 다음과 같이 자동으로 재시도합니다.

- **최대 재시도 횟수**: 실행당 20회(변경될 수 있음).
- **재시도 간격**: 시도 사이 30초(고정, 지수 백오프 없음).
- **실행 타임아웃**: 실행당 최대 4시간.
- **전체 워크플로 타임아웃**: 내보내기 전체에 72시간.

### 실패 시나리오

| 실패 유형 | 원인 | 자동 재시도 여부 | 필요한 조치 |
|--------------|-------|------------------|-----------------|
| **인프라 중단** | [배포](deploy-overview.md), 서버 재시작, 워커 충돌 | 예. 남은 재시도 횟수로 자동으로 다시 대기열에 들어갑니다. | 없음. 작업이 자동으로 재개됩니다. |
| **실행 타임아웃** | 단일 실행이 4시간 한도를 초과 | 예. 최대 20회 재시도합니다(변경될 수 있음). | 계속되면 날짜 범위를 좁히거나, 필터를 추가하거나, [내보낼 필드를 제한](data-export.md#limit-exported-fields)하세요. |
| **워크플로 타임아웃** | 전체 내보내기가 72시간을 초과 | 아니요 | 내보내기 범위(날짜 범위, 필터)를 줄이거나 더 작은 내보내기로 나누세요. |
| **저장소/대상 오류** | [유효하지 않은 자격 증명](data-export-destinations.md#credentials-configuration), [없는 버킷](data-export-destinations.md#configuration-fields), [권한 문제](data-export-destinations.md#permissions-required) | 아니요 | 대상 설정을 고치고 새 내보내기를 만드세요. |
| **대상 삭제됨** | 내보내는 동안 버킷이 제거됨 | 아니요 | 대상을 다시 만들고 내보내기를 다시 시작하세요. |
| **최종 처리 오류** | 데이터 직렬화 문제, 리소스 소진 | 예. 최대 20회 재시도합니다(변경될 수 있음). | 실행 오류의 세부 정보를 확인하세요. 조사가 필요할 수 있습니다. |

!!! note

    모든 재시도를 소진한 뒤 단일 실행이라도 실패하면 전체 내보내기가 실패합니다.

### 내보내기 상태 수명 주기

내보내기의 상태는 다음과 같습니다.

| 상태 | 설명 |
|--------|-------------|
| `CREATED` | 내보내기가 만들어졌지만 아직 처리가 시작되지 않았습니다. |
| `RUNNING` | 내보내기가 실행을 처리하고 있습니다. |
| `COMPLETED` | 모든 실행을 성공적으로 내보냈습니다. |
| `FAILED` | 재시도를 소진한 뒤 하나 이상의 실행이 실패했습니다. |
| `CANCELLED` | 사용자가 내보내기를 직접 취소했습니다. |
| `TIMEDOUT` | 내보내기가 48시간 워크플로 타임아웃을 초과했습니다. |

개별 실행의 상태도 `CREATED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`, `TIMEDOUT`으로 같습니다.

### 동시성과 속도 제한

시스템 안정성을 위해 내보내기에는 다음 한도가 적용됩니다.

- **내보내기당 최대 동시 실행 수**: 45
- **워크스페이스당 최대 동시 내보내기 수**: 15

여러 내보내기가 실행 중이면 새 실행 작업은 여유가 생길 때까지 대기열에서 기다립니다.

#### 셀프 호스팅: 대량 내보내기 동시성과 페이로드 크기 조정하기

[LangSmith 셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)에서는 동시성 한도가 기본값입니다. 대량 내보내기 중 파드 메모리 사용량을 조정하려면 `langsmith-backend` 서비스에 다음 환경 변수를 설정하세요.

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `BULK_EXPORT_MAX_CONCURRENT_RUNS` | `5` | 단일 내보내기 안에서 스케줄링 회차마다 병렬로 대기열에 넣는 파티션 실행의 최대 수. 큰 날짜 파티션을 처리할 때 최대 메모리를 제한하려면 줄이세요. |
| `DATA_EXPORT_RUN_LIMIT` | `500` | 내보내기 범위를 페이지 단위로 넘길 때 쿼리마다 실행 저장소에서 가져오는 페이지 크기(최대 행 수). |
| `DATA_EXPORT_MAX_BATCH_PAYLOAD_SIZE_KB` | `100000` (100 MB) | 내보내기 실행 중 묶음을 플러시하기 전까지 누적할 수 있는 최대 페이로드 크기(KB). 각 묶음의 메모리 사용량을 낮추려면 줄이세요. |

**예: 메모리가 제한된 배포를 위한 보수적인 설정**

```yaml
# In your Helm values
BULK_EXPORT_MAX_CONCURRENT_RUNS: "10"
DATA_EXPORT_RUN_LIMIT: "5"
DATA_EXPORT_MAX_BATCH_PAYLOAD_SIZE_KB: "512"
```

이 값을 낮추면 병렬성이 줄어 총 내보내기 시간이 늘어날 수 있지만 파드당 최대 메모리 사용량은 낮아집니다. 메모리가 제한된 노드에서 메모리 부족(OOM) 오류가 발생하면 이 설정이 도움이 될 수 있습니다.

### 진행 상황 추적과 재개

내보내기 시스템은 각 실행의 상세한 진행 메타데이터를 유지합니다.

- 데이터 스트림의 최신 커서 위치.
- 내보낸 행 수.
- 기록된 Parquet 파일 목록.

진행 상황 추적으로 다음이 가능합니다.

- **매끄러운 재개**: 배포 등으로 실행이 중단되면 처음부터 다시 시작하지 않고 마지막 체크포인트에서 재개합니다.
- **진행 상황 모니터링**: API로 데이터를 얼마나 내보냈는지 추적합니다.
- **효율적인 재시도**: 실패한 실행은 이미 성공적으로 기록된 데이터를 다시 내보내지 않습니다.

### 실패한 내보내기 문제 해결하기

내보내기가 실패하면 다음 단계를 따르세요.

1. **내보내기 상태 확인**: [`GET /api/v1/bulk-exports/{export_id}` 엔드포인트](https://docs.langchain.com/langsmith/smith-api/bulk-exports/get-bulk-export)를 사용해 내보내기의 세부 정보와 상태를 가져옵니다.
2. **실행 오류 검토**: [List Runs API](#list-runs-for-an-export)로 실행을 모니터링할 수 있습니다. 각 실행에는 재시도 회차(예: `retry_0`, `retry_1`)를 키로 하는 자세한 오류 메시지가 담긴 `errors` 필드가 있습니다.
3. **대상 접근 확인**: [대상 버킷](data-export-destinations.md#configuration-fields)이 여전히 존재하고 [자격 증명](data-export-destinations.md#credentials-configuration)이 유효한지 확인합니다.
4. **실행 크기 확인**: 타임아웃 오류가 보이면 날짜 파티션에 데이터가 너무 많을 수 있습니다. [내보낼 필드를 제한](data-export.md#limit-exported-fields)하면 도움이 될 수 있습니다.
5. **시스템 한도 검토**: [동시성 한도](#concurrency-and-rate-limits)(내보내기당 실행 5개, 워크스페이스당 내보내기 3개)에 걸리지 않았는지 확인합니다.

저장소 관련 오류는 내보내기를 다시 시도하기 전에 AWS CLI나 gsutil로 대상 설정을 테스트할 수 있습니다.
