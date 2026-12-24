<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 템플릿 변수

템플릿 변수를 사용하면 하드코딩된 값(예: 서버 이름, 네임스페이스, 작업 레이블)을 선택 가능한 변수로 대체하여 동적이고 재사용 가능한 대시보드를 만들 수 있습니다. Grafana는 이러한 변수를 대시보드 위쪽에 드롭다운 메뉴로 표시하므로, 보는 사람이 쿼리를 편집하지 않고 표시되는 데이터를 변경할 수 있습니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수 유형

쿼리 변수는 Prometheus를 쿼리하여 드롭다운 값을 채웁니다. 쿼리 변수를 만들 때 Prometheus 데이터 소스를 선택하고 쿼리 유형을 선택합니다.

| 쿼리 유형 | 필수 입력 | 설명                                                                     | 예                                                                                 |
| ----------------- | --------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Label names**   | `metric` (선택 사항)                     | 모든 레이블 이름을 반환하며, 선택적으로 메트릭 정규 표현식으로 필터링합니다.      | 메트릭: `http_requests_total` → 반환: `job`, `instance`, `method`, `status` 등     |
| **Label values**  | `label` (필수), `metric` (선택 사항) | 특정 레이블의 값을 반환하며, 선택적으로 메트릭으로 필터링합니다.             | 레이블: `job`, 메트릭: `http_requests_total` → 반환: `api-server`, `web`, `worker`     |
| **Metrics**       | `metric` (선택 사항)                     | 지정한 정규 표현식과 일치하는 메트릭 이름을 반환합니다.                 | 메트릭: `node_.*` → 반환: `node_cpu_seconds_total`, `node_memory_MemFree_bytes` 등 |
| **Query result**  | `query` (필수)                      | PromQL 쿼리를 실행하고 결과를 변수 값으로 반환합니다.                 | `query_result(up{job="prometheus"})`                                                    |
| **Series query**  | `metric`, `label`또는 둘 다              | 지정한 메트릭 및/또는 레이블 셀렉터와 일치하는 시계열을 반환합니다.       | 메트릭: `http_requests_total`, 레이블: `job="api"`                                       |
| **Classic query** | 쿼리 문자열                            | *사용 중단됨.* `label_values(metric, label)` 같은 함수를 사용하는 레거시 구문입니다. | `label_values(http_requests_total, job)`                                                |

메트릭 이름, 레이블 이름, 레이블 값에 대한 자세한 내용은 [Prometheus 데이터 모델](https://prometheus.io/docs/concepts/data_model/#metric-names-and-labels)을 참고하세요.

### 쿼리 유형 예제

**Label values(모든 작업으로 드롭다운 채우기):**

1. **Type: Query**로 새 변수를 만듭니다.
1. Prometheus 데이터 소스를 선택합니다.
1. **Query type**을 `Label values`로 설정합니다.
1. **Label**을 `job`으로 설정합니다.
1. 모든 메트릭에 걸쳐 쿼리하려면 **Metric**을 비워 둡니다.

이제 변수 드롭다운에 고유한 모든 `job` 레이블 값이 표시됩니다.

**Label values(메트릭으로 필터링):**

CPU 메트릭을 보고하는 인스턴스만 표시하려면 **Label**을 `instance`로, **Metric**을 `node_cpu_seconds_total`로 설정합니다.

**Metrics(패턴으로 사용 가능한 메트릭 찾기):**

드롭다운을 모든 HTTP 카운터 메트릭으로 채우려면 **Query type**을 `Metrics`로 설정하고 **Metric** 필드에 `http_.*_total`을 입력합니다.

**Query result(동적 상위 N개 필터링):**

**Query type**을 `Query result`로 설정하고 다음을 입력합니다.

```promql
query_result(topk(5, sum(rate(http_requests_total[$__range])) by (instance)))
```

결과에서 인스턴스 값을 추출하려면 **Regex**를 `/"([^"]+)"/`로 설정합니다.

대시보드 시간 범위를 변경할 때 상위 5개 인스턴스가 업데이트되도록 **Refresh**를 `On time range change`로 설정합니다.

### 쿼리 옵션

| 옵션 | 설명 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Data source** | 쿼리할 Prometheus 데이터 소스. |
| **Regex** | 반환된 값의 일부를 추출하는 선택적 정규 표현식. 캡처 그룹을 사용합니다. 예를 들어 `/.*instance="([^"]+)".*/`는 시리즈 문자열에서 instance 레이블 값을 추출합니다. |
| **Sort** | 드롭다운 값의 정렬 순서: `Disabled`, `Alphabetical (asc)`, `Alphabetical (desc)`, `Numerical (asc)`, `Numerical (desc)`, `Alphabetical (case-insensitive, asc)`, `Alphabetical (case-insensitive, desc)`. |
| **Refresh** | 값을 업데이트하는 시점: `On dashboard load` 또는 `On time range change`. `$__range`에 의존하는 변수에는 `On time range change`를 사용하세요. |

### 선택 옵션

- **Multi-value:** 여러 값을 한 번에 선택할 수 있습니다. Grafana는 정규 표현식 매칭을 위해 값을 파이프(`|`)로 연결합니다.
- **Include All option:** 모든 값을 선택하는 "All" 옵션을 추가합니다. 다중 값과 결합하면 `value1|value2|value3` 같은 정규 표현식이 생성됩니다.

!!! note

    **Multi-value** 또는 **Include All**이 활성화되면 변수 값이 정규 표현식 패턴이 되므로 쿼리에서 `=`(정확한 일치) 대신 `=~`(정규 표현식 일치)를 사용하세요.

**다중 값 예제:**

```promql
rate(http_requests_total{job=~"$job"}[$__rate_interval])
```

### 간격 및 범위 변수 사용하기

쿼리 변수 정의에서 전역 내장 변수를 사용할 수 있습니다.

| 변수 | 설명 |
| ---------------- | ----------------------------------------------------------------- |
| `$__interval` | 시간 범위와 패널 너비에 따라 계산된 간격. |
| `$__interval_ms` | `$__interval`과 같으며 밀리초 단위입니다. |
| `$__range` | 현재 대시보드 시간 범위의 기간(예: `1h`). |
| `$__range_s` | 초 단위의 기간. |
| `$__range_ms` | 밀리초 단위의 기간. |

자세한 내용은 [전역 내장 변수](../../../visualizations/dashboards/variables/add-template-variables.md#global-variables)를 참고하세요.

`label_values` 함수(Classic 쿼리 유형)는 이러한 변수를 지원하지 않습니다. 대신 `query_result()`와 함께 `Query result` 유형을 사용하세요.

```promql
query_result(max_over_time(up{job="$job"}[${__range_s}s]) == 1)
```

시간 범위가 변경될 때 값을 업데이트하려면 변수의 **Refresh**를 `On time range change`로 설정합니다.

## `$__rate_interval` 사용하기

`$__rate_interval`은 `rate()` 및 `increase()`와 함께 사용하도록 설계된 Grafana 전용 변수입니다. 최소 네 개의 스크레이프 샘플을 포착할 만큼 충분히 큰 범위 윈도를 보장하여 결과의 빈틈이나 부정확성을 방지합니다.

**고정된 간격이나 `$__interval` 대신 항상 `$__rate_interval`을 사용하세요.**

```promql
rate(http_requests_total[$__rate_interval])
```

다음은 사용하지 마세요.

```promql
rate(http_requests_total[5m])       # breaks at different zoom levels
rate(http_requests_total[$__interval])  # can be too small for rate()
```

### `$__rate_interval` 계산 방식

```
max($__interval + scrape_interval, 4 * scrape_interval)
```

여기에서 `scrape_interval`은 다음과 같습니다.

1. 설정된 경우 쿼리별 **Min step** 설정.
2. 그렇지 않으면 데이터 소스의 **Scrape interval** 설정(데이터 소스 설정의 Interval behavior 아래).

패널 수준의 `min interval`은 해상도 설정의 영향을 받으며 이 계산에 반영되지 않습니다.

### `$__rate_interval` 올바르게 설정하기

`$__rate_interval`이 신뢰할 수 있는 결과를 생성하려면 스크레이프 간격이 실제 Prometheus 스크레이프 설정과 일치해야 합니다.

1. Prometheus 데이터 소스 설정을 엽니다.
1. **Interval behavior** 아래에서 **Scrape interval**을 Prometheus 설정 파일의 `scrape_interval`과 일치하도록 설정합니다(예: `30s` 또는 `1m`).
1. 타깃마다 스크레이프 간격이 다르면 데이터 소스 스크레이프 간격을 사용 중인 **가장 긴** 간격으로 설정하거나, 쿼리별 **Min step**을 사용하여 특정 패널에서 재정의합니다.

### 흔한 함정

- **스크레이프 간격 설정이 없거나 잘못됨:** 데이터 소스 스크레이프 간격이 기본값 `15s`로 남아 있지만 실제 Prometheus 스크레이프 간격이 `60s`이면 `$__rate_interval`이 너무 작은 윈도를 계산합니다. 그러면 윈도 안에 데이터 포인트가 충분하지 않아 `rate()`가 데이터를 반환하지 않습니다.

- **편집 모드와 대시보드의 값이 다름:** 쿼리를 편집할 때 패널은 전체 너비로 표시됩니다. 대시보드에서는 패널이 더 좁을 수 있으며, 그러면 `$__interval`과 그에 따른 `$__rate_interval`이 커집니다. 편집 모드에서 동작하는 쿼리가 대시보드에서는 다른 결과(또는 빈틈)를 생성할 수 있습니다.

- **LBAC가 활성화된 데이터 소스:** 레이블 기반 접근 제어(LBAC)를 사용하는 데이터 소스는 상위 데이터 소스의 스크레이프 간격 설정을 상속하지 않을 수 있습니다. 올바른 `$__rate_interval` 계산을 보장하려면 각 쿼리 패널에 **Min step**을 명시적으로 설정하세요.

- **고정된 간격의 기록 규칙:** 기록 규칙 쿼리에서 `$__rate_interval`을 사용하면 간격이 평가 컨텍스트에 따라 달라집니다. 기록 규칙에는 `$__rate_interval` 대신 고정된 간격(예: `[5m]`)을 사용하세요.

`$__rate_interval` 문제 해결은 [Rate 간격이 데이터를 반환하지 않거나 잘못된 값을 반환함](../troubleshooting/index.md#rate_interval-returns-no-data-or-incorrect-values)을 참고하세요.

추가 배경 정보는 [$\_\_rate_interval for Prometheus rate queries that just work](https://grafana.com/blog/2020/09/28/new-in-grafana-7.2-__rate_interval-for-prometheus-rate-queries-that-just-work/)를 참고하세요.

## 변수 구문

Prometheus 데이터 소스는 세 가지 변수 구문을 지원합니다.

| 구문 | 예 | 용도 |
| ------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `$varname` | `rate(http_requests_total{job=~"$job"}[$__rate_interval])` | 간단하고 읽기 쉽습니다. 단어 중간에는 사용할 수 없습니다. |
| `${varname}` | `rate(http_requests_total{job=~"${job}"}[$__rate_interval])` | 변수가 다른 텍스트와 붙어 있을 때 사용합니다(예: `${env}-cluster`). |
| `[[varname]]` | `rate(http_requests_total{job=~"[[job]]"}[$__rate_interval])` | 레거시 구문. 하위 호환성을 위해 지원됩니다. |

!!! note

    **Multi-value** 또는 **Include All**이 활성화되면 변수 값이 정규 표현식 패턴이 됩니다(예: `value1|value2`). 레이블 매처에서 `=` 대신 `=~`를 사용하세요.

## Filters 변수

Prometheus는 대시보드를 보는 사람이 쿼리를 편집하지 않고 레이블 필터를 동적으로 추가할 수 있는 [Filters](../../../visualizations/dashboards/build-dashboards/filter-group-by/index.md) 변수 유형(이전 이름은 "ad hoc filters")을 지원합니다.

!!! note

    **Filter and Group by** 기능은 Prometheus 및 Loki 데이터 소스에 그룹화 지원을 추가하여 Filters 변수를 확장합니다. 자세한 내용은 [Filter and Group by](../../../visualizations/dashboards/build-dashboards/filter-group-by/index.md)를 참고하세요.

Filters 변수를 설정하려면 다음과 같이 합니다.

1. **Type: Filters**로 새 변수를 만듭니다.
1. Prometheus 데이터 소스를 선택합니다.
1. 대시보드를 저장합니다.

변수를 추가하면 대시보드 위쪽에 필터 막대가 나타납니다. 보는 사람은 레이블, 연산자(`=`, `!=`, `=~`, `!~`), 값을 선택하여 필터를 추가할 수 있습니다. Grafana는 이러한 필터를 대시보드의 **모든** Prometheus 쿼리에 자동으로 적용합니다.

**예:** 보는 사람이 필터 `namespace = production`을 추가합니다. 이제 쿼리를 수정하지 않아도 대시보드의 모든 쿼리에 `{namespace="production"}`이 포함됩니다.

!!! note

    필터는 선택한 데이터 소스를 사용하는 모든 쿼리에 적용됩니다. 특정 패널에만 선택적으로 적용할 수는 없습니다.

## 관련 자료

- [쿼리 편집기](../query-editor/index.md): PromQL 쿼리에서 변수를 사용합니다.
- [어노테이션](../annotations/index.md): 어노테이션 쿼리에서 템플릿 변수를 사용합니다.
- [문제 해결](../troubleshooting/index.md): 변수 관련 쿼리 문제를 해결합니다.
