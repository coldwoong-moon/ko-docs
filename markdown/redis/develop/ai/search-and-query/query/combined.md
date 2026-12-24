<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/combined/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 결합 쿼리

쿼리 표현식 결합하기

결합 쿼리는 다음과 같은 여러 쿼리 타입의 조합입니다.

- [정확한 일치](exact-match.md)
- [범위](range.md)
- [전문](full-text.md)
- [지리 공간](geo-spatial.md)
- [벡터 검색](vector-search.md)

논리 쿼리 연산자를 사용하여 숫자, 태그, 텍스트 필드의 쿼리 표현식을 결합할 수 있습니다. 벡터 필드에서는 KNN 쿼리를 사전 필터와 결합할 수 있습니다.

!!! note "참고"

    연산자는 사용하는 쿼리 방언에 따라 조금 다르게 해석됩니다. 기본 방언은 `DIALECT 1`입니다. 방언 버전을 바꾸는 방법은 [이 문서](../administration/configuration.md#search-default-dialect)를 참고하세요. 이 문서에서는 쿼리 방언의 두 번째 버전인 `DIALECT 2`를 사용하며, 예제를 명확히 하기 위해 추가 괄호(`(...)`)를 사용합니다. 자세한 내용은 [쿼리 구문 문서](../advanced-concepts/query_syntax.md)에서 볼 수 있습니다.

이 문서의 예제에서는 다음 스키마를 사용합니다.

| 필드 이름    | 필드 타입   |
| -----------   | ----------   |
| `description` | `TEXT`       |
| `condition`   | `TAG`        |
| `price`       | `NUMERIC`    |
| `vector`      | `VECTOR`     |

## AND

이항 연산자 ` `(공백)은 둘 이상의 표현식 결과의 교집합을 구하는 데 사용합니다.

```
FT.SEARCH index "(expr1) (expr2)"
```

특정 텍스트 필드 안의 여러 값을 기준으로 교집합을 구하려면 다음과 같은 단순화된 표기를 사용해야 합니다.

```
FT.SEARCH index "@text_field:( value1 value2 ... )"
```

다음 예제는 새 상태이고 가격 범위가 500 USD에서 1000 USD인 자전거를 찾는 쿼리를 보여 줍니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@price:[500 1000] @condition:{new}"
    ```

=== "Python"

    ```python
    q = Query("@price:[500 1000] @condition:{new}")
    res = index.search(q)
    print(res.total) # >>> 1
    ```

AND 연산자: 여러 필터로 결과를 좁혀야 할 때 공백으로 여러 쿼리 표현식을 결합하여 모든 기준과 일치하는 문서 찾기

어린이용 자전거에도 관심이 있을 수 있습니다. 아래 쿼리는 전문 검색을 이전 쿼리의 기준과 결합하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "kids (@price:[500 1000] @condition:{used})"
    ```

=== "Python"

    ```python
    q = Query("kids @price:[500 1000] @condition:{used}")
    res = index.search(q)
    print(res.total) # >>> 1
    ```

전문 검색과 AND: 특정 텍스트가 있고 필드 값이 일치하는 문서를 찾아야 할 때 AND로 전문 검색을 구조화된 쿼리와 결합하기

## OR

이항 연산자 `|`(세로 막대)를 사용하여 합집합을 구할 수 있습니다.

```
FT.SEARCH index "(expr1) | (expr2)"
```

!!! note "참고"

    방언 버전 2를 사용할 때 논리 `AND`는 `OR`보다 우선합니다. 표현식 `expr1 expr2 | expr3 expr4`는 `(expr1 expr2) | (expr3 expr4)`를 의미합니다. 쿼리 방언 버전 1은 다르게 동작합니다. 순서를 명확히 하려면 쿼리 문자열에 괄호를 사용하는 것이 좋습니다.

단일 태그 필드나 텍스트 필드 안의 여러 값을 기준으로 합집합을 구하려면 다음과 같은 단순화된 표기를 사용해야 합니다.

```
FT.SEARCH index "@text_field:( value1 | value2 | ... )"
```

```
FT.SEARCH index "@tag_field:{ value1 | value2 | ... }"
```

다음 쿼리는 'kids' 또는 'small'이라는 단어가 포함된 중고 자전거를 찾는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "(kids | small) @condition:{used}"
    ```

=== "Python"

    ```python
    q = Query("(kids | small) @condition:{used}")
    res = index.search(q)
    print(res.total) # >>> 2
    ```

OR 연산자: 대안으로 결과를 넓혀야 할 때 파이프 연산자로 여러 표현식을 결합하여 어느 한 기준과 일치하는 문서 찾기

이전 쿼리는 모든 텍스트 필드에서 검색합니다. 다음 예제는 검색을 설명 필드로 제한하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@description:(kids | small) @condition:{used}"
    ```

=== "Python"

    ```python
    q = Query("@description:(kids | small) @condition:{used}")
    res = index.search(q)
    print(res.total) # >>> 0
    ```

필드 안의 OR: 한 필드에서 여러 옵션 중 하나와 일치시켜야 할 때 OR을 사용하여 단일 필드 안에서 여러 값 검색하기

검색을 새 자전거로 확장하려면 아래 예제와 같이 하면 됩니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@description:(kids | small) @condition:{new | used}"
    ```

=== "Python"

    ```python
    q = Query("@description:(kids | small) @condition:{new | used}")
    res = index.search(q)
    print(res.total) # >>> 0
    ```

여러 필드에 걸친 OR: 여러 필드 기준에서 대안과 일치시켜야 할 때 서로 다른 필드에 걸쳐 OR 연산자 결합하기

## NOT

쿼리 표현식 앞의 빼기 기호(`-`)는 표현식을 부정합니다.

```
FT.SEARCH index "-(expr)"
```

이전 가격 범위 안의 검색에서 새 자전거를 제외하려면 다음 쿼리를 사용할 수 있습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bicycle "@price:[500 1000] -@condition:{new}"
    ```

=== "Python"

    ```python
    q = Query("@price:[500 1000] -@condition:{new}")
    res = index.search(q)
    print(res.total) # >>> 2
    ```

NOT 연산자: 원하지 않는 결과를 걸러내야 할 때 빼기 기호로 쿼리 표현식을 부정하여 기준과 일치하는 문서 제외하기

## 숫자 필터

[FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/) 명령을 사용하면 모든 쿼리 표현식을 숫자 필터와 결합할 수 있습니다.

```
FT.SEARCH index "expr" FILTER numeric_field start end
```

숫자 범위 쿼리와 이러한 필터에 대한 자세한 내용은 [범위 쿼리 문서](range.md)를 참고하세요.

## KNN 벡터 쿼리의 사전 필터

KNN 벡터 쿼리의 사전 필터로 간단한 쿼리 표현식이나 논리 연산자를 사용한 더 복잡한 쿼리 표현식을 사용할 수 있습니다.

```
FT.SEARCH index "(filter_expr)=>[KNN num_neighbours @field $vector]" PARAMS 2 vector "binary_data" DIALECT 2
```

예를 들면 다음과 같습니다.

=== "redis-cli"

    ```text
    FT.SEARCH idx:bikes_vss "(@price:[500 1000] @condition:{new})=>[KNN 3 @vector $query_vector]" PARAMS 2 "query_vector" "Z\xf8\x15:\xf23\xa1\xbfZ\x1dI>\r\xca9..." DIALECT 2
    ```

=== "Python"

    ```python
    q = Query("(@price:[500 1000] -@condition:{new})=>[KNN 3 @vector $query_vector]").dialect(2)
    # put query string here
    res = index.search(q,{ 'query_vector': query_vector })
    print(res.total) # >>> 2
    ```

벡터 사전 필터링: 데이터의 특정 부분집합 안에서 비슷한 항목을 찾아야 할 때 구조화된 쿼리를 KNN 벡터 검색 전의 사전 필터로 사용하기

[벡터 검색 문서](vector-search.md)에서 벡터 쿼리 전반에 대한 자세한 내용을 볼 수 있습니다.
