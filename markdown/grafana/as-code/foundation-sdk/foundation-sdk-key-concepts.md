<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/foundation-sdk/foundation-sdk-key-concepts/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Foundation SDK 핵심 개념

Grafana Foundation SDK는 대시보드를 구조화되고, 재사용 가능하며, 강한 타입을 갖도록 만드는 몇 가지 핵심 개념을 중심으로 구성됩니다.

## 빌더

SDK는 빌더 패턴을 따르므로 연쇄 메서드 호출을 사용하여 대시보드를 단계별로 구성할 수 있습니다.
대시보드, 패널, 행, 쿼리, 변수를 포함한 대시보드의 거의 모든 부분에 자체 `Builder` 클래스가 있습니다.

이미 살펴본 몇 가지는 다음과 같습니다.

- `DashboardBuilder` - 대시보드 정의를 시작하고 제목, UID, 새로 고침 간격, 시간 범위 등의 전역 설정을 지정합니다.
- `PanelBuilder` - 시계열 패널, 통계 패널, 로그 패널 같은 개별 시각화를 생성합니다.
- `DataqueryBuilder` - 패널이 Prometheus나 `testdata` 플러그인 등에서 데이터를 가져오는 방법을 정의합니다.

빌더는 연쇄할 수 있으므로 읽기 쉽고 구조화된 방식으로 대시보드를 유창하게 구성할 수 있습니다.

```go
stat.NewPanelBuilder().
  Title("Version").
  Datasource(testdataRef).
  ReduceOptions(common.NewReduceDataOptionsBuilder().
    Calcs([]string{"lastNotNull"}).
    Fields("/.*/")).
  WithTarget(
    testdata.NewDataqueryBuilder().
      ScenarioId("csv_content").
      CsvContent("version\nv1.2.3"),
  )
```

```typescript
new stat.PanelBuilder()
  .title('Version')
  .reduceOptions(new common.ReduceDataOptionsBuilder().calcs(['lastNotNull']).fields('/.*/'))
  .datasource(testdataRef)
  .withTarget(new testdata.DataqueryBuilder().scenarioId('csv_content').csvContent('version\nv1.2.3'));
```

## 타입

Grafana Foundation SDK는 내부적으로 강한 타입을 사용하여 잘못된 대시보드를 배포하기 전에 실수를 잡을 수 있도록 돕습니다.

예를 들면 다음과 같습니다.

- 단위를 설정할 때 `"percent"`나 `"bps"` 같은 유효한 Grafana 단위의 자동 완성 제안을 받습니다.
- 시간 범위를 정의할 때 `from`과 `to` 값처럼 올바른 구조를 제공하도록 안내받습니다.
- 데이터 소스를 참조할 때 `type`과 `uid` 필드가 정의된 구조화된 `DataSourceRef` 객체를 사용합니다.

이는 다음에 도움이 됩니다.

- 오타나 지원되지 않는 설정 값 방지
- IDE에서 완전한 자동 완성과 인라인 문서 제공
- 오류 가능성이 낮고 유지 관리하기 쉬운 대시보드 작성

강한 타입은 특히 대규모 코드베이스나 팀에서 재사용 가능한 패턴과 컴포넌트를 자신 있게 만드는 데도 도움이 됩니다.

## 옵션

대부분의 빌더 메서드는 문자열이나 숫자 같은 단순한 값을 받지만, 더 구조화된 옵션 객체를 요구하는 메서드도 있습니다. 이러한 객체는 다음과 같은 용도로 사용됩니다.

- `ReduceDataOptions` - 시계열 데이터를 단일 값(예: last, avg)으로 축소하는 방법입니다.
- `VizLegendOptions` - 패널의 범례가 표시되는 방식을 설정합니다.
- `CanvasElementOptions` - Canvas 패널의 여러 구성 요소가 표시되는 방식을 정의합니다.

옵션을 사용하는 예제는 다음과 같습니다.

```go
stat.NewPanelBuilder().
  ReduceOptions(common.NewReduceDataOptionsBuilder().
    Calcs([]string{"lastNotNull"}).
    Fields("/.*/"))
  )
```

```typescript
new stat.PanelBuilder().reduceOptions(new common.ReduceDataOptionsBuilder().calcs(['lastNotNull']).fields('/.*/'));
```

옵션 빌더를 사용하면 깊게 중첩된 설정 객체를 직접 구성할 필요가 없습니다. 대신 SDK는 대시보드의 내부 구조를 그대로 반영하는 타입이 있고 안내가 제공되는 API를 제공하므로, 추측하거나 JSON 스키마를 다시 찾아보지 않고도 복잡한 옵션을 더 쉽게 설정할 수 있습니다.
