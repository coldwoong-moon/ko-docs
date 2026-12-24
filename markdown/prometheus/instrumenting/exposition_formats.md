<!-- 원문: https://prometheus.io/docs/instrumenting/exposition_formats/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 노출 형식

Prometheus 버전 2.0부터 Prometheus에 메트릭을 노출하는 모든 프로세스는 기본적으로 **텍스트** 형식을 사용해야 합니다. [HTTP 협상](content_negotiation.md)을 거쳐 대안인 **protobuf** 형식을 사용할 수도 있습니다.

이 형식들을 대신 구현해 주는 다양한 [클라이언트 라이브러리](clientlibs.md)가 있습니다. 선호하는 언어에 클라이언트 라이브러리가 없다면 [직접 만들 수 있습니다](writing_clientlibs.md).

이 문서는 공식적으로 지원되는 노출 형식을 설명합니다.

## Prometheus 텍스트 형식

이 절에서는 이 형식에 대한 [기본 정보](#basic-info)와 형식의 [자세한 분석](#details)을 볼 수 있습니다.

### 기본 정보

| 측면 | 설명 |
|--------------------------------------|----------|
| **시작** | 2014년 4월 |
| **지원** | Prometheus 버전 `>=0.4.0` |
| **전송** | HTTP |
| **인코딩** | UTF-8, `\n` 줄 끝 |
| **HTTP `Content-Type`** | 다음 매개변수가 있는 `text/plain`:<br><ul><li>`version=0.0.4`(`version` 값이 없으면 가장 최근의 텍스트 형식 버전으로 대체됨) |
| **선택적 HTTP `Content-Encoding`** | `gzip` |
| **장점** | <ul><li>사람이 읽을 수 있음</li><li>특히 최소한의 경우에 조립하기 쉬움(중첩 필요 없음)</li><li>한 줄씩 읽을 수 있음(메타데이터 제외)</li></ul> |
| **한계** | <ul><li>장황함</li><li>타입과 독스트링이 문법의 필수 부분이 아니므로 메트릭 규약의 유효성 검사가 거의 또는 전혀 없음</li><li>파싱 비용</li></ul> |
| **지원되는 메트릭 기본 요소** | <ul><li>카운터</li><li>게이지</li><li>히스토그램</li><li>서머리</li><li>Untyped</li></ul> |
| **지원되는 고급 기능** | |

### 세부 사항

Prometheus의 텍스트 기반 형식은 줄 지향입니다. 줄은 줄바꿈 문자(`\n`)로 구분됩니다. 마지막 줄은 줄바꿈 문자로 끝나야 합니다. 빈 줄은 무시됩니다.

#### 줄 형식

한 줄 안에서 토큰은 임의 개수의 공백이나 탭으로 구분할 수 있습니다(그렇지 않으면 이전 토큰과 합쳐지는 경우 하나 이상으로 구분해야 함). 앞뒤 공백은 무시됩니다.

#### 주석, 도움말 텍스트, 타입 정보

공백이 아닌 첫 문자가 `#`인 줄은 주석입니다. `#` 다음의 첫 번째 토큰이 `HELP` 또는 `TYPE`이 아니면 무시됩니다. 해당하는 줄은 다음과 같이 처리됩니다. 토큰이 `HELP`이면 메트릭 이름인 토큰이 하나 이상 더 있어야 합니다. 나머지 모든 토큰은 그 메트릭 이름의 독스트링으로 간주됩니다. `HELP` 줄에는 (메트릭 이름 뒤에) 어떤 UTF-8 문자 시퀀스든 들어갈 수 있지만, 백슬래시와 줄바꿈 문자는 각각 `\\`와 `\n`으로 이스케이프해야 합니다. 주어진 메트릭 이름에 대해 `HELP` 줄은 하나만 존재할 수 있습니다.

토큰이 `TYPE`이면 정확히 두 개의 토큰이 더 있어야 합니다. 첫 번째는 메트릭 이름이고, 두 번째는 그 이름의 메트릭 타입을 정의하는 `counter`, `gauge`, `histogram`, `summary`, `untyped` 중 하나입니다. 주어진 메트릭 이름에 대해 `TYPE` 줄은 하나만 존재할 수 있습니다. 메트릭 이름의 `TYPE` 줄은 그 메트릭 이름의 첫 번째 샘플이 보고되기 전에 나타나야 합니다. 메트릭 이름에 `TYPE` 줄이 없으면 타입은 `untyped`로 설정됩니다. 레거시 Prometheus 메트릭 이름 문자 집합에 맞지 않는 메트릭 이름은 따옴표로 묶고 이스케이프해야 합니다.

나머지 줄은 다음 문법([EBNF](https://en.wikipedia.org/wiki/Extended_Backus%E2%80%93Naur_form))을 사용해 샘플을 (줄마다 하나씩) 설명합니다.

```
metric_name_or_labels value [ timestamp ]

metric_name_or_labels = metric_name [ "{" labels "}" ] | "{" quoted_metric_name [ "," labels ] "}"

metric_name = identifier

quoted_metric_name = `"` escaped_string `"`

labels = [ label_pairs ]

label_pairs = label_pair { "," label_pair } [ "," ]

label_pair = label_name "=" `"` escaped_string `"`

label_name = identifier | `"` escaped_string `"`
```

샘플 문법에서:

* `identifier`에는 일반적인 Prometheus 표현식 언어 제한이 적용됩니다.
* `escaped_string`은 모든 UTF-8 문자로 이루어지지만 백슬래시, 큰따옴표, 줄바꿈은 이스케이프해야 합니다.
* `metric_name`이 큰따옴표로 묶이면 중괄호 바깥이 아니라 안에 나타납니다.
* `label_name`은 선택적으로 큰따옴표로 묶을 수 있습니다.
* 일반적인 Prometheus 표현식 언어 제한에 맞지 않는 메트릭 이름과 레이블 이름은 따옴표 문법을 사용해야 합니다.
* `label_value`는 어떤 UTF-8 문자 시퀀스든 될 수 있지만, 백슬래시(`\`), 큰따옴표(`"`), 줄바꿈(`\n`) 문자는 각각 `\\`, `\"`, `\n`으로 이스케이프해야 합니다.
* `value`는 Go의 [`ParseFloat()`](https://golang.org/pkg/strconv/#ParseFloat) 함수가 요구하는 대로 표현된 부동소수점입니다. 표준 숫자 값 외에도 `NaN`, `+Inf`, `-Inf`가 각각 숫자가 아님, 양의 무한대, 음의 무한대를 나타내는 유효한 값입니다.
* `timestamp`는 Go의 [`ParseInt()`](https://golang.org/pkg/strconv/#ParseInt) 함수가 요구하는 대로 표현된 `int64`(에포크, 즉 1970-01-01 00:00:00 UTC 이후의 밀리초, 윤초 제외)입니다.

#### 그룹화와 정렬

주어진 메트릭의 모든 줄은 하나의 단일 그룹으로 제공해야 하며, 선택적 `HELP`와 `TYPE` 줄이 먼저 와야 합니다(둘 사이의 순서는 상관없음). 그 밖에 반복되는 노출에서 재현 가능한 정렬이 선호되지만 필수는 아닙니다. 즉, 계산 비용이 지나치게 크면 정렬하지 마세요.

각 줄은 메트릭 이름과 레이블의 고유한 조합을 가져야 합니다. 그렇지 않으면 수집 동작이 정의되지 않습니다.

#### 히스토그램과 서머리

`histogram`과 `summary` 타입은 텍스트 형식으로 표현하기 어렵습니다. 다음 규칙이 적용됩니다.

* 이름이 `x`인 서머리나 히스토그램의 샘플 합은 이름이 `x_sum`인 별도의 샘플로 제공됩니다.
* 이름이 `x`인 서머리나 히스토그램의 샘플 개수는 이름이 `x_count`인 별도의 샘플로 제공됩니다.
* 이름이 `x`인 서머리의 각 분위수는 같은 이름 `x`와 레이블 `{quantile="y"}`를 가진 별도의 샘플 줄로 제공됩니다.
* 이름이 `x`인 히스토그램의 각 버킷 개수는 이름이 `x_bucket`이고 레이블이 `{le="y"}`(여기서 `y`는 버킷의 상한)인 별도의 샘플 줄로 제공됩니다.
* 히스토그램에는 `{le="+Inf"}` 버킷이 *반드시* 있어야 합니다. 그 값은 `x_count`의 값과 *반드시* 같아야 합니다.
* 히스토그램의 버킷과 서머리의 분위수는 (각각 `le` 또는 `quantile` 레이블의) 레이블 값의 숫자 오름차순으로 나타나야 합니다.

### 예제

다음은 주석, `HELP` 및 `TYPE` 표현식, 히스토그램, 서머리, 문자 이스케이프 예제 등을 포함한 완전한 Prometheus 메트릭 노출의 예입니다.

```
# HELP http_requests_total The total number of HTTP requests.
# TYPE http_requests_total counter
http_requests_total{method="post",code="200"} 1027 1395066363000
http_requests_total{method="post",code="400"}    3 1395066363000

# Escaping in label values:
msdos_file_access_time_seconds{path="C:\\DIR\\FILE.TXT",error="Cannot find file:\n\"FILE.TXT\""} 1.458255915e9

# UTF-8 metric and label names:
{"my.dotted.metric", "error.message"="Not Found"}

# Minimalistic line:
metric_without_timestamp_and_labels 12.47

# A weird metric from before the epoch:
something_weird{problem="division by zero"} +Inf -3982045

# A histogram, which has a pretty complex representation in the text format:
# HELP http_request_duration_seconds A histogram of the request duration.
# TYPE http_request_duration_seconds histogram
http_request_duration_seconds_bucket{le="0.05"} 24054
http_request_duration_seconds_bucket{le="0.1"} 33444
http_request_duration_seconds_bucket{le="0.2"} 100392
http_request_duration_seconds_bucket{le="0.5"} 129389
http_request_duration_seconds_bucket{le="1"} 133988
http_request_duration_seconds_bucket{le="+Inf"} 144320
http_request_duration_seconds_sum 53423
http_request_duration_seconds_count 144320

# Finally a summary, which has a complex representation, too:
# HELP rpc_duration_seconds A summary of the RPC duration in seconds.
# TYPE rpc_duration_seconds summary
rpc_duration_seconds{quantile="0.01"} 3102
rpc_duration_seconds{quantile="0.05"} 3272
rpc_duration_seconds{quantile="0.5"} 4773
rpc_duration_seconds{quantile="0.9"} 9001
rpc_duration_seconds{quantile="0.99"} 76656
rpc_duration_seconds_sum 1.7560473e+07
rpc_duration_seconds_count 2693
```

## OpenMetrics 텍스트 형식

OpenMetrics는 Prometheus 텍스트 형식을 바탕으로 메트릭 전송 형식을 표준화하려는 노력입니다. 이 형식으로 타깃을 스크레이프할 수 있으며, Prometheus v2.23.0부터는 메트릭을 페더레이션하는 데도 사용할 수 있습니다.

현재 OpenMetrics에는 두 가지 버전이 있습니다.

* [1.0](https://prometheus.io/docs/specs/om/open_metrics_spec/)
* [2.0(초안)](https://prometheus.io/docs/specs/om/open_metrics_spec_2_0/)

### 기본 정보

| 측면 | 설명 |
|--------------------------------------|----------|
| **시작** | 2020년 11월 |
| **지원** | Prometheus 버전 `>=2.5.0` |
| **전송** | HTTP |
| **인코딩** | UTF-8, `\n` 줄 끝, 마지막에 `# EOF`. |
| **HTTP `Content-Type`** | 다음 매개변수가 있는 `application/openmetrics-text`:<br><ul><li>`version=1.0.0`(`version` 값이 없으면 가장 최근의 텍스트 OpenMetrics 버전으로 대체됨)</li></ul> |
| **선택적 HTTP `Content-Encoding`** | `gzip` |
| **장점** | <ul><li>사람이 읽을 수 있음</li><li>특히 최소한의 경우에 조립하기 쉬움(중첩 필요 없음)</li><li>한 줄씩 읽을 수 있음(메타데이터 제외)</li></ul> |
| **한계** | <ul><li>장황함</li><li>타입과 독스트링이 문법의 필수 부분이 아니므로 메트릭 규약의 유효성 검사가 거의 또는 전혀 없음</li><li>파싱 비용</li></ul> |
| **지원되는 메트릭 기본 요소** | <ul><li>카운터</li><li>게이지</li><li>히스토그램</li><li>GaugeHistogram</li><li>서머리</li><li>Info</li><li>StateSet</li><li>Untyped</li></ul> |
| **지원되는 고급 기능** | <ul><li>단위 메타데이터</li><li>예시(exemplar)(카운터, 히스토그램, GaugeHistogram)</li><li>생성/시작 타임스탬프(카운터, 히스토그램, GaugeHistogram, 서머리)</li><li>UTF-8 메트릭 이름과 레이블 이름</li></ul> |

### 예시(exemplar)(실험적)

OpenMetrics 형식을 사용하면 [예시(exemplar)](https://github.com/prometheus/OpenMetrics/blob/v1.0.0/specification/OpenMetrics.md#exemplars)를 노출하고 쿼리할 수 있습니다. 예시는 그 밖에는 요약되는 MetricFamily에 대해 메트릭 집합과 관련된 특정 시점의 스냅샷을 제공합니다. 또한 트레이스 ID가 붙어 있을 수 있으며, 이를 트레이싱 시스템과 함께 사용하면 특정 서비스와 관련된 더 자세한 정보를 얻을 수 있습니다.

이 실험적 기능을 활성화하려면 최소 버전 v2.26.0이 필요하며 인수에 `--enable-feature=exemplar-storage`를 추가해야 합니다.

## Prometheus Protobuf 형식

Prometheus는 텍스트 표현 외에도 [protobuf 노출 형식](https://developers.google.com/protocol-buffers/)을 공식적으로 지원합니다.

페이로드는 [MetricFamily를 나타내는 Protobuf 메시지](#schema)의 집합으로 인코딩해야 합니다. 메시지는 바이너리로 인코딩하고, 구분자 역할을 하는 가변 길이 부호 없는 정수로 인코딩된 크기를 앞에 붙여야 합니다. varint로 인코딩된 크기로 구분하는 인코딩은 스트리밍 기능을 제공하며, 이는 대규모 스크레이프 타깃에서 특히 중요합니다.

모든 문자열 필드는 UTF-8로 인코딩해야 합니다.

Prometheus 3.0은 다음 경우를 제외하고 [기본적으로 텍스트 기반 프로토콜을 선호](content_negotiation.md#default-accept-header)합니다.

* Prometheus 설정의 `scrape_protocols` 설정을 통해 우선순위를 수동으로 지정한 경우
* 특정 기능이 활성화되어 [Protobuf 형식을 먼저](content_negotiation.md#protobuf-first-accept-header) 사용하는 경우. 예:
    * `--enable-feature=created-timestamp-zero-ingestion` 또는 `--enable-feature=st-storage`
    * 적절한 설정 옵션(`scrape_native_histograms: true`)

> Prometheus 2.0에서 Protobuf 형식은 사용 중단된 것으로 표시되었지만, 이후 이 결정은 철회되었습니다. Prometheus 3.0부터 Prometheus Proto는 텍스트 기반 형식을 보완하며 활발하게 사용되고 유지 관리됩니다.

### 기본 정보

| 측면 | 설명 |
|--------------------------------------|----------|
| **시작** | 2014년 4월 |
| **지원** | Prometheus 버전 `>=0.4.0` |
| **전송** | HTTP |
| **인코딩** | 32비트 varint로 인코딩된 레코드 길이로 구분하는 `io.prometheus.client.MetricFamily` 프로토콜 버퍼 메시지 |
| **HTTP `Content-Type`** | 다음 매개변수가 있는 `application/vnd.google.protobuf`:<br><ul><li>`proto=io.prometheus.client.MetricFamily`</li><li>`encoding=delimited`</li></ul> |
| **선택적 HTTP `Content-Encoding`** | `gzip` |
| **장점** | <ul><li>크로스 플랫폼</li><li>크기</li><li>상위/하위 호환성</li><li>엄격한 스키마</li><li>연결과 스트리밍 지원</li><li>복합 값</li></ul> |
| **한계** | <ul><li>사람이 읽을 수 없음</li></ul> |
| **지원되는 메트릭 기본 요소** | <ul><li>카운터</li><li>게이지</li><li>히스토그램</li><li>GaugeHistogram</li><li>서머리</li><li>Untyped</li></ul> |
| **지원되는 고급 기능** | <ul><li>단위 메타데이터</li><li>예시(exemplar)(카운터, 히스토그램, GaugeHistogram)</li><li>생성/시작 타임스탬프(카운터, 히스토그램, GaugeHistogram, 서머리)</li><li>네이티브(희소 및 지수형) 히스토그램, GaugeHistogram</li><li>UTF-8 메트릭 이름과 레이블 이름</li></ul> |

### 텍스트 대신 Proto를 사용하는 경우

텍스트 형식은 사람이 읽을 수 있고 압축이 잘되며 프로그래밍에 사용하기에 충분히 효율적이지만, Prometheus 커뮤니티는 다음과 같은 이유로 protobuf 형식도 유지 관리합니다.

* 상위/하위 호환 방식으로 안전하게 테스트할 수 있는 새 기능의 품질과 개발 속도를 높입니다.
* 코드 생성과 유연성 기능 덕분에 Protobuf는 노출자/수집자 구현에 도움이 됩니다.
* (의외로 드문) 일부 경우에는 바이너리 인코딩을 더 효율적으로 인코딩/디코딩할 수 있습니다.

자세한 내용은 [PromCon 2025 발표](https://www.youtube.com/watch?v=9EgWpkpfl-I&list=PLj6h78yzYM2P534LgwCVm3GQdxLcSt7We&index=3)에서 알아볼 수 있습니다.

### 버전 관리

현재 Prometheus protobuf는 안정적이지만 명시적으로 버전이 없습니다. 대신 Prometheus 버전 관리를 참조 기준으로 따릅니다.

### 스키마

`io.prometheus.client`로 식별되는 Protobuf 스키마는 Prometheus 저장소의 [여기](https://github.com/prometheus/prometheus/blob/main/prompb/io/prometheus/client/metrics.proto)에서 유지 관리됩니다. 스키마는 [buf 레지스트리](https://buf.build/prometheus/prometheus/docs/main:io.prometheus.client)에서도 볼 수 있습니다.

## HTTP Content-Type 요구 사항

Prometheus 3.0부터 스크레이프 타깃은 메트릭 엔드포인트에 대해 유효한 `Content-Type` 헤더를 **반드시** 반환해야 합니다. `Content-Type`이 없거나, 파싱할 수 없거나, 지원되는 미디어 타입이 아니면 **스크레이프가 실패합니다**. 자세한 내용은 마이그레이션 가이드의 [스크레이프 프로토콜](../prometheus/migration.md#scrape-protocols) 변경 사항을 참고하세요.

정확한 HTTP 콘텐츠 타입은 각 노출 형식 절을 참고하세요.

### ScrapeProtocols와 Content-Type

Prometheus 스크레이프 설정은 [`scrape_protocols`](../prometheus/configuration/configuration.md#scrape_config) 설정을 사용해 콘텐츠 타입 기반의 스크레이프 프로토콜 협상을 제공합니다. Prometheus 사용자의 편의를 위해 스크레이프 프로토콜은 구체적인 콘텐츠 타입에 매핑되는 고유한 이름으로 참조됩니다. 자세한 내용은 [프로토콜 헤더](content_negotiation.md#protocol-headers)를 참고하세요.

그러나 타깃은 절대적인 응답 콘텐츠 타입(예: `application/openmetrics-text;version=1.0.0`) 하나만 사용하여 노출 형식으로 메트릭을 노출해야 합니다.

## 과거 버전

과거 형식 버전에 대한 자세한 내용은 레거시 [클라이언트 데이터 노출 형식](https://docs.google.com/document/d/1ZjyKiKxZV83VI9ZKAXRGKaUKK2BIWCT7oiGBKDBpjEY/edit?usp=sharing) 문서를 참고하세요.

원래 Protobuf 형식의 현재 버전(네이티브 히스토그램을 위한 최근 확장 포함)은 [prometheus/client_model 저장소](https://github.com/prometheus/client_model)에서 유지 관리됩니다.
