<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/embeddings_cache/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 임베딩 캐싱하기

RedisVL은 임베딩 벡터를 관련 텍스트 및 메타데이터와 함께 저장하고 가져오는 `EmbeddingsCache`를 제공합니다. 이 캐시는 같은 임베딩을 자주 계산하는 애플리케이션에 유용합니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- `EmbeddingsCache`로 임베딩 벡터 저장하고 가져오기
- 효율적인 처리를 위해 배치 작업 사용하기
- 캐시 항목의 TTL(time-to-live) 구성하기
- 자동 캐싱을 위해 캐시를 벡터라이저와 통합하기

## 설정

먼저 필요한 라이브러리를 가져오겠습니다. HuggingFace의 텍스트 임베딩 모델을 사용하여 임베딩을 생성합니다.

```python
import os
import time
import numpy as np

# Disable tokenizers parallelism to avoid deadlocks
os.environ["TOKENIZERS_PARALLELISM"] = "False"

# Import the EmbeddingsCache
from redisvl.extensions.cache.embeddings import EmbeddingsCache
from redisvl.utils.vectorize import HFTextVectorizer
```

텍스트의 임베딩을 생성할 벡터라이저를 만들어 보겠습니다.

```python
# Initialize the vectorizer
vectorizer = HFTextVectorizer(
    model="redis/langcache-embed-v2",
    cache_folder=os.getenv("SENTENCE_TRANSFORMERS_HOME")
)
```

## EmbeddingsCache 초기화하기

이제 `EmbeddingsCache`를 초기화해 보겠습니다. 캐시가 임베딩과 관련 데이터를 저장하려면 Redis 연결이 필요합니다.

```python
# Initialize the embeddings cache
cache = EmbeddingsCache(
    name="embedcache",                  # name prefix for Redis keys
    redis_url="redis://localhost:6379",  # Redis connection URL
    ttl=None                            # Optional TTL in seconds (None means no expiration)
)
```

## 기본 사용법

### 임베딩 저장하기

텍스트를 임베딩과 함께 캐시에 저장해 보겠습니다. `set` 메서드는 다음 매개변수를 받습니다.

- `content`: 임베딩한 입력 텍스트
- `model_name`: 사용한 임베딩 모델의 이름
- `embedding`: 임베딩 벡터
- `metadata`: 임베딩과 연결된 선택적 메타데이터
- `ttl`: 이 특정 항목에 대한 선택적 TTL 재정의

```python
# Text to embed
text = "What is machine learning?"
model_name = "redis/langcache-embed-v2"

# Generate the embedding
embedding = vectorizer.embed(text)

# Optional metadata
metadata = {"category": "ai", "source": "user_query"}

# Store in cache
key = cache.set(
    content=text,
    model_name=model_name,
    embedding=embedding,
    metadata=metadata
)

print(f"Stored with key: {key[:15]}...")
```

```
Stored with key: embedcache:7edf...
```

### 임베딩 가져오기

캐시에서 임베딩을 가져오려면 원본 텍스트와 모델 이름으로 `get` 메서드를 사용합니다.

```python
# Retrieve from cache

if result := cache.get(content=text, model_name=model_name):
    print(f"Found in cache: {result['content']}")
    print(f"Model: {result['model_name']}")
    print(f"Metadata: {result['metadata']}")
    print(f"Embedding shape: {np.array(result['embedding']).shape}")
else:
    print("Not found in cache.")
```

```
Found in cache: What is machine learning?
Model: redis/langcache-embed-v2
Metadata: {'category': 'ai', 'source': 'user_query'}
Embedding shape: (768,)
```

### 존재 여부 확인하기

`exists` 메서드를 사용하면 임베딩을 가져오지 않고 캐시에 있는지 확인할 수 있습니다.

```python
# Check if existing text is in cache
exists = cache.exists(content=text, model_name=model_name)
print(f"First query exists in cache: {exists}")

# Check if a new text is in cache
new_text = "What is deep learning?"
exists = cache.exists(content=new_text, model_name=model_name)
print(f"New query exists in cache: {exists}")
```

```
First query exists in cache: True
New query exists in cache: False
```

### 항목 제거하기

캐시에서 항목을 제거하려면 `drop` 메서드를 사용합니다.

```python
# Remove from cache
cache.drop(content=text, model_name=model_name)

# Verify it's gone
exists = cache.exists(content=text, model_name=model_name)
print(f"After dropping: {exists}")
```

```
After dropping: False
```

## 고급 사용법

### 키 기반 작업

`EmbeddingsCache`는 고급 사용 사례에 유용할 수 있는, Redis 키로 직접 작업하는 메서드도 제공합니다.

```python
# Store an entry again
key = cache.set(
    content=text,
    model_name=model_name,
    embedding=embedding,
    metadata=metadata
)
print(f"Stored with key: {key[:15]}...")

# Check existence by key
exists_by_key = cache.exists_by_key(key)
print(f"Exists by key: {exists_by_key}")

# Retrieve by key
result_by_key = cache.get_by_key(key)
print(f"Retrieved by key: {result_by_key['content']}")

# Drop by key
cache.drop_by_key(key)
```

```
Stored with key: embedcache:7edf...
Exists by key: True
Retrieved by key: What is machine learning?
```

### 배치 작업

여러 임베딩으로 작업할 때 배치 작업을 사용하면 네트워크 왕복을 줄여 성능을 크게 개선할 수 있습니다. `EmbeddingsCache`는 배치를 효율적으로 처리하는, `m`("multi"를 의미) 접두사가 붙은 메서드를 제공합니다.

```python
# Create multiple embeddings
texts = [
    "What is machine learning?",
    "How do neural networks work?",
    "What is deep learning?"
]
embeddings = [vectorizer.embed(t) for t in texts]

# Prepare batch items as dictionaries
batch_items = [
    {
        "content": texts[0],
        "model_name": model_name,
        "embedding": embeddings[0],
        "metadata": {"category": "ai", "type": "question"}
    },
    {
        "content": texts[1],
        "model_name": model_name,
        "embedding": embeddings[1],
        "metadata": {"category": "ai", "type": "question"}
    },
    {
        "content": texts[2],
        "model_name": model_name,
        "embedding": embeddings[2],
        "metadata": {"category": "ai", "type": "question"}
    }
]

# Store multiple embeddings in one operation
keys = cache.mset(batch_items)
print(f"Stored {len(keys)} embeddings with batch operation")

# Check if multiple embeddings exist in one operation
exist_results = cache.mexists(texts, model_name)
print(f"All embeddings exist: {all(exist_results)}")

# Retrieve multiple embeddings in one operation
results = cache.mget(texts, model_name)
print(f"Retrieved {len(results)} embeddings in one operation")

# Delete multiple embeddings in one operation
cache.mdrop(texts, model_name)

# Alternative: key-based batch operations
# cache.mget_by_keys(keys)     # Retrieve by keys
# cache.mexists_by_keys(keys)  # Check existence by keys
# cache.mdrop_by_keys(keys)    # Delete by keys
```

```
Stored 3 embeddings with batch operation
All embeddings exist: True
Retrieved 3 embeddings in one operation
```

배치 작업은 많은 수의 임베딩으로 작업할 때 특히 유용합니다. 개별 작업과 같은 기능을 제공하지만 네트워크 왕복을 줄여 성능이 더 좋습니다.

비동기 애플리케이션에서는 `am` 접두사가 붙은 모든 배치 메서드의 비동기 버전도 사용할 수 있습니다(예: `amset`, `amget`, `amexists`, `amdrop`).

### TTL(Time-To-Live)로 작업하기

캐시를 초기화할 때 전역 TTL을 설정하거나 개별 항목에 TTL을 지정할 수 있습니다.

```python
# Create a cache with a default 5-second TTL
ttl_cache = EmbeddingsCache(
    name="ttl_cache",
    redis_url="redis://localhost:6379",
    ttl=5  # 5 second TTL
)

# Store an entry
key = ttl_cache.set(
    content=text,
    model_name=model_name,
    embedding=embedding
)

# Check if it exists
exists = ttl_cache.exists_by_key(key)
print(f"Immediately after setting: {exists}")

# Wait for it to expire
time.sleep(6)

# Check again
exists = ttl_cache.exists_by_key(key)
print(f"After waiting: {exists}")
```

```
Immediately after setting: True
After waiting: False
```

개별 항목에 대해 기본 TTL을 재정의할 수도 있습니다.

```python
# Store an entry with a custom 1-second TTL
key1 = ttl_cache.set(
    content="Short-lived entry",
    model_name=model_name,
    embedding=embedding,
    ttl=1  # Override with 1 second TTL
)

# Store another entry with the default TTL (5 seconds)
key2 = ttl_cache.set(
    content="Default TTL entry",
    model_name=model_name,
    embedding=embedding
    # No TTL specified = uses the default 5 seconds
)

# Wait for 2 seconds
time.sleep(2)

# Check both entries
exists1 = ttl_cache.exists_by_key(key1)
exists2 = ttl_cache.exists_by_key(key2)

print(f"Entry with custom TTL after 2 seconds: {exists1}")
print(f"Entry with default TTL after 2 seconds: {exists2}")

# Cleanup
ttl_cache.drop_by_key(key2)
```

```
Entry with custom TTL after 2 seconds: False
Entry with default TTL after 2 seconds: True
```

## 비동기 지원

`EmbeddingsCache`는 비동기 애플리케이션에서 사용할 수 있도록 모든 메서드의 비동기 버전을 제공합니다. 비동기 메서드에는 `a` 접두사가 붙습니다(예: `aset`, `aget`, `aexists`, `adrop`).

```python
async def async_cache_demo():
    # Store an entry asynchronously
    key = await cache.aset(
        content="Async embedding",
        model_name=model_name,
        embedding=embedding,
        metadata={"async": True}
    )

    # Check if it exists
    exists = await cache.aexists_by_key(key)
    print(f"Async set successful? {exists}")

    # Retrieve it
    result = await cache.aget_by_key(key)
    success = result is not None and result["content"] == "Async embedding"
    print(f"Async get successful? {success}")

    # Remove it
    await cache.adrop_by_key(key)

# Run the async demo
await async_cache_demo()
```

```
Async set successful? True
Async get successful? True
```

## 실제 예제

텍스트 분류 작업을 위한 간단한 임베딩 캐싱 시스템을 만들어 보겠습니다. 계산 시간을 절약하기 위해 새 임베딩을 계산하기 전에 캐시를 확인합니다.

```python
# Create a fresh cache for this example
example_cache = EmbeddingsCache(
    name="example_cache",
    redis_url="redis://localhost:6379",
    ttl=3600  # 1 hour TTL
)

vectorizer = HFTextVectorizer(
    model=model_name,
    cache=example_cache,
    cache_folder=os.getenv("SENTENCE_TRANSFORMERS_HOME")
)

# Simulate processing a stream of queries
queries = [
    "What is artificial intelligence?",
    "How does machine learning work?",
    "What is artificial intelligence?",  # Repeated query
    "What are neural networks?",
    "How does machine learning work?"   # Repeated query
]

# Process the queries and track statistics
total_queries = 0
cache_hits = 0

for query in queries:
    total_queries += 1

    # Check cache before computing
    before = example_cache.exists(content=query, model_name=model_name)
    if before:
        cache_hits += 1

    # Get embedding (will compute or use cache)
    embedding = vectorizer.embed(query)

# Report statistics
cache_misses = total_queries - cache_hits
hit_rate = (cache_hits / total_queries) * 100

print("\nStatistics:")
print(f"Total queries: {total_queries}")
print(f"Cache hits: {cache_hits}")
print(f"Cache misses: {cache_misses}")
print(f"Cache hit rate: {hit_rate:.1f}%")

# Cleanup
for query in set(queries):  # Use set to get unique queries
    example_cache.drop(content=query, model_name=model_name)
```

```
You try to use a model that was created with version 4.1.0, however, your version is 3.4.1. This might cause unexpected behavior or errors. In that case, try to update to the latest version.

Statistics:
Total queries: 5
Cache hits: 2
Cache misses: 3
Cache hit rate: 40.0%
```

## 성능 벤치마크

캐싱을 사용할 때와 사용하지 않을 때의 임베딩 성능, 그리고 배치 작업과 개별 작업의 성능을 비교하는 벤치마크를 실행해 보겠습니다.

```python
# Text to use for benchmarking
benchmark_text = "This is a benchmark text to measure the performance of embedding caching."

# Create a fresh cache for benchmarking
benchmark_cache = EmbeddingsCache(
    name="benchmark_cache",
    redis_url="redis://localhost:6379",
    ttl=3600  # 1 hour TTL
)
vectorizer.cache = benchmark_cache

# Number of iterations for the benchmark
n_iterations = 10

# Benchmark without caching
print("Benchmarking without caching:")
start_time = time.time()
for _ in range(n_iterations):
    embedding = vectorizer.embed(text, skip_cache=True)
no_cache_time = time.time() - start_time
print(f"Time taken without caching: {no_cache_time:.4f} seconds")
print(f"Average time per embedding: {no_cache_time/n_iterations:.4f} seconds")

# Benchmark with caching
print("\nBenchmarking with caching:")
start_time = time.time()
for _ in range(n_iterations):
    embedding = vectorizer.embed(text)
cache_time = time.time() - start_time
print(f"Time taken with caching: {cache_time:.4f} seconds")
print(f"Average time per embedding: {cache_time/n_iterations:.4f} seconds")

# Compare performance
speedup = no_cache_time / cache_time
latency_reduction = (no_cache_time/n_iterations) - (cache_time/n_iterations)
print(f"\nPerformance comparison:")
print(f"Speedup with caching: {speedup:.2f}x faster")
print(f"Time saved: {no_cache_time - cache_time:.4f} seconds ({(1 - cache_time/no_cache_time) * 100:.1f}%)")
print(f"Latency reduction: {latency_reduction:.4f} seconds per query")
```

```
Benchmarking without caching:
Time taken without caching: 0.4564 seconds
Average time per embedding: 0.0456 seconds

Benchmarking with caching:
Time taken with caching: 0.0619 seconds
Average time per embedding: 0.0062 seconds

Performance comparison:
Speedup with caching: 7.37x faster
Time saved: 0.3945 seconds (86.4%)
Latency reduction: 0.0395 seconds per query
```

## 임베딩 캐싱의 일반적인 사용 사례

임베딩 캐싱은 다음과 같은 시나리오에서 특히 유용합니다.

1. **검색 애플리케이션**: 자주 검색하는 쿼리의 임베딩을 캐싱하여 지연 시간을 줄입니다
2. **콘텐츠 추천 시스템**: 콘텐츠 항목의 임베딩을 캐싱하여 유사도 계산 속도를 높입니다
3. **API 서비스**: 유료 API를 통해 임베딩을 생성할 때 비용을 줄이고 응답 시간을 개선합니다
4. **배치 처리**: 중복된 텍스트가 있는 데이터 집합의 처리 속도를 높입니다
5. **챗봇과 가상 어시스턴트**: 일반적인 사용자 쿼리의 임베딩을 캐싱하여 더 빠르게 응답합니다
6. **개발** 워크플로

## 정리

Redis에 데이터가 남지 않도록 캐시를 정리해 보겠습니다.

```python
# Clean up all caches
cache.clear()
ttl_cache.clear()
example_cache.clear()
benchmark_cache.clear()
```

## 다음 단계

이제 임베딩 캐싱을 이해했으므로 다음 관련 안내서를 살펴보세요.

- [LLM 응답 캐싱하기](llmcache.md) - 의미 유사도를 기반으로 전체 LLM 응답 캐싱하기
- [벡터라이저로 임베딩 만들기](vectorizers.md) - 다양한 임베딩 프로바이더 알아보기
- [LLM 메시지 기록 관리하기](message_history.md) - 대화 기록 저장하고 가져오기

## 요약

`EmbeddingsCache`는 임베딩을 관련 텍스트 및 메타데이터와 함께 저장하고 가져오는 효율적인 방법을 제공합니다. 주요 기능은 다음과 같습니다.

- 개별 임베딩을 저장하고 가져오는 간단한 API(`set`/`get`)
- 여러 임베딩을 효율적으로 처리하는 배치 작업(`mset`/`mget`/`mexists`/`mdrop`)
- 임베딩과 함께 메타데이터 저장 지원
- 캐시 항목에 대해 구성 가능한 TTL
- 고급 사용 사례를 위한 키 기반 작업
- 비동기 애플리케이션에서 사용하기 위한 비동기 지원
- 상당한 성능 개선(배치 작업으로 15-20배 더 빠름)

`EmbeddingsCache`를 사용하면 계산 비용을 줄이고 임베딩에 의존하는 애플리케이션의 성능을 개선할 수 있습니다.
