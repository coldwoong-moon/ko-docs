<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/traceql-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 편집기로 TraceQL 쿼리 작성하기

부모 및 자식 스팬에 걸친 구조적 쿼리, 집계 또는 [Search 쿼리 빌더](traceql-search.md)가 지원하지 않는 다른 기능이 필요하면 **TraceQL** 편집기를 사용하세요. TraceQL 쿼리는 `{ conditions } | pipeline` 패턴을 따릅니다. 전체 구문은 [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)를 참고하세요.

시작하려면 다음 쿼리를 편집기에 붙여 넣고 **Run query**를 선택하세요.

```traceql
{ resource.service.name = "frontend" && span:status = error }
```

이 쿼리는 `frontend` 서비스의 모든 오류 스팬을 반환합니다. `frontend`를 사용하는 서비스 이름으로 바꾸세요. 더 많은 예제는 [TraceQL 쿼리 예제](traceql-query-examples.md)를 참고하세요.

쿼리가 결과를 반환하지 않으면 [Tempo 데이터 소스가 설정되고 연결되어 있는지](../configure-tempo-data-source/index.md) 확인하세요.

PromQL과 LogQL에서 영감을 받은 TraceQL은 트레이스를 선택하기 위해 설계된 쿼리 언어입니다. TraceQL은 필요한 데이터에 집중할 수 있도록 정밀한 쿼리를 작성하는 방법을 제공합니다. 쿼리가 검색 대상을 제한하므로 쿼리 결과가 더 빠르게 반환됩니다.

TraceQL로 쿼리하는 방법을 자세히 알아보려면 [TraceQL 문서](https://grafana.com/docs/tempo/latest/traceql/)를 참고하세요.

Grafana **Explore**의 TraceQL 쿼리 편집기를 사용하면 트레이스 ID로 검색하고 자동 완성을 사용하여 TraceQL 쿼리를 작성할 수 있습니다.

[그림: TraceQL 쿼리 편집기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-traceql-v11.png)

## 시작하기 전에

이 기능은 Grafana 10(이상)과 Grafana Cloud에서 자동으로 사용할 수 있습니다.

자체 호스팅 Grafana 9.3.2 이하에서 TraceQL 쿼리 편집기를 사용하려면 [`traceqlEditor` 기능 토글을 활성화](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/feature-toggles/)해야 합니다.

### 스트리밍과 gRPC

호스팅된 Grafana에서 nginx 같은 게이트웨이가 앞에 있는 자체 관리형 Grafana Tempo 또는 Grafana Enterprise Traces 데이터베이스를 쿼리하려는 경우, 해당 게이트웨이(예: nginx)가 gRPC 연결을 허용해야 합니다. 허용하지 않으면 스트리밍이 작동하지 않고 쿼리가 결과를 반환하지 못합니다.

gRPC를 허용하도록 게이트웨이를 설정할 수 없으면 호스팅된 Grafana에서 스트리밍을 비활성화하세요. Grafana 11.2 이상에서는 Grafana 기본 메뉴의 **Connections** > **Data sources**에 있는 Tempo 데이터 소스 설정에서 **Streaming** 옵션을 비활성화할 수 있습니다. 지원 에스컬레이션을 열어 호스팅된 Grafana에서 쿼리 결과 스트리밍을 비활성화하도록 요청할 수도 있습니다.

## 쿼리 편집기를 사용하여 TraceQL 쿼리 작성하기

Tempo 데이터 소스의 TraceQL 쿼리 편집기는 **Explore**에서 Tempo의 트레이스를 쿼리하고 표시하는 데 도움이 됩니다.

쿼리 편집기에 접근하려면 다음 단계를 따르세요.

1. Grafana 또는 Grafana Cloud에 로그인합니다.
1. 기본 메뉴에서 **Explore**를 선택합니다.
1. Tempo 데이터 소스를 선택합니다.
1. **TraceQL** 탭을 선택합니다.
1. 텍스트 줄에 `{`를 입력하여 쿼리를 시작합니다. TraceQL 구문에 대한 도움말은 [TraceQL 쿼리 구성하기 문서](https://grafana.com/docs/tempo/latest/traceql/#construct-a-traceql-query)를 참고하세요.

    선택 사항: **Copy query from Search**를 선택하여 빌더 쿼리를 편집기로 옮깁니다.

1. 선택 사항: **Time picker** 드롭다운 목록을 사용하여 쿼리의 시간과 범위를 변경합니다([안내 문서](../../../visualizations/dashboards/use-dashboards/index.md#set-dashboard-time-range) 참고).
1. 쿼리를 완성했으면 **Run query**를 선택합니다.

[그림: 스팬 결과를 보여 주는 쿼리 편집기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-ed-example-v11-a.png)

이 동영상은 사용자 지정 태그 그룹화를 사용하여 TraceQL 쿼리를 만드는 예제를 제공합니다.

[동영상](https://www.youtube.com/watch?v=fraepWra00Y)

## TraceID로 쿼리하기

트레이스 ID로 특정 트레이스를 쿼리하는 방법은 다음과 같습니다.

1. 메뉴에서 **Explore**를 선택하고 원하는 Tempo 데이터 소스를 선택한 다음 **TraceQL** 탭으로 이동합니다.
1. 쿼리 필드에 트레이스 ID를 입력합니다. 예: `41928b92edf1cdbe0ba6594baee5ae9`
1. **Run query**를 클릭하거나 키보드 단축키 Shift + Enter를 사용합니다.

[그림: TraceQL 쿼리 편집기를 사용하여 트레이스 ID 검색하기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-trace-id-v11.png)

## 자동 완성을 사용하여 쿼리 작성하기

쿼리 편집기의 자동 완성 제안을 사용하여 쿼리를 작성할 수 있습니다. 편집기는 스팬셋을 감지하여 관련 자동 완성 옵션을 제공합니다. 정규식(regex)을 사용하여 스팬셋 안의 위치를 감지하고, 현재 상황에서 예상되는 내용에 따라 Tempo API의 어트리뷰트 이름, 범위, 내장 이름, 논리 연산자 또는 어트리뷰트 값을 제공합니다.

[그림: 자동 완성 기능을 보여 주는 쿼리 편집기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-editor-autocomplete.png)

### 앵커가 적용된 정규식

정규식은 양쪽 끝에 앵커가 적용됩니다. 이 앵커 적용은 쿼리를 더 빠르게 하며, 정규식에 완전히 앵커가 적용되는 PromQL의 동작과도 일치합니다.

다음과 같이 앵커가 없는 쿼리는
`{ span.foo =~ "bar" }`
이제 다음과 같이 처리됩니다.
`{ span.foo =~ "^bar$" }`.

Grafana 대시보드에서 정규식과 함께 TraceQL을 사용하고 앵커가 없는 동작을 원하면 `{ span.foo =~ ".*bar.*"}`처럼 앵커가 없는 버전을 사용하도록 쿼리를 업데이트하세요.

### 자동 완성으로 쿼리 만들기

자동 완성을 사용하여 쿼리를 만들려면 다음 단계를 따르세요.

1. 메뉴에서 **Explore**를 선택하고 원하는 Tempo 데이터 소스를 선택한 다음 **TraceQL** 탭으로 이동합니다.

1. 쿼리를 입력합니다. 쿼리를 입력하면 자동 완성 제안이 드롭다운으로 나타납니다. 문자를 입력할 때마다 일치하는 자동 완성 옵션으로 좁혀집니다.

1. 마우스나 화살표 키를 사용하여 원하는 옵션을 선택합니다. 원하는 옵션이 강조 표시되면 키보드의 Tab을 눌러 쿼리에 선택 항목을 추가합니다.

1. 쿼리가 완성되면 **Run query**를 선택합니다.

## 쿼리 결과 보기

쿼리 결과는 쿼리 편집기 아래에 **Table - Traces** 같은 테이블로 나타납니다. 쿼리는 쿼리 조건과 일치하는 각 스팬(과 해당 스팬이 속한 트레이스)을 반환합니다. 필터 조건이 없으면 모든 스팬이 일치하므로 연결된 트레이스와 함께 반환됩니다.

쿼리는 상대적(예: 마지막 3시간)이거나 절대적(예: X 날짜 시간부터 Y 날짜 시간까지)인 정의된 시간 간격에 대해 수행됩니다. 쿼리 응답은 트레이스 수(**Limit**)와 스팬셋당 스팬 수(**Span Limit**)로도 제한됩니다.

[그림: Grafana의 TraceQL](https://grafana.com/media/docs/tempo/traceql/TraceQL-in-Grafana-v11.png)

1. TraceQL 쿼리 편집기
1. 쿼리 옵션: **Limit**, **Span Limit**, **Table Format**(Traces 또는 Spans).
1. 트레이스(Trace ID별). **Name** 및 **Service** 열에는 트레이스 루트 스팬 이름과 연결된 서비스가 표시됩니다.
1. 트레이스와 연결된 스팬.

반환된 결과에서 트레이스 ID를 선택하면 트레이스 다이어그램이 열립니다. 반환된 결과에서 스팬을 선택하면 트레이스 다이어그램이 열리고 다이어그램에 해당 스팬이 표시됩니다.

스팬 세부 정보에 대한 자세한 내용은 [Explore의 트레이스](../../../visualizations/explore/trace-integration.md#span-details)를 참고하세요.

[그림: 트레이스 ID나 스팬을 선택하여 스팬 세부 정보 보기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-span-details-v11.png)

스팬이 많은 스팬셋을 쿼리하면 성능에 부정적인 영향을 줄 수 있습니다. TraceQL 쿼리 편집기의 **Options** 섹션에서 **Span Limit** 필드를 사용할 수 있습니다. 이 필드는 각 스팬셋에 대해 반환할 최대 스팬 수를 설정합니다. 기본적으로 **Span Limit** 값(또는 spss 쿼리)에 설정할 수 있는 최댓값은 100입니다. Tempo 설정에서 이 값은 `max_spans_per_span_set` 매개변수로 제어되며 Tempo 관리자가 수정할 수 있습니다. 기본값보다 큰 값을 입력하면 오류가 발생합니다.

!!! note

    Grafana Cloud에서는 `max_spans_per_span_set` 값을 변경할 수 없습니다.

### 트레이스 또는 스팬에 집중하기

**Options**에서 테이블을 **Traces** 중심으로 표시할지 **Spans** 중심으로 표시할지 선택할 수 있습니다.

**Table Type** 옵션을 **Spans**로 설정하면 트레이스와 스팬셋이 스팬 목록으로 평탄화됩니다. 컨텍스트를 추가하기 위해 각 스팬의 행에 트레이스 서비스와 트레이스 이름이 추가됩니다.

**Spans** 옵션을 사용하면 스팬에 더 쉽게 접근하여 변환을 적용하고 대시보드에 표시할 수 있습니다.

### 결과 스트리밍하기

Tempo 데이터 소스는 TraceQL 쿼리에 대한 스트리밍 응답을 지원하므로 전체 쿼리가 끝날 때까지 기다리지 않고 들어오는 대로 부분 쿼리 결과를 볼 수 있습니다.

스트리밍은 **Search** 및 **TraceQL** 쿼리 유형 모두에서 사용할 수 있으며, 결과 테이블에서 들어오는 트레이스를 즉시 볼 수 있습니다.

스트리밍을 활성화하는 방법을 알아보려면 Tempo 데이터 소스 문서의 [스트리밍](../configure-tempo-data-source/index.md#streaming)을 참고하세요.

[동영상](https://grafana.com/media/docs/grafana/data-sources/tempo-streaming-v2.mp4)

## 다음 단계

- [TraceQL 쿼리 예제](traceql-query-examples.md): 일반적인 사용 사례를 위해 복사해서 붙여 넣을 수 있는 쿼리 예제
- [쿼리 빌더를 사용하여 트레이스 검색하기](traceql-search.md): 시각적으로 쿼리 작성
- [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/): 전체 TraceQL 구문 참조
- [Service Graph 및 Service Graph 보기](../service-graph.md): 서비스 의존성 시각화
- [스팬 필터](../span-filters.md): 트레이스 세부 정보 뷰에서 결과 다듬기
