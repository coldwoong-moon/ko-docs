<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/prometheus/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 쿼리 편집기

Prometheus 쿼리 편집기를 사용하면 Prometheus 호환 데이터 소스에 대한 PromQL 쿼리를 작성할 수 있습니다. PromQL을 작성하지 않고 쿼리를 구성하는 시각적 쿼리 빌더, 자동 완성과 구문 강조를 갖춘 코드 편집기, 다양한 시각화 유형을 위한 설정 가능한 출력 형식이 포함되어 있습니다.

쿼리 편집기는 [Explore 페이지](../../../visualizations/explore/index.md)에서, 또는 임의의 대시보드 패널에서 패널 제목을 클릭하고 **Edit**을 선택하여 접근할 수 있습니다. Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요. PromQL에 대한 자세한 내용은 [Prometheus 쿼리하기](https://prometheus.io/docs/prometheus/latest/querying/basics/)를 참고하세요.

쿼리 편집기에는 두 가지 모드가 있습니다.

- [Builder 모드](#builder-mode): PromQL을 직접 작성하지 않고 쿼리를 구성하는 시각적 인터페이스.
- [Code 모드](#code-mode): PromQL을 직접 작성하는, 자동 완성을 갖춘 텍스트 편집기.

Grafana는 두 모드를 동기화하므로 서로 전환할 수 있습니다. 모드를 전환하는 동안 쿼리에서 문제를 감지하면 경고 메시지도 표시합니다.

## 쿼리 옵션

다음 옵션은 Builder 모드와 Code 모드에서 모두 사용할 수 있습니다. 쿼리가 실행되는 방식과 결과가 표시되는 방식을 제어합니다.

### Legend

패널 범례에서 시계열의 표시 이름을 제어합니다.

- **Auto:** 고유한 레이블만 표시하고 반환된 모든 시리즈에 공통된 레이블은 숨깁니다. 많은 시리즈가 같은 레이블을 공유할 때 더 깔끔한 범례를 만듭니다.
- **Verbose:** 모든 시리즈에 대해 모든 레이블 이름을 표시합니다.
- **Custom:** 레이블 템플릿을 사용하여 범례를 정의할 수 있습니다. 예를 들어 `{{hostname}}`은 `hostname` 레이블의 값으로 대체됩니다. 다른 범례 모드로 전환하려면 입력을 지우고 필드 바깥쪽을 클릭합니다.

### Min step

쿼리가 반환하는 데이터 포인트 사이의 최소 간격을 설정합니다. 예를 들어 `1h`로 설정하면 데이터가 최소 한 시간 간격으로 반환됩니다. 이 설정은 `$__interval` 및 `$__rate_interval` 매크로를 지원합니다.

!!! note

    쿼리의 시간 범위는 단계 크기에 맞춰 정렬되므로 반환되는 데이터의 실제 시작 및 종료 시간이 조정될 수 있습니다.

### Format

쿼리 결과를 해석하고 패널에 표시하는 방식을 결정합니다.

- **Time series:** 기본 형식. 그래프 패널에 적합한 시간 인덱스 시리즈로 데이터를 반환합니다.
- **Table:** 데이터를 테이블 형식으로 표시합니다. [Table 패널](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)에서만 동작합니다.
- **Heatmap:** 누적 히스토그램을 일반 히스토그램으로 변환하고 시리즈를 버킷 경계로 정렬하여 히스토그램 유형 메트릭을 [Heatmap 패널](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)에 표시합니다.

### Type

쿼리 유형을 결정합니다.

- **Both:** 기본값. Range 쿼리와 Instant 쿼리를 모두 실행하고 결합된 결과를 반환합니다.
- **Range:** 각 시리즈가 선택한 시간 범위에 걸친 여러 데이터 포인트를 포함하는 시계열 집합을 반환합니다. 그래프 시각화(선, 막대, 점, 누적)에 사용하세요.
- **Instant:** 시리즈당 단일 데이터 포인트(선택한 시간 범위 내의 가장 최근 값)를 반환합니다. stat 패널, 테이블 또는 게이지에 사용하세요. 인스턴트 쿼리 결과를 시계열 패널에서 시각화하려면 `Transform` 프로퍼티를 `Constant`로 설정한 필드 재정의를 추가합니다. 자세한 내용은 [시계열 Transform 옵션](../../../visualizations/panels-visualizations/visualizations/time-series/index.md#transform)을 참고하세요.

쿼리 유형은 집계가 계산되는 방식을 바꾸지 않습니다. 두 유형 모두 `sum`, `avg`, `count` 같은 집계 연산자를 포함하여 같은 PromQL 표현식을 평가합니다. 유형은 Grafana가 몇 개의 시점을 평가하는지만 제어합니다.

- **Instant** 쿼리는 선택한 시간 범위의 끝에서 표현식을 한 번 평가하고 시리즈당 단일 값을 반환합니다.
- **Range** 쿼리는 범위 전체의 모든 단계에서 같은 표현식을 평가하고 각 단계에서 시리즈당 값을 반환합니다.

두 유형 모두 평가되는 각 타임스탬프에서 같은 집계를 실행하므로, Instant 쿼리는 동등한 Range 쿼리의 가장 최근 데이터 포인트와 같은 값을 반환합니다. 예를 들어 `sum(rate(http_requests_total[5m]))`는 Instant 쿼리로는 하나의 값을, Range 쿼리로는 그 값의 전체 이력을 반환하며, 마지막 Range 데이터 포인트가 Instant 결과와 일치합니다.

표시하려는 내용에 따라 유형을 선택하세요.

- stat, 게이지 또는 단일 행 테이블처럼 현재 값만 필요하면 **Instant**를 사용합니다.
- 시계열 그래프처럼 시간에 따라 값이 어떻게 변하는지 보아야 하면 **Range**를 사용합니다.
- 하나의 쿼리에서 추세와 현재 값을 모두 원하면 **Both**를 사용합니다. 이 경우 Prometheus에 두 개의 쿼리를 실행합니다.

!!! note

    Grafana는 동적으로 계산된 단계 간격에 맞춰 쿼리 시간 범위를 조정합니다. 이를 통해 일관된 메트릭 시각화를 보장하고 Prometheus 결과 캐싱을 지원합니다. 하지만 이러한 정렬 때문에 그래프 오른쪽 가장자리의 약간의 빈틈이나 이동된 시작 시간 같은 사소한 시각적 차이가 생길 수 있습니다. 예를 들어 `15s` 단계는 타임스탬프를 15초로 나누어떨어지는 Unix 시간에 맞춥니다. `1w` Min step은 범위를 한 주의 시작(Prometheus에서는 목요일 00:00 UTC)에 맞춥니다.

### Exemplars

토글을 켜면 그래프에 exemplar가 포함됩니다. Exemplar는 집계된 메트릭 데이터를 특정 트레이스 예시에 연결하여 급증 지점에서 관련 트레이스로 바로 이동할 수 있게 합니다. 자세한 내용은 [예시(exemplar) 소개](../../../fundamentals/exemplars/index.md)를 참고하세요.

!!! note

    Instant 쿼리 유형에서는 exemplar를 사용할 수 없습니다.

## Builder 모드

**Builder 모드**는 시각적 인터페이스를 사용하여 쿼리를 작성하도록 도와줍니다. 이 옵션은 PromQL 경험이 적은 사용자에게 가장 적합합니다.

Builder 모드에는 다음 구성 요소가 있습니다.

- **Kick start your query:** 클릭하면 여러 연산이 포함된 쿼리를 빠르게 작성하는 데 도움이 되는 미리 정의된 연산 패턴을 볼 수 있습니다.
    - Rate 쿼리 시작 패턴
    - 히스토그램 쿼리 시작 패턴
    - 이항 쿼리 시작 패턴

    각 항목 옆의 화살표를 클릭하면 사용 가능한 옵션이 표시됩니다.

- **Explain:** 토글을 켜면 모든 쿼리 구성 요소와 연산에 대한 단계별 설명이 표시됩니다.

### 메트릭 선택하기

- **Metric:** 드롭다운에서 메트릭을 선택합니다. 데이터 소스는 선택한 시간 범위에 따라 사용 가능한 메트릭을 제공합니다. 입력하여 목록을 검색하고 필터링할 수 있습니다. 책 아이콘을 클릭하면 [Metrics explorer](#metrics-explorer)가 열립니다.
- **Label filters:** 메트릭을 필터링할 레이블과 값을 선택합니다. `+` 버튼으로 필터를 추가하고 `x` 버튼으로 제거합니다. 메트릭을 선택하면 데이터 소스가 서버에 사용 가능한 레이블과 값을 요청합니다.

### 연산 추가하기

쿼리에 연산을 추가하려면 **+ Operations**를 클릭합니다. 쿼리 편집기는 연산을 다음 범주로 묶습니다.

- [집계](https://prometheus.io/docs/prometheus/latest/querying/operators/#aggregation-operators): `sum`, `avg`, `count`, `min`, `max` 등.
- [범위 함수](https://prometheus.io/docs/prometheus/latest/querying/functions/#functions): `rate`, `increase`, `irate`, `avg_over_time` 등.
- [함수](https://prometheus.io/docs/prometheus/latest/querying/functions/#functions): `abs`, `ceil`, `histogram_quantile` 등.
- [이항 연산](https://prometheus.io/docs/prometheus/latest/querying/operators/#binary-operators): 산술 및 비교 연산자.
- [삼각 함수](https://prometheus.io/docs/prometheus/latest/querying/functions/#trigonometric-functions): `acos`, `asin`, `atan` 등.
- 시간 함수: `time`, `timestamp`, `day_of_week` 등.

모든 연산은 연산 헤더 아래에 함수 매개변수를 표시합니다. 일부 연산에서는 특정 레이블(예: `by` 또는 `without` 절)을 적용할 수 있습니다.

유효하지 않은 쿼리가 만들어지는 방식으로 연산을 추가하면, 쿼리 편집기가 유효한 쿼리 구조를 유지하도록 연산을 올바른 위치에 자동으로 배치합니다.

### 힌트

쿼리 편집기는 선택한 특정 메트릭에 가장 적합한 연산을 감지할 수 있습니다. 감지하면 **+ Operations** 버튼 옆에 힌트를 표시합니다. 힌트를 클릭하면 제안된 연산이 추가됩니다.

### Metrics explorer

메트릭 선택기 옆의 책 아이콘을 클릭하여 Metrics explorer를 엽니다. 모든 메트릭을 각 메트릭의 이름, 유형, 설명을 보여 주는 페이지로 나뉜 목록에 표시합니다.

**Additional Settings** 아래에서 다음 옵션을 사용할 수 있습니다.

- **Include description in search:** 이름과 설명으로 모두 검색합니다.
- **Include results with no metadata:** 유형이나 설명 메타데이터가 없는 메트릭을 포함합니다.
- **Disable text wrap:** 긴 메트릭 이름의 텍스트 줄바꿈을 비활성화합니다.
- **Enable regex search:** 정규 표현식으로 메트릭 이름을 필터링합니다. 추가 API 호출을 사용합니다.

!!! note

    Metrics explorer(Builder 모드)와 [Metrics browser(Code 모드)](#metrics-browser)는 별개의 구성 요소입니다. Metrics explorer는 레이블을 둘러보지 않지만 Metrics browser는 메트릭의 모든 레이블을 표시할 수 있습니다.

## Code 모드

**Code 모드**는 PromQL을 직접 작성하는 것을 선호하는 숙련된 Prometheus 사용자를 위한 것입니다. PromQL에 대한 자세한 내용은 [Prometheus 쿼리하기](https://prometheus.io/docs/prometheus/latest/querying/basics/)를 참고하세요.

Code 모드는 다음을 제공합니다.

- **자동 완성:** 입력할 때 메트릭, 레이블, 함수, 집계, 키워드를 제안합니다. 드롭다운에는 가능한 경우 제안된 항목에 대한 문서가 포함됩니다.
- **구문 강조:** 읽기 쉽도록 PromQL 구문을 색으로 구분합니다.
- **Metrics browser:** **Metrics browser** 옆의 화살표를 클릭하여 엽니다.

### Metrics browser

Metrics browser는 사용 가능한 메트릭과 레이블을 탐색하여 기본적인 쿼리를 작성하는 데 도움이 됩니다.

1. **1단계:** 메트릭을 선택합니다. 브라우저가 사용 가능한 레이블을 해당 메트릭에 적용되는 것으로 좁힙니다.
2. **2단계:** 하나 이상의 레이블을 선택합니다.
3. **3단계:** 쿼리 범위를 좁히기 위해 각 레이블의 값을 선택합니다.
4. **4단계:** 작업을 선택합니다.
    - **Use query:** 셀렉터를 쿼리 편집기에 삽입합니다.
    - **Use as rate query:** `rate(...[$__rate_interval])`로 감싼 셀렉터를 삽입합니다.
    - **Validate selector:** 셀렉터가 유효한지 확인하고 일치하는 시리즈 수를 표시합니다.
    - **Clear:** 선택을 초기화합니다.

!!! note

    정확한 메트릭 이름이 기억나지 않으면 몇 가지 레이블을 선택하는 것부터 시작하여 목록을 필터링하고 옵션을 좁히세요.

Metrics browser의 모든 목록에는 검색 필드가 있습니다. **Values** 섹션에서는 단일 검색 필드가 선택한 모든 레이블에 걸쳐 필터링합니다.

## 일반적인 쿼리 패턴

다음 예제는 자주 사용되는 PromQL 패턴을 보여 줍니다. 각 예제에는 PromQL 표현식과 사용할 쿼리 옵션에 대한 안내가 포함되어 있습니다.

### 서비스별 요청률

서비스별로 나눈 초당 HTTP 요청률을 계산합니다.

```promql
sum(rate(http_requests_total[$__rate_interval])) by (service)
```

| 옵션     | 설정                          |
| -------- | -------------------------------- |
| Legend   | `{{service}}` (Custom)           |
| Type     | Range                            |
| Min step | 비워 둠(`$__interval` 사용) |

**Builder 모드 단계:** `http_requests_total` 선택 → **Range functions > Rate** 연산 추가 → **Aggregations > Sum** 연산 추가 → `by` 레이블을 `service`로 설정.

### 오류율 백분율

5xx 오류를 반환한 요청의 백분율을 계산합니다.

```promql
sum(rate(http_requests_total{status=~"5.."}[$__rate_interval])) / sum(rate(http_requests_total[$__rate_interval])) * 100
```

| 옵션   | 설정                 |
| ------ | ----------------------- |
| Legend | `Error rate %` (Custom) |
| Type   | Range                   |
| Format | Time series             |

### 히스토그램 분위수(p95 지연 시간)

히스토그램 메트릭에서 95번째 백분위수 요청 소요 시간을 계산합니다.

```promql
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[$__rate_interval])) by (le))
```

| 옵션   | 설정                |
| ------ | ---------------------- |
| Legend | `p95 latency` (Custom) |
| Type   | Range                  |

**Builder 모드 단계:** `http_request_duration_seconds_bucket` 선택 → **Range functions > Rate** 추가 → `by` 레이블이 `le`인 **Aggregations > Sum** 추가 → 값이 `0.95`인 **Functions > Histogram quantile** 추가.

### 레이블별 집계(인스턴스별 CPU 사용률)

인스턴스별로 그룹화한 평균 CPU 사용률 백분율을 계산합니다.

```promql
100 - (avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[$__rate_interval])) * 100)
```

| 옵션     | 설정                            |
| -------- | ---------------------------------- |
| Legend   | `{{instance}}` (Custom)            |
| Type     | Range                              |
| Min step | `15s` (스크레이프 간격과 일치) |

### 여러 쿼리 표현식(사용 가능한 메모리 백분율)

여러 쿼리와 표현식을 사용하여 파생된 값을 계산합니다. 쿼리 편집기에서 여러 쿼리(A, B)와 수학 표현식(C)을 추가합니다.

**쿼리 A**(전체 메모리):

```promql
node_memory_MemTotal_bytes
```

**쿼리 B**(사용 가능한 메모리):

```promql
node_memory_MemAvailable_bytes
```

**표현식 C**(사용 가능한 백분율). 추가하려면 **+ Expression**을 클릭하고 **Math**를 선택합니다.

```
$B / $A * 100
```

쿼리 A와 B를 **Type: Instant**로 설정하고 시각화에서 숨깁니다(눈 아이콘 클릭). 표현식 C만 표시합니다.

### 경보 호환 쿼리(타깃 다운)

스크레이프 타깃이 다운되었을 때 발생하는 간단한 경보 쿼리입니다.

```promql
up{job="my-service"} == 0
```

| 옵션   | 설정     |
| ------ | ----------- |
| Type   | Both        |
| Format | Time series |

!!! note

    경보 쿼리는 템플릿 변수(`$variable`)를 지원하지 않습니다. 경보 규칙용 쿼리를 작성할 때는 고정된 레이블 값을 사용하세요.

## 쿼리 인스펙터 사용하기

쿼리 인스펙터는 예상치 못한 결과를 반환하거나 데이터를 반환하지 않는 쿼리를 디버깅하는 데 도움이 됩니다. 열려면 다음과 같이 합니다.

1. 패널 편집 뷰에서 (쿼리 편집기 아래의) **Query inspector**를 클릭합니다.
1. 다음 탭을 검토합니다.
    - **Query:** 평가된 PromQL 표현식, 시간 범위, 단계 간격을 포함하여 Prometheus로 전송된 정확한 요청을 보여 줍니다. 템플릿 변수가 올바르게 확인되었는지 검증하는 데 사용하세요.
    - **Data:** 원시 응답 데이터를 보여 줍니다. 비어 있으면 쿼리와 일치하는 시리즈가 없는 것입니다.
    - **Stats:** 요청 시간과 응답 크기를 보여 줍니다.

일반적인 디버깅 단계는 다음과 같습니다.

1. **반환된 데이터 없음:** Query 탭에서 템플릿 변수가 빈 값으로 확인되었는지 살펴봅니다. Grafana 고유의 문제를 배제하려면 Prometheus 내장 표현식 브라우저(`/graph`)에서 쿼리를 직접 실행해 봅니다.
1. **예상보다 적은 시리즈:** 레이블 필터가 너무 제한적이지 않은지 확인합니다. 필터를 하나씩 제거하여 어떤 필터가 데이터를 제외하는지 찾습니다.
1. **"Too many data points" 또는 타임아웃:** 시간 범위를 줄이거나, Min step을 늘리거나, 집계를 추가하여 카디널리티를 줄입니다. [카디널리티가 높은 데이터 쿼리하기](#query-high-cardinality-data)를 참고하세요.

## 카디널리티가 높은 데이터 쿼리하기

카디널리티가 높은 메트릭(고유한 레이블 조합이 많은 메트릭)을 긴 시간 범위에 걸쳐 쿼리하면 쿼리가 타임아웃되거나 메모리 제한을 초과할 수 있습니다. 카디널리티가 높은 데이터를 효과적으로 쿼리하려면 다음 방법을 따르세요.

- **먼저 집계한 다음 필터링하기:** 다른 연산을 적용하기 전에 `sum()`, `avg()` 또는 `count()`를 사용하여 시리즈 수를 줄입니다. 예를 들어 `sum(rate(metric[5m])) by (service)`는 모든 개별 Pod 수준 시리즈를 쿼리하는 것보다 훨씬 비용이 적습니다.
- **반복되는 쿼리에 기록 규칙 사용하기:** 대시보드 패널이 로드될 때마다 비용이 큰 같은 표현식을 쿼리한다면 [Prometheus 기록 규칙](https://prometheus.io/docs/prometheus/latest/configuration/recording_rules/)을 만들어 결과를 미리 계산합니다.
- **템플릿 변수로 범위 지정하기:** 모든 레이블을 한 번에 쿼리하는 대신 대시보드 [템플릿 변수](../template-variables/index.md)를 사용하여 특정 `namespace`, `cluster` 또는 `job`을 선택합니다.
- **개요 패널의 Min step 늘리기:** 며칠 또는 몇 주에 걸친 추세를 보여 주는 패널에는 더 높은 **Min step**(예: `5m` 또는 `15m`)을 설정하여 요청하는 데이터 포인트 수를 줄입니다.
- **Max data points 설정하기:** **Max data points** 쿼리 옵션을 사용하여 넓은 시간 범위의 해상도를 제한합니다.
- **Adaptive Metrics 사용하기(Grafana Cloud):** [Adaptive Metrics](https://grafana.com/docs/grafana-cloud/cost-management-and-billing/reduce-costs/metrics-costs/control-metrics-usage-via-adaptive-metrics/)는 전체 해상도로 쿼리되지 않는 메트릭의 카디널리티를 자동으로 줄입니다.

쿼리가 메모리 또는 샘플 제한에 도달하면 [카디널리티가 높은 쿼리의 메모리 제한 초과](../troubleshooting/index.md#memory-limit-exceeded-for-high-cardinality-queries)를 참고하세요.

## 예상되는 PromQL 동작

다음 동작은 자주 버그로 오해되지만 예상되는 Prometheus 동작입니다.

### `increase()`가 정수 카운터에서 소수 값을 반환함

`increase()`는 선형 보간을 사용하여 지정된 시간 윈도의 증가량을 추정합니다. 스크레이프 타임스탬프가 윈도 경계와 정확히 일치하는 경우가 드물기 때문에 결과가 보간되며, 정수 카운터에서도 소수 값이 나옵니다.

이는 예상된 동작입니다. 정수 결과가 필요하면 표현식을 `ceil()` 또는 `floor()`로 감싸세요.

```promql
ceil(increase(http_requests_total[5m]))
```

### `rate()`가 시간이 지날수록 커지는 것처럼 보임

`rate()`가 일정한 초당 비율 대신 계속 증가하는 값을 보여 준다면, 가장 흔한 원인은 여러 인스턴스가 구별되는 고유한 레이블 없이 같은 시계열에 쓰는 것입니다. Prometheus는 이를 인위적으로 증가하는 카운터를 가진 단일 시리즈로 병합합니다.

이를 해결하려면 모든 스크레이프 타깃에 고유한 레이블(예: `instance`, `pod` 또는 `node`)이 있는지 확인하세요. 그런 다음 명시적으로 집계합니다.

```promql
sum(rate(http_requests_total[5m])) by (job)
```

배포나 스케일링 이벤트 후에 이 현상이 나타나면 서비스 디스커버리가 각 타깃에 고유한 `instance` 레이블을 할당하는지 확인하세요.

### 파드 재시작 후 카운터 초기화로 인한 급증

모니터링되는 프로세스가 재시작되면 카운터가 0으로 초기화됩니다. Prometheus는 카운터 초기화 감지로 이를 처리합니다. `rate()`와 `increase()`는 초기화를 고려하여 음수 값을 생성하지 않습니다. 하지만 재시작 후 첫 번째 스크레이프가 재시작 이후 누적된 전체 카운터 값을 보고하기 때문에 초기화 지점에서 짧은 급증이 보일 수 있습니다.

시각적 영향을 최소화하려면 다음과 같이 하세요.

- 여러 스크레이프 간격에 걸친 윈도(예: `$__rate_interval`)에 `rate()`를 사용하여 급증이 평균에 묻히도록 합니다.
- 중요한 대시보드에는 더 긴 범위 벡터로 평활화를 적용하거나 `rate()` 위에 `avg_over_time()`을 사용합니다.
- 잦은 파드 재시작으로 큰 급증이 보인다면 쿼리에서 급증을 숨기려 하기보다 재시작 빈도를 조사하세요.

### 레이블 카디널리티로 인한 "too many time series" 오류

레이블 필터를 추가해도 결과 수가 줄지 않는다면 메트릭에 카디널리티가 높은 레이블(예: `request_id` 또는 `user_id`)이 있을 수 있습니다. Prometheus TSDB 상태 페이지(`/tsdb-status`)나 Grafana Metrics explorer를 사용하여 카디널리티가 높은 레이블 조합을 식별한 다음, 스크레이프 시점에 불필요한 레이블을 삭제하거나 쿼리에서 집계를 사용하세요.

## 관련 자료

- [템플릿 변수](../template-variables/index.md): `$namespace` 또는 `$job` 같은 변수를 사용하여 동적이고 재사용 가능한 대시보드를 만듭니다.
- [어노테이션](../annotations/index.md): 패널에 Prometheus 이벤트를 겹쳐 표시합니다.
- [경보](../alerting/index.md): Prometheus 쿼리에서 경보 규칙을 만듭니다.
- [문제 해결](../troubleshooting/index.md): 일반적인 쿼리 오류와 성능 문제를 해결합니다.
