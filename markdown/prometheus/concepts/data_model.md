<!-- 원문: https://prometheus.io/docs/concepts/data_model/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터 모델

Prometheus는 기본적으로 모든 데이터를 [*시계열*](http://en.wikipedia.org/wiki/Time_series), 즉 같은 메트릭과 같은 레이블 차원 집합에 속하는, 타임스탬프가 있는 값의 스트림으로 저장합니다. Prometheus는 저장된 시계열 외에도 쿼리의 결과로 임시 파생 시계열을 생성할 수 있습니다.

## 메트릭 이름과 레이블

모든 시계열은 메트릭 이름과, 레이블이라고 하는 선택적인 키-값 쌍으로 고유하게 식별됩니다.

***메트릭 이름:***

* 메트릭 이름은 측정하는 시스템의 일반적인 기능을 지정해야 합니다(SHOULD)(예: `http_requests_total` - 수신한 HTTP 요청의 총수).
* 메트릭 이름에는 모든 UTF-8 문자를 사용할 수 있습니다(MAY).
* 최상의 경험과 호환성을 위해 메트릭 이름은 정규식 `[a-zA-Z_:][a-zA-Z0-9_:]*`와 일치해야 합니다(SHOULD)(아래 경고 참고). 이 집합을 벗어난 메트릭 이름은 PromQL에서 사용할 때 등에 따옴표로 감싸야 합니다([UTF-8 가이드](../guides/utf8.md#querying) 참고).

!!! note

    콜론(':')은 사용자가 정의하는 기록 규칙용으로 예약되어 있습니다. 익스포터나 직접 계측에서 사용해서는 안 됩니다(SHOULD NOT).

***메트릭 레이블:***

레이블을 사용하면 같은 메트릭 이름의 서로 다른 인스턴스를 포착할 수 있습니다. 예를 들어 `/api/tracks` 핸들러에 `POST` 메서드를 사용한 모든 HTTP 요청이 있습니다. 이를 Prometheus의 "차원 데이터 모델"이라고 부릅니다. 쿼리 언어에서는 이러한 차원을 기준으로 필터링하고 집계할 수 있습니다. 레이블을 추가하거나 제거하는 것을 포함해 레이블 값이 하나라도 바뀌면 새 시계열이 만들어집니다.

* 레이블 이름에는 모든 UTF-8 문자를 사용할 수 있습니다(MAY).
* `__`(밑줄 두 개)로 시작하는 레이블 이름은 Prometheus 내부용으로 예약해야 합니다(MUST).
* 최상의 경험과 호환성을 위해 레이블 이름은 정규식 `[a-zA-Z_][a-zA-Z0-9_]*`와 일치해야 합니다(SHOULD)(아래 경고 참고). 이 정규식을 벗어난 레이블 이름은 PromQL에서 사용할 때 등에 따옴표로 감싸야 합니다([UTF-8 가이드](../guides/utf8.md#querying) 참고).
* 레이블 값에는 모든 UTF-8 문자를 포함할 수 있습니다(MAY).
* 레이블 값이 비어 있는 레이블은 존재하지 않는 레이블과 동등한 것으로 간주됩니다.

!!! warning

    메트릭과 레이블 이름에 대한 [UTF-8](../guides/utf8.md) 지원은 비교적 최근인 Prometheus v3.0.0에서 추가되었습니다. 더 넓은 생태계(PromQL과 호환되는 다운스트림 프로젝트와 공급업체, 도구, 서드 파티 계측, 컬렉터 등)가 새로운 따옴표 처리 방식, 완화된 유효성 검사 등을 채택하기까지는 시간이 걸릴 수 있습니다. 최상의 호환성을 위해 권장("SHOULD") 문자 집합을 고수하는 것이 좋습니다.

INFO: [메트릭과 레이블 이름 지정 모범 사례](../practices/naming.md)도 참고하세요.

## 샘플

샘플은 실제 시계열 데이터를 이룹니다. 각 샘플은 다음으로 구성됩니다.

* float64 또는 [네이티브 히스토그램](https://prometheus.io/docs/specs/native_histograms/) 값
* 밀리초 정밀도의 타임스탬프

## 표기법

메트릭 이름과 레이블 집합이 주어지면 시계열은 흔히 다음 표기법으로 식별합니다.

```text
<metric name>{<label name>="<label value>", ...}
```

예를 들어 메트릭 이름이 `api_http_requests_total`이고 레이블이 `method="POST"`와 `handler="/messages"`인 시계열은 다음과 같이 쓸 수 있습니다.

```text
api_http_requests_total{method="POST", handler="/messages"}
```

이는 [OpenTSDB](http://opentsdb.net/)가 사용하는 것과 같은 표기법입니다.

권장 집합을 벗어난 UTF-8 문자가 있는 이름은 다음 표기법을 사용해 따옴표로 감싸야 합니다.

```text
{"<metric name>", <label name>="<label value>", ...}
```

메트릭 이름은 내부적으로 특수한 레이블 이름을 가진 레이블 쌍(`__name__="<metric name>"`)으로 표현되므로 다음 표기법을 사용할 수도 있습니다.

```text
{__name__="<metric name>", <label name>="<label value>", ...}
```
