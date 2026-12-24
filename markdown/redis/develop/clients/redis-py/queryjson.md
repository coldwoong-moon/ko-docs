<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/queryjson/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 문서 인덱싱 및 쿼리하기

JSON 문서 및 해시 문서와 함께 Redis Search를 사용하는 방법 알아보기

이 예제는 [JSON](../../data-types/json/index.md) 문서에 대한 [검색 인덱스](../../ai/search-and-query/indexing/index.md)를 만들고 인덱스에 대해 쿼리를 실행하는 방법을 보여 줍니다. 이어서 [해시](../../data-types/hashes.md) 문서에 대한 동등한 코드의 약간의 차이점을 보여 줍니다.

!!! note "참고"

    [v6.0.0](https://github.com/redis/redis-py/releases/tag/v6.0.0)부터 `redis-py`는 기본적으로 쿼리 방언 2를 사용합니다.
    [`ft().search()`](https://redis.io/docs/latest/commands/ft.search/) 같은 Redis Search 메서드는 이 방언을 명시적으로 요청하여 서버에 설정된 기본값을 재정의합니다.
    자세한 내용은 [쿼리 방언](../../ai/search-and-query/advanced-concepts/dialects.md)을 참고하세요.

## 초기화

[Redis Open Source](../../../operate/oss_and_stack/index.md)나 다른 Redis 서버를 사용할 수 있는지 확인하세요. 아직 설치하지 않았다면 [`redis-py`](index.md) 클라이언트 라이브러리도 설치하세요.

다음 종속성을 추가하세요. JSON에만 해당하는 `Path` 클래스(JSON 경로 구문에 대한 설명은 [경로](../../data-types/json/path.md) 참고)를 제외하고 모두 JSON과 해시에 적용됩니다.

```python
import redis
from redis.commands.json.path import Path
import redis.commands.search.aggregation as aggregations
import redis.commands.search.reducers as reducers
from redis.commands.search.field import TextField, NumericField, TagField
from redis.commands.search.index_definition import IndexDefinition, IndexType
from redis.commands.search.query import Query
import redis.exceptions
```

기초: Redis Search, JSON 연산, 검색 기능에 필요한 라이브러리 가져오기

## 데이터 만들기

데이터베이스에 추가할 테스트 데이터를 만드세요. 아래의 예제 데이터는 JSON 객체와 해시 객체 모두와 호환됩니다.

```python
user1 = {
    "name": "Paul John",
    "email": "paul.john@example.com",
    "age": 42,
    "city": "London"
}

user2 = {
    "name": "Eden Zamir",
    "email": "eden.zamir@example.com",
    "age": 29,
    "city": "Tel Aviv"
}

user3 = {
    "name": "Paul Zamir",
    "email": "paul.zamir@example.com",
    "age": 35,
    "city": "Tel Aviv"
}
```

기초: 인덱싱과 쿼리를 위한 샘플 사용자 데이터 구조 정의하기

## 인덱스 추가하기

Redis 데이터베이스에 연결하세요. 아래 코드는 가장 기본적인 연결을 보여 주며, 사용 가능한 연결 옵션에 대한 자세한 내용은 [서버에 연결하기](connect.md)를 참고하세요.

```python
r = redis.Redis(decode_responses=True)
```

기초: 쿼리 작업을 위해 Redis 서버에 연결하기

이 예제에서는 JSON 문서에 `idx:users`라는 인덱스를 사용하고 `user:` 키 접두사가 있는 JSON 문서를 추가합니다. 오류를 피하려면 먼저 이름이 예제와 충돌할 수 있는 기존 인덱스나 문서를 삭제하세요.

```python
try:
    r.ft("idx:users").dropindex(True)
except redis.exceptions.ResponseError:
    pass

r.delete("user:1", "user:2", "user:3")
```

기초: 새 예제 데이터를 준비하기 위해 기존 인덱스와 문서 정리하기

JSON 데이터의 인덱스를 만드세요. 아래 코드는 키 접두사가 `user:`인 JSON 문서만 인덱싱하도록 지정합니다. 자세한 내용은 [쿼리 구문](../../ai/search-and-query/query/index.md)을 참고하세요.

```python
schema = (
    TextField("$.name", as_name="name"),
    TagField("$.city", as_name="city"),
    NumericField("$.age", as_name="age")
)

indexCreated = r.ft("idx:users").create_index(
    schema,
    definition=IndexDefinition(
        prefix=["user:"], index_type=IndexType.JSON
    )
)
```

기초: 필드 정의와 키 접두사 필터링으로 JSON 문서의 검색 인덱스 만들기

## 데이터 추가하기

세 개의 사용자 데이터를 [JSON](../../data-types/json/index.md) 객체로 데이터베이스에 추가하세요.
`user:` 접두사가 있는 키를 사용하면 객체를 추가할 때 Redis가 자동으로 인덱싱합니다.

```python
user1Set = r.json().set("user:1", Path.root_path(), user1)
user2Set = r.json().set("user:2", Path.root_path(), user2)
user3Set = r.json().set("user:3", Path.root_path(), user3)
```

기초: 키 접두사를 기반으로 자동 인덱싱되는 JSON 문서를 Redis에 저장하기

## 데이터 쿼리하기

이제 인덱스를 사용하여 JSON 객체를 검색할 수 있습니다. 아래 [쿼리](../../ai/search-and-query/query/index.md)는 임의의 필드에 "Paul"이라는 텍스트가 있고 `age` 값이 30에서 40 사이인 객체를 검색합니다.

```python
findPaulResult = r.ft("idx:users").search(
    Query("Paul @age:[30 40]")
)

print(findPaulResult)
# >>> Result{1 total, docs: [Document {'id': 'user:3', ...
```

필터를 사용한 쿼리: 텍스트 매칭과 숫자 범위 필터를 사용하여 JSON 문서를 검색하고 특정 레코드 찾기

`city` 필드만 반환하도록 쿼리 옵션을 지정하세요.

```python
citiesResult = r.ft("idx:users").search(
    Query("Paul").return_field("$.city", as_field="city")
).docs

print(citiesResult)
# >>> [Document {'id': 'user:1', 'payload': None, ...
```

필드 프로젝션을 사용한 쿼리: 검색 결과에서 특정 필드만 가져와 데이터 전송 줄이기

[집계 쿼리](../../ai/search-and-query/query/aggregation.md)를 사용하여 도시별 사용자 수를 세고 결과를 도시별로 정렬하세요.

```python
req = aggregations.AggregateRequest("*").group_by(
    '@city', reducers.count().alias('count')
).sort_by(aggregations.Asc('@city'))

aggResult = r.ft("idx:users").aggregate(req).rows
print(aggResult)
# >>> [['city', 'London', 'count', '1'], ['city', 'Tel Aviv', 'count', '2']]
```

집계 쿼리: GROUP BY와 COUNT 연산을 사용하여 인덱싱된 데이터 요약 및 분석하기

## 해시 문서와의 차이점

해시 문서의 인덱싱은 JSON 인덱싱과 매우 비슷하지만 약간 다른 옵션을 지정해야 합니다.

해시 인덱스의 스키마를 만들 때는 어차피 기본 이름을 사용하여 필드에 접근하므로 필드에 별칭을 추가할 필요가 없습니다. 또한 인덱스를 만들 때 `IndexType`에 `HASH`를 사용해야 합니다.

먼저 이름이 해시 예제와 충돌할 수 있는 기존 인덱스나 문서를 삭제하세요.

```python
try:
    r.ft("hash-idx:users").dropindex(True)
except redis.exceptions.ResponseError:
    pass

r.delete("huser:1", "huser:2", "huser:3")
```

기초: 새 예제 데이터를 준비하기 위해 기존 해시 인덱스와 문서 정리하기

`hash-idx:users`라는 새 인덱스를 만드세요. 그 밖의 부분은 이전 예제에서 JSON 문서에 사용한 `idx:users` 인덱스와 같습니다.

```python
hashSchema = (
    TextField("name"),
    TagField("city"),
    NumericField("age")
)

hashIndexCreated = r.ft("hash-idx:users").create_index(
    hashSchema,
    definition=IndexDefinition(
        prefix=["huser:"], index_type=IndexType.HASH
    )
)
```

기초: HASH 인덱스 타입과 필드 정의로 해시 문서의 검색 인덱스 만들기

해시 문서를 추가할 때는 [`json().set()`](https://redis.io/docs/latest/commands/json.set) 대신 [`hset()`](https://redis.io/docs/latest/commands/hset/)을 사용하지만, 같은 평면 `userX` 딕셔너리는 해시와 JSON 모두에서 똑같이 잘 작동합니다.

```python
huser1Set = r.hset("huser:1", mapping=user1)
huser2Set = r.hset("huser:2", mapping=user2)
huser3Set = r.hset("huser:3", mapping=user3)
```

기초: 키 접두사를 기반으로 자동 인덱싱되는 해시 문서를 Redis에 저장하기

쿼리 명령은 JSON과 마찬가지로 해시에서도 똑같이 작동합니다(단, 해시 인덱스의 이름은 다릅니다). 결과의 형식은 거의 같지만, 필드가 감싸는 `json` 딕셔너리 안이 아니라 결과 `Document` 객체에 직접 반환된다는 점이 다릅니다.

```python
findPaulHashResult = r.ft("hash-idx:users").search(
    Query("Paul @age:[30 40]")
)

print(findPaulHashResult)
# >>> Result{1 total, docs: [Document {'id': 'huser:3',
# >>>   'payload': None, 'name': 'Paul Zamir', ...
```

필터를 사용한 쿼리: 텍스트 매칭과 숫자 범위 필터를 사용하여 해시 문서 검색하기(JSON 쿼리와 같음)

### HIMPORT를 사용한 대량 가져오기

Redis Open Source 8.10부터는 [`HIMPORT`](https://redis.io/docs/latest/commands/himport/) 명령 계열로도 해시 문서를 추가할 수 있습니다. 이 명령은 `hset()`과 같은 해시를 만들지만, Redis가 해시를 [압축 해시](../../data-types/hashes.md#compact-hashes)로 저장할 수 있게 해 줍니다. 압축 해시는 많은 키가 같은 필드 이름을 공유할 때 메모리를 덜 사용합니다. Redis Search는 이러한 해시를 같은 방식으로 인덱싱합니다.

[`himport_prepare()`](https://redis.io/docs/latest/commands/himport-prepare/)로 필드 이름을 한 번 선언한 다음, [`himport_set()`](https://redis.io/docs/latest/commands/himport-set/)으로 각 문서를 만들면서 필드 이름과 같은 순서로 값만 전달하세요. [파이프라인](transpipe.md)을 사용하면 모든 가져오기를 한 번의 왕복으로 보낼 수 있습니다.

```python
fields = ["name", "email", "age", "city"]
r.himport_prepare("huser", fields)

with r.pipeline(transaction=False) as pipe:
    for key, user in [("huser:1", user1), ("huser:2", user2), ("huser:3", user3)]:
        pipe.himport_set(key, "huser", [user[f] for f in fields])
    himportRes = pipe.execute()
```

대량 수집: HIMPORT PREPARE와 HIMPORT SET 호출의 파이프라인을 사용하여 해시 문서를 압축 해시로 가져오기

`himport_set()`은 기존 키를 대체하므로, `hset()` 호출 후에 이 코드를 실행하면 같은 문서 세 개가 그대로 남습니다. 쿼리는 같은 결과를 반환하지만 필드가 다른 순서로 나타날 수 있습니다.

!!! note "참고"

    `HIMPORT`에는 `redis-py` v8.1.0 이상이 필요하며, `redis-py`는 이 지원을 실험적 기능으로 표시하므로 API가 변경될 수 있습니다. Redis Cloud와 Redis Software는 `HIMPORT`를 지원하지 않습니다.

## 추가 정보

모든 쿼리 기능에 대한 전체 설명과 예제는 [Redis Search](../../ai/search-and-query/index.md) 문서를 참고하세요.
