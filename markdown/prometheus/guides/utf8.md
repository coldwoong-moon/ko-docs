<!-- 원문: https://prometheus.io/docs/guides/utf8/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus의 UTF-8

## 소개

3.0 이전 버전의 Prometheus에서는 메트릭과 레이블 이름이 엄격한 문자 요구 사항을 따라야 했습니다. Prometheus 3.0에서는 모든 UTF-8 문자열이 유효한 이름이지만, 임의의 UTF-8 문자가 들어간 이름을 도입하려면 생태계의 다른 부분에 몇 가지 수동 변경이 필요합니다.

사용자가 레거시 문자 집합을 강제하고 싶은 상황도 있을 수 있습니다. 예를 들어 아직 UTF-8을 지원하지 않는 이전 Prometheus나 다른 스크레이퍼와의 호환성을 위해서입니다.

이 문서는 UTF-8 전환의 세부 사항을 안내합니다.

## Go 계측

현재 공식 Prometheus [client_golang 라이브러리](https://github.com/prometheus/client_golang)로 만든 메트릭은 기본적으로 UTF-8 이름을 허용합니다.

이전에는 문서에서 사용자가 `model.NameValidationScheme`의 값을 재정의하여 기본적으로 레거시 유효성 검사를 선택하도록 권장했습니다. 이 불리언은 이제 사용 중단되었으며 항상 UTF8Validation으로 설정해야 합니다. 레거시 유효성 검사를 강제하고 싶다면 개별 구현이 적절한 유효성 검사 API를 호출하여 수행해야 하며, 더 이상 라이브러리 기능이 아닙니다.

### 다른 언어에서의 계측

다른 클라이언트 라이브러리는 아직 UTF-8을 지원하지 않을 수 있으며 특별한 처리나 설정이 필요할 수 있습니다. 사용 중인 라이브러리의 문서를 확인하세요.

## 스크레이프 중 이름 유효성 검사 설정

기본적으로 Prometheus 3.0은 모든 UTF-8 문자열을 유효한 메트릭 및 레이블 이름으로 허용합니다. 스크레이프 타깃에 대해 이 동작을 재정의하여 레거시 문자 집합을 따르지 않는 이름을 거부할 수 있습니다.

이 옵션은 Prometheus YAML 파일에서 전역으로 설정할 수 있습니다.

```yaml
global:
  metric_name_validation_scheme: legacy
```

또는 스크레이프 설정별로 설정할 수 있습니다.

```yaml
scrape_configs:
  - job_name: prometheus
    metric_name_validation_scheme: legacy
```

스크레이프 설정은 전역 설정을 재정의합니다. 스크레이프 설정의 유효성 검사는 설정되어 있지만 이스케이프 방식이 설정되어 있지 않으면, 이스케이프 방식은 유효성 검사 방식에서 추론됩니다. 이를 통해 사용자는 metric_name_escaping_scheme을 함께 지정하지 않고도 스크레이프 설정에 metric_name_validation_scheme만 설정할 수 있습니다.

### UTF-8 이스케이프를 위한 스크레이프 콘텐츠 협상

스크레이프 시점에 UTF-8 이름을 제공받으려면 스크레이프 시스템이 Accept 헤더에 `escaping=allow-utf-8`을 **반드시** 전달해야 합니다. 스크레이프 타깃이 이 헤더를 보지 못하면 밑줄 치환을 사용해 UTF-8 이름을 레거시 호환 이름으로 자동 변환합니다.

Prometheus와 호환 스크레이프 시스템은 원한다면 `escaping` 헤더를 다른 값으로 설정하여 특정 이스케이프 방법을 요청할 수도 있습니다.

* `underscores`: 기본값. 레거시에서 유효하지 않은 문자를 밑줄로 변환합니다.
* `dots`: UnderscoreEscaping과 비슷하지만, 점은 `_dot_`으로 변환되고 기존 밑줄은 `__`로 변환됩니다. 이를 통해 점도 포함된 단순한 메트릭 이름의 왕복 변환이 가능합니다.
* `values`: 이 모드는 이름 앞에 `U__`를 붙이고 유효하지 않은 모든 문자를 밑줄로 둘러싼 유니코드 값으로 바꿉니다. 단일 밑줄은 이중 밑줄로 바뀝니다. 이 모드는 레거시 Prometheus에서 UTF-8 이름의 완전한 왕복 변환을 가능하게 합니다.

콘텐츠 협상에서 UTF-8 지원을 알리는 것은 Prometheus가 UTF-8 문자를 받을 *수 있음*을 나타내지만, 메트릭 이름에 이전에 지원되지 않던 문자가 들어 있을 것을 요구하지는 않습니다. UTF-8 지원을 알리는 Accept 헤더가 메트릭 생산자에게 자신의 쪽에서 이름 변환을 비활성화하도록 요구하지도 않습니다. 정확한 이름 변환 전략의 선택은 메트릭 생산자에게 달려 있습니다. 요구 사항은 Prometheus가 allow-utf-8이 아닌 이스케이프 방식을 요청할 때 생산자가 요청된 방식으로 이름을 변환해야 한다는 것입니다.

### Remote Write 2.0

Remote Write 2.0은 Prometheus 3.0에서 모든 UTF-8 이름을 자동으로 허용합니다. Remote Write 2.0에서 레거시 문자 집합 유효성 검사를 강제하는 방법은 없습니다.

## OTLP 메트릭

Prometheus 3.0의 OTLP 수신기는 기본적으로 여전히 모든 이름을 Prometheus 형식으로 정규화합니다. Prometheus 설정의 `otlp` 섹션에서 다음과 같이 이를 변경할 수 있습니다.

```text
otlp:
  # Ingest OTLP data keeping UTF-8 characters in metric/label names.
  translation_strategy: NoTranslation
```

타입과 단위 접미사를 추가하지 않을 때, 이름은 같지만 타입이나 단위가 다른 메트릭이 두 개 있으면 그 메트릭은 Prometheus에서 충돌한다는 점에 유의하세요. Prometheus가 타입과 단위 메타데이터를 네이티브로 지원하면 이 문제는 사라집니다.

자세한 내용은 [OpenTelemetry 가이드](opentelemetry.md)를 참고하세요.

## 쿼리

UTF-8 이름을 가진 메트릭을 쿼리하려면 PromQL에서 약간 다른 문법이 필요합니다.

레거시와 호환되는 이름에는 클래식 쿼리 문법이 계속 작동합니다.

`my_metric{}`

그러나 UTF-8 이름은 따옴표로 묶**고** 중괄호 안으로 옮겨야 합니다.

`{"my.metric"}`

레이블 이름에도 레거시와 호환되지 않는 문자가 있으면 따옴표로 묶어야 합니다.

`{"metric.name", "my.label.name"="bar"}`

메트릭 이름은 중괄호 안 어디에나 나타날 수 있지만, 스타일상 첫 번째 항목으로 두는 것이 좋습니다.
