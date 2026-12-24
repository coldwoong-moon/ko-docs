<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/query_attributes/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿼리 속성

쿼리 속성을 사용하는 방법을 알아봅니다

## 쿼리 속성

v1.2.0부터 쿼리를 수정하는 특정 속성을 쿼리의 특정 절에 적용할 수 있습니다.

구문은 `(foo bar) => { $attribute: value; $attribute:value; ...}`입니다.

```
(foo bar) => { $weight: 2.0; $slop: 1; $inorder: true; }
~(bar baz) => { $weight: 0.5; }
```

지원되는 속성은 다음과 같습니다.

1. **$weight**: 결과의 전체 순위에서 하위 쿼리나 토큰의 가중치를 결정합니다(기본값: 1.0).
2. **$slop**: 쿼리 절에서 허용되는 최대 slop(용어 사이의 간격)을 결정합니다(기본값: 0).
3. **$inorder**: 쿼리 절의 용어가 쿼리에서와 같은 순서로 나타나야 하는지 여부입니다. 보통 `$slop`과 함께 설정합니다(기본값: false).
4. **$phonetic**: 음성학적 일치를 수행할지 여부입니다(기본값: true). 참고: `PHONETIC`으로 만들지 않은 필드에 이 속성을 true로 설정하면 오류가 발생합니다.

v2.6.1부터 쿼리 속성 구문은 다음 추가 속성을 지원합니다.

- **$yield_distance_as**: 거리 지표를 산출하는 절의 거리 필드 이름을 지정합니다. 이후의 정렬이나 반환에 사용합니다. 현재는 벡터 쿼리(KNN과 범위 모두)에서만 지원됩니다.
- **$shard_k_ratio**: 클러스터 구성에서 요청한 top_k에 비해 각 샤드가 얼마나 많은 결과를 가져올지 제어합니다. 값 범위: 0.1 - 1.0(기본값: 1.0). Redis 클러스터 환경의 벡터 KNN 쿼리에만 적용됩니다. 자세한 내용은 [클러스터 전용 쿼리 매개변수](../vectors/index.md#cluster-specific-query-parameters)를 참고하세요.
- **vector query params**: [벡터 쿼리](../vectors/index.md)의 선택적 매개변수를 키-값 형식으로 전달합니다.
