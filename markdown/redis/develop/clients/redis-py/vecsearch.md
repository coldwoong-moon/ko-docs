<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/vecsearch/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 인덱싱 및 쿼리하기

Redis로 벡터 임베딩을 인덱싱하고 쿼리하는 방법 알아보기

[Redis Search](../../ai/search-and-query/index.md)를 사용하면 [해시](../../data-types/hashes.md)나 [JSON](../../data-types/json/index.md) 객체의 벡터 필드를 인덱싱할 수 있습니다(자세한 내용은 [벡터](../../ai/search-and-query/vectors/index.md) 레퍼런스 페이지 참고).
무엇보다도 벡터 필드에는 *텍스트 임베딩*을 저장할 수 있습니다. 텍스트 임베딩은 텍스트에 담긴 의미 정보를 AI가 생성한 벡터로 표현한 것입니다. 두 임베딩 사이의 [벡터 거리](../../ai/search-and-query/vectors/index.md#distance-metrics)는 두 임베딩이 의미적으로 얼마나 비슷한지 나타냅니다. 쿼리 텍스트에서 생성한 임베딩과 해시 또는 JSON 필드에 저장된 임베딩의 유사도를 비교하여, Redis는 의미 측면에서 쿼리와 가깝게 일치하는 문서를 가져올 수 있습니다.

아래 예제에서는 [`sentence-transformers`](https://pypi.org/project/sentence-transformers/) 라이브러리를 사용하여 벡터 임베딩을 생성하고, 이를 Redis Search로 저장하고 인덱싱합니다. 코드는 먼저 해시 문서로 시연하며, [JSON 문서와의 차이점](#differences-with-json-documents)은 별도 섹션에서 설명합니다.

!!! note "참고"

    [v6.0.0](https://github.com/redis/redis-py/releases/tag/v6.0.0)부터 `redis-py`는 기본적으로 쿼리 방언 2를 사용합니다.
    [`ft().search()`](https://redis.io/docs/latest/commands/ft.search/) 같은 Redis Search 메서드는 이 방언을 명시적으로 요청하여 서버에 설정된 기본값을 재정의합니다.
    자세한 내용은 [쿼리 방언](../../ai/search-and-query/advanced-concepts/dialects.md)을 참고하세요.

## 초기화

아직 설치하지 않았다면 [`redis-py`](index.md)를 설치하세요. 또한 다음 명령으로 `sentence-transformers`를 설치하세요.

```bash
pip install sentence-transformers
```

새 Python 소스 파일에서 먼저 필요한 클래스를 가져오세요.

```python
from sentence_transformers import SentenceTransformer
from redis.commands.search.query import Query
from redis.commands.search.field import TextField, TagField, VectorField
from redis.commands.search.index_definition import IndexDefinition, IndexType
from redis.commands.json.path import Path

import numpy as np
import redis
```

기초: 벡터 임베딩, Redis 작업, 검색 기능에 필요한 라이브러리 가져오기

첫 번째로 가져온 것은 텍스트에서 임베딩을 생성하는 `SentenceTransformer` 클래스입니다.
여기서는 임베딩에 [`all-MiniLM-L6-v2`](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) 모델을 사용하는 `SentenceTransformer` 인스턴스를 만듭니다. 이 모델은 입력 텍스트의 길이에 관계없이 384차원 벡터를 생성하지만, 입력은 256개 토큰으로 잘린다는 점에 유의하세요(토큰이 원래 텍스트와 어떤 관련이 있는지는 [Hugging Face](https://huggingface.co/) 문서의 [워드피스 토큰화](https://huggingface.co/learn/nlp-course/en/chapter6/6) 참고).

```python
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
```

기초: 텍스트에서 벡터 임베딩을 생성하기 위해 SentenceTransformer 모델 초기화하기

## 인덱스 만들기

Redis에 연결하고 이전에 `vector_idx`라는 이름으로 만든 인덱스가 있으면 삭제하세요. (인덱스가 아직 없으면 `dropindex()` 호출이 예외를 발생시키므로 `try: except:` 블록이 필요합니다.)

```python
r = redis.Redis(decode_responses=True)

try:
    r.ft("vector_idx").dropindex(True)
except redis.exceptions.ResponseError:
    pass
```

기초: Redis 서버에 연결하고 기존 벡터 인덱스 정리하기

다음으로 인덱스를 만드세요.
아래 예제의 스키마는 저장소로 해시 객체를 지정하며 세 개의 필드를 포함합니다. 인덱싱할 텍스트 내용, 텍스트의 '장르'를 나타내는 [태그](../../ai/search-and-query/advanced-concepts/tags.md) 필드, 원래 텍스트 내용에서 생성한 임베딩 벡터입니다. `embedding` 필드는 [HNSW](../../ai/search-and-query/vectors/index.md#hnsw-index) 인덱싱, [L2](../../ai/search-and-query/vectors/index.md#distance-metrics) 벡터 거리 측정 기준, 벡터의 구성 요소를 나타내는 `Float32` 값, 그리고 `all-MiniLM-L6-v2` 임베딩 모델에 필요한 384차원을 지정합니다.

```python
schema = (
    TextField("content"),
    TagField("genre"),
    VectorField("embedding", "HNSW", {
        "TYPE": "FLOAT32",
        "DIM": 384,
        "DISTANCE_METRIC":"L2"
    })
)

r.ft("vector_idx").create_index(
    schema,
    definition=IndexDefinition(
        prefix=["doc:"], index_type=IndexType.HASH
    )
)
```

기초: HNSW 알고리즘과 L2 거리 측정 기준으로 해시 문서의 벡터 검색 인덱스 만들기

### SQ8로 벡터 압축하기

Redis 8.12부터 `HNSW` 필드는 [SQ8](../../ai/search-and-query/vectors/index.md#hnsw-vector-compression)로 벡터를 저장할 수 있습니다. SQ8은 검색 정확도가 다소 낮아지는 대신 메모리를 덜 사용하는 8비트 스칼라 양자화입니다. 이를 사용하려면 `VectorField`에 전달하는 속성에 `COMPRESSION`(`"SQ8"`로 설정)을 추가하세요. `TRAINING_THRESHOLD`를 추가할 수도 있습니다.
훈련 임곗값은 Redis가 양자화 매개변수를 학습하기 전에 필드가 전체 정밀도로 유지하는 벡터의 수입니다.
SQ8은 `FLOAT32` 벡터와 `FLOAT16` 벡터만 지원합니다. 클라이언트는 이를 확인하지 않으므로, 다른 타입을 사용하면 인덱스를 만들 때 서버가 거부합니다.

```python
schema = (
    VectorField(
        "embedding",
        "HNSW",
        {
            "TYPE": "FLOAT32",
            "DIM": 4,
            "DISTANCE_METRIC": "COSINE",
            "COMPRESSION": "SQ8",
            "TRAINING_THRESHOLD": 1024,
        },
    ),
)

res1 = r.ft("sq8_idx").create_index(
    schema,
    definition=IndexDefinition(prefix=["sq8:"], index_type=IndexType.HASH),
)
print(res1)
# >>> OK

attrs = r.ft("sq8_idx").info()["attributes"][0]
field = dict(zip(attrs[::2], attrs[1::2]))
print(field["compression"])
# >>> SQ8
print(field["training_threshold"])
# >>> 1024
```

벡터 압축: SQ8 압축과 훈련 임곗값으로 HNSW 벡터 필드를 만든 다음 FT.INFO가 보고하는 설정 확인하기

## 데이터 추가하기

이제 데이터 객체를 제공할 수 있습니다. 인덱스 정의에 지정된 `doc:` 접두사를 사용하면 [`hset()`](https://redis.io/docs/latest/commands/hset/)으로 추가할 때 자동으로 인덱싱됩니다.

아래와 같이 `SentenceTransformer`의 `model.encode()` 메서드를 사용하여 `content` 필드를 나타내는 임베딩을 만드세요.
`model.encode()` 호출 뒤에 오는 `astype()` 옵션은 `float32` 값의 벡터를 원한다는 것을 지정합니다. `tobytes()` 옵션은 벡터의 구성 요소를 하나의 바이너리 문자열로 함께 인코딩합니다.
해시를 인덱싱하거나 쿼리를 실행할 때는 바이너리 문자열 표현을 사용하세요(단, [JSON 문서](#differences-with-json-documents)에는 `float` 리스트를 사용하세요).

```python
content = "That is a very happy person"

r.hset("doc:0", mapping={
    "content": content,
    "genre": "persons",
    "embedding": model.encode(content).astype(np.float32).tobytes(),
})

content = "That is a happy dog"

r.hset("doc:1", mapping={
    "content": content,
    "genre": "pets",
    "embedding": model.encode(content).astype(np.float32).tobytes(),
})

content = "Today is a sunny day"

r.hset("doc:2", mapping={
    "content": content,
    "genre": "weather",
    "embedding": model.encode(content).astype(np.float32).tobytes(),
})
```

기초: 텍스트 내용에서 생성한 벡터 임베딩과 함께 해시 문서 저장하기

### HIMPORT를 사용한 대량 가져오기

Redis Open Source 8.10부터는 [`HIMPORT`](https://redis.io/docs/latest/commands/himport/) 명령 계열로도 문서를 추가할 수 있습니다. 이 명령은 `hset()`과 같은 해시를 만들지만, Redis가 해시를 [압축 해시](../../data-types/hashes.md#compact-hashes)로 저장할 수 있게 해 줍니다. 압축 해시는 많은 키가 같은 필드 이름을 공유할 때 메모리를 덜 사용합니다. Redis Search는 이러한 해시를 같은 방식으로 인덱싱합니다.

[`himport_prepare()`](https://redis.io/docs/latest/commands/himport-prepare/)로 필드 이름을 한 번 선언한 다음, [`himport_set()`](https://redis.io/docs/latest/commands/himport-set/)으로 각 문서를 만들면서 필드 이름과 같은 순서로 값만 전달하세요. [파이프라인](transpipe.md)을 사용하면 모든 가져오기를 한 번의 왕복으로 보낼 수 있습니다.

```python
r.himport_prepare("doc", ["content", "genre", "embedding"])

docs = [
    ("doc:0", "That is a very happy person", "persons"),
    ("doc:1", "That is a happy dog", "pets"),
    ("doc:2", "Today is a sunny day", "weather"),
]

with r.pipeline(transaction=False) as pipe:
    for key, content, genre in docs:
        pipe.himport_set(key, "doc", [
            content,
            genre,
            model.encode(content).astype(np.float32).tobytes(),
        ])
    pipe.execute()
```

대량 수집: HIMPORT PREPARE와 HIMPORT SET 호출의 파이프라인을 사용하여 벡터 임베딩이 있는 해시 문서를 압축 해시로 가져오기

`himport_set()`은 기존 키를 대체하므로, `hset()` 호출 후에 이 코드를 실행하면 같은 문서 세 개가 그대로 남습니다.

!!! note "참고"

    `HIMPORT`에는 `redis-py` v8.1.0 이상이 필요하며, `redis-py`는 이 지원을 실험적 기능으로 표시하므로 API가 변경될 수 있습니다. Redis Cloud와 Redis Software는 `HIMPORT`를 지원하지 않습니다.

## 쿼리 실행하기

인덱스를 만들고 데이터를 추가했으면 쿼리를 실행할 준비가 된 것입니다.
쿼리를 실행하려면 선택한 쿼리 텍스트로 또 다른 임베딩 벡터를 만들어야 합니다. Redis는 쿼리를 실행할 때 쿼리 벡터와 인덱스에 있는 각 임베딩 벡터 사이의 유사도를 계산합니다. 그런 다음 이 숫자 유사도 값의 순서로 결과의 순위를 매깁니다.

아래 코드는 인덱싱할 때와 마찬가지로 `model.encode()`를 사용하여 쿼리 임베딩을 만들고, 쿼리가 실행될 때 이를 매개변수로 전달합니다(임베딩과 함께 쿼리 매개변수를 사용하는 방법에 대한 자세한 내용은 [벡터 검색](../../ai/search-and-query/query/vector-search.md) 참고).

```python
q = Query(
    "*=>[KNN 3 @embedding $vec AS vector_distance]"
).return_field("vector_distance").return_field("content").dialect(2)

query_text = "That is a happy person"

res = r.ft("vector_idx").search(
    q, query_params={
        "vec": model.encode(query_text).astype(np.float32).tobytes()
    }
)

print(res)
```

벡터 유사도 검색: L2 거리를 사용하여 쿼리 임베딩을 인덱싱된 벡터와 비교해 의미적으로 비슷한 문서 찾기

이제 코드를 실행할 준비가 되었지만, 처음 실행할 때는 완료되기까지 시간이 걸릴 수 있다는 점에 유의하세요(`sentence-transformers`가 임베딩을 생성하기 전에 `all-MiniLM-L6-v2` 모델 데이터를 내려받아야 하기 때문입니다). 코드를 실행하면 다음 결과 객체가 출력됩니다(여기서는 명확성을 위해 서식을 약간 조정했습니다).

```
Result{
    3 total,
    docs: [
        Document {
            'id': 'doc:0',
            'payload': None,
            'vector_distance': '0.114169985056',
            'content': 'That is a very happy person'
        },
        Document {
            'id': 'doc:1',
            'payload': None,
            'vector_distance': '0.610845386982',
            'content': 'That is a happy dog'
        },
        Document {
            'id': 'doc:2',
            'payload': None,
            'vector_distance': '1.48624813557',
            'content': 'Today is a sunny day'
        }
    ]
}
```

정확한 거리는 시스템에 따라 약간 다를 수 있습니다.

결과는 `vector_distance` 필드의 값에 따라 정렬되며, 거리가 가장 짧은 것이 쿼리와의 유사도가 가장 높다는 점에 유의하세요.
예상할 수 있듯이, 내용 텍스트가 *"That is a very happy person"*인 `doc:0`의 결과가 쿼리 텍스트 *"That is a happy person"*과 의미가 가장 비슷한 결과입니다.

## JSON 문서와의 차이점

JSON 문서의 인덱싱은 해시 인덱싱과 비슷하지만 몇 가지 중요한 차이점이 있습니다. JSON은 중첩된 필드로 훨씬 더 풍부한 데이터 모델링을 할 수 있으므로, 인덱싱하려는 각 필드를 식별하기 위해 스키마에 [경로](../../data-types/json/path.md)를 제공해야 합니다. 그러나 (`as_name` 키워드 인수를 사용하여) 각 경로에 짧은 별칭을 선언하면 모든 쿼리에 경로 전체를 입력하지 않아도 됩니다. 또한 인덱스를 만들 때 `IndexType.JSON`을 지정해야 합니다.

아래 코드는 이러한 차이점을 보여 주지만, 그 밖의 부분은 앞에서 해시에 대해 만든 인덱스와 매우 비슷합니다.

```python
schema = (
    TextField("$.content", as_name="content"),
    TagField("$.genre", as_name="genre"),
    VectorField(
        "$.embedding", "HNSW", {
            "TYPE": "FLOAT32",
            "DIM": 384,
            "DISTANCE_METRIC": "L2"
        },
        as_name="embedding"
    )
)

r.ft("vector_json_idx").create_index(
    schema,
    definition=IndexDefinition(
        prefix=["jdoc:"], index_type=IndexType.JSON
    )
)
```

기초: JSON 경로와 필드 별칭으로 JSON 문서의 벡터 검색 인덱스 만들기

데이터를 추가할 때는 [`hset()`](https://redis.io/docs/latest/commands/hset/) 대신 [`json().set()`](https://redis.io/docs/latest/commands/json.set)을 사용하세요. 필드를 지정하는 딕셔너리의 구조는 `hset()`에 사용한 것과 같지만, `json().set()`은 `mapping` 키워드 인수 대신 위치 인수로 딕셔너리를 받습니다.

JSON 인덱싱의 중요한 차이점은 벡터를 바이너리 문자열 대신 리스트로 지정한다는 것입니다. 해시에서처럼 `tobytes()`를 사용하는 대신 `tolist()` 메서드를 사용하여 리스트를 생성하세요.

```python
content = "That is a very happy person"

r.json().set("jdoc:0", Path.root_path(), {
    "content": content,
    "genre": "persons",
    "embedding": model.encode(content).astype(np.float32).tolist(),
})

content = "That is a happy dog"

r.json().set("jdoc:1", Path.root_path(), {
    "content": content,
    "genre": "pets",
    "embedding": model.encode(content).astype(np.float32).tolist(),
})

content = "Today is a sunny day"

r.json().set("jdoc:2", Path.root_path(), {
    "content": content,
    "genre": "weather",
    "embedding": model.encode(content).astype(np.float32).tolist(),
})
```

기초: 벡터 임베딩을 리스트로 하여 JSON 문서 저장하기(해시의 바이너리 형식과 다름)

쿼리는 해시 문서의 쿼리와 거의 같습니다. 이는 JSON 경로의 별칭을 적절하게 선택하면 복잡한 쿼리를 작성하지 않아도 된다는 것을 보여 줍니다. 주목할 중요한 점은 JSON의 `embedding` 필드 데이터를 리스트로 지정했더라도 쿼리의 벡터 매개변수는 여전히 (`tobytes()` 메서드를 사용하여) 바이너리 문자열로 지정한다는 것입니다.

```python
q = Query(
    "*=>[KNN 3 @embedding $vec AS vector_distance]"
).return_field("vector_distance").return_field("content").dialect(2)

query_text = "That is a happy person"

res = r.ft("vector_json_idx").search(
    q, query_params={
        "vec": model.encode(query_text).astype(np.float32).tobytes()
    }
)

print(repr(res))
```

벡터 유사도 검색: 구문을 단순화하는 필드 별칭과 벡터 임베딩을 사용하여 JSON 문서 쿼리하기

키의 `jdoc:` 접두사를 제외하면 JSON 쿼리의 결과는 해시와 같습니다.

```
Result{
    3 total,
    docs: [
        Document {
            'id': 'jdoc:0',
            'payload': None,
            'vector_distance': '0.114169985056',
            'content': 'That is a very happy person'
        },
            .
            .
            .
```

## 더 알아보기

벡터의 인덱싱 옵션, 거리 측정 기준, 쿼리 형식에 대한 자세한 내용은 [벡터 검색](../../ai/search-and-query/query/vector-search.md)을 참고하세요.

직접 구축하지 않고 AI 에이전트에 관리형 메모리와 컨텍스트를 추가하려면 [Redis Iris](https://redis.io/docs/latest/develop/ai/context-engine/)를 참고하세요.
