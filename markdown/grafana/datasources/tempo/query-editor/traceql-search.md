<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/traceql-search/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 쿼리 빌더를 사용하여 트레이스 검색하기

**Search** 쿼리 빌더를 사용하면 구문을 직접 작성하는 대신 드롭다운 목록과 텍스트 필드를 사용하여 TraceQL 쿼리를 만들 수 있습니다. 선택할 때마다 내부적으로 TraceQL 쿼리가 생성됩니다. 언제든지 생성된 쿼리를 보고 [TraceQL 편집기](traceql-editor.md)에 복사할 수 있습니다.

데이터를 탐색하거나 TraceQL 패턴을 배울 때 Search를 사용하세요. 구조적 연산자, 집계 또는 Search가 지원하지 않는 기능이 포함된 복잡한 쿼리에는 [TraceQL 편집기](traceql-editor.md)를 사용하세요. 전체 쿼리 구문을 알아보려면 [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)를 참고하세요.

쿼리가 결과를 반환하지 않으면 [Tempo 데이터 소스가 설정되고 연결되어 있는지](../configure-tempo-data-source/index.md) 확인하세요.

## 사용 가능 여부

Search 쿼리 빌더는 Grafana와 Grafana Cloud에서 기본적으로 사용할 수 있습니다. 기능 토글이나 추가 설정이 필요하지 않습니다.

## Search를 사용하여 TraceQL 쿼리 작성하기

Grafana의 **Explore** > **Query type** > **Search**에 있는 **Search** 쿼리 빌더는 쿼리를 작성하는 데 도움이 되는 드롭다운 목록과 텍스트 필드를 제공합니다. 선택한 내용으로 [TraceQL 쿼리](https://grafana.com/docs/tempo/latest/traceql)가 자동 생성됩니다.

[그림: Search 쿼리 빌더](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-search-v11.png)

빌더를 사용하면 가능한 한 적은 클릭으로 가장 일반적인 쿼리를 실행할 수 있습니다. 사용하기 위해 기본 쿼리 언어나 데이터베이스 아키텍처를 알 필요가 없습니다.

빌더는 일부 구조적 연산자(`>>`, `>`, `=~`, `!=`)를 포함한 TraceQL 기능의 일부를 지원합니다.

**Search**에 접근하려면 Tempo 데이터 소스를 선택한 다음 **Explore**를 선택하고 **Query type** > **Search**를 선택합니다. 쿼리 빌더를 사용하여 리소스 서비스 이름, 스팬 이름, 기간, 하나 이상의 태그로 트레이스 데이터를 검색할 수 있습니다. 이 페이지의 예제는 기본 필터를 사용합니다.

또한 쿼리 빌더 블록을 추가하고, 쿼리 기록을 보고, **Inspector**를 사용하여 세부 정보를 볼 수 있습니다.

[그림: Tempo Search 쿼리 유형 스크린샷](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-builder-v11.png)

### 검색 수행하기

검색을 수행하려면 필터를 선택한 다음 쿼리를 실행해야 합니다. 결과는 쿼리 빌더 아래에 나타납니다. 스크린샷은 검색을 수행하는 데 사용되는 영역을 보여 줍니다.

[그림: Search 쿼리 빌더의 구성 요소](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-build-numbered-v11.png)

| 번호 | 이름 | 작업 | 설명 |
| :----- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | 데이터 소스 | 데이터 소스 드롭다운 목록을 사용하여 Tempo 데이터 소스를 선택합니다. | 데이터 소스마다 자체 버전의 검색이 있습니다. 이 **Search**는 Tempo 데이터 소스 전용입니다. |
| 2 | 쿼리 유형 | **Search**를 선택합니다. | |
| 3 | 필터 선택 | 하나 이상의 필터를 선택합니다. | 선택 사항입니다. Search 탭에서 빈 쿼리를 실행할 수 있습니다. TraceQL에서 `{}`는 유효한 쿼리이며 모든 트레이스 또는 스팬의 목록을 제공하는 기본 쿼리입니다. |
| 4 | 필터 조건 | 하나 이상의 필터에 대한 옵션을 선택합니다. 예를 들어 **Service Name**(`resource.service.name`)이 `user`와 같은(`=`) 필터를 정의할 수 있습니다. | 선택 사항입니다. 태그나 필터를 하나 이상 정의해야 합니다. |
| 5 | Tags 및 Aggregate by | span, resource 또는 unscoped 태그를 추가하고 조건을 정의합니다. **Aggregate by**를 사용하여 결과를 그룹화합니다. | 선택 사항입니다. |
| 6 | TraceQL 쿼리 | 선택한 내용으로 구성된 TraceQL 쿼리를 표시합니다. | **Run query**를 선택하면 이 TraceQL 쿼리가 실행됩니다. |

모든 쿼리는 선택한 시간 프레임의 데이터를 검색합니다. 기본적으로 쿼리는 지난 1시간의 데이터에 대해 실행됩니다. **Run query** 왼쪽의 **Time range**를 선택하여 쿼리를 실행할 데이터의 시간 범위를 선택하세요. 자세히 알아보려면 [대시보드 시간 범위](../../../visualizations/dashboards/use-dashboards/index.md#set-dashboard-time-range) 문서를 읽어 보세요.

**Search** 쿼리 빌더에 접근하려면 다음 단계를 사용하세요.

1. Grafana에 로그인합니다.
1. Tempo 데이터 소스를 선택합니다.
1. 메뉴에서 **Explore**를 선택하고 **Query type > Search**를 선택합니다.

### 필터 정의하기

필터를 사용하면 **Service Name**, **Span Name**, **Status** 또는 **Duration**을 선택하여 쿼리가 반환하는 데이터를 다듬을 수 있습니다. **Duration**은 스팬 시간을 나타내며 스팬의 시작 시간에서 종료 시간을 빼서 계산됩니다.

Grafana 관리자는 Tempo 데이터 소스 설정을 사용하여 기본 필터를 변경할 수 있습니다. 필터는 연산자로 제한될 수 있습니다. 필드 유형에 따라 사용할 수 있는 연산자가 결정됩니다. 예를 들어 **Span Name**과 **Service Name**은 문자열 필드이므로 비교 연산자는 같음(`=`), 같지 않음(`!=`), 정규식과 일치(`=~`), 정규식과 일치하지 않음(`!~`)입니다. **Duration**은 기간 필드 유형이며 범위 선택(`>`, `>=`, `<`, `<=`)을 사용합니다.

같은 필터에 여러 값을 선택할 수 있습니다. 생성되는 쿼리는 선택한 연산자에 따라 다릅니다.

- 같음(`=`) 또는 정규식이 아닌 다른 연산자: 각 값은 괄호 안에서 `||`로 연결된 별도의 조건이 됩니다. 같지 않음(`!=`) 연산자의 경우 조건이 대신 `&&`로 연결됩니다.
- 정규식 일치(`=~`) 또는 불일치(`!~`): 값이 따옴표로 묶인 단일 문자열 안에서 `|`로 연결됩니다.

이 기능은 드롭다운 값 선택이 있는 필드에만 적용됩니다.

예를 들어 `=` 연산자로 **Span Name**을 선택하고 값으로 `get`과 `log_results_cache`를 모두 선택하면 생성된 쿼리는 별도의 조건을 사용합니다.

```traceql
{ name="get" || name="log_results_cache" }
```

대신 정규식 연산자 `=~`를 선택하면 값이 단일 정규식 패턴으로 결합됩니다.

```traceql
{ name=~"get|log_results_cache" }
```

필터를 정의하려면 다음 단계를 따르세요.

1. 필터 중 하나를 선택합니다.
1. 드롭다운에서 비교 연산자를 선택합니다.
1. **Service Name**, **Span Name**, **Status**에만 해당: 드롭다운에서 하나 이상의 값을 선택합니다.
1. **Duration**에만 해당: 범위의 값과 단위를 입력하고 드롭다운에서 비교 연산자를 선택합니다. 단위는 나노초(`ns`), 밀리초(`ms`), 초(`s`), 분(`m`), 시간(`h`)일 수 있습니다.

**Run query**를 선택하여 쿼리를 실행하거나, 태그를 정의한 다음 쿼리를 실행할 수 있습니다.

#### 태그 정의하기

쿼리에 태그를 추가하여 결과를 더 필터링할 수 있습니다. 태그는 범위 지정(span 또는 resource)이나 범위 미지정(unscoped)으로 선택할 수 있습니다. unscoped를 선택하면 모든 태그에서 일치 항목을 검색합니다.

태그를 추가하려면 다음 단계를 따르세요.

1. span, resource 또는 unscoped를 선택합니다.
1. **Select tag** 드롭다운에서 태그를 선택합니다.
1. 비교 연산자를 선택합니다.
1. **Select value** 드롭다운에서 값을 선택합니다. 이 필드는 태그를 기준으로 채워집니다.
1. 선택 사항: **+**를 선택하여 다른 태그를 추가합니다.

#### 선택 사항: Aggregate by 사용하기

!!! warning

    메트릭 요약 API와 **Aggregate by** 기능은 Grafana Cloud와 Grafana 11.3 이상에서 사용 중단되었습니다. 향후 릴리스에서 제거될 예정입니다.

**Aggregate by**를 사용하면 필터 기준과 일치하는 `kind=server` 스팬의 RED 메트릭(총 스팬 수, 오류 스팬 비율, 지연 시간 정보)을 하나 이상의 어트리뷰트로 그룹화하여 계산할 수 있습니다. 이 기능은 [메트릭 요약 API](https://grafana.com/docs/grafana-cloud/send-data/traces/metrics-summary-api/)를 기반으로 합니다. 메트릭 요약은 지난 1시간 안에 수신된 스팬만을 기준으로 요약을 계산합니다. 추가 정보는 [트레이스에서 메트릭으로: `Aggregate by`를 사용한 Grafana Tempo의 임시 RED 메트릭](https://grafana.com/blog/2023/12/07/traces-to-metrics-ad-hoc-red-metrics-in-grafana-tempo-with-aggregate-by/)을 참고하세요.

[동영상](https://www.youtube.com/watch?v=xOolCpm2F8c)

**Aggregate by**는 기본적으로 비활성화되어 있습니다. 이 기능을 사용하려면 Grafana에서 [`metricsSummary` 기능 토글을 활성화](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/feature-toggles/)하세요.

Grafana Tempo 데이터 소스도 [메트릭 요약 API](https://grafana.com/docs/grafana-cloud/observe-and-act/send-data/traces/configure/metrics-summary-api/)가 활성화된 Tempo 데이터베이스를 가리켜야 합니다. Grafana Cloud에서 이 기능을 활성화하려면 Grafana 지원팀에 문의하세요.

##### Aggregate by 사용하기

**Aggregate by**를 사용하면 선택한 내용에 따라 테이블에 정보가 보고되는 방식이 결정됩니다. 데이터에서 선택 항목과 일치하는 모든 조합이 테이블에 나열됩니다. `intrinsic`:`name` 같은 각 집계 값에는 결과 테이블에 해당하는 열이 있습니다.

예를 들어 **span.http.user_agent**가 `k6/0.46`이고 `GET /:endpoint`와 일치하는 **names**는 31,466개의 스팬에 나타났습니다. 트레이스와 연결된 스팬별로 나열되는 대신 쿼리 결과는 **Aggregate by**의 선택 항목으로 그룹화됩니다.

RED 메트릭은 데이터에서 발견된 모든 이름과 사용자 에이전트 조합에 대해 계산됩니다.

스크린샷은 `mystical-server` 서비스에 대한 성공한 모든 HTTP `status_code` API 호출을 보여 줍니다. 결과는 **Aggregate by**에서 사용된 것과 같은 순서로 표시됩니다. 예를 들어 **Aggregate by**에는 `intrinsic.name` 다음에 `span.http.user_agent`가 나열됩니다. 결과 테이블의 첫 번째 열에는 **name**이, 그다음에는 **span.http.user_agent**가 표시됩니다.

[그림: Aggregate by를 사용하여 스팬의 RED 메트릭을 계산하고 어트리뷰트로 그룹화하기](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-build-aggregate-v11-a.png)

이 기능을 사용하는 방법은 다음과 같습니다.

1. **Aggregate by** 행의 첫 번째 드롭다운 상자에서 범위를 선택합니다. 예: `span`.
1. 두 번째 드롭다운에서 어트리뷰트를 선택합니다.
1. 선택 사항: **+**를 선택하여 **Aggregate by** 행을 추가합니다.
1. 선택 사항: **Time range**를 선택하여 한 시간 범위 안에서 데이터셋을 넓히거나 좁힙니다.
1. **Run query**를 선택합니다.

[동영상](https://www.youtube.com/watch?v=g97CjKOZqT4)

#### 선택 사항: 쿼리 및 서비스 그래프 블록 추가하기

**Add query**를 사용하면 순서대로 실행되는 연속된 쿼리 블록이나 서비스 노드 블록을 둘 수 있습니다. 예를 들어 쿼리 A가 실행된 다음 쿼리 B가 실행됩니다. 쿼리를 다른 쿼리의 위나 아래로 끌어다 놓아 순서를 변경할 수 있습니다. 다른 쿼리 블록을 추가하려면 **+ Add query**를 선택하세요.

자세한 내용은 [쿼리 유형 함께 사용하기](index.md)를 참고하세요.

### 쿼리 실행하고 결과 보기

**Run query**를 선택하여 TraceQL 쿼리를 실행합니다(스크린샷의 1).

쿼리가 결과를 반환하는 데 시간이 조금 걸릴 수 있습니다. 결과는 쿼리 빌더 아래의 테이블에 나타납니다. Trace ID(스크린샷의 2)를 선택하면 더 자세한 정보(스크린샷의 3)가 표시됩니다. **Span Filters**(스크린샷의 4)는 쿼리 결과를 더 다듬는 추가 방법을 제공합니다.

[그림: 번호가 매겨진 섹션이 있는 쿼리 결과](https://grafana.com/media/docs/grafana/data-sources/tempo/query-editor/tempo-ds-query-results-numbered-v11.png)

#### 결과 스트리밍하기

Tempo 데이터 소스는 TraceQL 쿼리에 대한 스트리밍 응답을 지원하므로 전체 쿼리가 끝날 때까지 기다리지 않고 들어오는 대로 부분 쿼리 결과를 볼 수 있습니다.

활성화되면 설정된 모든 Tempo 데이터 소스가 스트리밍을 사용하려고 시도합니다. Tempo 데이터 소스 설정의 **Streaming** 섹션을 사용하여 결과 스트리밍을 시도할 Tempo 데이터 소스를 데이터 소스별로 활성화하고 제어할 수 있습니다. 자세한 내용은 [Tempo 데이터 소스](../configure-tempo-data-source/index.md#streaming) 문서를 참고하세요.

스트리밍은 **Search** 및 **TraceQL** 쿼리 유형 모두에서 사용할 수 있습니다. 결과 테이블에서 들어오는 트레이스를 즉시 볼 수 있습니다.

[동영상](https://grafana.com/media/docs/grafana/data-sources/tempo-streaming-v2.mp4)

#### 스팬에 필터와 태그 사용하기

**Span Filters**를 사용하면 스팬 세부 정보를 볼 때 필터로 결과를 다듬을 수 있습니다. 이 필터는 트레이스의 세부 정보를 볼 때 사용할 수 있습니다.

가장 관심 있는 소수의 스팬으로 결과가 좁혀질 때까지 필터를 계속 적용할 수 있습니다.

**Service Name**, **Span Name**, **Duration**, **Tags**는 **Search** 쿼리 빌더에 있는 같은 이름의 필터와 기능 및 동작이 같습니다.

또한 키워드를 검색하고, **Show matches only**를 선택하고, **Show critical path only**를 선택하고, **Prev**와 **Next**를 사용하여 일치 항목을 둘러볼 수 있습니다.

필터를 재설정하려면 **Clear**를 사용하세요.

## 일반적인 검색 사용해 보기

다음 예제는 Search 빌더에서 선택할 항목과 각 선택이 생성하는 TraceQL 쿼리를 보여 줍니다. 환경에 맞게 서비스 이름과 값을 조정하세요.

**서비스의 오류 스팬 찾기:**

1. **Service Name**을 사용하는 서비스(예: `frontend`)로 설정합니다.
1. **Status**를 `error`로 설정합니다.

생성된 쿼리:

```traceql
{ resource.service.name = "frontend" && status = error }
```

**느린 API 호출 찾기:**

1. **Span Name**을 작업(예: `POST /api/orders`)으로 설정합니다.
1. **Duration**을 `>` `500ms`로 설정합니다.

생성된 쿼리:

```traceql
{ name = "POST /api/orders" && duration > 500ms }
```

**HTTP 상태 코드로 필터링하기:**

1. **Add tag**를 선택하고 **span**을 선택한 다음 `http.response.status_code`를 선택합니다.
1. 연산자를 `>=`로, 값을 `500`으로 설정합니다.

생성된 쿼리:

```traceql
{ span.http.response.status_code >= 500 }
```

더 많은 쿼리 예제는 [TraceQL 쿼리 예제](traceql-query-examples.md)를 참고하세요.

## 다음 단계

- [TraceQL 쿼리 예제](traceql-query-examples.md): 일반적인 사용 사례를 위해 복사해서 붙여 넣을 수 있는 쿼리 예제
- [편집기로 TraceQL 쿼리 작성하기](traceql-editor.md): Search 빌더가 지원하지 않는 복잡한 쿼리용
- [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/): 전체 TraceQL 구문 참조
- [Service Graph 및 Service Graph 보기](../service-graph.md): 서비스 의존성 시각화
- [스팬 필터](../span-filters.md): 트레이스 세부 정보 뷰에서 결과 다듬기
