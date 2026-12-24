<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/interactive-demo/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL 쿼리 대화형 데모

RedisVL은 Python 객체로 Redis 쿼리를 만듭니다. 이 데모는 음식 배달 앱의 레스토랑에 대해 세 가지 쿼리 유형을 실행합니다. 의미로 검색하는 벡터 쿼리, 필터 쿼리, 검색을 거리 임계값으로 제한하는 범위 쿼리입니다. 각 쿼리에 대해 RedisVL 코드, RedisVL이 보내는 `FT.SEARCH` 명령, 결과를 보여 줍니다.

데모는 브라우저에서 실행되며 Redis에 연결하거나 임베딩 모델을 실행하지 않습니다. 결과는 `sentence-transformers/all-mpnet-base-v2`로 임베딩한 설명을 사용하여 이러한 쿼리에 대해 Redis가 반환한 것이며, 코드와 명령은 RedisVL 0.27.1이 만드는 것입니다. 레스토랑은 [Redis Iris 대화형 데모](../context-engine/concepts/interactive-demo.md)와 같은 샘플 데이터입니다.

[대화형 데모](https://redis.io/docs/latest/develop/ai/redisvl/interactive-demo)

## 데모가 보여 주는 내용

1. **벡터 쿼리.** `VectorQuery`는 문구를 임베딩하고 코사인 거리로 가장 가까운 레스토랑을 반환합니다. 설명에 문구와 공통된 단어가 없어도 마찬가지입니다. `Tag`와 `Num` 필터를 사용하면 필터를 통과한 레스토랑 중에서 가장 가까운 것을 반환합니다.
2. **필터 쿼리.** `FilterQuery`는 벡터 없이 같은 필터 표현식으로 일치 항목을 찾습니다.
3. **범위 쿼리.** `VectorRangeQuery`는 고정된 수의 최근접 이웃 대신 거리 임계값 안에 있는 모든 레스토랑을 반환합니다.

## 다음 단계

- RedisVL이 지원하는 각 [쿼리 유형](concepts/queries.md)을 읽어 보세요.
- 텍스트, 지리, 타임스탬프 필터는 [데이터 쿼리 및 필터링](user_guide/how_to_guides/complex_filtering.md) 안내서를 따르세요.
