<!-- 원문: https://prometheus.io/docs/prometheus/latest/feature_flags/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기능 플래그

다음은 호환성을 깨는 변경이거나 실험적인 것으로 간주되어 기본적으로 비활성화된 기능의 목록입니다. 이들의 동작은 향후 릴리스에서 바뀔 수 있으며, 이는 [릴리스 변경 로그](https://github.com/prometheus/prometheus/blob/main/CHANGELOG.md)를 통해 알립니다.

`--enable-feature` 플래그에 쉼표로 구분된 기능 목록을 지정하여 활성화할 수 있습니다. 향후 버전에서는 기본적으로 활성화될 수 있습니다.

## 예시(exemplar) 저장소

`--enable-feature=exemplar-storage`

[OpenMetrics](https://github.com/prometheus/OpenMetrics/blob/v1.0.0/specification/OpenMetrics.md#exemplars)는 스크레이프 타깃이 특정 메트릭에 예시(exemplar)를 추가하는 기능을 도입했습니다. 예시는 MetricSet 외부의 데이터에 대한 참조입니다. 일반적인 사용 사례는 프로그램 트레이스의 ID입니다.

예시 저장소는 모든 시계열의 예시를 메모리에 저장하는 고정 크기 원형 버퍼로 구현되어 있습니다. 이 기능을 활성화하면 Prometheus가 스크레이프한 예시가 저장됩니다. 설정 파일 블록 [storage](configuration/configuration.md#configuration-file)/[exemplars](configuration/configuration.md#exemplars)를 사용해 예시 개수를 기준으로 원형 버퍼의 크기를 제어할 수 있습니다. `trace_id=<jaeger-trace-id>`만 있는 예시는 메모리 내 예시 저장소에서 약 100바이트의 메모리를 사용합니다. 예시 저장소가 활성화되면 로컬 영속화를 위해 예시를 WAL에도 (WAL 기간 동안) 추가합니다.

## 종료 시 메모리 스냅샷

`--enable-feature=memory-snapshot-on-shutdown`

종료할 때 메모리에 있는 청크와 시계열 정보의 스냅샷을 만들어 디스크에 저장합니다. 이제 이 스냅샷과 mmap된 청크로 메모리 상태를 복원할 수 있고, 디스크에서의 WAL 재생은 스냅샷에 포함되지 않은 WAL 부분에만 필요하므로 시작 시간이 줄어듭니다.

## 추가 스크레이프 메트릭

`--enable-feature=extra-scrape-metrics`

> **참고:** 이 기능 플래그는 사용 중단되었습니다. 대신 `extra_scrape_metrics` 설정 옵션(전역 수준과 스크레이프 설정 수준에서 모두 사용 가능)을 사용하세요. 기능 플래그는 향후 메이저 버전에서 제거될 예정입니다. 자세한 내용은 [설정 문서](configuration/configuration.md)를 참고하세요.

활성화하면 Prometheus는 각 인스턴스 스크레이프마다 다음 추가 시계열에 샘플을 저장합니다.

- `scrape_timeout_seconds`. 타깃에 설정된 `scrape_timeout`입니다. 이를 통해 `scrape_duration_seconds / scrape_timeout_seconds`로 각 타깃을 측정하여 타임아웃에 얼마나 가까운지 알아낼 수 있습니다.
- `scrape_sample_limit`. 타깃에 설정된 `sample_limit`입니다. 이를 통해 `scrape_samples_post_metric_relabeling / scrape_sample_limit`로 각 타깃을 측정하여 제한에 얼마나 가까운지 알아낼 수 있습니다. 제한이 설정되지 않으면 `scrape_sample_limit`가 0일 수 있으며, 이 경우 (0으로 나누므로) 위 쿼리는 제한이 없는 타깃에 대해 `+Inf`를 반환할 수 있다는 점에 유의하세요. 샘플 제한이 있는 타깃만 쿼리하려면 `scrape_samples_post_metric_relabeling / (scrape_sample_limit > 0)` 쿼리를 사용합니다.
- `scrape_body_size_bytes`. 성공한 경우 가장 최근 스크레이프 응답의 압축되지 않은 크기입니다. `body_size_limit`를 초과해 실패한 스크레이프는 `-1`을 보고하고, 그 밖의 스크레이프 실패는 `0`을 보고합니다.

## 단계별 통계

`--enable-feature=promql-per-step-stats`

활성화하면 쿼리 요청에 `stats=all`을 전달했을 때 단계별 통계가 반환됩니다. 다음 샘플 통계가 포함됩니다.

- **totalQueryableSamples** / **totalQueryableSamplesPerStep**: 쿼리 중 *로드된* 전체 샘플 수입니다. 여러 단계에 걸쳐 평가되는 범위 벡터 함수(예: `rate`, `sum_over_time`)의 경우 각 단계는 전체 구간을 셉니다(같은 포인트가 여러 단계에서 세어질 수 있음).
- **samplesRead** / **samplesReadPerStep**: 평가기가 *읽은* 전체 샘플 수입니다(물리적 저장소 I/O가 아니라 평가기의 입력). 범위 쿼리의 범위 벡터 함수에서는 단계마다 *새* 포인트만 셉니다(0단계: 전체 구간, 이후 단계: 이전 단계에서 보지 않은 포인트). 정확한 의미 체계는 [쿼리 통계](querying/api.md#query-statistics)를 참고하세요.
- **peakSamples**: 평가 중 메모리에 있던 샘플의 최대 개수입니다(`query.max-samples` 제한에 사용).

Prometheus 서버는 관측 가능성을 위해 두 가지 카운터를 노출합니다. `prometheus_engine_query_samples_total`(논리적 기반 샘플 소비량, 단계마다 전체 구간)과 `prometheus_engine_query_samples_read_total`(읽은 샘플, 범위 벡터의 경우 단계별 델타)입니다.

엔진이나 쿼리 중 한쪽에서 비활성화되면 단계별 통계는 전혀 계산되지 않습니다.

## 실험적 PromQL 함수

`--enable-feature=promql-experimental-functions`

실험적인 것으로 간주되는 PromQL 함수를 활성화합니다. 이 함수들은 이름, 문법 또는 의미 체계가 바뀔 수 있습니다. 완전히 제거될 수도 있습니다.

## 시작(생성) 타임스탬프 0 주입

`--enable-feature=created-timestamp-zero-ingestion`

> 참고: 일관성을 위해 CreatedTimestamp 기능의 이름이 StartTimestamp로 바뀌었습니다. 위 플래그는 안정성을 위해 이전 이름을 사용합니다.

시작 타임스탬프의 수집을 활성화합니다. 시작 타임스탬프는 적절한 경우 값이 0인 샘플로 주입됩니다. 자세한 내용은 [PromCon 발표](https://youtu.be/nWf0BfQ5EEA)를 참고하세요.

현재 Prometheus는 다음에서 시작 타임스탬프를 지원합니다.

* `PrometheusProto`
* `OpenMetrics1.0.0`

위의 것 중에서 Prometheus는 `PrometheusProto`를 권장합니다. OpenMetrics 1.0의 시작 타임스탬프 정보는 `<metric>_created` 메트릭으로 공유되며, 이를 파싱하는 것은 오류가 발생하기 쉽고 비용이 크기(따라서 오버헤드가 추가되기) 때문입니다. 또한 추가 `_created` 메트릭으로 Prometheus를 오염시키지 않도록 주의해야 합니다.

따라서 `created-timestamp-zero-ingestion`이 활성화되면 Prometheus는 전역 `scrape_protocols` 기본 설정 옵션을 `[ PrometheusProto, OpenMetricsText1.0.0, OpenMetricsText0.0.1, PrometheusText0.0.4 ]`로 변경하며, 그 결과 (`scrape_protocols` 옵션이 명시적으로 다른 값으로 설정되지 않은 한) Prometheus Protobuf 프로토콜을 먼저 협상합니다.

Prometheus에서 이 기능을 활성화하는 것 외에도, 스크레이프되는 애플리케이션이 시작 타임스탬프를 노출해야 합니다.

## 시작 타임스탬프(ST) 네이티브 저장

`--enable-feature=st-storage`

WAL, TSDB/에이전트, Remote-Write 2.0을 통해 샘플별 시작 타임스탬프(ST)의 저장을 활성화합니다. 이 옵션을 사용하면 스크레이프 및 수신 프로토콜에서 제시된 정확한 ST 값을 그대로 보존할 수 있습니다. 향후 이 기능은 합성 0 샘플을 주입하는 `created-timestamp-zero-ingestion`을 대체할 예정입니다.

현재 Prometheus는 다음에서 시작 타임스탬프를 지원합니다.

* `PrometheusProto`
* `OpenMetrics1.0.0`

ST 전달이 효율적이므로 `PrometheusProto`를 권장합니다.

Prometheus에서 이 기능을 활성화하는 것 외에도, 스크레이프되는 애플리케이션이 시작 타임스탬프를 노출해야 합니다.

> 참고: 이는 실험적 기능이며 완전히 구현되기 전까지 알려진 제한 사항이 있습니다.
> * Prometheus 3.11 이상 버전에서만 재생할 수 있는 새 WAL 레코드 타입(SamplesV2)을 도입합니다.
> * 영속 저장소 지원(TSDB 블록)을 위해, 이 기능은 부동소수점에는 XOR2 청크 형식을, 네이티브 히스토그램에는 히스토그램 ST 청크 형식을 자동으로 활성화합니다. 이는 [`chunk_encoding.floats: xor2`](configuration/configuration.md#tsdb)와 [`histograms-st-encoding`](#histogram-st-chunk-encoding) 플래그로 각각 활성화할 수 있는 것과 같은 형식입니다.
>   `st-storage`가 활성인 동안 설정 파일에서 `chunk_encoding.floats: xor`를 명시적으로 설정하면, XOR 청크는 시작 타임스탬프를 저장하지 않으므로 설정을 다시 로드할 때 거부됩니다.
>   실험 단계가 끝나면 이러한 제약은 바뀔 수 있습니다.
> * 네이티브 히스토그램과 NHCB에 대한 ST 지원의 다른 영역은 아직 진행 중입니다([#18315](https://github.com/prometheus/prometheus/issues/18315) 참고).
> * PromQL에서의 ST 사용은 이 기능의 범위가 아닙니다.

## PromQL 함수에서 시작 타임스탬프(ST) 사용

`--enable-feature=use-start-timestamps`

`rate()`, `irate()`, `increase()`, `start_timestamp()` 같은 PromQL 함수에서 시작 타임스탬프(ST) 사용을 활성화합니다. 이 기능은 현재 [확장 범위 셀렉터](querying/basics.md#extended-range-selectors)와 함께 작동하지 않습니다.

## 시작 타임스탬프(ST) 합성

`--enable-feature=st-synthesis`

원본이 시작 타임스탬프(ST)를 제공하지 않을 때 누적 메트릭(카운터, 클래식 히스토그램, 네이티브 히스토그램)에 대한 ST의 합성을 활성화합니다. [공식 OpenTelemetry metricstarttimeprocessor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/metricstarttimeprocessor#strategy-subtract-initial-point)와 비슷하게, 이전 값을 추적해 재설정을 감지하고 초기 기준점을 빼서 첫 번째 샘플부터 0을 기준으로 하는 타임라인을 합성합니다.

> 참고: 이는 실험적 기능입니다.
> * 이 기능을 켜면 시작 타임스탬프 기준점을 정하기 위해 첫 번째 샘플이 버려집니다. 따라서 시계열에 보고된 포인트가 하나뿐이면, 이 기능을 켰을 때 그 시계열에 대해 수집되는 포인트가 없을 수 있습니다.
> * 합성은 정확한 카운터 비율을 유지하면서 정확한 시작 타임스탬프를 산출합니다. 그러나 원시 카운터 값은 스크레이프된 값과 다릅니다. 첫 번째 포인트가 버려지고 그 타임스탬프가 이후 모든 포인트의 시작 타임스탬프로 사용되기 때문입니다. 이후의 모든 포인트는 버려진 포인트를 기준으로 정규화됩니다(즉, 그 값을 뺌). 사실상 합성은 원래 데이터에서 시작 타임스탬프를 알 수 있는 새 카운터 스트림을 만듭니다.
> * 합성은 스크레이프된 데이터에만 작동합니다(RW와 OTel 수신기는 구현되지 않음).
> * 합성에는 순서가 맞는 샘플이 필요합니다. 따라서 ST가 없고 순서가 어긋난 누적 샘플은 `tsdb. out_of_order_time_window` 설정에도 불구하고 거부됩니다.
> * 시계열에 대한 추가가 실패하면(예: 순서가 어긋난 샘플이 거부되어) 그 시계열의 합성 상태가 지워집니다. 따라서 실패 후 받는 다음 샘플은 다시 첫 번째 샘플로 취급되며, 새 기준점을 정하기 위해 버려집니다.

## 독립적인 규칙의 동시 평가

`--enable-feature=concurrent-rule-eval`

기본적으로 규칙 그룹은 동시에 실행되지만 그룹 안의 규칙은 순차적으로 실행됩니다. 규칙이 앞선 규칙의 출력을 입력으로 사용할 수 있기 때문입니다. 그러나 규칙 사이에 감지할 수 있는 관계가 없다면 순차적으로 실행할 이유가 없습니다. `concurrent-rule-eval` 기능 플래그를 활성화하면 규칙 그룹 안에서 다른 규칙에 의존하지 않는 규칙이 동시에 평가됩니다. 이는 동시 쿼리 부하가 늘어나는 대신 규칙 그룹 평가 지연 시간과 리소스 활용도를 개선할 가능성이 있습니다.

동시 규칙 평가의 수는 `--rules.max-concurrent-evals`로 설정할 수 있으며 기본값은 `4`입니다.

## 이전 Prometheus UI 제공

새 UI 대신 이전(Prometheus 2.x) 웹 UI를 제공합니다. Prometheus 3.0의 일부로 출시된 새 UI는 완전히 다시 작성된 것으로, 더 깔끔하고 덜 복잡하며 내부적으로 더 현대적인 것을 목표로 합니다. 그러나 아직 기능이 완전히 갖춰지지 않았고 실전에서 충분히 검증되지 않았으므로, 이전 UI를 계속 선호하는 사용자도 있을 수 있습니다.

`--enable-feature=old-ui`

## 메타데이터 WAL 레코드

`--enable-feature=metadata-wal-records`

활성화하면 Prometheus(서버 모드와 에이전트 모드 모두)는 메타데이터를 메모리에 저장하고, 메타데이터 변경 사항을 시계열별로 WAL 레코드로 추적합니다. 규칙 평가는 기록 규칙에 설정된 메트릭 메타데이터(`type`, `unit`, `help`)도 추가하며, [`auto-recording-metadata`](#automatic-recording-rule-metadata)가 활성화된 경우 자동으로 추론된 기록 규칙 메타데이터도 추가합니다.

새로운 원격 쓰기 2.0을 사용해 메타데이터를 보내려면 이 기능을 반드시 사용해야 합니다.

## 자동 기록 규칙 메타데이터

`--enable-feature=auto-recording-metadata`

[`metadata-wal-records`](#metadata-wal-records) 또는 [`type-and-unit-labels`](#type-and-unit-labels)와 함께 활성화하면, [PROM-103 제안](https://github.com/prometheus/proposals/pull/103)에 설계된 대로 [기록 규칙](configuration/recording_rules.md#rule) 평가가 샘플별 메트릭 메타데이터(`type`, `unit`, `help`)를 자동으로 추론합니다.

* 기록 규칙의 `metadata:` 아래에 명시적으로 설정된 `help`, `type`, `unit` 필드는 평가된 샘플 인코딩과 호환되는 경우 우선합니다(`unknown`은 설정되지 않은 것으로 취급되고, 네이티브 히스토그램 샘플에는 `histogram` 또는 `gaugehistogram`이 필요하지만, 부동소수점 샘플은 클래식 `histogram`과 `summary`를 포함한 모든 유효한 메트릭 타입을 받아들임).
* 표현식이 입력 스키마를 보존하는 것으로 알려져 있고 `__name__`이 PromQL 평가 후에도 남아 있으면, 보존된 호환 `__type__` 및 `__unit__` 레이블이나 표준 `_total`(`counter`), `_bucket`(`histogram`), `_info`(`info`) 명명 접미사가 사용됩니다.
* 스키마 보존은 셀렉터, 정렬, 샘플 선택 집계(`topk`, `bottomk`, `limitk`, `limit_ratio`), 스칼라 비교 필터, 집합 연산자, `__name__`, `__type__`, `__unit__`을 쓰지 않는 `label_replace()` 또는 `label_join()` 호출에 대해 보수적으로 추론됩니다. 출력을 만드는 입력 표현식도 스키마를 보존해야 합니다. 즉, `and`나 `unless`의 왼쪽과 `or`의 양쪽이 조건을 충족해야 합니다. 그 밖의 표현식은 메트릭 이름을 유지하거나 다시 만들더라도 아래의 대체 방법을 사용합니다. 설정된 메타데이터는 여전히 우선합니다.
* 그 밖의 경우 네이티브 히스토그램 샘플은 `CounterResetHint`(`gaugehistogram` 또는 `histogram`)를 사용하고, 부동소수점 샘플의 기본값은 `gauge`입니다.

비활성화하면 기록 규칙은 `metadata:` 아래에 명시적으로 설정된 정적 `help`, `type`, `unit` 필드만 내보냅니다.

## 컴팩션 시작 시간 지연

`--enable-feature=delayed-compaction`

헤드 컴팩션 시작 시간에 청크 범위의 최대 `10%`까지 무작위 오프셋이 추가됩니다. 이는 Prometheus 인스턴스들이 동시에 컴팩션하는 것을 피하도록 돕고 공유 리소스의 부하를 줄입니다.

자동 헤드 컴팩션과 그로 인해 직접 발생하는 작업에만 이 지연이 적용됩니다.

여러 헤드 컴팩션이 연속으로 가능한 경우 첫 번째 컴팩션만 지연됩니다.

이 지연 동안 헤드는 시계열 제공과 추가를 포함한 일반적인 작업을 계속한다는 점에 유의하세요.

컴팩션이 지연되더라도, 생성되는 블록은 지연이 없을 때와 같은 방식으로 시간에 맞춰 정렬됩니다.

## PromQL 엔진의 `__name__` 레이블 제거 지연

`--enable-feature=promql-delayed-name-removal`

활성화하면 Prometheus가 PromQL 쿼리 결과에서 (필요한 함수와 표현식에 대해) `__name__` 레이블을 제거하는 방식이 바뀝니다. 구체적으로는, 파생 메트릭을 만드는 표현식이나 함수가 평가될 때마다 제거하는 대신 쿼리 평가의 마지막 단계까지 제거를 미룹니다.

이를 통해 `label_replace`와 `label_join` 함수로 `__name__` 레이블을 선택적으로 보존할 수 있고, `__name__` 레이블에 정규식 매처를 적용할 때 발생할 수 있는 "vector cannot contain metrics with the same labelset" 오류를 막는 데 도움이 됩니다.

쿼리의 일부를 따로 평가하면 여전히 레이블 집합 충돌이 발생한다는 점에 유의하세요. 이는 쿼리의 중간 결과를 수동으로 또는 PromLens 같은 도구로 분석할 때 흔히 발생합니다.

쿼리가 이미 제거된 `__name__` 레이블을 참조하면, 이 기능 플래그가 설정된 동안 동작이 바뀔 수 있습니다. (예: `sum by (__name__) (rate({foo="bar"}[5m]))`. [GitHub의 자세한 내용](https://github.com/prometheus/prometheus/issues/11397#issuecomment-1451998792) 참고.) 이런 쿼리는 드물게 발생하며 고치기 쉽습니다. (위의 예에서 `by (__name__)`을 제거하면, 기능 플래그가 없을 때는 아무것도 바뀌지 않고 기능 플래그가 있을 때는 발생할 수 있는 문제가 해결됩니다.)

`__name__`으로 집계하면서 이름 제거가 지연된 샘플과 그렇지 않은 샘플을 같은 그룹에 넣는 쿼리를 만들 수도 있습니다. 이 경우 영향을 받는 그룹에서 이름이 제거됩니다. 실용적인 목적을 수행하는 쿼리에서는 이런 경우가 거의 발생하지 않는다는 점에 유의하세요.

## OTLP 델타 변환

`--enable-feature=otlp-deltatocumulative`

> **참고:** 이 기능 플래그는 사용 중단되었으며 향후 메이저 버전에서 제거될 예정입니다. 네이티브 델타 수집에는 대신 `--enable-feature=otlp-native-delta-ingestion`을 사용하세요.

활성화하면 Prometheus는 델타 시간성을 가진 OTLP 메트릭을 버리는 대신 동등한 누적 메트릭으로 변환합니다. 이는 `otlp-native-delta-ingestion`과 함께 활성화할 수 없습니다.

이 기능은 OTel Collector의 [deltatocumulative][d2c]를 기본 설정으로 사용합니다.

델타 변환은 시간에 따른 시계열별 델타 변화를 집계하기 위해 메모리 내 상태를 유지합니다. Prometheus가 재시작하면 이 상태가 사라지고 집계가 다시 0부터 시작됩니다. 그 결과 누적 시계열에서 카운터 재설정이 발생합니다.

이 상태에서 비활성 시계열은 주기적으로([`max_stale`][d2c]) 지워집니다.

메모리 내 상태가 뮤텍스로 보호되므로, 이를 활성화하면 성능에 부정적인 영향을 *줄 수 있습니다*. 누적 전용 OTLP 요청은 영향을 받지 않습니다.

[d2c]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/deltatocumulativeprocessor

## OTLP 네이티브 델타 지원

`--enable-feature=otlp-native-delta-ingestion`

이는 델타 시간성을 가진 OTLP 메트릭을 수집할 때 권장되는 기능 플래그입니다. 활성화하면 Prometheus는 원시 샘플 값을 변환 없이 저장합니다. 이는 사용 중단된 `otlp-deltatocumulative` 플래그와 함께 활성화할 수 없습니다.

OTLP `StartTimeUnixNano` 필드를 유지하려면 [`st-storage`](#start-timestamp-st-native-storage)도 활성화합니다. 유지된 시작 타임스탬프를 `rate()`와 `increase()` 같은 PromQL 함수에서 사용하려면 [`use-start-timestamps`](#start-timestamp-st-usage-in-promql-functions)를 활성화합니다. 델타 메트릭에는 현재 unknown 메트릭 메타데이터 타입이 부여됩니다.

네이티브 델타 지원은 아직 실험적이며, 수집 및 쿼리 과정은 시간이 지나면서 바뀔 수 있습니다. 진행 중인 작업은 [prometheus/prometheus#17649](https://github.com/prometheus/prometheus/issues/17649)에서 추적합니다.

### 쿼리

`st-storage`와 `use-start-timestamps`도 활성화되어 있고 수신되는 델타 샘플에 유효한 시작 타임스탬프가 있으면, `rate()`와 `increase()` 같은 PromQL 함수는 그 타임스탬프를 사용해 각 델타가 나타내는 구간을 반영합니다.

시작 타임스탬프 저장과 처리를 사용하지 않으면 `sum_over_time()`을 사용해 델타 메트릭을 쿼리합니다.

* `sum_over_time(delta_metric[<range>])`: 지정된 시간 범위에 걸쳐 델타 값의 합을 계산합니다.
* `sum_over_time(delta_metric[<range>]) / <range>`: 델타 메트릭의 초당 비율을 계산합니다.

`<range>`가 메트릭의 수집 간격의 배수가 아니면 이 방법이 잘 작동하지 않을 수 있습니다. 예를 들어 (1m 단계로) `sum_over_time(delta_metric[1m]) / 1m` 범위 쿼리를 수행하는데 메트릭의 수집 간격이 10m이면, 그래프에는 더 낮고 일정한 값의 포인트 10개가 아니라 비율 값이 높은 단일 포인트가 10분마다 표시됩니다.

### 현재 주의할 점

* 델타 메트릭이 [페더레이션](federation.md)을 통해 노출되는 경우, 수집 간격이 페더레이션 엔드포인트의 스크레이프 간격과 같지 않으면 데이터가 잘못 수집될 수 있습니다.

* 메트릭 이름이나 레이블에 시간성이 표시되지 않으므로 메트릭의 시간성이 델타인지 누적인지 알아내기 어렵습니다. 당분간 델타 메트릭과 누적 메트릭을 섞어서 수집한다면, 구분할 수 있도록 자체 레이블을 명시적으로 추가하는 것이 좋습니다. 향후에는 메트릭 타입을 일관되게 구분하는 타입 레이블을 도입하고, PromQL 함수가 타입을 인식하도록(예: 누적 전용 함수를 델타 메트릭에 사용할 때 경고 제공) 할 계획입니다.

* 같은 타임스탬프에 여러 샘플이 수집되면 포인트 중 하나만 유지됩니다. 샘플은 서로 합산되지 **않습니다**(이는 Prometheus의 일반적인 작동 방식으로, 타임스탬프가 중복된 샘플은 거부됨). 모든 집계는 샘플을 Prometheus로 보내기 전에 수행해야 합니다.

## 메타데이터 레이블 재지정

`--enable-feature=metadata-relabeling`

활성화하면 Prometheus는 [PROM-104 제안](https://github.com/prometheus/proposals/pull/104)에 설계된 대로 `metric_relabel_configs` 동안 메트릭 메타데이터(`type`, `unit`, `help`)를 예약된 가상 레이블 `__type__`, `__unit__`, `__help__`로 노출합니다.

이를 통해 레이블 재지정 규칙이 메타데이터를 기준으로 시계열을 필터링하고(예: 타입이 없는 메트릭 제거) 메트릭의 타입, 단위 또는 도움말 텍스트를 설정, 수정하거나 지울 수 있습니다.

## 타입 및 단위 레이블

`--enable-feature=type-and-unit-labels`

활성화하면 Prometheus는 [PROM-39 제안](https://github.com/prometheus/proposals/pull/39)에 설계된 대로 추가 예약 레이블 `__type__`과 `__unit__`을 주입하기 시작합니다.

이 레이블들은 OpenMetrics 텍스트, Prometheus 텍스트, Prometheus Proto, Remote Write 2, OTLP 같은 기존 스크레이프 및 수집 형식의 메타데이터 구조와, 기록 규칙에 설정되거나 추론된([`auto-recording-metadata`](#automatic-recording-rule-metadata)가 활성화된 경우) 메타데이터에서 가져옵니다. 사용자가 제공한 `__type__`과 `__unit__` 레이블은 모두 재정의됩니다. `--enable-feature=metadata-relabeling`이 활성화되면 `--enable-feature=type-and-unit-labels`의 활성화 여부와 관계없이 `metric_relabel_configs`에서 `__type__`, `__unit__`, `__help__`를 사용해 메트릭 메타데이터를 읽고 수정할 수 있다는 점에 유의하세요. `--enable-feature=type-and-unit-labels`는 `__type__`과 `__unit__`을 TSDB와 PromQL에서 시계열 레이블로 유지할지를 제어합니다.

PromQL 계층은 이 레이블들을 `__name__`과 같은 방식으로 처리합니다. 예를 들어 `-`나 `+` 같은 특정 연산에서 제거되며, `promql-delayed-name-removal` 기능의 영향을 받습니다.

이 기능을 사용하면 중요한 메타데이터 정보에 샘플과 PromQL 계층에서 직접 접근할 수 있습니다.

다음과 같은 사용자에게 특히 유용합니다.

* 타입이나 단위를 기준으로 메트릭을 선택하고 싶은 사용자
* 메트릭 이름은 같지만 타입과 단위가 다른 시계열의 경우를 처리하고 싶은 사용자. 예: 네이티브 히스토그램 마이그레이션 또는 변환 없이 OTLP 엔드포인트에서 받는 OpenTelemetry 메트릭

향후 이에 의존하는 더 많은 [작업이 계획](https://github.com/prometheus/prometheus/issues/16610)되어 있습니다. 예를 들어 잘못된 함수에 잘못된 타입을 사용할 때 도움을 주는 풍부한 PromQL 사용자 경험, 자동 이름 변경, 델타 타입 등입니다.

### 메타데이터 레코드가 있을 때의 동작

이 기능이 활성화되어 있고 메타데이터 WAL 레코드가 존재할 때, 드물게 둘 사이에서 타입이나 단위가 다르면 Prometheus 출력은 `__type__`과 `__unit__` 레이블 값을 우선하도록 의도되어 있습니다. 예를 들어 Remote Write 2.0에서 메타데이터 레코드가 어떤 이유로(예: 버그로 인해) "counter"라고 하지만 `__type__="gauge"`이면 원격 시계열은 게이지로 설정됩니다. 레이블 재지정으로 제거된 경우처럼 시계열에 `__type__`이나 `__unit__` 중 하나가 없으면, Remote Write 2.0은 메타데이터 레코드의 해당 값을 대신 사용합니다.

## 캐시하지 않는 IO 사용

`--enable-feature=use-uncached-io`

실험적이며 Linux에서만 사용할 수 있습니다.

활성화하면 청크 쓰기가 페이지 캐시를 우회합니다. 주된 목표는 페이지 캐시 동작에 대한 혼란을 줄이고, 오해를 부르는 캐시 증가에 대응해 메모리를 과도하게 할당하는 것을 막는 것입니다.

현재는 직접 I/O를 사용해 구현되어 있습니다.

자세한 내용은 [제안](https://github.com/prometheus/proposals/pull/45)을 참고하세요.

## XOR2 청크 인코딩

`--enable-feature=xor2-encoding`

> **참고:** 이 기능 플래그는 사용 중단되었습니다. XOR2 부동소수점 청크 인코딩은 안정적입니다. 대신 [설정 문서](configuration/configuration.md#tsdb)에 설명된 대로 설정 파일의 `storage.tsdb` 섹션에 있는 `chunk_encoding.floats` 필드로 선택하세요. 이 플래그는 기본 부동소수점 청크 인코딩을 `xor2`로 설정할 뿐이며, 향후 메이저 버전에서는 아무 동작도 하지 않게 됩니다.

XOR 청크는 시작 타임스탬프를 저장할 수 없으므로, [`st-storage`](#start-timestamp-st-native-storage) 기능도 XOR2를 기본 부동소수점 청크 인코딩으로 선택합니다.

## 히스토그램 ST 청크 인코딩

`--enable-feature=histograms-st-encoding`

> 경고: 이는 매우 실험적이고 위험한 설정입니다.
> * `histogramST`와 `floathistogramST`로 인코딩된 청크는 이 인코딩을 지원하지 않는 **이전 Prometheus 버전에서 읽을 수 없습니다**. 일단 활성화하여 데이터가 기록되면 **디스크에서 블록을 수동으로 삭제**해야 하며, 그렇지 않으면 Prometheus가 모든 쿼리에 대해 오류를 반환합니다.
> * 최종 인코딩은 아직 실험 중입니다. 현재 이 인코딩은 어떤 Prometheus 버전에서든 바뀔 수 있습니다. 버전이 바뀌면 모든 영속 블록 데이터를 잃게 됩니다.
> * 이 인코딩은 새로운 것이므로 다운스트림 도구와 LTS 시스템이 아직 지원하지 않을 수 있습니다(예: Thanos 사이드카가 업로드한 블록).

이 설정은 네이티브 히스토그램 샘플과 부동소수점 히스토그램 샘플에 대해 새로운 `histogramST` 및 `floathistogramST` 청크 인코딩을 활성화합니다. 이 인코딩들은 [XOR2 인코딩](configuration/configuration.md#tsdb)이 부동소수점 청크에 대해 하는 것과 동등하게, 해당 히스토그램 청크 형식을 시작 타임스탬프(ST) 헤더와 샘플별 ST 인코딩으로 확장합니다. 이 플래그는 부동소수점 청크에 영향을 주지 않습니다.

[`st-storage`](#start-timestamp-st-native-storage) 기능은 이 히스토그램 인코딩을 자동으로 활성화합니다. `st-storage` 없이 활성화하면 Prometheus는 ST를 지원하는 히스토그램 청크 인코딩을 사용하지만 수집 시의 시작 타임스탬프는 저장하지 않습니다.

## 확장 범위 셀렉터

`--enable-feature=promql-extended-range-selectors` 플래그는 이제 아무 동작도 하지 않습니다. `anchored`와 `smoothed` 수정자는 기본적으로 활성화되어 있습니다. [확장 범위 셀렉터](querying/basics.md#extended-range-selectors)를 참고하세요.

## 이항 연산자 채우기 수정자

`--enable-feature=promql-binop-fill-modifiers`

PromQL 이항 연산자에 대해 실험적인 `fill()`, `fill_left()`, `fill_right()` 수정자를 활성화합니다. 이 수정자들을 사용하면 이항 연산의 어느 쪽에서든 누락된 매칭을 제공된 기본 샘플 값으로 채울 수 있습니다.

예제 쿼리:

```
  rate(successful_requests[5m])
+ fill(0)
  rate(failed_requests[5m])
```

자세한 내용과 예제는 [채우기 수정자 문서](querying/operators.md#filling-in-missing-matches)를 참고하세요.

## 검색 API

`--enable-feature=search-api`

퍼지 매칭과 필터링을 지원하며 메트릭 이름, 레이블 이름, 레이블 값을 검색하는 실험적인 검색 API 엔드포인트를 활성화합니다. 자세한 내용은 [검색 API 문서](querying/api.md#searching-metric-names-label-names-and-label-values)를 참고하세요.

`--web.search.max-limit` 플래그(기본값 `10000`)는 검색 엔드포인트가 받아들이는 `limit` 쿼리 매개변수의 상한을 정합니다. 더 높은 `limit`를 지정한 요청은 HTTP 400으로 거부됩니다. 기본 응답 제한(100)은 이 최댓값으로 조용히 제한되므로, 운영자가 더 작은 상한을 설정해도 `limit`가 없는 요청이 깨지지 않습니다. 플래그를 `0`으로 설정하면 상한이 완전히 비활성화됩니다. 단일 클라이언트가 한 응답에서 전체 인덱스를 요청할 수 있게 되므로, 신뢰할 수 있는 네트워크 밖에 노출된 엔드포인트에서는 이를 **권장하지 않습니다**.

## OpenMetrics 2.0

`--enable-feature=openmetrics2`

`application/openmetrics-text; version=2.0.0` 또는 `application/openmetrics-text; version=2.0.0-rc` 콘텐츠 타입으로 알려지는 [OpenMetrics 2.0](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/) 텍스트 형식을 노출하는 타깃의 스크레이프를 활성화합니다. 스크레이프 타깃과 OpenMetrics 2.0을 협상하려면 설정의 `scrape_protocols`에 `OpenMetricsText2.0.0`과 `OpenMetricsText2.0.0-rc`를 추가하세요.

OpenMetrics 2.0 지원은 **실험적**입니다. 파서는 아직 안정적이지 않으므로, 현재 Prometheus가 받아들이는 노출이 이후 릴리스에서는 거부될 수 있습니다. 프로덕션에서 현재 동작에 의존하지 마세요.

이 플래그가 비활성화되면 OpenMetrics 2.0 콘텐츠 타입은 지원되지 않는 콘텐츠 타입으로 취급됩니다. 타깃의 `fallback_scrape_protocol`이 설정되어 있으면 이를 사용하고, 그렇지 않으면 스크레이프가 실패합니다.

OpenMetrics 2.0 익스포터나 클라이언트 라이브러리를 구현한다면, Prometheus가 스크레이프에 성공했다고 해서 출력이 명세를 준수한다는 인증이 되는 것은 **아니라는** 점에 유의하세요. 대신 [OpenMetrics 2.0 마이그레이션 가이드](../guides/open_metrics_2_0_migration.md)를 참고하세요.

## Zstandard 스크레이프 압축

`--enable-feature=zstd-scrape`

활성화하면 Prometheus는 gzip 외에 Zstandard로 압축된 스크레이프 응답도 지원한다고 알립니다. 압축 해제된 응답에는 설정된 `body_size_limit`가 여전히 적용됩니다.

플래그가 비활성화되면 Prometheus는 `zstd`를 알리지 않습니다. 그럼에도 `Content-Encoding: zstd`로 응답하는 타깃은 Prometheus가 본문을 디코딩할 수 없으므로 스크레이프가 실패합니다.

## PromQL에서 네이티브 히스토그램을 클래식 히스토그램으로 사용

`--enable-feature=promql-native-histograms-as-classic`

활성화하면 클래식 히스토그램 시계열(예: `_bucket`, `_count`, `_sum`)에 대한 PromQL 쿼리가 네이티브 히스토그램을 클래식 히스토그램 시계열로 자동 변환합니다. 현재는 사용자 지정 버킷이 있는 네이티브 히스토그램(NHCB)만 변환됩니다.

예를 들어 `request_duration_seconds`가 NHCB 네이티브 히스토그램으로 저장되어 있다면 다음과 같습니다.

```promql
# Querying with a classic histogram suffix triggers the conversion:
histogram_quantile(0.95, rate(request_duration_seconds_bucket[5m]))

# Querying without a suffix returns the regular NHCB native histogram:
rate(request_duration_seconds[5m])
```

이 기능은 PromQL 쿼리 평가(예: 쿼리 API와 규칙 평가)에만 영향을 줍니다. 변환은 `remote_read` 엔드포인트에서 가져온 시계열을 포함해 쿼리 엔진이 읽는 모든 데이터에 적용됩니다. 원격 쓰기(NHCB 시계열은 원격 엔드포인트로 전달될 때 변환되지 않음), 원격 읽기 API, 페더레이션, 시계열 API(`/api/v1/series` 엔드포인트는 변환된 클래식 시계열을 반환하지 않음)에는 적용되지 않습니다. 원격 쓰기에는 자체 `convert_nhcb_to_classic` 설정이 있다는 점에 유의하세요. [`remote_write`](configuration/configuration.md#remote_write) 설정을 참고하세요.

알려진 제한 사항은 다음과 같습니다.

* 변환은 정확한 메트릭 이름 매처(예: `request_duration_seconds_bucket`)에서만 트리거되며, 정규식이나 부정 이름 매처에서는 트리거되지 않습니다.
* 저장된 클래식 시계열과 변환된 NHCB 시계열 사이의 충돌 및 전환 처리는 아직 구현되지 않았으므로 결과에 중복이 포함될 수 있습니다.
* 지수형 버킷이 있는 네이티브 히스토그램은 아직 변환되지 않습니다. 나중에 지원이 추가될 수 있습니다.
* 아직 제어 레이블이 없습니다. 변환을 비활성화하고 디버깅할 수 있도록 추가될 예정입니다.
* 변환된 시계열을 세는 메트릭이 아직 없습니다. 클래식 히스토그램에서 NHCB로의 마이그레이션 진행 상황을 추적하는 데 도움이 되도록 추가될 예정입니다.

## 쿼리 비용

`--enable-feature=query-cost`

쿼리 비용 추정과 적용을 활성화합니다. 설정하면 Prometheus는 쿼리를 실행하지 않고 쿼리의 리소스 비용(접근한 시계열과 읽은 샘플)에 대한 실행 전 *추정치*를 제공하는 [`/api/v1/query_cost`와 `/api/v1/query_range_cost`](querying/api.md#query-cost) 엔드포인트를 노출합니다. 또한 인스턴트 쿼리와 범위 쿼리 엔드포인트는 응답에 추정 비용과 실제 비용의 비교를 추가하는 `cost=true` 불리언 매개변수를 받아들입니다. 추정은 일치하는 인덱스 항목을 열거하고 제한된 양의 청크 데이터를 샘플링합니다. 두 값 모두 실제 비용을 과대 추정하거나 과소 추정할 수 있습니다. 추정치는 정보 제공용일 뿐이며 쿼리를 거부하는 데 절대 사용되지 않습니다. `info()`를 사용하는 쿼리는 런타임에 따라 달라지는 추가 읽기가 추정에서 생략되므로 경고를 반환합니다.

이 플래그는 [설정 파일](configuration/configuration.md#configuration-file)의 `global:` 섹션에 설정된, 다시 로드할 수 있는 비용 제한 `query_max_series`, `query_max_samples_read`, `query_max_duration`의 적용도 활성화합니다. 이 제한은 쿼리의 실제 실행 비용을 기준으로 쿼리 실행 *중에* 적용됩니다. 쿼리가 로드하는 시계열 수나 읽는 샘플 수가 설정된 제한을 넘는 즉시 쿼리가 거부되며, `query_max_duration`은 쿼리 타임아웃으로 나타납니다. 제한은 나머지 설정과 함께 다시 로드되며, 기능 플래그가 설정되지 않으면 효과가 없습니다.

이 제한은 API 요청뿐만 아니라 엔진이 평가하는 모든 쿼리에 적용됩니다. 기록 규칙과 경보 규칙도 적용 대상입니다. 쿼리가 제한을 넘는 규칙은 다른 쿼리 오류와 마찬가지로 평가에 실패하며, 규칙 쿼리의 타임아웃은 `--query.timeout` 대신 `query_max_duration`이 됩니다.

클라이언트는 `max_series`, `max_samples_read`, `max_query_duration` 쿼리 매개변수로 단일 요청에 대해 이 상한들을 낮출 수 있습니다. 운영자가 설정한 상한보다 높은 값을 요청하면 조용히 제한되는 대신 HTTP 400(`bad_data`)으로 거부됩니다. `max_query_duration`의 경우 `query_max_duration`이 설정되지 않은 동안의 상한은 `--query.timeout`입니다. 실질적인 기간 상한보다 높은 `timeout` 매개변수는 그 상한으로 제한됩니다.

`query_max_duration`은 이 기능 플래그가 활성화된 동안에만 `--query.timeout`을 재정의합니다. 명령줄 플래그는 계속 지원되며, 기능이 비활성화되었거나 `query_max_duration`이 설정되지 않은 경우의 타임아웃을 제어합니다.

클라이언트는 [`/api/v1/features`](querying/api.md#features)를 통해 이 기능을 감지할 수 있으며, `api` 범주에 `query_cost`로 보고됩니다.

## 따옴표 없는 UTF-8 이름 출력

`--enable-feature=promql-unquoted-utf8-names`

PromQL이 허용하는 경우 메트릭 이름과 레이블 이름의 유니코드 문자와 점을 따옴표 없이 출력합니다. 기본적으로 출력기는 이전 Prometheus 3.x 릴리스와의 호환성을 위해 전통적인 ASCII 문법을 벗어난 이름을 따옴표로 묶습니다. 따옴표 없는 입력은 이 플래그와 관계없이 허용됩니다.

## 메타데이터 기본 시간 범위

`--enable-feature=metadata-default-time-range`

기본적으로 [`/api/v1/series`](querying/api.md#finding-series-by-label-matchers), [`/api/v1/labels`](querying/api.md#getting-label-names), [`/api/v1/label/<label_name>/values`](querying/api.md#querying-label-values) 엔드포인트는 요청에서 `start`나 `end`를 생략하면 모든 데이터를 쿼리합니다. 이는 높은 부하를 일으킬 수 있습니다. 이 기능을 활성화하면 이 엔드포인트들과 [검색 API](querying/api.md#searching-metric-names-label-names-and-label-values) 엔드포인트가 대신 기본 시간 범위를 적용합니다.

| 요청 | 사용되는 시간 범위 |
|-------------------------|--------------------------|
| `start`와 `end` 모두 없음 | `now - <range>`부터 `now`까지 |
| `end`만 있음 | `end - <range>`부터 `end`까지 |
| `start`만 있음 | `start`부터 `now`까지 |
| `start`와 `end` 있음 | 변경 없음 |

`--web.metadata.default-time-range` 플래그는 `<range>`를 설정합니다. 기본값은 `1h`입니다. Prometheus가 기본 시간 범위를 적용하면 응답에 사용된 시간 범위와 함께 경고가 포함됩니다.

Prometheus 웹 UI는 메트릭 이름 목록과 메트릭 탐색기를 로드할 때 `start`나 `end`를 보내지 않습니다. 이 기능을 활성화하면 이 뷰들은 최근 `<range>`의 이름과 시계열만 표시합니다.

이 기능이 없으면 검색 API 엔드포인트는 최근 1시간이라는 고정 기본값을 유지하며 경고를 반환하지 않습니다.

클라이언트는 [`/api/v1/features`](querying/api.md#features)를 통해 이 기능을 감지할 수 있으며, `api` 범주에 `metadata_default_time_range`로 보고됩니다.
