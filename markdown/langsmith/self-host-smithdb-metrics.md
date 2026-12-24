<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-metrics | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 필수 SmithDB 지표

셀프 호스팅 LangSmith에서 모니터링할 SmithDB, LangSmith, 인프라 지표와 각 지표가 측정하는 내용, 사용 방법을 설명합니다.

이 페이지는 구성 요소별로 살펴볼 만한 지표와 읽는 방법을 나열합니다. 구성 요소와 용어는 [SmithDB 아키텍처](self-host-smithdb-architecture.md)를 참고하세요. 스크레이프와 내보내기 구성은 [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md)를 참고하세요. 문제의 원인을 찾으려면 [일반적인 SmithDB 문제 진단하기](self-host-smithdb-common-issues.md)를 참고하세요.

탭으로 구성된 Datadog 및 Grafana 대시보드와 수집 요구 사항은 [Datadog 또는 Grafana로 셀프 호스팅 LangSmith 모니터링하기](self-host-observability-dashboards.md)를 참고하세요. 기본 탭이 없는 Grafana 설치의 경우 [독립형 SmithDB 대시보드](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/langsmith-observability/components/smithdb/grafana.json)가 Classic 형식을 사용합니다. 모든 지표의 목록은 [셀프 호스팅 텔레메트리 지표](self-host-telemetry-metrics.md)를 참고하세요.

## 지표와 레이블 이름

SmithDB 파드는 각 파드의 HTTP 포트에 있는 `/metrics`에서 지표를 노출합니다. 플랫폼 백엔드와 수집 큐는 각자의 포트에 있는 `/metrics`에서 LangSmith 지표를 노출합니다. [LangSmith 수집 지표](self-host-smithdb-observability.md#langsmith-ingestion-metrics)를 참고하세요.

이 페이지는 `/metrics`에 나타나는 그대로의 이름을 사용합니다. 모니터링 플랫폼에서 이름이 바뀔 수 있습니다.

- **접두사**: 수집 구성이 SmithDB 지표에 `smithdb.` 같은 접두사를 추가할 수 있습니다. 이 접두사는 SmithDB 지표에만 붙습니다. `langsmith_`로 시작하는 지표는 이름이 유지됩니다.
- **접미사**: 히스토그램의 요청 수는 `_count`나 `.count`로 끝날 수 있습니다. `_total`로 끝나는 카운터는 대신 `langsmith_ingest_task_failures.count`처럼 `.count`로 끝날 수 있습니다.
- **레이블 값**: 플랫폼이 레이블 값을 소문자로 바꿀 수 있습니다. 예를 들어 `/query.QueryService/`가 `/query.queryservice/`로 바뀝니다. 플랫폼에 표시되는 값을 사용하세요.

예를 들어 Kubernetes 네임스페이스로 자신의 설치에 속한 파드만 선택하세요. 같은 네임스페이스 이름이 둘 이상의 클러스터에 있으면 클러스터도 선택하세요.

여러 SmithDB 구성 요소가 `server_requests_duration` 같은 동일한 지표를 보고합니다. 한 구성 요소를 선택하려면 수집기가 추가하는 파드 또는 Deployment 레이블을 사용하세요. 이름이 `smithdb`로 시작하는지가 아니라 이를 포함하는지를 기준으로 일치시키세요. Helm 차트는 `langsmith-smithdb-query`처럼 `smithdb` 앞에 릴리스 이름을 추가합니다.

## LangSmith 수집 파이프라인

LangSmith 수집 파이프라인은 SmithDB의 일부가 아니지만, 모든 실행을 SmithDB로 보내며 SmithDB 문제는 종종 여기에서 먼저 나타납니다. SmithDB와 함께 모니터링하세요. 이 지표를 수집하려면 [LangSmith 텔레메트리 내보내기](export-backend.md)를 참고하세요.

### `langsmith_ingestion_e2e_latency_seconds`

*히스토그램*

API가 실행을 받은 때부터 SmithDB가 저장할 때까지의 시간입니다. Redis에서의 대기와 모든 재시도를 포함해 사용자가 체감하는 지연입니다. [이중 수집](https://docs.langchain.com/langsmith/self-host-smithdb-install#step-4-enable-dual-ingestion) 중에는 SmithDB를 ClickHouse와 비교해 SmithDB가 따라가고 있는지 확인하세요. 짧은 급증은 정상입니다.

쿼리: p95를 사용하세요. 가장 높은 버킷이 60초이므로 p99는 60초에 머물며 변화를 보여 주지 않는 경우가 많습니다. `store="smithdb"`로 필터링하세요. ClickHouse와 비교하려면 `store`(`smithdb` 또는 `clickhouse`)로 나누세요.

### `langsmith_ingestion_api_to_worker_latency_seconds`

*히스토그램*

워커가 시작하기 전에 실행이 Redis에서 기다리는 시간입니다. [`langsmith_ingestion_worker_to_store_latency_seconds`](#langsmith_ingestion_worker_to_store_latency_seconds)가 안정적인데 이 값이 증가하면 수집 큐 워커가 충분하지 않은 것이며, 문제는 SmithDB에 있지 않습니다.

쿼리: `store="smithdb"`로 필터링하세요. ClickHouse와 비교하려면 `store`(`smithdb` 또는 `clickhouse`)로 나누세요.

### `langsmith_ingestion_worker_to_store_latency_seconds`

*히스토그램*

수집 큐 워커가 SmithDB에 한 번 쓰는 데 걸리는 시간입니다. 증가하면 문제는 SmithDB나 그 의존성에 있습니다. 쓰기가 느리면 워커가 계속 바쁘므로 실행도 Redis에서 더 오래 기다립니다.

쿼리: `store="smithdb"`로 필터링하세요. ClickHouse와 비교하려면 `store`(`smithdb` 또는 `clickhouse`)로 나누세요. 값은 전체 배치의 시간이며 배치의 실행마다 한 번씩 기록됩니다.

### `langsmith_asynq_ingestion_queue_pending`

*게이지*

Redis에서 수집 큐 워커를 기다리는 작업입니다. 재시도를 기다리는 작업은 포함되지 않습니다. 숫자가 아니라 트래픽 대비 추세를 모니터링하세요. 트래픽이 안정적인데 큐가 늘어나면 문제입니다. 재시도가 안정적으로 유지된다면 갑작스러운 감소는 정상입니다.

쿼리: 모든 플랫폼 백엔드 파드가 큐 전체에 대해 같은 값을 보고합니다. 파드 간에 합계가 아니라 최댓값을 사용하세요.

### `langsmith_asynq_ingestion_queue_retry`

*게이지*

쓰기에 실패해 다음 시도를 기다리는 작업입니다. 이 작업은 대기 큐에 없습니다. 짧은 증가는 정상입니다. 값이 계속 높으면 수집 큐 워커에서 SmithDB 수집으로의 쓰기가 실패하는 것입니다. LangSmith는 실행 작업을 약 2.5시간 동안 12번 다시 시도합니다. 마지막 시도가 실패하면 그 실행은 손실됩니다. `config.settings.redisRunsExpirySeconds`가 이보다 짧으면 Redis의 실행 데이터가 먼저 만료되어 마지막 시도 전에 실행이 손실됩니다.

쿼리: 모든 플랫폼 백엔드 파드가 큐 전체에 대해 같은 값을 보고합니다. 파드 간에 합계가 아니라 최댓값을 사용하세요.

### `langsmith_asynq_queue_latency_seconds`

*게이지*

각 Redis 큐에서 가장 오래된 대기 작업의 나이입니다. LangSmith는 Helm 차트의 `config.settings.redisRunsExpirySeconds`로 설정하는 고정된 시간(기본값 6시간)이 지나면 Redis의 실행 데이터를 삭제합니다. 이 값은 대기 작업만 다루며, 재시도할 때마다 나이가 다시 시작됩니다. 계속 실패하는 작업을 찾으려면 [`langsmith_asynq_ingestion_queue_retry`](#langsmith_asynq_ingestion_queue_retry)를 모니터링하세요.

쿼리: `ingestion`으로 시작하는 `queue` 레이블로 필터링하세요. 모든 플랫폼 백엔드 파드가 각 큐에 대해 같은 값을 보고합니다. 파드와 수집 큐 전체에서 합계가 아니라 최댓값을 사용하세요.

### `langsmith_ingest_task_failures_total`

*카운터*

수집 작업의 실패한 시도입니다. `task` 레이블은 작업 유형입니다. `attempt` 레이블은 이전 시도 횟수로, 첫 시도는 `0`입니다. 속도 제한 같은 예상된 재시도는 집계되지 않습니다.

LangSmith는 작업을 12번 재시도하므로 마지막 시도는 `attempt="12"`입니다. `smithdb_feedback_mutation`과 `coalesced_smithdb_feedbacks`만 25번 재시도합니다. 마지막 시도 이후에는 작업의 데이터가 손실됩니다. `persist_batched_feedbacks`의 경우 실행이 아직 수집되지 않은 피드백도 실패로 집계되지 않습니다.

쿼리: 수집 큐가 이 지표를 보고합니다. 파드 전체에서 합산한 증가량을 사용하세요. 지표는 첫 실패 이후에만 존재하므로 지표가 없으면 실패가 없다는 뜻입니다.

## SmithDB 수집

### `ingest_batch_latency`

*히스토그램*

새 실행이 SmithDB에 영속화될 때까지의 시간입니다. 실행이 SmithDB 수집에 도착할 때 시작합니다. SmithDB가 실행을 객체 스토리지에 쓰고 세그먼트를 메타스토어에 기록하면 끝납니다.

수집은 쓰기 전에 짧은 시간 동안 실행을 모으므로 중앙값이 약 0.5~0.7초이면 정상입니다. 중앙값이 증가하면 쓰기가 느린 것이며, 대개 객체 스토리지([`object_store_op_duration`](#object_store_op_duration))나 [메타스토어](#metastore-connections-cpu-and-storage)가 느리기 때문입니다. 쓰기가 느리면 수집 큐 워커가 기다리고 Redis 백로그가 늘어납니다.

쿼리: 중앙값(p50)을 사용하세요.

### `ingest_flush_count`

*카운터*

완료되거나 실패한 플러시입니다. 플러시는 수집 파드의 새 실행을 객체 스토리지에 세그먼트로 씁니다. 실행이 도착하는데 성공한 플러시(`status="success"`)의 비율이 0으로 떨어지면 쓰기가 객체 스토리지에 도달하지 못하는 것입니다. 실패한 플러시(`status="failure"`)가 지속적으로 발생하면 객체 스토리지나 메타스토어에 오류가 있다는 뜻입니다.

쿼리: 파드 전체에서 합산한 비율을 사용하세요. `status`(`success` 또는 `failure`)로 나누세요.

### 수집 파드의 `server_requests_duration`

*히스토그램*

수집 파드로 가는 각 요청의 시간입니다. `path` 레이블은 요청 유형을 보여 줍니다. 가장 흔한 유형은 수집 큐 워커의 실행을 쓰는 `IngestRunsStream`과, 쿼리 파드를 위해 최신 세그먼트를 읽는 `ExecuteQueryStream`으로 끝납니다.

`status` 레이블은 gRPC 코드이며 `0`이 성공입니다. 쓰기의 경우 `status`가 0이 아니면 실패한 쓰기이며 수집 큐 워커가 다시 시도합니다. 보통 0.1% 미만의 쓰기가 실패합니다.

쿼리: 모든 SmithDB 파드가 이 지표를 보고합니다. 이름에 `smithdb-ingestion`이 포함된 Deployment를 선택하세요. 이 파드의 HTTP 요청은 상태 확인과 지표 스크레이프이므로 `type="grpc"`로 필터링하세요. 쓰기만 선택하려면 `/ingestion.IngestionService/`로 시작하는 `path`로 필터링하세요. 스트림의 경우 값은 전체 스트림을 포함합니다.

## SmithDB 쿼리

### 쿼리 파드의 `server_requests_duration`

*히스토그램*

쿼리 파드로 가는 각 요청의 시간입니다. `path` 레이블은 요청 유형을 보여 줍니다. 읽기는 `path`가 `/query.QueryService/`로 시작합니다. 가장 흔한 읽기는 실행을 나열하는 `QueryRuns`, 트레이스를 나열하는 `QueryTraces`, 실행 하나를 읽는 `QueryRun`으로 끝납니다.

쿼리 파드는 두 종류의 쓰기도 받습니다. `/query.QueryService/IngestFeedback`은 피드백을 쓰고 `/query.QueryService/DeleteRuns`는 실행을 삭제합니다. [`mutations` 풀](self-host-smithdb-architecture.md#query-pools)을 활성화하면 이 풀의 파드가 대신 이러한 쓰기를 받습니다.

`status` 레이블은 gRPC 코드이며 `0`이 성공입니다. 일부 값은 텍스트입니다. 다음 `status` 값은 실패입니다. `4`(타임아웃), `8`(거부됨), `2`, `13`, `error`(내부 오류), `14`(사용 불가), `15`(데이터 손실), `timeout`(서버 타임아웃). `1`과 `cancelled`는 보통 사용자가 페이지를 닫았다는 뜻이므로 집계하지 마세요. `3`(유효하지 않은 인수) 같은 클라이언트 오류도 집계하지 마세요.

쿼리: 수집기가 추가하는 파드 또는 Deployment 레이블로 쿼리 파드를 선택하세요. 각 쿼리 풀에는 자체 Deployment가 있습니다. 느린 요청 유형을 찾으려면 `path`로, 실패를 집계하려면 `status`로 나누세요. 지연 시간에는 `IngestFeedback`과 `DeleteRuns`를 제외한 읽기만의 p95를 사용하세요.

### `query_fanout_partitions`

*히스토그램*

쿼리가 열어야 하는 스캔 파티션입니다. 스캔 파티션은 쿼리가 한 단위로 읽는 세그먼트 하나 또는 세그먼트 그룹입니다. 쿼리가 여는 스캔 파티션이 많을수록 더 느리고 더 많은 메모리가 필요합니다. 컴팩션은 작은 세그먼트를 병합하므로 쿼리가 더 적은 스캔 파티션을 엽니다. 트래픽이 안정적인데 p99가 증가하면 보통 컴팩션이 늦어진 것입니다.

쿼리: p99를 사용하세요.

### `query_fanout_limit_exceeded_total`

*카운터*

너무 많은 스캔 파티션을 열어야 해서 거부된 쿼리입니다. SmithDB 쿼리는 10,000개가 넘는 스캔 파티션을 열어야 하는 쿼리를 거부합니다. 지속적으로 발생하면 사용자 쿼리가 실패한다는 뜻입니다. 보통의 원인은 늦어진 컴팩션이며, 때로는 시간 범위가 넓은 쿼리입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

### `query_admission_queue_length`

*게이지*

쿼리 파드가 메모리 한도에 도달해 기다리는 요청입니다. 새 요청은 파드의 승인 큐에서 기다립니다. 대기가 길면 쿼리가 느려집니다. 쿼리 파드의 요청 타임아웃에는 대기 시간이 포함됩니다. 이보다 오래 기다린 요청은 상태 `4`(타임아웃)로 실패합니다. 타임아웃은 기본적으로 30초이고 [`run-rules` 풀](self-host-smithdb-architecture.md#query-pools)은 2분입니다. 파드에 메모리 제한이 없으면 값은 항상 0에 머뭅니다.

쿼리: 큐가 가장 긴 파드를 찾으려면 쿼리 파드 전체의 최댓값을 사용하세요.

### `query_admission_queue_rejections_total`

*카운터*

승인 큐가 가득 차서 거부된 요청입니다. 각 거부는 실패한 쿼리이며 쿼리 파드가 메모리 한도에 도달했다는 뜻입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

## SmithDB 컴팩션

컴팩션 스케줄러는 작업 큐를 메모리에 보관합니다. 큐 지표는 스케줄러 파드에서 나옵니다. 워커 지표는 각 워커 파드에서 나옵니다.

### `compaction_queue_job_count`

*게이지*

기다리거나(`pending`) 지금 실행 중인(`inflight`) 컴팩션 작업입니다. 예를 들어 삭제가 많이 일어난 뒤의 짧은 최고점은 정상입니다. 대기 중 개수가 몇 시간 동안 높게 유지되면 컴팩션이 늦어진 것입니다.

쿼리: `status`(`pending` 또는 `inflight`)와 `job_kind`로 나누세요. 전체 백로그를 보려면 모든 작업 종류의 `status="pending"`을 합산하세요.

### `compaction_job_completion`

*카운터*

컴팩션 작업의 결과(성공 또는 실패)입니다. `_compaction`으로 끝나는 작업 종류는 세그먼트를 병합합니다. 다른 작업 종류는 삭제, 데이터 플러시, 실행 내보내기 같은 다른 일을 합니다.

두 작업이 같은 세그먼트를 변경하는 경우처럼 단발성 실패는 정상입니다. 정상적인 설치에서는 각 종류의 작업 중 2% 미만이 실패합니다. 모든 워커에 비해 너무 크거나 제시간에 끝나지 않는 작업도 실패로 집계됩니다. 한 `job_kind`가 계속 실패하거나 성공이 없으면 그 작업이 워커의 메모리에 비해 너무 큰 경우가 많습니다.

쿼리: 파드 전체에서 합산한 비율을 사용하세요. `status`(`success` 또는 `failure`)와 `job_kind`로 나누세요.

### `compaction_worker_running_tasks`

*게이지*

워커가 지금 실행하는 컴팩션 작업입니다. 대기 중인 작업이 있는데 합계가 0이면 컴팩션 워커가 중지되었거나 컴팩션 스케줄러에 연결할 수 없는 것입니다.

쿼리: 컴팩션 워커 전체의 합계를 사용하세요. 이 지표를 보고하는 워커가 없으면 0을 사용하세요. 어떤 작업 종류가 실행되는지 보려면 `job_kind`로 나누세요.

## 공유 SmithDB 지표

여러 SmithDB 구성 요소가 이 지표를 보고합니다.

### `object_store_op_duration`

*히스토그램*

객체 스토리지에 대한 각 작업의 시간입니다. 쿼리, 수집, 컴팩션 파드가 이 지표를 보고합니다. 이들은 객체 스토리지에서 데이터를 읽고 쓰므로 객체 스토리지가 느리면 수집, 쿼리, 컴팩션이 느려집니다. 모든 구성 요소에서 동시에 값이 증가하면 원인은 객체 스토리지나 그곳으로 가는 네트워크입니다.

쿼리: 느린 작업 유형을 찾으려면 `op`로, 실패를 찾으려면 `result`(`success`, `error`, `canceled`)로 나누세요. 수집기가 추가하는 파드 또는 Deployment 레이블로 한 구성 요소를 선택하세요.

## 인프라 지표

이 지표는 SmithDB나 LangSmith가 아니라 인프라 모니터링이 보고합니다. 관리형 Redis와 PostgreSQL에는 클라우드 제공자의 지표를 사용하세요. 이름은 플랫폼에 따라 다르므로 각 섹션은 하나의 지표 이름 대신 사용할 값을 설명합니다.

### Redis에서 제거된 키

*카운터*

Redis가 `maxmemory`에 도달해 삭제한 키입니다. Redis는 이 수를 `INFO stats`의 `evicted_keys`로 보고합니다. Redis에는 실행이 아닌 키도 있으므로 키 제거는 실행이 손실되었을 가능성을 뜻합니다. `maxmemory-policy`를 `noeviction`으로 설정하면 Redis가 대신 새 쓰기를 거부하며 이 수는 증가하지 않습니다. 그 경우에는 [Redis 메모리](#redis-memory)가 문제를 보여 줍니다.

쿼리: 증가량을 사용하세요.

### Redis 메모리

*게이지*

Redis가 사용하는 메모리를 `maxmemory`에 대한 백분율로 나타낸 값입니다. 관리형 Redis 서비스는 보통 이 백분율을 직접 보고합니다. Redis는 기본적으로 수집 큐와 6시간 분량의 실행 데이터를 보관하므로 백로그가 생기면 가득 찹니다. 한도에서 일어나는 일은 `maxmemory-policy`에 따라 다릅니다. `volatile-lru`에서는 Redis가 실행 데이터처럼 만료 시간이 있는 키를 제거하며 실행이 손실될 수 있습니다. `noeviction`에서는 Redis가 새 쓰기를 거부하고 수집이 실패합니다.

쿼리: 노드별 최댓값을 사용하세요.

### 메타스토어 연결, CPU, 스토리지

*게이지*

PostgreSQL 메타스토어의 용량입니다. `max_connections`에 대한 사용 중 연결의 백분율, CPU 사용량, 스토리지 사용량이 있습니다. 메타스토어가 느리면 수집, 쿼리, 컴팩션이 동시에 느려집니다. 연결이나 스토리지가 더 이상 없으면 쓰기가 실패합니다. 크기 산정은 [메타스토어 용량](self-host-smithdb-scale.md#metastore-capacity)을 참고하세요.

쿼리: 데이터베이스 모니터링이나 클라우드 제공자를 사용하세요. 제공자가 남은 스토리지만 보고한다면 대신 남은 스토리지를 사용하세요. Aurora와 AlloyDB는 스토리지를 자동으로 늘릴 수 있으므로 사용된 스토리지가 한도를 보여 주지 않습니다.

### 사용 가능한 복제본

*게이지*

Kubernetes가 보고하는 각 SmithDB Deployment의 사용 가능한 파드입니다. 사용 가능한 파드가 없는 Deployment는 지표를 보내지 않으므로 그 지표가 보여 줄 문제가 숨겨집니다. 예를 들어 쿼리 파드가 없으면 [쿼리 파드의 `server_requests_duration`](#server_requests_duration-on-query-pods)이 없습니다. 컴팩션 스케줄러가 없으면 [`compaction_queue_job_count`](#compaction_queue_job_count)가 없습니다.

쿼리: 각 SmithDB Deployment의 값을 사용하세요. 예를 들면 kube-state-metrics의 `kube_deployment_status_replicas_available`입니다. 값이 없으면 0으로 취급하세요. Deployment로 실행하는 SmithDB 마이그레이션처럼 의도적으로 복제본을 0으로 축소한 Deployment는 제외하세요.

### 컨테이너 재시작

*카운터*

Kubernetes가 보고하는 각 컨테이너의 재시작입니다. 보통 파드가 제한보다 많은 메모리를 사용한 경우(OOM 종료)입니다. 재시작하면 쓰기, 쿼리, 컴팩션 작업 등 진행 중인 일이 중단됩니다. 수집 큐가 모든 실행을 SmithDB에 쓰므로 SmithDB 파드와 수집 큐 파드를 모니터링하세요.

쿼리: 각 파드의 증가량을 사용하세요. 예를 들면 kube-state-metrics의 `kube_pod_container_status_restarts_total`입니다. 이름에 `ingest-queue`가 포함된 Deployment로 수집 큐 파드를 선택하세요. Kubernetes가 교체하는 파드가 새 재시작을 숨기지 않도록 증가만 집계하세요.

### 파드 리소스

*게이지*

각 SmithDB 파드의 요청 및 제한 대비 CPU와 메모리, 그리고 캐시 볼륨 사용량입니다. 파드의 메모리에는 페이지 캐시가 포함되므로 정상 파드도 제한에 가까운 메모리를 보일 수 있습니다. 메모리가 부족한 파드를 찾으려면 OOM 종료를 확인하세요. 각 계층의 리소스는 [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)를 참고하세요.

## SmithDB 마이그레이션

마이그레이션 Job 파드는 [과거 데이터 마이그레이션](self-host-smithdb-migrate.md) 중에 이 지표를 보고합니다. 마이그레이션은 실패한 작업(task)이나 잡(job)을 다시 시도하지 않습니다. 실패하면 마이그레이션 Job이 `Complete`에 도달하지 못하고, 실패를 해결할 때까지 Job이 계속 실행됩니다. [마이그레이션 Job 실패](self-host-smithdb-troubleshooting.md#migration-job-failures)를 참고하세요.

### `migration_tasks`

*게이지*

종류와 상태별 마이그레이션 작업(task)입니다. `kind` 레이블은 `run` 또는 `feedback`입니다. `status` 레이블은 `pending`, `running`, `completed`, `failed` 중 하나입니다. 진행률은 모든 상태의 합계 대비 `completed` 수입니다. `failed` 작업이 하나라도 있으면 마이그레이션이 중지됩니다.

쿼리: 모든 파드가 마이그레이션 전체에 대해 같은 값을 보고합니다. 값은 2분마다 바뀝니다. 파드 간에 합계가 아니라 최댓값을 사용하세요.

### `migration_jobs`

*게이지*

종류와 상태별 마이그레이션 잡(job)입니다. 실행 잡은 `promoted`로, 피드백 잡은 `validated`로 끝납니다. `failed`와 `validation_failed`는 실패이며 마이그레이션을 중지합니다. 그 밖의 모든 상태는 잡이 아직 진행 중이라는 뜻입니다.

쿼리: 모든 파드가 마이그레이션 전체에 대해 같은 값을 보고합니다. 값은 2분마다 바뀝니다. 파드 간에 합계가 아니라 최댓값을 사용하세요.

### `migration_run_tasks_completed_total`

*카운터*

파드가 완료한 실행 작업(task)입니다. 비율은 작업 단위의 마이그레이션 처리량입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

### `migration_run_task_planned_rows_migrated_total`

*카운터*

파드가 완료한 실행 작업의 행입니다. 마이그레이션이 작업을 계획할 때 ClickHouse가 행을 셉니다. 비율은 행 단위의 마이그레이션 처리량입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

## 함께 보기

- [권장 SmithDB 알림](self-host-smithdb-alerts.md)
- [일반적인 SmithDB 문제 진단하기](self-host-smithdb-common-issues.md)
- [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md)
- [SmithDB 아키텍처](self-host-smithdb-architecture.md)
