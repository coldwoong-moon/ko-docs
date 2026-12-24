<!-- 원문: https://prometheus.io/docs/guides/open_metrics_2_0_migration/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라이언트 라이브러리를 위한 OpenMetrics 2.0 마이그레이션 가이드

이 가이드는 클라이언트 라이브러리(즉, 노출자) 구현에 영향을 주는 OpenMetrics(OM) 1.0에서 OpenMetrics 2.0으로의 변경 사항을 다룹니다. 버전 협상에서 시작해 메트릭 타입, 문법, 메타데이터로 진행하면서 변경 사항을 점진적으로 구현할 수 있도록 절을 구성했습니다. 이 가이드에는 오류가 있을 수 있으며, 이 문서가 명세 문서와 일치하지 않는 경우에는 언제나 **명세 문서가 권위 있는 진실의 원천입니다**.

> 참고: OpenMetrics 2.0은 현재 실험적(릴리스 후보 버전)이므로 일부 세부 사항이 바뀔 수 있습니다. 진행 상황은 [OpenMetrics 2.0 작업 그룹 이슈](https://github.com/prometheus/OpenMetrics/issues/276)에서 확인하세요.

이 가이드는 클라이언트 라이브러리/노출자 작성자와 가장 관련 있는 변경 사항을 다룹니다. ABNF 문법, 적합성 요구 사항, 수집자 규칙을 포함한 완전한 명세는 전체 [OpenMetrics 2.0 명세](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/)를 참고하세요. 오류를 발견하거나 질문이 있으면 [OpenMetrics 저장소](https://github.com/prometheus/OpenMetrics)에 이슈를 등록하세요.

## 이 가이드를 사용하는 방법

아래의 각 절은 구현자에게 변경 사항을 안내합니다. **호환성을 깨는 변경(Breaking)** 또는 **호환성을 유지하는 변경(Non-breaking)** 표시를 사용합니다. OM 1.0에서 유효했던 줄이 OM 2.0에서 유효하지 않으면 **호환성을 깨는 변경**입니다. **호환성을 유지하는 변경**은 기존의 유효한 줄을 무효화하지 않으면서 새 문법을 추가하거나 제한을 완화합니다.

더 자세한 내용이 필요한 경우를 위해 명세의 관련 절에 대한 참조도 있습니다.

## 빠른 참조

OpenMetrics 2.0에는 많은 변경 사항이 있습니다. 그중 일부는 메트릭 이름을 구성하는 방식이나 문자 제한처럼 이전에 엄격했던 요구 사항을 완화한 것입니다. 일부는 명세를 위반하지 않으면서 OpenTelemetry 메트릭 데이터를 OpenMetrics로 인코딩할 수 있게 하기 위한 것입니다. 다른 변경 사항은 다양한 경우에 스크레이퍼(예: Prometheus)의 효율성과 신뢰성을 개선합니다. 변경 사항은 새로운 문법을 도입하며, 대부분 하나의 응집된 정보를 설명하는 데 여러 줄을 요구하는 대신 메트릭 데이터를 한 줄로 인코딩할 수 있게 하는 데 초점을 맞춥니다. 마지막으로 일부 변경 사항은 네이티브 히스토그램 같은 새로운 기능과 데이터 타입을 추가합니다.

| 변경 사항                                                                           | 1.0                                      | 2.0                                                | 호환성 깨짐? |
| -------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- | --------- |
| [**협상**](#version-negotiation-and-content-type)                         |                                          |                                                    |           |
| [Content-Type 버전 헤더](#version-negotiation-and-content-type)             | `version=1.0.0`                          | `version=2.0.0`                                    | 아니요        |
| [협상 기본값](#negotiation-defaults)                                    | 가장 오래된 버전                           | 같음(기본값 1.0)                              | 아니요        |
| [**이름 짓기**](#naming-changes)                                                    |                                          |                                                    |           |
| [MetricFamily는 메트릭 이름과 일치해야 함](#metricfamily-name-must-match-metric-name) | 암묵적 접미사 제거                | 정확한 일치 필요                               | 예       |
| [카운터 _total 접미사](#counter-suffix-rules)                                   | `_total` 필수(MUST)                            | `_total` 권장(SHOULD)                                    | 아니요        |
| [예약된 접미사](#reserved-suffixes)                                          | 명시되지 않음                            | `_count`/`_sum`/`_bucket` 등은 사용하지 않아야 함(SHOULD NOT)          | 아니요        |
| [**메타데이터**](#metadata-changes)                                                |                                          |                                                    |           |
| [**UTF-8 이름**](#utf-8-names)                                                  |                                          |                                                    |           |
| [메트릭 및 레이블 이름 따옴표](#metric-name-quoting)                            | `[a-zA-Z0-9_:]`만                     | UTF-8 허용. 필요하면 따옴표로 묶음                  | 아니요        |
| [**시작 타임스탬프**](#start-timestamps)                                        |                                          |                                                    |           |
| [st@가 _created를 대체](#start-timestamps)                                       | 별도의 `_created` 샘플               | 샘플 줄의 인라인 `st@`                        | 예       |
| [**CompositeValue**](#compositevalues)                                          |                                          |                                                    |           |
| [Summary / Histogram / GaugeHistogram](#compositevalues)                         | 펼쳐진 `_bucket`/`_count`/`_sum` 줄 | 단일 `{key:value}` CompositeValue                | 예       |
| [Sum과 Count 필수](#sum-and-count-required)                                | `_count`/`_sum` 선택 사항                 | CompositeValue에 Count와 Sum 필수           | 예       |
| [**네이티브 히스토그램**](#native-histograms)                                      |                                          |                                                    |           |
| [네이티브 전용 및 결합 히스토그램](#native-only-histogram)                    | N/A                                      | `schema`/스팬/버킷 등을 통한 지수 버킷 | 아니요        |
| [**예시(exemplar)**](#exemplars)                                                      |                                          |                                                    |           |
| [W3C Trace Context 키](#w3c-trace-context-keys)                                | N/A                                      | `trace_id`와 `span_id` 권장               | 아니요        |
| [필수 타임스탬프 / 여러 예시](#mandatory-timestamps)               | 선택적 타임스탬프. 최대 1개                | 필수 타임스탬프. 여러 개 허용              | 혼합     |
| [크기 제한 / W3C 키 / 히스토그램 배치](#size-limit-relaxation)            | 128자 제한. 버킷 수준             | 소프트 제한. W3C 키. 샘플 수준                 | 혼합     |
| [**Unknown 타입**](#unknown-type)                                                |                                          |                                                    |           |
| [CompositeValue 허용](#unknown-type)                                          | Number만                              | Number 또는 CompositeValue                           | 아니요        |

## 버전 협상과 Content-Type

**호환성을 유지하는 변경**: OM 1.0 Content-Type은 여전히 유효합니다.

OM 1.0에서 노출자는 형식을 식별하기 위해 다음 Content-Type 헤더를 사용했습니다.

OM 1.0:

```
application/openmetrics-text; version=1.0.0; charset=utf-8
```

OM 2.0:

```
application/openmetrics-text; version=2.0.0; charset=utf-8
```

### 협상 기본값

특정 버전이 요청되지 않으면 노출자는 표준의 가장 오래된 버전(1.0.0)을 기본값으로 사용해야 합니다. 표준 HTTP 콘텐츠 타입 협상을 사용하세요. 스크레이퍼가 버전 2.0.0을 요청하지 않으면 1.0.0으로 응답하세요.

이는 노출자가 기본적으로 1.0 형식을 계속 제공하고, 소비자가 요청할 때만 2.0으로 전환해야 함을 뜻합니다.

### Protobuf 형식 제거

OM 2.0은 더 이상 공식 protobuf 형식을 명시하지 않습니다. 1.0에 대해서는 protobuf 형식을 계속 지원할 수 있지만, 2.0에는 새롭거나 업데이트된 protobuf 형식이 없습니다.

Prometheus protobuf 와이어 형식은 여전히 중요하며 유지 관리됩니다. [노출 형식 문서](../instrumenting/exposition_formats.md)를 참고하세요.

OM 2.0 명세의 [Protocol Negotiation](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#protocol-negotiation)을 참고하세요.

## 이름 짓기 변경 사항

OM 2.0은 MetricFamily 이름과 메트릭 이름의 관계를 더 엄격하게 하고, 카운터와 info 메트릭의 접미사 규칙을 변경합니다. OM 1.0에서 파서는 샘플 이름을 해당 MetricFamily에 다시 매핑하기 위해 알려진 접미사를 암묵적으로 제거했습니다. OM 2.0에서는 이 암묵적 제거가 사라졌습니다. MetricFamily 이름은 모든 메트릭의 이름과 정확히 일치해야 합니다.

일반적으로 필수였던 단위와 `_total` 접미사도 이제 권장되지만 필수는 아닙니다.

### 명세 용어 변경 사항

**호환성을 유지하는 변경**: 노출 형식에는 영향을 주지 않으며 명세에서 사용하는 용어만 바뀝니다. OM 2.0 명세를 더 쉽게 사용하려면 이 변경을 이해하는 것이 유용합니다.

OM 2.0은 데이터 모델 계층 구조를 재구성합니다. OM 2.0에서는 MetricPoint가 제거되고 Sample이 일급 데이터 모델 객체가 됩니다.

<!-- TODO: add diagram -->
**OM 1.0:** MetricSet → MetricFamily → Metric → MetricPoint → Sample(텍스트 형식)
**OM 2.0:** MetricSet → MetricFamily → Metric → Sample(Number 또는 CompositeValue 포함)

| 범위     | OM 1.0 용어  | OM 2.0 용어  | 변경 내용                                                                                                      |
| --------- | ------------ | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| 모든 타입 | MetricSet    | MetricSet    | 변경 없음.                                                                                                        |
| 모든 타입 | MetricFamily | MetricFamily | 이제 이름이 모든 Metric의 이름과 일치해야 합니다(암묵적 접미사 제거 없음).                                           |
| 모든 타입 | Metric       | Metric       | 변경 없음.                                                                                                        |
| 모든 타입 | MetricPoint  | Sample       | Sample이 MetricPoint를 대체합니다. 복합 타입(StateSet 제외)은 여러 MetricPoint 대신 CompositeValue를 사용합니다. |
| StateSet  | Metric       | MetricGroup  | 하나의 레이블 집합을 공유하는 모든 상태의 집합을 이제 MetricGroup이라고 합니다.                                          |
| StateSet  | MetricPoint  | Metric       | 그 집합 안의 개별 상태를 이제 Metric이라고 합니다.                                                       |

### MetricFamily 이름은 메트릭 이름과 일치해야 함

**호환성을 깨는 변경**: TYPE, HELP, UNIT 주석에 사용된 MetricFamily 이름은 메트릭 줄에 사용된 이름과 일치해야 합니다.

OM 1.0에서 카운터의 TYPE 줄은 기본 이름(예: `http_requests`)을 사용했고 샘플에는 `_total` 접미사가 붙었습니다(예: `http_requests_total`). 파서는 샘플을 해당 MetricFamily와 다시 매칭할 때 `_total`을 제거해야 한다는 것을 알고 있었으므로, MetricFamily 이름과 샘플 메트릭 이름이 다를 수 있었습니다.

<!--change to "must" unless we quote spec-->
OM 2.0에서 MetricFamily 이름은 모든 메트릭의 이름과 정확히 일치해야 합니다. 암묵적 접미사 제거는 없습니다. 카운터의 경우 이는 샘플이 `_total`을 사용하면 TYPE 줄에도 `_total`이 포함되어야 함을 뜻합니다.

OM 1.0:

```
# TYPE http_requests counter
# HELP http_requests Total HTTP requests.
http_requests_total 1027
```

OM 2.0:

```
# TYPE http_requests_total counter
# HELP http_requests_total Total HTTP requests.
http_requests_total 1027
```

이제 TYPE 줄과 HELP 줄이 샘플 이름과 정확히 일치하도록 `http_requests_total`을 사용한다는 점에 주목하세요. 이는 필요한 변경 중 가장 흔한 것입니다. 이전에는 샘플에만 있던 접미사를 포함하도록 TYPE과 HELP 메타데이터 이름을 업데이트하세요.

OM 2.0 명세의 [MetricFamily](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#metricfamily)를 참고하세요.

### 카운터 접미사 규칙

**카운터 _total**

**호환성을 유지하는 변경**: _total이 있는 카운터는 여전히 유효합니다.

OM 1.0에서 카운터 메트릭 이름은 `_total`로 끝나야만 했습니다(must).

OM 2.0에서 카운터 메트릭 이름은 `_total`로 끝나는 것이 좋습니다(should). 더 이상 필수가 아닙니다.

> **팁:** 규칙을 should로 바꾼 것은 주로 카운터 메트릭 이름에 특정 형식을 요구하지 않는 OpenTelemetry와의 호환성을 가능하게 하기 위한 것입니다.

OM 1.0:

```
# TYPE http_requests counter
http_requests_total 1027
```

유효한 OM 2.0:

```
# TYPE http_requests counter
http_requests 1027
```

### 예약된 접미사

**호환성을 유지하는 변경**: OM 1.0은 이 접미사를 전혀 허용하지 않았습니다.

MetricFamily 이름은 다음 예약된 접미사로 끝나지 않아야 합니다.

- `_count`
- `_sum`
- `_bucket`
- `_gcount`
- `_gsum`

이 접미사들은 히스토그램과 서머리를 클래식 표현으로 변환하는 이전 수집자가 이를 이 접미사가 붙은 샘플로 펼치기 때문에 예약되어 있습니다. `foo_bucket`이라는 게이지와 `foo`라는 히스토그램이 있으면, 이전 수집자는 히스토그램을 `foo_bucket`, `foo_count`, `foo_sum` 샘플로 펼쳐 게이지와 충돌을 일으킵니다.

이는 must not이 아니라 should not이므로, 이 접미사가 붙은 기존 메트릭도 여전히 파싱됩니다. 그러나 이름을 바꾸면 복합 타입을 클래식 표현으로 펼치는 시스템에서 메트릭을 소비할 때 충돌 버그를 피할 수 있습니다.

OM 2.0 명세의 [MetricFamily](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#metricfamily)를 참고하세요.

### 이름 짓기 변경 사항의 실제

다음은 이름 짓기 규칙이 함께 작동하는 방식을 보여 주는, HTTP 서버의 완전한 OM 2.0 노출입니다.

```
# TYPE http_requests_total counter
# HELP http_requests_total Total HTTP requests received.
http_requests_total{method="GET",code="200"} 1027
http_requests_total{method="POST",code="201"} 53
# TYPE http_request_duration_seconds histogram
# HELP http_request_duration_seconds Duration of HTTP requests in seconds.
http_request_duration_seconds{method="GET"} {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]}
# TYPE build_info info
# HELP build_info Build metadata.
build_info{version="1.4.2",branch="main",goversion="go1.22"} 1
# EOF
```

각 메트릭이 보여 주는 것은 다음과 같습니다.

- **http_requests_total**(카운터): TYPE 줄이 샘플 이름과 정확히 일치하는 `http_requests_total`을 사용합니다. 가독성과 이전 버전과의 호환성을 위해 `_total` 접미사를 유지합니다.
- **http_request_duration_seconds**(히스토그램): MetricFamily 이름이 예약된 접미사를 피합니다. 히스토그램은 모든 버킷 데이터가 한 줄에 있는 CompositeValue 문법을 사용합니다(뒤에서 설명).
- **build_info**(info): TYPE 줄이 샘플 이름과 일치하는 `build_info`를 사용합니다. 요구 사항에 따라 MetricFamily 이름에 `_info` 접미사가 있습니다.

## 메타데이터 변경 사항

OM 2.0은 여러 메타데이터 요구 사항을 완화하고 몇 가지 규칙의 이름을 바꿉니다. 이 절에서는 MetricFamily를 설명하는 방식에 영향을 주는 모든 메타데이터 수준의 변경 사항을 다룹니다.

## UTF-8 이름

**호환성을 유지하는 변경**: 전통적인 이름에 대한 OM 1.0 문법은 여전히 유효합니다.

OM 2.0에서는 메트릭과 레이블 이름에 전통적인 `[a-zA-Z0-9_:]` 집합을 넘어서는 UTF-8 문자를 사용할 수 있습니다. 이는 주로 메트릭이 `process.cpu.seconds` 같은 점 표기 이름 규칙을 사용하는 OpenTelemetry 브리지 시나리오를 위해 존재합니다. `_total`을 떼면 더 깔끔한 점 표기 메트릭 이름을 얻을 수 있으므로, 점 표기 이름은 [이름 짓기 변경 사항](#naming-changes)에서 설명한 완화된 `_total` 접미사 규칙([카운터와 Info 접미사 규칙](#counter-suffix-rules) 참고)과 잘 어울립니다.

아직 모든 Prometheus 생태계 도구가 UTF-8 메트릭 이름을 지원하지는 않는다는 점에 유의하세요.

### 메트릭 이름 따옴표

`^[a-zA-Z_:][a-zA-Z0-9_:]*$`와 일치하지 않는 메트릭 이름은 큰따옴표로 묶어야 합니다. 모든 메트릭 이름을 큰따옴표로 묶을 수 있지만, 이름에 전통적인 집합 밖의 문자가 들어 있을 때만 필수입니다.

따옴표로 묶은 문자열 안에서 리터럴 백슬래시에는 `\\`, 리터럴 큰따옴표에는 `\"`, 줄바꿈에는 `\n`을 사용합니다.

```
# TYPE "process.cpu.seconds" counter
# HELP "process.cpu.seconds" Total user and system CPU time spent in seconds.
{"process.cpu.seconds"} 4.20072246e+06
```

OM 2.0 명세의 [UTF-8 Quoting](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#utf-8-quoting)을 참고하세요.

### 레이블 이름 따옴표

`^[a-zA-Z_][a-zA-Z0-9_]*$`와 일치하지 않는 레이블 이름은 큰따옴표로 묶어야 합니다. 모든 레이블 이름을 큰따옴표로 묶을 수 있지만, 이름에 전통적인 집합 밖의 문자가 들어 있을 때만 필수입니다.

```
{"process.cpu.seconds","node.name"="my_node"} 4.20072246e+06
```

OM 2.0 명세의 [UTF-8 Quoting](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#utf-8-quoting)을 참고하세요.

### 대체 중괄호 문법

메트릭 이름에 따옴표가 필요하면 따옴표로 묶은 이름은 중괄호 안의 첫 번째 요소로 옮겨집니다. 이는 따옴표로 묶은 메트릭 이름에 필수입니다. 메트릭 이름은 중괄호 밖이 아니라 안에 나타나야 합니다. ABNF 문법에서 이는 `name-and-labels-in-braces` 생성 규칙입니다.

다음의 완전한 예는 따옴표로 묶은 메트릭 이름이 있는 TYPE, UNIT, HELP 메타데이터와, 이어서 따옴표로 묶은 메트릭 이름과 레이블 이름을 모두 사용하는 중괄호 문법의 샘플 줄을 보여 줍니다.

```
# TYPE "process.cpu.seconds" counter
# UNIT "process.cpu.seconds" seconds
# HELP "process.cpu.seconds" Total user and system CPU time spent in seconds.
{"process.cpu.seconds","node.name"="my_node"} 4.20072246e+06
```

OM 2.0 명세의 [UTF-8 Quoting](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#utf-8-quoting)을 참고하세요.

## 시작 타임스탬프

**호환성을 깨는 변경**: 시작 시간을 제공하는 데 더 이상 _created 샘플을 사용하지 않습니다.

OM 2.0은 별도의 `_created` 샘플을 샘플 줄 자체의 인라인 시작 타임스탬프(`st@`)로 대체하여, 노출 크기를 줄이고 `_created` 샘플과 값 샘플 사이의 경쟁 조건을 피합니다. 카운터, 히스토그램, 서머리에는 생성 의미 체계가 있어 시작 타임스탬프를 지원하지만 게이지는 그렇지 않습니다.

따라서 OM 2.0 샘플 줄의 필드 순서는 다음과 같습니다.

```
metric_name value [timestamp] [st@start_timestamp] [# exemplar...]
```

**카운터**

OM 1.0:

```
# TYPE http_requests counter
http_requests_total 1027
http_requests_created 1000000000
```

OM 2.0:

```
# TYPE http_requests_total counter
http_requests_total 1027 st@1000000000.000
```

OM 1.0 예는 TYPE 이름으로 `http_requests`를 사용하고(암묵적 접미사 제거), OM 2.0은 `http_requests_total`을 사용합니다([이름 짓기 변경 사항](#naming-changes)에 따라 MetricFamily는 메트릭 이름과 일치해야 함). `http_requests_created` 샘플은 인라인 `st@` 타임스탬프가 됩니다.

**히스토그램**

OM 1.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.1"} 800
http_request_duration_seconds_bucket{le="0.5"} 950
http_request_duration_seconds_bucket{le="+Inf"} 1027
http_request_duration_seconds_sum 172.5
http_request_duration_seconds_count 1027
http_request_duration_seconds_created 1000000000
```

OM 2.0 히스토그램은 CompositeValue 문법을 사용합니다([CompositeValue](#compositevalues)에서 자세히 다룸). 여기서는 `st@`가 나타나는 위치에 초점을 맞춥니다.

OM 2.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]} st@1000000000.000
```

`_created` 샘플은 완전히 사라집니다. `st@` 타임스탬프는 단일 CompositeValue 줄의 값 뒤에 나타납니다.

**시작 타임스탬프의 실제**

이 결합된 예는 카운터와 히스토그램을 레이블, 타임스탬프, 시작 타임스탬프, 그리고 전체 필드 순서를 보여 주는 예시(exemplar)와 함께 보여 줍니다.

```
# TYPE http_requests_total counter
http_requests_total{method="GET",code="200"} 1027 1710000000.123 st@1000000000.000 # {trace_id="abc123",span_id="def456"} 1.0 1709999999.456
http_requests_total{method="POST",code="201"} 53 1710000000.123 st@1000000000.000
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds{method="GET"} {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]} 1710000000.123 st@1000000000.000
# EOF
```

[예시](#exemplars)도 참고하세요.

OM 2.0 명세의 [Counter](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#counter)와 [Histogram with Classic Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#histogram-with-classic-buckets)를 참고하세요.

## CompositeValue

**호환성을 깨는 변경**: 전통적인 여러 줄 복합 타입은 더 이상 허용되지 않습니다(StateSet 제외).

OM 1.0에서 복합 메트릭 타입(히스토그램, 서머리, gaugehistogram)은 버킷마다 한 줄, 개수에 한 줄, 합계에 한 줄씩 여러 개의 펼쳐진 샘플 줄로 표현되었습니다. OM 2.0에서 이들은 값이 CompositeValue인 단일 샘플 줄이 됩니다. CompositeValue는 모든 필드를 한꺼번에 담는 구조화된 `{key:value,...}` 블록입니다.

세 타입 `histogram`, `summary`, `gaugehistogram` 모두 OM 2.0에서 CompositeValue 문법을 사용해야 합니다.

### 문법 개요

CompositeValue는 중괄호로 묶이며 공백 없이 쉼표로 구분된 `key:value` 필드가 들어 있습니다. 키는 고정된 리터럴 이름이고, 값은 필드에 따라 숫자, 정수 또는 대괄호로 묶은 목록입니다. 전체 키 집합은 다음과 같습니다.

| 키                | 값 타입          | 사용하는 타입                             | 설명                                                 |
| ------------------ | ------------------- | ----------------------------------- | ----------------------------------------------------------- |
| `count`            | number              | histogram, summary                  | 관측 횟수.                                          |
| `sum`              | number              | histogram, summary                  | 관측된 값의 합계.                                     |
| `gcount`           | number              | gaugehistogram                      | 게이지 관측 횟수.                                    |
| `gsum`             | number              | gaugehistogram                      | 관측된 값의 게이지 합계.                               |
| `quantile`         | `[q:v,...]`         | summary                             | 분위수로 정렬된 분위수/값 쌍.                   |
| `bucket`           | `[le:v,...,+Inf:v]` | histogram, gaugehistogram(클래식) | 클래식 버킷 상한/개수 쌍. `+Inf`는 필수입니다. |
| `schema`           | integer             | histogram, gaugehistogram(네이티브)  | 네이티브 히스토그램 해상도 스키마.                         |
| `zero_threshold`   | realnumber          | histogram, gaugehistogram(네이티브)  | 제로 버킷의 너비.                                   |
| `zero_count`       | number              | histogram, gaugehistogram(네이티브)  | 제로 버킷의 관측 횟수.                   |
| `negative_spans`   | `[off:len,...]`     | histogram, gaugehistogram(네이티브)  | 음수 버킷의 스팬 정의.                      |
| `negative_buckets` | `[v,...]`           | histogram, gaugehistogram(네이티브)  | 음수 버킷의 개수.                                |
| `positive_spans`   | `[off:len,...]`     | histogram, gaugehistogram(네이티브)  | 양수 버킷의 스팬 정의.                      |
| `positive_buckets` | `[v,...]`           | histogram, gaugehistogram(네이티브)  | 양수 버킷의 개수.                                |

모든 CompositeValue에 모든 키가 나타나는 것은 아닙니다. 필요한 키는 메트릭 타입에 따라 다릅니다.

- **서머리:** `count`, `sum`, `quantile`
- **클래식 히스토그램:** `count`, `sum`, `bucket`
- **클래식 gaugehistogram:** `gcount`, `gsum`, `bucket`
- **네이티브 히스토그램:** `count`, `sum`, `schema`, `zero_threshold`, `zero_count`, 그리고 선택적으로 `negative_spans`/`negative_buckets` 및/또는 `positive_spans`/`positive_buckets`
- **네이티브 gaugehistogram:** `gcount`, `gsum`, `schema`, `zero_threshold`, `zero_count`, 그리고 선택적으로 `negative_spans`/`negative_buckets` 및/또는 `positive_spans`/`positive_buckets`
- **결합(클래식 + 네이티브):** `count`/`gcount`, `sum`/`gsum`, 네이티브 필드, 그다음 `bucket`

모든 키를 보여 주는 추상적인 예(결합된 클래식 + 네이티브 히스토그램):

```
{count:<n>,sum:<n>,schema:<i>,zero_threshold:<r>,zero_count:<n>,negative_spans:[<off>:<len>,...],negative_buckets:[<n>,...],positive_spans:[<off>:<len>,...],positive_buckets:[<n>,...],bucket:[<le>:<n>,...,+Inf:<n>]}
```

여기서 `<n>`은 숫자, `<i>`는 정수, `<r>`은 실수, `<off>`는 정수 오프셋, `<len>`은 양의 정수 길이, `<le>`는 실수 값의 버킷 경계입니다. 필드는 표시된 순서대로 나타나야 합니다. 중괄호 안에는 어떤 공백도 있으면 안 됩니다.

OM 2.0 명세의 [CompositeValues](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#compositevalues)를 참고하세요.

### 요약

**규칙:** OM 2.0에서 Summary Sample에는 Count, Sum, 분위수 집합이 있어야 합니다. OM 1.0에서는 이들이 모두 선택 사항(may)이었습니다. 이전에 count나 sum을 생략했던 노출자는 이제 이를 포함해야 합니다.

OM 1.0:

```
# TYPE http_request_duration_seconds_summary summary
http_request_duration_seconds_summary{quantile="0.5"} 0.013
http_request_duration_seconds_summary{quantile="0.9"} 0.025
http_request_duration_seconds_summary{quantile="0.99"} 0.10
http_request_duration_seconds_summary_sum 172.5
http_request_duration_seconds_summary_count 1027
```

OM 2.0:

```
# TYPE http_request_duration_seconds_summary summary
http_request_duration_seconds_summary {count:1027,sum:172.5,quantile:[0.5:0.013,0.9:0.025,0.99:0.10]}
```

샘플 줄 다섯 개가 모두 하나로 합쳐집니다. 분위수 맵은 CompositeValue 블록 안으로 이동합니다. 이제 count와 sum은 필수 필드입니다. 관측값이 없으면 `quantile:[]`(빈 분위수 목록)을 사용합니다.

OM 2.0 명세의 [Summary](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#summary)를 참고하세요.

### 히스토그램

OM 1.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.1"} 800
http_request_duration_seconds_bucket{le="0.5"} 950
http_request_duration_seconds_bucket{le="+Inf"} 1027
http_request_duration_seconds_sum 172.5
http_request_duration_seconds_count 1027
```

OM 2.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]}
```

모든 `_bucket`, `_sum`, `_count` 샘플 줄이 단일 CompositeValue로 병합됩니다. 버킷 목록은 +Inf 버킷을 포함한 `threshold:count` 쌍을 사용합니다. 필드는 `count`, `sum`, `bucket` 순서로 나타나야 합니다. `_sum`과 `_count` 접미사는 완전히 사라집니다.

OM 2.0 명세의 [Histogram with Classic Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#histogram-with-classic-buckets)를 참고하세요.

### GaugeHistogram

GaugeHistogram은 현재 분포(재설정 기반이 아님)를 측정합니다. 일반적인 예로는 큐 깊이, 진행 중인 요청 크기가 있습니다. 히스토그램과 달리 값에는 게이지 의미 체계가 있어 재설정 없이 올라가거나 내려갈 수 있습니다. OM 1.0의 펼쳐진 형식은 `_gcount`/`_gsum` 접미사를 사용했으며, OM 2.0은 (게이지 의미의 접두사를 유지한) `gcount`와 `gsum` 필드 이름이 있는 CompositeValue를 사용합니다.

OM 1.0:

```
# TYPE queue_depth_bytes gaugehistogram
queue_depth_bytes_bucket{le="1024"} 5
queue_depth_bytes_bucket{le="65536"} 18
queue_depth_bytes_bucket{le="+Inf"} 23
queue_depth_bytes_gcount 23
queue_depth_bytes_gsum 1048576
```

OM 2.0:

```
# TYPE queue_depth_bytes gaugehistogram
queue_depth_bytes {gcount:23,gsum:1048576,bucket:[1024:5,65536:18,+Inf:23]}
```

CompositeValue 형식은 클래식 히스토그램과 비슷하지만 `count`와 `sum` 대신 `gcount`와 `gsum`을 사용합니다. `TYPE` 줄도 이 둘을 구분합니다. 필드는 `gcount`, `gsum`, `bucket` 순서로 나타나야 합니다. GaugeHistogram에는 시작 타임스탬프가 없습니다(생성 의미 체계 없음).

OM 2.0 명세의 [GaugeHistogram with Classic Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#gaugehistogram-with-classic-buckets)를 참고하세요.

### CompositeValue의 실제

모든 타입을 함께 보여 주는 완전한 노출:

```
# TYPE http_requests_total counter
http_requests_total{method="GET",code="200"} 1027 1710000000 st@1000000000
# TYPE http_request_duration_seconds_summary summary
http_request_duration_seconds_summary{path="/api/v1"} {count:1027,sum:172.5,quantile:[0.5:0.013,0.9:0.025,0.99:0.10]} 1710000000 st@1000000000
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds{path="/api/v1"} {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]} 1710000000 st@1000000000
# TYPE queue_depth_bytes gaugehistogram
queue_depth_bytes{queue="work"} {gcount:23,gsum:1048576,bucket:[1024:5,65536:18,+Inf:23]} 1710000000
# EOF
```

참고: 카운터 줄은 CompositeValue가 아니라 일반 Number 값을 사용합니다. 서머리와 히스토그램은 CompositeValue 블록을 사용합니다. gaugehistogram에는 시작 타임스탬프가 없습니다(생성 의미 체계 없음).

### Sum과 Count 필수

**호환성을 깨는 변경**: OM 2.0은 sum과 count의 생략을 허용하지 않습니다.

OM 2.0에서는 히스토그램과 gaugehistogram에 Sum과 Count가 필수입니다. OM 1.0에서는 선택 사항이었습니다.

**히스토그램**

OM 1.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.1"} 800
http_request_duration_seconds_bucket{le="0.5"} 950
http_request_duration_seconds_bucket{le="+Inf"} 1027
http_request_duration_seconds_created 1000000000
```

OM 2.0:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds {count:1027,sum:172.5,bucket:[0.1:800,0.5:950,+Inf:1027]} st@1000000000
```

**GaugeHistogram**

OM 1.0:

```
# TYPE queue_depth_bytes gaugehistogram
queue_depth_bytes_bucket{le="1024"} 5
queue_depth_bytes_bucket{le="65536"} 18
queue_depth_bytes_bucket{le="+Inf"} 23
```

OM 2.0:

```
# TYPE queue_depth_bytes gaugehistogram
queue_depth_bytes {gcount:23,gsum:1048576,bucket:[1024:5,65536:18,+Inf:23]}
```

OM 2.0 명세의 [Histogram](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#histogram)과 [GaugeHistogram](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#gaugehistogram)을 참고하세요.

## 네이티브 히스토그램

**호환성을 유지하는 변경**: OM 1.0에서는 네이티브 히스토그램이 전혀 지원되지 않았습니다.

네이티브 히스토그램은 OM 2.0에서 새로 도입되었습니다. 네이티브 히스토그램은 계측 시점에 선택한 고정된 버킷 경계 대신, 버킷 설정 없이 모든 값 범위에서 자동 해상도를 제공하는 지수 버킷 스키마를 사용합니다. `schema` 필드는 버킷 너비의 세분성을 제어하며, 값이 높을수록 버킷이 더 좁아집니다(더 세밀해짐).

이 절은 [CompositeValue](#compositevalues)에서 다룬 CompositeValue 문법을 기반으로 합니다. 네이티브 히스토그램 필드는 위에서 설명한 것과 같은 `{key:value,...}` 형식을 따릅니다.

### 네이티브 전용 히스토그램

네이티브 전용 히스토그램 CompositeValue에는 다음 필드가 순서대로 들어 있습니다.

- `count` -- 총 관측 횟수(숫자).
- `sum` -- 모든 관측값의 합계(숫자).
- `schema` -- 지수 버킷 너비를 제어하는 정수(-4부터 8까지). 값이 높을수록 더 세밀합니다.
- `zero_threshold` -- 제로 버킷 경계 [-threshold, +threshold]를 정의하는 음수가 아닌 부동소수점.
- `zero_count` -- 제로 버킷의 관측 횟수.
- `positive_spans` -- 버킷 인덱스를 매핑하는 `offset:length` 쌍의 목록(아래 참고).
- `positive_buckets` -- 버킷마다 하나씩 있는 관측 횟수의 목록.

스팬은 어떤 지수 버킷이 채워져 있는지 설명하는 `offset:length` 쌍입니다. 첫 번째 스팬의 오프셋은 시작 버킷 인덱스입니다(음수일 수 있음). 길이는 그 인덱스부터 시작하는 연속된 채워진 버킷의 수입니다. 이후 각 스팬의 오프셋은 다음 그룹 전에 건너뛸 빈 버킷의 수입니다. 모든 스팬 길이의 합은 버킷 목록에 있는 값의 총수와 같습니다. 버킷 경계 공식은 명세의 [Native Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#native-buckets)를 참고하세요.

음수 스팬과 버킷(`negative_spans`, `negative_buckets`)은 음수 관측값에 대해 같은 문법을 사용합니다.

채워진 버킷이 없으면 스팬과 버킷 필드를 완전히 생략할 수 있습니다.

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds {count:59,sum:120.0,schema:3,zero_threshold:1e-4,zero_count:2,positive_spans:[0:3,2:2],positive_buckets:[10,15,12,8,12]} 1710000000 st@1000000000
```

이 예에는 스팬이 두 개 있습니다. 첫 번째는 버킷 인덱스 0에서 시작해 연속된 버킷 3개가 있고, 빈 버킷 2개를 건너뛴 다음, 연속된 버킷 2개가 더 있습니다. 총 버킷 수는 3 + 2 = 5이며 `positive_buckets`의 값 다섯 개와 일치합니다.

OM 2.0 명세의 [Histogram with Native Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#histogram-with-native-buckets)를 참고하세요.

### 클래식과 네이티브의 결합

일부 소비자는 아직 네이티브 버킷을 지원하지 않습니다. 결합된 CompositeValue는 두 표현을 모두 한 줄에 포함하여 이전 버전과의 호환성을 제공합니다. 필드 순서는 `count`, `sum`, 그다음 모든 네이티브 필드(`schema`부터 `positive_buckets`까지), 그다음 클래식 `bucket` 필드입니다. 이 순서 덕분에 네이티브 버킷을 선호하는 파서는 클래식 버킷 목록 전에 읽기를 멈출 수 있습니다.

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds {count:59,sum:120.0,schema:3,zero_threshold:1e-4,zero_count:2,positive_spans:[0:3,2:2],positive_buckets:[10,15,12,8,12],bucket:[0.01:5,0.1:25,1.0:47,10.0:57,+Inf:59]} st@1000000000
```

OM 2.0 명세의 [Histogram with both Classic and Native Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#histogram-with-both-classic-and-native-buckets)를 참고하세요.

### 네이티브 버킷이 있는 GaugeHistogram

네이티브 버킷이 있는 GaugeHistogram Sample은 `count`와 `sum` 대신 `gcount`와 `gsum`을 사용한다는 점을 제외하면 히스토그램과 같은 문법을 따릅니다. TYPE 줄도 이 둘을 구분합니다.

OM 2.0 명세의 [GaugeHistogram with Native Buckets](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#gaugehistogram-with-native-buckets)를 참고하세요.

### 네이티브 히스토그램의 실제

네이티브 전용 히스토그램과 결합된 클래식+네이티브 히스토그램을 함께 보여 주는 현실적인 노출:

```
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds{method="GET"} {count:59,sum:120.0,schema:3,zero_threshold:1e-4,zero_count:2,positive_spans:[0:3,2:2],positive_buckets:[10,15,12,8,12]} 1710000000 st@1000000000
http_request_duration_seconds{method="POST"} {count:34,sum:68.5,schema:3,zero_threshold:1e-4,zero_count:1,positive_spans:[0:2,3:1],positive_buckets:[8,12,13],bucket:[0.01:3,0.1:14,1.0:28,10.0:33,+Inf:34]} 1710000000 st@1000000000
# EOF
```

GET 줄은 네이티브 전용 필드를 사용합니다. POST 줄은 아직 네이티브 버킷을 지원하지 않는 소비자를 위해 네이티브 버킷 필드와 클래식 버킷 필드를 모두 포함합니다. 다음 절에서는 이 줄에 붙일 수 있는 예시(exemplar) 문법을 다룹니다([예시](#exemplars) 참고).

## 예시(exemplar)

OM 2.0은 여러 예시(exemplar) 규칙을 변경합니다. 필수 타임스탬프, 샘플당 여러 예시, 완화된 크기 제한은 모두 노출자가 메트릭에 트레이스 컨텍스트를 붙이는 방식에 영향을 줍니다.

### 필수 타임스탬프

**호환성을 깨는 변경**: 예시의 타임스탬프는 더 이상 선택 사항이 아닙니다.

OM 1.0에서 예시의 타임스탬프는 선택 사항(may)이었습니다. OM 2.0에서 모든 예시에는 타임스탬프가 포함되어야 합니다. 이것만으로도 예시 값 뒤에 타임스탬프를 기대하지 않는 OM 1.0 파서에는 호환성을 깨는 변경입니다.

```
http_requests_total 1027 1710000000 # {trace_id="abc123",span_id="def456"} 1.0 1709999999
```

예시(`#` 뒤의 모든 것)에는 레이블, 값(`1.0`), 필수 타임스탬프(`1709999999`)가 있습니다.

### 여러 예시

**호환성을 유지하는 변경**: 단일 예시도 여전히 허용됩니다.

OM 1.0에서는 각 샘플에 최대 하나의 예시가 있을 수 있었습니다. OM 2.0은 단일 샘플에 여러 예시를 허용합니다. 각 예시는 `#`으로 시작하고 그 뒤에 자체 레이블 집합, 값, 타임스탬프가 옵니다.

```
http_requests_total 1027 1710000000 # {trace_id="abc123",span_id="def456"} 1.0 1709999999 # {trace_id="xyz789",span_id="uvw012"} 1.0 1709999800
```

### W3C Trace Context 키

OM 2.0은 W3C Trace Context 규칙에 따라 예시 레이블 키로 `trace_id`와 `span_id`를 사용하는 것을 권장합니다. 위의 예는 이미 이를 보여 줍니다. 일관된 키 이름을 사용하면 소비자가 익스포터별 설정 없이 메트릭을 분산 트레이스와 연관 지을 수 있습니다.

### 크기 제한 완화

OM 1.0에서 예시 레이블 집합에는 128자라는 엄격한 제한이 있었습니다. OM 2.0은 이 엄격한 상한을 제거하고 부드러운 지침으로 대체합니다. 노출자는 지나치게 큰 예시 레이블 집합을 내보내지 않아야 합니다. 이는 스크레이프된 예시에 제한을 부과하는 부담을 스크레이퍼로 옮기며, 예시를 사용할 때 더 많은 유연성을 제공합니다.

### 히스토그램 예시 배치

OM 1.0에서 히스토그램 예시는 개별 `_bucket` 줄에 나타났습니다. CompositeValue 문법을 사용하는 OM 2.0에서 예시는 CompositeValue 뒤에서 단일 샘플 줄에 붙습니다. 레이블이 없는 예시는 빈 LabelSet `{}`을 사용해야 합니다. Sample에 여러 예시를 붙일 때는 그 Sample의 모든 예시에서 일관된 레이블 이름을 사용하세요.

OM 2.0 명세의 [Exemplars](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#exemplars)를 참고하세요.

## Unknown 타입

**호환성을 유지하는 변경**

OM 1.0에서 Unknown 타입 메트릭의 Sample은 Number 값만 가질 수 있었습니다. OM 2.0에서 Unknown 타입 메트릭의 Sample은 CompositeValue도 가질 수 있습니다.

Unknown 타입은 일반적으로 사용하지 않아야 하므로(타입을 확정할 수 없는 제3자 메트릭을 위해 존재함) 이는 사소한 변경입니다. 주로 임의의 Unknown 타입 데이터를 처리해야 하는 수집자와 라이브러리에 영향을 줍니다.

OM 2.0 명세의 [Unknown](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/#unknown)을 참고하세요.
