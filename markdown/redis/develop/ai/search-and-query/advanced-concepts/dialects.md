<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/dialects/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 방언

쿼리 방언을 사용하는 방법을 알아봅니다

Redis Open Source는 현재 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/), [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/) 및 기타 Redis Search 명령에 사용할 수 있는 네 가지 쿼리 방언을 지원합니다.
방언을 사용하면 쿼리 API를 점진적으로 개선하여, 기존 애플리케이션의 API를 깨뜨리지 않으면서 새로운 사용 사례를 지원하는 혁신적인 동작과 새 기능을 도입할 수 있습니다.

!!! note "참고"

    방언 1, 3, 4는 Redis Open Source의 Redis 8에서 사용 중단되었습니다. 그러나 DIALECT 1은 여전히 기본값입니다.

## `DIALECT 1`(사용 중단됨)

방언 버전 1은 검색 및 쿼리의 첫 릴리스부터 버전 [2.4](https://github.com/RediSearch/RediSearch/releases/tag/v2.4.3)에서 방언 버전 2가 도입될 때까지 기본 쿼리 구문 방언이었습니다.
이 방언은 지금도 기본 방언입니다. 기본 방언을 바꾸는 방법은 아래를 참고하세요.

## `DIALECT 2`

방언 버전 2는 이전 버전의 Redis에서 발견된 쿼리 파서의 불일치를 해결하기 위해 [2.4](https://github.com/RediSearch/RediSearch/releases/tag/v2.4.3) 릴리스에서 도입되었습니다. 방언 버전 1은 여전히 기본 방언입니다. 방언 버전 2를 사용하려면 쿼리 명령에 `DIALECT 2`를 덧붙이세요.
벡터 검색 지원도 2.4 릴리스에서 도입되었으며 `DIALECT 2`가 필요합니다. 자세한 내용은 [여기](../query/vector-search.md)를 참고하세요.
`FT.SEARCH ... DIALECT 2`

특정 조건에서 일부 쿼리 파싱 규칙이 원래 의도한 대로 동작하지 않는다는 것이 확인되었습니다.
특히 아래 연산자를 포함하는 일부 쿼리는 예기치 않은 결과를 반환할 수 있었습니다.

1. AND, 즉 교집합을 의미하는 여러 단어로 된 구문
1. `"..."`(정확), `~`(선택), `-`(부정), `%`(퍼지)
1. OR, 즉 합집합을 의미하는 `|`(파이프) 문자로 구분된 단어
1. 와일드카드 문자

방언 1을 사용하던 기존 쿼리가 다음 범주 중 하나에 해당하면 방언 2에서 다르게 동작할 수 있습니다.

1. 쿼리에 필드 수정자와 그 뒤에 오는 여러 단어가 있는 경우. 다음 샘플 쿼리를 살펴보세요.

    `@name:James Brown`

    여기서는 필드 수정자 `@name` 뒤에 두 단어 `James`와 `Brown`이 옵니다.

    `DIALECT 1`에서 이 쿼리는 `@name` 필드에서 `James Brown`을 찾는 것으로 해석됩니다.
    `DIALECT 2`에서 이 쿼리는 `@name` 필드에서 `James`를 찾고 모든 텍스트 필드에서 `Brown`을 찾는 것으로 해석됩니다. 즉 `(@name:James) Brown`으로 해석됩니다.
    `DIALECT 2`에서 방언 1의 동작을 얻으려면 쿼리를 `@name:(James Brown)`으로 업데이트하면 됩니다.

1. 쿼리에 `"..."`, `~`, `-`, `%`를 사용하는 경우. 부정이 있는 간단한 쿼리를 살펴보세요.

    `-hello world`

    `DIALECT 1`에서 이 쿼리는 `hello`를 포함하지 않고 `world`도 포함하지 않는 모든 필드의 값을 찾는 것으로 해석되며, 이는 `-(hello world)` 또는 `-hello -world`와 같습니다.
    `DIALECT 2`에서 이 쿼리는 `-hello`와 `world`로 해석됩니다(`hello`만 부정됩니다).
    `DIALECT 2`에서 방언 1의 동작을 얻으려면 쿼리를 `-(hello world)`로 업데이트하면 됩니다.

1. 쿼리에 `|`를 사용하는 경우. 다음 간단한 쿼리를 살펴보세요.

    `hello world | "goodbye" moon`

    `DIALECT 1`에서 이 쿼리는 `(hello world | "goodbye") moon`을 검색하는 것으로 해석됩니다.
    `DIALECT 2`에서 이 쿼리는 `hello world` 또는 `"goodbye" moon`을 검색하는 것으로 해석됩니다.

1. 쿼리에 와일드카드 패턴을 사용하는 경우. 다음 간단한 쿼리를 살펴보세요.

    `"w'foo*bar?'"`

    위에서 보듯이 `w` 패턴을 담으려면 큰따옴표를 사용해야 합니다.

`DIALECT 2`를 사용하면 불용어가 있더라도 태그 쿼리에서 이스케이프하지 않은 공백을 사용할 수 있습니다.

!!! note "참고"

    벡터 검색에는 `DIALECT 2`가 필요합니다.

`DIALECT 2` 기능은 2.10 릴리스에서 향상되었습니다.
`NUMERIC` 필드에 대한 새로운 비교 연산자 지원이 도입되었습니다.

- `==`(같음).

    `FT.SEARCH idx "@numeric==3456" DIALECT 2`

    그리고

    `FT.SEARCH idx "@numeric:[3456]" DIALECT 2`

- `!=`(같지 않음).

    `FT.SEARCH idx "@numeric!=3456" DIALECT 2`

- `>`(보다 큼).

    `FT.SEARCH idx "@numeric>3456" DIALECT 2`

- `>=`(크거나 같음).

    `FT.SEARCH idx "@numeric>=3456" DIALECT 2`

- `<`(보다 작음).

    `FT.SEARCH idx "@numeric<3456" DIALECT 2`

- `<=`(작거나 같음).

    `FT.SEARCH idx "@numeric<=3456" DIALECT 2`

방언 버전 2의 개선 사항에는 논리 연산을 위한 단순화된 구문도 도입되었습니다.

- `|`(또는).

    `FT.SEARCH idx "@tag:{3d3586fe-0416-4572-8ce1 | 3d3586fe-0416-6758-4ri8}" DIALECT 2`

    이는 다음과 같습니다.

    `FT.SEARCH idx "(@tag:{3d3586fe-0416-4572-8ce1} | @tag{3d3586fe-0416-6758-4ri8})" DIALECT 2`

- `<space>`(그리고).

    `FT.SEARCH idx "(@tag:{3d3586fe-0416-4572-8ce1} @tag{3d3586fe-0416-6758-4ri8})" DIALECT 2`

- `-`(부정).

    `FT.SEARCH idx "(@tag:{3d3586fe-0416-4572-8ce1} -@tag{3d3586fe-0416-6758-4ri8})" DIALECT 2`

- `~`(선택/근접).

    `FT.SEARCH idx "(@tag:{3d3586fe-0416-4572-8ce1} ~@tag{3d3586fe-0416-6758-4ri8})" DIALECT 2`

## `DIALECT 3`(사용 중단됨)

방언 버전 3은 [2.6](https://github.com/RediSearch/RediSearch/releases/tag/v2.6.3) 릴리스에서 도입되었습니다. 이 버전에서는 배열이나 여러 스칼라 값을 가리키는 [JSONPath](../../../data-types/json/path.md)로 정의된 모든 속성 타입([TEXT](../indexing/index.md#index-json-arrays-as-text), [TAG](../indexing/index.md#index-json-arrays-as-tag), [NUMERIC](../indexing/index.md#index-json-arrays-as-numeric), [GEO](../indexing/index.md), [VECTOR](../indexing/index.md#index-json-arrays-as-vector))에 대해 다중 값 인덱싱과 속성 쿼리 지원이 도입되었습니다. [GEOSHAPE](../query/geo-spatial.md) 쿼리 지원도 이 버전에서 도입되었습니다.

방언 버전 2와 버전 3의 주된 차이는 다중 값 속성에 대해 스칼라가 아니라 JSON이 반환된다는 점입니다. [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 명령 끝에 `DIALECT 3`을 지정하는 것 외에 다른 구문 변경은 없습니다. 방언 버전 1은 여전히 기본 방언입니다. 방언 버전 3을 사용하려면 쿼리 명령에 `DIALECT 3`을 덧붙이세요.

`FT.SEARCH ... DIALECT 3`

**예제**

샘플 JSON은 다음과 같습니다.

```
{
  "id": 123,
  "underlyings": [
    {
      "currency": "USD",
      "spot": 99,
      "underlier": "AAPL UW"
    },
    {
      "currency": "USD",
      "spot": 100,
      "underlier": "NFLX UW"
    }
  ]
}
```

인덱스를 만듭니다.

```
FT.CREATE js_idx ON JSON PREFIX 1 js: SCHEMA $.underlyings[*].underlier AS und TAG
```

이제 `DIALECT 3`을 사용하거나 사용하지 않고 검색합니다.

- 방언 1(기본값) 사용:

    ```
    ft.search js_idx * return 1 und
      1) (integer) 1
      2) "js:1"
      3) 1) "und"
         2) "AAPL UW"
    ```

    예상되는 두 요소 중 첫 번째 요소만 반환됩니다.

- 방언 3 사용:

    ```
    ft.search js_idx * return 1 und DIALECT 3
        1) (integer) 1
        2) "js:1"
        3) 1) "und"
           2) "[\"AAPL UW\",\"NFLX UW\"]"
    ```

    두 요소가 모두 반환됩니다.

## `DIALECT 4`(사용 중단됨)

방언 버전 4는 [2.8](https://github.com/RediSearch/RediSearch/releases/tag/v2.8.4) 릴리스에서 도입되었습니다. [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)와 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)의 정렬 연산에 대한 성능 최적화를 도입합니다. [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 명령 끝에 `DIALECT 4`를 지정하는 것 외에 다른 구문 변경은 없습니다. 방언 버전 1은 여전히 기본 방언입니다. 방언 버전 4를 사용하려면 쿼리 명령에 `DIALECT 4`를 덧붙이세요.

`FT.SEARCH ... DIALECT 4`

방언 버전 4는 네 가지 서로 다른 시나리오에서 성능을 개선합니다.

1. **정렬기 건너뛰기(Skip sorter)** - 수행할 정렬이 없을 때 적용됩니다. 요청한 결과의 `LIMIT`에 도달하면 쿼리를 반환할 수 있습니다.
1. **부분 범위(Partial range)** - 숫자 필드에 `SORTBY`가 있고, 필터가 없거나 같은 숫자 필드로 필터링할 때 적용됩니다. 이러한 쿼리는 요청한 결과의 `LIMIT`을 충족할 만큼 큰 범위를 반복합니다.
1. **하이브리드(Hybrid)** - 숫자 필드에 `SORTBY`가 있고 추가로 숫자가 아닌 다른 필터가 있을 때 적용됩니다. 일부 결과가 필터링되어 지정한 `LIMIT`을 충족하기에 범위가 너무 작아질 수 있습니다. 이러한 경우 반복자를 되감고, 요청한 `LIMIT`까지 결과를 수집하기 위해 추가로 반복합니다.
1. **최적화 없음(No optimization)** - 점수나 숫자가 아닌 필드로 정렬하면 모든 결과를 가져와 그 값을 검색 매개변수와 비교하는 것 외에 다른 방법이 없습니다.

FT.SEARCH나 FT.AGGREGATE와 함께 사용할 때는 `DIALECT 4` 대신 `WITHOUTCOUNT`를 사용할 수도 있습니다.

## `FT.EXPLAINCLI`로 방언 비교하기

[`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/) 명령은 쿼리의 내부 동작을 들여다볼 수 있게 해 주는 강력한 도구입니다. 쿼리의 시작부터 끝까지의 여정을 자세히 보여 주는 로드맵과 같습니다.

[`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/)를 실행하면 복잡한 쿼리의 실행 계획을 나타내는 배열이 반환됩니다. 이 계획은 Redis가 쿼리를 어떻게 해석하고 결과를 어떻게 가져올 계획인지 단계별로 안내합니다. 과정의 이면을 보여 주어 검색 엔진이 어떻게 동작하는지 이해할 수 있게 합니다.

[`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/)는 `DIALECT` 인수를 받으므로 서로 다른 방언 버전으로 쿼리를 실행하고 결과 쿼리 계획을 비교할 수 있습니다.

[`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/)를 사용하려면 인덱스와 쿼리 조건자를 제공해야 합니다. 인덱스는 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)로 만든 인덱스의 이름이고, 쿼리 조건자는 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)나 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/)에 보낼 때와 같습니다.

다음은 [`FT.EXPLAINCLI`](https://redis.io/docs/latest/commands/ft.explaincli/)를 사용하여 방언 버전 1과 2의 차이를 이해하는 예제입니다.

토큰 `hello`와 `world`의 교집합에 대한 부정은 다음과 같습니다.

```
FT.EXPLAINCLI idx:dialects "-hello world" DIALECT 1
1) NOT {
2)   INTERSECT {
3)     hello
4)     world
5)   }
6) }
7)
```

토큰 `hello`의 부정과 토큰 `world`의 교집합은 다음과 같습니다.

```
FT.EXPLAINCLI idx:dialects "-hello world" DIALECT 2
 1) INTERSECT {
 2)   NOT {
 3)     hello
 4)   }
 5)   UNION {
 6)     world
 7)     +world(expanded)
 8)   }
 9) }
10) 
```

`DIALECT 1`과 같은 결과는 다음과 같습니다.

```
FT.EXPLAINCLI idx:dialects "-(hello world)" DIALECT 2
1) NOT {
2)   INTERSECT {
3)     hello
4)     world
5)   }
6) }
7) 
```

!!! note "참고"

    [`FT.EXPLAIN`](https://redis.io/docs/latest/commands/ft.explain/)은 쿼리를 실행하지 않습니다. 계획을 설명하기만 합니다. 이는 Redis Search가 쿼리를 어떻게 해석하는지 이해하는 방법이며, 검색을 최적화하려고 할 때 매우 유용할 수 있습니다.

## 기본 방언 바꾸기

기본 방언은 `DIALECT 1`입니다. 이를 바꾸려면 RediSearch 모듈을 로드할 때 `DEFAULT_DIALECT` 매개변수를 사용하면 됩니다.

```
$ redis-server --loadmodule ./redisearch.so DEFAULT_DIALECT 2
```

이미 실행 중인 서버에서 `FT.CONFIG` 명령을 사용하여 쿼리 방언을 바꿀 수도 있습니다.

```
FT.CONFIG SET DEFAULT_DIALECT 2
```
