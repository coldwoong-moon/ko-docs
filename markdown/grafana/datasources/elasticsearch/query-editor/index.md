<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 쿼리 편집기

Grafana는 Elasticsearch용 쿼리 편집기를 제공합니다. Elasticsearch 쿼리는 Lucene 형식입니다.
쿼리 구문에 대한 자세한 내용은 [Lucene 쿼리 구문](https://www.elastic.co/guide/en/kibana/current/lucene-query.html)과 [쿼리 문자열 구문](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html#query-string-syntax)을 참고하세요.

!!! note

    Lucene 쿼리를 작성할 때는 대문자 불리언 연산자 `AND`, `OR`, `NOT`을 사용해야 합니다. Lucene 쿼리 구문은 이러한 연산자의 소문자 버전을 지원하지 않습니다.

[Image: Elasticsearch 쿼리 편집기](https://grafana.com/static/img/docs/elasticsearch/elastic-query-editor-10.1.png)

모든 쿼리 편집기에 공통된 옵션과 함수를 포함하여 Grafana에서 데이터 소스를 쿼리하는 것에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 집계 유형

Elasticsearch는 집계를 세 가지 범주로 그룹화합니다.

- **버킷** - 버킷 집계는 메트릭을 계산하지 않고, 필드 값, 범위, 기타 다양한 기준에 따라 문서의 버킷을 만듭니다. 추가 정보는 [버킷 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket.html)를 참고하세요. 쿼리 빌더에서 메트릭 쿼리를 만들 때 `Group by` 아래에서 버킷 집계를 사용합니다.

- **메트릭** - 메트릭 집계는 합계, 평균, 최솟값 등의 계산을 수행합니다. 단일 값이거나 다중 값일 수 있습니다. 추가 정보는 [메트릭 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics.html)를 참고하세요. 쿼리 빌더의 메트릭 쿼리 유형에서 메트릭 집계를 사용합니다.

- **파이프라인** - 파이프라인 집계는 문서나 필드가 아니라 다른 집계의 출력에 대해 작동합니다. 추가 정보는 [파이프라인 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline.html)를 참고하세요.

## 쿼리 유형 선택하기

Elasticsearch 쿼리 빌더로 만들 수 있는 쿼리에는 두 가지 유형이 있습니다. 각 유형은 아래에서 자세히 설명합니다.

**Preserve query** 토글을 사용하면 **Metrics**, **Logs**, **Raw Data**, **Raw Document** 간에 전환할 때 Lucene 쿼리를 유지할 수 있습니다. 토글이 꺼져 있으면(새 쿼리의 기본값) 쿼리 유형을 전환할 때 Lucene 쿼리가 지워집니다. Grafana는 새 쿼리를 위해 마지막 Preserve query 선택을 브라우저에 기억합니다.

### 메트릭 쿼리 유형

메트릭 쿼리는 데이터를 집계하고 개수, 최솟값, 최댓값 등의 계산을 생성합니다. 메트릭 상자를 클릭하면 드롭다운 메뉴에서 옵션을 볼 수 있습니다. 기본값은 `count`입니다.

- **Alias** - 별칭은 마지막 그룹이 `date histogram`인 **시계열 쿼리**에만 적용됩니다. 다른 유형의 쿼리에서는 무시됩니다.

- **Metric** - 메트릭 집계에는 다음이 포함됩니다.
    - count - [Value count 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-valuecount-aggregation.html)를 참고하세요
    - average - [Avg 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-avg-aggregation.html)를 참고하세요
    - sum - [Sum 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-sum-aggregation.html)를 참고하세요
    - max - [Max 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-max-aggregation.html)를 참고하세요
    - min - [Min 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-min-aggregation.html)를 참고하세요
    - extended stats - [Extended stats 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-extendedstats-aggregation.html)를 참고하세요
    - percentiles - [Percentiles 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-percentile-aggregation.html)를 참고하세요
    - unique count - [Cardinality 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-cardinality-aggregation.html)를 참고하세요
    - top metrics - [Top metrics 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-top-metrics.html)를 참고하세요
    - rate - [Rate 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-metrics-rate-aggregation.html)를 참고하세요

- **형제 버킷 집계** - 이러한 메트릭은 각 시간 버킷 내에서 그룹별 내부 통계에 대한 외부 통계를 계산합니다. 예를 들어 내부 **Max**가 있는 **Sum Bucket**은 호스트 전체의 최댓값 합계를 생성합니다. 다음 옵션을 사용할 수 있습니다.
    - Sum Bucket - [Sum bucket 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-sum-bucket-aggregation.html)를 참고하세요
    - Max Bucket - [Max bucket 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-max-bucket-aggregation.html)를 참고하세요
    - Min Bucket - [Min bucket 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-min-bucket-aggregation.html)를 참고하세요
    - Average Bucket - [Avg bucket 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-avg-bucket-aggregation.html)를 참고하세요

- **파이프라인 집계** - 파이프라인 집계는 문서가 아니라 다른 집계의 출력에 대해 작동합니다. 다음 파이프라인 집계를 사용할 수 있습니다.
    - moving function - 집계된 값의 슬라이딩 윈도를 기반으로 값을 계산합니다. [Moving function 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-movfn-aggregation.html)를 참고하세요.
    - derivative - 메트릭의 도함수를 계산합니다. [Derivative 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-derivative-aggregation.html)를 참고하세요.
    - cumulative sum - 메트릭의 누적 합계를 계산합니다. [Cumulative sum 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-cumulative-sum-aggregation.html)를 참고하세요.
    - serial difference - 시계열의 값 간 차이를 계산합니다. [Serial differencing 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-serialdiff-aggregation.html)를 참고하세요.
    - bucket script - 다른 집계의 메트릭 값에 대해 스크립트를 실행합니다. [Bucket script 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-pipeline-bucket-script-aggregation.html)를 참고하세요.

Elasticsearch 쿼리 편집기를 사용할 때 여러 메트릭을 선택하고 여러 용어나 필터로 그룹화할 수 있습니다.

오른쪽의 **+ sign**을 사용하여 쿼리에 여러 메트릭을 추가합니다. 메트릭을 숨기려면 **Metric** 옆의 **눈 아이콘**을, 메트릭을 제거하려면 **휴지통 아이콘**을 클릭합니다.

- **Group by 옵션** - Elasticsearch 쿼리를 구성할 때 여러 Group by 옵션을 만들 수 있습니다. Date histogram이 기본 옵션입니다. 드롭다운 메뉴에서 다음 옵션을 사용할 수 있습니다.
    - terms - [Terms 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-terms-aggregation.html)를 참고하세요.
    - filter - [Filter 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-filter-aggregation.html)를 참고하세요.
    - `geo hash grid` - [`geohash_grid` 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-geohashgrid-aggregation.html)를 참고하세요.
    - date histogram - 시계열 쿼리용입니다. [Date histogram 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-datehistogram-aggregation.html)를 참고하세요.
    - histogram - 빈도 분포를 나타냅니다. [Histogram 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-histogram-aggregation.html)를 참고하세요.
    - nested(실험적) - [Nested 집계](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-nested-aggregation.html)를 참고하세요.

각 Group by 옵션에는 쿼리를 더 좁히기 위한 서로 다른 하위 옵션이 있습니다.

다음 옵션은 **date histogram** 버킷 집계 옵션에만 해당합니다.

- **Time field** - 시간 기반 쿼리에 사용되는 필드입니다. 데이터 소스를 설정할 때 [Elasticsearch 세부 정보](../configure/index.md#elasticsearch-details) 아래의 **Time field name** 설정에서 기본값을 설정할 수 있습니다. 기본값은 `@timestamp`입니다.
- **Interval** - 데이터를 그룹화하는 시간 간격입니다. 드롭다운 메뉴에서 선택하거나 `30d`(30일) 같은 사용자 지정 간격을 입력합니다. 기본값은 `Auto`입니다.
- **Min doc count** - 버킷을 포함하는 데 필요한 최소 문서 수입니다. 기본값은 `0`입니다.
- **Trim edges** - 시간 범위의 가장자리에 있는 부분 버킷을 제거합니다. 기본값은 `0`입니다.
- **Offset** - 지정한 기간만큼 각 버킷의 시작을 이동합니다. 양수(`+`) 또는 음수(`-`) 값을 사용합니다. 예: `1h`, `5s`, `1d`.
- **Timezone** - 날짜 계산에 사용하는 시간대입니다. 기본값은 `Coordinated Universal Time`입니다.

**terms** 버킷 집계 옵션에 대해 다음 옵션을 설정합니다.

- **Order** - 데이터의 순서를 설정합니다. 옵션은 `top` 또는 `bottom.`입니다.
- **Size** - 문서 수 또는 데이터세트의 크기를 제한합니다. 사용자 지정 숫자나 `no limit`를 설정할 수 있습니다.
- **Min doc count** - 쿼리에 포함할 최소 데이터 양입니다. 기본값은 `0`입니다.
- **Order by** - `term value`, `doc count` 또는 `count`로 용어를 정렬합니다.
- **Missing** - 값이 누락된 문서를 어떻게 취급할지 정의합니다. 누락된 값은 기본적으로 무시되지만 값이 있는 것처럼 취급할 수 있습니다. 자세한 내용은 Elasticsearch 문서의 [누락된 값](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-terms-aggregation.html#_missing_value_5)을 참고하세요.

**filters** 버킷 집계 옵션에 대해 다음 옵션을 설정합니다.

- **Query** - 문서(데이터) 버킷을 만들 쿼리를 지정합니다. 예: `hostname:"hostname1"`, `product:"widget5"`. 임의 개수의 문자와 일치시키려면 \* 와일드카드를 사용합니다.
- **Label** - 버킷에 레이블이나 이름을 추가합니다.

**`geo hash grid`** 버킷 집계 옵션에 대해 다음 옵션을 설정합니다.

- **Precision** - `geo hash`의 문자 수를 지정합니다.

**histogram** 버킷 집계 옵션에 대해 다음 옵션을 설정합니다.

- **Interval** - 값을 버킷으로 그룹화하는 숫자 간격입니다.
- **Min doc count** - 버킷을 포함하는 데 필요한 최소 문서 수입니다. 기본값은 `0`입니다.

**nested** Group by 옵션은 현재 실험적이며, 필드를 선택한 다음 해당 필드에 특정한 설정을 선택할 수 있습니다.

여러 Group by 옵션을 추가하려면 **+ sign**을 클릭합니다. 데이터는 순서대로(first by, then by) 그룹화됩니다.

[Image: Group by 옵션](https://grafana.com/static/img/docs/elasticsearch/group-by-then-by-10.2.png)

### 로그 쿼리 유형

로그 쿼리는 Elasticsearch 로그 데이터를 분석합니다. 다음 옵션을 설정할 수 있습니다.

- **Logs Options/Limit** - 분석할 로그 수를 제한합니다. 기본값은 `500`입니다.

## 쿼리 옵션

쿼리 편집기에서 **Options** 섹션을 열어 쿼리 수준 설정을 구성합니다.

- **Limit** 또는 **Size** - Logs 및 Raw Data 쿼리의 경우 반환할 최대 문서 수를 설정합니다. 기본값은 `500`입니다.
- **Include runtime fields** - 활성화하면 인덱스 매핑에 정의된 런타임 필드가 응답에 포함됩니다. 이 옵션은 Builder 모드에서 사용할 수 있습니다.

## 원시 쿼리 편집기

원시 쿼리 편집기를 사용하면 네이티브 [Elasticsearch Query DSL](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html)로 Elasticsearch 쿼리를 작성할 수 있습니다.

### Builder 모드와 Code 모드 간에 전환하기

원시 쿼리 편집기에 접근하려면 쿼리 편집기 오른쪽 위 모서리에 있는 **Code** 토글을 클릭합니다. **Builder** 모드와 **Code** 모드 간에 전환할 수 있습니다.

- **Builder** - 드롭다운 메뉴와 양식이 있는 시각적 쿼리 빌더
- **Code** - 원시 Elasticsearch DSL 쿼리를 작성하기 위한 JSON 편집기

### 원시 DSL 쿼리 작성하기

Code 모드에서는 완전한 Elasticsearch 쿼리 DSL을 JSON 형식으로 작성할 수 있습니다. 편집기는 다음을 제공합니다.

- JSON용 **구문 강조**
- **자동 서식 지정** - **Format** 버튼을 클릭하거나 `Shift+Alt+F`를 눌러 쿼리의 서식을 지정합니다
- **키보드 단축키** - `Ctrl+Enter`(Mac에서는 `Cmd+Enter`)를 눌러 쿼리를 실행합니다
- **실시간 유효성 검사** - 유효하지 않은 JSON이 오류 메시지와 함께 강조 표시됩니다

### 시간 범위 처리

대시보드에서 시간 범위로 필터링하려면 원시 DSL에서 `$__from`과 `$__to` 매크로를 사용해야 합니다.

`@timestamp` 필드를 사용하여 대시보드 시간 범위를 적용하는 쿼리 예제는 다음과 같습니다.

```json
{
  "query": {
    "bool": {
      "must": [
        {
          "range": {
            "@timestamp": {
              "gte": "$__from",
              "lte": "$__to",
              "format": "epoch_millis"
            }
          }
        }
      ]
    }
  }
}
```

### 지원되는 쿼리 유형

원시 쿼리 편집기는 모든 쿼리 유형을 지원합니다.

- **메트릭 쿼리**는 집계가 있는 시계열 데이터를 쿼리하는 데 사용됩니다. 쿼리 파서는 DSL에서 버킷 및 메트릭 집계를 자동으로 추출하여 응답 처리에 사용합니다.
- **로그 쿼리**는 로그 데이터를 쿼리하는 데 사용됩니다.

## ES|QL 쿼리 편집기

ES|QL 쿼리 편집기를 사용하면 파이프 기반 쿼리 언어인 [ES|QL(Elasticsearch Query Language)](https://www.elastic.co/docs/reference/query-languages/esql)을 사용하여 Elasticsearch를 쿼리할 수 있습니다. 빌더 UI의 집계 설정에 의존하는 Lucene 쿼리와 달리 ES|QL을 사용하면 필터링, 집계, 변환을 단일 쿼리 문자열로 표현할 수 있습니다.

ES|QL 구문과 개념에 대한 소개는 Elasticsearch 문서의 [ES|QL 쿼리 시작하기](https://www.elastic.co/docs/reference/query-languages/esql/esql-getting-started)를 참고하세요.

ES|QL 쿼리에 시간 필터가 포함되어 있지 않으면 Grafana는 대시보드나 Explore 시간 선택기를 기준으로 시간 범위 필터를 자동으로 추가합니다.

### 인덱스 선택

편집기가 인덱스 선택을 처리하는 방식은 데이터 소스 설정에 따라 다릅니다.

- **인덱스 이름이 설정되지 않은 경우:** ES|QL 쿼리에서 직접 `FROM` 명령을 사용하여 쿼리할 인덱스를 지정합니다. 이렇게 하면 인덱스마다 별도의 데이터 소스를 만들지 않고도 모든 인덱스를 쿼리할 수 있습니다.
- **인덱스 이름이 설정된 경우:** ES|QL 필드가 포커스를 받으면 편집기가 자동으로 ` FROM $__index`를 삽입합니다. 필요하면 이를 재정의하고 다른 인덱스를 쿼리할 수 있습니다.

### 편집기 기능

ES|QL 코드 편집기는 다음을 제공합니다.

- **코드 제안** - ES|QL 명령과 함수의 자동 완성
- **오류 강조** - 구문 오류가 편집기에 강조 표시되고 Elasticsearch의 오류 메시지가 직접 표시됩니다
- **구문 강조** - 가독성을 위해 ES|QL 키워드, 연산자, 값이 색상으로 구분됩니다

### 쿼리 예제

다음 예제는 일반적인 ES|QL 쿼리 패턴을 보여 줍니다.

#### 기본 집계

필드별로 그룹화하여 문서 수를 셉니다.

```esql
FROM logs-*
| STATS count = COUNT(*) BY host.name
| SORT count DESC
| LIMIT 10
```

#### 시간에 따라 필터링하고 집계하기

필드 값으로 필터링하고 시간 간격에 걸쳐 평균을 계산합니다.

```esql
FROM metrics-*
| WHERE service.name == "api-gateway"
| STATS avg_duration = AVG(transaction.duration.us) BY @timestamp = BUCKET(@timestamp, 1 minute)
| SORT @timestamp
```

#### 로그 메시지 검색하기

로그 데이터에서 특정 패턴을 검색합니다.

```esql
FROM logs-*
| WHERE message LIKE "*error*" AND log.level == "ERROR"
| KEEP @timestamp, message, host.name, log.level
| SORT @timestamp DESC
| LIMIT 100
```

#### PromQL 메트릭 쿼리

**Metrics** 쿼리 유형을 선택하면 ES|QL은 `PROMQL` 소스 명령도 받습니다. Grafana는 ES|QL `STATS` 쿼리와 같은 방식으로 응답을 시계열 프레임으로 처리합니다. `PROMQL`은 쿼리의 첫 번째 명령이어야 합니다(앞에 오는 주석은 허용됩니다).

```esql
PROMQL index=metrics-* step=1m avg(metrics.system.cpu.logical.count)
```

### ES|QL에 대해 자세히 알아보기

ES|QL 구문, 명령, 함수에 대한 자세한 내용은 다음 Elasticsearch 문서를 참고하세요.

- [ES|QL 레퍼런스](https://www.elastic.co/docs/reference/query-languages/esql) - ES|QL 쿼리 언어 개요
- [ES|QL 명령](https://www.elastic.co/docs/reference/query-languages/esql/commands) - 소스 및 처리 명령(`FROM`, `WHERE`, `STATS`, `EVAL`, `KEEP`, `SORT`, `LIMIT` 등)
- [ES|QL 함수와 연산자](https://www.elastic.co/docs/reference/query-languages/esql/functions-operators) - 집계, 수학, 문자열, 날짜 및 기타 함수
- [ES|QL 구문](https://www.elastic.co/docs/reference/query-languages/esql/esql-syntax) - 식별자, 리터럴, 연산자, 특수 문자

## 템플릿 변수 사용하기

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

`terms` 쿼리에는 기본적으로 결과 500개 제한이 있습니다. 사용자 지정 제한을 설정하려면 쿼리에서 `size` 프로퍼티를 설정합니다.
