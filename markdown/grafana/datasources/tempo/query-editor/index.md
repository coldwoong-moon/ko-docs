<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 트레이싱 데이터 쿼리하기

Tempo 데이터 소스의 쿼리 편집기는 [Explore](../../../visualizations/explore/index.md)에서 Tempo의 트레이스를 쿼리하고 표시하는 데 도움이 됩니다. 쿼리는 트레이싱을 위해 특별히 설계된 쿼리 언어인 [TraceQL](https://grafana.com/docs/tempo/latest/traceql)을 사용합니다.

Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

!!! tip

    TraceQL을 모르시나요? RED 메트릭을 사용하여 트레이싱 데이터를 탐색할 수 있는, 쿼리가 필요 없는 직관적인 앱인 [Grafana Traces Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/traces/)을 사용해 보세요.

## 시작하기 전에

**Explore**와 Tempo 데이터 소스를 사용하여 Grafana와 Grafana Cloud에서 TraceQL 쿼리를 작성할 수 있습니다.

!!! note

    쿼리를 실행하기 전에 Tempo 데이터 소스가 설정되고 연결되어 있는지 확인하세요. 쿼리가 결과를 반환하지 않거나 오류를 반환하면 [Tempo 데이터 소스 설정하기](../configure-tempo-data-source/index.md)를 참고하여 연결 및 인증 설정을 확인하세요.

쿼리를 만들기 위해 TraceQL을 알 필요는 없습니다. **Search** 쿼리 빌더를 사용하면 드롭다운 목록에서 옵션을 선택하여 시각적으로 쿼리를 작성할 수 있습니다. 이러한 선택은 TraceQL 쿼리를 생성하며, 이 쿼리를 **TraceQL** 편집기로 옮겨 더 다듬을 수 있습니다.

TraceQL 쿼리는 `{ conditions } | pipeline` 패턴을 따릅니다. `{}` 안의 조건은 스팬을 선택하고 `count()`나 `avg()` 같은 파이프라인 연산자는 결과를 집계합니다. 전체 구문을 알아보려면 [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)를 참고하세요. 언어 개요는 [TraceQL 문서](https://grafana.com/docs/tempo/latest/traceql)를 참고하세요.

## 쿼리 편집 모드 선택하기

쿼리 편집기에는 트레이싱 데이터를 탐색하는 데 사용할 수 있는 네 가지 **쿼리 유형**이 있습니다. 이 모드를 단독으로 또는 조합하여 사용자 지정 쿼리를 생성하는 구성 요소를 만들 수 있습니다. 다른 쿼리를 추가하면 새 쿼리 블록이 추가됩니다. 자세한 내용은 [쿼리 유형 함께 사용하기](#use-query-types-together)를 참고하세요.

[그림: 세 가지 쿼리 유형: Search, TraceQL, Service Graph](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-types.png)

### Search 쿼리 빌더

데이터를 탐색하거나 TraceQL을 배우는 중이라면 여기에서 시작하세요. **Search** 쿼리 빌더는 TraceQL 구문을 몰라도 시각적으로 쿼리를 작성할 수 있는 드롭다운 목록과 텍스트 필드를 제공합니다. 선택한 내용으로 TraceQL 쿼리가 자동 생성되며, 이를 편집기에 복사하여 더 다듬을 수 있습니다.

자세한 내용은 [쿼리 빌더를 사용하여 트레이스 검색하기](traceql-search.md)를 참고하세요.

[그림: Search 쿼리 빌더](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-search-v11.png)

### TraceQL 쿼리 편집기

복잡한 필터, 부모 및 자식 스팬에 걸친 구조적 쿼리, 또는 Search 빌더가 지원하지 않는 집계가 필요하면 **TraceQL** 편집기를 사용하세요. 편집기는 어트리뷰트 이름, 범위, 연산자의 자동 완성을 제공합니다. ID로 단일 트레이스를 조회하려면 [**Trace ID** 쿼리 유형](#trace-id-query)을 사용하세요.

복사해서 붙여 넣을 수 있는 쿼리 예제는 [TraceQL 쿼리 예제](traceql-query-examples.md)를 참고하세요. 자세한 내용은 [편집기로 TraceQL 쿼리 작성하기](traceql-editor.md)를 참고하세요.

[그림: TraceQL 쿼리 편집기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-traceql-v11.png)

### Trace ID 쿼리

로그 줄, 오류 보고서 또는 링크 등에서 트레이스의 ID를 이미 알고 있는 경우 **Trace ID** 쿼리 유형을 사용하여 단일 트레이스를 가져옵니다. **TraceQL** 편집기와 달리 반환된 트레이스를 줄이는 옵션을 제공합니다. 스팬 가지치기로 반복되는 스팬을 접고 관심 있는 스팬만 남도록 트레이스를 필터링할 수 있습니다.

트레이스를 조회하는 방법은 다음과 같습니다.

1. **Trace ID** 쿼리 유형을 선택합니다.
1. **Trace ID** 필드에 트레이스 ID를 입력합니다.
    값이 문자와 숫자로 시작하지 않으면 필드가 유효하지 않은 것으로 표시됩니다.
1. <kbd>Enter</kbd>를 눌러 쿼리를 실행합니다.

**Trace ID** 필드는 트레이스 ID만 받습니다.

#### Span pruning options

스팬 가지치기는 비슷한 리프 스팬 그룹을 단일 요약 스팬으로 접어 큰 트레이스를 더 읽기 쉽고 더 작게 불러올 수 있게 합니다. 각 요약 스팬에는 대체한 스팬 수가 기록됩니다.

!!! note

    스팬 가지치기는 실험적인 Tempo 기능이며 Tempo 3.1 이상이 필요합니다. Tempo 버전이 스팬 가지치기나 필터 옵션을 지원하지 않으면 Tempo는 이를 무시하고 Grafana는 오류 없이 전체 트레이스를 표시합니다. 스팬 가지치기 및 필터 옵션은 향후 릴리스에서 변경될 수 있습니다. 기본 요청 매개변수에 대한 자세한 내용은 [Tempo HTTP API 문서](https://grafana.com/docs/tempo/latest/api_docs/#query-v2)를 참고하세요.

**Span Pruning Options**를 펼쳐 가지치기 동작 방식을 변경합니다. 접힌 섹션에는 현재 값의 요약이 표시됩니다.

**On/Off**
: 이 쿼리에서 스팬 가지치기를 켜거나 끕니다. 기본값은 **On**입니다.

**Group By**
: 가지치기를 위해 스팬을 그룹화하는 데 사용할 어트리뷰트 이름의 쉼표로 구분된 목록입니다. 예: `db.sql.table, http.method`. 이름, 종류, 상태가 같은 스팬이 그룹화됩니다. 스팬은 여기에 나열된 모든 어트리뷰트에 대해서도 같은 값을 가져야 합니다. 기본적으로 어트리뷰트를 사용하지 않습니다.

**Min Spans**
: 가지치기가 적용되기 전에 그룹에 필요한 비슷한 스팬의 최소 수입니다. 이 값보다 작은 그룹은 가지치기되지 않습니다. 기본값은 `5`입니다.

**Max Parent Depth**
: 집계된 리프 스팬 위로 몇 단계의 조상까지 집계할 수 있는지를 나타냅니다. 리프만 집계하려면 `0`, 깊이를 제한하지 않으려면 `-1`, 깊이를 제한하려면 `n`을 사용합니다. 기본값은 `1`입니다.

#### Filter options

필터 옵션은 반환된 트레이스를 TraceQL 필터와 일치하는 스팬으로 줄입니다. **Filter Options**를 펼쳐 설정하세요. **Span Pruning Options**와 **Filter Options**는 서로 독립적으로 펼칠 수 있습니다.

**Filter**
: 트레이스의 스팬에 대해 평가되는 TraceQL 스팬셋 필터입니다. 예: `{ status = error && name = "foo" }`. 필터는 단일 `{ ... }` 블록을 지원합니다. 연결된 필터와 파이프라인은 지원되지 않습니다. 필터링을 건너뛰려면 필드를 비워 두세요. 필터가 유효하지 않으면 필드에 오류가 표시됩니다.

**Keep Hierarchy**
: 일치하는 각 스팬에서 루트까지의 조상 경로를 포함하므로, 일치하는 스팬만이 아니라 완전한 워터폴로 결과가 표시됩니다. 기본값은 **Off**입니다.

**Match Depth**
: **Keep Hierarchy**와 별개로, 일치하는 각 스팬 아래에 유지할 자손의 단계 수입니다. 모든 자손을 유지하려면 `-1`, 일치하는 스팬만 유지하려면 `0`, 깊이를 제한하려면 `n`을 사용합니다. 기본값은 `0`입니다.

**Ancestor Depth**
: 일치하는 각 스팬 위에 유지할 조상의 단계 수입니다. 루트까지의 전체 경로를 유지하려면 `-1`, 유지하지 않으려면 `0`, 깊이를 제한하려면 `n`을 사용합니다. **Keep Hierarchy**가 켜져 있을 때만 사용됩니다. 기본값은 `-1`입니다.

**Keep Hierarchy**, **Match Depth**, **Ancestor Depth**는 **Filter**에 유효한 필터가 입력될 때까지 비활성화됩니다. **Ancestor Depth**는 **Keep Hierarchy**가 꺼져 있는 동안에도 비활성화됩니다. **Clear Filter**를 선택하면 필터가 제거되고 모든 필터 옵션이 재설정됩니다.

##### 예제: 큰 트레이스에서 한 서비스에 집중하기

여러 서비스에 걸친 트레이스에는 수천 개의 스팬이 포함될 수 있으며, 그 대부분은 조사 중인 문제와 거의 관련이 없습니다. **Filter**와 **Match Depth**를 사용하여 트레이스에서 관심 있는 부분만 불러오세요.

예를 들어 `checkout` 서비스의 느린 요청을 조사 중이고 트레이스가 수십 개의 다른 서비스를 통과한다고 가정해 보겠습니다. `checkout`에서 시작되는 작업만 표시하는 방법은 다음과 같습니다.

1. **Filter Options**에서 **Filter**를 `{ resource.service.name = "checkout" }`으로 설정합니다.
1. **Match Depth**를 `-1`로 설정합니다.
1. 쿼리를 실행합니다.

필터는 `checkout` 서비스에 속한 모든 스팬과 일치합니다. **Match Depth**가 `-1`이므로 Tempo는 일치하는 각 스팬의 모든 자손도 유지하며, 해당 스팬이 다운스트림으로 호출한 모든 것을 계속 볼 수 있습니다. 트레이스의 나머지 부분은 제외됩니다.

더 넓은 요청에서 `checkout`이 어디에 있는지 보려면 **Keep Hierarchy**를 켜세요. 그러면 Tempo가 일치하는 각 스팬에서 루트까지의 조상도 유지하므로 결과가 완전한 워터폴로 표시됩니다. 유지할 조상 단계 수를 제한하려면 **Ancestor Depth**를 사용하세요.

결과를 더 좁히려면 필터에 조건을 추가하세요. 예: `{ resource.service.name = "checkout" && status = error }`. 필터를 스팬 가지치기와 결합하여 유지한 트레이스 부분에서 반복되는 스팬을 접을 수도 있습니다.

### Service Graph 보기

**Service Graph** 보기는 트레이스 검색과는 다른 질문에 답합니다. 개별 트레이스를 찾는 대신 서비스가 어떻게 연결되는지 시각화하고 해당 연결 전체의 요청 비율, 오류 비율, 기간(RED 메트릭)을 강조합니다.

Service Graph 보기를 사용하면 다음을 수행할 수 있습니다.

- 지속적으로 오류를 반환하는 스팬과 그 발생 비율을 발견합니다.
- 서비스 전체의 스팬 호출 비율을 개괄적으로 파악합니다.
- 서비스에서 가장 느린 쿼리가 완료되는 데 걸리는 시간을 확인합니다.
- 비율, 오류, 기간 값(RED 신호)을 기준으로 특별히 관심 있는 스팬이 포함된 모든 트레이스를 살펴봅니다.

Service Graph를 사용하려면 메트릭 생성이 설정되어 있어야 합니다. 자세한 내용은 [Service Graph 및 Service Graph 보기](../service-graph.md)를 참고하세요.

[그림: Service Graph 보기 스크린샷](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-service-graph.png)

## 검색 동작 이해하기

Tempo 검색은 비결정적입니다. 검색을 실행하면 Tempo는 선택한 시간 범위에 대해 대규모 병렬 스캔을 수행하고 일치하는 처음 N개의 결과를 반환합니다. 동일한 검색이라도 머신 부하와 네트워크 지연 시간의 변화에 따라 다른 결과를 반환할 수 있습니다.

이 설계는 예측 가능성보다 속도를 우선합니다. 결과를 결정적으로 만들려면 `{ status = error } with (most_recent=true)`처럼 TraceQL 쿼리에 `with` 절을 추가하여 Tempo가 일치하는 가장 최근 트레이스를 반환하도록 하세요. 자세한 내용은 [가장 최근 결과 가져오기](https://grafana.com/docs/tempo/latest/traceql/#retrieve-most-recent-results)를 참고하세요.

## 대시보드에서 TraceQL 패널 사용하기

대시보드에 TraceQL 패널을 추가하려면 [Traces 패널 문서](../../../visualizations/panels-visualizations/visualizations/traces/index.md)를 참고하세요.

Grafana 대시보드에 대해 자세히 알아보려면 [대시보드 사용하기 문서](../../../visualizations/dashboards/use-dashboards/index.md)를 참고하세요.

트레이스가 있는 예제 대시보드는 [Grafana Play](https://play.grafana.org)를 방문하세요.

## 쿼리 빌더와 편집기의 옵션 설정하기

**Search** 및 **TraceQL** 쿼리 유형에는 다음 옵션을 사용할 수 있습니다. **Options** 섹션에서 이 설정을 수정할 수 있습니다. **Trace ID** 쿼리 유형에는 [Trace ID 쿼리](#trace-id-query)에 설명된 자체 옵션이 있습니다.

[그림: 쿼리 편집기의 Options 섹션](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-options.png)

옵션을 변경한 후에는 쿼리를 다시 실행하여 업데이트를 적용하세요.

Limit
: 반환할 최대 트레이스 수를 결정합니다. 기본값은 `20`입니다.

Span Limit
: 각 스팬셋에 대해 반환할 최대 스팬 수를 설정합니다. 기본값은 `3`입니다.

Table Format
: 쿼리 결과 테이블을 **Traces** 중심으로 표시할지 **Spans** 중심으로 표시할지 결정합니다. 기본 선택은 **Traces**입니다. **Traces**를 선택하면 결과 테이블이 트레이스 ID로 시작합니다. **Spans**를 선택하면 테이블이 트레이스 서비스로 시작합니다.

Step
: 메트릭 쿼리의 스텝을 정의합니다. `30ms`나 `1m` 같은 기간 표기법을 사용합니다.

Streaming
: 스트리밍이 활성화되어 있는지 나타냅니다. 스트리밍을 사용하면 전체 쿼리가 완료되기 전에 부분 쿼리 결과를 볼 수 있습니다. 스트리밍을 활성화하면 쿼리 결과에 **Table - Streaming Progress** 섹션이 추가됩니다.

## 쿼리 유형 함께 사용하기

**+ Add query**를 사용하여 하나 이상의 쿼리 유형을 함께 사용하는 맞춤형 쿼리를 만들 수 있습니다. 새 쿼리를 추가할 때마다 **Search**, **TraceQL**, **Trace ID** 또는 **Service Graph** 사용자 인터페이스가 포함된 새 섹션, 즉 쿼리 블록이 추가됩니다.

추가된 쿼리와 결과 테이블은 탐색 메뉴의 **Queries**와 **Tables** 아래에 각각 나타납니다. 탐색 메뉴를 사용하여 쿼리, 결과 테이블, 서비스 그래프 블록을 볼 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-editor.mp4)

쿼리 블록을 추가하는 방법은 다음과 같습니다.

1. **+ Add query**를 선택합니다.
1. 쿼리 유형으로 **Search**, **TraceQL**, **Trace ID**, **Service Graph** 중 하나를 선택합니다.

쿼리 블록을 제거하려면 **Remove query** 휴지통 아이콘을 선택합니다.

블록의 이름을 바꾸려면 쿼리 블록 이름 옆의 **Rename** 편집 아이콘을 선택합니다. 쿼리와 테이블 목록에서 이름이 변경됩니다.

### 추가 쿼리 블록 옵션

각 쿼리 블록의 오른쪽 위 모서리에는 아이콘 모음이 있습니다.

[그림: 추가 옵션 도구 모음](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-additional-options-toolbar.png)

이 아이콘에는 다음이 포함됩니다.

Show data source help
: 문서 링크가 있는 **Tempo Cheat Sheet**를 표시합니다.

Create recorded query
: 현재 쿼리 블록을 기록된 쿼리로 저장할 수 있습니다. 이 옵션은 Grafana Cloud와 Grafana Enterprise에서 사용할 수 있습니다. 자세한 내용은 [기록된 쿼리](https://grafana.com/docs/grafana/latest/administration/recorded-queries/)를 참고하세요.

Duplicate query
: 현재 블록을 복사하여 똑같은 새 블록을 추가합니다.

Remove query
: 쿼리 블록을 삭제합니다.

### 쿼리 기록과 쿼리 인스펙터 사용하기

**Explore**는 데이터 소스에서 사용한 모든 쿼리의 기록과, 데이터 소스 쿼리의 통계를 보고 쿼리를 검사하고 JSON과 일반 정보를 볼 수 있는 인스펙터를 제공합니다.

자세한 내용은 [Explore의 쿼리 인스펙터](../../../visualizations/explore/explore-inspector.md) 및 [Explore의 쿼리 관리](../../../visualizations/explore/query-management.md) 문서를 참고하세요.

## JSON 트레이스 파일 업로드하기

단일 트레이스가 포함된 JSON 파일을 업로드하여 시각화할 수 있습니다. 파일에 트레이스가 여러 개 있으면 Grafana는 첫 번째 트레이스를 시각화합니다.

트레이스 파일을 업로드하는 방법은 다음과 같습니다.

1. Grafana에서 **Explore**를 선택합니다.
1. 쿼리 유형 선택기 옆의 **Import trace**를 선택합니다.
1. JSON 트레이스 파일을 업로드합니다.

[인스펙터 패널](../../../visualizations/explore/explore-inspector.md)을 통해 트레이스나 Service Graph를 다운로드하는 방법은 다음과 같습니다.

1. 검사기를 엽니다.
1. **Data** 탭으로 이동합니다.
1. **Download traces** 또는 **Download Service Graph**를 클릭합니다.

## 테넌트 간 TraceQL 쿼리

멀티 스택 Tempo 데이터 소스를 설정했다면 해당 스택과 테넌트 전체에 걸쳐 TraceQL 쿼리를 수행할 수 있습니다.

테넌트 간으로 설정된 데이터 소스를 사용하여 **Explore**나 대시보드 안에서 수행한 쿼리는 **X-Scope-OrgID** 헤더에 지정한 모든 테넌트에 걸쳐 수행됩니다.

여러 스팬셋을 비교하는 TraceQL 쿼리는 테넌트 간 쿼리에서 모든 트레이스를 올바르게 반환하지 못할 수 있습니다. 예를 들면 다음과 같습니다.

```
{ span.attr1 = "bar" } && { span.attr2 = "foo" }
```

TraceQL은 연속적으로 저장된 트레이스를 평가합니다. 이 두 조건이 서로 다른 테넌트에서 충족되면 Tempo는 트레이스를 반환하지 않습니다.

Tempo 데이터 소스 설정에 대한 내용은 [Grafana에서 멀티 스택 Tempo 데이터 소스 설정하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/multi-stack-data-sources/#set-up-a-multi-stack-tempo-data-source-in-grafana)를 참고하세요.

Tempo 설정 요구 사항에 대한 내용은 [테넌트 간 쿼리](https://grafana.com/docs/tempo/latest/operations/cross_tenant_query/) 및 [멀티 테넌시 활성화하기](https://grafana.com/docs/tempo/latest/operations/multitenancy/) 문서를 참고하세요.

## 다음 단계

- [TraceQL 쿼리 예제](traceql-query-examples.md) - 일반적인 사용 사례를 위해 복사해서 붙여 넣을 수 있는 쿼리 예제
- [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/) - 전체 TraceQL 구문, 범위, 연산자
- [Service Graph 및 Service Graph 보기](../service-graph.md) - 서비스 의존성과 RED 메트릭 시각화
- [스팬 필터](../span-filters.md) - 쿼리 후 트레이스 결과 다듬기
- [Tempo 데이터 소스 설정하기](../configure-tempo-data-source/index.md) - 연결, 인증, 기능 설정
