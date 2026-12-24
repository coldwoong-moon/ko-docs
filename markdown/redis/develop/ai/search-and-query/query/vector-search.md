<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/vector-search/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 검색

벡터 임베딩을 기반으로 데이터 쿼리하기

이 문서에서는 Redis Open Source의 일부인 Redis Search로 벡터 검색 쿼리를 수행하는 방법을 개괄합니다. 벡터 데이터베이스로서의 Redis에 대한 자세한 내용은 [벡터 데이터베이스로서의 Redis 빠른 시작 안내](../../../get-started/search-tutorial/vector-search.md)를 참고하세요. 모든 매개변수에 대한 더 자세한 정보는 [벡터 레퍼런스 문서](../vectors/index.md)에서 볼 수 있습니다.

벡터 필드에 대한 벡터 검색 쿼리를 사용하면 벡터 공간에서 주어진 벡터에 가까운 모든 벡터를 찾을 수 있습니다. k-최근접 이웃이나 주어진 반경 안의 벡터를 쿼리할 수 있습니다.

!!! tip "팁"

    여기서 설명하는 벡터 검색 쿼리를 사용하는 완전한 RAG 에이전트를 생성하려면 [AI 에이전트 빌더](https://redis.io/docs/latest/develop/ai/agent-builder/)를 열고 **Knowledge Assistant** 템플릿을 선택하세요.

이 문서의 예제에서는 다음 필드가 있는 스키마를 사용합니다.

| JSON 필드               | 필드 별칭 | 필드 타입  | 설명 |
| ------------------------ | ----------- | ----------- | ----------- |
| `$.description`            | `description` | `TEXT`        | 비정형 텍스트로 된 자전거 설명 |
| `$.description_embeddings` | `vector`      | `VECTOR`      | 머신 러닝 모델이 설명 텍스트에서 도출한 벡터 |

## K-최근접 이웃(KNN)

Redis 명령 [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/)는 인덱스 이름, 쿼리 문자열, 추가 쿼리 매개변수를 인수로 받습니다. 최근접 이웃의 수, 벡터 필드 이름, 벡터의 바이너리 표현을 다음과 같이 전달해야 합니다.

```
FT.SEARCH index "(*)=>[KNN num_neighbours @field $vector]" PARAMS 2 vector "binary_data" DIALECT 2
```

이 쿼리에 대한 더 자세한 설명은 다음과 같습니다.

1. **사전 필터**: 둥근 괄호 안의 첫 번째 표현식은 필터입니다. 벡터 검색을 수행하기 전에 어떤 벡터를 고려할지 결정할 수 있습니다. 표현식 `(*)`는 모든 벡터를 고려한다는 뜻입니다.
2. **다음 단계**: `=>` 화살표는 벡터 검색 전에 사전 필터링이 일어남을 나타냅니다.
3. **KNN 쿼리**: 표현식 `[KNN num_neighbours @field $vector]`는 매개변수화된 쿼리 표현식입니다. 쿼리 문자열 안에서 매개변수 이름은 `$` 접두사로 나타냅니다.
4. **벡터 바이너리 데이터**: `PARAMS` 인수를 사용하여 `$vector`를 벡터의 바이너리 표현으로 치환해야 합니다. 값 `2`는 `PARAMS` 뒤에 매개변수 이름 `vector`와 매개변수 값, 두 개의 인수가 온다는 뜻입니다.
5. **방언**: 벡터 검색 기능은 쿼리 방언 버전 2부터 사용할 수 있습니다.

`PARAMS` 인수에 대한 자세한 내용은 [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/) 명령 레퍼런스에서 읽을 수 있습니다.

다음 예제는 필드 별칭 `vector`를 사용하여 설명 임베딩을 기반으로 자전거 세 대를 쿼리하는 방법을 보여 줍니다. 결과는 거리를 기준으로 오름차순으로 반환됩니다. 쿼리가 `__vector_score`와 `description` 필드만 반환하는 것을 볼 수 있습니다. `__vector_score` 필드는 기본적으로 존재합니다. 스키마에 여러 벡터 필드가 있을 수 있으므로 벡터 점수 필드 이름은 벡터 필드의 이름에 따라 달라집니다. 필드 이름 `@vector`를 `@foo`로 바꾸면 점수 필드 이름은 `__foo_score`로 바뀝니다.

```text
FT.SEARCH idx:bikes_vss "(*)=>[KNN 3 @vector $query_vector]" PARAMS 2 "query_vector" "Z\xf8\x15:\xf23\xa1\xbfZ\x1dI>\r\xca9..." SORTBY "__vector_score" ASC RETURN 2 "__vector_score" "description" DIALECT 2
```

K-최근접 이웃: 임베딩을 기반으로 비슷한 항목을 가져와야 할 때 KNN으로 쿼리 벡터에 가장 가까운 벡터 k개 찾기

!!! note "참고"

    위의 CLI 예제에서는 쿼리 벡터의 바이너리 값을 크게 줄여 표시했습니다.

## 반경

최근접 이웃의 수 대신 인덱스 이름, 벡터 필드 이름, 벡터의 바이너리 값과 함께 반경을 전달해야 합니다.

```
FT.SEARCH index "@field:[VECTOR_RANGE radius $vector]" PARAMS 2 vector "binary_data" DIALECT 2
```

거리로 정렬하려면 범위 쿼리 매개변수 `$YIELD_DISTANCE_AS`로 거리를 산출해야 합니다.

```
FT.SEARCH index "@field:[VECTOR_RANGE radius $vector]=>{$YIELD_DISTANCE_AS: dist_field}" PARAMS 2 vector "binary_data" SORTBY dist_field DIALECT 2
```

이 쿼리에 대한 더 자세한 설명은 다음과 같습니다.

1. **범위 쿼리**: 반경 쿼리의 구문은 `VECTOR_RANGE` 키워드를 제외하면 일반 범위 쿼리와 매우 비슷합니다. 일반 범위 쿼리와 같은 방식으로 벡터 반경 쿼리를 다른 쿼리와 결합할 수도 있습니다. 자세한 내용은 [결합 쿼리 문서](combined.md)를 참고하세요.
2. **추가 단계**: `=>` 화살표는 범위 쿼리 뒤에 추가 매개변수를 평가한다는 뜻입니다.
3. **범위 쿼리 매개변수**: `$YIELD_DISTANCE_AS` 같은 매개변수는 [벡터 레퍼런스 문서](../vectors/index.md)에서 볼 수 있습니다.
4. **벡터 바이너리 데이터**: 벡터의 바이너리 표현을 전달하려면 `PARAMS`를 사용해야 합니다.
5. **방언**: 벡터 검색은 쿼리 방언 버전 2부터 사용할 수 있습니다.

!!! note "참고"

    기본적으로 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)는 처음 10개의 결과만 반환합니다. [범위 쿼리 문서](range.md)에서 결과 집합을 스크롤하는 방법을 설명합니다.

아래 예제는 반경 `0.5` 안의 설명과 거리를 반환하는 반경 쿼리를 보여 줍니다. 결과는 거리로 정렬됩니다.

```text
FT.SEARCH idx:bikes_vss "@vector:[VECTOR_RANGE 0.5 $query_vector]=>{$YIELD_DISTANCE_AS: vector_dist}" PARAMS 2 "query_vector" "Z\xf8\x15:\xf23\xa1\xbfZ\x1dI>\r\xca9..." SORTBY vector_dist ASC RETURN 2 vector_dist description DIALECT 2
```

반경 검색: 거리 제약 조건으로 비슷한 항목을 가져와야 할 때 VECTOR_RANGE로 지정한 거리 임곗값 안의 모든 벡터 찾기

## 클러스터 최적화

Redis 클러스터 환경에서는 `$SHARD_K_RATIO` 쿼리 속성을 사용하여 벡터 검색 성능을 최적화할 수 있습니다. 이 매개변수는 요청한 `top_k`에 비해 각 샤드가 얼마나 많은 결과를 가져올지 제어하여 정확도와 성능 사이의 균형을 조정할 수 있게 합니다.

### 기본 클러스터 최적화

각 샤드가 요청한 결과의 60%를 제공하도록 하여 최근접 이웃 100개를 가져옵니다.

```text
FT.SEARCH idx:bikes_vss "(*)=>[KNN 100 @vector $query_vector]=>{$SHARD_K_RATIO: 0.6; $YIELD_DISTANCE_AS: vector_distance}" PARAMS 2 "query_vector" "Z\xf8\x15:\xf23\xa1\xbfZ\x1dI>\r\xca9..." SORTBY vector_distance ASC RETURN 2 "vector_distance" "description" DIALECT 2
```

클러스터 최적화: 효율적인 분산 벡터 검색이 필요할 때 SHARD_K_RATIO로 정확도와 성능의 균형을 맞추어 클러스터 환경에서 KNN 쿼리 최적화하기

### 필터링과 결합하기

`$SHARD_K_RATIO`를 사전 필터링과 결합하여 데이터의 특정 부분집합에 대한 검색을 최적화할 수 있습니다.

```text
FT.SEARCH idx:bikes_vss "(@brand:trek)=>[KNN 50 @vector $query_vector]=>{$SHARD_K_RATIO: 0.4; $YIELD_DISTANCE_AS: similarity}" PARAMS 2 "query_vector" "Z\xf8\x15:\xf23\xa1\xbfZ\x1dI>\r\xca9..." SORTBY similarity ASC RETURN 2 "similarity" "description" DIALECT 2
```

필터링된 벡터 검색: 특정 기준에 맞는 비슷한 항목을 찾아야 할 때 사전 필터링을 KNN 및 클러스터 최적화와 결합하여 데이터의 부분집합 안에서 검색하기

!!! note "참고"

    `$SHARD_K_RATIO` 매개변수는 Redis 클러스터 환경에서만 적용되며 독립 실행형 Redis 인스턴스에서는 효과가 없습니다.
