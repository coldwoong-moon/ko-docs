<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/multi-dimensional-alerts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시계열 데이터에 대한 다차원 경보 예제

이 예제에서는 하나의 경보 규칙이 레이블 집합(또는 시계열)마다 하나씩 여러 경보 인스턴스를 생성하는 방법을 보여 줍니다. 이를 **다차원 경보**라고 하며, 경보 규칙은 하나이고 경보 인스턴스는 여러 개입니다.

Prometheus에서는 고유한 레이블 조합마다 별개의 시계열이 정의됩니다. Grafana 경보도 동일한 모델을 사용합니다. 각 레이블 집합은 독립적으로 평가되고 시계열마다 별도의 경보 인스턴스가 만들어집니다.

이 패턴은 여러 CPU, 컨테이너 또는 호스트별 가용성과 같은 구성 요소 그룹을 모니터링하는 동적 환경에서 흔히 사용됩니다. 개별 경보 규칙이나 집계된 경보를 정의하는 대신 *각 차원*에 대해 경보를 설정하므로, 특정 문제를 감지하고 알림에 그 수준의 세부 정보를 포함할 수 있습니다.

예를 들어 한 쿼리가 CPU마다 시계열 하나를 반환합니다.

| `cpu` 레이블 값 | CPU 사용률(%) |
| :---------------- | :---------------- |
| cpu-0 | 95 |
| cpu-1 | 30 |
| cpu-2 | 85 |

임계값이 `> 80`이면 `cpu-0`에 대한 경보 인스턴스 두 개와 `cpu-2`에 대한 경보 인스턴스 하나가 트리거됩니다.

## 예제 개요

CPU 사용량이 80%를 넘을 때 경보를 트리거하고 각 CPU 코어를 독립적으로 추적하려 한다고 가정해 보겠습니다.

다음과 같은 Prometheus 쿼리를 사용할 수 있습니다.

```
sum by(cpu) (
  rate(node_cpu_seconds_total{mode!="idle"}[1m])
)
```

이 쿼리는 지난 1분 동안의 평균으로 계산한 CPU 코어별 활성 CPU 사용률을 반환합니다.

| CPU 코어 | 활성 사용률 |
| :------- | :---------------- |
| cpu-0 | 95 |
| cpu-1 | 30 |
| cpu-2 | 85 |

이렇게 하면 존재하는 CPU마다 시계열이 하나씩 생성됩니다.

Grafana 경보가 쿼리를 평가할 때 반환된 시계열마다 개별 경보 인스턴스를 만듭니다.

| 경보 인스턴스 | 값 |
| :------------- | :---- |
| {cpu="cpu-0"} | 95 |
| {cpu="cpu-1"} | 30 |
| {cpu="cpu-2"} | 85 |

`$A > 80`과 같은 임계값 조건을 사용하면 Grafana는 각 인스턴스를 개별적으로 평가하고 조건이 충족된 경우에만 경보를 발생시킵니다.

| 경보 인스턴스 | 값 | 상태 |
| :------------- | :---- | :----- |
| {cpu="cpu-0"} | 95 | Firing |
| {cpu="cpu-1"} | 30 | Normal |
| {cpu="cpu-2"} | 85 | Firing |

다차원 경보는 개별 구성 요소의 문제를 드러내는 데 도움이 됩니다. 이러한 문제는 집계된 데이터(예: 전체 CPU 사용량)에 대해 경보를 설정하면 놓칠 수 있습니다.

각 경보 인스턴스는 고유한 레이블 집합으로 식별되는 특정 구성 요소를 대상으로 합니다. 따라서 경보가 더 구체적이고 조치하기 쉬워집니다. 예를 들어 경보 규칙에 영향을 받는 CPU를 식별하는 [`summary` 어노테이션](../fundamentals/alert-rules/annotation-label.md#annotations)을 설정할 수 있습니다.

```
High CPU usage on {{$labels.cpu}}
```

앞의 예제에서 발생 중인 두 경보 인스턴스는 영향을 받는 CPU를 나타내는 요약을 표시합니다.

- `cpu-0`의 높은 CPU 사용량
- `cpu-2`의 높은 CPU 사용량

## TestData로 사용해 보기

여러 개의 무작위 시계열을 생성할 수 있는 [**TestData** 데이터 소스](../../datasources/testdata/index.md)를 사용하여 다차원 경보를 빠르게 실험해 볼 수 있습니다.

1. **Connections** 메뉴를 통해 **TestData** 데이터 소스를 추가합니다.
1. **Alerting**으로 이동하여 경보 규칙을 만듭니다
1. 데이터 소스로 **TestData**를 선택합니다.
1. TestData 시나리오를 설정합니다
    - Scenario: **Random Walk**
    - Labels: `cpu=cpu-$seriesIndex`
    - Series count: 3
    - Min: 70, Max: 100
    - Spread: 2

    [그림: TestData 데이터 소스를 사용하여 무작위 시계열 데이터 생성하기](https://grafana.com/media/docs/alerting/testdata-random-series-v2.png)

## 비교를 위해 시계열 데이터 축약하기

이 예제는 위에 표시된 것처럼 선택한 시간 범위에 걸친 값이 있는 시계열 세 개를 반환합니다.

각 시계열에 대해 경보를 보내려면 경보 조건이 평가하여 경보 인스턴스 상태를 결정할 수 있도록 시계열을 단일 값으로 축약해야 합니다.

Grafana 경보는 시계열 데이터를 축약하는 여러 방법을 제공합니다.

- **데이터 소스 쿼리 함수**. 앞의 예제에서는 Prometheus `sum` 함수를 사용하여 rate 결과를 `cpu,`별로 합산하여 CPU 코어마다 단일 값을 생성했습니다.
- **Reduce 표현식**. 쿼리와 조건 섹션에서 Grafana는 시계열 데이터를 집계하는 `Reduce` 표현식을 제공합니다.
    - **Default 모드**에서는 **When** 입력으로 리듀서(예: `last`, `mean`, `min`)를 선택하고 임계값이 축약된 값과 비교합니다.
    - **Advanced 모드**에서는 임계값(경보 조건)을 정의하기 전에 [**Reduce** 표현식](../fundamentals/alert-rules/queries-conditions.md#reduce)(예: `last()`, `mean()`)을 추가할 수 있습니다.

데모를 위해 이 예제에서는 **Reduce** 표현식과 함께 **Advanced 모드**를 사용합니다.

1. 쿼리 패널의 오른쪽 위 섹션에서 **Advanced mode**를 켜서 추가 표현식을 추가할 수 있게 합니다.
1. `mean()` 같은 함수를 사용하는 **Reduce** 표현식을 추가하여 각 시계열을 단일 값으로 축약합니다.
1. `$reducer > 80`과 같은 **Threshold**를 사용하여 경보 조건을 정의합니다
1. **Preview**를 클릭하여 경보 규칙을 평가합니다.

    [그림: Reduce 표현식과 임계값 조건을 사용한 경보 미리 보기](https://grafana.com/media/docs/alerting/using-expressions-with-multiple-series.png)

    *경보 조건은 각 경보 인스턴스의 축약된 값을 평가하고 각 인스턴스가 Firing인지 Normal인지 보여 줍니다.*

    !!! tip

        이 **[경보 예제를 Grafana Play에서](https://play.grafana.org/alerting/grafana/multi-dimensional-alerts/view?tech=docs&pg=alerting-examples&plcmt=callout-tip&cta=alert-multi-dimensional)** 살펴볼 수 있습니다.

        예제를 열어 경보 평가 결과, 생성된 경보 인스턴스, 경보 기록 타임라인, 경보 규칙 세부 정보를 확인하세요.

## 더 알아보기

이 예제에서는 Grafana 경보가 하나의 규칙과 여러 경보 인스턴스라는 다차원 경보 모델을 구현하는 방법과, 평가를 위해 시계열 데이터를 단일 값으로 축약해야 하는 이유를 보여 줍니다.

추가 학습 자료는 다음을 확인하세요.

- [시작하기 튜토리얼 - 다차원 경보를 만들고 라우팅하기](https://grafana.com/tutorials/alerting-get-started-pt2/)
- [표 형식 데이터에 대한 경보 예제](table-data.md)
    규칙 그룹의 간격을 업데이트하거나 그룹의 규칙을 수정합니다.
