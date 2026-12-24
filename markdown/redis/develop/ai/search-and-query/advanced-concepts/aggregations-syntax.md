<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/aggregations-syntax/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# FT.AGGREGATE 연산 순서

FT.AGGREGATE 명령의 연산 순서

## 개요

[`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)는 인덱싱된 해시나 JSON 문서에 대해 고급 데이터 집계, 필터링, 정렬, 변환을 수행하는 강력한 Redis Search 명령입니다. 이 레퍼런스 페이지에서는 구문, 순서 규칙, 모범 사례를 체계적으로 나누어 설명합니다.

[주요 집계 페이지](aggregations.md)에는 `FT.AGGREGATE` 파이프라인이 어떻게 구성되는지 보여 주는 간단한 다이어그램이 있지만, 이것이 전부는 아닙니다. 예를 들어 단일 `GROUPBY` 절 아래에 여러 `REDUCE` 함수를 적용하여 더 복잡한 집계 파이프라인을 만들거나, 그룹화를 연쇄하고 추가 매핑 단계를 섞을 수 있습니다.

`GROUPBY` ... `REDUCE` ... `APPLY` ... `GROUPBY` ... `REDUCE`

## 구문과 표현식 순서

`FT.AGGREGATE` 명령은 파이프라인에서 여러 표현식을 처리합니다. 권장 순서는 다음과 같습니다.

1. `index` – 인덱스의 이름이며, 첫 번째 인수여야 합니다.
1. `query` – 쿼리이며, 두 번째 인수여야 합니다.
1. `FILTER` – 변환이나 집계 전에 원시 문서를 필터링합니다.
1. `LOAD` – 문서 필드를 로드합니다.
1. `APPLY` – 필드에 변환을 적용합니다.
1. `GROUPBY` – 특정 필드로 결과를 그룹화합니다.
1. `REDUCE` – 집계를 수행합니다. 예: `SUM`, `COUNT`, `AVG`.
1. `SORTBY` – 지정한 필드를 기준으로 결과를 정렬합니다.
1. `LIMIT` – 반환되는 결과 수를 제한합니다.
1. `DIALECT 2` - 쿼리 표현식에서 매개변수를 사용하는 것과 같은 더 포괄적인 쿼리 구문을 제공합니다.

다른 키워드는 이 페이지 끝부분에서 설명합니다.

## `@`를 사용하는 경우

다음과 같은 상황에서는 필드 이름의 시작 부분에 `@`를 추가해야 합니다.

- 문서에서 로드한 필드를 참조할 때. 다음 예제에서 `price`는 문서 필드이므로 앞에 `@`를 붙여야 합니다.

```sh
FT.AGGREGATE products "*"
  LOAD 1 @price
  APPLY "@price * 1.1" AS adjusted_price
  SORTBY 2 @adjusted_price DESC
  LIMIT 0 10

 1) (integer) 200
 2) 1) "price"
    2) "623"
    3) "adjusted_price"
    4) "685.3"
 3) 1) "price"
    2) "619.75"
    3) "adjusted_price"
    4) "681.725"
  .
  .
  .
```

- 문서에서 로드한 필드를 `FILTER` 절 안에서 참조할 때.

```sh
FT.AGGREGATE products "*"
  LOAD 1 @rating
  FILTER "@rating >= 4.5"
  LIMIT 0 10

 1) (integer) 5
 2) 1) "rating"
    2) "4.5"
 3) 1) "rating"
    2) "4.8"
 4) 1) "rating"
    2) "4.5"
  .
  .
  .
```

- `GROUPBY`나 `REDUCE` 절 안에서 필드를 참조할 때.

```sh
FT.AGGREGATE products "*"
  GROUPBY 1 @category
  REDUCE SUM 1 @price AS total_price
  LIMIT 0 10

1) (integer) 6
2) 1) "category"
   2) "Toys"
   3) "total_price"
   4) "9799.25"
3) 1) "category"
   2) "Electronics"
   3) "total_price"
   4) "10683.5"
4) 1) "category"
   2) "Apparel"
   3) "total_price"
   4) "10273.5"
  .
  .
  .
```

- `REDUCE`가 만든 필드를 `APPLY`나 `FILTER` 절에서 참조할 때.

```sh
FT.AGGREGATE products "*"
  GROUPBY 1 @category
  REDUCE SUM 1 @price AS total_price
  APPLY "@total_price * 1.2" AS boosted_price
  FILTER "@total_price > 1000"
  LIMIT 0 10

1) (integer) 6
2) 1) "category"
   2) "Toys"
   3) "total_price"
   4) "9799.25"
   5) "boosted_price"
   6) "11759.1"
3) 1) "category"
   2) "Electronics"
   3) "total_price"
   4) "10683.5"
   5) "boosted_price"
   6) "12820.2"
  .
  .
  .
```

- `APPLY`가 만든 필드를 다른 `APPLY`나 `FILTER` 절에서 참조할 때.

```sh
FT.AGGREGATE products "*"
  LOAD 2 @price @discount
  APPLY "@price - @discount" AS net_price
  APPLY "@net_price * 1.1" AS marked_up
  FILTER "@net_price > 200"
  LIMIT 0 10

1) (integer) 60
2) 1) "price"
   2) "220"
   3) "discount"
   4) "0"
   5) "net_price"
   6) "220"
   7) "marked_up"
   8) "242"
3) 1) "price"
   2) "223.25"
   3) "discount"
   4) "1.5"
   5) "net_price"
   6) "221.75"
   7) "marked_up"
   8) "243.925"
  .
  .
  .
```

- `APPLY`가 만든 필드를 `SORTBY` 절에서 참조할 때.

```sh
FT.AGGREGATE products "*"
  LOAD 2 @price @discount
  APPLY "@price - @discount" AS net_price
  SORTBY 2 @net_price DESC
  LIMIT 0 10

 1) (integer) 200
 2) 1) "price"
    2) "623"
    3) "discount"
    4) "6"
    5) "net_price"
    6) "617"
 3) 1) "price"
    2) "619.75"
    3) "discount"
    4) "4.5"
    5) "net_price"
    6) "615.25"
  .
  .
  .
```

## 여러 REDUCE 연산을 사용하는 GROUPBY

서로 다른 집계를 위해 `GROUPBY` 뒤에 여러 `REDUCE` 연산을 사용할 수 있습니다.

```sh
FT.AGGREGATE products "*"
  GROUPBY 1 @category
  REDUCE COUNT 0 AS product_count
  REDUCE SUM 1 @price AS total_price
  REDUCE AVG 1 @rating AS avg_rating
  SORTBY 2 @total_price DESC
  LIMIT 0 10

1) (integer) 6
2) 1) "category"
   2) "Groceries"
   3) "product_count"
   4) "44"
   5) "total_price"
   6) "13495.25"
   7) "avg_rating"
   8) "3.94090909091"
3) 1) "category"
   2) "Home"
   3) "product_count"
   4) "40"
   5) "total_price"
   6) "11026.75"
   7) "avg_rating"
   8) "3.78"
  .
  .
  .
```

## 여러 APPLY 연산 뒤의 GROUPBY와 REDUCE

`GROUPBY`와 `REDUCE` 앞뒤에서 다양한 방식으로 `APPLY`를 사용할 수 있습니다.

```sh
FT.AGGREGATE products "*"
  LOAD 3 @price @discount @quantity
  APPLY "@price - @discount" AS final_price
  APPLY "@final_price * @quantity" AS total_revenue
  GROUPBY 1 @category
  REDUCE SUM 1 @total_revenue AS total_category_revenue
  SORTBY 2 @total_category_revenue DESC
  LIMIT 0 10

1) (integer) 6
2) 1) "category"
   2) "Groceries"
   3) "total_category_revenue"
   4) "81373"
3) 1) "category"
   2) "Home"
   3) "total_category_revenue"
   4) "55797.5"
  .
  .
  .
```

## FILTER와 PARAMS

원하지 않는 레코드를 제거하려면 `FILTER`를, 매개변수화된 쿼리에 값을 전달하려면 `PARAMS`를 사용하세요.

```sh
FT.AGGREGATE products "*"
  LOAD 3 @price @rating @quantity
  FILTER "@price >= 500"
  FILTER "@rating >= 4.0"
  APPLY "@price * @quantity" AS total_value
  SORTBY 2 @total_value DESC
  LIMIT 0 10
  DIALECT 2

1) (integer) 200
 2) 1) "price"
    2) "606.75"
    3) "rating"
    4) "4.2"
    5) "quantity"
    6) "10"
    7) "total_value"
    8) "6067.5"
 3) 1) "price"
    2) "541.75"
    3) "rating"
    4) "4.5"
    5) "quantity"
    6) "10"
    7) "total_value"
    8) "5417.5"
  .
  .
  .
```

## GROUPBY/APPLY 전후의 FILTER 배치

- **GROUPBY 전:** 집계 전에 레코드를 제거합니다.
- **GROUPBY 후:** 집계된 결과를 기준으로 필터링합니다.

## GROUPBY/REDUCE 뒤의 LOAD

이는 허용되지 않으며 구문 오류가 발생합니다.

## 특정 매개변수의 배치 규칙

| 매개변수    | 배치                                                 |
|-----         |-----                                                      |
| `TIMEOUT`    | 어디에나 배치할 수 있습니다.                                   |
| `LIMIT`      | 끝에, `DIALECT` 앞에 있어야 합니다.                     |
| `WITHCURSOR` | 끝에, `DIALECT` 앞에 있어야 합니다.                     |
| `SCORER`     | 쿼리와 파이프라인 연산 사이에 배치해야 합니다. |
| `ADDSCORES`  | 쿼리와 파이프라인 연산 사이에 배치해야 합니다. |
| `DIALECT`    | 맨 끝에 있어야 합니다.                                       |

## LIMIT과 WITHCURSOR를 함께 사용하기

일반적으로 같은 쿼리에서 `LIMIT`과 `WITHCURSOR`를 함께 사용하지는 않지만, 필요하다면 그렇게 할 수 있습니다.
`LIMIT`은 이름에서 알 수 있듯이 주어진 쿼리에 대해 반환되는 총 결과 수를 제한합니다. `WITHCURSOR`는 결과를 `COUNT` 크기의 덩어리로 페이지를 나눕니다. 아래와 같이 [커서 API](aggregations.md#cursor-api)를 사용하여 더 많은 결과를 가져올 수 있습니다.

```sh
FT.AGGREGATE products "*"
  GROUPBY 1 @category
  REDUCE COUNT 0 AS product_count
  LIMIT 0 100
  WITHCURSOR COUNT 3

1) 1) (integer) 6
   2) 1) "category"
      2) "Toys"
      3) "product_count"
      4) "28"
   3) 1) "category"
      2) "Electronics"
      3) "product_count"
      4) "31"
   4) 1) "category"
      2) "Apparel"
      3) "product_count"
      4) "36"
2) (integer) 89400486
127.0.0.1:6379> FT.CURSOR READ products 89400486 COUNT 3
1) 1) (integer) 0
   2) 1) "category"
      2) "Home"
      3) "product_count"
      4) "40"
   3) 1) "category"
      2) "Groceries"
      3) "product_count"
      4) "44"
   4) 1) "category"
      2) "Books"
      3) "product_count"
      4) "21"
2) (integer) 89400486
  .
  .
  .
```

자세한 내용은 다음 자료를 참고하세요.

- [집계](aggregations.md) 설명 페이지
- [`FT.AGGREGATE` 명령 페이지](https://redis.io/docs/latest/commands/ft.aggregate/)
- [Redis Search 소스 코드](https://github.com/RediSearch/RediSearch/tree/master/src/aggregate)
