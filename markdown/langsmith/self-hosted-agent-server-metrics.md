<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-agent-server-metrics | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 지표

Agent Server UI 지표, 내부 지표, Datadog 내보내기를 포함한 셀프 호스팅 배포의 Agent Server OpenTelemetry 지표 레퍼런스입니다.

[Agent Server](agent-server.md)는 OpenTelemetry(OTel) 클라이언트로 지표를 내보냅니다. 지표 이름에는 기본적으로 `lg_api_` 접두사가 붙습니다(`METRIC_PREFIX`로 재정의).

셀프 호스팅 배포에서는 이 페이지를 사용해 스크레이프 또는 푸시 백엔드를 고르고, 필요한 지표 세트를 활성화하고, 대시보드나 알림을 만들 때 Prometheus 이름을 찾아보세요.

## 지표 백엔드

Agent Server는 지표를 두 세트로 나눕니다.

- **Agent Server UI 지표**: LangSmith Agent Server UI에 표시되며, 기본적으로 Agent Server Prometheus 스크레이프 엔드포인트(`GET /metrics`, `format=prometheus`)에 노출됩니다.
- **내부 지표**: LangChain 운영자가 사용하는 운영 및 디버깅 지표입니다. 구성하면 Datadog으로 전송됩니다. Prometheus에서는 직접 활성화할 때만 내부 지표가 나타납니다.

| 백엔드 | 지표 세트 | 활성화 방법 |
|---------|------------|--------|
| **Prometheus**(`GET /metrics` 스크레이프) | 기본적으로 Agent Server UI 지표. 같은 엔드포인트에 내부 지표도 노출하려면 `EXPOSE_INTERNAL_METRICS_PROMETHEUS=true`를 설정하세요. | OTel Prometheus 익스포터가 설치되어 있으면 사용 가능 |
| **Datadog**(OTLP 푸시) | 내부 지표만 | `LSD_DD_API_KEY`(또는 `CUSTOM_LSD_DD_API_KEY`)를 설정합니다. 지표는 `https://{LSD_DD_ENDPOINT}/v1/metrics`로 푸시됩니다(기본 엔드포인트: `otlp.us5.datadoghq.com`). |

Prometheus와 Datadog은 동시에 실행할 수 있습니다. Datadog은 UI 지표를 뺀 내부 지표만 받으므로 UI 지표가 두 백엔드에 중복되지 않습니다.

## 지표 등급

각 지표에는 내부 지표를 기록할지 제어하는 등급이 할당됩니다.

| 등급 | 값 | 용도 |
|------|-------|---------|
| **CRITICAL** | `1` | 핵심 상태 및 실패 신호. `dev` / `dev_free` 배포를 포함해 내부 지표가 활성화되어 있으면 항상 기록됩니다. |
| **INFO** | `2` | 프로덕션 모니터링을 위한 운영 세부 정보. 프로덕션의 기본 상한입니다(`METRIC_MAX_EMITTING_TIER=2`). |
| **DEBUG** | `3` | 문제 해결을 위한 더 깊은 진단. `METRIC_MAX_EMITTING_TIER`를 높이지 않으면 생략됩니다. |
| **DEEP_DEBUG** | `4` | 상세한 진단. `METRIC_MAX_EMITTING_TIER`를 높이지 않으면 생략됩니다. |

`METRIC_MAX_EMITTING_TIER`를 내부 지표에서 기록하려는 가장 높은 등급으로 설정하세요. Agent Server UI 지표는 이 설정을 무시하고 항상 내보냅니다.

## 내보내기 구성하기

### Prometheus

Agent Server UI 지표를 스크레이프하려면 다음과 같이 하세요.

1. Prometheus 수집기가 Agent Server `/metrics` 엔드포인트(예: `https://<agent-server-host>/metrics`)를 가리키게 합니다.
2. 기본 쿼리 매개변수 `format=prometheus`를 사용합니다(또는 생략합니다).

같은 엔드포인트에 내부 지표도 노출하려면 다음을 설정하세요.

```bash
EXPOSE_INTERNAL_METRICS_PROMETHEUS=true
```

### Datadog

Prometheus 대신(또는 Prometheus와 함께) Datadog으로 내부 지표를 푸시하려면 다음과 같이 하세요.

1. `LSD_DD_API_KEY`를 Datadog API 키로 설정합니다. 키가 있으면 `DATADOG_METRICS_ENABLED`가 자동으로 켜집니다.
2. 선택적으로 `LSD_DD_ENDPOINT`(기본값: `otlp.us5.datadoghq.com`)나 레거시 별칭 `CUSTOM_LSD_DD_API_KEY` / `CUSTOM_LSD_DD_ENDPOINT`를 설정합니다.

Datadog은 내부 지표만 받습니다. Prometheus나 Grafana의 Agent Server UI 지표를 위해 `/metrics`를 계속 스크레이프하세요.

## Agent Server UI 지표 {#deployment-ui-metrics}

이 지표에는 `lsd_web_metric=true`가 있습니다. 기본적으로 Prometheus `/metrics` 스크레이프에 나타나며 LangSmith Agent Server UI에 사용됩니다. 등급 값은 참고용이며, 이 지표는 `METRIC_MAX_EMITTING_TIER`와 관계없이 항상 내보냅니다.

| 이름 | 유형 | 등급 | 설명 |
|------|------|------|-------------|
| `lg_api_http_requests_total` | Counter | INFO | Agent Server에 대한 총 HTTP 요청 수. |
| `lg_api_http_requests_latency` | Histogram(밀리초) | INFO | HTTP 요청 지연 시간. |
| `lg_api_run_queue_wait_time_1st_attempt` | Histogram(밀리초) | INFO | 작업이 처음 처리되기 전에 큐에서 대기한 시간. |
| `lg_api_num_pending_runs` | Gauge | INFO | 현재 대기 중인 실행 수. Postgres 백엔드에서는 Go 코어가 출처이고, 인메모리 백엔드에서는 Python 수집기가 이 게이지를 내보냅니다. |
| `lg_api_num_running_runs` | Gauge | INFO | 현재 진행 중인 실행 수. 런타임 구분은 `lg_api_num_pending_runs`와 같습니다. |
| `lg_api_workers_max` | Gauge | CRITICAL | 최대 워커 용량. 인메모리 런타임에서는 Python 수집기가, Postgres에서는 Go 코어가 내보냅니다. |
| `lg_api_workers_active` | Gauge | CRITICAL | 현재 실행을 처리하고 있는 워커 수. |
| `lg_api_workers_available` | Gauge | CRITICAL | 새 실행을 받을 수 있는 워커 수. |
| `lg_api_pg_pool_max` | Gauge | CRITICAL | Postgres 연결 풀의 최대 크기. |
| `lg_api_pg_pool_size` | Gauge | CRITICAL | 현재 Postgres 풀이 관리하는 연결 수(유휴, 사용 중 또는 준비 중). |
| `lg_api_pg_pool_available` | Gauge | INFO | Postgres 풀의 유휴 연결 수. |
| `lg_api_pg_pool_requests_queued_total` | Counter | CRITICAL | 연결을 즉시 사용할 수 없어 큐에 들어간 Postgres 연결 요청 수. OTel Prometheus 익스포터는 카운터 이름에 `_total`을 붙입니다. |
| `lg_api_pg_pool_requests_errors_total` | Counter | CRITICAL | Postgres 연결 요청 오류 수(시간 초과, 큐 가득 참 및 비슷한 실패). |
| `lg_api_redis_pool_max` | Gauge | INFO | Redis 연결 풀의 최대 크기. |
| `lg_api_redis_pool_size` | Gauge | INFO | 현재 사용 중인 Redis 연결 수. |
| `lg_api_redis_pool_available` | Gauge | INFO | Redis 풀의 유휴 연결 수. |

## 내부 지표

이 지표에는 `lsd_web_metric=false`가 있습니다. 기본적으로 `LSD_DD_API_KEY`가 설정되어 있으면 Datadog으로 내보냅니다. Prometheus `/metrics` 스크레이프에 포함하려면 `EXPOSE_INTERNAL_METRICS_PROMETHEUS=true`를 설정하세요. `METRIC_MAX_EMITTING_TIER` 이하의 내부 지표는 기록되고, 그보다 높은 등급의 지표는 생략됩니다.

### 재암호화

| 이름 | 유형 | 등급 | 설명 |
|------|------|------|-------------|
| `lg_api_reencrypt_writeback_succeeded_counter` | Counter | INFO | 성공한 지연 재암호화 교체 쓰기 저장(writeback) 수. |
| `lg_api_reencrypt_writeback_cas_skipped_counter` | Counter | INFO | 동시 업데이트로 저장된 값이 변경되어 건너뛴 교체 쓰기 저장 수. |
| `lg_api_reencrypt_writeback_failed_counter` | Counter | INFO | 실패한 교체 쓰기 저장 수. 읽기는 계속 복호화된 데이터를 반환합니다. |

세 지표 모두 `reencryption_table`과 `reencryption_column` 속성을 포함합니다. 운영 지침은 [지연 재암호화 모니터링하기](custom-encryption.md#monitor-lazy-re-encryption)를 참고하세요.

### 실행 수명 주기

| 이름 | 유형 | 등급 | 설명 |
|------|------|------|-------------|
| `lg_api_run_attempt_started_counter` | Counter | CRITICAL | 시작된 실행 시도 수. |
| `lg_api_run_success_counter` | Counter | CRITICAL | 성공적으로 완료된 실행 수. |
| `lg_api_run_canceled_by_request_counter` | Counter | CRITICAL | 명시적인 취소 요청으로 취소된 실행 수. |
| `lg_api_run_failed_retriable_counter` | Counter | CRITICAL | 재시도할 수 있는 오류로 실패한 실행 수. |
| `lg_api_run_failed_after_retry_counter` | Counter | CRITICAL | 재시도를 모두 소진한 뒤 실패한 실행 수. |
| `lg_api_run_exceed_max_attempts_at_start_counter` | Counter | CRITICAL | 이미 최대 시도 횟수를 초과해 시작할 때 거부된 실행 수. |
| `lg_api_run_abandoned_by_shutdown_counter` | Counter | CRITICAL | 서버 종료 중 중단된 실행 수. |
| `lg_api_run_set_status_error_counter` | Counter | CRITICAL | 실행 상태를 업데이트하는 동안 발생한 오류 수. |
| `lg_api_failed_to_fetch_runs_counter` | Counter | CRITICAL | 큐에서 실행을 가져오지 못한 횟수. |
| `lg_api_run_execution_latency` | Histogram(밀리초) | INFO | 종단 간 실행 지연 시간. |
| `lg_api_run_queue_wait_time_retry_attempt` | Histogram(밀리초) | INFO | 재시도(첫 시도 이후)의 큐 대기 시간. |

### 스트리밍과 프로토콜 v2

| 이름 | 유형 | 등급 | 설명 |
|------|------|------|-------------|
| `lg_api_streaming_data_loss_counter` | Counter | CRITICAL | 스트리밍 데이터 손실 이벤트 수. |
| `lg_api_stream_publish_latency` | Histogram(밀리초) | INFO | 스트림 청크 게시 지연 시간. |
| `lg_api_stream_data_size_bytes` | Histogram | DEBUG | 게시된 스트림 페이로드의 크기(바이트). |
| `lg_api_protocol_v2_buffer_evicted_counter` | Counter | INFO | Event Streaming v2 재생 버퍼 제거 횟수. |
| `lg_api_protocol_v2_event_emitted_counter` | Counter | DEBUG | 내보낸 Event Streaming v2 이벤트 수. |
| `lg_api_protocol_v2_resume_gap_counter` | Counter | INFO | 재생 중 감지된 Event Streaming v2 재개 간극 수. |
| `lg_api_protocol_v2_transport_send_failure_counter` | Counter | INFO | Event Streaming v2 전송 실패 수. |
| `lg_api_protocol_v2_buffer_size` | Gauge | DEBUG | 실행별 현재 Event Streaming v2 재생 버퍼 점유량. 한도에 가까워지면 `LSD_PROTOCOL_V2_BUFFER_SIZE`를 조정하세요. |
| `lg_api_protocol_v2_replayed_events` | Histogram | DEBUG | Event Streaming v2 재연결 시 재생된 이벤트 수. |

### 서버와 인프라

| 이름 | 유형 | 등급 | 설명 |
|------|------|------|-------------|
| `lg_api_server_started_counter` | Counter | INFO | 서버 시작 이벤트 수. |
| `lg_api_server_requested_to_stop_counter` | Counter | INFO | 받은 정상 종료 요청 수. |
| `lg_api_server_stopped_counter` | Counter | INFO | 서버 중지 이벤트 수. |
| `lg_api_graph_recursion_limit_error_counter` | Counter | INFO | 그래프 재귀 한도 오류 수. |
| `lg_api_publish_queue_availability` | Gauge | CRITICAL | Redis 게시 큐 가용성 신호. |

## 함께 보기

- [셀프 호스팅 개요](deploy-to-self-hosted-overview.md)
- [확장을 위한 Agent Server 구성하기](agent-server-scale.md)
- [셀프 호스팅 배포 문제 해결](diagnostics-self-hosted.md)
- [Agent Server 변경 로그](https://docs.langchain.com/langsmith/agent-server-changelog)
