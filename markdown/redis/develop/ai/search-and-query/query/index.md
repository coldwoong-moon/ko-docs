<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/query/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 데이터 쿼리하기

Redis 데이터를 쿼리하고 검색하고 집계하는 방법 이해하기

Redis Open Source는 쿼리 명령 [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/)와 [FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/)를 구분합니다. 셀렉션과 프로젝션만 수행하려면 [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/)를 사용해야 합니다. 매핑 함수를 적용하거나 데이터를 그룹화 또는 집계해야 한다면 [FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/) 명령을 사용하세요.

- **셀렉션(selection)**: 특정 기준을 만족하는 모든 문서를 반환합니다.
- **프로젝션(projection)**: 결과 집합의 특정 필드를 반환하는 데 사용합니다. 계산된 필드 값으로 매핑/프로젝션할 수도 있습니다.
- **집계(aggregation)**: 여러 필드에 걸쳐 데이터를 모으고 요약합니다.

다음은 [자전거 데이터셋](https://redis.io/docs/latest/develop/ai/search-and-query/query/data/bicycles.txt)을 사용한 간단한 SQL 비교입니다.

|유형| SQL | Redis |
|----------| --- | ----------- |
| 셀렉션 | `SELECT * FROM bicycles WHERE price >= 1000` | `FT.SEARCH idx:bicycle "@price:[1000 +inf]"` |
| 단순 프로젝션 | `SELECT id, price FROM bicycles` | `FT.SEARCH idx:bicycle "*" RETURN 2 __key, price` |
| 계산된 프로젝션| `SELECT id, price-price*0.1 AS discounted FROM bicycles`| `FT.AGGREGATE idx:bicycle "*" LOAD 2 __key price APPLY "@price-@price*0.1" AS discounted`|
| 집계 | `SELECT condition, AVG(price) AS avg_price FROM bicycles GROUP BY condition` | `FT.AGGREGATE idx:bicycle "*" GROUPBY 1 @condition REDUCE AVG 1 @price AS avg_price` |

다음 문서에서는 [FT.SEARCH](https://redis.io/docs/latest/commands/ft.search/) 명령으로 데이터를 쿼리하는 방법을 개괄합니다.

- [정확한 일치 쿼리](exact-match.md)
- [범위 쿼리](range.md)
- [전문 검색](full-text.md)
- [지리 공간 쿼리](geo-spatial.md)
- [벡터 검색](vector-search.md)
- [결합 쿼리](combined.md)

[FT.AGGREGATE](https://redis.io/docs/latest/commands/ft.aggregate/)를 사용한 집계 쿼리에 대한 자세한 내용은 다음 문서에서 볼 수 있습니다.

- [집계 쿼리](aggregation.md)
