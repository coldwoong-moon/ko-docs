<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/trace-correlations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이스 상관관계

Grafana [상관관계](../../../administration/correlations/index.md)를 사용하여 트레이스 뷰에 대화형 상관관계 링크를 넣고 스팬에서 관련 로그, 메트릭, 프로파일 또는 외부 시스템으로 이동할 수 있습니다. 이 안내서에서는 Grafana에서 트레이스 상관관계를 설정하고 관리하는 방법을 설명합니다.

## 트레이스 상관관계란?

트레이스 상관관계를 사용하면 트레이스 스팬에 컨텍스트에 맞는 링크를 삽입하는 규칙을 정의할 수 있습니다. Explore나 Traces 패널에서 트레이스를 볼 때 사용자는 이 링크를 클릭하여 관련 쿼리나 URL로 직접 이동할 수 있습니다. 상관관계는 [Tempo 데이터 소스에 설정할 수 있는 트레이스에서 로그, 메트릭, 프로파일로의 링크](index.md)와 비슷하지만 더 유연합니다.

[그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-trace-view-correlations.png)

## 시작하기 전에

트레이스 상관관계를 사용하려면 다음이 필요합니다.

- Grafana 12 이상
- Grafana에 설정된 [Tempo 데이터 소스](index.md)
- Grafana의 설정 또는 프로비저닝 파일에 대한 관리자 접근 권한

## 트레이스 상관관계 설정하기

1. 관리자 계정으로 Grafana에 로그인합니다.

1. **Administration** > **Plugins and data** > **Correlations**로 이동합니다.

1. **Add correlation** 또는 **Add new**를 선택합니다.

1. 1단계에서 상관관계의 **label**과 선택적으로 **description**을 입력합니다.

1. 2단계에서 상관관계 **target**을 설정합니다.
    - **Type** 드롭다운 목록을 선택하고 다른 데이터 소스로 연결하려면 **Query**를, 사용자 지정 URL로 연결하려면 **External**을 선택합니다.

    - 쿼리 **Target**의 경우 대상 드롭다운 목록을 선택하고 링크를 클릭했을 때 쿼리할 데이터 소스를 선택합니다. 대상 쿼리를 정의합니다.

    - 외부 **Target**의 경우 **External URL**을 입력합니다.

    - 쿼리 대상과 외부 대상 모두에서 트레이스 데이터를 기반으로 하는 다음 변수를 사용할 수 있습니다. 객체 변수는 정규식 변환을 사용하여 값 변수로 구문 분석해야 합니다.

    | 변수 | 유형 | 설명 |
    | -------------- | ------ | ---------------------- |
    | `traceId` | String | 트레이스 식별자 |
    | `spanID` | String | 스팬 식별자 |
    | `parentSpanID` | String | 부모 스팬 식별자 |
    | `serviceName` | String | 서비스 이름 |
    | `serviceTags` | Object | 리소스 어트리뷰트 |
    | `tags` | Object | 스팬 어트리뷰트 |
    | `logs` | Object | 트레이스 이벤트 |
    | `references` | Object | 트레이스 링크 |

    [그림: 트레이스 변수를 사용하여 Loki 대상의 상관관계 설정하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-correlations-loki-step-2.png)

1. 3단계에서 상관관계 데이터 소스를 설정합니다.
    - **Source** 드롭다운 목록에서 Tempo 데이터 소스를 선택합니다.

    - **Results field**에 상관관계에 사용할 트레이스 데이터 변수를 입력합니다.

    - 선택적으로 **Transformations**를 하나 이상 추가하여 트레이스 데이터를 추가 변수로 구문 분석합니다. 이 변수를 사용하여 상관관계 **Target**을 설정할 수 있습니다.

    [그림: Loki 데이터 소스의 상관관계 설정하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-correlations-loki-step-3.png)

1. **Save**를 선택하여 상관관계를 저장합니다.

## Explore에서 상관관계 확인하기

1. **Explore**를 열고 Tempo 트레이싱 소스를 선택합니다.

1. 쿼리를 실행하여 스팬을 불러옵니다.

1. 스팬 링크 메뉴에 마우스를 올리거나 스팬 세부 정보를 열어 상관관계 링크 버튼을 표시합니다.

    [그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-correlations.png)

1. 상관관계 링크를 클릭하여 분할 뷰를 열거나 대상 시스템 또는 쿼리로 이동합니다.

## 예제

다음은 시작하는 데 도움이 되는 몇 가지 실용적인 상관관계 설정입니다.

### 예제 1: 서비스 이름과 트레이스 식별자로 트레이스에서 로그로 연결하기

이 예제에서는 서비스 이름과 트레이스 식별자로 트레이스에서 로그로의 연결을 설정합니다.

1. 1단계에서 레이블이 **Logs for this service and trace**이고 선택적 설명이 있는 새 상관관계를 추가합니다.

    [그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-correlations-example-1-step-1.png)

1. 2단계에서 상관관계 대상을 설정합니다.
    - 대상 유형 **Query**를 선택하고 **Target**으로 Loki 데이터 소스를 선택합니다.

    - 스팬 데이터에서 파생된 변수로 `serviceName`과 `traceID`를 사용하여 Loki 쿼리를 정의합니다.

        ```
        {service_name="$serviceName"} | trace_id=`$traceID` |= ``
        ```

        이 쿼리에서 `service_name`은 `{}` 안에 사용된 유일한 [스트림 레이블](https://grafana.com/docs/loki/latest/get-started/labels/)입니다. 스트림 레이블은 로그의 소스를 설명하는 카디널리티가 낮은 값이어야 합니다. `trace_id` 필드는 `|` 파이프 뒤에 [파이프라인 필터](https://grafana.com/docs/loki/latest/query/log_queries/#line-filter-expression)로 나타나며, 추가 스트림을 만들지 않고 로그 내용이나 [구조화된 메타데이터](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)를 검색합니다. 고유 값마다 별도의 스트림이 만들어져 Loki 성능이 저하되므로 트레이스 ID나 카디널리티가 높은 다른 값을 스트림 레이블로 사용하지 마세요. 자세한 내용은 [레이블 모범 사례](https://grafana.com/docs/loki/latest/get-started/labels/bp-labels/) 및 [카디널리티](https://grafana.com/docs/loki/latest/get-started/labels/cardinality/)를 참고하세요.

        [그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-correlations-example-1-step-2.png)

1. 3단계에서 상관관계 소스를 설정합니다.
    - **Source**로 Tempo 데이터 소스를 선택합니다.

    - **Results field**로 `traceID`를 사용합니다.

    - 다음 정규식을 사용하여 스팬 `serviceTags`에서 `serviceName`을 추출하는 새 변환을 추가합니다.

        ```
        {(?=[^\}]*\bkey":"service.name")[^\}]*\bvalue":"(.*?)".*}
        ```

    [그림: 트레이스에 상관관계 사용하기](https://grafana.com/media/docs/tempo/screenshot-grafana-trace-view-correlations-example-1-step-3.png)

1. 상관관계를 저장합니다.

### 예제 2: 트레이스에서 사용자 지정 URL로 연결하기

이 예제에서는 사용자 지정 URL을 사용하여 트레이스 상관관계를 설정합니다.

1. 1단계에서 레이블이 **Open custom URL**이고 선택적 설명이 있는 새 상관관계를 추가합니다.

1. 2단계에서 상관관계 대상을 설정합니다.
    - 대상 유형 **External**을 선택합니다.

    - 스팬 데이터에서 파생된 변수를 사용하여 대상 URL을 정의합니다. 이 예제에서는 `serviceName`과 `traceID`를 사용합니다.

        ```
        https://my-server.example.com/service=$serviceName&trace=$traceID
        ```

1. 3단계에서 상관관계 소스를 설정합니다.
    - **Source**로 Tempo 데이터 소스를 선택합니다.

    - **Results field**로 `traceID`를 사용합니다.

    - 다음 정규식을 사용하여 스팬 `serviceTags`에서 `serviceName`을 추출하는 새 변환을 추가합니다.

        ```
        {(?=[^\}]*\bkey":"service.name")[^\}]*\bvalue":"(.*?)".*}
        ```

1. 상관관계를 저장합니다.

## 모범 사례

- **명확한 이름 사용:** 소스와 대상을 나타내는 설명적인 이름을 사용합니다. 예: **Trace to errors in logs**.

- **카디널리티가 낮은 스트림 레이블 사용:** Loki를 대상으로 하는 경우 스트림 선택기 `{}` 안에는 `service_name`, `namespace`, `cluster`처럼 카디널리티가 낮은 값만 사용합니다. 트레이스 ID처럼 카디널리티가 높은 값은 [파이프라인 필터](https://grafana.com/docs/loki/latest/query/log_queries/#line-filter-expression)(`|` 뒤)에 두거나 [구조화된 메타데이터](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)로 저장합니다. 트레이스 ID를 스트림 레이블로 사용하면 과도한 스트림이 만들어져 Loki 성능이 저하됩니다. 자세한 내용은 [카디널리티](https://grafana.com/docs/loki/latest/get-started/labels/cardinality/) 및 [레이블 모범 사례](https://grafana.com/docs/loki/latest/get-started/labels/bp-labels/)를 참고하세요. 스팬 어트리뷰트를 Loki 레이블에 매핑하는 자세한 지침은 [트레이스에서 로그로의 상관관계 설정하기](configure-trace-to-logs.md)를 참고하세요.

- **현명한 템플릿 사용:** 둘 이상의 필드를 삽입해야 하는 경우 여러 `$variable` 토큰을 사용합니다.

## 다음 단계

- [트레이스에서 로그로의 상관관계 설정하기](configure-trace-to-logs.md): 태그 매핑과 카디널리티 지침을 활용하여 스팬을 Loki의 로그 쿼리에 연결합니다.
- [트레이스에서 메트릭으로의 상관관계 설정하기](configure-trace-to-metrics.md): 스팬을 Prometheus의 메트릭 쿼리에 연결합니다.
- [트레이스에서 프로파일로의 상관관계 설정하기](configure-trace-to-profiles.md): 스팬을 Grafana Pyroscope의 프로파일링 데이터에 연결합니다.
- [Tempo 데이터 소스 설정하기](index.md): 연결, 인증, 스트리밍 설정으로 돌아갑니다.
