<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/scoring/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 문서 점수 계산

전문 검색 점수 함수

검색할 때 문서는 쿼리와의 관련성에 따라 점수가 매겨집니다. 점수는 0.0과 1.0 사이의 부동 소수점 숫자이며 1.0이 가장 높은 점수입니다. 점수는 검색 결과의 일부로 반환되며 결과를 정렬하는 데 사용할 수 있습니다.

Redis Open Source에는 문서 관련성을 평가하는 몇 가지 점수 함수가 포함되어 있습니다. 모두 문서 점수와 용어 빈도를 기반으로 합니다. 이는 [정렬 가능한 필드](sorting.md)를 사용할 수 있는지와는 관계가 없습니다. 점수 함수는 검색 쿼리에 `SCORER {scorer_name}` 인수를 추가하여 지정합니다.

사용자 정의 점수 함수를 원한다면 [확장 API](../administration/extensions.md)를 사용하여 함수를 더 추가할 수 있습니다.

다음은 Redis에 미리 포함된 점수 함수의 목록과 동작 방식에 대한 간단한 설명입니다. 각 함수는 등록된 이름으로 언급되며, 이 이름을 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)의 `SCORER` 인수로 전달할 수 있습니다.

## TFIDF

몇 가지 추가 기능이 있는 기본 [TF-IDF 점수 계산](https://en.wikipedia.org/wiki/Tf%E2%80%93idf)입니다.

1. 각 결과의 각 용어에 대해 해당 문서에서의 TF-IDF 점수를 계산합니다. 빈도는 미리 정해진 필드 가중치에 따라 가중되며, 각 용어의 빈도는 각 문서에서 가장 높은 용어 빈도로 정규화됩니다.

2. 쿼리 용어의 총 TF-IDF에 `FT.CREATE`에서 `SCORE_FIELD`로 지정한 추정 문서 점수를 곱합니다.

3. "slop", 즉 검색어 사이의 누적 거리에 따라 각 결과에 벌점을 부여합니다. 정확한 일치에는 벌점이 없지만 검색어가 서로 멀리 떨어진 일치는 점수가 크게 줄어듭니다. 연속된 용어의 각 바이그램에 대해 용어 사이의 최소 거리를 결정합니다. 벌점은 거리 제곱의 합의 제곱근입니다. 예: `1/sqrt(d(t2-t1)^2 + d(t3-t2)^2 + ...)`.

문서 D에 N개의 용어 `T1...Tn`이 있을 때 결과 점수는 다음 Python 함수로 설명할 수 있습니다.

```python
def get_score(terms, doc):
    # the sum of tf-idf
    score = 0

    # the distance penalty for all terms
    dist_penalty = 0

    for i, term in enumerate(terms):
        # tf normalized by maximum frequency
        tf = doc.freq(term) / doc.max_freq

        # idf is global for the index, and not calculated each time in real life
        idf = log2(1 + total_docs / docs_with_term(term))

        score += tf*idf

        # sum up the distance penalty
        if i > 0:
            dist_penalty += min_distance(term, terms[i-1])**2

    # multiply the score by the document score
    score *= doc.score

    # divide the score by the root of the cumulative distance
    if len(terms) > 1:
        score /= sqrt(dist_penalty)

    return score
```

## TFIDF.DOCNORM

기본 `TFIDF` 스코어러와 동일하지만 한 가지 중요한 차이가 있습니다.

용어 빈도는 총 용어 수로 표현되는 문서의 길이로 정규화됩니다. 길이에는 가중치가 적용되므로, 문서에 두 개의 용어가 있고 하나는 가중치가 1인 필드에, 다른 하나는 가중치가 5인 필드에 있다면 총 빈도는 2가 아니라 6입니다.

```
FT.SEARCH myIndex "foo" SCORER TFIDF.DOCNORM
```

## BM25STD(기본값)

기본 `TFIDF` 스코어러의 변형입니다. [자세한 내용은 이 Wikipedia 문서](https://en.wikipedia.org/wiki/Okapi_BM25)를 참고하세요.

각 문서의 관련성 점수에 추정 문서 점수를 곱하고, `TFIDF`에서처럼 slop에 따라 벌점을 적용합니다.

!!! note "참고"

    `BM25` 스코어러는 Redis Open Source 8.4에서 `BM25STD`로 이름이 바뀌었습니다. `BM25`는 사용 중단되었습니다.

```
FT.SEARCH myIndex "foo" SCORER BM25STD
```

## BM25STD.NORM

점수를 최소 점수와 최대 점수로 정규화하는 `BM25STD`의 변형입니다.

`BM25STD.NORM`은 컬렉션 전체에 걸쳐 최소-최대 정규화를 사용하므로 용어 빈도 분포가 크게 다를 때 문서를 더 정확하게 구별합니다. 전역 통계에 의존하므로 결과가 컬렉션별 특성에 더 잘 적응하지만, 컬렉션이 바뀔 때마다 최솟값과 최댓값을 계산하고 업데이트해야 하므로 성능 비용이 듭니다. 이 방법은 순위의 정밀도가 매우 중요하고 데이터셋이 비교적 안정적일 때 권장됩니다.

## BM25STD.TANH

점수를 선형 함수 `tanh(x)`로 정규화하는 `BM25STD.NORM`의 변형입니다. `BMSTDSTD.TANH`는 함수와 점수 값을 매끄럽게 하는 데 사용하는 선택적 인수 `BM25STD_TANH_FACTOR Y`를 받을 수 있습니다. `Y`의 기본값은 4입니다.

`BM25STD.TANH`는 `tanh(x/factor)` 함수를 사용하여 매끄러운 변환을 적용합니다. 이는 컬렉션에 의존하는 통계를 피하여 더 빠르고 효율적으로 점수를 계산합니다. 이 때문에 확장성이 더 높고 서로 다른 데이터셋에서 더 일관되지만, 최소-최대 정규화가 더 뚜렷한 구분을 제공하는 경우에는 정확도가 떨어지는 단점이 있습니다. 이 방법은 세밀한 순위 민감도보다 성능과 처리량을 우선할 때 권장됩니다.

다음은 쿼리에서 `BM25STD_TANH_FACTOR Y`를 사용하는 방법의 예제입니다.

```
FT.SEARCH idx "term" SCORER BM25STD.TANH BM25STD_TANH_FACTOR 12 WITHSCORES
```

## DISMAX

일치하는 용어의 빈도를 합산하는 단순한 스코어러입니다. 합집합 절의 경우 해당 일치 항목 중 최댓값을 제공합니다. 다른 벌점이나 요소는 적용하지 않습니다.

[Solr의 DISMAX 알고리즘](https://wiki.apache.org/solr/DisMax)을 일대일로 구현한 것은 아니지만 대체로 이를 따릅니다.

```
FT.SEARCH myIndex "foo" SCORER DISMAX
```

## DOCSCORE

어떤 계산도 적용하지 않고 문서의 추정 점수를 그대로 반환하는 점수 함수입니다. 문서 점수는 업데이트할 수 있으므로 외부 점수만 사용하고 다른 것은 사용하지 않으려는 경우 유용할 수 있습니다.

```
FT.SEARCH myIndex "foo" SCORER DOCSCORE
```

## HAMMING

문서의 페이로드와 쿼리 페이로드 사이의 역 해밍 거리로 점수를 계산합니다. 관심 대상은 최근접 이웃이므로 역 해밍 거리(`1/(1+d)`)를 사용하여 거리 0이 완벽한 점수 1이 되고 가장 높은 순위가 되게 합니다.

이는 다음 경우에만 동작합니다.

1. 문서에 페이로드가 있습니다.
2. 쿼리에 페이로드가 있습니다.
3. 둘의 길이가 정확히 같습니다.

페이로드는 바이너리에 안전하며, 페이로드의 길이가 64비트의 배수이면 조금 더 빠른 결과를 얻습니다.

예제는 다음과 같습니다.

```
> HSET key:1 foo hello payload aaaabbbb
(integer) 2

> HSET key:2 foo bar payload aaaacccc 
(integer) 2

> FT.CREATE idx ON HASH PREFIX 1 key: PAYLOAD_FIELD payload SCHEMA foo TEXT
"OK"

> FT.SEARCH idx "*" PAYLOAD "aaaabbbc" SCORER HAMMING WITHSCORES
1) "2"
2) "key:1"
3) "0.5"
4) 1) "foo"
   2) "hello"
5) "key:2"
6) "0.25"
7) 1) "foo"
   2) "bar"
```
