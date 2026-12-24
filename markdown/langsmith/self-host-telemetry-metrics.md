<!-- 원문: https://docs.langchain.com/langsmith/self-host-telemetry-metrics | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 운영 텔레메트리 지표 레퍼런스

LangChain이 셀프 호스팅 LangSmith에서 어떤 운영 지표를 보관하는지, 그 지표가 무엇을 보여 주는지, 내보내기를 어떻게 제어하는지 살펴봅니다.

셀프 호스팅 LangSmith는 OpenTelemetry Protocol(OTLP)을 사용해 HTTPS로 1분에 한 번 `https://beacon.langchain.com`에 운영 지표를 보냅니다. 온라인 설치는 기본적으로 지표를 보냅니다. 오프라인 설치는 보내지 않습니다.

**환경 밖으로 무엇이 나가나요?** 지표에는 개수, 크기, 지속 시간, 상태 값과 데이터베이스 이름 같은 속성이 포함됩니다. 프롬프트, 완성 결과, 트레이스 내용, 데이터베이스 레코드는 포함되지 않습니다. [아웃바운드 페이로드 예시](self-host-egress.md#operational-metrics)를 참고하세요.

**LangChain은 무엇을 보관하나요?** 이 레퍼런스는 아웃바운드 페이로드 전체가 아니라 수집기가 보관하는 지표와 [속성](#attributes)을 나열합니다. 예를 들어 인스턴스가 요청 `path`를 보낼 수 있지만 수집기는 수신한 뒤 이를 제거합니다.

!!! note

    셀프 호스팅 LangSmith v0.19는 릴리스 후보로 제공됩니다. v0.18을 실행한다면 인스턴스는 설치 ID, 설치 이름, **도입 버전** 열에 v0.19로 표시된 지표를 보내지 않습니다.

## 지표가 수집되는 방식

LangSmith 서비스는 요청과 작업을 처리하면서 지표를 기록합니다. `queue` 디플로이먼트는 1분마다 데이터 저장소 지표를 수집합니다. LangChain 지원팀과 함께 문제의 범위를 좁힐 때 이 신호를 사용하세요.

| 증상 | 비교할 신호 |
| --- | --- |
| 느린 수집 | [큐](#queues)에서 대기 작업 및 재시도를 사용 중인 워커 슬롯 및 전체 워커 슬롯과 비교합니다. |
| 느린 쿼리 | [LangSmith 요청 지연 시간](#langsmith-services)을 [SmithDB](#smithdb)의 승인 대기 및 거부와 비교합니다. |
| 데이터베이스 병목 | [PostgreSQL](#postgresql) 연결, 잠금, I/O 시간을 확인합니다. |
| 메모리 압박 | [Redis](#redis) 키 제거를 메모리 사용량과 비교하거나, [SmithDB](#smithdb) 파드 메모리를 제한과 비교해 확인합니다. |
| 스토리지 압박 | [ClickHouse](#clickhouse)의 남은 디스크 공간이나 [SmithDB](#smithdb) 컴팩션 백로그를 확인합니다. |
| 멈춘 마이그레이션 | [SmithDB 마이그레이션](#smithdb-migration)에서 완료된 작업과 마이그레이션된 행을 비교합니다. |
| 실패하거나 지연된 평가 | [자동화 규칙](#automation-rules)의 결과와 선택 지연 시간을 확인합니다. |

## 인스턴스를 로컬에서 모니터링하기

인스턴스 관리자는 **Settings** > **Infrastructure** > **Instance**를 확인하고 지원 번들을 다운로드할 수 있습니다. [내장 상태 차트](self-host-instance-health.md)는 설치 안에 남아 있는 데이터를 사용합니다.

알림과 과거 추세를 보려면 서비스 엔드포인트에서 [Prometheus 지표](export-backend.md#metrics)를 수집하거나 [Datadog 및 Grafana 대시보드](self-host-observability-dashboards.md)를 사용하세요. 로컬 이름은 다를 수 있습니다. 예를 들어 로컬의 `langsmith_asynq_ingestion_worker_slots` 게이지는 이 레퍼런스의 `self_hosted_langsmith_asynq_ingestion_worker_slots`에 해당합니다.

## 자주 묻는 질문

**청구를 막지 않고 지표를 끄려면 어떻게 하나요?**

Helm 값에서 `config.telemetry.metrics`를 `false`로 설정하거나 [한 데이터 저장소의 지표를 비활성화](self-host-egress.md#disable-metrics-for-one-datastore)하세요. 로그와 트레이스에는 별도의 설정이 있습니다. Beacon 호스트 전체를 차단하면 온라인 설치에 [필요한 라이선스 및 청구 요청](self-host-egress.md#billing-telemetry)도 차단됩니다.

**지표가 없으면 0이라는 뜻인가요?**

아닙니다. 0은 서비스가 값을 보고했다는 뜻입니다. 지표가 없으면 LangSmith 버전, 활성화된 서비스, 데이터베이스 설정을 확인하세요. 예를 들어 16 이전의 PostgreSQL 버전에는 `pg_stat_io`가 없습니다.

**LangSmith가 관리형 데이터베이스에서 지표를 수집할 수 있나요?**

LangSmith는 구성된 PostgreSQL 데이터베이스와 큐용 Redis 인스턴스에 쿼리합니다. 데이터베이스 역할과 제공자가 허용하는 명령에 따라 LangSmith가 수집할 수 있는 지표가 결정됩니다.

**수집 여부를 어떻게 확인하나요?**

LangSmith v0.19 이상에서는 `queue` 로그에서 `Metrics scrape failed`를 검색해 데이터 저장소 수집 오류를 찾으세요. 스크레이프에 성공했다고 해서 Beacon으로의 전달이 확인되는 것은 아닙니다. 지원팀에 문의할 때는 영향을 받은 구성 요소, 시간 범위, LangSmith 버전을 포함하세요.

## 속성

수집기는 다음 리소스 속성을 사용해 설치를 식별합니다.

- **`env`와 `self_hosted.env`**: 수집기는 원래 `env`(기본값 `ls_self_hosted`)를 `self_hosted.env`로 복사하고 `env`를 `self_hosted`로 설정합니다.
- **`customer.id`와 `customer.name`**: 수집기는 라이선스에서 이 값을 가져옵니다. LangSmith v0.18 이하는 아웃바운드 페이로드에도 이를 포함할 수 있습니다.
- **`installation.id`와 `installation.name`**: LangSmith v0.19 이상은 설치 ID를 보내며, `config.installationName`을 설정하면 설치 이름도 보냅니다.

수집기는 다음 데이터 포인트 속성만 보관합니다.

`app_name`, `cmd`, `collector`, `component`, `dbname`, `error_type`, `fault`, `file_type`, `job_kind`, `kind`, `level`, `maxmemory_policy`, `method`, `mode`, `name`, `op`, `outcome`, `pointer_type`, `quantile`, `queue_name`, `reason`, `redis_mode`, `redis_version`, `replica`, `resource_name`, `resource_type`, `result`, `role`, `rule_owner`, `source`, `state`, `status`, `status_code`, `store_type`, `unit_kind`, `value`, `version`, `wait_event_type`, `workload_kind`.

## 지표

보안 검토를 위해 <a href="/langsmith/self-host-telemetry-metrics.json" target="_blank" rel="noopener noreferrer">구성 요소별 지표 목록(JSON)</a>을 다운로드하세요.

**게이지**는 현재 값을 보고하고, **카운터**는 증가분을 추적하고, **히스토그램**은 분포를 보여 줍니다. **도입 버전**은 알려진 경우 최소 LangSmith 버전을 나타냅니다. 열이 비어 있거나 없다고 해서 모든 버전이 해당 지표를 내보낸다는 뜻은 아닙니다.

### LangSmith 서비스

LangSmith API와 수집 서비스의 HTTP 트래픽, 연결 풀, 수집 개수입니다.

| 지표 | 유형 | 설명 |
| --- | --- | --- |
| `self_hosted_langsmith_app_info` | 게이지 | 서비스 정보. LangSmith 서비스마다 시계열 하나. |
| `self_hosted_langsmith_http_exceptions_total` | 카운터 | 요청을 처리하는 동안 발생한 예외의 총수. |
| `self_hosted_langsmith_http_requests_latency_seconds` | 히스토그램 | 초 단위 요청 처리 시간의 히스토그램. |
| `self_hosted_langsmith_http_requests_size_bytes` | 히스토그램 | 바이트 단위 요청 크기. |
| `self_hosted_langsmith_http_requests_total` | 카운터 | HTTP 요청의 총수. |
| `self_hosted_langsmith_http_responses_total` | 카운터 | 상태 코드별 HTTP 응답의 총수. |
| `self_hosted_langsmith_http_requests_in_progress` | 게이지 | 현재 처리 중인 요청. |
| `self_hosted_langsmith_pg_pool_idle` | 게이지 | 서비스의 PostgreSQL 연결 풀에 있는 유휴 연결. |
| `self_hosted_langsmith_pg_pool_used` | 게이지 | 서비스의 PostgreSQL 연결 풀에서 사용 중인 연결. |
| `self_hosted_langsmith_runs_batch_count` | 히스토그램 | 수집 배치당 처리된 실행. |
| `self_hosted_langsmith_upserted_feedbacks` | 카운터 | 업서트된 피드백의 총수. |
| `self_hosted_langsmith_upserted_runs` | 카운터 | 업서트된 실행의 총수. |

### 큐

LangSmith 워커가 소비하는 Redis 기반 큐의 깊이입니다.

| 지표 | 유형 | 도입 버전 | 설명 |
| --- | --- | --- | --- |
| `self_hosted_langsmith_asynq_ingestion_queue_pending` | 게이지 |  | 실행 수집 큐에서 대기(pending) 상태인 작업. |
| `self_hosted_langsmith_asynq_ingestion_queue_active` | 게이지 |  | 실행 수집 큐에서 활성(active) 상태인 작업. |
| `self_hosted_langsmith_asynq_ingestion_queue_scheduled` | 게이지 |  | 실행 수집 큐에서 예약(scheduled) 상태인 작업. |
| `self_hosted_langsmith_asynq_ingestion_queue_retry` | 게이지 |  | 실행 수집 큐에서 재시도(retry) 상태인 작업. |
| `self_hosted_langsmith_asynq_ingestion_queue_archived` | 게이지 |  | 실행 수집 큐에서 보관(archived) 상태인 작업. |
| `self_hosted_langsmith_asynq_ingestion_worker_slots` | 게이지 | v0.19 | 실행 수집 큐를 처리하는 활성 워커의 작업 슬롯. |
| `self_hosted_langsmith_asynq_ingestion_worker_slots_busy` | 게이지 | v0.19 | 실행 수집 큐를 처리하는 워커에서 사용 중인 작업 슬롯. |
| `self_hosted_langsmith_asynq_adhoc_queue_pending` | 게이지 |  | 백그라운드 작업 큐에서 대기(pending) 상태인 작업. |
| `self_hosted_langsmith_asynq_adhoc_queue_active` | 게이지 |  | 백그라운드 작업 큐에서 활성(active) 상태인 작업. |
| `self_hosted_langsmith_asynq_adhoc_queue_scheduled` | 게이지 |  | 백그라운드 작업 큐에서 예약(scheduled) 상태인 작업. |
| `self_hosted_langsmith_asynq_adhoc_queue_retry` | 게이지 |  | 백그라운드 작업 큐에서 재시도(retry) 상태인 작업. |
| `self_hosted_langsmith_asynq_github_outcomes_queue_pending` | 게이지 |  | GitHub 결과 큐에서 대기(pending) 상태인 작업. |
| `self_hosted_langsmith_asynq_github_outcomes_queue_active` | 게이지 |  | GitHub 결과 큐에서 활성(active) 상태인 작업. |
| `self_hosted_langsmith_asynq_github_outcomes_queue_scheduled` | 게이지 |  | GitHub 결과 큐에서 예약(scheduled) 상태인 작업. |
| `self_hosted_langsmith_asynq_github_outcomes_queue_retry` | 게이지 |  | GitHub 결과 큐에서 재시도(retry) 상태인 작업. |
| `self_hosted_langsmith_asynq_taskset_queue_pending` | 게이지 |  | 작업 집합 큐에서 대기(pending) 상태인 작업. |
| `self_hosted_langsmith_asynq_taskset_queue_active` | 게이지 |  | 작업 집합 큐에서 활성(active) 상태인 작업. |
| `self_hosted_langsmith_asynq_taskset_queue_scheduled` | 게이지 |  | 작업 집합 큐에서 예약(scheduled) 상태인 작업. |
| `self_hosted_langsmith_asynq_taskset_queue_retry` | 게이지 |  | 작업 집합 큐에서 재시도(retry) 상태인 작업. |
| `self_hosted_langsmith_saq_queue_active` | 게이지 |  | 각 Python 워커 큐의 활성 작업. |
| `self_hosted_langsmith_saq_queue_scheduled` | 게이지 |  | 각 Python 워커 큐의 예약된 작업. |
| `self_hosted_langsmith_saq_queue_queued` | 게이지 |  | 각 Python 워커 큐의 대기열에 있는 작업. |

### 자동화 규칙

[자동화 규칙](rules.md)과 온라인 평가자의 상태입니다. 각 지표가 측정하는 내용과 읽는 방법은 [필수 자동화 규칙 지표](self-host-run-rules-metrics.md)를 참고하세요.

| 지표 | 유형 | 설명 |
| --- | --- | --- |
| `self_hosted_langsmith_run_rules_apply_run_rule_results_total` | 카운터 | 결과, 오류 유형, 책임 소재(fault)별 자동화 규칙 시도. |
| `self_hosted_langsmith_run_rules_apply_run_rule_duration_seconds` | 히스토그램 | 작업 시작부터 결과까지, 자동화 규칙 시도 한 번의 시간. |
| `self_hosted_langsmith_run_rules_window_lag_seconds` | 히스토그램 | 규칙 기간의 끝부터 실시간 시도 시작까지의 시간. |
| `self_hosted_langsmith_run_rules_run_pickup_latency_seconds` | 히스토그램 | 실행, 스레드, 궤적이 적격 상태가 된 때부터 규칙이 이를 선택할 때까지의 시간. 스레드와 궤적의 경우 프로젝트의 유휴 기간은 제외됩니다. |
| `self_hosted_langsmith_run_rules_bookmark_write_failures_total` | 카운터 | 건너뛴 규칙 북마크의 Redis 쓰기 실패. |
| `self_hosted_langsmith_run_rules_applier_runs_processed_total` | 카운터 | 규칙 적용기에 전달된 실행, 스레드, 궤적. |
| `self_hosted_langsmith_run_rules_applier_results_total` | 카운터 | 배치 결과별 규칙 적용기 실행. |
| `self_hosted_langsmith_run_rules_applier_duration_seconds` | 히스토그램 | 배치 결과별 규칙 적용기 실행 한 번의 시간. |
| `self_hosted_langsmith_run_rules_applier_run_outcomes_total` | 카운터 | 실행, 스레드, 궤적별 규칙 적용기 실행의 결과. |
| `self_hosted_langsmith_run_rules_code_evaluator_feedback_truncated_total` | 카운터 | 피드백 가져오기가 행 제한에 도달한 코드 평가자 규칙 적용. |
| `self_hosted_langsmith_run_rules_code_evaluator_result_failures_total` | 카운터 | 결과 상태별, 성공하지 못한 코드 평가자 결과. |
| `self_hosted_langsmith_run_rules_code_evaluator_missing_at_dispatch_total` | 카운터 | 코드 없이 디스패치에 도달한 코드 평가자 규칙. |

### SmithDB

!!! note

    SmithDB와 SmithDB 마이그레이션 지표에는 LangSmith v0.18(Helm 차트 버전 0.18.0) 이상이 필요합니다. 이전 버전은 이를 보내지 않습니다.

`smithdb.enabled`가 `true`이면 LangSmith가 각 SmithDB 구성 요소에서 지표를 수집합니다. 로컬 모니터링은 [SmithDB 지표](self-host-smithdb-metrics.md)를 참고하세요.

| 지표 | 유형 | 도입 버전 | 설명 |
| --- | --- | --- | --- |
| `self_hosted_smithdb_up` | 게이지 | v0.18 | SmithDB 서비스 지표 스크레이프의 가용성 상태. |
| `self_hosted_smithdb_last_scrape_duration_seconds` | 게이지 | v0.18 | 마지막 SmithDB 서비스 스크레이프의 지속 시간. |
| `self_hosted_smithdb_last_scrape_error` | 게이지 | v0.18 | 마지막 SmithDB 서비스 스크레이프의 오류 상태. |
| `self_hosted_smithdb_instance_up` | 게이지 | v0.18 | SmithDB 구성 요소의 가용성 상태. |
| `self_hosted_smithdb_sys_jemalloc_resident_bytes` | 게이지 | v0.18 | 물리적으로 상주하는 jemalloc 페이지의 바이트. |
| `self_hosted_smithdb_semaphore_permits_in_use` | 게이지 | v0.18 | 현재 사용 중인 SmithDB 세마포어 허가. |
| `self_hosted_smithdb_semaphore_max_permits` | 게이지 | v0.18 | SmithDB 세마포어에 구성된 최대 허가. |
| `self_hosted_smithdb_ingest_flush_count` | 카운터 | v0.18 | 레벨과 상태별 수집 플러시 수. |
| `self_hosted_smithdb_ingest_flush_reason` | 카운터 | v0.18 | 레벨별 수집 플러시 이유 수. |
| `self_hosted_smithdb_ingest_pending_segment_entry_count` | 게이지 | v0.18 | 아직 플러시되지 않은 대기 중인 수집 세그먼트 항목. |
| `self_hosted_smithdb_metrics_ingest_pending_bytes` | 게이지 | v0.18 | 승인을 기다리거나, 버퍼링되었거나, 플러시 중인 디코딩된 지표 바이트. |
| `self_hosted_smithdb_query_admission_queue_length` | 게이지 | v0.18 | 승인을 기다리는 쿼리. |
| `self_hosted_smithdb_query_admission_queue_rejections` | 카운터 | v0.18 | 승인 큐가 거부한 쿼리. |
| `self_hosted_smithdb_compaction_queue_job_count` | 게이지 | v0.18 | 종류와 상태별 컴팩션 큐 작업 수. |
| `self_hosted_smithdb_compaction_queue_oldest_pending_created_at_seconds` | 게이지 | v0.18 | 가장 오래된 대기 컴팩션 작업이 큐에 들어간 Unix 시간. 대기 중인 작업이 없으면 0. |
| `self_hosted_smithdb_compaction_queue_jobs_skipped_capacity` | 카운터 | v0.18 | 용량 때문에 건너뛴 컴팩션 작업. |
| `self_hosted_smithdb_compaction_jobs_scheduled` | 카운터 | v0.18 | 종류별로 예약된 컴팩션 작업. |
| `self_hosted_smithdb_compaction_jobs_executed` | 카운터 | v0.18 | 종류와 상태별로 실행된 컴팩션 작업. |
| `self_hosted_smithdb_compaction_job_completion` | 카운터 | v0.18 | 종류와 상태별로 완료된 컴팩션 작업. |
| `self_hosted_smithdb_compaction_worker_capacity_used` | 게이지 | v0.18 | 작업 종류별 컴팩션 워커의 진행 중 용량. |
| `self_hosted_smithdb_compaction_worker_capacity_limit` | 게이지 | v0.18 | 컴팩션 워커에 구성된 용량 제한(바이트). |
| `self_hosted_smithdb_compaction_worker_running_tasks` | 게이지 | v0.18 | 작업 종류별 컴팩션 워커의 실행 중인 작업. |
| `self_hosted_smithdb_tt_queue_segment_count` | 게이지 | v0.19 | 트레이스 트리 LSM 큐에서 기다리는 세그먼트. |
| `self_hosted_smithdb_tt_queue_total_size_bytes` | 게이지 | v0.19 | 트레이스 트리 LSM 큐에서 기다리는 바이트. |
| `self_hosted_smithdb_ss_queue_segment_count` | 게이지 | v0.19 | 세션 통계 LSM 큐에서 기다리는 세그먼트. |
| `self_hosted_smithdb_ss_queue_total_size_bytes` | 게이지 | v0.19 | 세션 통계 LSM 큐에서 기다리는 바이트. |
| `self_hosted_smithdb_tr_queue_segment_count` | 게이지 | v0.19 | 트레이스 LSM 큐에서 기다리는 세그먼트. |
| `self_hosted_smithdb_tr_queue_total_size_bytes` | 게이지 | v0.19 | 트레이스 LSM 큐에서 기다리는 바이트. |
| `self_hosted_smithdb_run_queue_segment_count` | 게이지 | v0.19 | 실행 LSM 큐에서 기다리는 세그먼트. |
| `self_hosted_smithdb_run_queue_total_size_bytes` | 게이지 | v0.19 | 실행 LSM 큐에서 기다리는 바이트. |
| `self_hosted_smithdb_pod_memory_resident_max_bytes` | 게이지 | v0.19 | 구성 요소에서 가장 가득 찬 SmithDB 파드의 상주 메모리(바이트). |
| `self_hosted_smithdb_pod_memory_limit_bytes` | 게이지 | v0.19 | 구성 요소의 SmithDB 파드 중 가장 큰 메모리 제한(바이트). |
| `self_hosted_smithdb_node_memory_max_bytes` | 게이지 | v0.19 | 구성 요소의 SmithDB 파드 메모리 제한 합계(바이트). |
| `self_hosted_smithdb_server_request_duration_distribution` | 히스토그램 | v0.19 | 상태별로, SmithDB가 요청에 응답하는 데 걸리는 시간의 분포. |
| `self_hosted_smithdb_object_store_op_duration_distribution` | 히스토그램 | v0.19 | SmithDB 객체 스토리지 작업 시간의 분포. |
| `self_hosted_smithdb_ingest_batch_latency_distribution` | 히스토그램 | v0.19 | 수집 배치를 받은 때부터 플러시할 때까지의 시간 분포. |
| `self_hosted_smithdb_ingest_flush_duration_distribution` | 히스토그램 | v0.19 | SmithDB 수집이 플러시하는 데 걸리는 시간의 분포. |
| `self_hosted_smithdb_compaction_job_latency_distribution` | 히스토그램 | v0.19 | SmithDB 컴팩션 작업에 걸리는 시간의 분포. |
| `self_hosted_smithdb_query_max_mem_used_distribution` | 히스토그램 | v0.19 | SmithDB 쿼리가 사용하는 최대 메모리의 분포. |
| `self_hosted_smithdb_object_store_ops` | 카운터 | v0.18 | 저장소 유형, 작업, 결과별 객체 저장소 작업. |
| `self_hosted_smithdb_object_store_op_duration_seconds` | 카운터 | v0.18 | 저장소 유형, 작업, 결과별 객체 저장소 작업의 총 시간. |
| `self_hosted_smithdb_ingest_batches` | 카운터 | v0.18 | 처리된 수집 배치. |
| `self_hosted_smithdb_ingest_batch_latency_seconds` | 카운터 | v0.18 | 수집 배치를 받은 때부터 플러시가 완료될 때까지의 총 시간. |
| `self_hosted_smithdb_ingest_flush_tasks` | 카운터 | v0.18 | 레벨별로 시간이 측정된 수집 플러시 작업. |
| `self_hosted_smithdb_ingest_flush_duration_seconds` | 카운터 | v0.18 | 레벨별 수집 플러시의 총 시간. |
| `self_hosted_smithdb_ingest_rows_flushed` | 카운터 | v0.18 | 레벨과 상태별로 플러시된 수집 행. |
| `self_hosted_smithdb_metrics_ingest_requests` | 카운터 | v0.18 | 상태별 지표 수집 요청. |
| `self_hosted_smithdb_metrics_ingest_request_duration_seconds` | 카운터 | v0.18 | 상태별로, 큐에 넣은 때부터 플러시가 완료될 때까지 지표 수집 요청의 총 시간. |
| `self_hosted_smithdb_metrics_ingest_flushes` | 카운터 | v0.18 | 상태별 지표 수집 플러시. |
| `self_hosted_smithdb_metrics_ingest_flush_duration_seconds` | 카운터 | v0.18 | 상태별 지표 수집 플러시의 총 시간. |
| `self_hosted_smithdb_metrics_ingest_rows_flushed` | 카운터 | v0.18 | 상태별로 플러시된 지표 수집 행. |
| `self_hosted_smithdb_query_admission_waits` | 카운터 | v0.18 | 승인을 기다린 쿼리. |
| `self_hosted_smithdb_query_admission_queue_duration_seconds` | 카운터 | v0.18 | 쿼리가 승인을 기다린 총 시간. |
| `self_hosted_smithdb_compaction_job_latency_seconds` | 카운터 | v0.18 | 종류와 상태별로, 생성부터 완료까지 컴팩션 작업의 총 시간. |
| `self_hosted_smithdb_server_requests` | 카운터 | v0.18 | 상태별 SmithDB 서버 요청. |
| `self_hosted_smithdb_server_request_duration_seconds` | 카운터 | v0.18 | 상태별 SmithDB 서버 요청의 총 시간. |

### SmithDB 마이그레이션

LangSmith는 `smithdb.langsmith.migration.enabled`가 `true`인 동안 마이그레이션 지표를 수집합니다. BYOC 데이터 플레인으로 마이그레이션하는 경우가 아니라면 `smithdb.enabled`도 필요합니다. 실행 중인 마이그레이션 파드가 없으면 `self_hosted_smithdb_migration_pod_up`(값은 `0`), `self_hosted_smithdb_migration_last_scrape_duration_seconds`, `self_hosted_smithdb_migration_last_scrape_error`만 전송됩니다. 다른 마이그레이션 지표는 마이그레이션 파드가 실행 중인 동안에만 전송됩니다.

| 지표 | 유형 | 설명 |
| --- | --- | --- |
| `self_hosted_smithdb_migration_last_scrape_duration_seconds` | 게이지 | 마지막 SmithDB 마이그레이션 스크레이프의 지속 시간. |
| `self_hosted_smithdb_migration_last_scrape_error` | 게이지 | 마지막 SmithDB 마이그레이션 스크레이프의 오류 상태. |
| `self_hosted_smithdb_migration_pod_up` | 게이지 | SmithDB 마이그레이션 파드의 가용성 상태. |
| `self_hosted_smithdb_migration_jobs` | 게이지 | 종류와 상태별 SmithDB 마이그레이션 잡(job). |
| `self_hosted_smithdb_migration_tasks` | 게이지 | 종류와 상태별 SmithDB 마이그레이션 작업(task). |
| `self_hosted_smithdb_migration_run_tasks_completed` | 카운터 | 완료된 SmithDB 실행 마이그레이션 작업. |
| `self_hosted_smithdb_migration_run_task_planned_rows_migrated` | 카운터 | 완료된 SmithDB 실행 마이그레이션 작업의 계획된 행. |
| `self_hosted_smithdb_migration_sys_jemalloc_resident_bytes` | 게이지 | 마이그레이션 파드에서 물리적으로 상주하는 jemalloc 페이지의 바이트. |
| `self_hosted_smithdb_migration_sys_jemalloc_allocated_bytes` | 게이지 | 마이그레이션 파드에서 jemalloc이 할당한 바이트. |
| `self_hosted_smithdb_migration_sys_jemalloc_active_bytes` | 게이지 | 마이그레이션 파드의 활성 jemalloc 페이지 바이트. |
| `self_hosted_smithdb_migration_object_store_ops` | 카운터 | 저장소 유형, 작업, 결과별 마이그레이션 객체 저장소 작업. |
| `self_hosted_smithdb_migration_object_store_transfer_bytes` | 카운터 | 저장소 유형, 작업, 결과별로 전송된 마이그레이션 객체 저장소 바이트. |
| `self_hosted_smithdb_migration_vortex_files_written` | 카운터 | 파일 유형별로 마이그레이션이 쓴 Vortex 파일. |
| `self_hosted_smithdb_migration_vortex_file_bytes_written` | 카운터 | 파일 유형별로 마이그레이션이 쓴 Vortex 파일 바이트. |

### PostgreSQL

| 지표 | 유형 | 도입 버전 | 설명 |
| --- | --- | --- | --- |
| `self_hosted_pg_up` | 게이지 |  | PostgreSQL 인스턴스의 가용성 상태. |
| `self_hosted_pg_last_scrape_duration_seconds` | 게이지 |  | 마지막 스크레이프 작업의 지속 시간. |
| `self_hosted_pg_last_scrape_error` | 게이지 |  | 마지막 스크레이프의 오류 상태. |
| `self_hosted_pg_scrape_collector_success` | 게이지 |  | 수집기 스크레이프의 성공 여부. |
| `self_hosted_pg_static` | 게이지 |  | postgres가 보고한 버전 문자열. |
| `self_hosted_pg_settings_max_connections` | 게이지 |  | 구성된 최대 연결 수. |
| `self_hosted_pg_stat_activity_count` | 게이지 |  | 이 상태에 있는 연결 수. |
| `self_hosted_pg_stat_database_blks_hit` | 카운터 |  | 버퍼 캐시 적중 수. |
| `self_hosted_pg_stat_database_blks_read` | 카운터 |  | 읽은 디스크 블록 수. |
| `self_hosted_pg_wal_size_bytes` | 게이지 |  | WAL 세그먼트의 크기. 데이터베이스 역할에 `pg_ls_waldir()`에 대한 `EXECUTE` 권한이 필요합니다. |
| `self_hosted_pg_database_connection_limit` | 게이지 |  | 데이터베이스에 설정된 연결 제한. |
| `self_hosted_pg_database_size_bytes` | 게이지 |  | 데이터베이스가 사용하는 디스크 공간. |
| `self_hosted_pg_stat_database_deadlocks` | 카운터 |  | 감지된 교착 상태 수. |
| `self_hosted_pg_locks_count` | 게이지 |  | 잠금 수. |
| `self_hosted_pg_stat_database_xact_commit` | 카운터 |  | 커밋된 트랜잭션 수. |
| `self_hosted_pg_stat_database_xact_rollback` | 카운터 |  | 롤백된 트랜잭션 수. |
| `self_hosted_pg_stat_database_conflicts` | 카운터 |  | 데이터베이스 충돌 수. |
| `self_hosted_pg_settings_track_io_timing` | 게이지 | v0.19 | `track_io_timing`이 켜져 있는지 여부. 꺼져 있으면 I/O 시간 지표는 0입니다. |
| `self_hosted_pg_stat_database_temp_files` | 카운터 | v0.19 | 쿼리가 만든 임시 파일 수. |
| `self_hosted_pg_stat_database_temp_bytes` | 카운터 | v0.19 | 쿼리가 임시 파일에 쓴 바이트. |
| `self_hosted_pg_stat_database_blk_read_time_seconds` | 카운터 | v0.19 | 데이터 파일 블록을 읽는 데 걸린 시간. |
| `self_hosted_pg_stat_database_blk_write_time_seconds` | 카운터 | v0.19 | 데이터 파일 블록을 쓰는 데 걸린 시간. |
| `self_hosted_pg_stat_io_reads` | 카운터 | v0.19 | 서버 전체의 읽기 작업. PostgreSQL 16 이상이 필요합니다. |
| `self_hosted_pg_stat_io_writes` | 카운터 | v0.19 | 서버 전체의 쓰기 작업. PostgreSQL 16 이상이 필요합니다. |
| `self_hosted_pg_stat_io_extends` | 카운터 | v0.19 | 서버 전체의 릴레이션 확장 작업. PostgreSQL 16 이상이 필요합니다. |
| `self_hosted_pg_stat_io_read_time_seconds` | 카운터 | v0.19 | 읽기 작업에 걸린 시간. PostgreSQL 16 이상이 필요합니다. |
| `self_hosted_pg_stat_io_write_time_seconds` | 카운터 | v0.19 | 쓰기 작업에 걸린 시간. PostgreSQL 16 이상이 필요합니다. |
| `self_hosted_pg_stat_wal_bytes` | 카운터 | v0.19 | 생성된 WAL 바이트. PostgreSQL 14 이상이 필요합니다. |
| `self_hosted_pg_oldest_transaction_age_seconds` | 게이지 | v0.19 | 가장 오래된 열린 트랜잭션의 나이. |
| `self_hosted_pg_idle_in_transaction_max_age_seconds` | 게이지 | v0.19 | 연결이 트랜잭션 안에서 유휴 상태였던 가장 긴 시간. |
| `self_hosted_pg_active_sessions` | 게이지 | v0.19 | 대기 이벤트 유형별 활성 세션. `CPU`는 대기 이벤트 없이 실행 중이라는 뜻입니다. |
| `self_hosted_pg_xid_age` | 게이지 | v0.19 | 서버의 모든 데이터베이스에서 가장 높은 고정(frozen) 트랜잭션 ID 나이. |
| `self_hosted_pg_replication_lag_seconds` | 게이지 | v0.19 | 대기 서버의 복제 재생 지연, 또는 기본 서버에서 보고된 가장 큰 복제본 지연. 기본 서버는 데이터베이스 역할이 연결된 복제본에서 null이 아닌 재생 지연을 읽을 수 있을 때만 이 지표를 보냅니다. 슈퍼유저와, `pg_monitor`를 포함해 `pg_read_all_stats` 권한이 있는 역할은 모든 복제 세션의 재생 지연을 읽을 수 있습니다. |

### Redis

LangSmith는 큐용 Redis 인스턴스에서 다음 지표를 수집합니다.

| 지표 | 유형 | 설명 |
| --- | --- | --- |
| `self_hosted_redis_up` | 게이지 | Redis 인스턴스의 가용성 상태. |
| `self_hosted_redis_last_scrape_duration_seconds` | 게이지 | 마지막 스크레이프 작업의 지속 시간. |
| `self_hosted_redis_last_ping_duration_seconds` | 게이지 | 마지막 Redis 핑의 지속 시간. |
| `self_hosted_redis_last_scrape_error` | 게이지 | 마지막 스크레이프의 오류 상태. |
| `self_hosted_redis_keyspace_hits_total` | 카운터 | 키스페이스 적중의 총수. |
| `self_hosted_redis_keyspace_misses_total` | 카운터 | 키스페이스 미적중의 총수. |
| `self_hosted_redis_evicted_keys_total` | 카운터 | 제거된 키의 총수. |
| `self_hosted_redis_evicted_clients_total` | 카운터 | 퇴출된 클라이언트의 총수. |
| `self_hosted_redis_errors_total` | 카운터 | 발생한 오류의 총수. |
| `self_hosted_redis_commands_failed_calls_total` | 카운터 | 실패한 명령 호출의 총수. |
| `self_hosted_redis_commands_rejected_calls_total` | 카운터 | 거부된 명령 호출의 총수. |
| `self_hosted_redis_uptime_in_seconds` | 게이지 | Redis 서버 가동 시간(초). |
| `self_hosted_redis_commands_processed_total` | 카운터 | 처리된 명령의 총수. |
| `self_hosted_redis_instance_info` | 게이지 | Redis 인스턴스 정보. |
| `self_hosted_redis_blocked_clients` | 게이지 | 작업에서 차단된 클라이언트 수. |
| `self_hosted_redis_connected_clients` | 게이지 | 현재 연결된 클라이언트 수. |
| `self_hosted_redis_max_clients` | 게이지 | 허용되는 최대 클라이언트 수. |
| `self_hosted_redis_db_keys` | 게이지 | 데이터베이스의 키 수. |
| `self_hosted_redis_memory_used_bytes` | 게이지 | 현재 메모리 사용량(바이트). |
| `self_hosted_redis_memory_used_rss_bytes` | 게이지 | RSS 메모리 사용량(바이트). |
| `self_hosted_redis_memory_max_bytes` | 게이지 | 최대 메모리 사용량(바이트). |
| `self_hosted_redis_cpu_sys_seconds_total` | 카운터 | Redis가 사용한 총 시스템 CPU 시간. |
| `self_hosted_redis_cpu_user_seconds_total` | 카운터 | Redis가 사용한 총 사용자 CPU 시간. |
| `self_hosted_redis_cpu_sys_main_thread_seconds_total` | 카운터 | 메인 스레드가 사용한 시스템 CPU 시간. |
| `self_hosted_redis_cpu_user_main_thread_seconds_total` | 카운터 | 메인 스레드가 사용한 사용자 CPU 시간. |

### ClickHouse

LangSmith는 `clickhouse.enabled`가 `true`일 때 다음 지표를 수집합니다.

| 지표 | 유형 | 설명 |
| --- | --- | --- |
| `self_hosted_clickhouse_up` | 게이지 | ClickHouse 인스턴스의 가용성 상태. |
| `self_hosted_clickhouse_last_scrape_duration_seconds` | 게이지 | 마지막 스크레이프 작업의 지속 시간. |
| `self_hosted_clickhouse_last_scrape_error` | 게이지 | 마지막 스크레이프의 오류 상태. |
| `self_hosted_clickhouseasyncmetrics_uptime` | 게이지 | ClickHouse 서버 가동 시간. |
| `self_hosted_clickhousemetrics_versioninteger` | 게이지 | 정수로 나타낸 ClickHouse 버전. |
| `self_hosted_clickhouseasyncmetrics_numberoftables` | 게이지 | 테이블의 총수. |
| `self_hosted_clickhouseprofileevents_query` | 카운터 | 실행된 쿼리의 총수. |
| `self_hosted_clickhouseprofileevents_selectquery` | 카운터 | SELECT 쿼리 수. |
| `self_hosted_clickhouseprofileevents_insertquery` | 카운터 | INSERT 쿼리 수. |
| `self_hosted_clickhouseprofileevents_failedselectquery` | 카운터 | 실패한 SELECT 쿼리 수. |
| `self_hosted_clickhouseprofileevents_failedinsertquery` | 카운터 | 실패한 INSERT 쿼리 수. |
| `self_hosted_clickhouseprofileevents_failedquery` | 카운터 | 실패한 쿼리의 총수. |
| `self_hosted_clickhousemetrics_tcpconnection` | 게이지 | 활성 TCP 연결 수. |
| `self_hosted_clickhousemetrics_httpconnection` | 게이지 | 활성 HTTP 연결 수. |
| `self_hosted_clickhouseprofileevents_insertedrows` | 카운터 | 삽입된 행의 총수. |
| `self_hosted_clickhouseprofileevents_insertedbytes` | 카운터 | 삽입된 총 바이트. |
| `self_hosted_clickhouseprofileevents_rejectedinserts` | 카운터 | 거부된 삽입 작업 수. |
| `self_hosted_clickhouseprofileevents_delayedinserts` | 카운터 | 지연된 삽입 작업 수. |
| `self_hosted_clickhouseprofileevents_readbufferfromfiledescriptorreadfailed` | 카운터 | 실패한 파일 디스크립터 읽기. |
| `self_hosted_clickhousemetrics_diskspacereservedformerge` | 게이지 | 병합 작업을 위해 예약된 디스크 공간. |
| `self_hosted_clickhouseprofileevents_merge` | 카운터 | 병합 작업 수. |
| `self_hosted_clickhouseprofileevents_mergedrows` | 카운터 | 병합된 행 수. |
| `self_hosted_clickhouseprofileevents_mergeduncompressedbytes` | 카운터 | 병합된 비압축 바이트. |
| `self_hosted_clickhouseprofileevents_mergeexecutemilliseconds` | 카운터 | 병합 실행에 걸린 시간. |
| `self_hosted_clickhouseprofileevents_querymemorylimitexceeded` | 카운터 | 메모리 제한을 초과한 쿼리. |
| `self_hosted_clickhouseprofileevents_querytimemicroseconds` | 카운터 | 총 쿼리 실행 시간(마이크로초). |
| `self_hosted_clickhouseprofileevents_insertquerytimemicroseconds` | 카운터 | INSERT 쿼리 실행 시간(마이크로초). |
| `self_hosted_clickhouseprofileevents_selectquerytimemicroseconds` | 카운터 | SELECT 쿼리 실행 시간(마이크로초). |
| `self_hosted_clickhouseprofileevents_selectedparts` | 카운터 | 선택된 데이터 파트 수. |
| `self_hosted_clickhouseprofileevents_selectedbytes` | 카운터 | 선택된 바이트 수. |
| `self_hosted_clickhousemetrics_partstemporary` | 게이지 | 임시 데이터 파트 수. |
| `self_hosted_clickhousemetrics_partsoutdated` | 게이지 | 오래된 데이터 파트 수. |
| `self_hosted_clickhousemetrics_partsactive` | 게이지 | 활성 데이터 파트 수. |
| `self_hosted_clickhousemetrics_memorytracking` | 게이지 | ClickHouse 서버가 할당한 메모리(바이트). |
| `self_hosted_clickhouseasyncmetrics_maxpartcountforpartition` | 게이지 | 한 파티션의 활성 파트 수 중 가장 큰 값. 이 값이 커지면 ClickHouse가 삽입을 스로틀링하다가 거부합니다. |
| `self_hosted_clickhouseasyncmetrics_disktotal_default` | 게이지 | 기본 디스크의 전체 크기(바이트). |
| `self_hosted_clickhouseasyncmetrics_diskused_default` | 게이지 | 기본 디스크에서 사용된 공간(바이트). |
| `self_hosted_clickhouseasyncmetrics_diskavailable_default` | 게이지 | 기본 디스크에서 사용 가능한 공간(바이트). |
| `self_hosted_clickhouseasyncmetrics_cgroupmemoryused` | 게이지 | ClickHouse 컨테이너의 cgroup이 사용하는 메모리(바이트). |
| `self_hosted_clickhouseasyncmetrics_cgroupmemorytotal` | 게이지 | ClickHouse 컨테이너 cgroup의 메모리 제한(바이트). |
| `self_hosted_clickhouseasyncmetrics_osmemorytotal` | 게이지 | 호스트의 전체 메모리(바이트). |
| `self_hosted_clickhouseasyncmetrics_replicasmaxqueuesize` | 게이지 | 복제된 테이블 중 가장 큰 복제 큐. |
| `self_hosted_clickhouseasyncmetrics_replicasmaxabsolutedelay` | 게이지 | 복제된 테이블 중 가장 큰 복제 지연(초). |
