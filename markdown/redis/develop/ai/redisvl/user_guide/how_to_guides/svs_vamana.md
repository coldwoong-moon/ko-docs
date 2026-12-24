<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/svs_vamana/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# SVS-VAMANA로 인덱스 최적화하기

이 안내서에서는 메모리 사용량을 줄이는 압축 방법에 최적화된 그래프 기반 벡터 검색 알고리즘인 SVS-VAMANA(VAMANA 그래프 알고리즘을 사용한 Scalable Vector Search)를 다룹니다. 이 알고리즘은 Vamana 그래프 알고리즘과 고급 압축 기법(LVQ와 LeanVec)을 결합하며 Intel 하드웨어에 최적화되어 있습니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- Redis >= 8.2.0 및 Redis Search >= 2.8.10인 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

**참고:** SVS-VAMANA는 FLOAT16과 FLOAT32 데이터 타입만 지원합니다.

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- 벡터 검색에 SVS-VAMANA를 언제 사용할지 이해하기
- 메모리 최적화를 위한 압축 설정 구성하기
- 자동 최적화에 CompressionAdvisor 사용하기
- 메모리 사용량, 속도, 검색 품질 사이에서 절충하기

**SVS-VAMANA는 다음을 제공합니다.**

- 그래프 기반 알고리즘을 사용한 **빠른 근사 최근접 이웃 검색**
- 메모리를 최대 87.5% 절약하는 **벡터 압축**(LVQ, LeanVec)
- **차원 축소**(선택 사항, LeanVec 사용 시)
- CompressionAdvisor를 통한 **자동 성능 최적화**

**다음과 같은 경우 SVS-VAMANA를 사용하세요.**

- 메모리 비용이 큰 대규모 데이터 집합
- 메모리 기반 요금제를 사용하는 클라우드 배포
- 90-95%의 재현율이 허용되는 경우
- LeanVec 압축을 사용하는 고차원 벡터(1024차원 초과)

```python
# Import necessary modules
import numpy as np
from redisvl.index import SearchIndex
from redisvl.query import VectorQuery
from redisvl.utils import CompressionAdvisor
from redisvl.redis.utils import array_to_buffer

# Set random seed for reproducible results
np.random.seed(42)
```

```python
# Redis connection
REDIS_URL = "redis://localhost:6379"
```

## CompressionAdvisor로 빠르게 시작하기

SVS-VAMANA를 시작하는 가장 쉬운 방법은 벡터 차원과 성능 우선순위에 따라 최적의 구성을 자동으로 추천하는 `CompressionAdvisor` 유틸리티를 사용하는 것입니다.

```python
# Get recommended configuration for common embedding dimensions
dims = 1024  # Common embedding dimensions (works reliably with SVS-VAMANA)

config = CompressionAdvisor.recommend(
    dims=dims,
    priority="balanced"  # Options: "memory", "speed", "balanced"
)

print("Recommended Configuration:")
for key, value in config.model_dump().items():
    print(f"  {key}: {value}")

# Estimate memory savings
savings = CompressionAdvisor.estimate_memory_savings(
    config.compression,
    dims,
    config.reduce
)
print(f"\nEstimated Memory Savings: {savings}%")
```

```
Recommended Configuration:
  algorithm: svs-vamana
  datatype: float16
  compression: LeanVec4x8
  reduce: 512
  graph_max_degree: 64
  construction_window_size: 300
  search_window_size: 30

Estimated Memory Savings: 81.2%
```

## SVS-VAMANA 인덱스 만들기

추천된 구성을 사용하여 인덱스를 만들어 보겠습니다. 텍스트 콘텐츠와 벡터 임베딩이 있는 간단한 스키마를 사용합니다.

```python
# Create index schema with recommended SVS-VAMANA configuration
config_dict = config.model_dump(exclude_none=True)
schema = {
    "index": {
        "name": "svs_demo",
        "prefix": "doc",
    },
    "fields": [
        {"name": "content", "type": "text"},
        {"name": "category", "type": "tag"},
        {
            "name": "embedding",
            "type": "vector",
            "attrs": {
                "dims": dims,
                **config_dict,  # Use the recommended configuration
                "distance_metric": "cosine"
            }
        }
    ]
}

# Create the index
index = SearchIndex.from_dict(schema, redis_url=REDIS_URL)
index.create(overwrite=True)

print(f"✅ Created SVS-VAMANA index: {index.name}")
print(f"   Algorithm: {config.algorithm}")
print(f"   Compression: {config.compression}")
print(f"   Dimensions: {dims}")
if config.reduce is not None:
    print(f"   Reduced to: {config.reduce} dimensions")
```

```
✅ Created SVS-VAMANA index: svs_demo
   Algorithm: svs-vamana
   Compression: LeanVec4x8
   Dimensions: 1024
   Reduced to: 512 dimensions
```

## 샘플 데이터 로드하기

SVS-VAMANA 검색 기능을 보여 주기 위해 임베딩이 있는 샘플 문서를 만들어 보겠습니다.

```python
# Generate sample data
sample_documents = [
    {"content": "Machine learning algorithms for data analysis", "category": "technology"},
    {"content": "Natural language processing and text understanding", "category": "technology"},
    {"content": "Computer vision and image recognition systems", "category": "technology"},
    {"content": "Delicious pasta recipes from Italy", "category": "food"},
    {"content": "Traditional French cooking techniques", "category": "food"},
    {"content": "Healthy meal planning and nutrition", "category": "food"},
    {"content": "Travel guide to European destinations", "category": "travel"},
    {"content": "Adventure hiking in mountain regions", "category": "travel"},
    {"content": "Cultural experiences in Asian cities", "category": "travel"},
    {"content": "Financial planning for retirement", "category": "finance"},
]

# Generate random embeddings for demonstration
# In practice, you would use a real embedding model
data_to_load = []

# Use reduced dimensions if LeanVec compression is applied
vector_dims = config.reduce if config.reduce is not None else dims
print(f"Creating vectors with {vector_dims} dimensions (reduced from {dims} if applicable)")

for i, doc in enumerate(sample_documents):
    # Create a random vector with some category-based clustering
    base_vector = np.random.random(vector_dims).astype(np.float32)
    
    # Add some category-based similarity (optional, for demo purposes)
    category_offset = hash(doc["category"]) % 100 / 1000.0
    base_vector[0] += category_offset
    
    # Convert to the datatype specified in config
    if config.datatype == "float16":
        base_vector = base_vector.astype(np.float16)
    
    data_to_load.append({
        "content": doc["content"],
        "category": doc["category"],
        "embedding": array_to_buffer(base_vector, dtype=config.datatype)
    })

# Load data into the index
index.load(data_to_load)
print(f"✅ Loaded {len(data_to_load)} documents into the index")

# Wait a moment for indexing to complete
import time
time.sleep(2)

# Verify the data was loaded
info = index.info()
print(f"   Index now contains {info.get('num_docs', 0)} documents")
```

```
Creating vectors with 512 dimensions (reduced from 1024 if applicable)
✅ Loaded 10 documents into the index
   Index now contains 0 documents
```

## 벡터 검색 수행하기

이제 SVS-VAMANA 인덱스를 사용하여 벡터 유사도 검색을 수행해 보겠습니다.

```python
# Create a query vector (in practice, this would be an embedding of your query text)
# Important: Query vector must match the index datatype and dimensions
vector_dims = config.reduce if config.reduce is not None else dims
if config.datatype == "float16":
    query_vector = np.random.random(vector_dims).astype(np.float16)
else:
    query_vector = np.random.random(vector_dims).astype(np.float32)

# Perform a vector similarity search
query = VectorQuery(
    vector=query_vector.tolist(),
    vector_field_name="embedding",
    return_fields=["content", "category"],
    num_results=5
)

results = index.query(query)

print("🔍 Vector Search Results:")
print("=" * 50)
for i, result in enumerate(results, 1):
    distance = result.get('vector_distance', 'N/A')
    print(f"{i}. [{result['category']}] {result['content']}")
    print(f"   Distance: {distance:.4f}" if isinstance(distance, (int, float)) else f"   Distance: {distance}")
    print()
```

```
🔍 Vector Search Results:
==================================================
```

## 성능 튜닝을 위한 런타임 매개변수

SVS-VAMANA는 인덱스를 다시 만들지 않고 쿼리 시점에 조정할 수 있는 런타임 매개변수를 지원합니다. 이러한 매개변수를 사용하면 검색 속도와 정확도 사이의 절충을 미세 조정할 수 있습니다.

**사용 가능한 런타임 매개변수:**

- **`search_window_size`**: KNN 검색 중 검색 윈도우의 크기를 제어합니다(높을수록 재현율이 좋고 검색이 느림)
- **`epsilon`**: 범위 쿼리의 근사 계수입니다(기본값: 0.01)
- **`use_search_history`**: 검색 버퍼를 사용할지 여부입니다(OFF/ON/AUTO, 기본값: AUTO)
- **`search_buffer_capacity`**: 2단계 압축을 위한 튜닝 매개변수입니다(기본값: search_window_size)

이러한 매개변수가 검색 성능에 어떤 영향을 주는지 살펴보겠습니다.

```python
# Example 1: Basic query with default parameters
basic_query = VectorQuery(
    vector=query_vector.tolist(),
    vector_field_name="embedding",
    return_fields=["content", "category"],
    num_results=5
)

print("🔍 Basic Query (default parameters):")
results = index.query(basic_query)
print(f"Found {len(results)} results\n")

# Example 2: Query with tuned runtime parameters for higher recall
tuned_query = VectorQuery(
    vector=query_vector.tolist(),
    vector_field_name="embedding",
    return_fields=["content", "category"],
    num_results=5,
    search_window_size=40,      # Larger window for better recall
    use_search_history='ON',    # Use search history
    search_buffer_capacity=50   # Larger buffer capacity
)

print("🎯 Tuned Query (higher recall parameters):")
results = index.query(tuned_query)
print(f"Found {len(results)} results")
print("\nNote: Higher search_window_size improves recall but may increase latency")
```

```
🔍 Basic Query (default parameters):
Found 0 results

🎯 Tuned Query (higher recall parameters):
Found 0 results

Note: Higher search_window_size improves recall but may increase latency
```

### SVS-VAMANA를 사용한 범위 쿼리

범위 쿼리는 특정 거리 임곗값 안에 있는 모든 벡터를 찾습니다. 범위 쿼리에서는 `epsilon` 매개변수를 사용하여 근사 계수를 제어할 수 있습니다.

```python
from redisvl.query import VectorRangeQuery

# Range query with epsilon parameter for approximation control
# Note: search_window_size and use_search_history are only supported for KNN queries (VectorQuery),
# not for range queries (VectorRangeQuery). Use epsilon to control the approximation factor.
range_query = VectorRangeQuery(
    vector=query_vector.tolist(),
    vector_field_name="embedding",
    return_fields=["content", "category"],
    distance_threshold=0.3,
    epsilon=0.05,               # Approximation factor for range queries
)

results = index.query(range_query)
print(f"🎯 Range Query Results: Found {len(results)} vectors within distance threshold 0.3")
for i, result in enumerate(results[:3], 1):
    distance = result.get('vector_distance', 'N/A')
    print(f"{i}. {result['content'][:50]}... (distance: {distance})")
```

```
🎯 Range Query Results: Found 0 vectors within distance threshold 0.3
```

## 압축 유형 이해하기

SVS-VAMANA는 메모리 사용량과 검색 품질 사이에서 절충하는 여러 압축 알고리즘을 지원합니다. 사용할 수 있는 옵션을 살펴보겠습니다.

```python
# Compare different compression priorities
print("Compression Recommendations for Different Priorities:")
print("=" * 60)

priorities = ["memory", "speed", "balanced"]
for priority in priorities:
    config = CompressionAdvisor.recommend(dims=dims, priority=priority)
    savings = CompressionAdvisor.estimate_memory_savings(
        config.compression,
        dims,
        config.reduce
    )
    
    print(f"\n{priority.upper()} Priority:")
    print(f"  Compression: {config.compression}")
    print(f"  Datatype: {config.datatype}")
    if config.reduce is not None:
        print(f"  Dimensionality reduction: {dims} → {config.reduce}")
    print(f"  Search window size: {config.search_window_size}")
    print(f"  Memory savings: {savings}%")
```

```
Compression Recommendations for Different Priorities:
============================================================

MEMORY Priority:
  Compression: LeanVec4x8
  Datatype: float16
  Dimensionality reduction: 1024 → 512
  Search window size: 20
  Memory savings: 81.2%

SPEED Priority:
  Compression: LeanVec4x8
  Datatype: float16
  Dimensionality reduction: 1024 → 256
  Search window size: 40
  Memory savings: 90.6%

BALANCED Priority:
  Compression: LeanVec4x8
  Datatype: float16
  Dimensionality reduction: 1024 → 512
  Search window size: 30
  Memory savings: 81.2%
```

## 압축 유형 설명

SVS-VAMANA는 여러 압축 알고리즘을 제공합니다.

### LVQ(Learned Vector Quantization)

- **LVQ4**: 차원당 4비트(메모리 87.5% 절약)
- **LVQ4x4**: 차원당 8비트(메모리 75% 절약)
- **LVQ4x8**: 차원당 12비트(메모리 62.5% 절약)
- **LVQ8**: 차원당 8비트(메모리 75% 절약)

### LeanVec(압축 + 차원 축소)

- **LeanVec4x8**: 차원당 12비트 + 차원 축소
- **LeanVec8x8**: 차원당 16비트 + 차원 축소

CompressionAdvisor는 벡터 차원과 우선순위에 따라 가장 좋은 압축 유형을 자동으로 선택합니다.

```python
# Demonstrate compression savings for different vector dimensions
test_dimensions = [384, 768, 1024, 1536, 3072]

print("Memory Savings by Vector Dimension:")
print("=" * 50)
print(f"{'Dims':<6} {'Compression':<12} {'Savings':<8} {'Strategy'}")
print("-" * 50)

for dims in test_dimensions:
    config = CompressionAdvisor.recommend(dims=dims, priority="balanced")
    savings = CompressionAdvisor.estimate_memory_savings(
        config.compression,
        dims,
        config.reduce
    )
    
    strategy = "LeanVec" if dims >= 1024 else "LVQ"
    print(f"{dims:<6} {config.compression:<12} {savings:>6.1f}% {strategy}")
```

```
Memory Savings by Vector Dimension:
==================================================
Dims   Compression  Savings  Strategy
--------------------------------------------------
384    LVQ4x4         75.0% LVQ
768    LVQ4x4         75.0% LVQ
1024   LeanVec4x8     81.2% LeanVec
1536   LeanVec4x8     81.2% LeanVec
3072   LeanVec4x8     81.2% LeanVec
```

## SVS-VAMANA를 사용한 하이브리드 쿼리

SVS-VAMANA를 다른 Redis 검색 기능과 결합하면 벡터 유사도 검색을 수행하면서 메타데이터로 필터링하는 강력한 하이브리드 쿼리를 만들 수 있습니다.

```python
# Perform a hybrid search: vector similarity + category filter
hybrid_query = VectorQuery(
    vector=query_vector.tolist(),
    vector_field_name="embedding",
    return_fields=["content", "category"],
    num_results=3
)

# Add a filter to only search within "technology" category
hybrid_query.set_filter("@category:{technology}")

filtered_results = index.query(hybrid_query)

print("🔍 Hybrid Search Results (Technology category only):")
print("=" * 55)
for i, result in enumerate(filtered_results, 1):
    distance = result.get('vector_distance', 'N/A')
    print(f"{i}. [{result['category']}] {result['content']}")
    print(f"   Distance: {distance:.4f}" if isinstance(distance, (int, float)) else f"   Distance: {distance}")
    print()
```

```
🔍 Hybrid Search Results (Technology category only):
=======================================================
```

## 성능 모니터링

SVS-VAMANA 인덱스의 성능 특성을 이해하기 위해 인덱스 통계를 살펴보겠습니다.

```python
# Get detailed index information
info = index.info()

print("📊 Index Statistics:")
print("=" * 30)
print(f"Documents: {info.get('num_docs', 0)}")

# Handle vector_index_sz_mb which might be a string
vector_size = info.get('vector_index_sz_mb', 0)
if isinstance(vector_size, str):
    try:
        vector_size = float(vector_size)
    except ValueError:
        vector_size = 0.0
print(f"Vector index size: {vector_size:.2f} MB")

# Handle total_indexing_time which might also be a string
indexing_time = info.get('total_indexing_time', 0)
if isinstance(indexing_time, str):
    try:
        indexing_time = float(indexing_time)
    except ValueError:
        indexing_time = 0.0
print(f"Total indexing time: {indexing_time:.2f} seconds")

# Calculate memory efficiency
if info.get('num_docs', 0) > 0 and vector_size > 0:
    mb_per_doc = vector_size / info.get('num_docs', 1)
    print(f"Memory per document: {mb_per_doc:.4f} MB")
    
    # Estimate for larger datasets
    for scale in [1000, 10000, 100000]:
        estimated_mb = mb_per_doc * scale
        print(f"Estimated size for {scale:,} docs: {estimated_mb:.1f} MB")
else:
    print("Memory efficiency calculation requires documents and vector index size > 0")
```

```
📊 Index Statistics:
==============================
Documents: 0
Vector index size: 0.00 MB
Total indexing time: 0.27 seconds
Memory efficiency calculation requires documents and vector index size > 0
```

## 고급 수동 구성

SVS-VAMANA 매개변수를 완전히 제어하고 싶은 고급 사용자는 CompressionAdvisor를 사용하는 대신 알고리즘을 수동으로 구성할 수 있습니다.

```python
# Example of manual SVS-VAMANA configuration
manual_schema = {
    "index": {
        "name": "svs_manual",
        "prefix": "manual",
    },
    "fields": [
        {"name": "content", "type": "text"},
        {
            "name": "embedding",
            "type": "vector",
            "attrs": {
                "dims": 768,
                "algorithm": "svs-vamana",
                "datatype": "float32",
                "distance_metric": "cosine",
                
                # Graph construction parameters
                "graph_max_degree": 64,           # Higher = better recall, more memory
                "construction_window_size": 300,  # Higher = better quality, slower build
                
                # Search parameters
                "search_window_size": 40,         # Higher = better recall, slower search
                
                # Compression settings
                "compression": "LVQ4x4",          # Choose compression type
                "training_threshold": 10000,      # Min vectors before compression training
            }
        }
    ]
}

print("Manual SVS-VAMANA Configuration:")
print("=" * 40)
vector_attrs = manual_schema["fields"][1]["attrs"]
for key, value in vector_attrs.items():
    if key != "dims":  # Skip dims as it's obvious
        print(f"  {key}: {value}")

# Calculate memory savings for this configuration
manual_savings = CompressionAdvisor.estimate_memory_savings(
    "LVQ4x4", 768, None
)
print(f"\nEstimated memory savings: {manual_savings}%")
```

```
Manual SVS-VAMANA Configuration:
========================================
  algorithm: svs-vamana
  datatype: float32
  distance_metric: cosine
  graph_max_degree: 64
  construction_window_size: 300
  search_window_size: 40
  compression: LVQ4x4
  training_threshold: 10000

Estimated memory savings: 75.0%
```

## 모범 사례와 팁

### SVS-VAMANA를 사용하는 경우

- 메모리 효율성이 중요한 **큰 데이터 집합**(벡터 1만 개 초과)
- 압축의 이점이 있는 **고차원 벡터**(512차원 초과)
- 속도와 메모리 절약을 위해 재현율이 약간 떨어지는 것을 허용할 수 있는 **애플리케이션**

### 매개변수 튜닝 지침

**인덱스 시점 매개변수**(인덱스를 만들 때 설정):

- 압축과 데이터 타입에 대해 **CompressionAdvisor의 추천으로 시작**하세요
- 고차원 벡터(1024차원 이상)에는 **LeanVec을 사용**하세요
- 저차원 벡터(1024차원 미만)에는 **LVQ를 사용**하세요
- **graph_max_degree**: 값이 높을수록 재현율이 개선되지만 메모리 사용량이 늘어납니다
- **construction_window_size**: 값이 높을수록 인덱스 품질이 개선되지만 구축 시간이 느려집니다

**런타임 매개변수**(인덱스를 다시 만들지 않고 쿼리 시점에 조정 가능):

- **search_window_size**: 20으로 시작하고, 재현율을 높이려면 40-100으로 늘리세요
- **epsilon**: 범위 쿼리에는 0.01-0.05를 사용하세요(높을수록 빠르지만 정확도가 떨어짐)
- **use_search_history**: 더 나은 재현율을 위해 'AUTO'(기본값) 또는 'ON'을 사용하세요
- **search_buffer_capacity**: 보통 search_window_size와 같게 설정합니다

### 성능 고려 사항

- **인덱스 구축 시간**은 construction_window_size가 높을수록 늘어납니다
- **검색 지연 시간**은 search_window_size가 높을수록 늘어납니다(쿼리 시점에 튜닝 가능!)
- **메모리 사용량**은 압축이 더 강할수록 줄어듭니다
- **재현율 품질**은 압축이 더 강하거나 search_window_size가 낮을수록 떨어질 수 있습니다

## 다음 단계

이제 SVS-VAMANA 최적화를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [시작하기](../getting_started.md) - RedisVL 인덱스의 기초 알아보기
- [저장소 타입 선택하기](hash_vs_json.md) - Hash와 JSON 저장소의 차이 이해하기
- [데이터 쿼리하고 필터링하기](complex_filtering.md) - 필터를 적용하여 검색 결과 좁히기

## 정리

이 데모에서 만든 인덱스를 정리합니다.

```python
# Clean up demo indices
try:
    index.delete()
    print("Cleaned up svs_demo index")
except:
    print("- svs_demo index was already deleted or doesn't exist")
```
