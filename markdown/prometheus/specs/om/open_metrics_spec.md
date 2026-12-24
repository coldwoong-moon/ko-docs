<!-- 원문: https://prometheus.io/docs/specs/om/open_metrics_spec/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenMetrics 1.0

- 버전: 1.0
- 상태: 발행됨
- 날짜: 2020년 11월
- 저자: Richard Hartmann, Ben Kochie, Brian Brazil, Rob Skillington

2012년에 만들어진 Prometheus는 2015년부터 클라우드 네이티브 관측성의 기본 선택지였습니다. Prometheus 설계의 핵심 요소는 텍스트 메트릭 노출 형식으로, Prometheus 노출 형식 0.0.4라고 하며 2014년부터 안정 상태입니다. 이 형식은 생성하고, 수집하고, 사람이 이해하기 쉽도록 특별히 주의를 기울여 만들어졌습니다. 2020년 현재 이 형식을 사용하는 공개 목록에 등록된 익스포터가 700개가 넘고, 목록에 없는 익스포터가 셀 수 없이 많으며, 네이티브 라이브러리 통합도 수천 개에 이릅니다. 다양한 프로젝트와 회사의 수집자 수십 개가 이 형식의 소비를 지원합니다.

OpenMetrics를 통해 우리는 명세를 IETF에 가져가려는 명확한 목적으로 명세를 정리하고 엄밀하게 다듬고 있습니다. 최소한의, 대체로 하위 호환되며 신중하게 검토한 변경을 도입하면서, 폭넓고 자연스럽게 채택되어 실제로 작동하는 표준을 문서화하고 있습니다. 2020년 현재 수십 개의 익스포터, 통합, 수집자가 이미 OpenMetrics를 사용하고 우선적으로 협상합니다.

생태계에서 널리 채택되어 있고 상당한 조율이 필요하다는 점을 고려하여, Prometheus 노출 형식 0.0.4나 OpenMetrics 1.0에 대한 전면적인 변경은 범위 밖으로 간주합니다.

> 참고: OpenMetrics 2.0 개발이 진행 중입니다. Prometheus OM 2.0 작업 그룹에 참여하는 방법은 [여기](https://github.com/prometheus/OpenMetrics/issues/276)에서 읽어 보세요.

## 개요

메트릭은 특정한 종류의 텔레메트리 데이터입니다. 메트릭은 데이터 집합의 현재 상태에 대한 스냅샷을 나타냅니다. 개별 이벤트에 관한 기록이나 정보에 초점을 맞추는 로그나 이벤트와는 구별됩니다.

OpenMetrics는 주로 와이어 형식이며, 그 형식의 특정 전송 방식과는 독립적입니다. 이 형식은 정기적으로 소비되고, 연속된 노출에 걸쳐 의미가 있을 것으로 기대됩니다.

구현자는 주어진 프로세스나 장치에 대해 문서화된 URL로 보낸 단순한 HTTP GET 요청의 응답으로 OpenMetrics 텍스트 형식의 메트릭을 반드시 노출해야 합니다(MUST). 이 엔드포인트의 이름은 "/metrics"여야 합니다(SHOULD). 구현자는 HTTP를 통해 운영자가 설정한 엔드포인트로 메트릭 집합을 정기적으로 푸시하는 것과 같은 다른 방법으로도 OpenMetrics 형식의 메트릭을 노출할 수 있습니다(MAY).

### 메트릭과 시계열

이 표준은 모든 시스템 상태를 숫자 값으로 표현합니다. 개수, 현재 값, 열거형, 불리언 상태가 흔한 예입니다. 메트릭과 달리 단일 이벤트는 특정 시각에 발생합니다. 메트릭은 데이터를 시간에 따라 집계하는 경향이 있습니다. 이로 인해 정보를 잃을 수 있지만, 오버헤드 감소는 많은 현대 모니터링 시스템에서 흔히 선택하는 엔지니어링 절충입니다.

시계열은 시간에 따라 변하는 정보의 기록입니다. 시계열은 임의의 문자열이나 바이너리 데이터를 지원할 수 있지만, 이 RFC의 범위에는 숫자 데이터만 포함됩니다.

메트릭 시계열의 흔한 예로는 네트워크 인터페이스 카운터, 장치 온도, BGP 연결 상태, 경보 상태가 있습니다.

## 데이터 모델

이 절은 반드시 ABNF 절과 함께 읽어야 합니다(MUST). 둘 사이에 불일치가 있으면 반드시 ABNF의 제한이 우선해야 합니다(MUST). 텍스트 와이어 형식은 반드시 지원해야 하므로(MUST) 이렇게 하면 반복이 줄어듭니다.

### 데이터 타입

#### 값

OpenMetrics의 메트릭 값은 반드시 부동소수점 또는 정수여야 합니다(MUST). 이 형식의 수집자는 float64만 지원할 수도 있다는(MAY) 점에 유의하세요. 실수가 아닌 값인 NaN, +Inf, -Inf는 반드시 지원해야 합니다(MUST). NaN을 누락된 값으로 간주해서는 안 되지만(MUST NOT), 0으로 나누었음을 알리는 데 사용할 수 있습니다(MAY).

##### 불리언

불리언 값은 반드시 `1==true`, `0==false`를 따라야 합니다(MUST).

#### 타임스탬프

타임스탬프는 반드시 초 단위의 유닉스 에포크여야 합니다(MUST). 음수 타임스탬프를 사용할 수 있습니다(MAY).

#### 문자열

문자열은 반드시 유효한 UTF-8 문자로만 구성되어야 하며(MUST) 길이가 0일 수 있습니다(MAY). NULL(ASCII 0x0)을 반드시 지원해야 합니다(MUST).

#### 레이블

레이블은 문자열로 구성된 키-값 쌍입니다.

밑줄로 시작하는 레이블 이름은 예약되어 있으며(RESERVED), 이 표준에서 명시하지 않는 한 사용해서는 안 됩니다(MUST NOT). 레이블 이름은 반드시 ABNF 절의 제한을 따라야 합니다(MUST).

빈 레이블 값은 그 레이블이 없는 것처럼 취급해야 합니다(SHOULD).

#### LabelSet

LabelSet은 반드시 레이블로 구성되어야 하며(MUST) 비어 있을 수 있습니다(MAY). 레이블 이름은 LabelSet 안에서 반드시 고유해야 합니다(MUST).

#### MetricPoint

각 MetricPoint는 MetricFamily 타입에 따라 값의 집합으로 구성됩니다.

#### 예시(exemplar)

예시(exemplar)는 MetricSet 외부의 데이터에 대한 참조입니다. 흔한 사용 사례는 프로그램 트레이스의 ID입니다.

예시는 반드시 LabelSet과 값으로 구성되어야 하며(MUST), 타임스탬프를 가질 수 있습니다(MAY). 이들은 각각 MetricPoint의 LabelSet 및 타임스탬프와 다를 수 있습니다(MAY).

예시의 LabelSet에 있는 레이블 이름과 값의 길이를 합한 값은 UTF-8 문자 코드 포인트 128개를 초과해서는 안 됩니다(MUST NOT). 구현을 단순하게 하고 텍스트 형식과 proto 형식 사이의 일관성을 유지하기 위해, 예시의 텍스트 렌더링에 있는 `",=` 같은 다른 문자는 이 제한에 포함되지 않습니다.

수집자는 예시를 버릴 수 있습니다(MAY).

#### Metric

Metric은 MetricFamily 안의 고유한 LabelSet으로 정의됩니다. Metric은 반드시 하나 이상의 MetricPoint 목록을 포함해야 합니다(MUST). 주어진 MetricFamily에서 이름이 같은 Metric은 LabelSet에 같은 레이블 이름 집합을 가져야 합니다(SHOULD).

MetricPoint에는 명시적 타임스탬프가 없어야 합니다(SHOULD NOT).

하나의 Metric에 대해 둘 이상의 MetricPoint를 노출하는 경우, 그 MetricPoint들의 타임스탬프는 반드시 단조 증가해야 합니다(MUST).

#### MetricFamily

MetricFamily는 0개 이상의 Metric을 가질 수 있습니다(MAY). MetricFamily에는 반드시 이름, HELP, TYPE, UNIT 메타데이터가 있어야 합니다(MUST). MetricFamily 안의 모든 Metric은 반드시 고유한 LabelSet을 가져야 합니다(MUST).

##### 이름

MetricFamily 이름은 문자열이며 MetricSet 안에서 반드시 고유해야 합니다(MUST). 이름은 snake_case여야 합니다(SHOULD). 메트릭 이름은 반드시 ABNF 절의 제한을 따라야 합니다(MUST).

MetricFamily 이름의 콜론은 해당 MetricFamily가 범용 모니터링 시스템의 계산 또는 집계 결과임을 알리기 위해 예약되어 있습니다(RESERVED).

밑줄로 시작하는 MetricFamily 이름은 예약되어 있으며(RESERVED), 이 표준에서 명시하지 않는 한 사용해서는 안 됩니다(MUST NOT).

###### 접미사

MetricFamily의 이름은 MetricSet 안의 텍스트 형식에서 다른 MetricFamily와 ABNF에 따른 샘플 메트릭 이름이 충돌할 가능성을 만들어서는 안 됩니다(MUST NOT). "foo"라는 카운터가 텍스트 형식에서 "foo_created"를 만들 수 있으므로, "foo_created"라는 게이지가 그 예입니다.

노출자는 텍스트 형식의 샘플 메트릭 이름이 사용하는 접미사와 혼동될 수 있는 이름을 피해야 합니다(SHOULD).

* 각 타입의 접미사는 다음과 같습니다.
* Counter: `_total`, `_created`
* Summary: `_count`, `_sum`, `_created`, `` (비어 있음)
* Histogram: `_count`, `_sum`, `_bucket`, `_created`
* GaugeHistogram: `_gcount`, `_gsum`, `_bucket`
* Info: `_info`
* Gauge: `` (비어 있음)
* StateSet: `` (비어 있음)
* Unknown: `` (비어 있음)

##### 타입

타입은 MetricFamily의 타입을 지정합니다. 유효한 값은 "unknown", "gauge", "counter", "stateset", "info", "histogram", "gaugehistogram", "summary"입니다.

##### 단위

단위는 MetricFamily의 단위를 지정합니다. 비어 있지 않다면 반드시 밑줄로 구분된 MetricFamily 이름의 접미사여야 합니다(MUST). 추가 생성 규칙에 따라 텍스트 형식에서는 접요사가 될 수도 있다는 점에 유의하세요.

##### 도움말

도움말은 문자열이며 비어 있지 않아야 합니다(SHOULD). 사람이 읽을 수 있도록 MetricFamily를 간단히 설명하는 데 사용하며, 툴팁으로 사용할 수 있을 만큼 짧아야 합니다(SHOULD).

##### MetricSet

MetricSet은 OpenMetrics가 노출하는 최상위 객체입니다. 반드시 MetricFamily들로 구성되어야 하며(MUST) 비어 있을 수 있습니다(MAY).

각 MetricFamily 이름은 반드시 고유해야 합니다(MUST). 같은 레이블 이름과 값이 MetricSet 안의 모든 Metric에 나타나지 않아야 합니다(SHOULD NOT).

MetricSet 안에서 MetricFamily에 요구되는 특정한 순서는 없습니다. 노출자는 사람이 노출을 더 읽기 쉽게 만들 수 있습니다(MAY). 예를 들어 성능상의 절충이 타당하다면 알파벳순으로 정렬할 수 있습니다.

아래의 "푸시 기반 및 풀 기반 시스템에서 타깃 메타데이터 지원하기" 절에 따른 "target"이라는 Info MetricFamily가 있다면 맨 처음에 와야 합니다(SHOULD).

### 메트릭 타입

#### Gauge

게이지는 현재 사용 중인 메모리 바이트 수나 큐에 있는 항목 수 같은 현재 측정값입니다. 게이지에서 사용자가 관심을 갖는 것은 절댓값입니다.

gauge 타입인 Metric의 MetricPoint는 반드시 단일 값을 가져야 합니다(MUST).

게이지는 시간에 따라 증가하거나, 감소하거나, 일정하게 유지될 수 있습니다(MAY). 한 방향으로만 움직이더라도 여전히 카운터가 아니라 게이지일 수 있습니다. 로그 파일의 크기는 보통 증가하기만 하고, 리소스는 감소할 수 있으며, 큐 크기의 한도는 일정할 수 있습니다.

열거형의 상태가 많고 시간에 따라 바뀌는 경우 게이지를 사용하여 열거형을 인코딩할 수 있습니다(MAY). 이는 가장 효율적이지만 사용자에게는 가장 불편합니다.

#### Counter

카운터는 개별 이벤트를 측정합니다. 흔한 예로는 수신한 HTTP 요청 수, 소비한 CPU 초, 보낸 바이트 수가 있습니다. 카운터에서 사용자가 관심을 갖는 것은 시간에 따라 얼마나 빠르게 증가하는지입니다.

Counter 타입인 Metric의 MetricPoint는 반드시 Total이라는 값 하나를 가져야 합니다(MUST). Total은 NaN이 아니며, 0에서 시작하여 시간에 따라 반드시 단조적으로 감소하지 않아야 합니다(MUST).

Counter 타입인 Metric의 MetricPoint는 Created라는 타임스탬프 값을 가져야 합니다(SHOULD). 이는 수집자가 새 메트릭과 이전에 보지 못한 오래 실행된 메트릭을 구별하는 데 도움이 될 수 있습니다.

Metric의 Counter에 있는 MetricPoint의 Total은 0으로 재설정될 수 있습니다(MAY). 해당하는 Created 시각이 있다면 그 시각도 반드시 재설정 시점의 타임스탬프로 설정해야 합니다(MUST).

Metric의 Counter에 있는 MetricPoint의 Total은 예시를 가질 수 있습니다(MAY).

#### StateSet

StateSet은 비트셋이라고도 하는, 관련된 일련의 불리언 값을 나타냅니다. ENUM을 인코딩해야 하는 경우 StateSet을 통해 할 수 있습니다(MAY).

StateSet 메트릭의 포인트는 여러 상태를 포함할 수 있으며(MAY), 반드시 상태마다 불리언 하나를 포함해야 합니다(MUST). 상태에는 문자열인 이름이 있습니다.

StateSet Metric의 LabelSet에는 해당 MetricFamily의 이름과 같은 레이블 이름이 있어서는 안 됩니다(MUST NOT).

StateSet으로 인코딩하는 경우 ENUM은 MetricPoint 안에 참인 불리언을 반드시 정확히 하나 가져야 합니다(MUST).

이 방식은 열거형 값이 시간에 따라 바뀌고 상태의 수가 몇 개를 크게 넘지 않는 경우에 적합합니다.

<!---
# EDITOR’S NOTE: This might be better as Consideration
-->

StateSet 타입인 MetricFamily는 반드시 빈 Unit 문자열을 가져야 합니다(MUST).

#### Info

Info 메트릭은 프로세스 수명 동안 바뀌지 않아야 하는(SHOULD NOT) 텍스트 정보를 노출하는 데 사용합니다. 흔한 예로는 애플리케이션의 버전, 리비전 관리 커밋, 컴파일러 버전이 있습니다.

Info Metric의 MetricPoint는 LabelSet을 포함합니다. Info MetricPoint의 LabelSet에는 해당 Metric의 LabelSet에 있는 레이블 이름과 같은 레이블 이름이 있어서는 안 됩니다(MUST NOT).

Info는 네트워크 인터페이스의 타입처럼 시간에 따라 값이 바뀌지 않는 ENUM을 인코딩하는 데 사용할 수 있습니다(MAY).

Info 타입인 MetricFamily는 반드시 빈 Unit 문자열을 가져야 합니다(MUST).

#### Histogram

히스토그램은 개별 이벤트의 분포를 측정합니다. 흔한 예로는 HTTP 요청의 지연 시간, 함수 실행 시간, I/O 요청 크기가 있습니다.

Histogram MetricPoint는 반드시 버킷을 하나 이상 포함해야 하며(MUST), Sum 값과 Created 값을 포함해야 합니다(SHOULD). 모든 버킷은 반드시 임계값과 값을 가져야 합니다(MUST).

Histogram MetricPoint에는 반드시 임계값이 +Inf인 버킷이 하나 있어야 합니다(MUST). 버킷은 반드시 누적이어야 합니다(MUST). 요청 지연 시간을 초 단위로 나타내는 메트릭을 예로 들면, 임계값이 1, 2, 3, +Inf인 버킷의 값은 반드시 value_1 <= value_2 <= value_3 <= value_+Inf를 따라야 합니다(MUST). 요청 10개가 각각 1초 걸렸다면 1, 2, 3, +Inf 버킷의 값은 반드시 10이어야 합니다(MUST).

+Inf 버킷은 모든 요청을 셉니다. Sum 값이 있다면 반드시 측정된 모든 이벤트 값의 합과 같아야 합니다(MUST). MetricPoint 안의 버킷 임계값은 반드시 고유해야 합니다(MUST).

의미상 Sum과 버킷 값은 카운터이므로 NaN이거나 음수여서는 안 됩니다(MUST NOT).
임계값이 음수인 버킷을 사용할 수 있지만(MAY), 그 경우 합계가 더 이상 의미상 카운터가 아니게 되므로 Histogram MetricPoint는 합계 값을 포함해서는 안 됩니다(MUST NOT). 버킷 임계값은 NaN이어서는 안 됩니다(MUST NOT). Count와 버킷 값은 반드시 정수여야 합니다(MUST).

Histogram MetricPoint는 Created라는 타임스탬프 값을 가져야 합니다(SHOULD). 이는 수집자가 새 메트릭과 이전에 보지 못한 오래 실행된 메트릭을 구별하는 데 도움이 될 수 있습니다.

Histogram의 Metric의 LabelSet에는 "le" 레이블 이름이 있어서는 안 됩니다(MUST NOT).

버킷 값은 예시를 가질 수 있습니다(MAY). 버킷은 누적이므로, 모니터링 시스템은 성능이나 서비스 거부 방지를 이유로 세분성은 잃지만 여전히 유효한 Histogram인 방식으로 +Inf가 아닌 버킷을 버릴 수 있습니다.

<!---
# EDITOR’S NOTE: The second sentence is a consideration, it can be moved if needed
-->

각 버킷은 자신의 값보다 작거나 같은 값을 포괄하며, 예시의 값은 반드시 이 범위 안에 있어야 합니다(MUST). 예시는 값이 가장 큰 버킷에 넣어야 합니다(SHOULD). 버킷에는 예시가 둘 이상 있어서는 안 됩니다(MUST NOT).

#### GaugeHistogram

GaugeHistogram은 현재 분포를 측정합니다. 흔한 예로는 항목이 큐에서 대기한 시간이나 큐에 있는 요청의 크기가 있습니다.

GaugeHistogram MetricPoint에는 반드시 임계값이 +Inf인 버킷이 하나 있어야 하며(MUST), Gsum 값을 포함해야 합니다(SHOULD). 모든 버킷은 반드시 임계값과 값을 가져야 합니다(MUST).

GaugeHistogram의 버킷은 Histogram과 동일한 규칙을 모두 따릅니다.

GaugeHistogram의 버킷과 Gsum은 개념적으로 게이지이지만, 버킷 값은 음수이거나 NaN이어서는 안 됩니다(MUST NOT). 임계값이 음수인 버킷이 있으면 합계는 음수일 수 있습니다(MAY). Gsum은 NaN이어서는 안 됩니다(MUST NOT). 버킷 값은 반드시 정수여야 합니다(MUST).

GaugeHistogram의 Metric의 LabelSet에는 "le" 레이블 이름이 있어서는 안 됩니다(MUST NOT).

버킷 값은 예시를 가질 수 있습니다.

각 버킷은 자신의 값보다 작거나 같은 값을 포괄하며, 예시의 값은 반드시 이 범위 안에 있어야 합니다(MUST). 예시는 값이 가장 큰 버킷에 넣어야 합니다(SHOULD). 버킷에는 예시가 둘 이상 있어서는 안 됩니다(MUST NOT).

#### Summary

서머리도 개별 이벤트의 분포를 측정하며, 히스토그램의 비용이 너무 크거나 평균 이벤트 크기만으로 충분한 경우에 사용할 수 있습니다(MAY).

일부 기존 계측 라이브러리가 미리 계산된 분위수를 노출하고 히스토그램을 지원하지 않으므로, 하위 호환성을 위해 서머리를 사용할 수도 있습니다(MAY). 분위수는 집계할 수 없고 사용자가 그것이 어떤 기간을 다루는지 추론할 수 없는 경우가 많으므로, 미리 계산된 분위수는 사용하지 않아야 합니다(SHOULD NOT).

Summary MetricPoint는 Count, Sum, Created 및 분위수 집합으로 구성될 수 있습니다(MAY).

의미상 Count와 Sum 값은 카운터이므로 NaN이거나 음수여서는 안 됩니다(MUST NOT).
Count는 반드시 정수여야 합니다(MUST).

Count 또는 Sum 값을 포함하는 Summary 타입 Metric의 MetricPoint는 Created라는 타임스탬프 값을 가져야 합니다(SHOULD). 이는 수집자가 새 메트릭과 이전에 보지 못한 오래 실행된 메트릭을 구별하는 데 도움이 될 수 있습니다. Created는 분위수 값의 수집 기간과 관련되어서는 안 됩니다(MUST NOT).

분위수들은 분위수에서 값으로의 맵입니다. 예를 들어 myapp_http_request_duration_seconds라는 메트릭에서 값이 0.2인 분위수 0.95는 알 수 없는 기간에 걸친 95번째 백분위수 지연 시간이 200ms임을 뜻합니다. 해당 기간에 이벤트가 없으면 분위수의 값은 반드시 NaN이어야 합니다(MUST).
분위수의 Metric의 LabelSet에는 "quantile" 레이블 이름이 있어서는 안 됩니다(MUST NOT).
분위수는 반드시 0 이상 1 이하여야 합니다(MUST). 분위수 값은 음수여서는 안 됩니다(MUST NOT). 분위수 값은 최근 값을 나타내야 합니다(SHOULD). 보통 이는 최근 5~10분에 걸친 값입니다.

#### Unknown

Unknown은 사용하지 않아야 합니다(SHOULD NOT). 서드파티 시스템의 개별 메트릭 타입을 판별할 수 없는 경우 Unknown을 사용할 수 있습니다(MAY).

unknown 타입인 메트릭의 포인트는 반드시 단일 값을 가져야 합니다(MUST).

# 데이터 전송과 와이어 형식

텍스트 와이어 형식은 반드시 지원해야 하며(MUST) 기본값입니다. protobuf 와이어 형식은 지원할 수 있으며(MAY), 반드시 협상한 뒤에만 사용해야 합니다(MUST ONLY).

OpenMetrics 형식은 촘스키 정규 문법이므로 빠르고 작은 파서를 작성할 수 있습니다.
텍스트 형식은 압축이 잘되며, protobuf는 이미 바이너리이고 효율적으로 인코딩되어 있습니다.

부분적이거나 유효하지 않은 노출은 반드시 전체를 오류로 간주해야 합니다(MUST).

### 프로토콜 협상

모든 수집자 구현은 반드시 TLS 1.2 이상으로 보호된 데이터를 수집할 수 있어야 합니다(MUST). 모든 노출자는 TLS 1.2 이상으로 보호된 데이터를 내보낼 수 있어야 합니다(SHOULD). 수집자 구현은 TLS 없는 HTTP에서 데이터를 수집할 수 있어야 합니다(SHOULD). 모든 구현은 데이터를 전송하는 데 TLS를 사용해야 합니다(SHOULD).

어떤 버전의 OpenMetrics 형식을 사용할지에 대한 협상은 대역 외로 이루어집니다. 예를 들어 HTTP를 통한 풀 기반 노출에서는 표준 HTTP 콘텐츠 타입 협상을 사용하며, 더 새로운 버전을 요청하지 않으면 반드시 표준의 가장 오래된 버전(즉, 1.0.0)을 기본값으로 사용해야 합니다(MUST).

푸시 기반 협상은 보통 노출자가 연결을 시작하므로 본질적으로 더 복잡합니다. 생산자는 수집자가 달리 요청하지 않는 한 반드시 표준의 가장 오래된 버전(즉, 1.0.0)을 사용해야 합니다(MUST).

### 텍스트 형식

#### ABNF

RFC 5234에 따른 ABNF

<!---
# EDITOR’S NOTE: Should we update to RFC 7405, in particular the case insensitive bits?
-->

"exposition"은 ABNF의 최상위 토큰입니다.

```abnf
exposition = metricset HASH SP eof [ LF ]

metricset = *metricfamily

metricfamily = *metric-descriptor *metric

metric-descriptor = HASH SP type SP metricname SP metric-type LF
metric-descriptor =/ HASH SP help SP metricname SP escaped-string LF
metric-descriptor =/ HASH SP unit SP metricname SP *metricname-char LF

metric = *sample

metric-type = counter / gauge / histogram / gaugehistogram / stateset
metric-type =/ info / summary / unknown

sample = metricname [labels] SP number [SP timestamp] [exemplar] LF

exemplar = SP HASH SP labels SP number [SP timestamp]

labels = "{" [label *(COMMA label)] "}"

label = label-name EQ DQUOTE escaped-string DQUOTE

number = realnumber
; Case insensitive
number =/ [SIGN] ("inf" / "infinity")
number =/ "nan"

timestamp = realnumber

; Not 100% sure this captures all float corner cases.
; Leading 0s explicitly okay
realnumber = [SIGN] 1*DIGIT
realnumber =/ [SIGN] 1*DIGIT ["." *DIGIT] [ "e" [SIGN] 1*DIGIT ]
realnumber =/ [SIGN] *DIGIT "." 1*DIGIT [ "e" [SIGN] 1*DIGIT ]


; RFC 5234 is case insensitive.
; Uppercase
eof = %d69.79.70
type = %d84.89.80.69
help = %d72.69.76.80
unit = %d85.78.73.84
; Lowercase
counter = %d99.111.117.110.116.101.114
gauge = %d103.97.117.103.101
histogram = %d104.105.115.116.111.103.114.97.109
gaugehistogram = gauge histogram
stateset = %d115.116.97.116.101.115.101.116
info = %d105.110.102.111
summary = %d115.117.109.109.97.114.121
unknown = %d117.110.107.110.111.119.110

BS = "\"
EQ = "="
COMMA = ","
HASH = "#"
SIGN = "-" / "+"

metricname = metricname-initial-char 0*metricname-char

metricname-char = metricname-initial-char / DIGIT
metricname-initial-char = ALPHA / "_" / ":"

label-name = label-name-initial-char *label-name-char

label-name-char = label-name-initial-char / DIGIT
label-name-initial-char = ALPHA / "_"

escaped-string = *escaped-char

escaped-char = normal-char
escaped-char =/ BS ("n" / DQUOTE / BS)
escaped-char =/ BS normal-char

; Any unicode character, except newline, double quote, and backslash
normal-char = %x00-09 / %x0B-21 / %x23-5B / %x5D-D7FF / %xE000-10FFFF
```

#### 전체 구조

반드시 UTF-8을 사용해야 합니다(MUST). 바이트 순서 표시(BOM)를 사용해서는 안 됩니다(MUST NOT). 구현자에게 중요한 점을 상기시키자면, 바이트 0은 유효한 UTF-8이지만 예를 들어 바이트 255는 그렇지 않습니다.

콘텐츠 타입은 반드시 다음과 같아야 합니다(MUST).

```
application/openmetrics-text; version=1.0.0; charset=utf-8
```

줄 끝은 반드시 라인 피드(\n)로 표시해야 하며(MUST) 캐리지 리턴(\r)을 포함해서는 안 됩니다(MUST NOT). 노출은 반드시 EOF로 끝나야 하며(MUST) `EOF\n`으로 끝나야 합니다(SHOULD).

완전한 노출의 예는 다음과 같습니다.

```
# TYPE acme_http_router_request_seconds summary
# UNIT acme_http_router_request_seconds seconds
# HELP acme_http_router_request_seconds Latency though all of ACME's HTTP request router.
acme_http_router_request_seconds_sum{path="/api/v1",method="GET"} 9036.32
acme_http_router_request_seconds_count{path="/api/v1",method="GET"} 807283.0
acme_http_router_request_seconds_created{path="/api/v1",method="GET"} 1605281325.0
acme_http_router_request_seconds_sum{path="/api/v2",method="POST"} 479.3
acme_http_router_request_seconds_count{path="/api/v2",method="POST"} 34.0
acme_http_router_request_seconds_created{path="/api/v2",method="POST"} 1605281325.0
# TYPE go_goroutines gauge
# HELP go_goroutines Number of goroutines that currently exist.
go_goroutines 69
# TYPE process_cpu_seconds counter
# UNIT process_cpu_seconds seconds
# HELP process_cpu_seconds Total user and system CPU time spent in seconds.
process_cpu_seconds_total 4.20072246e+06
# EOF
```

##### 이스케이프

ABNF에서 이스케이프를 언급하는 곳에서는 반드시 다음 이스케이프를 적용해야 합니다(MUST).
라인 피드, `\n` (0x0A) -> 문자 그대로 `\\n` (바이트코드 0x5c 0x6e)
큰따옴표 -> `\\"` (바이트코드 0x5c 0x22)
백슬래시 -> `\\\\` (바이트코드 0x5c 0x5c)

백슬래시 문자를 나타내려면 이중 백슬래시를 사용해야 합니다(SHOULD).
정의되지 않은 이스케이프 시퀀스에 단일 백슬래시를 사용하지 않아야 합니다(SHOULD NOT).
예를 들어 `\\\\a`는 `\\a`와 동등하며 더 바람직합니다.

##### 숫자

정수에는 소수점이 있어서는 안 됩니다(MUST NOT). 예로는 `23`, `0042`, `1341298465647914`가 있습니다.

부동소수점 숫자는 반드시 소수점을 사용하거나 과학적 표기법을 사용하여 나타내야 합니다(MUST). 예로는 `8903.123421`과 `1.89e-7`이 있습니다. 부동소수점 숫자는 반드시 IEEE 754에서 정의한 64비트 부동소수점 값의 범위 안에 들어가야 하지만(MUST), 가수에 너무 많은 비트가 필요하여 정밀도 손실이 발생할 수 있습니다(MAY). 이를 사용하여 나노초 해상도 타임스탬프를 인코딩할 수 있습니다(MAY).

"정규 숫자" 절에서와 같이 "quantile" 및 "le" 레이블 값에는 숫자의 임의 정수 및 부동소수점 렌더링을 사용해서는 안 됩니다(MUST NOT). 숫자를 사용하는 그 밖의 모든 곳에서는 사용할 수 있습니다(MAY).

###### 고려 사항: 정규 숫자

히스토그램의 "le" 레이블 값과 서머리 메트릭의 "quantile" 레이블 값에 있는 숫자는 레이블 값이라는 점에서 특별하며, 레이블 값은 불투명하게 취급되도록 의도된 것입니다. 최종 사용자가 이 문자열 값을 직접 다룰 가능성이 높고 많은 모니터링 시스템에는 이를 일급 숫자로 다루는 기능이 없으므로, 주어진 숫자가 정확히 같은 텍스트 표현을 갖는다면 유익할 것입니다.

일관성은 매우 바람직하지만, 실제 언어 및 런타임 구현 때문에 이를 의무화하는 것은 현실적이지 않습니다. 가장 중요한 일반적인 분위수는 0.5, 0.95, 0.9, 0.99, 0.999이고, 가장 중요한 버킷 값은 1밀리초부터 10.0초까지의 값을 나타내는 것입니다. 일반적인 웹 서비스의 지연 시간 SLA와 Apdex 같은 사례를 포괄하기 때문입니다. 고정 소수점 렌더링과 지수 렌더링 사이의 전환은 런타임마다 다르므로, 이 전환이 일관되도록 하기 위해 10의 거듭제곱도 다룹니다. 목표 렌더링은 float64 값에 대한 Go의 기본 렌더링(즉, %g)과 동등하며, 소수점이나 지수가 없는 경우 부동소수점임을 분명히 하기 위해 .0을 덧붙입니다.

노출자는 반드시 양의 무한대를 +Inf로 출력해야 합니다(MUST).

노출자는 0.0부터 10.0까지 0.001 간격의 값을 다음 예와 일치하도록 출력해야 합니다(SHOULD).
0.0 0.001 0.002 0.01 0.1 0.9 0.95 0.99 0.999 1.0 1.7 10.0

노출자는 1e-10부터 1e+10까지 10의 거듭제곱 값을 다음 예와 일치하도록 출력해야 합니다(SHOULD).
1e-10 1e-09 1e-05 0.0001 0.1 1.0 100000.0 1e+06 1e+10

파서는 단지 정규 값과 일치하지 않는다는 이유로 정규 값에서 벗어난 입력을 거부해서는 안 됩니다(MUST NOT). 예를 들어 1.1e-4는 0.00011의 일관된 렌더링이 아니더라도 거부해서는 안 됩니다.

노출자는 정규가 아닌 숫자에도 이러한 패턴을 따라야 하며(SHOULD), 그 의도는 이 값들에 대해 일관되도록 렌더링 알고리즘을 조정함으로써 다른 값의 대다수도 일관된 렌더링을 갖게 하는 것입니다. 특정한 몇 개의 le/quantile 값만 사용하는 노출자는 값을 하드코딩할 수도 있습니다. Grisu3 같은 최소 부동소수점 렌더링 알고리즘을 쉽게 구할 수 없는 C 같은 언어에서는 노출자가 다른 렌더링을 사용할 수 있습니다(MAY).

C 및 C의 printf 구현을 공유하는 다른 언어로 구현하는 사람에게 주의를 드립니다. %f, %e, %g의 표준 정밀도는 유효 숫자 6자리에 불과합니다. 전체 정밀도를 위해서는 유효 숫자 17자리가 필요합니다. 예: `printf("%.17g", d)`.

##### 타임스탬프

나노초 정밀도가 필요하면 타임스탬프에 지수 부동소수점 렌더링을 사용하지 않아야 합니다(SHOULD NOT). float64의 렌더링은 정밀도가 충분하지 않기 때문입니다. 예: `1604676851.123456789`.

#### MetricFamily

MetricFamily 사이에 명시적인 구분자가 있어서는 안 됩니다(MUST NOT). 다음 MetricFamily는 반드시 메타데이터 또는 이전 MetricFamily의 일부가 될 수 없는 새 샘플 메트릭 이름으로 알려야 합니다(MUST).

MetricFamily는 서로 뒤섞여서는 안 됩니다(MUST NOT).

##### MetricFamily 메타데이터

메타데이터에는 MetricFamily 이름, TYPE, UNIT, HELP의 네 가지가 있습니다. foo라는 카운터 Metric에 대한 메타데이터의 예는 다음과 같습니다.

```
# TYPE foo counter
```

TYPE을 노출하지 않으면 MetricFamily는 반드시 Unknown 타입이어야 합니다(MUST).

단위를 지정하는 경우 반드시 UNIT 메타데이터 줄에 제공해야 합니다(MUST). 또한 밑줄과 단위가 반드시 MetricFamily 이름의 접미사여야 합니다(MUST).

단위가 "seconds"인 foo_seconds 메트릭의 유효한 예는 다음과 같습니다.

```
# TYPE foo_seconds counter
# UNIT foo_seconds seconds
```

단위가 이름의 접미사가 아닌 유효하지 않은 예는 다음과 같습니다.

```
# TYPE foo counter
# UNIT foo seconds
```

다음과 같이 하는 것도 유효합니다.

```
# TYPE foo_seconds counter
```

단위를 안다면 제공해야 합니다(SHOULD).

UNIT 또는 HELP 줄의 값은 비어 있을 수 있습니다(MAY). 이는 반드시 해당 MetricFamily에 대한 메타데이터 줄이 존재하지 않는 것처럼 취급해야 합니다(MUST).

```
# TYPE foo_seconds counter
# UNIT foo_seconds seconds
# HELP foo_seconds Some text and \n some \" escaping
```

하나의 MetricFamily에 각 종류의 메타데이터 줄이 둘 이상 있어서는 안 됩니다(MUST NOT). 순서는 TYPE, UNIT, HELP여야 합니다(SHOULD).

이 메타데이터와 메시지 끝의 EOF 줄을 제외하고, #으로 시작하는 줄을 노출해서는 안 됩니다(MUST NOT).

##### Metric

Metric은 서로 뒤섞여서는 안 됩니다(MUST NOT).

"텍스트 형식 -> MetricPoint"의 예를 참고하세요.
레이블
레이블이나 타임스탬프가 없고 값이 0인 샘플은 반드시 다음과 같이 렌더링하거나(MUST)

```
bar_seconds_count 0
```

다음과 같이 렌더링해야 합니다.

```
bar_seconds_count{} 0
```

레이블 값은 유효한 UTF-8 값이면 무엇이든 될 수 있으므로(MAY), 반드시 ABNF에 따라 이스케이프를 적용해야 합니다(MUST). 레이블이 두 개인 유효한 예는 다음과 같습니다.

```
bar_seconds_count{a="x",b="escaping\" example \n "} 0
```

MetricPoint의 값을 렌더링할 때 추가 레이블(예: Histogram 타입의 "le" 레이블)이 포함될 수 있으며, 이는 반드시 Metric 자체의 LabelSet과 같은 방식으로 렌더링해야 합니다(MUST).

#### MetricPoint

MetricPoint는 서로 뒤섞여서는 안 됩니다(MUST NOT).

MetricFamily 안에 여러 MetricPoint와 Sample이 있는 올바른 예는 다음과 같습니다.

```
# TYPE foo_seconds summary
# UNIT foo_seconds seconds
foo_seconds_count{a="bb"} 0 123
foo_seconds_sum{a="bb"} 0 123
foo_seconds_count{a="bb"} 0 456
foo_seconds_sum{a="bb"} 0 456
foo_seconds_count{a="ccc"} 0 123
foo_seconds_sum{a="ccc"} 0 123
foo_seconds_count{a="ccc"} 0 456
foo_seconds_sum{a="ccc"} 0 456
```

Metric들이 서로 뒤섞인 잘못된 예는 다음과 같습니다.

```
# TYPE foo_seconds summary
# UNIT foo_seconds seconds
foo_seconds_count{a="bb"} 0 123
foo_seconds_count{a="ccc"} 0 123
foo_seconds_count{a="bb"} 0 456
foo_seconds_count{a="ccc"} 0 456
```

MetricPoint들이 서로 뒤섞인 잘못된 예는 다음과 같습니다.

```
# TYPE foo_seconds summary
# UNIT foo_seconds seconds
foo_seconds_count{a="bb"} 0 123
foo_seconds_count{a="bb"} 0 456
foo_seconds_sum{a="bb"} 0 123
foo_seconds_sum{a="bb"} 0 456
```

#### 메트릭 타입

##### Gauge

Gauge 타입 MetricFamily의 MetricPoint 값에 대한 Sample MetricName에는 접미사가 있어서는 안 됩니다(MUST NOT).

레이블이 없는 Metric과 타임스탬프가 없는 MetricPoint가 있는 MetricFamily의 예는 다음과 같습니다.

```
# TYPE foo gauge
foo 17.0
```

레이블이 있는 Metric 두 개와 타임스탬프가 없는 MetricPoint가 있는 MetricFamily의 예는 다음과 같습니다.

```
# TYPE foo gauge
foo{a="bb"} 17.0
foo{a="ccc"} 17.0
```

Metric이 없는 MetricFamily의 예는 다음과 같습니다.

```
# TYPE foo gauge
```

레이블이 있는 Metric과 타임스탬프가 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo gauge
foo{a="b"} 17.0 1520879607.789
```

레이블이 없는 Metric과 타임스탬프가 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo gauge
foo 17.0 1520879607.789
```

레이블이 없는 Metric과 타임스탬프가 있는 MetricPoint 두 개의 예는 다음과 같습니다.

```
# TYPE foo gauge
foo 17.0 123
foo 18.0 456
```

##### Counter

MetricPoint의 Total 값에 대한 Sample MetricName에는 반드시 접미사 `_total`이 있어야 합니다(MUST). MetricPoint의 Created 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_created`가 있어야 합니다(MUST).

레이블이 없는 Metric과, 타임스탬프도 생성 시각도 없는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo counter
foo_total 17.0
```

레이블이 없는 Metric과, 타임스탬프는 있고 생성 시각은 없는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo counter
foo_total 17.0 1520879607.789
```

레이블이 없는 Metric과, 타임스탬프는 없고 생성 시각은 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo counter
foo_total 17.0
foo_created 1520430000.123
```

레이블이 없는 Metric과, 타임스탬프와 생성 시각이 모두 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo counter
foo_total 17.0 1520879607.789
foo_created 1520430000.123 1520879607.789
```

MetricPoint의 Total 샘플에 예시를 첨부할 수 있습니다(MAY).

##### StateSet

StateSet 타입 MetricFamily의 MetricPoint 값에 대한 Sample MetricName에는 접미사가 있어서는 안 됩니다(MUST NOT).

StateSet은 반드시 MetricPoint 안의 상태마다 샘플을 하나씩 가져야 합니다(MUST). 각 상태의 샘플에는 반드시 MetricFamily 이름을 레이블 이름으로, 상태 이름을 레이블 값으로 하는 레이블이 있어야 합니다(MUST). 상태 샘플의 값은 상태가 참이면 반드시 1이어야 하고(MUST) 거짓이면 반드시 0이어야 합니다(MUST).

상태가 "a", "bb", "ccc"이고 bb 값만 활성화되어 있으며 메트릭 이름이 foo인 예는 다음과 같습니다.

```
# TYPE foo stateset
foo{foo="a"} 0
foo{foo="bb"} 1
foo{foo="ccc"} 0
```

Metric에 "entity" 레이블이 있는 예는 다음과 같습니다.

```
# TYPE foo stateset
foo{entity="controller",foo="a"} 1.0
foo{entity="controller",foo="bb"} 0.0
foo{entity="controller",foo="ccc"} 0.0
foo{entity="replica",foo="a"} 1.0
foo{entity="replica",foo="bb"} 0.0
foo{entity="replica",foo="ccc"} 1.0
```

##### Info

Info 타입 MetricFamily의 MetricPoint 값에 대한 Sample MetricName에는 반드시 접미사 `_info`가 있어야 합니다(MUST). Sample 값은 반드시 항상 1이어야 합니다(MUST).

레이블이 없는 Metric과 "name" 및 "version" 레이블이 있는 MetricPoint 값 하나의 예는 다음과 같습니다.

```
# TYPE foo info
foo_info{name="pretty name",version="8.2.7"} 1
```

"entity" 레이블이 있는 Metric과 “name” 및 “version” 레이블이 있는 MetricPoint 값 하나의 예는 다음과 같습니다.

```
# TYPE foo info
foo_info{entity="controller",name="pretty name",version="8.2.7"} 1.0
foo_info{entity="replica",name="prettier name",version="8.1.9"} 1.0
```

Metric 레이블과 MetricPoint 값 레이블은 어떤 순서로든 올 수 있습니다(MAY).

##### Summary

MetricPoint의 Sum 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_sum`이 있어야 합니다(MUST). MetricPoint의 Count 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_count`가 있어야 합니다(MUST). MetricPoint의 Created 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_created`가 있어야 합니다(MUST). MetricPoint의 분위수 값이 있다면 반드시 레이블 이름이 "quantile"이고 레이블 값이 측정된 분위수인 레이블을 사용하여 측정된 분위수를 지정해야 합니다(MUST).

레이블이 없는 Metric과 Sum, Count, Created 값이 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo summary
foo_count 17.0
foo_sum 324789.3
foo_created 1520430000.123
```

레이블이 없는 Metric과 분위수 두 개가 있는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo summary
foo{quantile="0.95"} 123.7
foo{quantile="0.99"} 150.0
```

분위수는 어떤 순서로든 올 수 있습니다(MAY).

##### Histogram

MetricPoint의 버킷 값에 대한 Sample MetricName에는 반드시 접미사 `_bucket`이 있어야 합니다(MUST). MetricPoint의 Sum 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_sum`이 있어야 합니다(MUST). MetricPoint의 Created 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_created`가 있어야 합니다(MUST).
MetricPoint에 Sum 값이 있는 경우, 그리고 그 경우에만, MetricPoint의 +Inf 버킷 값은 반드시 접미사가 "_count"인 MetricName을 가진 Sample에도 나타나야 합니다(MUST).

버킷은 반드시 "le"의 숫자 오름차순으로 정렬해야 하며(MUST), "le" 레이블의 값은 반드시 정규 숫자 규칙을 따라야 합니다(MUST).

레이블이 없는 Metric과, Sum, Count, Created 값 및 버킷 12개가 있는 MetricPoint의 예는 다음과 같습니다. 폭넓고 일반적이지는 않지만 유효한 여러 가지 “le” 값을 의도적으로 보여 줍니다.

```
# TYPE foo histogram
foo_bucket{le="0.0"} 0
foo_bucket{le="1e-05"} 0
foo_bucket{le="0.0001"} 5
foo_bucket{le="0.1"} 8
foo_bucket{le="1.0"} 10
foo_bucket{le="10.0"} 11
foo_bucket{le="100000.0"} 11
foo_bucket{le="1e+06"} 15
foo_bucket{le="1e+23"} 16
foo_bucket{le="1.1e+23"} 17
foo_bucket{le="+Inf"} 17
foo_count 17
foo_sum 324789.3
foo_created 1520430000.123
```

###### 예시(exemplar)

레이블이 없는 예시는 반드시 빈 LabelSet을 {}로 나타내야 합니다(MUST).

여러 유효한 경우를 보여 주는 예시(exemplar)의 예는 다음과 같습니다.
"0.01" 버킷에는 예시가 없습니다. 0.1 버킷에는 레이블이 없는 예시가 있습니다. 1 버킷에는 레이블이 하나 있는 예시가 있습니다. 10 버킷에는 레이블과 타임스탬프가 있는 예시가 있습니다. 실제로는 모든 버킷의 예시가 같은 스타일이어야 합니다(SHOULD).

```
# TYPE foo histogram
foo_bucket{le="0.01"} 0
foo_bucket{le="0.1"} 8 # {} 0.054
foo_bucket{le="1"} 11 # {trace_id="KOO5S4vxi0o"} 0.67
foo_bucket{le="10"} 17 # {trace_id="oHg5SJYRHA0"} 9.8 1520879607.789
foo_bucket{le="+Inf"} 17
foo_count 17
foo_sum 324789.3
foo_created  1520430000.123
```

##### GaugeHistogram

MetricPoint의 버킷 값에 대한 Sample MetricName에는 반드시 접미사 `_bucket`이 있어야 합니다(MUST). MetricPoint의 Sum 값이 있다면 그 Sample MetricName에는 반드시 접미사 `_gsum`이 있어야 합니다(MUST).
MetricPoint에 Sum 값이 있는 경우, 그리고 그 경우에만, MetricPoint의 +Inf 버킷 값은 반드시 접미사가 `_gcount`인 MetricName을 가진 Sample에도 나타나야 합니다(MUST).

버킷은 반드시 "le"의 숫자 오름차순으로 정렬해야 하며(MUST), "le" 레이블의 값은 반드시 정규 숫자 규칙을 따라야 합니다(MUST).

레이블이 없는 Metric과, 예시가 없고 버킷에도 예시가 없는 MetricPoint 값 하나의 예는 다음과 같습니다.

```
# TYPE foo gaugehistogram
foo_bucket{le="0.01"} 20.0
foo_bucket{le="0.1"} 25.0
foo_bucket{le="1"} 34.0
foo_bucket{le="10"} 34.0
foo_bucket{le="+Inf"} 42.0
foo_gcount 42.0
foo_gsum 3289.3
```

##### Unknown

Unknown 타입 MetricFamily의 MetricPoint 값에 대한 샘플 메트릭 이름에는 접미사가 있어서는 안 됩니다(MUST NOT).

레이블이 없는 Metric과 타임스탬프가 없는 MetricPoint의 예는 다음과 같습니다.

```
# TYPE foo unknown
foo 42.23
```

### Protobuf 형식

#### 전체 구조

Protobuf 메시지는 반드시 바이너리로 인코딩해야 하며(MUST), 반드시 `application/openmetrics-protobuf; version=1.0.0`을 콘텐츠 타입으로 가져야 합니다(MUST).

모든 페이로드는 반드시 OpenMetrics protobuf 스키마에서 정의한 대로 바이너리로 인코딩된 단일 MetricSet 메시지여야 합니다(MUST).

##### 버전

protobuf 형식은 반드시 프로토콜 버퍼 언어의 proto3 버전을 따라야 합니다(MUST).

##### 문자열

모든 문자열 필드는 반드시 UTF-8로 인코딩해야 합니다(MUST).

##### 타임스탬프

OpenMetrics protobuf 스키마의 타임스탬프 표현은 반드시 공개된 google.protobuf.Timestamp [timestamp] 메시지를 따라야 합니다(MUST). 타임스탬프 메시지는 반드시 int64로 나타낸 유닉스 에포크 초와, 초 타임스탬프 구성 요소에서 앞으로 세는 나노초 해상도의 음이 아닌 초의 소수 부분을 int32로 나타낸 것이어야 합니다(MUST). 이 소수 부분은 반드시 0 이상 999,999,999 이하여야 합니다(MUST).

#### Protobuf 스키마

Protobuf 스키마는 현재 [여기](https://github.com/prometheus/OpenMetrics/blob/3bb328ab04d26b25ac548d851619f90d15090e5d/proto/openmetrics_data_model.proto)에서 볼 수 있습니다.

> 참고: Prometheus와 그 생태계는 OpenMetrics protobuf 스키마를 지원하지 않으며, 대신 비슷한 `io.prometheus.client` [형식](https://github.com/prometheus/client_model/blob/master/io/prometheus/client/metrics.proto)을 사용합니다. OpenMetrics 2.0에서 protobuf 스키마의 미래에 관한 논의가 [진행 중입니다](https://github.com/prometheus/OpenMetrics/issues/296).

## 설계 고려 사항

### 범위

OpenMetrics는 온라인 시스템의 텔레메트리를 제공하기 위한 것입니다. 경성 또는 연성 실시간 보장을 제공하지 않는 프로토콜 위에서 동작하므로, 그 자체로 어떤 실시간 보장도 할 수 없습니다. OpenMetrics의 지연 시간과 지터 특성은 기반 네트워크, 운영 체제, CPU 등과 마찬가지로 정밀하지 않습니다. 집계를 의사 결정의 근거로 사용하기에는 충분히 정확하지만, 개별 이벤트를 반영하기에는 그렇지 않습니다.

한 시간에 몇 건의 요청을 받는 애플리케이션부터 400Gb 네트워크 포트의 대역폭 사용량 모니터링까지, 모든 규모의 시스템을 지원해야 합니다. 전송된 텔레메트리의 집계와 분석은 임의의 기간에 걸쳐 가능해야 합니다.

데이터를 전송하는 시점의 상태 스냅샷을 일정한 주기로 전송하기 위한 것입니다.

#### 범위 밖

수집자가 어떤 노출자가 존재하는지 발견하는 방법과 그 반대의 방법은 이 표준의 범위 밖이므로 정의하지 않습니다.

### 확장과 개선

OpenMetrics의 이 첫 번째 버전은 잘 확립된 사실상의 표준인 Prometheus 텍스트 형식 0.0.4를 기반으로 하며, 그 위에 주요한 문법적 또는 의미적 확장이나 최적화를 의도적으로 추가하지 않았습니다. 예를 들어 Histogram 버킷의 텍스트 표현을 더 간결하게 만들려고 하지 않았으며, 버킷의 반복적인 특성은 기반 스택의 압축에 의존하여 처리합니다.

이는 표준이 기존 사용자층의 채택과 추진력을 활용할 수 있도록 한 의도적인 선택입니다. 덕분에 Prometheus 텍스트 형식 0.0.4에서 비교적 쉽게 전환할 수 있습니다.

또한 구현하기 쉬운 기본 표준이 존재하도록 보장합니다. 표준의 향후 버전은 이를 토대로 발전할 수 있습니다. 표준의 향후 버전이 문법적으로나 의미적으로나 항상 이 1.0 버전의 지원을 요구하도록 하는 것이 의도입니다.

우리는 모니터링 시스템이 과도한 부담 없이 OpenMetrics 노출에서 사용할 수 있는 정보를 얻을 수 있기를 바랍니다. 모든 메타데이터와 구조를 제거하고 OpenMetrics 노출을 순서 없는 샘플 집합으로만 보더라도 그 자체로 사용할 수 있어야 합니다. 따라서 스케치나 t-다이제스트처럼 게이지와 카운터의 조합으로 표현할 수 없는 불투명한 바이너리 타입도 없습니다. 이러한 타입에는 사용자 지정 파싱과 처리가 필요하기 때문입니다.

이 원칙은 표준 전체에 일관되게 적용됩니다. 예를 들어 MetricFamily의 단위는 이름에 중복되어 있으므로, 단위 메타데이터를 이해하지 못하는 시스템에서도 단위를 사용할 수 있습니다. "le" 레이블은 자체적인 특수 문법을 갖지 않고 일반적인 레이블 값이므로, 수집자가 이를 수집하기 위해 특별한 히스토그램 처리 코드를 추가할 필요가 없습니다. 또 다른 예로 복합 데이터 타입이 없습니다. 예를 들어 위도/경도에 대한 지리 위치 타입은 없는데, 별도의 게이지 메트릭으로 표현할 수 있기 때문입니다.

### 단위와 기본 단위

시스템 간의 일관성을 유지하고 혼란을 피하기 위해 단위는 대체로 SI 기본 단위를 기반으로 합니다. 기본 단위에는 초, 바이트, 줄, 그램, 미터, 비율, 볼트, 암페어, 섭씨가 포함됩니다. 단위는 적용할 수 있는 곳에서 제공해야 합니다.

예를 들어 모든 지속 시간 메트릭을 초로 나타내면, 주어진 메트릭이 나노초, 마이크로초, 밀리초, 초, 분, 시간, 일, 주 중 무엇인지 추측해야 할 위험이 없고 혼합된 단위를 다룰 필요도 없습니다. 접두어가 없는 단위를 선택함으로써, 복잡한 시스템의 창발적 동작으로 킬로밀리초가 생겨나는 것과 같은 상황을 피합니다.

값은 부동소수점일 수 있으므로 기본 단위 미만의 정밀도가 표준에 내장되어 있습니다.

마찬가지로 비트와 바이트를 섞으면 혼란스러우므로 바이트를 기본으로 선택했습니다. 이론적으로는 켈빈이 더 나은 기본 단위이지만, 실제로는 대부분의 기존 하드웨어가 섭씨를 노출합니다. 킬로그램이 SI 기본 단위이지만 킬로 접두어가 문제가 되므로 그램을 기본 단위로 선택했습니다.

가능한 모든 경우에 기본 단위를 사용해야 하지만(SHOULD), 켈빈은 잘 확립된 단위이므로 섭씨 메트릭과 켈빈 메트릭을 비교할 가능성이 낮은 색온도나 흑체 온도 같은 사용 사례에서는 섭씨 대신 사용할 수 있습니다(MAY).

백분율이 아니라 비율이 기본 단위입니다. 가능하면 주어진 분자와 분모의 원시 데이터를 게이지나 카운터 형태로 노출해야 합니다. 이렇게 하면 수집자에서 분석하고 집계할 때 더 나은 수학적 특성을 가집니다.

데시벨은 기본 단위가 아닙니다. 첫째, 데시는 SI 접두어이고 둘째, 벨은 로그 단위이기 때문입니다. 신호/에너지/전력 비율을 노출하려면 비율을 직접 노출하는 것이 더 좋고, 가능하다면 원시 전력/에너지를 노출하는 것이 더욱 좋습니다. 부동소수점 지수는 극단적인 과학적 용도까지 포괄하기에 충분하고도 남습니다. 1전자볼트(~1e-19 J)에서 초신성이 방출하는 에너지(~1e44 J)까지는 63자릿수이며, 64비트 부동소수점 숫자는 2000자릿수가 넘는 범위를 포괄할 수 있습니다.

기본이 아닌 단위를 피할 수 없고 변환이 가능하지 않은 경우에도, 명확성을 위해 실제 단위를 메트릭 이름에 포함해야 합니다. 예를 들어 와트는 줄 단위의 카운터로 표현할 수 있으므로 줄이 에너지와 전력 모두의 기본 단위입니다. 실제로는 주어진 서드파티 시스템이 와트만 노출할 수도 있으며, 그런 경우에는 와트로 표현한 게이지가 유일하게 현실적인 선택일 것입니다.

모든 MetricFamily에 단위가 있는 것은 아닙니다. 예를 들어 HTTP 요청 수에는 단위가 없을 것입니다. 엄밀히 말하면 단위는 HTTP 요청이겠지만, 그런 의미에서는 MetricFamily 이름 전체가 단위입니다. 그렇게 극단적으로 가는 것은 유용하지 않을 것입니다. 사람이 볼 수 있도록 하위 시스템의 그래프에 좋은 축을 둘 가능성을 항상 염두에 두어야 합니다.

### 무상태성

OpenMetrics가 정의하는 와이어 형식은 노출 간에 상태를 갖지 않습니다. 이전에 어떤 정보가 노출되었는지는 반드시 향후 노출에 아무런 영향을 주지 않아야 합니다(MUST). 각 노출은 노출자의 현재 상태에 대한 독립적인 스냅샷입니다.

기존 수집자와 새 수집자에게 반드시 동일한 독립적인 노출을 제공해야 합니다(MUST).

핵심 설계 선택은 노출자가 단지 최근 변경이나 관측이 없었다는 이유로 메트릭을 제외해서는 안 된다는(MUST NOT) 것입니다. 노출자는 수집자가 얼마나 자주 노출을 소비하는지에 대해 어떤 가정도 해서는 안 됩니다.

### 시간에 따른 노출과 메트릭의 변화

메트릭은 시간에 따른 변화를 분석할 수 있을 때 가장 유용하므로, 노출은 시간이 지나도 의미가 통해야 합니다. 따라서 하나의 노출이 그 자체로 유용하고 유효한 것만으로는 충분하지 않습니다. 메트릭 의미의 일부 변경은 하위 사용자의 동작도 깨뜨릴 수 있습니다.

파서는 흔히 이전 결과를 캐싱하여 최적화합니다. 따라서 노출마다 레이블을 노출하는 순서를 바꾸는 것은 엄밀히 말해 호환성을 깨는 것은 아니지만 피해야 합니다(SHOULD). 이렇게 하면 노출에 대한 단위 테스트를 작성하기도 더 쉬워지는 경향이 있습니다.

메트릭과 샘플은 노출마다 나타났다 사라졌다 하지 않아야 합니다(SHOULD NOT). 예를 들어 카운터는 이력이 있어야만 유용합니다. 원칙적으로 주어진 Metric은 프로세스가 시작될 때부터 종료될 때까지 노출에 있어야 합니다. 주어진 프로세스의 수명 동안 MetricFamily가 어떤 Metric을 갖게 될지 미리 알 수 없는 경우가 많지만(예: 지연 시간 히스토그램의 레이블 값이 최종 사용자가 런타임에 제공하는 HTTP 경로인 경우), 카운터와 비슷한 Metric이 일단 노출되면 프로세스가 종료될 때까지 계속 노출되어야 합니다. 카운터가 증가하지 않는다고 해서 여전히 현재 값을 가진다는 사실이 무효가 되지는 않습니다. 주어진 Metric의 노출을 중단하는 것이 타당한 경우도 있습니다. 누락된 데이터에 관한 절을 참고하세요.

일반적으로 MetricFamily의 타입을 변경하거나 그 Metric에 레이블을 추가하거나 제거하면 수집자의 동작이 깨집니다.

주목할 만한 예외로, Info MetricPoint의 값에 레이블을 추가하는 것은 호환성을 깨지 않습니다. 이는 추가 레이블 값이 있는 완전히 새로운 info 메트릭을 만들도록 강요받지 않고, 타당한 경우 기존 Info MetricFamily에 추가 정보를 더할 수 있도록 하기 위한 것입니다. 수집자 시스템은 이러한 추가에 견딜 수 있도록 해야 합니다.

MetricFamily의 도움말을 변경하는 것은 호환성을 깨지 않습니다. 가능한 값에 대해 부동소수점과 정수 사이를 전환하는 것은 호환성을 깨지 않습니다. stateset에 새 상태를 추가하는 것은 호환성을 깨지 않습니다. 메트릭 이름을 바꾸지 않는 경우 단위 메타데이터를 추가하는 것은 호환성을 깨지 않습니다.

히스토그램 버킷은 노출마다 바뀌지 않아야 합니다(SHOULD NOT). 바뀌면 성능 문제를 일으키고 수집자의 동작을 깨뜨릴 가능성이 높기 때문입니다. 마찬가지로 애플리케이션의 일관된 바이너리와 환경에서 나온 모든 노출은 주어진 Histogram MetricFamily에 대해 같은 버킷을 가져야 합니다(SHOULD). 그래야 수집자가 이질적인 버킷에 대한 히스토그램 병합 로직을 구현하지 않고도 모든 수집자가 이를 집계할 수 있습니다.
예외로는 가끔 버킷을 수동으로 변경하는 경우가 있을 수 있습니다. 이는 호환성을 깨는 것으로 간주되지만, 새 소프트웨어 릴리스로 성능 특성이 바뀌는 경우에는 타당한 절충일 수 있습니다.

변경이 엄밀히 말해 호환성을 깨지 않더라도 여전히 비용이 따릅니다. 예를 들어 잦은 변경은 수집자에 성능 문제를 일으킬 수 있습니다. 노출마다 달라지는 도움말 문자열은 각각의 도움말 값이 저장되게 할 수 있습니다. 정수 값과 부동소수점 값 사이를 자주 전환하면 효율적인 압축이 되지 않을 수 있습니다.

### NaN

NaN은 OpenMetrics에서 다른 숫자와 마찬가지인 숫자이며, 최근 관측이 없는 경우의 서머리 분위수처럼 보통 0으로 나누어 생깁니다. NaN은 OpenMetrics에서 특별한 의미를 갖지 않으며, 특히 누락되었거나 그 밖에 잘못된 데이터의 표시로 사용해서는 안 됩니다(MUST NOT).

### 누락된 데이터

데이터가 더 이상 존재하지 않게 되는 정당한 경우가 있습니다. 예를 들어 파일 시스템이 마운트 해제되어 여유 디스크 공간에 대한 Gauge Metric이 더 이상 존재하지 않을 수 있습니다. 이 상황에 대한 특별한 표시나 신호는 없습니다. 이후의 노출은 단순히 이 Metric을 포함하지 않습니다.

### 노출 성능

메트릭은 합리적인 시간 안에 수집할 수 있을 때만 유용합니다. 노출하는 데 몇 분이 걸리는 메트릭은 유용하다고 간주하지 않습니다.

경험상 노출은 1초를 넘지 않아야 합니다(SHOULD).

OpenMetrics를 통해 직렬화된 레거시 시스템의 메트릭은 더 오래 걸릴 수 있습니다. 이러한 이유로 성능에 대한 엄격한 가정은 할 수 없습니다.

노출은 가장 최근 상태에 대한 것이어야 합니다(SHOULD). 예를 들어 노출 요청을 처리하는 스레드는 캐싱을 우회할 수 있는 한 캐시된 값에 의존하지 않아야 합니다(SHOULD NOT).

### 동시성

고가용성과 임시 접근을 위해 여러 수집자를 두는 것이 일반적인 접근 방식입니다. 이를 지원하기 위해 반드시 동시 노출을 지원해야 합니다(MUST). 동시성 시스템에 대한 모든 BCP를 따라야 합니다(SHOULD). 흔한 함정으로는 교착 상태, 경쟁 상태, 노출이 동시에 진행되지 못하게 하는 지나치게 굵은 단위의 잠금이 있습니다.

### 메트릭 이름 짓기와 네임스페이스

<!---
# EDITOR’S NOTE:  This section might be good for a BCP paper.
-->

메트릭 이름과 레이블 이름을 지을 때 이해하기 쉬움, 충돌 방지, 간결함 사이의 균형을 목표로 합니다. 이름은 밑줄로 구분하므로 메트릭 이름은 결국 “snake_case”가 됩니다.

예를 들어 "http_request_seconds"는 간결하지만 많은 애플리케이션 사이에서 충돌할 것이며, 이 메트릭이 정확히 무엇을 측정하는지도 불분명합니다. 예를 들어 복잡한 시스템에서 인증 미들웨어 이전일 수도 있고 이후일 수도 있습니다.

메트릭 이름은 어떤 코드에서 나온 것인지 나타내야 합니다. 따라서 A Company Manufacturing Everything이라는 회사는 자사 코드의 모든 메트릭에 "acme_" 접두사를 붙일 수 있고, 지연 시간을 측정하는 HTTP 라우터 라이브러리가 있다면 전체 지연 시간임을 나타내는 도움말 문자열과 함께 "acme_http_router_request_seconds" 같은 메트릭을 둘 수 있습니다.

모든 애플리케이션에 걸친 잠재적 충돌을 전부 막는 것이 목표는 아닙니다. 그러려면 메트릭 네임스페이스의 전역 레지스트리나 DNS를 기반으로 한 매우 긴 네임스페이스 같은 과중한 해결책이 필요하기 때문입니다. 그보다는 가볍고 비공식적인 접근 방식을 유지하여, 주어진 애플리케이션을 구성하는 라이브러리 사이에서 충돌이 일어날 가능성이 매우 낮도록 하는 것이 목표입니다.

모니터링 시스템의 주어진 배포 전체에 걸쳐, 같은 메트릭 이름이 서로 다른 것을 뜻하는 충돌이 드물게 일어나도록 하는 것이 목표입니다. 예를 들어 acme_http_router_request_seconds는 A Company Manufacturing Everything이 개발한 수백 개의 서로 다른 애플리케이션에 들어갈 수 있으며, 이는 정상입니다. Another Corporation Making Entities도 자사의 HTTP 라우터에서 메트릭 이름 acme_http_router_request_seconds를 사용했다면 그것도 괜찮습니다. 두 회사의 애플리케이션을 같은 모니터링 시스템에서 모니터링한다면 그 충돌은 바람직하지 않지만 허용할 수 있습니다. 두 이름을 모두 노출하려는 애플리케이션이 없고, 같은 메트릭 이름을 (잘못) 두 번 노출하려는 단일 타깃도 없기 때문입니다. 어떤 애플리케이션이 My Example Company의 HTTP 라우터 라이브러리와 Mega Exciting Company의 HTTP 라우터 라이브러리를 모두 포함하려 한다면 그것은 문제가 되며, 메트릭 이름 중 하나를 어떻게든 바꿔야 할 것입니다.

따라서 라이브러리가 더 공개적일수록, 이러한 상황이 발생할 위험을 줄이기 위해 메트릭 이름에 네임스페이스를 더 잘 지정해야 합니다. acme_는 회사 내부에서 사용하기에 나쁜 선택이 아니지만, 이 회사들은 예를 들어 회사 외부와 공유하는 코드에는 acmeverything_ 또는 acorpme_ 접두사를 선택할 수 있습니다.

회사나 조직별로 네임스페이스를 지정한 다음에는, 위의 http_router 라이브러리처럼 필요에 따라 라이브러리/하위 시스템/애플리케이션별로 네임스페이스 지정과 이름 짓기를 프랙털 방식으로 이어 가야 합니다. 코드베이스의 전체 구조에 익숙하다면, 주어진 메트릭의 이름만 보고 그 메트릭의 계측이 어디에 있는지 잘 추측할 수 있게 하는 것이 목표입니다.

흔히 쓰이고 매우 잘 알려진 기존 소프트웨어의 경우, 소프트웨어 이름 자체만으로도 충분히 구별될 수 있습니다. 예를 들어 DNS 소프트웨어의 경우 isc_bind_가 더 일반적인 이름이겠지만, bind_로도 아마 충분할 것입니다.

scrape_ 접두사가 붙은 메트릭 이름은 수집자가 개별 노출과 관련된 정보를 첨부하는 데 사용하므로, 애플리케이션이 직접 노출하지 않아야 합니다. 이미 소비되어 범용 모니터링 시스템을 거친 메트릭은 이후의 노출에 그러한 메트릭 이름을 포함할 수 있습니다.
노출자가 개별 노출에 관한 정보를 제공하고 싶다면 myexposer_scrape_ 같은 메트릭 접두사를 사용할 수 있습니다. 흔한 예로는 노출자의 관점에서 해당 노출이 얼마나 걸렸는지를 나타내는 게이지 myexposer_scrape_duration_seconds가 있습니다.

Prometheus 생태계 안에서는 모든 구현에 걸쳐 일관되며 process_ 접두사가 붙은 프로세스별 메트릭 집합이 등장했습니다. 예를 들어 열린 파일 ulimit의 경우 MetricFamily인 process_open_fds와 process_max_fds 게이지가 현재 값과 최댓값을 모두 제공합니다. (이 이름들은 레거시이며, 이러한 메트릭을 오늘날 정의한다면 process_fds_open과 process_fds_limit으로 불릴 가능성이 더 높습니다.) 일반적으로 이처럼 의미가 동일한 이름을 얻기는 매우 어려우며, 그래서 서로 다른 계측은 서로 다른 이름을 사용해야 합니다.

메트릭 이름에서 중복을 피하세요. "metric", "timer", "stats", "counter", "total", "float64" 같은 부분 문자열을 피하세요. 주어진 타입(그리고 경우에 따라 단위)을 가진 메트릭으로서 OpenMetrics를 통해 노출된다는 사실만으로 이러한 정보는 이미 암시되므로 명시적으로 포함하지 않아야 합니다. 같은 이유로 메트릭의 레이블 이름을 메트릭 이름에 포함하지 않아야 하며, 게다가 모니터링 시스템이 이후에 메트릭을 집계하면 그러한 정보가 틀리게 될 수 있습니다.

계측에 포함된 메트릭 이름에 모니터링 시스템의 다른 계층의 구현 세부 사항을 포함하지 마세요. 예를 들어 단지 현재 어딘가에서 OpenMetrics를 통해 노출된다는 이유로 MetricFamily 이름에 문자열 "openmetrics"를 포함하거나, 단지 현재 모니터링 시스템이 Prometheus라는 이유로 "prometheus"를 포함하지 않아야 합니다.

### 레이블 네임스페이스 지정

레이블 이름에는 회사나 라이브러리별로 명시적인 네임스페이스를 지정하는 것을 권장하지 않습니다. 레이블 이름의 길이가 늘어나는 것을 고려하면 메트릭 이름의 네임스페이스 지정으로 충분합니다. 다만 흔한 충돌을 피하기 위해 최소한의 주의를 기울이는 것이 좋습니다.

region, zone, cluster, availability_zone, az, datacenter, dc, owner, customer, stage, service, team, job, instance, environment, env 같은 레이블 이름은 범용 모니터링 시스템이 추가할 수 있는, 타깃을 식별하는 데 사용하는 레이블과 충돌할 가능성이 매우 높습니다. 이들을 피하도록 하세요. 이러한 경우에는 최소한의 네임스페이스를 추가하는 것이 적절할 수 있습니다.

레이블 이름 "type"은 매우 일반적이므로 피해야 합니다. 예를 들어 HTTP 관련 메트릭에서 GET, POST, PUT 요청을 구별하는 경우라면 "method"가 더 나은 레이블 이름일 것입니다.

메트릭 이름에는 HELP, TYPE, UNIT 같은 메타데이터가 있지만 레이블 이름에는 메타데이터가 없습니다. 얻는 것은 적으면서 형식이 비대해지기 때문입니다. 노출자가 수집자에게 이를 제시할 수 있는 한 가지 방법은 대역 외 문서입니다.

### 메트릭 이름과 레이블

하나의 MetricFamily 안에서 여러 Metric을 사용하는 것과 여러 MetricFamily를 사용하는 것이 모두 타당해 보이는 상황이 있습니다. MetricFamily를 합산하거나 평균을 내는 것은 항상 유용하지는 않더라도 의미가 있어야 합니다. 예를 들어 전압과 팬 속도를 섞는 것은 의미가 없습니다.

다시 말하지만, OpenMetrics는 수집자가 데이터를 처리하고 집계할 수 있다는 가정에 따라 만들어졌습니다.

다른 메트릭과 함께 총합을 노출하는 것은 잘못입니다. 하위 수집자에서 집계할 때 이중으로 세게 되기 때문입니다.

```
wrong_metric{label="a"} 1
wrong_metric{label="b"} 6
wrong_metric{label="total"} 7
```

Metric의 레이블은 고유성을 보장하는 데 필요한 최소한이어야 합니다. 레이블이 하나 추가될 때마다 사용자가 하위에서 어떤 레이블을 다룰지 결정할 때 고려해야 할 것이 하나 더 늘어나기 때문입니다. 많은 MetricFamily에 적용할 수 있는 레이블은 데이터베이스 {{normalization}}와 비슷하게 _info 메트릭으로 옮길 후보입니다. Metric의 사실상 모든 사용자가 추가 레이블을 원할 것으로 예상된다면, 모든 MetricFamily에 추가하는 것이 더 나은 절충일 수 있습니다. 예를 들어 여러 SQL 문과 관련된 MetricFamily가 있고 전체 SQL 문의 해시를 담은 레이블로 고유성을 제공한다면, 사람이 읽기 쉽도록 SQL 문의 처음 500자를 담은 레이블을 하나 더 두어도 괜찮을 것입니다.

경험에 따르면 하위 수집자는 하나의 MetricFamily 안에서 {result="success"}와 {result="failure"} 레이블을 사용하는 것보다 전체와 실패를 별도의 MetricFamily로 두는 것을 더 다루기 쉬워합니다. 또한 전이중 시스템이 흔하고 하위 수집자는 합계보다 각각의 값에 관심을 가질 가능성이 더 높으므로, 읽기와 쓰기, 송신과 수신을 별도의 MetricFamily로 노출하는 것이 보통 더 좋습니다.

이 모든 것은 생각만큼 쉽지 않습니다. 좋은 균형을 찾으려면 노출과 노출되는 시스템 양쪽의 도메인 전문가가 가진 경험과 엔지니어링 절충이 필요한 영역입니다.

### 메트릭 이름과 레이블 이름의 문자

OpenMetrics는 널리 채택된 기존 Prometheus 텍스트 노출 형식과 그 주변에 형성된 생태계를 기반으로 합니다. 하위 호환성은 핵심 설계 목표입니다. Prometheus 텍스트 형식이 지원하는 문자 집합을 확장하거나 축소하면 그 목표에 어긋납니다. 하위 호환성을 깨면 와이어 형식을 넘어서는 더 넓은 영향이 있을 것입니다. 특히 Prometheus 생태계 안에서 전송되는 데이터를 다루기 위해 만들어지거나 채택된 쿼리 언어들은 정확히 이 문자 집합에 의존합니다. 레이블 값은 UTF-8 전체를 지원하므로 이 형식은 다국어 메트릭을 나타낼 수 있습니다.

### 메타데이터의 종류

메타데이터는 여러 출처에서 올 수 있습니다. 시간이 지나면서 두 가지 주요 출처가 나타났습니다. 둘은 기능적으로 같은 경우가 많지만, 개념적 차이를 이야기하면 이해하는 데 도움이 됩니다.

"타깃 메타데이터"는 흔히 노출자 외부에 있는 메타데이터입니다. 흔한 예로는 서비스 디스커버리, CMDB 또는 이와 비슷한 곳에서 오는 데이터가 있으며, 데이터 센터 리전에 관한 정보, 서비스가 특정 배포의 일부인지 여부, 프로덕션인지 테스트인지 같은 정보가 여기에 해당합니다. 이는 노출자나 수집자가 이 메타데이터를 담은 레이블을 모든 Metric에 추가하여 달성할 수 있습니다. 수집자를 통해 하는 것이 더 유연하고 오버헤드가 적으므로 선호됩니다. 유연성 면에서, 하드웨어 유지 보수 팀은 어떤 머신이 어느 서버 랙에 있는지에 관심을 가질 수 있는 반면, 같은 머신을 사용하는 데이터베이스 팀은 그 머신에 프로덕션 데이터베이스의 2번 복제본이 있다는 점에 관심을 가질 수 있습니다. 오버헤드 면에서, 이 정보를 하드코딩하거나 설정하려면 추가 배포 경로가 필요합니다.

"노출자 메타데이터"는 노출자 내부에서 옵니다. 흔한 예로는 소프트웨어 버전, 컴파일러 버전, Git 커밋 SHA가 있습니다.

#### 푸시 기반 및 풀 기반 시스템에서 타깃 메타데이터 지원하기

푸시 기반 소비에서는 노출자가 관련 타깃 메타데이터를 수집자에게 제공하는 것이 일반적입니다. 풀 기반 소비에서도 푸시 기반 접근 방식을 취할 수 있지만, 더 일반적으로는 수집자가 머신 데이터베이스나 서비스 디스커버리 시스템 등을 통해 타깃의 메타데이터를 미리 알고 있으며, 노출을 소비하면서 이를 메트릭과 연관시킵니다.

OpenMetrics는 상태를 갖지 않으며 모든 수집자에게 같은 노출을 제공하는데, 이는 푸시 방식의 접근과 상충합니다. 또한 푸시 방식의 접근은 원하지 않는 메타데이터가 노출되므로 풀 방식 수집자의 동작을 깨뜨릴 것입니다.

한 가지 접근 방식은 푸시 방식 수집자가 운영자 설정을 기반으로 HTTP 헤더 같은 대역 외 방법으로 타깃 메타데이터를 제공하는 것입니다. 이렇게 하면 푸시 방식 수집자를 위한 타깃 메타데이터를 전송할 수 있고 이 표준이 이를 금지하지도 않지만, 단점이 있습니다. 풀 방식 수집자는 자체 타깃 메타데이터를 사용해야 하더라도, 노출자 자신이 알고 있는 메타데이터에 접근할 수 있으면 여전히 유용한 경우가 많다는 점입니다.

선호되는 해결책은 이 타깃 메타데이터를 노출의 일부로 제공하되, 노출 전체에 영향을 주지 않는 방식으로 하는 것입니다. Info MetricFamily는 이를 위해 설계되었습니다. 노출자는 메타데이터를 담은, 레이블이 없는 단일 Metric이 있는 "target"이라는 Info MetricFamily를 포함할 수 있습니다. 텍스트 형식의 예는 다음과 같을 수 있습니다.

```
# TYPE target info
# HELP target Target metadata
target_info{env="prod",hostname="myhost",datacenter="sdc",region="europe",owner="frontend"} 1
```

노출자가 이 목적으로 이 메트릭을 제공하는 경우, 노출의 맨 처음에 와야 합니다(SHOULD). 이는 효율성을 위한 것으로, 타깃 메타데이터를 이 메트릭에 의존하는 수집자가 그 내용에 따른 비즈니스 로직을 적용하기 전에 나머지 노출을 버퍼링할 필요가 없도록 합니다.

노출자는 특정 수집자에 대해 명시적으로 설정되지 않은 한, 노출의 모든 Metric에 타깃 메타데이터 레이블을 추가해서는 안 됩니다(MUST NOT). 노출자는 타깃 메타데이터를 기반으로 MetricFamily 이름에 접두사를 붙이거나 그 밖의 방식으로 MetricFamily 이름을 달리해서는 안 됩니다(MUST NOT).
일반적으로 같은 레이블이 노출의 모든 Metric에 나타나지 않아야 하지만, 드물게 창발적 동작의 결과로 그렇게 될 수 있습니다. 마찬가지로 매우 작은 노출에서는 한 노출자의 모든 MetricFamily 이름이 우연히 접두사를 공유할 수도 있습니다. 예를 들어 A Company Manufacturing Everything이 Go 언어로 작성한 애플리케이션은 acme_, go_, process_ 접두사가 붙은 메트릭과 사용 중인 서드파티 라이브러리의 메트릭 접두사를 포함할 가능성이 높습니다.

노출자는 노출자 메타데이터를 Info MetricFamily로 노출할 수 있습니다.

위의 논의는 개별 노출자의 맥락에서 한 것입니다. 범용 모니터링 시스템의 노출은 많은 개별 타깃의 메트릭을 포함할 수 있으므로 여러 타깃 info Metric을 노출할 수 있습니다. 메트릭에는 수집의 일부로 이미 타깃 메타데이터가 레이블로 추가되어 있을 수 있습니다. 타깃 메타데이터를 기반으로 메트릭 이름을 달리해서는 안 됩니다(MUST NOT). 예를 들어 모든 메트릭이 스테이징 환경의 타깃에서 나왔더라도 모든 메트릭에 staging_ 접두사가 붙게 되는 것은 잘못입니다.

### 클라이언트 계산과 파생 메트릭

노출자는 모든 수학 연산이나 계산을 수집자에게 맡겨야 합니다. 주목할 만한 예외는 Summary 분위수로, 안타깝게도 하위 호환성을 위해 필요합니다. 노출은 임의의 기간에 걸쳐 유용한 원시 값이어야 합니다.

예를 들어 최근 5분 동안의 카운터 평균 증가율을 담은 게이지를 노출하지 않아야 합니다. 수집자가 여러 노출에 걸쳐 소비한 데이터 포인트에 대해 증가량을 계산하게 하는 것이 수학적 특성이 더 좋고 스크레이프 실패에도 더 잘 견딥니다.

또 다른 예는 히스토그램/서머리의 평균 이벤트 크기입니다. 애플리케이션이 시작된 이후 또는 Metric이 생성된 이후 카운터의 평균 증가율을 노출하면 앞의 예와 같은 문제가 있고 집계도 할 수 없게 됩니다.

표준 편차도 이 범주에 속합니다. 제곱의 합을 카운터로 노출하는 것이 올바른 접근 방식일 것입니다. 이를 Histogram 값으로 이 표준에 포함하지 않은 이유는 64비트 부동소수점 정밀도가 실제로 이를 작동시키기에 충분하지 않기 때문입니다. 제곱 때문에 53비트 가수의 절반만 정밀도로 사용할 수 있습니다. 예를 들어 초당 1만 개의 이벤트를 관측하는 히스토그램은 2시간 안에 정밀도를 잃게 됩니다. 64비트 정수를 사용해도 나을 것이 없습니다. 부동 소수점이 없어지므로, 보통 1초 길이의 이벤트를 추적하는 나노초 해상도 정수는 19번의 관측 후에 오버플로하기 때문입니다.
이 설계 결정은 128비트 부동소수점 숫자가 보편화되면 재검토할 수 있습니다.

또 다른 예는 요청 실패 비율을 노출하지 않고, 대신 실패한 요청과 전체 요청에 대해 별도의 카운터를 노출하는 것입니다.

### 숫자 타입

초당 백만 번 증가하는 카운터의 경우, float64는 53비트 가수를 가지므로 정밀도를 잃기 시작하는 데 한 세기가 넘게 걸립니다. 그러나 100Gbps 네트워크 인터페이스의 옥텟 처리량은 float64를 사용하면 약 20시간 안에 정밀도를 잃기 시작할 수 있습니다. 100Gbps 네트워크 인터페이스에서 수년에 걸쳐 1KB의 정밀도를 잃는 것이 실제로 문제가 될 가능성은 낮지만, 그렇게 처리량이 높은 정수 데이터에는 int64를 선택할 수 있습니다.

서머리 분위수는 추정치여서 근본적으로 부정확하므로 반드시 float64여야 합니다.

### 타임스탬프 노출

OpenMetrics의 핵심 가정 중 하나는 노출자가 노출하는 대상의 가장 최신 스냅샷을 노출한다는 것입니다.

노출된 데이터에 타임스탬프를 첨부하는 제한적인 사용 사례가 있지만 매우 드뭅니다. 이전에 타임스탬프가 첨부된 데이터, 특히 범용 모니터링 시스템에 수집된 데이터에는 타임스탬프가 있을 수 있습니다. 실시간 데이터나 원시 데이터에는 타임스탬프가 없어야 합니다. 여러 노출에 걸쳐 같은 메트릭 MetricPoint 값을 같은 타임스탬프로 노출하는 것은 유효하지만, 기반이 되는 메트릭이 이제 누락된 경우에 그렇게 하는 것은 유효하지 않습니다.

시간 동기화는 어려운 문제이며 데이터는 각 시스템 안에서 내부적으로 일관되어야 합니다. 따라서 수집자는 노출자 장치의 시스템 시간을 기준으로 하지 않고 자신의 관점에서 본 현재 타임스탬프를 데이터에 첨부할 수 있어야 합니다.

타임스탬프가 있는 메트릭의 경우, 여러 노출에 걸쳐 Metric이 누락된 시각을 감지하는 것은 일반적으로 불가능합니다. 그러나 타임스탬프가 없는 메트릭의 경우, 수집자는 그 Metric이 더 이상 존재하지 않는 노출의 자체 타임스탬프를 사용할 수 있습니다.

요컨대 수집자가 수집하는 샘플에 자체 타임스탬프를 적용할 수 있어야 하므로, 일반적으로 MetricPoint 타임스탬프는 노출하지 않아야 합니다.

#### 메트릭이 마지막으로 변경된 시점 추적하기

초기화된 다음 나중에 시각 123에 1만큼 증가한 카운터 my_counter가 있다고 가정해 보겠습니다. 텍스트 형식에서 이를 노출하는 올바른 방법은 다음과 같습니다.

```
# HELP my_counter Good increment example
# TYPE my_counter counter
my_counter_total 1
```

상위 절에 따라 수집자는 자체 타임스탬프를 자유롭게 첨부할 수 있어야 하므로, 다음은 올바르지 않습니다.

```
# HELP my_counter Bad increment example
# TYPE my_counter counter
my_counter_total 1 123
```

카운터가 마지막으로 변경된 구체적인 시각이 중요한 경우, 올바른 방법은 다음과 같습니다.

```
# HELP my_counter Good increment example
# TYPE my_counter counter
my_counter_total 1
# HELP my_counter_last_increment_timestamp_seconds When my_counter was last incremented
# TYPE my_counter_last_increment_timestamp_seconds gauge
# UNIT my_counter_last_increment_timestamp_seconds seconds
my_counter_last_increment_timestamp_seconds 123
```

마지막 변경 타임스탬프를 별도 Gauge의 값으로 넣으면, 수집자는 두 Metric 모두에 자체 타임스탬프를 자유롭게 첨부할 수 있습니다.

경험에 따르면 절대 타임스탬프(여기서는 에포크를 절대적인 것으로 간주함)를 노출하는 것이 경과 시간, 이후 경과한 초 또는 이와 비슷한 것보다 더 견고합니다. 어느 경우든 게이지가 됩니다. 예를 들어 다음은

```
# TYPE my_boot_time_seconds gauge
# HELP my_boot_time_seconds Boot time of the machine
# UNIT my_boot_time_seconds seconds
my_boot_time_seconds 1256060124
```

다음보다 낫습니다.

```
# TYPE my_time_since_boot_seconds gauge
# HELP my_time_since_boot_seconds Time elapsed since machine booted
# UNIT my_time_since_boot_seconds seconds
my_time_since_boot_seconds 123
```

반대로 예시(exemplar)의 타임스탬프에는 모범 사례상의 제한이 없습니다.
경쟁 상태나 장치 간에 시간이 완벽하게 동기화되지 않는 것 때문에, 예시의 타임스탬프가 수집자의 시스템 시계나 같은 노출의 다른 메트릭에 비해 약간 미래로 보일 수 있다는 점을 염두에 두세요. 마찬가지로 MetricPoint의 "_created"가 같은 MetricPoint의 예시나 샘플 타임스탬프보다 약간 뒤인 것처럼 보일 수 있습니다.

흔히 사용되는 모니터링 시스템이 지원하는 해상도는 나노초부터 초까지 다양하므로, 초 해상도로 잘랐을 때 타임스탬프가 같은 MetricPoint가 두 개 있으면 수집자에서 중복된 것처럼 보일 수 있다는 점을 염두에 두세요. 이 경우 반드시 타임스탬프가 가장 이른 MetricPoint를 사용해야 합니다(MUST).

### 임계값

시스템의 바람직한 경계를 노출하는 것이 타당할 수 있지만 적절한 주의가 필요합니다. 보편적으로 참인 값의 경우 그러한 임계값에 대해 Gauge 메트릭을 내보내는 것이 타당할 수 있습니다. 예를 들어 데이터 센터 HVAC 시스템은 현재 측정값, 설정값, 경보 설정값을 알고 있습니다. 이 시스템은 바람직한 시스템 상태에 대해 전역적으로 유효하고 올바른 관점을 가지고 있습니다.
반례로, 일부 임계값은 규모, 배포 모델 또는 시간에 따라 바뀔 수 있습니다. 어느 정도의 CPU 사용량은 한 환경에서는 허용할 수 있지만 다른 환경에서는 바람직하지 않을 수 있습니다. 값을 집계하면 허용할 수 있는 값이 더 바뀔 수 있습니다. 그러한 시스템에서 경계를 노출하는 것은 역효과를 낳을 수 있습니다.

예를 들어 큐의 최대 크기를 현재 큐에 있는 항목 수와 함께 다음과 같이 노출할 수 있습니다.

```
# HELP acme_notifications_queue_capacity The capacity of the notifications queue.
# TYPE acme_notifications_queue_capacity gauge
acme_notifications_queue_capacity 10000
# HELP acme_notifications_queue_length The number of notifications in the queue.
# TYPE acme_notifications_queue_length gauge
acme_notifications_queue_length 42
```

### 크기 제한

이 표준은 단일 노출이 노출하는 샘플 수, 존재할 수 있는 레이블 수, stateset이 가질 수 있는 상태 수, info 값의 레이블 수, 메트릭 이름/레이블 이름/레이블 값/도움말의 문자 제한에 대해 특정한 제한을 규정하지 않습니다.

특정한 제한은 합리적인 사용 사례를 막을 위험이 있습니다. 예를 들어 주어진 노출의 레이블 수가 적절하더라도, 범용 모니터링 시스템을 거친 후 타깃 레이블이 몇 개 추가되어 제한을 넘을 수 있습니다. 이러한 숫자에 대한 특정한 제한은 범용 모니터링 시스템에서 실제 비용이 발생하는 곳을 포착하지도 못합니다. 따라서 이 지침은 노출자와 수집자가 무엇이 합리적인지 이해하는 데 도움을 주기 위한 것입니다.

반면 어떤 차원에서 너무 큰 노출은 노출된 메트릭의 이점에 비해 상당한 성능 문제를 일으킬 수 있습니다. 따라서 단일 노출의 크기에 대한 몇 가지 지침이 있으면 유용할 것입니다.

수집자는 특히 공격이나 장애를 막기 위해 스스로 제한을 부과할 수 있습니다. 그렇더라도 수집자는 합리적인 사용 사례를 고려하고 그에 불균형하게 영향을 주지 않도록 노력해야 합니다. 단일 값/메트릭/노출이 그러한 제한을 초과하면 노출 전체를 반드시 거부해야 합니다.

일반적으로 시계열 데이터를 수집하는 범용 모니터링 시스템의 성능에 영향을 주는 것은 세 가지입니다. 고유한 시계열의 수, 그 시계열들의 시간에 따른 샘플 수, 그리고 메트릭 이름, 레이블 이름, 레이블 값, HELP 같은 고유한 문자열의 수입니다. 수집자는 얼마나 자주 수집할지 제어할 수 있으므로 그 측면은 더 고려할 필요가 없습니다.

고유한 시계열의 수는 텍스트 형식에서 주석이 아닌 줄의 수와 거의 같습니다. 2020년 현재 총 1,000만 개의 시계열은 많은 양으로 간주되며, 흔히 단일 인스턴스 수집자의 상한에 해당하는 자릿수입니다. 단일 노출은 충분한 검토 없이 1만 개의 시계열을 넘지 않아야 합니다. 흔한 고려 사항 중 하나는 수평 확장입니다. 인스턴스 수를 1~2자릿수만큼 확장하면 어떻게 될까요? 30년 전에는 단일 배포에 톱 오브 랙 스위치가 천 대 있는 것을 상상하기 어려웠을 것입니다. 타깃이 싱글톤이라면(예: 클러스터 전체와 관련된 메트릭을 노출하는 경우) 수십만 개의 시계열이 합리적일 수 있습니다. 중요한 것은 고유한 MetricFamily의 수나 개별 레이블/버킷/stateset의 카디널리티가 아니라 시계열 전체의 자릿수입니다. Metric이 하나씩 있는 게이지 1,000개는 Metric이 1,000개인 단일 게이지와 비용이 같습니다.

특정 종류의 모든 타깃이 같은 시계열 집합을 노출한다면, 타깃이 추가될 때마다 늘어나는 문자열은 웬만큼 현대적인 대부분의 모니터링 시스템에 추가 비용을 발생시키지 않습니다. 그러나 각 타깃에 고유한 문자열이 있으면 그러한 비용이 발생합니다. 극단적인 예로, 많은 타깃이 사용하는 1만 자 길이의 메트릭 이름 하나는 그 자체로는 실제로 문제가 될 가능성이 매우 낮습니다. 반대로 천 개의 타깃이 각각 고유한 36자 UUID를 노출하는 것은, 현대적인 접근 방식을 가정할 때 저장해야 할 문자열 면에서 그 1만 자 메트릭 이름 하나보다 세 배 이상 비용이 큽니다. 또한 이러한 문자열이 시간에 따라 바뀌면 이전 문자열도 적어도 일정 기간 저장해야 하므로 추가 비용이 발생합니다. 앞 문단의 1,000만 개 시계열을 가정할 때, 시간당 100MB의 고유한 문자열이 생긴다면 그 사용 사례는 메트릭 시계열이 아니라 이벤트 로깅에 더 가깝다는 뜻일 수 있습니다.

트레이싱 스팬 데이터나 다른 이벤트 로깅에 이 기능을 오용하는 것을 막기 위해, 예시(exemplar) 길이에는 UTF-8 문자 128개라는 엄격한 제한이 있습니다.

## 보안

구현자는 인증, 권한 부여, 계정 관리(accounting)를 제공하기로 선택할 수 있습니다(MAY). 그렇게 선택하는 경우 이는 OpenMetrics 외부에서 처리해야 합니다(SHOULD).

모든 노출자 구현은 TLS 1.2 이상으로 HTTP 트래픽을 보호할 수 있어야 합니다(SHOULD).
노출자 구현이 암호화를 지원하지 않는 경우, 운영자는 가능한 곳에서 리버스 프록시, 방화벽, ACL을 사용해야 합니다(SHOULD).

메트릭 노출은 최종 사용자에게 노출되는 프로덕션 서비스와 독립적이어야 합니다. 따라서 OpenMetrics를 사용하는 공개 서비스에서는 TCP/80, TCP/443, TCP/8080, TCP/8443 같은 포트에 /metrics 엔드포인트를 두는 것을 일반적으로 권장하지 않습니다.

## IANA

현재 Prometheus 노출 형식의 구현 대부분은 {{PrometheusPorts}}의 비공식 레지스트리에 있는, IANA에 등록되지 않은 포트를 사용하고 있지만, OpenMetrics는 잘 정의된 포트에서 찾을 수 있습니다.

데이터를 노출하는 클라이언트를 위해 IANA가 할당한 포트는 <9099 requested for historical consistency>입니다.

공통 IP 주소와 포트에서 둘 이상의 메트릭 엔드포인트에 접근할 수 있어야 하는 경우, 운영자는 localhost 주소를 통해 노출자와 통신하는 리버스 프록시 사용을 고려할 수 있습니다. 다중화를 쉽게 하기 위해 엔드포인트는 `/node_exporter/metrics`처럼 경로에 자신의 이름을 포함해야 합니다(SHOULD). "푸시 기반 및 풀 기반 시스템에서 타깃 메타데이터 지원하기"에서 다룬 이유와, 단일 장애 지점 없이 독립적으로 수집할 수 있게 하기 위해, 여러 노출을 하나의 노출로 결합하지 않아야 합니다(SHOULD NOT).

OpenMetrics는 두 가지 MIME 타입 `application/openmetrics-text`와 `application/openmetrics-proto`를 등록하고자 합니다.

<!---
# EDITOR’S NOTE: `application/openmetrics-text` is in active use since 2018, `application/openmetrics-proto` is not yet in active use.
-->

<!---
# EDITOR’S NOTE: We would like to thank Sumeer Bhola, but kramdown 2.x does not support `Contributor:` any more so we will add this by hand once consensus has been achieved.
-->
