<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-alerts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 권장 SmithDB 알림

SmithDB를 사용하는 셀프 호스팅 LangSmith에서 실행 손실, 쓰기 실패, 쿼리 실패나 지연, 늦어진 컴팩션을 감지하는 알림을 설명합니다.

이 페이지는 셀프 호스팅 SmithDB를 위해 모니터링 플랫폼에 만들어야 할 알림을 나열합니다. LangSmith가 대신 만들어 주지는 않습니다. 이 알림은 프로덕션에서 영향이 가장 큰 문제인 실행 손실, 쓰기 실패, 쿼리 실패나 지연, 뒤처지는 컴팩션을 감지합니다.

시스템을 살펴볼 때는 [대시보드](self-host-observability-dashboards.md)를 사용하세요. 언제 살펴봐야 하는지 알려면 이 알림을 사용하세요. 각 알림에는 모니터링 플랫폼에 설정할 지표와 조건이 나와 있습니다. 각 지표가 측정하는 내용은 [필수 SmithDB 지표](self-host-smithdb-metrics.md)를 참고하세요. 구성 요소와 용어는 [SmithDB 아키텍처](self-host-smithdb-architecture.md)를 참고하세요.

각 알림에는 심각도가 있습니다.

- **긴급**: 실행이 손실되거나 사용자가 지금 문제를 겪고 있습니다. 시간에 관계없이 대응하세요.
- **비긴급**: 성능이 떨어집니다. 영업일 기준 하루 안에 대응하세요.

대부분의 알림에는 경고 임계값과 위험 임계값이 있습니다. 심각도는 위험 임계값에 적용됩니다. 경고 임계값은 같은 문제에 대한 조기 신호를 제공합니다.

## 알림 요약

| 알림 | 심각도 | 발생 조건 |
|---|---|---|
| [1. 실행이 손실됨](#1-runs-are-lost) | 긴급 | 실행 작업의 마지막 시도가 실패하거나 Redis가 키를 제거합니다. |
| [2. 피드백이 손실됨](#2-feedback-is-lost) | 긴급 | 피드백 작업의 마지막 시도가 실패합니다. |
| [3. 수집 백로그가 오래됨](#3-the-ingestion-backlog-gets-old) | 긴급 | 가장 오래된 대기 작업이 30분보다 오래되었거나 1,000개가 넘는 작업이 재시도를 기다립니다. |
| [4. Redis가 거의 가득 참](#4-redis-is-almost-full) | 긴급 | Redis 메모리가 한도의 90%를 넘습니다. |
| [5. 쓰기가 실패함](#5-writes-fail) | 긴급 | 15분 동안 쓰기의 5% 넘게 실패합니다. |
| [6. 쿼리가 실패함](#6-queries-fail) | 긴급 | 15분 동안 한 풀에 대한 쿼리의 10% 넘게 실패합니다. |
| [7. 메타스토어가 포화됨](#7-the-metastore-is-saturated) | 긴급 | 연결이 90%를 넘거나, CPU가 80%를 넘거나, 스토리지가 거의 가득 찼습니다. |
| [8. 쓰기가 느림](#8-writes-are-slow) | 비긴급 | 15분 동안 쓰기에 2초(중앙값) 넘게 걸립니다. |
| [9. 쿼리가 느림](#9-queries-are-slow) | 비긴급 | 15분 동안 한 풀의 p95 지연 시간이 20초를 넘습니다. |
| [10. 컴팩션이 뒤처짐](#10-compaction-falls-behind) | 비긴급 | 2시간 동안 1,000개가 넘는 작업이 기다립니다. |
| [11. 컴팩션이 중지되거나 실패함](#11-compaction-stops-or-fails) | 비긴급 | 30분 동안 작업이 기다리지만 실행되는 작업이 없거나, 한 종류의 작업 대부분이 실패합니다. |
| [12. 구성 요소에 파드가 없음](#12-a-component-has-no-pods) | 긴급 | 10분 동안 SmithDB 구성 요소에 사용 가능한 파드가 없습니다. |
| [13. 파드가 자주 재시작됨](#13-pods-restart-often) | 비긴급 | SmithDB 또는 수집 큐 파드가 30분 안에 3번 이상 재시작됩니다. |
| [14. SmithDB 패닉](#14-smithdb-panics) | 비긴급 | 15분 안에 한 구성 요소에서 3개가 넘는 패닉이 발생합니다. |

## 알림을 만들기 전에

SmithDB, LangSmith 수집, 인프라 지표와 SmithDB 로그를 수집하세요. [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md)를 참고하세요.

이 페이지는 SmithDB와 LangSmith가 노출하는 지표와 레이블 이름을 사용합니다. 모니터링 플랫폼이 여기에 접두사나 접미사를 추가하거나 레이블 값을 소문자로 바꿀 수 있습니다. 각 조건에서 자신의 설치에 속한 파드만 선택하세요. SmithDB Deployment나 파드를 선택하려면 이름이 `smithdb`로 시작하는지가 아니라 이를 포함하는지를 기준으로 일치시키세요. 자세한 내용은 [지표와 레이블 이름](self-host-smithdb-metrics.md#metric-and-label-names)을 참고하세요.

각 조건에는 기간(window)이 있습니다. 개수나 개수로 계산한 백분율에는 기간 내 합계를 사용하세요. 다른 값의 경우 최댓값이나 평균처럼 기간 내에서 어떤 값을 사용할지 조건에 나와 있습니다. 일부 조건은 기간 내의 모든 값에 대해 참이어야 합니다.

이 페이지의 임계값은 시작 값입니다. 백분율(알림 5, 6, 11)은 대부분의 설치에서 비슷합니다. 알림 10 같은 개수는 처리량에 따라 달라집니다.

## 수집 알림

LangSmith 플랫폼 백엔드는 새 실행을 각각 Redis에 넣습니다. 그런 다음 수집 큐 워커가 실행을 SmithDB에 씁니다. LangSmith는 기본적으로 6시간이 지나면 Redis의 실행 데이터를 삭제합니다. Helm 값 `config.settings.redisRunsExpirySeconds`가 이 시간을 설정합니다. 이 섹션의 알림은 실행이 이 시간 안에 SmithDB에 도달하는지 확인합니다.

### 1. 실행이 손실됨

**긴급**

**감지 대상**: LangSmith가 받아들였지만 저장하지 않은 실행입니다. 알림 1과 2는 데이터가 손실된 뒤에 발생하는 유일한 알림입니다. 다른 모든 알림은 그 전에 발생합니다. 원인은 두 가지입니다.

- 실행 작업의 마지막 시도가 실패했습니다. 해당 실행은 손실됩니다.
- Redis의 메모리가 부족해 키를 제거했습니다. Redis에는 실행이 아닌 키도 있으므로 이는 손실 가능성입니다. 키 제거는 실행 손실에 가장 가까운 경고입니다.

**조건**: 이 알림에는 두 가지 조건이 있습니다. 조건마다 알림을 하나씩 만드세요. 실패 수는 첫 실패 이후에만 존재하므로 지표가 없을 때는 알림을 보내지 마세요.

- 마지막 시도 실패: 실행 작업에 대한 `attempt="12"`의 [`langsmith_ingest_task_failures_total`](self-host-smithdb-metrics.md#langsmith_ingest_task_failures_total)이 15분 안에 증가하면 위험입니다. 실행 작업의 `task` 레이블은 `persist_run_or_parent`, `persist_batched_runs`, `upgrade_batched_runs`, `otel_rootless_topology`입니다. LangSmith는 이 작업을 12번 다시 시도합니다. 첫 시도는 `attempt="0"`이므로 `attempt="12"`가 마지막 시도입니다.
- 키 제거: [Redis에서 제거된 키](self-host-smithdb-metrics.md#redis-evicted-keys)(`INFO stats`의 `evicted_keys`)가 5분 안에 증가하면 위험입니다.

Redis가 키를 제거하면 메모리를 늘리세요. 실행 작업의 마지막 시도가 실패하면 약 2.5시간 동안 SmithDB 쓰기가 실패한 것입니다. 원인을 찾으려면 [SmithDB 쓰기가 실패하거나 느림](self-host-smithdb-common-issues.md#writes-to-smithdb-fail-or-are-slow)을 참고하세요.

### 2. 피드백이 손실됨

**긴급**

**감지 대상**: LangSmith가 받아들였지만 저장하지 않은 피드백입니다. 피드백 작업의 마지막 시도가 실패해 피드백이 손실됩니다. 시도 횟수는 피드백 작업의 유형에 따라 다릅니다.

**조건**: 다음 작업 중 하나에 대해 [`langsmith_ingest_task_failures_total`](self-host-smithdb-metrics.md#langsmith_ingest_task_failures_total)이 15분 안에 증가하면 위험입니다.

- `attempt="12"`인 `task="persist_batched_feedbacks"`.
- `attempt="25"`인 `task="smithdb_feedback_mutation"` 또는 `task="coalesced_smithdb_feedbacks"`.

`persist_batched_feedbacks`는 피드백의 실행이 아직 수집되지 않은 동안에는 실패를 집계하지 않습니다. 이 이유로 마지막 시도가 실패하면 피드백은 손실되지만 실패 수는 증가하지 않습니다. 따라서 `attempt="11"`인 `task="persist_batched_feedbacks"`에 대한 경고도 만드세요. 이 시도에서의 실패는 이 작업이 피드백을 잃기 전의 마지막 신호인 경우가 많습니다.

실패 수는 첫 실패 이후에만 존재하므로 지표가 없을 때는 알림을 보내지 마세요.

피드백 쓰기는 쿼리 파드에서 실행되거나, 활성화한 경우 `mutations` 풀에서 실행됩니다. 원인을 찾으려면 [한 종류의 쿼리 부하가 다른 쿼리를 느리게 함](self-host-smithdb-common-issues.md#one-kind-of-query-load-slows-down-other-queries)을 참고하세요.

### 3. 수집 백로그가 오래됨

**긴급**

**감지 대상**: 실행이 SmithDB에 도달하기 전에 Redis에서 너무 오래 기다립니다. 새 트레이스가 UI에 늦게 나타나고, 실행이 LangSmith가 삭제하는 시점에 점점 가까워집니다.

가장 오래된 대기 작업의 나이는 수집이 따라가지 못한다는 첫 신호입니다. 하지만 재시도할 때마다 나이가 다시 시작되므로, 쓰기가 실패하고 실행이 삭제 시점에 가까워지는 동안에도 낮게 유지될 수 있습니다. 재시도 수는 연결을 차단하는 프록시처럼 SmithDB에 도달하지 않는 실패를 포함해 이런 경우를 감지합니다. 나이는 LangSmith가 실행을 삭제하기까지 남은 시간을 보여 주지 않습니다. 6시간에 가까워질 때까지 기다리지 마세요.

**조건**: 이 알림에는 두 가지 조건이 있습니다. 조건마다 알림을 하나씩 만드세요.

- 대기 나이: `queue` 레이블이 `ingestion`으로 시작하는 큐의 [`langsmith_asynq_queue_latency_seconds`](self-host-smithdb-metrics.md#langsmith_asynq_queue_latency_seconds). 이 큐들의 최댓값을 사용하세요. 경고: 600초(10분) 초과. 위험: 1,800초(30분) 초과. 기간: 10분. 기간 내 최댓값을 사용하세요.
- 재시도: [`langsmith_asynq_ingestion_queue_retry`](self-host-smithdb-metrics.md#langsmith_asynq_ingestion_queue_retry). 각 파드가 같은 값을 보고하므로 파드 전체의 최댓값을 사용하세요. 경고: 100 초과. 위험: 1,000 초과. 기간: 30분. 기간 내 모든 값이 임계값보다 높아야 합니다.

원인을 찾으려면 [LangSmith 수집이 뒤처짐](self-host-smithdb-common-issues.md#find-the-cause-of-the-backlog)을 참고하세요.

### 4. Redis가 거의 가득 참

**긴급**

**감지 대상**: Redis 메모리가 `maxmemory`에 가깝습니다. Redis는 수집 큐와 6시간 분량의 실행 데이터를 보관하므로 백로그가 생기면 가득 찹니다. 한도에서 일어나는 일은 `maxmemory-policy`에 따라 다릅니다. `volatile-lru`에서는 Redis가 실행 데이터처럼 만료 시간이 있는 키를 제거하며 실행이 손실될 수 있습니다(알림 [1](#1-runs-are-lost)). `noeviction`에서는 Redis가 대신 새 쓰기를 거부하며, `evicted_keys`가 증가하지 않은 채 수집이 실패합니다. 이 알림은 아직 메모리를 추가할 시간이 있을 때 발생합니다.

**조건**: `maxmemory`에 대한 백분율로 나타낸 노드별 [Redis 메모리](self-host-smithdb-metrics.md#redis-memory) 사용량. 관리형 Redis 서비스는 보통 이 백분율을 직접 보고합니다. 경고: 80% 초과. 위험: 90% 초과. 기간: 10분. 기간 내 최댓값을 사용하세요.

원인을 찾으려면 [LangSmith 수집이 뒤처짐](self-host-smithdb-common-issues.md#find-the-cause-of-the-backlog)을 참고하세요. 백로그가 없으면 Redis의 메모리를 늘리세요.

## 쓰기와 쿼리 알림

SmithDB 수집은 실행을 객체 스토리지에 세그먼트로 씁니다. 각 세그먼트의 메타데이터는 PostgreSQL 데이터베이스인 메타스토어에 기록합니다. 쿼리 풀은 UI, API, 자동화를 위해 세그먼트를 읽습니다. 기본 `query` 풀이 있고, `stats-query`처럼 활성화한 [전용 쿼리 서비스](self-host-smithdb-scale.md#dedicated-query-services)마다 풀이 하나씩 있습니다. 각 풀은 별도의 Deployment이며 독립적으로 확장됩니다. 자세한 내용은 [SmithDB가 데이터를 처리하는 방식](self-host-smithdb-data-paths.md)을 참고하세요.

### 5. 쓰기가 실패함

**긴급**

**감지 대상**: 수집 큐 워커에서 SmithDB로의 쓰기가 실패합니다. LangSmith는 실패한 쓰기를 Redis에서 다시 시도하므로, 처음에는 재시도가 생기고 나중에 실행이 손실됩니다. 보통 0.1% 미만의 쓰기가 실패합니다. 오류율이 지속되면 SmithDB가 데이터를 영속화할 수 없다는 뜻입니다.

**조건**: 이름에 `smithdb-ingestion`이 포함된 Deployment의 [수집 파드의 `server_requests_duration`](self-host-smithdb-metrics.md#server_requests_duration-on-ingestion-pods) 요청 수를 사용하세요. `type="grpc"`이고 `path`가 `/ingestion.IngestionService/`로 시작하는 요청만 집계하세요. `status` 레이블은 gRPC 코드이며 `0`이 성공입니다. 다른 `status`를 가진 요청을 전체 요청에 대한 백분율로 계산하세요. 기간: 15분.

- 경고: 1% 초과.
- 위험: 5% 초과이면서 실패한 요청이 최소 50개. 최소 개수를 두면 트래픽이 적을 때 알림이 발생하는 것을 막을 수 있습니다.

원인을 찾으려면 [SmithDB 쓰기가 실패하거나 느림](self-host-smithdb-common-issues.md#writes-to-smithdb-fail-or-are-slow)을 참고하세요.

### 6. 쿼리가 실패함

**긴급**

**감지 대상**: SmithDB 쿼리 풀에 대한 요청이 실패하거나, 타임아웃되거나, SmithDB가 이를 거부합니다. 사용자에게는 트레이스, 실행, 프로젝트 통계에서 오류나 빈 페이지가 보이고 자동화가 실패합니다. 조건은 어떤 유형의 부하가 실패하는지 보여 주도록 풀마다 적용됩니다.

**조건**: `path`가 `/query.QueryService/`로 시작하는 [쿼리 파드의 `server_requests_duration`](self-host-smithdb-metrics.md#server_requests_duration-on-query-pods) 요청 수를 사용하세요. 각 Deployment에 대해 실패한 요청을 전체 요청에 대한 백분율로 계산하세요. 경고: 5% 초과. 위험: 10% 초과. 기간: 15분.

다음 `status` 값은 실패입니다. `4`(타임아웃), `8`(거부됨), `2`, `13`, `error`(내부 오류), `14`(사용 불가), `15`(데이터 손실), `timeout`(서버 타임아웃). `1`과 `cancelled`는 보통 사용자가 페이지를 닫았다는 뜻이므로 집계하지 마세요. `3`(유효하지 않은 인수) 같은 클라이언트 오류도 집계하지 마세요.

트래픽이 적은 설치에서는 적은 수의 실패도 큰 백분율이 될 수 있습니다. 알림 상태가 너무 자주 바뀌면 알림 [5](#5-writes-fail)처럼 최소 개수를 추가하세요.

원인을 찾으려면 [느리거나 실패한 쿼리](self-host-smithdb-common-issues.md#find-the-cause-of-slow-or-failed-queries)를 참고하세요.

### 7. 메타스토어가 포화됨

**긴급**

**감지 대상**: SmithDB 메타스토어(PostgreSQL)의 연결, CPU, 스토리지가 충분하지 않습니다. 메타스토어가 느리면 수집, 쿼리, 컴팩션이 동시에 느려집니다. 연결이나 스토리지가 더 이상 없으면 쓰기가 실패합니다.

**조건**: 이 알림에는 세 가지 조건이 있습니다. 데이터베이스 모니터링이나 클라우드 제공자를 사용해([메타스토어 지표](self-host-smithdb-metrics.md#metastore-connections-cpu-and-storage)) 조건마다 알림을 하나씩 만드세요.

- 사용 중인 연결(`max_connections`에 대한 백분율). 경고: 80% 초과. 위험: 90% 초과. 기간: 5분. 기간 내 최댓값을 사용하세요.
- CPU 사용량. 경고: 60% 초과. 위험: 80% 초과. 기간: 15분. 기간 내 평균을 사용하세요.
- 스토리지 사용량. 위험: 85% 초과. 기간: 30분. 기간 내 최댓값을 사용하세요. 제공자가 남은 스토리지만 보고한다면 기간 내 최솟값을 사용하고, 볼륨 크기를 기준으로 임계값을 설정하세요. 예를 들면 남은 공간 10 GiB 미만입니다. Aurora와 AlloyDB의 스토리지가 자동으로 늘어난다면 이 조건을 사용하지 마세요.

원인을 찾으려면 [메타스토어 용량이 부족해짐](self-host-smithdb-common-issues.md#the-metastore-runs-out-of-capacity)을 참고하세요.

### 8. 쓰기가 느림

**비긴급**

**감지 대상**: SmithDB 수집이 새 실행을 저장하는 데 평소보다 오래 걸립니다. 배치 지연 시간은 실행이 SmithDB 수집에 도착한 때부터 SmithDB가 이를 객체 스토리지에 쓰고 세그먼트 메타데이터를 메타스토어에 기록할 때까지의 시간입니다. SmithDB는 실행을 쓰기 전에 모으므로 짧은 대기가 포함됩니다. 중앙값이 약 0.5~0.7초이면 정상입니다.

이 알림은 알림 [3](#3-the-ingestion-backlog-gets-old)과 [5](#5-writes-fail)의 조기 경고입니다. 쓰기가 느리면 수집 큐 워커가 기다리고, Redis 백로그가 늘어나고, 그다음 쓰기가 실패합니다.

**조건**: [`ingest_batch_latency`](self-host-smithdb-metrics.md#ingest_batch_latency)의 중앙값(p50). 경고: 1.6초 초과. 위험: 2초 초과. 기간: 15분. 기간 내 평균을 사용하세요.

원인을 찾으려면 [SmithDB 쓰기가 실패하거나 느림](self-host-smithdb-common-issues.md#writes-to-smithdb-fail-or-are-slow)을 참고하세요.

### 9. 쿼리가 느림

**비긴급**

**감지 대상**: 쿼리 풀에 대한 요청이 느립니다. UI의 페이지가 느리게 로드되고 타임아웃되는 요청이 늘어납니다. 보통 쿼리는 실패하기 전에 느려집니다(알림 [6](#6-queries-fail)). 원인은 늦어진 백그라운드 작업, 대개 컴팩션인 경우가 많으며 일찍 바로잡기가 더 쉽습니다.

**조건**: 각 Deployment에 대한 [쿼리 파드의 `server_requests_duration`](self-host-smithdb-metrics.md#server_requests_duration-on-query-pods)의 p95. 피드백 쓰기와 삭제(`/query.QueryService/IngestFeedback`과 `/query.QueryService/DeleteRuns`)를 제외하고 `path`가 `/query.QueryService/`로 시작하는 요청을 사용하세요. 경고: 10초 초과. 위험: 20초 초과. 기간: 15분. 기간 내 평균을 사용하세요.

원인을 찾으려면 [느리거나 실패한 쿼리](self-host-smithdb-common-issues.md#find-the-cause-of-slow-or-failed-queries)를 참고하세요.

## 컴팩션 알림

컴팩션은 수집에서 나온 많은 작은 세그먼트를 더 적고 큰 세그먼트로 병합합니다. 삭제와 보존 정책도 적용합니다. 컴팩션이 뒤처지면 각 쿼리가 더 많은 세그먼트를 읽어야 합니다.

### 10. 컴팩션이 뒤처짐

**비긴급**

**감지 대상**: 많은 컴팩션 작업이 오랫동안 기다립니다. 워커가 컴팩션 스케줄러의 계획보다 적은 일을 완료합니다. 예를 들어 대규모 삭제 뒤의 짧은 최고점은 흔합니다. 백로그가 몇 시간 동안 계속되면 쿼리가 날마다 느려지다가 실패하게 됩니다. 스토리지도 늘어납니다.

**조건**: 모든 작업 종류에 대해 합산한 `status="pending"`의 [`compaction_queue_job_count`](self-host-smithdb-metrics.md#compaction_queue_job_count). 위험: 작업 1,000개 초과. 이 값으로 시작한 다음 평소 일일 최고치의 3~5배로 설정하세요. 기간: 2시간. 기간 내 모든 값이 임계값보다 높아야 합니다.

컴팩션 워커가 최대 복제본 수에 도달했다면 최댓값을 늘리세요. 원인을 찾으려면 [늦어진 컴팩션](self-host-smithdb-common-issues.md#find-the-cause-of-late-compaction)을 참고하세요.

### 11. 컴팩션이 중지되거나 실패함

**비긴급**

**감지 대상**: 한 작업 종류 또는 전체에서 컴팩션이 진행되지 않습니다. 알림 [10](#10-compaction-falls-behind)은 큰 백로그가 생긴 뒤에만 발생합니다. 이 알림은 완전한 중지를 일찍 감지합니다. 한 작업 종류가 계속 실패하면 그 작업이 워커의 메모리에 비해 너무 큰 경우가 많습니다.

**조건**: 이 알림에는 두 가지 조건이 있습니다. 조건마다 알림을 하나씩 만드세요.

- 중지: `status="pending"`의 [`compaction_queue_job_count`](self-host-smithdb-metrics.md#compaction_queue_job_count)가 0보다 크고, 모든 워커에 대해 합산한 [`compaction_worker_running_tasks`](self-host-smithdb-metrics.md#compaction_worker_running_tasks)가 0이면 위험입니다. 실행 중인 작업을 보고하는 워커가 없으면 0을 사용하세요. 기간: 30분. 기간 내 모든 값에 대해 둘 다 참이어야 합니다.
- 실패: `_compaction`으로 끝나는 각 `job_kind`에 대해, `status="failure"`인 [`compaction_job_completion`](self-host-smithdb-metrics.md#compaction_job_completion) 수를 전체 작업 수에 대한 백분율로 나타낸 값. 경고: 20% 초과. 위험: 50% 초과. 기간: 1시간. 단발성 실패는 흔합니다. 정상적인 설치에서는 각 종류의 작업 중 2% 미만이 실패합니다.

원인을 찾으려면 [늦어진 컴팩션](self-host-smithdb-common-issues.md#find-the-cause-of-late-compaction)을 참고하세요.

## SmithDB 파드 알림

수집이나 쿼리 같은 각 SmithDB 구성 요소는 자체 Deployment로 실행됩니다. 이 알림은 사용 가능한 파드가 없는 구성 요소, 재시작되는 파드, SmithDB의 내부 오류를 감지합니다. 수집 큐 파드가 모든 실행을 SmithDB에 쓰므로 알림 13은 수집 큐 파드도 다룹니다.

### 12. 구성 요소에 파드가 없음

**긴급**

**감지 대상**: SmithDB Deployment에 사용 가능한 파드가 없습니다. 가능한 원인은 파드가 크래시되거나, Kubernetes가 스케줄링할 수 없거나, 준비 상태 확인에 실패하거나, Deployment의 복제본이 0인 경우입니다. 파드가 없는 구성 요소는 지표를 보내지 않으므로 그 지표를 사용하는 알림이 발생하지 않습니다. 예를 들어 쿼리 파드가 없으면 알림 6과 9는 데이터를 받지 못합니다. 컴팩션 스케줄러가 없으면 알림 10과 11은 데이터를 받지 못합니다.

**조건**: Kubernetes가 보고하는 각 SmithDB Deployment의 [사용 가능한 복제본](self-host-smithdb-metrics.md#available-replicas). 위험: 1 미만. 기간: 10분. 기간 내 모든 값이 임계값보다 낮아야 합니다. 지표가 없을 때도 알림을 보내세요. 의도적으로 복제본을 0으로 축소한 Deployment는 제외하세요. 예를 들어 SmithDB 마이그레이션을 Job 대신 Deployment로 실행한다면 이름에 `smithdb-migration`이 포함된 Deployment를 제외하세요.

원인을 찾으려면 [SmithDB 파드가 정상이 아님](self-host-smithdb-common-issues.md#smithdb-pods-are-not-healthy)을 참고하세요.

### 13. 파드가 자주 재시작됨

**비긴급**

**감지 대상**: SmithDB 파드나 수집 큐 파드가 여러 번 재시작됩니다. 보통 파드가 제한보다 많은 메모리를 사용한 경우(OOM 종료)입니다. 재시작하면 쓰기, 쿼리, 컴팩션 작업 등 진행 중인 일이 중단됩니다. 재시작은 구성 요소가 너무 작다는 첫 신호인 경우가 많습니다.

**조건**: Kubernetes가 보고하는 각 SmithDB 파드와 각 수집 큐 파드의 [컨테이너 재시작 횟수](self-host-smithdb-metrics.md#container-restarts) 증가량. 이름에 `ingest-queue`가 포함된 Deployment로 수집 큐 파드를 선택하세요. Kubernetes가 교체하는 파드가 새 재시작을 숨기지 않도록 증가만 집계하세요. 알림 [12](#12-a-component-has-no-pods)와 같은 Deployment를 제외하세요. 경고: 재시작 1회. 위험: 재시작 3회 이상. 기간: 30분.

원인을 찾으려면 [SmithDB 파드가 정상이 아님](self-host-smithdb-common-issues.md#smithdb-pods-are-not-healthy)을 참고하세요.

### 14. SmithDB 패닉

**비긴급**

**감지 대상**: SmithDB 구성 요소에 예상하지 못한 내부 오류(패닉)가 있습니다. 패닉은 항상 결함입니다. 발생한 위치에 따라 요청이 실패하거나, 백그라운드 작업이 중지되거나, 파드가 재시작됩니다. 파드가 재시작되지 않으면 지표에 패닉이 나타나지 않습니다. 따라서 이 알림은 지표 대신 SmithDB 로그를 사용하며, 이 로그가 도착하는 동안에만 작동합니다.

**조건**: 각 SmithDB Deployment에서 `backtrace` 필드가 있거나 `thread panicked`를 포함하는 SmithDB 로그 줄. JSON 로그에는 `backtrace` 필드가 있습니다. 일반 텍스트 로그에는 해당 텍스트가 있습니다. `Runtime dropped task without completing it` 메시지가 있는 줄은 집계하지 마세요. 이 메시지는 같은 파드의 다른 실패에 뒤따르므로 알림이 실패를 두 번 집계하게 됩니다. 경고: 패닉 1개. 위험: 패닉 3개 초과. 기간: 15분.

같은 구성 요소에서 사용자에게 미치는 영향을 찾으려면 알림 [5](#5-writes-fail), [6](#6-queries-fail), [13](#13-pods-restart-often)을 살펴보세요.

## 함께 보기

- [일반적인 SmithDB 문제 진단하기](self-host-smithdb-common-issues.md): 알림이나 보고된 문제의 원인을 찾는 방법과 변경할 사항.
- [필수 SmithDB 지표](self-host-smithdb-metrics.md): 각 지표가 측정하는 내용과 쿼리 방법.
- [Datadog 또는 Grafana로 셀프 호스팅 LangSmith 모니터링하기](self-host-observability-dashboards.md): 대시보드와 데이터 수집 방법.
- [SmithDB 관측 가능성 구성하기](self-host-smithdb-observability.md): 지표, 로그, 트레이스.
- [SmithDB가 데이터를 처리하는 방식](self-host-smithdb-data-paths.md): 쓰기, 읽기, 삭제, 컴팩션 경로.
- [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md): 계층, 오토스케일링, 전용 쿼리 서비스, 메타스토어 용량.
- [SmithDB 문제 해결하기](self-host-smithdb-troubleshooting.md): 인프라 문제와 지원팀에 문의하기 전에 수집할 내용.
