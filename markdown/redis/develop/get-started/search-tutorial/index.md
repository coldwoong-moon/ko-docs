<!-- 원문: https://redis.io/docs/latest/develop/get-started/search-tutorial/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Search 튜토리얼

데이터 모델링부터 벡터 검색과 하이브리드 검색까지 Redis Search를 처음부터 끝까지 안내합니다.

이 튜토리얼은 [Redis Search](../../ai/search-and-query/index.md)를 직접 실습하며 둘러보는 안내입니다. Redis를 한 번도 써 본 적이 없다면 잘 찾아오셨습니다. 작은 데이터셋으로 시작해, 제품 카탈로그, 추천 시스템, AI 애플리케이션을 움직이는 것과 같은 종류의 검색을 실행하는 데까지 단계별로 나아갑니다.

튜토리얼을 마치면 다음을 할 수 있습니다.

1. **[데이터 모델링하기](data-modeling.md)**: 검색할 수 있도록 Redis에 레코드를 저장하는 방법을 정하고, 해시와 JSON 문서 사이의 장단점을 이해합니다.
2. **[인덱스 만들기](indexing.md)**: 어떤 필드를 어떻게 인덱싱할지 Redis에 알려 주는 *보조 인덱스*를 만들어 쿼리를 빠르게 합니다.
3. **[검색하고 필터링하기](search.md)**: `FT.SEARCH`로 원하는 레코드만 정확히 찾아 반환합니다.
4. **[집계하기](aggregation.md)**: `FT.AGGREGATE`로 데이터를 그룹화하고 요약합니다.
5. **[의미로 검색하기](vector-search.md)**: 벡터 검색과 하이브리드 검색을 실행해 의미적 유사도로 레코드를 찾습니다.

각 페이지는 이전 페이지를 바탕으로 하고 다음 단계로 가는 링크로 끝나므로 전체 튜토리얼을 순서대로 따라갈 수 있습니다.

## 예제: 제품 카탈로그

튜토리얼 전체에서 작은 **온라인 상점 카탈로그**를 다룹니다. 각 레코드는 이름, 브랜드, 카테고리, 자유 형식 설명, 가격, 고객 평점과 그 밖의 속성을 가진 제품입니다.

```json
{
  "name": "Aurora AcousticPro Headphones",
  "brand": "Aurora",
  "category": "Audio",
  "description": "Over-ear wireless headphones with active noise cancelling ...",
  "price": 199.99,
  "rating": 4.6,
  "review_count": 1284,
  "stock": 42,
  "release_year": 2024,
  "features": ["wireless", "noise-cancelling", "bluetooth", "over-ear"]
}
```

사람들은 이런 데이터를 여러 가지 방식으로 쿼리하고 싶어 하므로 검색에 잘 맞습니다. 키워드("wireless headphones"), 필터(Audio 카테고리에서 $100 미만), 요약(카테고리별 평균 가격), 그리고 점점 더 많이 쓰이는 의미("달리면서 음악을 들을 만한 것")로 쿼리할 수 있습니다.

## 사전 준비

Redis Search와 JSON 데이터 타입을 포함하는 실행 중인 Redis 인스턴스가 필요합니다. 가장 쉬운 방법은 다음과 같습니다.

- **Redis Cloud**: [무료 계정](https://redis.io/try-free/)을 만듭니다. 무료 데이터베이스에는 Redis Search와 JSON을 비롯한 Redis Open Source의 모든 기능이 들어 있습니다.
- **로컬 설치**: [설치 안내](../../../operate/oss_and_stack/install/install-stack/index.md)에 따라 자신의 컴퓨터에서 Redis Open Source를 실행합니다.

!!! note "참고"

    [마지막 단계](vector-search.md)의 벡터 검색과 하이브리드 검색 예제는 Redis 8.8 이상이 필요한 기능을 사용합니다. 그 앞의 단계는 Redis Search가 있는 최신 버전의 Redis라면 모두 동작합니다.

## 도구 고르기

원하는 도구로 따라 할 수 있습니다. 이 튜토리얼의 모든 예제를 각 도구로 보여 줍니다.

- **`redis-cli`**: Redis에 포함된 명령줄 클라이언트입니다. 명령을 실행해 보고 원시 결과를 보는 가장 빠른 방법입니다. 모든 코드 예제의 기본 탭입니다.
- **[Redis Insight](https://redis.io/docs/latest/develop/tools/insight/)**: Redis용 무료 그래픽 도구입니다. [검색 작업 공간](https://redis.io/docs/latest/develop/tools/insight/search-workspace/)에서 인덱스를 살펴보고, 스키마를 인식하는 편집기에서 전문 검색, 벡터 검색, 하이브리드 검색 쿼리를 실행할 수 있습니다. 데이터와 결과를 시각적으로 보고 싶다면 좋은 선택입니다.
- **클라이언트 라이브러리**: 실제 애플리케이션에서는 원하는 프로그래밍 언어에서 Redis를 사용합니다. 예제마다 Python, Node.js 같은 언어의 탭이 있습니다.

튜토리얼 곳곳에 있는 **"Redis Insight에서 해 보기"** 팁을 찾아보세요. 같은 쿼리를 그래픽 편집기에서 실행하는 방법을 보여 줍니다.

## 연결하기

먼저 Redis 데이터베이스에 연결합니다. 다음 예제는 `localhost`(`-h 127.0.0.1`)에서 실행되고 기본 포트(`-p 6379`)에서 수신 대기하는 서버에 `redis-cli`로 연결합니다.

```
redis-cli -h 127.0.0.1 -p 6379
```

```python
r = redis.Redis(host="localhost", port=6379, db=0, decode_responses=True)
```

기초: 호스트와 포트 매개변수를 사용해 redis-cli로 Redis 서버에 연결하기

!!! tip "팁"

    Redis Cloud를 사용한다면 데이터베이스의 설정 페이지에서 연결 정보를 복사하세요. Cloud 연결 문자열은 `host:port` 형식이며 예를 들면 `redis-16379.c283.us-east-1-4.ec2.cloud.redislabs.com:16379`입니다. 데이터베이스 사용자 이름과 비밀번호도 필요하며, 클라이언트에 전달하거나 연결한 뒤 [AUTH 명령](https://redis.io/docs/latest/commands/auth/)으로 제공할 수 있습니다.

## 다음 단계

시작할 준비가 되었나요? [데이터 모델링](data-modeling.md)부터 시작해 Redis가 검색할 수 있도록 레코드를 저장하는 방법을 알아보세요.
