<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/aggregations/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 집계

그룹화, 프로젝션, 집계 함수

집계는 검색 쿼리의 결과를 처리하는 방법입니다. 집계를 사용하면 결과 데이터를 그룹화, 정렬, 변환하고 분석적 통찰을 추출할 수 있습니다. 다른 데이터베이스나 검색 엔진의 집계 쿼리와 마찬가지로 분석 보고서를 만들거나 [패싯 검색](https://en.wikipedia.org/wiki/Faceted_search) 방식의 쿼리를 수행하는 데 사용할 수 있습니다.

예를 들어 웹 서버의 로그를 인덱싱하면 시간, 국가 또는 다른 분류별로 고유 사용자 보고서를 만들 수 있습니다. 또는 오류, 경고 등에 대해 서로 다른 보고서를 만들 수 있습니다.

## 핵심 개념

집계 쿼리의 기본 아이디어는 다음과 같습니다.

- 처리하려는 레코드를 필터링하는 검색 쿼리를 수행합니다.
- 다음 연산의 시퀀스를 0개 이상 사용하여 결과를 변환하는 연산 파이프라인을 만듭니다.

    - **그룹화와 리듀스**: 결과의 필드로 그룹화하고 각 그룹에 리듀서 함수를 적용합니다.
    - **정렬**: 하나 이상의 필드를 기준으로 결과를 정렬합니다.
    - **변환 적용**: 파이프라인의 필드에 수학 함수와 문자열 함수를 적용하며, 선택적으로 새 필드를 만들거나 기존 필드를 바꿉니다.
    - **제한**: 결과가 어떻게 정렬되었는지와 관계없이 결과를 제한합니다.
    - **필터**: 결과의 값에 관한 조건자(predicate)를 기준으로 (쿼리 후) 결과를 필터링합니다.

파이프라인은 동적이고 재진입이 가능하며 모든 연산을 반복할 수 있습니다. 예를 들어 프로퍼티 X로 그룹화하고 상위 100개 결과를 그룹 크기로 정렬한 다음, 프로퍼티 Y로 그룹화하고 결과를 다른 프로퍼티로 정렬한 후 출력에 변환을 적용할 수 있습니다.

그림 1: 집계 파이프라인 예제

<img src="../../../../../../redis/img/develop_ai_search-and-query_img_pipeline.png" alt="Aggregation pipeline flow: Filter, Group, Apply, Sort, Apply, with a Reduce step attached to Group">

## 집계 요청 형식

집계 요청의 구문은 다음과 같이 정의됩니다.

```sql
FT.AGGREGATE
  {index_name:string}
  {query_string:string}
  [VERBATIM]
  [LOAD {nargs:integer} {property:string} ...]
  [GROUPBY
    {nargs:integer} {property:string} ...
    REDUCE
      {FUNC:string}
      {nargs:integer} {arg:string} ...
      [AS {name:string}]
    ...
  ] ...
  [SORTBY
    {nargs:integer} {string} ...
    [MAX {num:integer}] ...
  ] ...
  [APPLY
    {EXPR:string}
    AS {name:string}
  ] ...
  [FILTER {EXPR:string}] ...
  [LIMIT {offset:integer} {num:integer} ] ...
  [PARAMS {nargs} {name} {value} ... ]
```

### 매개변수 세부 정보

가변 개수의 인수를 받을 수 있는 매개변수는 `param {nargs} {property_1... property_N}` 형식으로 표현합니다. 매개변수의 첫 번째 인수는 매개변수 뒤에 오는 인수의 개수입니다. 이를 통해 Redis는 인수 중 하나가 다른 매개변수와 이름이 같을 때 파싱이 모호해지는 것을 피할 수 있습니다. 예를 들어 이름, 성, 국가로 정렬하려면 `SORTBY 6 firstName ASC lastName DESC country ASC`를 지정합니다.

- **index_name**: 쿼리를 실행할 대상 인덱스입니다.

- **query_string**: 문서를 가져오는 기본 필터링 쿼리입니다. 필터, 합집합, 부정, 선택 등을 포함하여 검색 쿼리와 완전히 같은 구문을 따릅니다.

- **LOAD {nargs} {property} ...** : 문서 HASH 객체에서 문서 필드를 로드합니다. 일반적으로 이는 피해야 합니다. 집계에 필요한 필드는 SORTABLE로(그리고 정규화를 피하려면 선택적으로 UNF로) 저장해야 하며, 그러면 집계 파이프라인에서 매우 낮은 지연 시간으로 사용할 수 있습니다. LOAD는 처리하는 레코드마다 Redis 키에 HMGET과 동등한 작업을 실행해야 하므로 집계 쿼리의 성능을 상당히 떨어뜨리며, 수백만 개의 키에 대해 실행하면 처리 시간이 매우 길어집니다.
    문서 ID는 `@__key`를 사용하여 로드할 수 있습니다.

- **GROUPBY {nargs} {property} ...** : 하나 이상의 프로퍼티를 기준으로 파이프라인의 결과를 그룹화합니다. 각 그룹에는 최소 하나의 리듀서, 즉 그룹 항목의 개수를 세거나 여러 집계 연산을 수행하여 그룹 항목을 처리하는 함수가 있어야 합니다(아래 참고).

- **REDUCE {func} {nargs} {arg} ... [AS {name}]**: 리듀스 함수를 사용하여 각 그룹의 일치하는 결과를 단일 레코드로 줄입니다. 예를 들어 COUNT는 그룹의 레코드 수를 셉니다. 사용할 수 있는 리듀서에 대한 자세한 내용은 아래의 리듀서 절을 참고하세요.

    리듀서는 선택적 인수 `AS {name}`을 사용하여 자체 프로퍼티 이름을 가질 수 있습니다. 이름을 지정하지 않으면 결과 이름은 리듀스 함수의 이름과 그룹 프로퍼티가 됩니다. 예를 들어 프로퍼티 `@foo`에 대한 COUNT_DISTINCT에 이름을 지정하지 않으면 결과 이름은 `count_distinct(@foo)`가 됩니다.

- **SORTBY {nargs} {property} {ASC|DESC} [MAX {num}]**: 프로퍼티 목록을 사용하여 SORTBY 지점까지의 파이프라인을 정렬합니다. 기본적으로 정렬은 오름차순이지만 프로퍼티마다 `ASC`나 `DESC `를 추가할 수 있습니다. `nargs`는 ASC와 DESC를 포함한 정렬 매개변수의 개수입니다. 예: `SORTBY 4 @foo ASC @bar DESC`.

    `MAX`는 가장 큰 n개의 요소에 대해서만 정렬하여 정렬을 최적화하는 데 사용합니다. `LIMIT`과 연결되어 있지는 않지만, 일반적인 쿼리에는 보통 `SORTBY … MAX`만 있으면 됩니다.

- **APPLY {expr} AS {name}**: 하나 이상의 프로퍼티에 일대일 변환을 적용하고, 결과를 파이프라인 아래쪽의 새 프로퍼티로 저장하거나 이 변환으로 기존 프로퍼티를 바꿉니다. `expr`은 숫자 프로퍼티에 산술 연산을 수행하는 표현식, 타입에 따라 프로퍼티에 적용할 수 있는 함수(아래 참고), 또는 이들의 임의 조합입니다. 예를 들어 `APPLY "sqrt(@foo)/log(@bar) + 5" AS baz`는 파이프라인의 레코드마다 이 표현식을 동적으로 평가하고, 결과를 baz라는 새 프로퍼티로 저장합니다. 이 프로퍼티는 파이프라인 아래쪽의 이후 APPLY / SORTBY / GROUPBY / REDUCE 연산에서 참조할 수 있습니다.

- **LIMIT {offset} {num}**. 인덱스 `offset`(0부터 시작)에서 시작하여 `num`개의 결과만 반환하도록 결과 수를 제한합니다. 위에서 언급했듯이 정렬 연산의 출력을 제한하기만 하려면 `SORTBY … MAX`를 사용하는 것이 훨씬 효율적입니다.

    그러나 정렬 없이 결과를 제한하거나, `SORTBY MAX`로 결정된 가장 큰 n개의 결과를 페이지로 나누는 데 limit을 사용할 수 있습니다. 예를 들어 상위 100개 결과 중 50-100번째 결과를 가져오는 것은 `SORTBY 1 @foo MAX 100 LIMIT 50 50`으로 표현하는 것이 가장 효율적입니다. SORTBY에서 MAX를 제거하면 파이프라인이 모든 레코드를 정렬한 다음 50-100번째 결과를 페이지로 나누게 됩니다.

- **FILTER {expr}**. 각 결과의 값에 관한 조건자 표현식을 사용하여 결과를 필터링합니다. 표현식은 쿼리 후에 적용되며 파이프라인의 현재 상태와 관련됩니다. 자세한 내용은 아래의 FILTER 표현식을 참고하세요.

- **PARAMS {nargs} {name} {value}**. 하나 이상의 값 매개변수를 정의합니다. 각 매개변수에는 이름과 값이 있습니다. 쿼리 문자열에서 `$` 뒤에 매개변수 이름을 붙여(예: `$user`) 매개변수를 참조할 수 있으며, 검색 쿼리에서 매개변수 이름에 대한 각 참조는 해당 매개변수 값으로 치환됩니다. 예를 들어 매개변수 정의가 `PARAMS 4 lon 29.69465 lat 34.95126`이면 표현식 `@loc:[$lon $lat 10 km]`은 `@loc:[29.69465 34.95126 10 km]`로 평가됩니다. `@loc` 같은 필드 이름처럼 구체적인 값이 허용되지 않는 곳에서는 쿼리 문자열에서 매개변수를 참조할 수 없습니다.
    *

## 예제

웹 사이트 방문 로그는 다음과 같은 모습일 수 있으며, 각 레코드에는 다음 필드/프로퍼티가 있습니다.

- **url**(텍스트, 정렬 가능)
- **timestamp**(숫자, 정렬 가능) - 방문 항목의 Unix 타임스탬프입니다.
- **country**(태그, 정렬 가능)
- **user_id**(텍스트, 정렬 가능, 인덱싱하지 않음)

### 예제 1: 시간별 고유 사용자, 시간순 정렬

첫 번째 단계는 인덱스 이름과 필터링 쿼리를 결정하는 것입니다. 필터 쿼리 `*`는 "모든 레코드 가져오기"를 의미합니다.

```
FT.AGGREGATE myIndex "*"
```

다음으로 결과를 시간별로 그룹화합니다. 데이터에는 방문 시각이 초 단위의 Unix 타임스탬프로 들어 있으므로 타임스탬프에서 시(hour) 구성 요소를 추출해야 합니다. 그러려면 타임스탬프에서 시보다 작은 정보를 제거하고 이를 새 프로퍼티 `hour`로 저장하는 APPLY 단계를 추가합니다.

```
FT.AGGREGATE myIndex "*"
  APPLY "@timestamp - (@timestamp % 3600)" AS hour
```

다음으로 결과를 시간별로 그룹화하고 각 시간의 고유한 사용자 ID 수를 셉니다. 이는 GROUPBY/REDUCE 단계로 수행합니다.

```
FT.AGGREGATE myIndex "*"
  APPLY "@timestamp - (@timestamp % 3600)" AS hour

  GROUPBY 1 @hour
    REDUCE COUNT_DISTINCT 1 @user_id AS num_users
```

다음으로 결과를 시간의 오름차순으로 정렬합니다.

```
FT.AGGREGATE myIndex "*"
  APPLY "@timestamp - (@timestamp % 3600)" AS hour

  GROUPBY 1 @hour
    REDUCE COUNT_DISTINCT 1 @user_id AS num_users

  SORTBY 2 @hour ASC
```

마지막 단계로 시간을 사람이 읽을 수 있는 타임스탬프 형식으로 만듭니다. 이는 Unix 타임스탬프의 형식을 지정하는 변환 함수 `timefmt`를 호출하여 수행합니다. 시스템의 `strftime` 함수에 전달할 형식을 지정할 수 있지만([문서 참고](https://pubs.opengroup.org/onlinepubs/9699919799/functions/strftime.html)), 지정하지 않으면 `strftime`에 `%FT%TZ`를 지정하는 것과 같습니다.

```
FT.AGGREGATE myIndex "*"
  APPLY "@timestamp - (@timestamp % 3600)" AS hour

  GROUPBY 1 @hour
    REDUCE COUNT_DISTINCT 1 @user_id AS num_users

  SORTBY 2 @hour ASC

  APPLY timefmt(@hour) AS hour
```

### 예제 2: 특정 URL의 방문을 일별, 국가별로 정렬하기

다음 예제는 URL로 필터링하고, 타임스탬프를 날짜 부분으로 변환하고, 날짜와 국가로 그룹화하여 그룹별 방문 수를 센 다음, 날짜의 오름차순과 국가의 내림차순으로 정렬합니다.

```
FT.AGGREGATE myIndex "@url:\"about.html\""
    APPLY "@timestamp - (@timestamp % 86400)" AS day
    GROUPBY 2 @day @country
        REDUCE count 0 AS num_visits
    SORTBY 4 @day ASC @country DESC
```

## GROUPBY 리듀서

`GROUPBY`는 SQL의 `GROUP BY` 절과 비슷하게 동작하며, 각 레코드의 하나 이상의 프로퍼티를 기준으로 결과의 그룹을 만듭니다. Redis는 각 그룹에 대해 그룹 키, 즉 그룹의 모든 레코드에 공통된 값과 0개 이상의 `REDUCE` 절의 결과를 반환합니다.

파이프라인의 각 `GROUPBY` 단계에는 0개 이상의 `REDUCE` 절이 함께 올 수 있습니다. 리듀서는 그룹의 각 레코드에 누적 함수를 적용하여 그룹을 나타내는 단일 레코드로 줄입니다. 처리가 완료되면 `GROUPBY` 단계 위쪽의 모든 레코드가 줄여진 레코드를 내보냅니다.

예를 들어 가장 단순한 리듀서는 각 그룹의 레코드 수를 세기만 하는 COUNT입니다.

하나의 `GROUPBY` 단계에 여러 `REDUCE` 절이 있으면 각 리듀서는 결과마다 독립적으로 동작하고 최종 출력을 한 번 기록합니다. 각 리듀서는 선택적 매개변수 `AS`로 결정되는 자체 별칭을 가질 수 있습니다. `AS`를 지정하지 않으면 별칭은 리듀스 함수와 그 매개변수입니다(예: `count_distinct(foo,bar)`).

### 지원되는 GROUPBY 리듀서

#### COUNT

**형식**

```
REDUCE COUNT 0
```

**설명**

각 그룹의 레코드 수를 셉니다.

#### COUNT_DISTINCT

**형식**

```
REDUCE COUNT_DISTINCT 1 {property}
```

**설명**

`property`의 고유한 값의 개수를 셉니다.

!!! note "참고"

    이 리듀서는 그룹마다 해시 집합을 만들고 각 레코드를 해시합니다. 그룹이 크면 메모리를 많이 사용할 수 있습니다.

#### COUNT_DISTINCTISH

**형식**

```
REDUCE COUNT_DISTINCTISH 1 {property}
```

**설명**

COUNT_DISTINCT와 같지만 정확한 개수 대신 근삿값을 제공하며, 큰 그룹에서 메모리와 CPU를 더 적게 사용합니다.

!!! note "참고"

    이 리듀서는 그룹마다 [HyperLogLog](https://en.wikipedia.org/wiki/HyperLogLog) 카운터를 사용하며, 오류율은 약 3%이고 그룹당 1024바이트의 일정한 공간을 사용합니다. 따라서 소수의 거대한 그룹에는 이상적이지만 다수의 작은 그룹에는 이상적이지 않습니다. 전자의 경우 COUNT_DISTINCT보다 한 자릿수 이상 빠르고 메모리를 훨씬 적게 사용할 수 있지만, 역시 모든 사용 사례에 맞는 것은 아닙니다.

#### SUM

**형식**

```
REDUCE SUM 1 {property}
```

**설명**

숫자이거나 숫자로 변환할 수 있는 값의 합을 반환합니다. 누락된 값과 숫자가 아닌 값은 무시됩니다. 그룹에 숫자로 변환할 수 있는 값이 없으면 `NaN`을 반환합니다.

#### MIN

**형식**

```
REDUCE MIN 1 {property}
```

**설명**

문자열, 숫자, NULL 중 무엇이든 프로퍼티의 최솟값을 반환합니다.

#### MAX

**형식**

```
REDUCE MAX 1 {property}
```

**설명**

문자열, 숫자, NULL 중 무엇이든 프로퍼티의 최댓값을 반환합니다.

#### AVG

**형식**

```
REDUCE AVG 1 {property}
```

**설명**

숫자이거나 숫자로 변환할 수 있는 값의 평균을 반환합니다. 누락된 값과 숫자가 아닌 값은 무시되며 개수에서 제외됩니다. 숫자로 변환할 수 있는 값이 없으면 `NaN`을 반환합니다.

#### STDDEV

**형식**

```
REDUCE STDDEV 1 {property}
```

**설명**

그룹에 있는 숫자 프로퍼티의 [표준 편차](https://en.wikipedia.org/wiki/Standard_deviation)를 반환합니다.

#### QUANTILE

**형식**

```
REDUCE QUANTILE 2 {property} {quantile}
```

**설명**

결과의 주어진 분위수에서 숫자 프로퍼티의 값을 반환합니다. 분위수는 0과 1 사이의 숫자로 표현합니다. 예를 들어 중앙값은 0.5 분위수로 표현할 수 있습니다(예: `REDUCE QUANTILE 2 @foo 0.5 AS median`).

여러 분위수가 필요하면 분위수마다 QUANTILE 리듀서를 반복하면 됩니다. 예: `REDUCE QUANTILE 2 @foo 0.5 AS median REDUCE QUANTILE 2 @foo 0.99 AS p99`.

#### TOLIST

**형식**

```
REDUCE TOLIST 1 {property}
```

**설명**

주어진 프로퍼티의 모든 고유한 값을 단일 배열로 병합합니다.

#### FIRST_VALUE

**형식**

```
REDUCE FIRST_VALUE {nargs} {property} [BY {property} [ASC|DESC]]
```

**설명**

그룹에서 주어진 프로퍼티의 첫 번째 값 또는 최상위 값을 반환하며, 선택적으로 다른 프로퍼티와 비교하여 결정합니다. 예를 들어 그룹에서 나이가 가장 많은 사용자의 이름을 추출할 수 있습니다.

```
REDUCE FIRST_VALUE 4 @name BY @age DESC
```

`BY`를 지정하지 않으면 그룹에서 처음 만난 값을 반환합니다.

같은 값으로 정렬한 그룹의 최상위 값이나 최하위 값을 얻으려면 `MIN/MAX` 리듀서를 사용하는 것이 더 좋지만, `REDUCE FIRST_VALUE 4 @foo BY @foo DESC`로도 같은 효과를 얻을 수 있습니다.

#### RANDOM_SAMPLE

**형식**

```
REDUCE RANDOM_SAMPLE {nargs} {property} {sample_size}
```

**설명**

주어진 크기로 그룹 요소에 대한 저수지 샘플링(reservoir sampling)을 수행하고, 균등한 분포로 샘플링된 항목의 배열을 반환합니다.

#### COLLECT

!!! note "참고"

    `COLLECT` 리듀서는 버전 8.8.0에서 도입되었습니다.

**형식**

```
REDUCE COLLECT {nargs}
    FIELDS ( * | {num_fields} {field_1} [{field_2} ...] )
    [DISTINCT]
    [SORTBY {nargs} {@field} [ASC|DESC] [{@field} [ASC|DESC] ...]]
    [LIMIT {offset} {count}]
  [AS {alias}]
```

**설명**

각 그룹 안의 문서를 키-값 맵의 배열로 수집하며, 현재 파이프라인에서 사용할 수 있는 모든 필드 또는 명시적인 필드 목록을 프로젝션합니다. 선택적으로 정렬, 제한, 중복 제거를 할 수 있습니다.

- `FIELDS *`는 현재 파이프라인 단계에서 사용할 수 있는 모든 문서 필드를 반환합니다. 이는 단계에 국한되므로 암시적 로드를 일으키지 않으며, 그룹화 키나 리듀서 별칭으로 보존되지 않은 이전 단계의 필드까지 거슬러 올라가지 않습니다.
- `FIELDS {num} {field_1} ...`은 특정 필드 목록을 프로젝션합니다. 문서 필드와 함께 특수 필드 `@__key`(문서 키)와 `@__score`(문서 점수)도 프로젝션할 수 있습니다.
- 문서에 없는 필드는 해당 항목에서 생략됩니다(NULL 자리 표시자가 없는 희소 출력).
- `DISTINCT`(선택 사항)는 프로젝션된 필드가 동일한 항목의 중복을 제거하고, 정렬 키에 따라 가장 좋은 대표 항목을 유지합니다. `DISTINCT`를 생략하면 중복을 포함한 모든 문서가 유지됩니다.
- `SORTBY`(선택 사항)는 각 그룹 안의 문서를 하나 이상의 필드로 `ASC`/`DESC` 정렬합니다.
- `LIMIT`(선택 사항)은 그룹당 반환되는 문서 수를 제한합니다. `offset`과 `count` 모두 [`search-max-aggregate-results`](../administration/configuration.md#search-max-aggregate-results)를 초과할 수 없습니다. 더 큰 값을 지정하면 `LIMIT offset exceeds maximum of <N>` 또는 `LIMIT count exceeds maximum of <N>` 오류가 반환됩니다.

수집된 각 항목은 키-값 맵으로 반환됩니다(표준 `FT.AGGREGATE` 결과 형식과 일치). `COLLECT` 출력은 별칭 아래에 중첩된 이러한 맵의 배열입니다. 예를 들면 다음과 같습니다.

```
"top_fruits" =>
    1) "__key"    => "doc_10"
       "__score"  => "0.95"
       "fruit"    => "apple"
       "color"    => "yellow"
       "sweetness"=> "6"
    2) "__key"    => "doc_1"
       "__score"  => "0.82"
       "fruit"    => "banana"
       "color"    => "yellow"
       "sweetness"=> "5"
```

예를 들어 영화를 장르별로 그룹화하고 그룹마다 평점의 내림차순으로 정렬된 상위 5개 영화를 수집하려면 다음과 같이 합니다.

```
FT.AGGREGATE idx:movies "*"
    LOAD *
    GROUPBY 1 @genre
      REDUCE COLLECT 10 FIELDS 1 * SORTBY 2 @rating DESC LIMIT 0 5 AS top_movies
    SORTBY 1 @genre LIMIT 0 50
```

## APPLY 표현식

`APPLY`는 각 레코드의 하나 이상의 프로퍼티에 일대일 변환을 수행합니다. 결과를 파이프라인 아래쪽의 새 프로퍼티로 저장하거나 이 변환으로 기존 프로퍼티를 바꿉니다.

변환은 산술 표현식과 내장 함수의 조합으로 표현합니다. 함수와 표현식의 평가는 재귀적으로 중첩되며 제한 없이 조합할 수 있습니다. 예를 들어 `sqrt(log(foo) * floor(@bar/baz)) + (3^@qaz % 6)` 또는 간단히 `@foo/@bar`로 쓸 수 있습니다.

예상 타입과 일치하지 않는 값에 표현식이나 함수를 적용하면 오류가 발생하지 않고 결과로 NULL 값이 설정됩니다.

APPLY 단계에는 `AS` 매개변수로 결정되는 명시적 별칭이 있어야 합니다.

### 표현식 안의 리터럴

- 숫자는 정수 또는 부동 소수점 숫자로 표현합니다(예: `2`, `3.141`, `-34`). `inf`와 `-inf`도 허용됩니다.
- 문자열은 작은따옴표나 큰따옴표로 묶습니다. 큰따옴표로 묶은 문자열 안에는 작은따옴표를 쓸 수 있으며 그 반대도 가능합니다. 구두점은 백슬래시로 이스케이프할 수 있습니다. 예: `"foo's bar"`, `'foo\'s bar'`, `"foo \"bar\""`.
- 연산자 우선순위의 모호함을 해소하기 위해 모든 리터럴이나 하위 표현식을 괄호로 감쌀 수 있습니다.

### 산술 연산

숫자 표현식과 프로퍼티에는 덧셈(`+`), 뺄셈(`-`), 곱셈(`*`), 나눗셈(`/`), 나머지(`%`), 거듭제곱(`^`)을 지원합니다. 비트 단위 논리 연산자는 지원하지 않습니다.

이 연산자는 숫자 값과 숫자 하위 표현식에만 적용된다는 점에 유의하세요. 예를 들어 문자열에 숫자를 곱하려고 하면 출력이 NULL이 됩니다.

### 필드 APPLY 함수 목록

| 함수 | 설명                                                  | 예            |
| -------- | ------------------------------------------------------------ | ------------------ |
| exists(s)| 문서에 필드가 존재하는지 확인합니다.                 | `exists(@field)`   |
| case(condition, if_true, if_false) | condition이 0이 아니면 if_true를, 그렇지 않으면 if_false를 반환합니다. | `case(exists(@foo), @foo, "no foo")` |

### 숫자 APPLY 함수 목록

| 함수 | 설명                                                  | 예            |
| -------- | ------------------------------------------------------------ | ------------------ |
| log(x)   | 숫자, 프로퍼티 또는 하위 표현식의 로그를 반환합니다  | `log(@foo)`        |
| abs(x)   | 숫자 표현식의 절댓값을 반환합니다           | `abs(@foo-@bar)`   |
| ceil(x)  | x보다 작지 않은 가장 작은 값으로 올림합니다                  | `ceil(@foo/3.14)`  |
| floor(x) | x보다 크지 않은 가장 큰 값으로 내림합니다                    | `floor(@foo/3.14)` |
| log2(x)  | 밑이 2인 x의 로그를 반환합니다                          | `log2(2^@foo)`     |
| exp(x)   | x의 지수를 반환합니다(예: `e^x`)                        | `exp(@foo)`        |
| sqrt(x)  | x의 제곱근을 반환합니다                                  | `sqrt(@foo)`       |

### 문자열 APPLY 함수 목록

| 함수                         |                                                              |                                                          |
| -------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| upper(s)                         | s를 대문자로 변환하여 반환합니다                         | `upper('hello world')`                                   |
| lower(s)                         | s를 소문자로 변환하여 반환합니다                         | `lower("HELLO WORLD")`                                   |
| startswith(s1,s2)                | s2가 s1의 접두사이면 `1`을, 그렇지 않으면 `0`을 반환합니다.         | `startswith(@field, "company")`                          |
| contains(s1,s2)                  | s1에서 s2가 나타나는 횟수를 반환하고, 없으면 `0`을 반환합니다. s2가 빈 문자열이면 `length(s1) + 1`을 반환합니다.  | `contains(@field, "pa")`                                 |
| strlen(s)                        | s의 길이를 반환합니다                                       | `strlen(@t)`                                             |
| substr(s, offset, count)         | s에서 *offset*부터 시작하여 *count*개의 문자를 가진 부분 문자열을 반환합니다. <br />offset이 음수이면 문자열 끝에서부터의 거리를 나타냅니다. <br />count가 -1이면 "offset에서 시작하는 문자열의 나머지"를 의미합니다. | `substr("hello", 0, 3)` <br> `substr("hello", -2, -1)`  |
| format( fmt, ...)                | `fmt` 뒤의 인수를 사용하여 문자열의 형식을 지정합니다. <br />현재 지원되는 형식 인수는 `%s`뿐이며 모든 타입의 인수에 적용됩니다. | `format("Hello, %s, you are %s years old", @name, @age)` |
| matched_terms([max_terms=100])   | 각 레코드에서 일치한 쿼리 용어를 (최대 100개까지) 리스트로 반환합니다. 제한을 지정하면 Redis는 쿼리 순서에 따라 처음 찾은 N개의 일치 항목을 반환합니다. | `matched_terms()`                                        |
| split(s, [sep=","], [strip=" "]) | 문자열 sep의 문자로 문자열을 나누고 strip의 문자를 제거합니다. s만 지정하면 쉼표로 나누고 공백을 제거합니다. 출력은 배열입니다. | split("foo,bar")                                         |

### 날짜/시간 APPLY 함수 목록

| 함수            | 설명                                                  |
| ------------------- | ------------------------------------------------------------ |
| timefmt(x, [fmt])      | 숫자 타임스탬프 값 x를 기반으로 형식이 지정된 시간 문자열을 반환합니다. <br /> 형식 옵션은 [strftime](https://pubs.opengroup.org/onlinepubs/9699919799/functions/strftime.html)을 참고하세요. <br />`fmt`를 지정하지 않으면 `%FT%TZ`와 같습니다. |
| parsetime(timesharing, [fmt]) | timefmt()의 반대로, 주어진 형식 문자열을 사용하여 시간 형식을 파싱합니다 |
| day(timestamp) | Unix 타임스탬프를 해당 날짜가 시작되는 자정(00:00)으로 내립니다. |
| hour(timestamp) | Unix 타임스탬프를 해당 시(hour)의 시작으로 내립니다. |
| minute(timestamp) | Unix 타임스탬프를 해당 분의 시작으로 내립니다. |
| month(timestamp) | Unix 타임스탬프를 해당 월의 시작으로 내립니다. |
| dayofweek(timestamp) | Unix 타임스탬프를 요일 번호로 변환합니다(일요일 = 0). |
| dayofmonth(timestamp) | Unix 타임스탬프를 월의 일 번호로 변환합니다(1 .. 31). |
| dayofyear(timestamp) | Unix 타임스탬프를 연의 일 번호로 변환합니다(0 .. 365). |
| year(timestamp) | Unix 타임스탬프를 해당 연도로 변환합니다(예: 2018). |
| monthofyear(timestamp) | Unix 타임스탬프를 해당 월로 변환합니다(0 .. 11). |

### 지리 APPLY 함수 목록

| 함수 | 설명                                                  | 예            |
| -------- | ------------------------------------------------------------ | ------------------ |
| geodistance(field,field)        | 미터 단위의 거리를 반환합니다.    | `geodistance(@field1,@field2)`       |
| geodistance(field,"lon,lat")    | 미터 단위의 거리를 반환합니다.    | `geodistance(@field,"1.2,-3.4")`     |
| geodistance(field,lon,lat)      | 미터 단위의 거리를 반환합니다.    | `geodistance(@field,1.2,-3.4)`       |
| geodistance("lon,lat",field)    | 미터 단위의 거리를 반환합니다.    | `geodistance("1.2,-3.4",@field)`     |
| geodistance("lon,lat","lon,lat")| 미터 단위의 거리를 반환합니다.    | `geodistance("1.2,-3.4","5.6,-7.8")` |
| geodistance("lon,lat",lon,lat)  | 미터 단위의 거리를 반환합니다.    | `geodistance("1.2,-3.4",5.6,-7.8)`   |
| geodistance(lon,lat,field)      | 미터 단위의 거리를 반환합니다.    | `geodistance(1.2,-3.4,@field)`       |
| geodistance(lon,lat,"lon,lat")  | 미터 단위의 거리를 반환합니다.    | `geodistance(1.2,-3.4,"5.6,-7.8")`   |
| geodistance(lon,lat,lon,lat)    | 미터 단위의 거리를 반환합니다.    | `geodistance(1.2,-3.4,5.6,-7.8)`     |

```
FT.AGGREGATE myIdx "*"  LOAD 1 location  APPLY "geodistance(@location,\"-1.1,2.2\")" AS dist
```

거리를 가져오려면 다음과 같이 합니다.

```
FT.AGGREGATE myIdx "*"  LOAD 1 location  APPLY "geodistance(@location,\"-1.1,2.2\")" AS dist
```

참고: 지리 필드는 `LOAD`를 사용하여 미리 로드해야 합니다.

결과를 거리로 정렬할 수도 있습니다.

```
FT.AGGREGATE idx "*" LOAD 1 @location FILTER "exists(@location)" APPLY "geodistance(@location,-117.824722,33.68590)" AS dist SORTBY 2 @dist DESC
```

참고: 누락된 위치가 없는지 확인하세요. 그렇지 않으면 SORTBY가 아무 결과도 반환하지 않습니다.
유효한 모든 위치에 대해 정렬하려면 FILTER를 사용하세요.

## FILTER 표현식

FILTER 표현식은 결과 집합의 값에 관한 조건자를 사용하여 결과를 필터링합니다.

FILTER 표현식은 쿼리 후에 평가되며 파이프라인의 현재 상태와 관련됩니다. 따라서 그룹 계산을 기준으로 결과를 가지치기하는 데 유용할 수 있습니다. 필터는 인덱싱되지 않으며 처리 속도를 높이지 않는다는 점에 유의하세요.

필터 표현식은 APPLY 표현식의 구문을 따르며, 여기에 조건 `==`, `!=`, `<`, `<=`, `>`, `>=`가 추가됩니다. 둘 이상의 조건자를 논리 AND(`&&`)와 OR(`||`)로 결합할 수 있습니다. 단일 조건자는 NOT 접두사(`!`)로 부정할 수 있습니다.

예를 들어 사용자 이름이 'foo'이고 나이가 20 미만인 모든 결과를 필터링하는 것은 다음과 같이 표현합니다.

```
FT.AGGREGATE
  ...
  FILTER "@name=='foo' && @age < 20"
  ...
```

여러 필터 단계를 추가할 수 있지만, 파이프라인의 같은 단계에서는 여러 조건자를 하나의 필터 단계로 결합하는 것이 더 효율적입니다.

## 커서 API

```
FT.AGGREGATE ... WITHCURSOR [COUNT {read size} MAXIDLE {idle timeout}]
FT.CURSOR READ {idx} {cid} [COUNT {read size}]
FT.CURSOR DEL {idx} {cid}
```

[`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)에 `WITHCURSOR` 키워드를 지정하여 커서를 사용할 수 있습니다. 커서를 사용하면 응답의 일부만 소비하고 필요할 때 추가 결과를 가져올 수 있습니다. 쿼리가 한 번만 실행되고 그 상태가 서버에 저장되므로 오프셋과 함께 `LIMIT`을 사용하는 것보다 훨씬 빠릅니다.

커서를 사용하려면 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)에 `WITHCURSOR` 키워드를 지정하세요. 예를 들면 다음과 같습니다.

```
FT.AGGREGATE idx * WITHCURSOR
```

이 명령은 요소가 두 개인 배열을 응답으로 반환합니다. 첫 번째 요소는 실제 (부분) 결과이고, 두 번째 요소는 커서 ID입니다. 그런 다음 커서 ID가 0이 될 때까지 커서 ID를 [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/)에 반복해서 전달할 수 있으며, 0이 되면 모든 결과가 반환된 것입니다.

기존 커서에서 읽으려면 [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/)를 사용하세요. 예를 들면 다음과 같습니다.

```
FT.CURSOR READ idx 342459320
```

`342459320`이 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/) 요청에서 반환된 커서 ID라고 가정하면, 의사 코드 예제는 다음과 같습니다.

```
response, cursor = FT.AGGREGATE "idx" "redis" "WITHCURSOR";
while (1) {
  processResponse(response)
  if (!cursor) {
    break;
  }
  response, cursor = FT.CURSOR read "idx" cursor
}
```

커서가 0이더라도 부분 결과가 반환될 수 있다는 점에 유의하세요.

### 커서 설정

#### 읽기 크기

`COUNT` 매개변수를 사용하여 커서로 가져올 때마다 읽을 행의 수를 제어할 수 있습니다. 이 매개변수는 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)(`WITHCURSOR` 바로 뒤)와 [`FT.CURSOR READ`](https://redis.io/docs/latest/commands/ft.cursor-read/) 모두에서 지정할 수 있습니다.

다음 예제는 한 번에 10개의 행을 읽습니다.

```
FT.AGGREGATE idx query WITHCURSOR COUNT 10
```

`CURSOR READ`에도 `COUNT`를 지정하여 이 설정을 재정의할 수 있습니다. 다음 예제는 최대 50개의 결과를 반환합니다.

```
FT.CURSOR READ idx 342459320 COUNT 50
```

기본 읽기 크기는 1000입니다.

#### 타임아웃과 제한

커서는 서버에서 메모리를 차지하는 상태 저장 리소스이므로 수명이 제한됩니다. 고아가 되거나 오래된 커서에 대비하기 위해 커서에는 유휴 타임아웃 값이 있습니다. 유휴 타임아웃 전에 커서에서 아무 활동도 일어나지 않으면 커서가 삭제됩니다. `CURSOR READ`로 커서를 읽을 때마다 유휴 타이머가 0으로 재설정됩니다.

기본 유휴 타임아웃은 300000밀리초(300초)입니다. 커서를 만들 때 `MAXIDLE` 키워드를 사용하여 유휴 타임아웃을 수정할 수 있습니다. 값은 기본값인 300초를 초과할 수 없다는 점에 유의하세요.

예를 들어 제한을 10초로 설정하려면 다음과 같이 합니다.

```
FT.AGGREGATE idx query WITHCURSOR MAXIDLE 10000
```

커서의 수명 동안 CURSOR READ는 더 새로운 업데이트를 제외한 결과를 반환할 수 있습니다.

또한 커서의 수명 동안 부하 재분배 작업(예: Atomic Slot Migration)이 발생하면 일부 결과가 누락될 수 있다는 점에 유의하세요. Redis Software 배포에서는 이러한 작업이 사용자의 개입 없이 내부에서 일어날 수 있습니다.

### 그 밖의 커서 명령

`CURSOR DEL` 명령을 사용하여 커서를 명시적으로 삭제할 수 있습니다. 예를 들면 다음과 같습니다.

```
FT.CURSOR DEL idx 342459320
```

모든 결과가 반환되었거나 타임아웃된 커서는 자동으로 삭제된다는 점에 유의하세요.

`FT.CURSOR GC idx 0` 명령을 사용하여 모든 유휴 커서를 한꺼번에 강제로 제거할 수 있습니다.
기본적으로 Redis는 지연 제한(lazy throttled) 방식의 가비지 컬렉션을 사용하며, 500번의 작업마다 또는 1초마다 중 더 늦은 시점에 유휴 커서를 수집합니다.
