<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Google Cloud Monitoring 쿼리 편집기

이 주제에서는 Google Cloud Monitoring 데이터 소스에만 해당하는 쿼리 방법을 설명합니다.
Grafana에서 데이터 소스를 쿼리하는 일반적인 문서는 [데이터 쿼리 및 변환](../../../visualizations/panels-visualizations/query-transform-data/index.md)을 참고하세요.

## 쿼리 유형

Google Cloud Monitoring 쿼리 편집기는 다음 쿼리 유형을 지원합니다.

| 쿼리 유형 | 설명 |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [**Builder**](#query-metrics) | 서비스, 메트릭, 필터, 집계 옵션을 선택하여 메트릭 쿼리를 시각적으로 작성합니다. |
| [**MQL**](#use-the-monitoring-query-language) | 고급 사용 사례를 위해 Monitoring Query Language로 쿼리를 작성합니다. |
| [**Service Level Objectives (SLO)**](#query-service-level-objectives) | SLO 데이터를 쿼리하여 서비스 신뢰성과 오류 예산을 추적합니다. |
| [**PromQL**](#query-with-promql) | Google Cloud Monitoring 메트릭에 대해 Prometheus 스타일 쿼리를 작성합니다. |

## 메트릭 쿼리하기

[그림: Google Cloud Monitoring 메트릭 쿼리 빌더](https://grafana.com/static/img/docs/google-cloud-monitoring/metric-query-builder-8-0.png)

메트릭 쿼리 편집기를 사용하면 메트릭을 선택하고, 레이블과 시간별로 그룹화하고 집계하며, 필터를 사용하여 쿼리할 시계열을 지정할 수 있습니다.

### 메트릭 쿼리 만들기

1. **Query type** 드롭다운에서 **Builder**를 선택합니다.
1. **Project** 드롭다운에서 프로젝트를 선택합니다.
1. **Service** 드롭다운에서 Google Cloud Platform 서비스를 선택합니다.
1. **Metric** 드롭다운에서 메트릭을 선택합니다.
1. *(선택 사항)* 필터 및 그룹화 기준 섹션의 더하기와 빼기 아이콘을 사용하여 필터나 그룹화 기준 절을 추가하고 제거합니다.

Google Cloud Monitoring은 `GAUGE`, `DELTA,` `CUMULATIVE` 같은 여러 메트릭 유형을 지원합니다.
각 유형은 리듀서와 정렬 함수 같은 서로 다른 집계 옵션을 지원합니다. 또한 메트릭에는 스칼라 또는 분포일 수 있는 특정 값 유형이 있습니다.

메트릭 쿼리 편집기는 선택한 메트릭에 사용할 수 있는 집계 방법을 나열하고, 메트릭을 선택하면 기본 집계, 리듀서, 정렬 함수를 설정합니다.

메트릭 값 유형이 분포이면 집계는 기본적으로 평균으로 설정됩니다. 스칼라 값 유형의 경우 기본 집계가 없습니다.

메트릭의 전체 목록은 [Google Cloud 메트릭 목록](https://cloud.google.com/monitoring/api/metrics_gcp)을 참고하세요. 메트릭 종류와 값 유형에 대한 자세한 내용은 [메트릭 종류와 값 유형](https://cloud.google.com/monitoring/api/v3/kinds-and-types)을 참고하세요.

!!! note

    분포 메트릭은 일반적으로 히트맵이나 히스토그램으로 시각화하는 것이 가장 좋습니다. 이렇게 시각화할 때는 집계가 필요하지 않습니다. 그러나 다른 시각화 유형에서는 집계되지 않은 분포 메트릭을 쿼리하려고 할 때 반환될 수 있는 버킷의 수 때문에 성능 저하가 나타날 수 있습니다. 분포 메트릭을 시각화하는 방법에 대한 자세한 내용은 [이 페이지](https://cloud.google.com/monitoring/charts/charting-distribution-metrics)를 참고하세요.

### 필터 적용하기

**필터를 추가하고 적용하려면 다음을 수행합니다.**

1. 필터 섹션에서 더하기 아이콘을 클릭합니다.
1. 필터링 기준이 될 필드를 선택합니다.
1. `instance_name = grafana-1` 같은 필터 값을 입력합니다.

필터를 제거하려면 휴지통 아이콘을 클릭합니다.

#### 단순 와일드카드 사용하기

연산자를 `=` 또는 `!=`로 설정하면 필터 값 필드에 와일드카드를 추가할 수 있습니다.

예를 들어 `us-*`를 입력하면 "us-"로 시작하는 모든 값을 캡처하고, `*central-a`를 입력하면 "central-a"로 끝나는 모든 값을 캡처합니다.
`*-central-*`는 "-central-"이라는 부분 문자열이 있는 모든 값을 캡처합니다.

단순 와일드카드는 정규 표현식보다 성능이 좋습니다.

#### 정규 표현식 사용하기

연산자를 `=~` 또는 `!=~`로 설정하면 필터 값 필드에 정규 표현식을 추가할 수 있습니다.

예를 들어 `us-central[1-3]-[af]`를 입력하면 "us-central"로 시작하고 그 뒤에 1에서 3 사이의 숫자, 대시, "a" 또는 "f"가 차례로 오는 모든 값과 일치합니다.

이러한 정규 표현식을 만들 때 앞뒤에 슬래시를 붙일 필요가 없습니다.

### 전처리 옵션 설정하기

선택한 메트릭의 메트릭 유형이 `DELTA` 또는 `CUMULATIVE`이면 쿼리 편집기에 전처리 옵션이 표시됩니다.

- **Rate** 옵션은 데이터 포인트를 정렬하고 시계열별 변화율로 변환합니다.
- **Delta** 옵션은 데이터 포인트를 시계열별 델타(차이)로 정렬합니다.

### 시계열 그룹화하기

여러 시계열을 결합하고 메트릭에 대해 반환되는 데이터양을 줄이려면 그룹화와 함수를 지정합니다.

#### 그룹화 기준

**Group By** 세그먼트를 사용하여 리소스 또는 메트릭 레이블을 그룹화하면 시계열 수가 줄고 결과가 그룹별로 집계됩니다.

예를 들어 `instance_name`으로 그룹화하면 Grafana는 지정한 Compute 인스턴스에 대해 집계된 메트릭을 표시합니다.

##### 메타데이터 레이블

리소스 메타데이터 레이블에는 Google Cloud에서 리소스를 고유하게 식별할 수 있는 정보가 들어 있습니다.
시계열 응답은 메타데이터 레이블이 시계열 요청의 Group By 세그먼트에 포함된 경우에만 메타데이터 레이블을 반환합니다.

메타데이터 레이블을 가져오는 API가 없으므로 선택한 서비스와 메트릭에 사용할 수 있는 메타데이터 레이블로 Group By 목록을 채울 수 없습니다.
그러나 **Group By** 필드 목록에는 미리 정의된 일반적인 시스템 레이블 집합이 포함되어 있습니다.

사용자 레이블은 미리 정의할 수 없지만 **Group By** 필드에 직접 입력할 수 있습니다.
**Group By** 세그먼트에 메타데이터 레이블, 사용자 레이블, 시스템 레이블을 포함하면 이를 기반으로 필터를 만들고 **Alias** 필드에서 해당 값을 확장할 수 있습니다.

#### 그룹화 함수

그룹의 시계열을 단일 시계열로 결합하려면 그룹화 함수를 선택합니다.

### 데이터 정렬하기

정렬 함수를 적용하여 고정된 시간 길이 내에 수신된 모든 데이터 포인트를 결합한 다음 결과에 타임스탬프를 할당하는 방식으로 데이터 포인트를 정렬할 수 있습니다.

#### 정렬 함수 선택하기

정렬하는 동안 모든 데이터 포인트는 고정된 간격으로 수신됩니다.
[정렬 기간](#define-the-alignment-period)으로 정의된 각 간격 내에서 각 시계열에 대해 데이터가 단일 포인트로 집계됩니다.
해당 포인트의 값은 사용하는 정렬 함수의 유형에 따라 결정됩니다.

정렬 함수에 대한 자세한 내용은 [정렬 메트릭 선택기](https://cloud.google.com/monitoring/charts/metrics-selector#alignment)를 참고하세요.

#### 정렬 기간 정의하기

집계를 선택한 경우 **Alignment Period** 필드를 설정하여 시간별로 메트릭을 그룹화할 수 있습니다.

"cloud monitoring auto"라는 기본값은 GCP Google Cloud Monitoring의 기본 그룹화를 사용합니다.
이를 통해 Grafana의 그래프를 Google Cloud Monitoring UI의 그래프와 비교할 수 있습니다.

"cloud monitoring auto"의 기본값은 다음과 같습니다.

- 시간 범위 < 23시간이면 1m
- 시간 범위 >= 23시간 및 < 6일이면 5m
- 시간 범위 >= 6일이면 1h

또 다른 자동 옵션은 "grafana auto"이며, 선택한 시간 범위와 시계열 패널의 너비에 따라 Group By 시간을 자동으로 설정합니다.

"grafana auto"에 대한 자세한 내용은 [간격 변수](../../../visualizations/dashboards/variables/add-template-variables.md#add-an-interval-variable)를 참고하세요.

`1h`나 `1d`처럼 그룹화 기준이 될 고정 시간 간격을 선택할 수도 있습니다.

### 별칭 패턴 설정하기

**Alias By**를 사용하면 범례 키의 형식을 제어할 수 있습니다.
기본적으로 Grafana는 길고 읽기 어려울 수 있는 메트릭 이름과 레이블을 표시합니다.

별칭 필드에서 패턴을 사용하여 범례 키의 형식을 사용자 지정할 수 있습니다.

| 별칭 패턴 | 설명 | 별칭 패턴 예 | 결과 예 |
| -------------------------------- | ------------------------------------------------ | --------------------------------- | ------------------------------------------------- |
| `{{metric.label.xxx}}` | 메트릭 레이블 값을 반환합니다. | `{{metric.label.instance_name}}` | `grafana-1-prod` |
| `{{metric.type}}` | 전체 메트릭 유형을 반환합니다. | `{{metric.type}}` | `compute.googleapis.com/instance/cpu/utilization` |
| `{{metric.name}}` | 메트릭 이름 부분을 반환합니다. | `{{metric.name}}` | `instance/cpu/utilization` |
| `{{metric.service}}` | 서비스 부분을 반환합니다. | `{{metric.service}}` | `compute` |
| `{{resource.label.xxx}}` | 리소스 레이블 값을 반환합니다. | `{{resource.label.zone}}` | `us-east1-b` |
| `{{resource.type}}` | 모니터링 대상 리소스 유형의 이름을 반환합니다. | `{{resource.type}}` | `gce_instance` |
| `{{metadata.system_labels.xxx}}` | 메타데이터 시스템 레이블 값을 반환합니다. | `{{metadata.system_labels.name}}` | `grafana` |
| `{{metadata.user_labels.xxx}}` | 메타데이터 사용자 레이블 값을 반환합니다. | `{{metadata.user_labels.tag}}` | `production` |

#### 별칭 패턴 예제

**메트릭 레이블 사용:**

Group By 드롭다운에서 메트릭의 메트릭 및 리소스 레이블 목록 중에서 선택할 수 있습니다.
그런 다음 별칭 패턴을 사용하여 범례 키에 포함할 수 있습니다.

예를 들어 Alias By 값이 `{{metric.type}} - {{metric.label.instance_name}}`이라고 가정합니다.

예상 결과는 `compute.googleapis.com/instance/cpu/usage_time - server1-prod`와 같습니다.

**모니터링 대상 리소스 유형 사용:**

`resource.type` 별칭으로 모니터링 대상 리소스 유형의 이름을 확인할 수도 있습니다.

예를 들어 Alias By 값이 `{{resource.type}} - {{metric.type}}`이라고 가정합니다.

예상 결과는 `gce_instance - compute.googleapis.com/instance/cpu/usage_time`과 같습니다.

### Grafana 패널에서 Google Cloud Console Metrics Explorer로 딥 링크하기

[그림: Google Cloud Monitoring 딥 링크](https://grafana.com/static/img/docs/v71/cloudmonitoring_deep_linking.png)

패널에서 시계열을 클릭하여 **View in Metrics Explorer in Google Cloud Console** 링크가 있는 컨텍스트 메뉴에 접근할 수 있습니다.
이 링크는 Google Cloud Console의 Metrics Explorer를 가리키며 그곳에서 Grafana 패널의 쿼리를 실행합니다.

링크를 선택하면 먼저 Google Account Chooser에서 계정을 선택합니다.
그러면 Google이 Metrics Explorer로 리디렉션합니다.

제공된 링크는 모든 계정에서 유효하지만, 계정이 쿼리에 지정된 GCP 프로젝트에 접근할 수 있는 경우에만 쿼리를 표시합니다.

### 자동 단위 감지 이해하기

Grafana는 쿼리 편집기 행마다 Cloud Monitoring API에 쿼리를 하나씩 보내며, 각 API 응답에는 단위가 포함됩니다.
Grafana는 반환된 단위를 시계열 패널과 호환되는 단위로 변환하려고 시도합니다.

성공하면 Grafana는 패널의 Y축에 단위를 표시합니다.
쿼리 편집기 행들이 서로 다른 단위를 반환하면 Grafana는 시계열 패널에서 마지막 쿼리 편집기 행의 단위를 사용합니다.

### Monitoring Query Language 사용하기

Monitoring Query Language(MQL) 쿼리 빌더를 사용하면 MQL 결과를 쿼리하고 시계열 형식으로 표시할 수 있습니다.
기본적인 MQL 개념을 이해하려면 [Monitoring Query Language 소개](https://cloud.google.com/monitoring/mql)를 참고하세요.

#### MQL 쿼리 만들기

**MQL 쿼리를 만들려면 다음을 수행합니다.**

1. **Query type** 드롭다운에서 **MQL**을 선택합니다.
1. **Project** 드롭다운에서 프로젝트를 선택합니다.
1. 텍스트 영역에 MQL 쿼리를 입력합니다.
1. *(선택 사항)* **Graph period** 설정을 구성합니다.

`Shift+Enter`를 눌러 쿼리를 실행합니다.

#### MQL 옵션 설정하기

MQL 쿼리에는 다음 옵션을 사용할 수 있습니다.

| 설정 | 설명 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Alias by** | 범례 키의 형식을 제어합니다. 사용 가능한 패턴은 [MQL 쿼리의 별칭 패턴 설정하기](#set-alias-patterns-for-mql-queries)를 참고하세요. |
| **Graph period** | 토글을 활성화하여 기본 기간을 재정의합니다. 드롭다운에서 기간을 선택하여 반환되는 시계열 데이터의 세분성을 제어합니다. |

### MQL 쿼리의 별칭 패턴 설정하기

MQL 쿼리는 [메트릭 쿼리](#set-alias-patterns)와 같은 별칭 패턴을 사용합니다.

그러나 `{{metric.service}}`는 지원되지 않으며, `{{metric.type}}`과 `{{metric.name}}`은 응답의 시계열 키를 표시합니다.

## 서비스 수준 목표 쿼리하기

[그림: 서비스 수준 목표(SLO) 쿼리 편집기](https://grafana.com/static/img/docs/google-cloud-monitoring/slo-query-builder-8-0.png)

SLO 쿼리 빌더를 사용하면 SLO 데이터를 시계열 형식으로 시각화할 수 있습니다.
서비스 모니터링의 기본 개념을 이해하려면 [Google Cloud Monitoring 문서](https://cloud.google.com/monitoring/service-monitoring)를 참고하세요.

### SLO 쿼리 만들기

**SLO 쿼리를 만들려면 다음을 수행합니다.**

1. **Query type** 드롭다운에서 **Service Level Objectives (SLO)**를 선택합니다.
1. **Project** 드롭다운에서 프로젝트를 선택합니다.
1. **Service** 드롭다운에서 [SLO 서비스](https://cloud.google.com/monitoring/api/ref_v3/rest/v3/services)를 선택합니다.
1. **SLO** 드롭다운에서 [SLO](https://cloud.google.com/monitoring/api/ref_v3/rest/v3/services.serviceLevelObjectives)를 선택합니다.
1. **Selector** 드롭다운에서 [시계열 선택기](https://cloud.google.com/stackdriver/docs/solutions/slo-monitoring/api/timeseries-selectors#ts-selector-list)를 선택합니다.

Grafana의 시계열 선택기는 Google이 Service Monitoring 문서에서 사용하는 시스템 이름에 매핑되는 설명적인 이름을 사용합니다.

| Selector 드롭다운 값 | 해당하는 시계열 선택기 |
| ------------------------------ | ---------------------------------- |
| **SLI Value** | `select_slo_health` |
| **SLO Compliance** | `select_slo_compliance` |
| **SLO Error Budget Remaining** | `select_slo_budget_fraction` |
| **SLO Burn Rate** | `select_slo_burn_rate` |

### SLO 쿼리의 별칭 패턴

**Alias By** 필드를 사용하면 SLO 쿼리의 범례 키 형식을 제어할 수 있습니다.

| 별칭 패턴 | 설명 | 결과 예 |
| -------------- | ----------------------------- | ------------------- |
| `{{project}}` | GCP 프로젝트 이름을 반환합니다. | `myProject` |
| `{{service}}` | 서비스 이름을 반환합니다. | `myService` |
| `{{slo}}` | SLO를 반환합니다. | `latency-slo` |
| `{{selector}}` | 선택기를 반환합니다. | `select_slo_health` |

### SLO 쿼리의 정렬 기간과 시간별 그룹화

SLO 쿼리는 [메트릭 쿼리](#define-the-alignment-period)와 같은 정렬 기간 기능을 사용합니다.

## PromQL로 쿼리하기

PromQL 쿼리 유형을 사용하면 Prometheus Query Language(PromQL) 구문으로 Google Cloud Monitoring 메트릭을 쿼리할 수 있습니다. Prometheus나 Grafana Mimir의 PromQL에 익숙하고 Google Cloud Monitoring 데이터에 같은 쿼리 구문을 사용하려는 경우에 유용합니다.

Google Cloud Monitoring의 PromQL 지원에 대한 자세한 내용은 [PromQL에 대한 Google Cloud 문서](https://cloud.google.com/monitoring/promql)를 참고하세요.

### PromQL 쿼리 만들기

PromQL 쿼리를 만들려면 다음을 수행합니다.

1. **Query type** 드롭다운에서 **PromQL**을 선택합니다.
1. **Project** 드롭다운에서 프로젝트를 선택합니다.
1. 텍스트 영역에 PromQL 쿼리를 입력합니다.

### PromQL 옵션 설정하기

PromQL 쿼리에는 다음 옵션을 사용할 수 있습니다.

| 설정 | 설명 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Min step** | 데이터 포인트 사이 간격의 하한을 정의합니다. 예를 들어 `1h`로 설정하면 측정이 매시간 이루어진다는 힌트를 줍니다. `$__interval`과 `$__rate_interval` 매크로를 지원합니다. |

### PromQL 쿼리 예제

다음 예제는 Google Cloud Monitoring의 일반적인 PromQL 쿼리 패턴을 보여 줍니다.

**Compute Engine 인스턴스의 CPU 사용률 쿼리하기:**

```promql
compute_googleapis_com:instance_cpu_utilization
```

**레이블로 필터링하기:**

```promql
compute_googleapis_com:instance_cpu_utilization{instance_name="my-instance"}
```

**카운터 메트릭의 변화율 계산하기:**

```promql
rate(logging_googleapis_com:log_entry_count[5m])
```
