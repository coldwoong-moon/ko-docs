<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/semantic_router/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# SemanticRouter로 쿼리 라우팅하기

RedisVL은 Redis의 기본 제공 검색과 집계를 사용하여 `Route` 참조 집합에 대해 KNN 방식의 분류를 수행하고 가장 좋은 일치 항목을 결정하는 `SemanticRouter` 인터페이스를 제공합니다.

이 안내서에서는 애플리케이션에서 Redis를 시맨틱 라우터로 사용하는 방법을 다룹니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- 참조와 거리 임곗값으로 라우트 정의하기
- `SemanticRouter` 초기화하고 구성하기
- 쿼리를 일치하는 하나 이상의 라우트로 라우팅하기
- 라우터 구성 직렬화하고 복원하기
- 라우트 참조를 동적으로 관리하기

## 라우트 정의하기

아래에서 서로 다른 3개의 라우트를 정의합니다. 하나는 `technology`, 하나는 `sports`,
다른 하나는 `entertainment`입니다. 이 예제의 목표는 물론 주제 "분류"이지만,
거의 모든 것에 대해 라우트와 참조를 만들 수
있습니다.

각 라우트에는 라우트의 "의미 영역"을 다루는 참조 집합이 있습니다.
사용자가 보낸 쿼리가 라우트와 "일치"하려면 하나 이상의 참조와
의미상 유사해야 합니다.

또한 각 라우트에는 쿼리가 해당 라우트로 라우팅되기 위한 쿼리와 참조 사이의 최대 거리를 결정하는 `distance_threshold`가 있습니다. 이 값은 라우트마다 고유하며 Redis COSINE 거리 단위 (0-2]를 사용합니다. 값이 낮을수록 더 엄격한 일치가 필요합니다.

```python
from redisvl.extensions.router import Route

# Define routes for the semantic router
technology = Route(
    name="technology",
    references=[
        "what are the latest advancements in AI?",
        "tell me about the newest gadgets",
        "what's trending in tech?"
    ],
    metadata={"category": "tech", "priority": 1},
    distance_threshold=0.71
)

sports = Route(
    name="sports",
    references=[
        "who won the game last night?",
        "tell me about the upcoming sports events",
        "what's the latest in the world of sports?",
        "sports",
        "basketball and football"
    ],
    metadata={"category": "sports", "priority": 2},
    distance_threshold=0.72
)

entertainment = Route(
    name="entertainment",
    references=[
        "what are the top movies right now?",
        "who won the best actor award?",
        "what's new in the entertainment industry?"
    ],
    metadata={"category": "entertainment", "priority": 3},
    distance_threshold=0.7
)

```

## SemanticRouter 초기화하기

``SemanticRouter``는 초기화할 때 라우트 참조를 위한 인덱스를 Redis 안에 자동으로 만듭니다. 기본적으로 `HFTextVectorizer`를 사용하여
각 라우트 참조의 임베딩을 생성합니다.

```python
import os
from redisvl.extensions.router import SemanticRouter
from redisvl.utils.vectorize import HFTextVectorizer

os.environ["TOKENIZERS_PARALLELISM"] = "false"

# Initialize the SemanticRouter
router = SemanticRouter(
    name="topic-router",
    vectorizer=HFTextVectorizer(),
    routes=[technology, sports, entertainment],
    redis_url="redis://localhost:6379",
    overwrite=True # Blow away any other routing index with this name
)
```

```python
# look at the index specification created for the semantic router
!rvl index info -i topic-router
```

```
Index Information:
╭──────────────────┬──────────────────┬──────────────────┬──────────────────┬──────────────────╮
│ Index Name       │ Storage Type     │ Prefixes         │ Index Options    │ Indexing         │
├──────────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┤
| topic-router     | HASH             | ['topic-router'] | []               | 0                |
╰──────────────────┴──────────────────┴──────────────────┴──────────────────┴──────────────────╯
Index Fields:
╭─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────╮
│ Name            │ Attribute       │ Type            │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │ Field Option    │ Option Value    │
├─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┤
│ reference_id    │ reference_id    │ TAG             │ SEPARATOR       │ ,               │                 │                 │                 │                 │                 │                 │
│ route_name      │ route_name      │ TAG             │ SEPARATOR       │ ,               │                 │                 │                 │                 │                 │                 │
│ reference       │ reference       │ TEXT            │ WEIGHT          │ 1               │                 │                 │                 │                 │                 │                 │
│ vector          │ vector          │ VECTOR          │ algorithm       │ FLAT            │ data_type       │ FLOAT32         │ dim             │ 768             │ distance_metric │ COSINE          │
╰─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────╯
```

```python
router._index.info()["num_docs"]
```

```
11
```

## 간단한 라우팅

```python
# Query the router with a statement
route_match = router("Can you tell me about the latest in artificial intelligence?")
route_match
```

```
RouteMatch(name='technology', distance=0.419146001339)
```

```python
# Query the router with a statement and return a miss
route_match = router("are aliens real?")
route_match
```

```
RouteMatch(name=None, distance=None)
```

한 문장을 여러 라우트로 라우팅하고 거리 순으로 정렬할 수도 있습니다.

```python
# Perform multi-class classification with route_many() -- toggle the max_k and the distance_threshold
route_matches = router.route_many("How is AI used in basketball?", max_k=3)
route_matches
```

```
[RouteMatch(name='technology', distance=0.556494116783),
 RouteMatch(name='sports', distance=0.671060025692)]
```

```python
# Toggle the aggregation method -- note the different distances in the result
from redisvl.extensions.router.schema import DistanceAggregationMethod

route_matches = router.route_many("How is AI used in basketball?", aggregation_method=DistanceAggregationMethod.min, max_k=3)
route_matches
```

```
[RouteMatch(name='technology', distance=0.556494116783),
 RouteMatch(name='sports', distance=0.629264295101)]
```

라우트 일치 거리가 다르다는 점에 유의하세요. 기본 `avg` 방식 대신 `min` 집계 방법을 사용했기 때문입니다.

## 라우팅 구성 업데이트하기

```python
from redisvl.extensions.router import RoutingConfig

router.update_routing_config(
    RoutingConfig(aggregation_method=DistanceAggregationMethod.min, max_k=3)
)
```

```python
route_matches = router.route_many("Lebron James")
route_matches
```

```
[RouteMatch(name='sports', distance=0.663253962994)]
```

## 라우터 직렬화

```python
router.to_dict()
```

```
{'name': 'topic-router',
 'routes': [{'name': 'technology',
   'references': ['what are the latest advancements in AI?',
    'tell me about the newest gadgets',
    "what's trending in tech?"],
   'metadata': {'category': 'tech', 'priority': 1},
   'distance_threshold': 0.71},
  {'name': 'sports',
   'references': ['who won the game last night?',
    'tell me about the upcoming sports events',
    "what's the latest in the world of sports?",
    'sports',
    'basketball and football'],
   'metadata': {'category': 'sports', 'priority': 2},
   'distance_threshold': 0.72},
  {'name': 'entertainment',
   'references': ['what are the top movies right now?',
    'who won the best actor award?',
    "what's new in the entertainment industry?"],
   'metadata': {'category': 'entertainment', 'priority': 3},
   'distance_threshold': 0.7}],
 'vectorizer': {'type': 'hf',
  'model': 'sentence-transformers/all-mpnet-base-v2'},
 'routing_config': {'max_k': 3, 'aggregation_method': 'min'}}
```

```python
router2 = SemanticRouter.from_dict(router.to_dict(), redis_url="redis://localhost:6379")

assert router2.to_dict() == router.to_dict()
```

```python
router.to_yaml("router.yaml", overwrite=True)
```

```python
router3 = SemanticRouter.from_yaml("router.yaml", redis_url="redis://localhost:6379")

assert router3.to_dict() == router2.to_dict() == router.to_dict()
```

## 라우트 참조 추가하기

```python
router.add_route_references(route_name="technology", references=["latest AI trends", "new tech gadgets"])
```

```
['topic-router:technology:f243fb2d073774e81c7815247cb3013794e6225df3cbe3769cee8c6cefaca777',
 'topic-router:technology:7e4bca5853c1c3298b4d001de13c3c7a79a6e0f134f81acc2e7cddbd6845961f']
```

## 라우트 참조 가져오기

```python
# by route name
refs = router.get_route_references(route_name="technology")
refs
```

```
[{'id': 'topic-router:technology:f243fb2d073774e81c7815247cb3013794e6225df3cbe3769cee8c6cefaca777',
  'reference_id': 'f243fb2d073774e81c7815247cb3013794e6225df3cbe3769cee8c6cefaca777',
  'route_name': 'technology',
  'reference': 'latest AI trends'},
 {'id': 'topic-router:technology:851f51cce5a9ccfbbcb66993908be6b7871479af3e3a4b139ad292a1bf7e0676',
  'reference_id': '851f51cce5a9ccfbbcb66993908be6b7871479af3e3a4b139ad292a1bf7e0676',
  'route_name': 'technology',
  'reference': 'what are the latest advancements in AI?'},
 {'id': 'topic-router:technology:7e4bca5853c1c3298b4d001de13c3c7a79a6e0f134f81acc2e7cddbd6845961f',
  'reference_id': '7e4bca5853c1c3298b4d001de13c3c7a79a6e0f134f81acc2e7cddbd6845961f',
  'route_name': 'technology',
  'reference': 'new tech gadgets'},
 {'id': 'topic-router:technology:149a9c9919c58534aa0f369e85ad95ba7f00aa0513e0f81e2aff2ea4a717b0e0',
  'reference_id': '149a9c9919c58534aa0f369e85ad95ba7f00aa0513e0f81e2aff2ea4a717b0e0',
  'route_name': 'technology',
  'reference': "what's trending in tech?"},
 {'id': 'topic-router:technology:85cc73a1437df27caa2f075a29c497e5a2e532023fbb75378aedbae80779ab37',
  'reference_id': '85cc73a1437df27caa2f075a29c497e5a2e532023fbb75378aedbae80779ab37',
  'route_name': 'technology',
  'reference': 'tell me about the newest gadgets'}]
```

```python
# by reference id
refs = router.get_route_references(reference_ids=[refs[0]["reference_id"]])
refs
```

```
[{'id': 'topic-router:technology:f243fb2d073774e81c7815247cb3013794e6225df3cbe3769cee8c6cefaca777',
  'reference_id': 'f243fb2d073774e81c7815247cb3013794e6225df3cbe3769cee8c6cefaca777',
  'route_name': 'technology',
  'reference': 'latest AI trends'}]
```

## 라우트 참조 삭제하기

```python
# by route name
deleted_count = router.delete_route_references(route_name="sports")
deleted_count
```

```
5
```

```python
# by id
deleted_count = router.delete_route_references(reference_ids=[refs[0]["reference_id"]])
deleted_count
```

```
1
```

## 라우터 정리하기

```python
# Use clear to flush all routes from the index
router.clear()
```

```python
# Use delete to clear the index and remove it completely
router.delete()
```

## 다음 단계

이제 시맨틱 라우팅을 이해했으므로 다음 관련 안내서를 살펴보세요.

- [LLM 메시지 기록 관리하기](message_history.md) - 대화 기록 저장하고 가져오기
- [LLM 응답 캐싱하기](llmcache.md) - 시맨틱 캐싱으로 API 비용 줄이기
- [데이터 쿼리하고 필터링하기](complex_filtering.md) - 필터 표현식 자세히 알아보기
