<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/create-alerts-from-flux-queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB와 Flux 쿼리 언어로 Grafana 경보를 만드는 방법

[Grafana 경보](../../alerting/index.md)는 시스템 관측 가능성과 인시던트 대응 관리에 대한 강력하고 새로운 접근 방식입니다. 이 경보 플랫폼은 Prometheus와의 강력한 통합으로 가장 잘 알려져 있지만 InfluxDB를 포함한 수많은 인기 데이터 소스에서도 동작합니다. 이 튜토리얼에서는 InfluxDB와 최신 Flux 쿼리 언어를 사용하여 Grafana 경보를 만드는 방법을 배웁니다. 가장 기본적인 것부터 가장 복잡한 것까지 다섯 가지 일반적인 시나리오를 다룹니다. 이 다섯 가지 시나리오는 Grafana와 Flux를 사용하여 만들려는 거의 모든 유형의 경보 쿼리에 훌륭한 안내서가 될 것입니다.

경보 시나리오를 살펴보기 전에 InfluxDB의 두 가지 인기 쿼리 언어인 InfluxQL과 Flux의 발전 과정을 살펴볼 가치가 있습니다. 원래 InfluxDB는 SQL과 유사한 구문을 사용하는 [InfluxQL](https://docs.influxdata.com/influxdb/v2.5/reference/syntax/influxql/spec/)을 쿼리 언어로 사용했습니다. 하지만 InfluxDB v1.8부터 회사는 "데이터를 쿼리하고, 분석하고, 데이터에 따라 조치하도록 설계된 오픈 소스 함수형 데이터 스크립팅 언어"인 [Flux](https://docs.influxdata.com/flux/v0.x/)를 도입했습니다. 공식 문서는 이어서 "Flux는 데이터를 쿼리하고, 처리하고, 쓰고, 데이터에 따라 조치하는 코드를 단일 구문으로 통합합니다. 이 언어는 사용하기 쉽고, 읽기 쉽고, 유연하고, 조합할 수 있고, 테스트할 수 있고, 기여할 수 있고, 공유할 수 있도록 설계되었습니다."라고 설명합니다.

다음 다섯 가지 예제에서는 새로운 Flux 쿼리 언어가 얼마나 강력하고 유연한지 살펴봅니다. 또한 Flux가 Grafana 경보와 얼마나 잘 어울리는지도 확인합니다.

## 예제 1: 값이 설정된 임계값을 초과하거나 미달할 때 경보 만들기

첫 번째 예제에서는 InfluxDB와 Grafana 경보의 일반적인 실제 시나리오를 사용합니다. IoT 및 엣지 애플리케이션에서 인기 있는 InfluxDB는 현장의 실시간 관측 가능성에 뛰어납니다. 이 예제와 이후의 많은 예제에서는 제조 공장에서 여러 액체 탱크를 모니터링하는 가상의 시나리오를 생각해 봅니다. [InfluxDB와 경보의 실제 응용 사례를 기반으로 한](https://grafana.com/go/grafanaconline/2021/plant-efficiency-grafana-cloud/) 이 시나리오를 통해 가장 단순한 것부터 가장 복잡한 것까지 Grafana의 다양한 경보 설정을 차례로 살펴볼 수 있습니다.

예제 1에서는 다음 시나리오를 생각해 보겠습니다. 실시간 온도 데이터를 저장하는 탱크 `A5` 하나를 모니터링하고 있습니다. 이 탱크의 온도가 항상 30 °C보다 높고 60 °C보다 낮은지 확인해야 합니다.

탱크 `A5`의 온도가 하한 임계값인 30 °C 또는 상한 임계값인 60 °C를 넘어설 때마다 트리거되는 Grafana 경보를 작성하려고 합니다.

이를 위해 Grafana 경보 규칙을 만들고, Flux 쿼리를 추가한 다음, 경보 규칙에 표현식을 추가합니다.

### Grafana 경보 규칙 만들기

1. Grafana 경보 메뉴를 열고 **Alert rules**를 선택합니다.
1. **New alert rule**을 클릭합니다.
1. 경보 규칙에 이름을 지정한 다음 **Grafana managed alert**를 선택합니다.
    InfluxDB의 경우 항상 [Grafana 관리형 규칙](../../alerting/alerting-rules/create-grafana-managed-rule.md#add-grafana-managed-rule)을 만듭니다.

### 경보 규칙에 초기 Flux 쿼리 추가하기

계속해서 경보 규칙 페이지의 **Step 2** 섹션에는 세 개의 상자가 있습니다. 쿼리 편집기(`A`)와 `B` 및 `C`라는 레이블이 붙은 두 개의 섹션입니다. 이 세 섹션을 사용하여 규칙을 구성합니다. 하나씩 살펴보겠습니다.

먼저 가상의 InfluxDB 인스턴스에 있는 데이터를 쿼리하여 탱크 A5 온도의 시계열 그래프를 얻으려고 합니다. 이를 위해 드롭다운에서 InfluxDB 데이터 소스를 선택한 다음 아래와 같은 쿼리를 작성합니다.

```
 from(bucket: "RetroEncabulator")
|> range(start: v.timeRangeStart, stop: v.timeRangeStop)
|> filter(fn: (r) => r["_measurement"] == "TemperatureData")
|> filter(fn: (r) => r["Tank"] == "A5")
|> filter(fn: (r) => r["_field"] == "Temperature")
|> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
|> yield(name: "mean")
```

이는 상당히 일반적인 Flux 쿼리입니다. 함수별로 살펴보겠습니다. 먼저 [`from()` 함수](https://docs.influxdata.com/flux/v0.x/stdlib/influxdata/influxdb/from/)를 사용하여 탱크 데이터가 있는 올바른 버킷을 선택합니다. 그런 다음 [`range()` 함수](https://docs.influxdata.com/flux/v0.x/stdlib/universe/range/)를 사용하여 시간 제약 조건에 따라 행을 필터링합니다. 그다음 데이터를 세 개의 [`filter()` 함수](https://docs.influxdata.com/flux/v0.x/stdlib/universe/filter/)에 통과시켜 결과를 좁힙니다. 특정 [`measurement`(InfluxDB의 특수 키워드)](https://docs.influxdata.com/influxdb/v1.8/concepts/glossary/#measurement)를 선택하고, 대상 탱크(`A5`)를 선택하고, 특정 [`field`(InfluxDB의 또 다른 특수 키워드)](https://docs.influxdata.com/influxdb/v1.8/concepts/glossary/#field)를 선택합니다. 이후 데이터를 특정 기간으로 다운샘플링하는 [`aggregateWindow()` 함수](https://docs.influxdata.com/flux/v0.x/stdlib/universe/aggregatewindow/)에 전달하고, 마지막으로 원하는 최종 결과인 `mean`을 지정하는 [`yield()` 함수](https://docs.influxdata.com/flux/v0.x/stdlib/universe/yield/)에 전달합니다.

이 Flux 쿼리는 다음과 같은 시계열 그래프를 생성합니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-timeseries-graph.png)

### Grafana 경보 규칙에 표현식 추가하기

이제 규칙 설정에 데이터가 나타나므로 다음 단계는 [표현식](../../visualizations/panels-visualizations/query-transform-data/expression-queries/index.md#using-expressions)을 만드는 것입니다. 섹션 `B`로 이동합니다. 이 시나리오에서는 위 데이터를 단일 값으로 축소하는 Reduce 표현식을 만들려고 합니다. 다음 그림에서는 시계열 데이터를 입력 `A`의 `Last` 값으로 축소하도록 선택한 것을 볼 수 있습니다. 이 경우 탱크 A5에 대해 섭씨 53도라는 값을 반환합니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-reduce-expression.png)

마지막으로 Grafana가 경보를 보낼 math 표현식을 만들어야 합니다. 이 경우 OR `||` 연산자로 구분된 두 개의 조건이 있는 표현식을 작성합니다. 섹션 `B`의 결과가 30보다 작거나 60보다 클 때마다 경보를 트리거하려고 합니다. 이는 `$B < 30 || $B > 60`과 같습니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-math-expression.png)

경보 조건을 `C - expression`으로 설정합니다. 이제 경보를 미리 볼 수 있습니다. 다음은 상태가 `Normal`일 때 이 경보의 미리보기입니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-alert-preview-state-normal.png)

다음은 상태가 `Alerting`일 때 이 경보의 미리보기입니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-alert-alert-preview-state-alerting.png)

위의 Reduce 표현식이 필요하다는 점에 유의하세요. 이 표현식이 없으면 결과를 미리 볼 때 Grafana가 `invalid format of evaluation results for the alert definition B: looks like time series data, only reduced data can be alerted on`을 표시합니다.

💡팁: 거주 지역에서 여전히 화씨를 고집하는 경우, 위 Flux 쿼리의 aggregateWindow 문 앞에 값을 °C에서 °F로 변환(매핑)하는 map() 함수를 추가하여 쿼리를 수정할 수 있습니다. 새 필드를 만드는 것이 아니라는 점에 유의하세요. 단순히 기존 값을 다시 매핑하는 것입니다.

```flux
|> map(fn: (r) => ({r with _value: r._value * 1.8 + 32.0}))
```

### 결론

이 세 단계를 사용하면 단일 데이터 소스에서 두 임계값 중 하나에 대해 트리거되는 Flux 기반 Grafana 경보를 만들 수 있습니다. 하지만 **여러 조건과 여러 시계열**을 기반으로 경보를 트리거해야 한다면 어떻게 해야 할까요? 예제 2에서 바로 이 시나리오를 다룹니다.

## 예제 2: 두 개의 쿼리와 두 개의 조건에서 Grafana 경보를 만드는 방법

예제 2에서는 분위기를 조금 바꾸어 가상의 제조 공장을 떠나 보겠습니다. 여러분이 백 투 더 퓨처에 나오는 위대한 에밋 브라운 박사의 조수이고, 박사가 다음 과제를 맡겼다고 상상해 보세요. "시간 여행의 두 조건이 모두 충족될 때마다, 즉 차량의 속도가 시속 88마일에 도달하고 물체가 1.21지고와트의 전기를 생성할 때마다 나에게 경보를 보내 주게."

이 데이터를 InfluxDB와 Grafana에서 추적하고 있다고 가정하겠습니다. 또한 위의 각 데이터 소스가 서로 다른 버킷에서 온다고 가정하겠습니다. 이에 대해 어떻게 경보를 보낼까요? 서로 다른 두 데이터 소스에서 나온 서로 다른 두 조건에 대해 Grafana와 Flux를 사용하여 어떻게 경보를 보낼까요?

### Grafana 경보 규칙에 두 개의 Flux 쿼리 추가하기

예제 1에서와 같이 먼저 쿼리의 초안을 작성해 보겠습니다. 차량 데이터의 쿼리는 앞의 쿼리와 매우 비슷합니다. `from()`, `range()`, 일련의 `filter()` 함수를 사용합니다. 그런 다음 `AggregateWindow()`와 `yield()`를 사용하여 데이터를 더욱 좁힙니다. 이 경우 결과는 1983년형 DeLorean의 속도를 추적하는 시계열입니다.

```flux
from(bucket: "vehicles")
|> range(start: v.timeRangeStart, stop: v.timeRangeStop)
|> filter(fn: (r) => r["_measurement"] == "VehicleData")
|> filter(fn: (r) => r["VehicleType"] == "DeLorean")
|> filter(fn: (r) => r["VehicleYear"] == "1983")
|> filter(fn: (r) => r["_field"] == "velocity")
|> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
|> yield(name: "mean")
```

두 번째 쿼리는 전기 자원(힐 밸리 시계탑에 떨어지는 번개)이 필요한 1.21지고와트에 도달할 때마다 경보를 트리거합니다. 이러한 쿼리는 차량 속도 쿼리와 매우 비슷합니다.

```flux
from(bucket: "HillValley")
|> range(start: v.timeRangeStart, stop: v.timeRangeStop)
|> filter(fn: (r) => r["_measurement"] == "ElectricityData")
|> filter(fn: (r) => r["Location"] == "clocktower")
|> filter(fn: (r) => r["Source"] == "lightning")
|> filter(fn: (r) => r["_field"] == "power")
|> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
|> yield(name: "mean")
```

이제 표현식을 사용하여 이 데이터를 수정할 준비가 되었습니다.

### Grafana 경보 규칙에 표현식 추가하기

1. 이제 같은 단계를 사용하여 각 쿼리를 마지막(가장 최근) 값으로 축소해 보겠습니다. 쿼리 `A`를 단일 값으로 축소하면 다음과 같습니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-additional-queries-reduce-expression-A.png)

1. 다음은 쿼리 `B`를 축소하는 모습입니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-additional-queries-reduce-expression-B.png)

1. 이제 섹션 `C`에서 경보를 보낼 math 표현식을 만들어야 합니다. 이 경우 AND `&&` 연산자를 사용하여 두 조건이 충족되어야 함을 지정합니다. `C`의 값(쿼리 `A`의 축소된 값)은 88.0보다 커야 하고 `D`의 값(쿼리 `B`의 축소된 값)은 1.21보다 커야 합니다. 이를 `$C > 88.0 && $D > 1.21`로 작성합니다

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-additional-queries-math-expression.png)

다음은 경보의 미리보기입니다.

[그림: flux 쿼리의 grafana 경보](https://raw.githubusercontent.com/grafana/tutorials/master/content/tutorials/assets/flux-additional-queries-alert-preview.png)

💡팁: InfluxDB의 데이터에 소수점 오른쪽 자릿수가 불필요하게 많고(위에 표시된 1.2104705741732575처럼) Grafana 경보를 더 읽기 쉽게 만들려면 {{ printf "%.2f"  $values.D.Value }}를 사용해 보세요. 예를 들어 어노테이션 Summary에 다음과 같이 작성할 수 있습니다.

```
{{  $values.D.Labels.Source }} at the {{  $values.D.Labels.Location }} has generated {{ printf "%.2f"  $values.D.Value }} jigowatts.`
```

그러면 다음과 같이 표시됩니다.
[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-tip-significant-figures.png))

이 강력한 기능에 대해 자세히 알아보려면 [경보 메시지 템플릿](../../alerting/fundamentals/templates.md) 문서를 참고하세요.

### 결론

이 예제에서는 서로 다른 두 데이터 소스의 데이터를 사용하는 서로 다른 두 쿼리의 서로 다른 두 조건을 사용하는 Flux 기반 경보를 만드는 방법을 보여 주었습니다. 예제 3에서는 방향을 바꾸어 또 다른 인기 있는 경보 시나리오인 집계된(일별) 값을 기반으로 경보를 만드는 방법을 다룹니다.

## 예제 3: 집계된(일별) 값을 기반으로 Grafana 경보를 만드는 방법

[Grafana 커뮤니티 포럼](https://community.grafana.com)에서 가장 흔한 요청 중 하나는 일일 전력 소비량과 생산량을 그래프로 그리는 것입니다. 이런 종류의 데이터는 InfluxDB에 저장되는 경우가 매우 많습니다. 이 예제에서는 시계열 데이터를 일별 값으로 집계한 다음 이에 대해 경보를 보내는 방법을 살펴봅니다.

전력량계가 한 시간에 한 번 InfluxDB에 측정값을 보내며 여기에는 해당 시간에 사용된 총 kWh가 포함된다고 가정하겠습니다. 이러한 시간별 값을 일별 값으로 집계하는 쿼리를 작성한 다음 전력 소비량(kWh)이 하루 5,000 kWh를 초과할 때 트리거되는 경보를 만들려고 합니다.

### Grafana 경보 규칙에 초기 Flux 쿼리 추가하기

1. 먼저 7일 동안의 시간별 데이터에 대한 일반적인 쿼리와 결과 시간 그래프를 살펴보겠습니다. 이러한 쿼리는 아래와 같습니다.

    ```flux
    from(bucket: "RetroEncabulator")
    |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
    |> filter(fn: (r) => r["_measurement"] == "ElectricityData")
    |> filter(fn: (r) => r["Location"] == "PlantD5")
    |> filter(fn: (r) => r["_field"] == "power_consumed")
    |> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
    |> yield(name: "power")
    ```

    여기에서도 예제 1과 2에서 본 것과 같은 Flux 함수 패턴을 볼 수 있습니다. 이러한 쿼리는 다음과 비슷한 그래프를 생성합니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-aggregatewindow-timeseries-graph.png)

1. 이제 일일 사용량을 계산하도록 쿼리를 조정해 보겠습니다. 많은 데이터 소스에서 이는 상당히 복잡한 작업일 수 있습니다. 하지만 Flux를 사용하면 aggregateWindow 함수의 매개변수를 변경하기만 해도 같은 7일 동안의 일일 사용량을 계산할 수 있습니다.

    ```flux
    from(bucket: "RetroEncabulator")
      |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
      |> filter(fn: (r) => r["_measurement"] == "ElectricityData")
      |> filter(fn: (r) => r["Location"] == "PlantD5")
      |> filter(fn: (r) => r["_field"] == "power_consumed")
      |> aggregateWindow(every: 1d, fn: sum)
      |> yield(name: "power")
    ```

    `aggregateWindow()` 함수를 `aggregateWindow(every: 1d, fn: sum)`으로 조정한 것에 유의하세요. 결과는 다음과 같은 그래프입니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-aggregatewindow-aggregated.png)

1. Grafana 경보 규칙에 표현식을 추가합니다.

    이제 일별 쿼리가 올바르므로 앞에서와 같은 패턴을 계속 사용하여 결과를 축소하고 수학 연산을 수행하는 표현식을 추가할 수 있습니다.

    앞에서와 같이 쿼리를 단일 값으로 축소해 보겠습니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-aggregatewindow-reduce-expression.png)

    이제 경보를 보낼 math 표현식을 만들고 평가 동작을 설정합니다. 이 경우 `$B > 5000`을 작성하려고 합니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-aggregatewindow-math-expression.png)

    이제 일일 전력 소비량이 5000 kWh를 초과할 때마다 경보를 보냅니다. 다음은 경보의 미리보기입니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-aggregatewindow-alert-preview.png)

### 결론

전력 소비량을 그래프로 그리고 집계하는 것은 InfluxDB와 Grafana를 결합하는 일반적인 사용 사례입니다. Flux를 사용하면 데이터를 일별로 그룹화한 다음 그 일일 값에 대해 경보를 보내는 것이 얼마나 쉬운지 확인했습니다. 다음 두 예제에서는 더 복잡한 형태의 Grafana 경보인 다차원 경보를 살펴봅니다.

## 예제 4: Flux를 사용하여 동적(다차원) Grafana 경보 만들기

예제 1의 액체 탱크로 돌아가되 이번에는 탱크가 5개(A5, B4, C3, D2, E1) 있다고 가정하겠습니다. 이제 A5, B4, C3, D2, E1의 다섯 개 탱크의 온도를 추적합니다.

어느 탱크든 온도가 30 °C보다 낮거나 60 °C보다 높을 때마다 알려 주는 다차원 경보 하나를 만들려고 합니다.

### Grafana 경보 규칙에 초기 Flux 쿼리 추가하기

언제나처럼 초기 쿼리를 작성하는 것부터 시작합니다. 이는 예제 1의 쿼리와 매우 비슷하지만 세 번째 `filter()` 함수가 `A5`뿐만 아니라 다섯 개 탱크 모두의 데이터를 가져오는 것에 유의하세요.

```flux
from(bucket: "HyperEncabulator")
|> range(start: v.timeRangeStart, stop: v.timeRangeStop)
|> filter(fn: (r) => r["_measurement"] == "TemperatureData")
|> filter(fn: (r) => r["MeasType"] == "actual")
|> filter(fn: (r) => r["Tank"] == "A5" or r["Tank"] == "B4" or r["Tank"] == "C3" or r["Tank"] == "D2" or r["Tank"] == "E1")
|> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
|> yield(name: "mean")
```

💡팁: 탱크가 매일 밤 23:00부터 07:00까지 가동이 중단되면 30 °C 임계값 아래로 떨어질 수 있습니다. 이 시간 동안 경보를 받고 싶지 않으면 지정된 시간 범위의 시간 값으로 행을 필터링하는 Flux 함수 hourSelection()을 사용할 수 있습니다.

```flux
|> hourSelection(start: 7, stop: 23)`
```

위와 같은 쿼리는 다음과 같은 시계열 그래프를 생성합니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-multidimensional-timeseries-graph.png)

### Grafana 경보 규칙에 표현식 추가하기

1. 각 탱크의 시계열을 단일 값으로 축소하는 Reduce 표현식을 만듭니다. 그러면 다섯 개의 서로 다른 온도가 나옵니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-multidimensional-reduce-expression.png))

1. 경보를 보낼 math 표현식을 만듭니다. 이는 예제 1과 정확히 같은 표현식 `$B < 30 || $B > 60`입니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-multidimensional-math-expression.png)

세 개의 탱크는 허용 임계값 안에 있고 두 개의 탱크는 상한을 넘은 것을 볼 수 있습니다. 그러면 탱크 `D2`와 `E1`에 대한 경보가 트리거됩니다.

### 결론

다차원 경보를 사용하면 같은 일을 반복하지 않아도 됩니다. 하지만 시나리오가 훨씬 더 복잡하다면 어떻게 해야 할까요? 다음이자 마지막 예제에서는 다차원 경보를 사용하여 가능한 가장 동적인 경보를 만드는 방법을 살펴봅니다.

## 예제 5: Flux로 여러 쿼리와 여러 임계값을 사용하여 동적(다차원) Grafana 경보를 만드는 방법

마지막 예제에서는 다섯 개의 액체 탱크와 다섯 개의 데이터 집합을 계속 사용하겠습니다. 각 탱크에 InfluxDB에 저장된 설정값이 있는 온도 제어기가 있다고 다시 가정하겠습니다. 조금 변화를 주어 각 탱크의 설정값이 *서로 다르며* 항상 설정값의 3도 이내에 있어야 한다고 가정하겠습니다.

각 탱크의 고유한 시나리오를 다루는 다차원 경보 하나를 만들어, 어느 탱크든 온도가 고유한 허용 범위를 벗어날 때마다 경보를 트리거하려고 합니다.

이 과제를 더 잘 시각화하기 위해 다섯 개의 탱크와 온도 설정값, 허용 범위를 나타낸 표는 다음과 같습니다.

| 탱크 | 설정값 | 허용 범위(±3) |
| ---- | -------- | -------------------- |
| A5 | 45 | 42~48 |
| B4 | 55 | 52~58 |
| C3 | 60 | 57~63 |
| D2 | 72 | 69~75 |
| E1 | 80 | 77~83 |

Grafana 경보를 사용하면 5개 탱크를 모두 다루는 단일 다차원 규칙을 만들 수 있으며, Flux를 사용하여 각 탱크의 설정값과 실제 값을 비교할 수 있습니다. 다시 말해 하나의 다차원 경보로 설정값과 실제 값이 각각 다르지만 하나의 공통 "허용 임계값"(즉, ±3도의 온도 차이)을 가진 5개의 개별 탱크를 모니터링할 수 있습니다.

### Grafana 경보 규칙에 초기 Flux 쿼리 추가하기

데이터 쿼리부터 시작하겠습니다. 앞의 쿼리와 비슷하지만 더 복잡합니다. 데이터를 적절한 형식으로 만들기 위해 `pivot()`, `map()`, `rename()`, `keep()`, `drop()` 함수를 포함한 추가 함수를 넣어야 합니다.

```flux
from(bucket: "HyperEncabulator")
 |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
 |> filter(fn: (r) => r["_measurement"] == "TemperatureData")
 |> filter(fn: (r) => r["MeasType"] == "actual" or r["MeasType"] == "setpoint")
 |> filter(fn: (r) => r["Tank"] == "A5" or r["Tank"] == "B4" or r["Tank"] == "C3" or r["Tank"] == "D2" or r["Tank"] == "E1")
 |> filter(fn: (r) => r["_field"] == "Temperature")
 |> aggregateWindow(every: v.windowPeriod, fn: mean, createEmpty: false)
 |> pivot(rowKey:["_time"], columnKey: ["MeasType"], valueColumn: "_value")
 |> map(fn: (r) => ({ r with _value: (r.setpoint - r.actual)}))
 |> rename(columns: {_value: "difference"})
 |> keep(columns: ["_time", "difference", "Tank"])
 |> drop(columns: ["actual", "setpoint"])
 |> yield(name: "mean")
```

위에서 실제 값과 설정값의 차이를 계산하고 있다는 점에 유의하세요. Grafana는 InfluxDB의 결과를 파싱할 때 \_value 열을 찾으면 시계열로 간주합니다. 빠른 해결 방법은 다음 `rename()` 함수를 추가하는 것입니다.

```flux
 |> rename(columns: {_value: "something"})
```

위 쿼리의 결과는 다음 시계열입니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-complex-query-timeseries-graph.png)

### Grafana 경보 규칙에 표현식 추가하기

1. 이번에도 위 쿼리의 각 결과를 단일 값으로 축소하는 Reduce 표현식을 만듭니다. 이 값은 각 탱크의 설정값과 실제 실시간 온도 사이의 온도 차이를 나타냅니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-complex-query-reduce-expression.png)

1. 이제 경보를 보낼 math 표현식을 만듭니다. 이번에는 축소 계산의 절댓값이 3보다 큰지 확인하는 조건 `abs($(B))>3.0`을 만듭니다.

    [그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-complex-query-math-expression.png)

이제 두 탱크 `D2`와 `E1`이 참으로 평가되는 것을 볼 수 있습니다. 경보를 미리 보면 이 두 탱크가 알림을 트리거하고 상태가 `Normal`에서 `Alerting`으로 바뀌는 것을 볼 수 있습니다.

[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-complex-query-alert-preview-state-normal.png)
[그림: flux 쿼리의 grafana 경보](https://grafana.com/media/tutorials/screenshot-flux-complex-query-alert-preview-state-alerting.png)

### 결론

Flux 쿼리와 Grafana 통합 경보는 데이터 집합이나 전체 시스템에서 경보를 보낼 수 있는 거의 모든 조건을 식별하는 강력한 조합입니다. Grafana 경보에 대한 자세한 정보는 [여기 문서를 방문](../../alerting/index.md)하세요. Flux 쿼리 언어에 대한 자세한 정보는 [해당 문서도 방문](https://docs.influxdata.com/flux/v0.x/)할 수 있습니다.
