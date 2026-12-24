<!-- 원문: https://prometheus.io/docs/practices/naming/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메트릭과 레이블 이름 짓기

이 문서에서 제시하는 메트릭과 레이블 규칙은 Prometheus를 사용하는 데 필수는 아니지만, 스타일 가이드이자 모범 사례 모음으로 활용할 수 있습니다. 개별 조직은 이름 짓기 규칙 같은 일부 관행을 다르게 접근하고 싶을 수 있습니다.

## 메트릭 이름

메트릭 이름은 다음과 같습니다.

* 유효한 문자에 대한 [데이터 모델](../concepts/data_model.md#metric-names-and-labels)을 준수해야 합니다(MUST).
* 메트릭이 속한 도메인과 관련된 (한 단어로 된) 애플리케이션 접두사가 있어야 합니다(SHOULD). 이 접두사를 클라이언트 라이브러리에서는 `namespace`라고 부르기도 합니다. 애플리케이션에 특화된 메트릭의 경우 접두사는 보통 애플리케이션 이름 자체입니다. 그러나 클라이언트 라이브러리가 내보내는 표준화된 메트릭처럼 더 범용적인 메트릭도 있습니다. 예:
    * <code><b>prometheus</b>\_notifications\_total</code>
        (Prometheus 서버 전용)
    * <code><b>process</b>\_cpu\_seconds\_total</code>
        (많은 클라이언트 라이브러리가 내보냄)
    * <code><b>http</b>\_request\_duration\_seconds</code>
        (모든 HTTP 요청에 사용)
* 단일 단위를 나타내야 하며(MUST)(예: 초와 밀리초를 섞지 않음), 단일 수량을 나타내야 합니다(예: 요청 크기와 요청 기간을 섞지 않음).
* 기본 단위를 사용해야 합니다(SHOULD)(예: 초, 바이트, 미터. 밀리초, 메가바이트, 킬로미터는 아님). 기본 단위 목록은 [아래](#base-units)를 참고하세요.
* 단위를 설명하는 복수형 접미사가 있어야 합니다(SHOULD). 누적 카운트에는 해당하는 경우 단위에 더해 `total`이 접미사로 붙는다는 점에 유의하세요. 또한 이는 (아래 표의 단위처럼) 좁은 의미의 단위에 적용되며 일반적으로 셀 수 있는 것에는 적용되지 않는다는 점에도 유의하세요. 예를 들어 <code>connections</code>나 <code>notifications</code>는 이 규칙에서 단위로 간주되지 않으며 메트릭 이름의 끝에 있을 필요가 없습니다. (다음 단락의 예도 참고하세요.)
    * <code>http\_request\_duration\_<b>seconds</b></code>
    * <code>node\_memory\_usage\_<b>bytes</b></code>
    * <code>http\_requests\_<b>total</b></code>
        (단위 없는 누적 카운트)
    * <code>process\_cpu\_<b>seconds\_total</b></code>
        (단위가 있는 누적 카운트)
    * <code>foobar_build<b>\_info</b></code>
        (실행 중인 바이너리에 대한 [메타데이터](https://www.robustperception.io/exposing-the-software-version-to-prometheus)를 제공하는 의사 메트릭)
    * <code>data\_pipeline\_last\_record\_processed\_<b>timestamp_seconds</b></code>
        (데이터 처리 파이프라인에서 처리한 최신 레코드의 시간을 추적하는 타임스탬프)
* 다른 모든 규칙을 따르는 한, 메트릭 이름 목록을 사전순으로 정렬했을 때 편리하게 그룹화되도록 이름 구성 요소의 순서를 정할 수 있습니다(MAY). 다음 예는 공통 이름 구성 요소가 먼저 나오므로 관련된 모든 메트릭이 함께 정렬됩니다.
    * <code>prometheus\_tsdb\_head\_truncations\_closed\_total</code>
    * <code>prometheus\_tsdb\_head\_truncations\_established\_total</code>
    * <code>prometheus\_tsdb\_head\_truncations\_failed\_total</code>
    * <code>prometheus\_tsdb\_head\_truncations\_total</code><br/>
        다음 예도 유효하지만 다른 절충을 따릅니다. 개별적으로는 읽기 더 쉽지만, <code>prometheus\_tsdb\_head\_series</code>처럼 관련 없는 메트릭이 사이에 정렬될 수 있습니다.
    * <code>prometheus\_tsdb\_head\_closed\_truncations\_total</code>
    * <code>prometheus\_tsdb\_head\_established\_truncations\_total</code>
    * <code>prometheus\_tsdb\_head\_failed\_truncations\_total</code>
    * <code>prometheus\_tsdb\_head\_truncations\_total</code>
* 모든 레이블 차원에서 논리적으로 같은 측정 대상을 나타내야 합니다(SHOULD).
    * 요청 기간
    * 데이터 전송 바이트 수
    * 백분율로 나타낸 순간 리소스 사용량

경험칙으로, 주어진 메트릭의 모든 차원에 대한 `sum()` 또는 `avg()` 중 하나는 의미가 있어야 합니다(반드시 유용할 필요는 없음). 의미가 없다면 데이터를 여러 메트릭으로 나누세요. 예를 들어 다양한 큐의 용량을 한 메트릭에 두는 것은 좋지만, 큐의 용량과 큐에 있는 현재 요소 수를 섞는 것은 좋지 않습니다.

### 메트릭 이름에 단위와 타입 접미사를 포함하는 이유

일부 메트릭 이름 짓기 규칙(예: OpenTelemetry)은 메트릭 이름에 메트릭 단위와 타입에 대한 정보를 포함하는 것을 권장하지 않거나 허용조차 하지 않습니다. 흔한 논거는 그런 정보가 이미 다른 곳(예: 스키마, 메타데이터, 다른 레이블 등)에 정의되어 있다는 것입니다.

Prometheus는 그 정보를 다른 곳에 저장하더라도 메트릭 이름에 단위와 타입을 포함하는 것을 강력히 권장합니다. 실용적인 이유는 다음과 같습니다.

* **메트릭 소비 신뢰성과 UX**: PromQL에서 그런 메트릭을 사용하기 위해 최신 UI와 상호작용할 때는 메트릭의 타입과 단위에 대한 풍부한 정보(자동 완성, 오버레이, 팝업)를 표시할 수 있습니다. 하지만 강력한 UI에서의 대화형 임시 쿼리가 사용자가 메트릭과 상호작용하는 유일한 방법은 아닙니다. 메트릭 소비 생태계는 방대합니다. 소비의 대부분은 경보, 기록, 오토스케일링, 대시보드, 분석, 처리 등 다양한 관측 가능성 도구를 위한 일반 YAML 설정의 형태로 이루어집니다. 특히 모니터링/SRE 인시던트 대응 중에 일반 YAML에 있는 PromQL 표현식을 보고 다루고 있는 메트릭의 타입과 단위를 이해하는 것은 **매우 중요합니다**.
* **메트릭 충돌**: 시간이 지나면서 도입이 늘고 메트릭이 바뀌면, 메트릭 이름에 단위와 타입 정보가 없어 특정 시계열이 충돌하는 경우가 생깁니다(예: 초와 밀리초에 대한 `process_cpu`).

## 레이블

레이블을 사용해 측정 대상의 특성을 구분합니다.

* `api_http_requests_total` - 요청 유형 구분: `operation="create|update|delete"`
* `api_request_duration_seconds` - 요청 단계 구분: `stage="extract|transform|load"`

메트릭 이름에 레이블 이름을 넣지 마세요. 중복이 생기고, 해당 레이블이 집계로 제거되면 혼란을 일으킵니다.

!!! caution

    키-값 레이블 쌍의 고유한 조합마다 새 시계열이 만들어지며, 이는 저장되는 데이터의 양을 크게 늘릴 수 있다는 점을 기억하세요. 사용자 ID, 이메일 주소, 그 밖의 한정되지 않은 값 집합처럼 카디널리티가 높은(서로 다른 레이블 값이 많은) 차원을 저장하는 데 레이블을 사용하지 마세요.

## 기본 단위

Prometheus에는 하드코딩된 단위가 없습니다. 호환성을 높이려면 기본 단위를 사용해야 합니다. 다음은 몇 가지 메트릭 패밀리와 그 기본 단위입니다. 전체 목록은 아닙니다.

| 패밀리 | 기본 단위 | 비고 |
| -------| --------- | ------ |
| 시간   | seconds   |        |
| 온도 | celsius | 실용적인 이유로 *celsius*가 *kelvin*보다 선호됩니다. 색온도나 온도가 절대 온도여야 하는 특수한 경우에는 *kelvin*을 기본 단위로 사용해도 됩니다. |
| 길이 | meters | |
| 바이트  | bytes | |
| 비트   | bytes | 서로 다른 메트릭을 결합할 때 혼동을 피하기 위해, *bits*가 더 흔해 보이는 곳에서도 항상 *bytes*를 사용합니다. |
| 퍼센트 | ratio | 값은 (0–100이 아니라) 0–1입니다. `ratio`는 `disk_usage_ratio` 같은 이름의 접미사로만 사용됩니다. 일반적인 메트릭 이름은 `A_per_B` 패턴을 따릅니다. |
| 전압 | volts | |
| 전류 | amperes | |
| 에너지 | joules | |
| 전력  | | 줄(joule) 단위의 카운터를 내보내는 것이 좋습니다. 그러면 `rate(joules[5m])`로 와트 단위의 전력을 얻을 수 있습니다. |
| 질량   | grams | *kilo* 접두사와 관련된 문제를 피하기 위해 *grams*가 *kilograms*보다 선호됩니다. |
