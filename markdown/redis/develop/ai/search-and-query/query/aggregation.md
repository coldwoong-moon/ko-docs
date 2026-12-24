<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/aggregation/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 집계 쿼리

쿼리 결과를 그룹화하고 집계하기

집계 쿼리를 사용하면 다음 작업을 수행할 수 있습니다.

- 간단한 매핑 함수를 적용합니다.
- 필드 값을 기준으로 데이터를 그룹화합니다.
- 그룹화된 데이터에 집계 함수를 적용합니다.

이 문서에서는 [FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/) 명령의 기본 사용법을 설명합니다. 자세한 내용은 [명령 명세](https://redis.io/docs/latest/commands/ft.aggregate/)와 [집계 레퍼런스 문서](../advanced-concepts/aggregations.md)를 참고하세요.

이 문서의 예제에서는 다음 필드가 있는 스키마를 사용합니다.

| 필드 이름 | 필드 타입 |
| ---------- | ---------- |
| `condition` | `TAG` |
| `price` | `NUMERIC` |

## 간단한 매핑

`APPLY` 절을 사용하면 쿼리 표현식에 따라 반환된 결과 집합에 간단한 매핑 함수를 적용할 수 있습니다.

```
FT.AGGREGATE index "query_expr" LOAD n "field_1" .. "field_n" APPLY "function_expr" AS "result_field"
```

쿼리 구문에 대한 더 자세한 설명은 다음과 같습니다.

1. **쿼리 표현식**: [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 명령에서 사용하는 것과 같은 쿼리 표현식을 사용할 수 있습니다. `query_expr`을 이 [쿼리 주제](index.md)의 문서에서 설명한 어떤 표현식으로든 바꿀 수 있습니다. 벡터 검색 쿼리는 예외입니다. 벡터 검색을 집계 쿼리와 결합할 수는 없습니다.
2. **로드된 필드**: 필드 값이 아직 집계 파이프라인에 로드되지 않았다면 `LOAD` 절로 강제로 존재하게 할 수 있습니다. 이 절은 필드의 개수(`n`)와 그 뒤에 오는 필드 이름(`"field_1" .. "field_n"`)을 받습니다.
3. **매핑 함수**: 이 매핑 함수는 필드 값에 대해 동작합니다. 함수 표현식 안에서 특정 필드는 `@field_name`으로 참조합니다. 결과는 `result_field`로 반환됩니다.

다음 예제는 새 자전거의 할인 가격을 계산하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    FT.AGGREGATE idx:bicycle "@condition:{new}" LOAD 2 "__key" "price" APPLY "@price - (@price * 0.1)" AS "discounted"
    ```

=== "Python"

    ```python
    search = Search(r, index_name="idx:bicycle")
    aggregate_request = AggregateRequest(query='@condition:{new}') \
        .load('__key', 'price') \
        .apply(discounted='@price - (@price * 0.1)')
    res = search.aggregate(aggregate_request)
    print(len(res.rows)) # >>> 5
    print(res.rows) # >>> [['__key', 'bicycle:0', ...
    #[['__key', 'bicycle:0', 'price', '270', 'discounted', '243'],
    # ['__key', 'bicycle:5', 'price', '810', 'discounted', '729'],
    # ['__key', 'bicycle:6', 'price', '2300', 'discounted', '2070'],
    # ['__key', 'bicycle:7', 'price', '430', 'discounted', '387'],
    # ['__key', 'bicycle:8', 'price', '1200', 'discounted', '1080']]
    ```

기초: 파생 값을 계산해야 할 때 APPLY로 매핑 함수를 적용하여 필드 값 변환하기

`__key` 필드는 내장 필드입니다.

이 쿼리의 출력은 다음과 같습니다.

```
1) "1"
2) 1) "__key"
   1) "bicycle:0"
   2) "price"
   3) "270"
   4) "discounted"
   5) "243"
3) 1) "__key"
   1) "bicycle:5"
   2) "price"
   3) "810"
   4) "discounted"
   5) "729"
4) 1) "__key"
   1) "bicycle:6"
   2) "price"
   3) "2300"
   4) "discounted"
   5) "2070"
...
```

## 집계를 사용한 그룹화

이전 예제에서는 데이터를 그룹화하지 않았습니다. 하나 이상의 기준에 따라 다음과 같이 데이터를 그룹화하고 집계할 수 있습니다.

```
FT.AGGREGATE index "query_expr" ...  GROUPBY n "field_1" .. "field_n" REDUCE AGG_FUNC m "@field_param_1" .. "@field_param_m" AS "aggregated_result_field"
```

추가된 구성 요소에 대한 설명은 다음과 같습니다.

1. **그룹화**: 하나 이상의 필드로 그룹화할 수 있습니다. 그러면 필드 값의 각 순서 있는 시퀀스가 하나의 그룹을 정의합니다. 이전의 `APPLY ... AS`에서 나온 값으로 그룹화할 수도 있습니다.
2. **집계**: `AGG_FUNC`를 지원되는 집계 함수 중 하나(예: `SUM` 또는 `COUNT`)로 바꿔야 합니다. 전체 함수 목록은 [집계 레퍼런스 문서](../advanced-concepts/aggregations.md)에서 볼 수 있습니다. `aggregated_result_field`는 원하는 값으로 바꾸세요.

다음 쿼리는 `condition` 필드로 그룹화하고, 앞서 도출한 `price_category`를 기준으로 리듀스를 적용하는 방법을 보여 줍니다. 표현식 `@price<1000`에 따라 자전거의 가격이 1000 USD보다 낮으면 가격 카테고리가 `1`이 됩니다. 그렇지 않으면 가격 카테고리가 `0`이 됩니다. 출력은 가격 카테고리별로 그룹화한 저렴한 자전거의 수입니다.

=== "redis-cli"

    ```text
    FT.AGGREGATE idx:bicycle "*" LOAD 1 price APPLY "@price<1000" AS price_category GROUPBY 1 @condition REDUCE SUM 1 "@price_category" AS "num_affordable"
    ```

=== "Python"

    ```python
    search = Search(r, index_name="idx:bicycle")
    aggregate_request = AggregateRequest(query='*') \
        .load('price') \
        .apply(price_category='@price<1000') \
        .group_by('@condition', reducers.sum('@price_category').alias('num_affordable'))
    res = search.aggregate(aggregate_request)
    print(len(res.rows)) # >>> 3
    print(res.rows) # >>>
    #[['condition', 'refurbished', 'num_affordable', '1'],
    # ['condition', 'used', 'num_affordable', '1'],
    # ['condition', 'new', 'num_affordable', '3']]
    ```

집계를 사용한 그룹화: 그룹별로 데이터를 요약해야 할 때 GROUPBY를 REDUCE와 함께 사용하여 필드 값으로 결과를 그룹화하고 집계 함수 적용하기

```
1) "3"
2) 1) "condition"
   1) "refurbished"
   2) "num_affordable"
   3) "1"
3) 1) "condition"
   1) "used"
   2) "num_affordable"
   3) "1"
4) 1) "condition"
   1) "new"
   2) "num_affordable"
   3) "3"
```

!!! note "참고"

    [FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/)로 더 복잡한 집계 파이프라인을 만들 수도 있습니다. 하나의 `GROUPBY` 절 아래에 여러 리듀스 함수를 적용할 수 있습니다. 또한 그룹화를 연쇄하고 추가 매핑 단계를 섞을 수도 있습니다(예: `GROUPBY ... REDUCE ... APPLY ... GROUPBY ... REDUCE`).

## 그룹화 없이 집계하기

`GROUPBY` 절 밖에서는 집계 함수를 사용할 수 없지만, 모든 문서를 아우르는 단일 그룹에서 집계가 일어나도록 파이프라인을 구성할 수 있습니다. 문서에 공통 속성이 없다면 추가 `APPLY` 단계로 속성을 더할 수 있습니다.

다음은 각 문서에 타입 속성 `bicycle`을 추가한 다음 해당 타입의 모든 문서 수를 세는 예제입니다.

=== "redis-cli"

    ```text
    FT.AGGREGATE idx:bicycle "*" APPLY "'bicycle'" AS type GROUPBY 1 @type REDUCE COUNT 0 AS num_total
    ```

=== "Python"

    ```python
    search = Search(r, index_name="idx:bicycle")
    aggregate_request = AggregateRequest(query='*') \
        .apply(type="'bicycle'") \
        .group_by('@type', reducers.count().alias('num_total'))
    res = search.aggregate(aggregate_request)
    print(len(res.rows)) # >>> 1
    print(res.rows) # >>> [['type', 'bicycle', 'num_total', '10']]
    ```

그룹화 없이 집계하기: 하나의 집계 결과가 필요할 때 APPLY로 더미 그룹화 필드를 만들어 모든 문서에 걸쳐 집계하기

결과는 다음과 같습니다.

```
1) "1"
2) 1) "type"
   1) "bicycle"
   2) "num_total"
   3) "10"
```

## 집계 없이 그룹화하기

때로는 수학적 집계 함수를 적용하지 않고 데이터를 그룹화해야 합니다. 그룹화된 값 목록이 필요하다면 `TOLIST` 함수가 유용합니다.

다음 예제는 모든 자전거를 `condition`으로 그룹화하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    FT.AGGREGATE idx:bicycle "*" LOAD 1 "__key" GROUPBY 1 "@condition" REDUCE TOLIST 1 "__key" AS bicycles
    ```

=== "Python"

    ```python
    search = Search(r, index_name="idx:bicycle")
    aggregate_request = AggregateRequest(query='*') \
        .load('__key') \
        .group_by('@condition', reducers.tolist('__key').alias('bicycles'))
    res = search.aggregate(aggregate_request)
    print(len(res.rows)) # >>> 3
    print(res.rows) # >>>
    #[['condition', 'refurbished', 'bicycles', ['bicycle:9']],
    # ['condition', 'used', 'bicycles', ['bicycle:1', 'bicycle:2', 'bicycle:3', 'bicycle:4']],
    # ['condition', 'new', 'bicycles', ['bicycle:5', 'bicycle:6', 'bicycle:7', 'bicycle:0', 'bicycle:8']]]
    ```

집계 없이 그룹화하기: 결과를 카테고리별로 정리해야 할 때 TOLIST를 사용하여 수학 함수를 적용하지 않고 그룹화된 값 모으기

이 쿼리의 출력은 다음과 같습니다.

```
1) "3"
2) 1) "condition"
   1) "refurbished"
   2) "bicycles"
   3) 1) "bicycle:9"
3) 1) "condition"
   1) "used"
   2) "bicycles"
   3) 1) "bicycle:1"
      1) "bicycle:2"
      2) "bicycle:3"
      3) "bicycle:4"
4) 1) "condition"
   1) "new"
   2) "bicycles"
   3) 1) "bicycle:0"
      1) "bicycle:5"
      2) "bicycle:6"
      3) "bicycle:8"
      4) "bicycle:7"
```
