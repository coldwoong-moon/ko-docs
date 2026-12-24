<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/graphite/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Graphite 쿼리 편집기

Grafana에는 쿼리 작성을 돕는 Graphite 전용 쿼리 편집기가 포함되어 있습니다.
쿼리 편집기를 사용하면 메트릭 공간을 빠르게 탐색하고, 함수를 추가하고, 함수 매개변수를 변경할 수 있습니다.
쿼리 참조를 사용하여 복잡한 중첩 쿼리를 포함한 다양한 Graphite 쿼리를 지원합니다.

Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 쿼리 편집기 요소

쿼리 편집기는 다음 요소로 구성됩니다.

- **Series**: Graphite에서 시리즈는 특정 메트릭 이름과 타임스탬프가 있는 값으로 표현되는 고유한 시계열 데이터세트입니다. **select metric**을 클릭하여 드롭다운에서 메트릭을 선택합니다.

- **Functions**: Graphite는 함수를 사용하여 데이터를 조작합니다. **+ sign**을 클릭하면 드롭다운에서 함수 목록을 볼 수 있습니다. 쿼리에 여러 함수를 추가할 수 있습니다.

원시 쿼리를 보려면 오른쪽 위의 **Pencil icon**을 클릭합니다. 시리즈와 함수를 계속 추가하려면 **Pencil icon**을 다시 클릭합니다.

## 쿼리할 메트릭 선택하기

**select metric**을 클릭하여 사용 가능한 메트릭을 찾아봅니다. 마우스나 화살표 키로 탐색할 수 있습니다. 와일드카드를 선택할 수도 있습니다.

[Image: graphite-query-editor-still.png](https://grafana.com/static/img/docs/graphite/graphite-query-editor-still.png)

## 함수

드롭다운에서 함수를 추가하려면 **Function** 옆의 **+ sign**을 클릭합니다. 함수 이름의 처음 몇 글자를 입력하여 검색할 수도 있습니다.

함수를 선택하면 Grafana가 쿼리에 함수를 추가하고 첫 번째 매개변수 필드에 커서를 자동으로 놓습니다.

매개변수를 편집하려면 클릭하여 편집 가능한 텍스트 상자를 엽니다.

함수를 제거하려면 함수를 클릭한 다음 그 위에 나타나는 **X icon**을 클릭합니다.

[Image: graphite-functions-still.png](https://grafana.com/static/img/docs/graphite/graphite-functions-still.png)

`aliasByNode` 같은 일부 함수는 선택적인 두 번째 인수를 지원합니다. 이 인수를 추가하려면 인수 위로 마우스를 가져가면 대화 상자가 열립니다. 선택적인 두 번째 매개변수를 제거하려면 클릭하여 삭제합니다.

자세한 내용은 Graphite 문서의 [함수](https://graphite.readthedocs.io/en/latest/functions.html)를 참고하세요.

!!! warning

    일부 함수는 두 번째 인수를 받으며, 그 인수 자체가 시리즈를 반환하는 다른 함수일 수 있습니다. 함수인 두 번째 인수를 추가해야 하는 경우 함수를 직접 포함하는 대신 두 번째 쿼리의 시리즈 참조를 사용할 것을 권장합니다.

    현재 쿼리 편집기는 쿼리 빌더와 코드 편집기 사이를 전환할 때 두 번째 함수 인수의 구문 분석을 지원하지 않습니다.

### 레이블 정렬하기

같은 레이블이 여러 그래프에 나타나면 서로 다르게 정렬되고 다른 색상이 할당될 수 있습니다.

일관된 정렬과 색상을 보장하려면 `sortByName()` 함수를 사용하여 레이블을 알파벳순으로 정렬합니다.

### 테이블이나 차트의 메트릭 이름 수정하기

`aliasByNode()`나 `aliasSub()` 같은 `alias` 함수를 사용하여 Grafana 테이블이나 그래프의 메트릭 이름을 변경합니다.

### 데이터 포인트 통합하기

Grafana는 Graphite가 그래프의 픽셀 수보다 많은 데이터 포인트를 반환하지 않도록 모든 Graphite 메트릭을 통합합니다.
기본적으로 Grafana는 `avg` 함수를 사용하여 데이터 포인트를 통합합니다.
Graphite가 메트릭을 통합하는 방식을 제어하려면 Graphite `consolidateBy()` 함수를 사용합니다.

!!! note

    Grafana는 데이터가 계산된 후 클라이언트 측에서 `max`, `min`, `total` 같은 범례 요약 값을 계산합니다.
    사용한 통합 함수에 따라 이러한 값 중 한두 개만 동시에 정확할 수 있습니다.

### 시계열 결합하기

시계열을 결합하려면 **Functions** 목록에서 **Combine**을 클릭합니다.

### 태그로 데이터 선택하고 탐색하기

Graphite는 태그가 지정된 시리즈를 지원하므로 메트릭 경로만이 아니라 태그 키-값 쌍으로도 데이터를 필터링할 수 있습니다.

데이터를 탐색할 때 이전에 선택한 태그가 나머지 결과 집합을 필터링합니다.
데이터를 선택하려면 시계열을 필터링하는 태그 표현식(`=`, `!=`, `=~`, `!=~`)을 받는 `seriesByTag` 함수를 사용합니다.

태그를 선택하면 Grafana 쿼리 빌더가 이 작업을 자동으로 수행합니다.

!!! note

    정규식 검색은 카디널리티가 높은 태그에서 느릴 수 있으므로 먼저 다른 태그를 사용하여 범위를 줄이세요. 결과를 줄이려면 특정 이름이나 네임스페이스로 필터링하는 것부터 시작하세요.

## 중첩 쿼리

Grafana에서는 스프레드시트의 셀 참조와 비슷한 방식으로 쿼리 문자를 사용하여 한 쿼리에서 다른 쿼리를 참조할 수 있습니다.

예를 들어 두 번째 쿼리를 추가하고 쿼리 A의 결과를 기반으로 작성하려면 `#A`를 사용하여 참조할 수 있습니다.

이 방식을 사용하면 복합 쿼리나 중첩 쿼리를 작성하여 패널을 더 유연하고 관리하기 쉽게 만들 수 있습니다.

## 와일드카드를 사용하여 쿼리 수 줄이기

같은 그래프에 여러 시계열을 표시하려면 쿼리에 와일드카드를 사용하여 일치하는 모든 시리즈를 한 번에 반환합니다.

예를 들어 다양한 메트릭에 걸쳐 CPU 사용률을 모니터링하려면 `cpu.percent.*.g` 같은 단일 쿼리를 사용하여 일치하는 모든 시계열을 가져올 수 있습니다.
이 방식은 `cpu.percent.user.g`, `cpu.percent.system.g` 등 각 시리즈에 대해 별도의 쿼리를 작성하는 것보다 효율적입니다. 별도의 쿼리를 작성하면 데이터 소스에 여러 번 쿼리하게 됩니다.

## 쿼리 예제

다음 예제는 일반적인 쿼리 패턴을 보여 줍니다. 각 예제는 메트릭 경로를 하나 이상의 Graphite 함수와 결합합니다.

### 읽기 쉬운 범례를 위해 시리즈 이름 바꾸기

와일드카드 쿼리는 전체 메트릭 경로를 이름으로 가진 시리즈를 반환합니다. 대신 특정 경로 세그먼트를 표시하려면 `aliasByNode()`를 사용합니다. 다음 쿼리는 각 시리즈에 호스트 이름과 같은 두 번째 경로 노드로 레이블을 지정합니다.

```text
aliasByNode(servers.*.cpu.percent.user, 1)
```

### 여러 시리즈에 걸쳐 집계하기

집계 함수를 사용하여 일치하는 시리즈를 하나의 선으로 결합합니다. 다음 쿼리는 모든 호스트의 요청 수를 합산합니다.

```text
sumSeries(servers.*.requests.count)
```

합계 대신 평균, 최댓값, 최솟값을 원하면 `averageSeries()`, `maxSeries()`, `minSeries()`를 사용합니다.

### 카운터를 초당 비율로 변환하기

계속 증가하는 카운터에는 `perSecond()`를 사용하여 변화율을 그립니다.

```text
perSecond(servers.web01.nginx.requests.count)
```

### 시간 버킷으로 요약하기

`summarize()`를 사용하여 데이터를 고정된 간격으로 묶습니다. 막대 차트와 노이즈 감소에 유용합니다. 다음 쿼리는 5분 버킷으로 오류를 합산합니다.

```text
summarize(sumSeries(servers.*.errors.count), '5min', 'sum', false)
```

### 통합 제어하기

패널에 긴 시간 범위가 표시되면 Grafana는 포인트를 통합합니다. 피크가 평균화되어 사라지지 않도록 `consolidateBy()`를 사용하여 포인트가 결합되는 방식을 선택합니다.

```text
consolidateBy(servers.web01.response.max, 'max')
```

### 상위 시리즈 표시하기

필터 함수를 사용하여 큰 와일드카드 결과를 가장 중요한 시리즈로 줄입니다. 다음 쿼리는 최대 CPU가 가장 높은 호스트 다섯 개를 남깁니다.

```text
highestMax(servers.*.cpu.percent.user, 5)
```

### 태그로 시리즈 선택하기

`seriesByTag()`를 사용하여 메트릭 경로 대신 태그 표현식으로 데이터를 선택합니다.

```text
seriesByTag('name=requests.count', 'env=production')
```

### 다른 쿼리를 기반으로 작성하기

문자로 쿼리를 참조하여 결과를 재사용합니다. 쿼리 A가 호스트별 요청 수를 반환하면 쿼리 B가 이를 합산할 수 있습니다.

```text
sumSeries(#A)
```

## 어노테이션 적용하기

[어노테이션](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)은 그래프 위에 풍부한 이벤트 정보를 겹쳐 표시합니다. Graphite는 어노테이션을 쿼리하는 두 가지 방법으로 일반 메트릭 쿼리와 Graphite 이벤트 쿼리를 지원합니다.

두 모드에 대한 세부 정보, 예제 쿼리, Graphite에서 이벤트를 만드는 방법은 [Graphite 어노테이션](../annotations/index.md)을 참고하세요.

## Loki와의 통합

Explore에서 데이터 소스를 Loki로 변경하면 Graphite 쿼리가 자동으로 Loki 쿼리로 변환됩니다. Loki 레이블 이름과 값은 Graphite 데이터 소스 설정에 정의된 매핑 정보를 기반으로 추출됩니다. Grafana는 `seriesByTag()`로 태그를 사용하는 쿼리를 추가 설정 없이 자동으로 변환합니다.
