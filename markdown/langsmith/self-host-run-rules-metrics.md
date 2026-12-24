<!-- 원문: https://docs.langchain.com/langsmith/self-host-run-rules-metrics | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 필수 자동화 규칙 메트릭

셀프 호스팅 LangSmith에서 모니터링할 자동화 규칙 메트릭과 각 메트릭이 측정하는 내용, 사용 방법을 설명합니다.

`queue` 배포는 [자동화 규칙](rules.md)을 실행합니다. Prometheus 엔드포인트를 활성화하려면 Helm 값 `queue.deployment.extraEnv`에서 `SAQ_METRICS_PORT`를 `9090` 같은 양의 포트 번호로 설정하세요. 기본값은 `0`이며 엔드포인트를 비활성화합니다. Helm 차트는 `queue`용 Service를 만들지 않으므로, 수집기가 `queue` 파드의 해당 포트에서 `/metrics`를 직접 스크레이프하도록 구성하세요.

백엔드 API는 세 가지 큐 깊이 게이지를 자체 `/metrics`에서 제공합니다. 백엔드 엔드포인트와 일반 내보내기 구성은 [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](https://docs.langchain.com/langsmith/export-backend)를 참고하세요.

이름은 `/metrics`에 나타나는 그대로입니다. 수집기가 네임스페이스나 접두사를 추가한다면 그에 맞게 조정하세요. [텔레메트리 메트릭 목록](https://docs.langchain.com/langsmith/self-host-telemetry-metrics)은 같은 메트릭을 `self_hosted_` 접두사와 함께 보여 주며, 이는 인스턴스가 LangChain으로 내보내는 이름입니다.

탭으로 구성된 Datadog 및 Grafana 대시보드와 수집 요구 사항은 [Datadog 또는 Grafana로 셀프 호스팅 LangSmith 모니터링하기](self-host-observability-dashboards.md)를 참고하세요.

!!! note

    이 페이지는 규칙 워커가 내보내는 메트릭을 다룹니다. 인프라 모니터링에서 다음 신호도 모니터링하세요.

    - Kubernetes: `queue` 파드의 OOM 종료, 컨테이너 재시작, 한도 대비 CPU와 메모리.
    - Redis: 한도 대비 메모리 사용량과 제거된 키. 규칙 큐와 건너뛴 규칙의 북마크는 Redis에 있습니다.

## 스케줄러

스케줄러는 1분에 한 번씩 실행 시점이 된 규칙 기간(window)마다 작업 하나를 큐에 넣습니다. 세 가지 `langsmith_saq_queue_*` 게이지는 이 작업 수를 세며 `queue` 배포가 아니라 백엔드 API가 제공합니다. 모든 백엔드 파드는 전체 큐에 대해 같은 값을 보고합니다.

| 메트릭 | 설명 |
|---|---|
| [`langsmith_run_rules_bookmark_write_failures_total`](#langsmith_run_rules_bookmark_write_failures_total) | 건너뛴 규칙 북마크의 Redis 쓰기 실패 수. |
| [`langsmith_saq_queue_queued`](#langsmith_saq_queue_queued) | 워커를 기다리는 규칙 작업 수. |
| [`langsmith_saq_queue_active`](#langsmith_saq_queue_active) | 워커가 현재 실행 중인 규칙 작업 수. |
| [`langsmith_saq_queue_scheduled`](#langsmith_saq_queue_scheduled) | 나중 시점으로 예약된 규칙 작업 수. |

### `langsmith_run_rules_bookmark_write_failures_total`

*카운터*

건너뛴 규칙의 북마크를 쓸 때 실패한 Redis 파이프라인 수입니다. 실패 후 스케줄러는 해당 배치와 그 틱의 나머지 북마크를 대신 PostgreSQL에 쓰므로 규칙 진행 상황이 유지됩니다. 카운터는 스케줄러 틱당 최대 1씩 증가합니다. 비율이 0이 아니면 Redis에 문제가 있다는 뜻이며 PostgreSQL 쓰기가 늘어납니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

### `langsmith_saq_queue_queued`

*게이지*

워커를 기다리는 규칙 작업 수입니다. 트래픽이 안정적인데도 계속 늘어나면 규칙 워커가 따라가지 못한다는 첫 신호입니다. `langsmith_run_rules_window_lag_seconds`로 확인한 다음 `queue` 복제본을 추가하세요.

쿼리: `queue_name="rules"`로 필터링하세요. 합계가 아니라 파드 전체의 최댓값을 사용하세요.

### `langsmith_saq_queue_active`

*게이지*

워커가 현재 실행 중인 규칙 작업 수입니다.

쿼리: `queue_name="rules"`로 필터링하세요. 합계가 아니라 파드 전체의 최댓값을 사용하세요.

### `langsmith_saq_queue_scheduled`

*게이지*

나중 시점으로 예약된 규칙 작업 수입니다.

쿼리: `queue_name="rules"`로 필터링하세요. 합계가 아니라 파드 전체의 최댓값을 사용하세요.

## 워커

시도(attempt)는 기간의 일부나 전체에 규칙을 적용하는 작업 하나입니다. 기간 하나에 여러 작업이 필요할 수 있으며, 각 재시도는 별도의 시도로 집계됩니다. 아래 메트릭은 기간 지연과 단위 픽업 지연 시간부터 동작 결과와 전체 결과까지 시도를 따라갑니다. `applier_*` 메트릭은 각 시도 중에 실행되는 동작을 설명합니다. 각 메트릭이 선언하는 레이블은 [레이블](#labels)을 참고하세요.

| 메트릭 | 설명 |
|---|---|
| [`langsmith_run_rules_window_lag_seconds`](#langsmith_run_rules_window_lag_seconds) | 기간의 끝부터 라이브 시도 시작까지의 시간. |
| [`langsmith_run_rules_run_pickup_latency_seconds`](#langsmith_run_rules_run_pickup_latency_seconds) | 실행, 스레드, 궤적이 처리 대상이 된 시점부터 규칙이 이를 가져갈 때까지의 시간. |
| [`langsmith_run_rules_applier_runs_processed_total`](#langsmith_run_rules_applier_runs_processed_total) | 동작별로 전달받은 단위 수. |
| [`langsmith_run_rules_applier_run_outcomes_total`](#langsmith_run_rules_applier_run_outcomes_total) | 동작별로 결과가 반환된 단위마다 하나씩, 성공 또는 오류로 구분. |
| [`langsmith_run_rules_applier_results_total`](#langsmith_run_rules_applier_results_total) | 시도 중에 실행되는 동작마다 하나씩, 해당 동작의 결과를 레이블로 지정. |
| [`langsmith_run_rules_applier_duration_seconds`](#langsmith_run_rules_applier_duration_seconds) | 한 시도에서 동작 하나에 걸린 시간. |
| [`langsmith_run_rules_apply_run_rule_results_total`](#langsmith_run_rules_apply_run_rule_results_total) | 시도마다 하나씩, 결과를 레이블로 지정. |
| [`langsmith_run_rules_apply_run_rule_duration_seconds`](#langsmith_run_rules_apply_run_rule_duration_seconds) | 작업 시작부터 결과까지 시도 하나에 걸린 시간. |

### `langsmith_run_rules_window_lag_seconds`

*히스토그램*

기간의 끝부터 라이브 시도 시작까지의 시간입니다. 일시 중지 후 따라잡는 규칙은 멈추지 않았더라도 몇 시간씩 뒤처질 수 있습니다. 트래픽이 안정적인데 지연이 늘어나면 규칙이 뒤처지고 있다는 뜻입니다. 백필은 제외됩니다.

쿼리: 가장 높은 버킷은 86400초입니다. 파드 전체의 최댓값을 사용하세요.

### `langsmith_run_rules_run_pickup_latency_seconds`

*히스토그램*

실행, 스레드, 궤적이 처리 대상이 된 시점부터 규칙이 이를 가져갈 때까지의 시간입니다. 스레드나 궤적의 경우 프로젝트의 유휴 기간은 제외됩니다. 백필은 제외됩니다.

쿼리: 가장 높은 버킷은 86400초입니다. 느린 동작 유형을 찾으려면 `unit_kind`와 `source`로 나누세요.

### `langsmith_run_rules_applier_runs_processed_total`

*카운터*

동작별로 전달받은 단위 수입니다. 단위는 규칙의 `unit_kind`에 따라 실행, 스레드, 궤적 중 하나입니다. 동작이 두 개인 규칙이 50개 단위를 처리하면 100이 더해집니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요. 어떤 동작 유형이 일을 하는지 보려면 `source`로 나누세요.

### `langsmith_run_rules_applier_run_outcomes_total`

*카운터*

동작별로 결과가 반환된 단위마다 하나씩 집계하며 성공 또는 오류로 구분합니다. 동작은 단위를 전달받고도 그에 대한 결과를 반환하지 않을 수 있습니다. `result="error"`는 동작이 해당 단위에 대해 오류를 보고했다는 뜻입니다. 메트릭은 원인을 식별하지 않습니다. `outcome` 레이블은 `result`와 같은 값을 가집니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요. `source`와 `result`로 나누세요.

### `langsmith_run_rules_applier_results_total`

*카운터*

시도 중에 실행되는 동작마다 하나씩 집계하며 `result`를 `success`, `error`, `skipped`로 지정합니다. 한 시도가 평가자와 웹훅을 모두 실행하면 동작마다 하나씩 두 개가 더해집니다. 재시도는 다시 실행하는 동작마다 하나씩 더합니다. `result="error"`는 해당 시도에서 동작이 실패했다는 뜻입니다. `source`별 `result="success"`의 비중이 해당 동작 유형의 성공률입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요. `source`와 `result`로 나누세요.

### `langsmith_run_rules_applier_duration_seconds`

*히스토그램*

한 시도에서 동작 하나에 걸린 시간입니다. 한 `source`에서만 늘어나면 해당 동작의 모델이나 엔드포인트가 원인일 수 있습니다. 모두에서 늘어나면 용량이 원인일 수 있습니다.

쿼리: 가장 높은 버킷은 600초입니다. `source`로 나누세요.

### `langsmith_run_rules_apply_run_rule_results_total`

*카운터*

시도마다 하나씩 집계하며 결과를 `success`, `skipped`, `error`로 지정합니다. 기간을 재시도할 때마다 하나가 더해집니다. 실행이 도착하는데 비율이 0이면 워커가 시도를 기록하지 않는다는 뜻입니다. `result="error"`에서 `fault="user"`는 규칙 구성을 수정하거나 워크스페이스 사용량 한도를 올리는 것처럼 사용자가 조치해야 한다는 뜻이고, `fault="system"`은 LangSmith 문제라는 뜻입니다. LangSmith는 `transient_error` 이후에는 기간을 재시도할 수 있지만 `permanent_error` 이후에는 재시도하지 않습니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요. `result`로 나눈 다음, 오류는 `error_type`과 `fault`로 나누세요. 백필을 제외하려면 `pointer_type="live"`로 필터링하세요.

### `langsmith_run_rules_apply_run_rule_duration_seconds`

*히스토그램*

작업 시작부터 결과까지 시도 하나에 걸린 시간입니다. 소요 시간이 늘어나면 용량 문제나 느린 의존성을 나타낼 수 있습니다. 동작 유형을 비교하려면 대신 `langsmith_run_rules_applier_duration_seconds`를 사용하세요.

쿼리: 가장 높은 버킷은 600초이므로 백분위수는 그보다 긴 시도를 보여 주지 않습니다. `result`로 나누세요.

## 특정 적용기(applier) 유형

사용자 지정 코드 평가자만 자체 메트릭을 기록합니다. 다른 동작 유형은 위의 `applier_*` 메트릭으로 다룹니다.

| 메트릭 | 설명 |
|---|---|
| [`langsmith_run_rules_code_evaluator_missing_at_dispatch_total`](#langsmith_run_rules_code_evaluator_missing_at_dispatch_total) | 코드 없이 디스패치에 도달한 코드 평가자 규칙 수. |
| [`langsmith_run_rules_code_evaluator_feedback_truncated_total`](#langsmith_run_rules_code_evaluator_feedback_truncated_total) | 피드백 가져오기가 행 한도에 도달한 코드 평가자 적용 수. |
| [`langsmith_run_rules_code_evaluator_result_failures_total`](#langsmith_run_rules_code_evaluator_result_failures_total) | 성공하지 못한 코드 평가자 결과 수. |

### `langsmith_run_rules_code_evaluator_missing_at_dispatch_total`

*카운터*

코드 없이 디스패치에 도달한 코드 평가자 규칙 수입니다. `result="error"`는 평가자에 코드가 없는 규칙입니다. `result="success"`는 늦게 로드된 코드입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

### `langsmith_run_rules_code_evaluator_feedback_truncated_total`

*카운터*

피드백 가져오기가 행 한도에 도달해 일부 피드백이 평가자 페이로드에서 빠진 코드 평가자 적용 수입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요.

### `langsmith_run_rules_code_evaluator_result_failures_total`

*카운터*

샌드박스 타임아웃처럼 성공하지 못해 점수 대신 오류 피드백으로 기록된 코드 평가자 결과 수입니다.

쿼리: 비율을 사용하고 파드 전체를 합산하세요. `status`로 나누세요.

## 레이블

**워커** 표의 모든 메트릭과 `langsmith_run_rules_code_evaluator_missing_at_dispatch_total`은 `source`, `unit_kind`, `pointer_type`, `rule_owner`를 선언합니다. 추가 레이블은 메트릭에 따라 다릅니다. 아래 이름에서는 `langsmith_run_rules_` 접두사를 생략했습니다.

- `apply_run_rule_*`, `applier_results_total`, `applier_duration_seconds`, `code_evaluator_missing_at_dispatch_total`은 `result`, `error_type`, `fault`도 선언합니다.
- `applier_run_outcomes_total`은 `result`와 `outcome`도 선언합니다.
- `window_lag_seconds`, `run_pickup_latency_seconds`, `applier_runs_processed_total`은 추가 레이블을 선언하지 않습니다.

`bookmark_write_failures_total`과 `code_evaluator_feedback_truncated_total`에는 레이블이 없습니다. `code_evaluator_result_failures_total`에는 `status`만 있습니다. 큐 깊이 게이지는 `queue_name`으로 큐를 식별합니다.

| 레이블 | 값 |
|---|---|
| `source` | `window_lag_seconds`에서는 `orchestration`. `apply_run_rule_*`에서는 성공하거나 건너뛴 시도와 동작 외부의 오류에 `orchestration`. 동작이 발생시킨 오류는 해당 동작의 적용기 클래스를, 사용량 한도 오류는 `usage_limit`을 가집니다. `run_pickup_latency_seconds`와 `applier_*`에서는 동작의 적용기 클래스: `OnlineEvaluatorRuleApplier`, `TrajectoryEvaluatorRuleApplier`, `CustomCodeRuleApplier`, `SandboxCodeRuleApplier`, `WebhookRuleApplier`, `AddToDatasetRuleApplier`, `AddToAnnotationQueueRuleApplier`, `AlertRuleApplier`, `ExtendOnlyRuleApplier`. `code_evaluator_missing_at_dispatch_total`에서는 `CustomCodeRuleApplier` 또는 `SandboxCodeRuleApplier`. |
| `result` | `success`, `skipped`, `error`. `apply_run_rule_*`에서는 시도의 결과입니다. `applier_results_total`과 `applier_duration_seconds`에서는 동작의 결과입니다. |
| `outcome` | `applier_run_outcomes_total`에서 단위별 결과. 해당 메트릭에서는 `result`와 일치합니다. |
| `status` | `code_evaluator_result_failures_total`에서 코드 평가자 결과 상태. |
| `error_type` | `permanent_error`, `transient_error`, `usage_limit_error`. 성공 및 건너뛴 결과에서는 비어 있습니다. `applier_*`에서는 동작이 예외를 발생시키지 않고 `result="error"`를 보고할 때도 비어 있습니다. |
| `fault` | 규칙 구성이나 워크스페이스 사용량 한도처럼 사용자가 조치해야 하면 `user`. LangSmith 문제이면 `system`. `error_type`이 비어 있으면 항상 비어 있습니다. |
| `unit_kind` | `run`, `thread`, `trajectory`. |
| `pointer_type` | `live` 또는 `backfill`. 플레이그라운드 평가처럼 규칙 기간 밖에서는 비어 있습니다. 백필은 과거 트레이스를 한 번 따라잡는 작업입니다. 라이브 상태를 볼 때는 백필을 필터링해 제외하세요. |
| `rule_owner` | LangSmith가 사용자를 대신해 규칙을 만든 경우가 아니면 `unspecified`. |

히스토그램은 Prometheus 버킷으로 내보냅니다. Datadog OpenMetrics 검사처럼 수집기가 이를 분포로 변환한다면 `_bucket` 시리즈가 아니라 분포에서 백분위수를 쿼리하세요.

## 용어

| 용어 | 의미 |
|---|---|
| 시도(Attempt) | 실행, 스레드, 궤적 기간의 일부나 전체에 규칙을 적용하는 작업 하나. 각 재시도는 별도의 시도로 집계됩니다. |
| 동작(Action) | 평가자나 웹훅처럼 규칙이 기간의 일치하는 단위에 적용하는 작업. 동작 메트릭에서는 `source`가 적용기 클래스를 담습니다. |
| 단위(Unit) | 규칙이 처리하는 실행, 스레드, 궤적 하나. `unit_kind` 레이블이 종류를 나타냅니다. |
| 백필(Backfill) | 과거 트레이스를 한 번 따라잡는 작업. 백필 시작일을 지정해 규칙을 만들 때만 시작됩니다. |
