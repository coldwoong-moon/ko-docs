<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/vectors/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 검색 개념

Redis에서 벡터 필드를 사용하고 벡터 검색을 수행하는 방법을 알아봅니다

Redis에는 벡터 임베딩에 대한 의미 검색을 수행할 수 있는 [고성능 벡터 데이터베이스](https://redis.io/blog/benchmarking-results-for-vector-databases/)가 포함되어 있습니다. 텍스트, 숫자, 지리 공간, 태그 메타데이터에 대한 필터링으로 이러한 검색을 보강할 수 있습니다.

빠르게 시작하려면 [Redis 벡터 빠른 시작 안내](../../../get-started/search-tutorial/vector-search.md)와 [Redis AI Resources](https://github.com/redis-developer/redis-ai-resources) Github 저장소를 확인하세요. 동작하는 예제를 생성하려면 [AI 에이전트 빌더](https://redis.io/docs/latest/develop/ai/agent-builder/)를 열고 **Knowledge Assistant** 템플릿을 선택하세요.

!!! note "벡터 검색이 실제로 동작하는 모습 보기"

    [Redis Repo Memory](https://github.com/marketplace/actions/redis-repo-memory)는 저장소에 기억을 부여하는 GitHub Action입니다. 모든 풀 리퀘스트에서 변경 사항을 임베딩하고 Redis KNN 벡터 검색을 사용하여 의미적으로 관련된 과거 PR, 이슈, 커밋을 보여 줍니다. 이 페이지의 개념을 간결하게 보여 주는 실제 예제입니다. [GitHub의 소스](https://github.com/redis-learn/redis-repo-memory)를 참고하세요.

## 개요

1. [**벡터 인덱스 만들기**](#create-a-vector-index): Redis는 정의된 스키마(벡터 필드와 메타데이터 포함)로 데이터에 대한 보조 인덱스를 유지합니다. Redis는 [`FLAT`](#flat-index), [`HNSW`](#hnsw-index), [`SVS-VAMANA`](#svs-vamana-index) 벡터 인덱스 타입을 지원합니다.
1. [**벡터 저장하고 업데이트하기**](#store-and-update-vectors): Redis는 해시나 JSON 객체에 벡터와 메타데이터를 저장합니다.
1. [**벡터로 검색하기**](#search-with-vectors): Redis는 k-최근접 이웃([KNN](#knn-vector-search)), [벡터 범위 쿼리](#vector-range-queries), [메타데이터 필터](#filters)를 포함하여 벡터 필드에 대한 여러 고급 쿼리 전략을 지원합니다.
1. [**런타임에 벡터 쿼리 설정하기**](#vector-search-concepts).
1. [**벡터 검색 예제**](#vector-search-examples): 다양한 사용 사례와 기법을 다루는 여러 벡터 검색 예제를 살펴봅니다.

## 벡터 인덱스 만들기

인덱스의 스키마를 정의할 때 아래와 같이 하나 이상의 벡터 필드를 포함할 수 있습니다.

**구문**

```
FT.CREATE <index_name>
  ON <storage_type>
  PREFIX 1 <key_prefix>
  SCHEMA ... <field_name> VECTOR <algorithm> <index_attribute_count> <index_attribute_name> <index_attribute_value>
    [<index_attribute_name> <index_attribute_value> ...]
```

추가 필드, 옵션, 알려진 제한 사항은 전체 [인덱싱](../indexing/index.md) 문서를 참고하세요.

**매개변수**

| 매개변수 | 설명 |
|:----------|:------------|
| `index_name`      | 인덱스의 이름입니다.  |
| `storage_type`    | 저장 옵션입니다(`HASH` 또는 `JSON`).  |
| `prefix`(선택 사항) | 인덱싱할 키를 선택하는 데 사용하는 키 접두사입니다. 생략하면 기본값은 모든 키입니다. |
| `field_name`      | 벡터 필드의 이름입니다.  |
| `algorithm`       | 벡터 인덱스 알고리즘입니다(`FLAT` 또는 `HNSW`).  |
| `index_attribute_count` | 벡터 필드 속성의 개수입니다.  |
| `index_attribute_name`  | 벡터 필드 속성 이름입니다.  |
| `index_attribute_value` | 벡터 필드 속성 값입니다.  |

### FLAT 인덱스

작은 데이터셋(벡터 100만 개 미만)이 있거나 검색 지연 시간보다 완벽한 검색 정확도가 더 중요할 때 `FLAT` 인덱스를 선택하세요.

**필수 속성**

| 속성          | 설명                              |
|:-------------------|:-----------------------------------------|
| `TYPE`             | 벡터 타입입니다(`BFLOAT16`, `FLOAT16`, `FLOAT32`, `FLOAT64`, `INT8`, `UINT8`). `BFLOAT16`과 `FLOAT16`은 v2.10 이상, `INT8`과 `UINT8`은 8.0 이상이 필요합니다. |
| `DIM`              | 이 필드에 저장되는 벡터 임베딩의 너비, 즉 차원 수입니다. 다시 말해 벡터를 구성하는 부동 소수점 요소의 개수입니다. `DIM`은 양의 정수여야 합니다. 이 필드를 쿼리하는 데 사용하는 벡터는 필드 자체와 정확히 같은 차원이어야 합니다.  |
| `DISTANCE_METRIC`  | 거리 지표입니다(`L2`, `IP`, `COSINE`).  |

**예제**

```
FT.CREATE documents
  ON HASH
  PREFIX 1 docs:
  SCHEMA doc_embedding VECTOR FLAT 6
    TYPE FLOAT32
    DIM 1536
    DISTANCE_METRIC COSINE
```

위 예제에서는 키 접두사가 `docs:`인 해시에 대해 `documents`라는 인덱스를 만들며, 세 개의 인덱스 속성 `TYPE`, `DIM`, `DISTANCE_METRIC`을 가진 `doc_embedding`이라는 `FLAT` 벡터 필드를 둡니다.

### HNSW 인덱스

`HNSW`, 즉 계층적 탐색 가능한 작은 세상(hierarchical navigable small world)은 다층 그래프를 사용하여 벡터 검색의 확장성을 높이는 근사 최근접 이웃 알고리즘입니다.

- 가장 낮은 계층에는 모든 데이터 포인트가 있고, 그보다 높은 각 계층에는 부분집합이 있어 계층 구조를 이룹니다.
- 런타임에 검색은 각 계층의 그래프를 위에서 아래로 순회하며, 다음 계층으로 내려가기 전에 지역 최솟값을 찾습니다.

더 큰 데이터셋(문서 100만 개 초과)이 있거나 완벽한 검색 정확도보다 검색 성능과 확장성이 더 중요할 때 `HNSW` 인덱스 타입을 선택하세요.

**필수 속성**

| 속성          | 설명                              |
|:-------------------|:-----------------------------------------|
| `TYPE`             | 벡터 타입입니다(`BFLOAT16`, `FLOAT16`, `FLOAT32`, `FLOAT64`, `INT8`, `UINT8`). `BFLOAT16`과 `FLOAT16`은 v2.10 이상, `INT8`과 `UINT8`은 8.0 이상이 필요합니다. |
| `DIM`              | 이 필드에 저장되는 벡터 임베딩의 너비, 즉 차원 수입니다. 다시 말해 벡터를 구성하는 부동 소수점 요소의 개수입니다. `DIM`은 양의 정수여야 합니다. 이 필드를 쿼리하는 데 사용하는 벡터는 필드 자체와 정확히 같은 차원이어야 합니다. |
| `DISTANCE_METRIC`  | 거리 지표입니다(`L2`, `IP`, `COSINE`). |

**선택 속성**

[`HNSW`](https://arxiv.org/abs/1603.09320)는 성능을 절충하면서 쿼리의 정확도를 조정할 수 있는 여러 추가 매개변수를 지원합니다.

| 속성          | 설명                                                        | 기본값 |
|:-------------------|:-------------------------------------------------------------------|:-------------:|
| `M`                | 그래프 계층에서 각 노드의 최대 나가는 에지(연결) 수입니다. 계층 0에서 최대 연결 수는 `2 * M`입니다. 값이 클수록 정확도가 높아지지만 메모리 사용량과 인덱스 빌드 시간도 늘어납니다. | 16 |
| `EF_CONSTRUCTION`  | 그래프를 만드는 동안 고려할 연결된 이웃의 최대 수입니다. 값이 클수록 정확도가 높아지지만 인덱스 빌드 시간도 늘어납니다. | 200 |
| `EF_RUNTIME`       | KNN 검색 중의 최대 상위 후보 수입니다. 값이 클수록 정확도가 높아지지만 검색 지연 시간도 늘어납니다. | 10 |
| `EPSILON`          | 범위 쿼리가 후보를 검색할 수 있는 경계를 설정하는 상대 계수입니다. 즉 쿼리 벡터로부터의 거리가 `radius * (1 + EPSILON)`인 벡터 후보까지 스캔될 수 있으며, 실행 시간을 희생하는 대신 더 광범위한 검색과 더 정확한 결과를 얻을 수 있습니다. | 0.01 |
| `COMPRESSION`      | 압축 알고리즘입니다. 지원되는 값은 `SQ8`뿐입니다. `TYPE FLOAT32` 또는 `FLOAT16`에서만 지원되며 디스크 기반 벡터 인덱스에서는 지원되지 않습니다. 자세한 내용은 아래의 [HNSW 벡터 압축](#hnsw-vector-compression)을 참고하세요. | 없음 |
| `TRAINING_THRESHOLD` | 압축 매개변수를 학습하는 데 필요한 벡터 수입니다. `COMPRESSION`과 함께 사용할 때만 적용됩니다. 값이 `0`이면 훈련을 건너뜁니다. 값을 제공하는 경우 `100 * DEFAULT_BLOCK_SIZE` 이하여야 하며, 여기서 `DEFAULT_BLOCK_SIZE`는 1024입니다. | `10 * DEFAULT_BLOCK_SIZE` |
| `RERANK`           | [Flex 데이터베이스](https://redis.io/docs/latest/operate/rs/flex/) 전용입니다. 이 필드에 대한 쿼리가 기본적으로 재순위화를 사용할지 설정합니다(`TRUE` 또는 `FALSE`). 다른 데이터베이스의 인덱스는 이 속성을 거부합니다. | 없음 |

Flex 데이터베이스에서 `HNSW` 필드에는 `M`, `EF_CONSTRUCTION`, `EF_RUNTIME`, `RERANK`가 필수입니다.

**예제**

```
FT.CREATE documents
  ON HASH
  PREFIX 1 docs:
  SCHEMA doc_embedding VECTOR HNSW 10
    TYPE FLOAT64
    DIM 1536
    DISTANCE_METRIC COSINE
    M 40
    EF_CONSTRUCTION 250
```

위 예제에서는 키 접두사가 `docs:`인 해시에 대해 `documents`라는 인덱스를 만들며, 다섯 개의 인덱스 속성 `TYPE`, `DIM`, `DISTANCE_METRIC`, `M`, `EF_CONSTRUCTION`을 가진 `doc_embedding`이라는 `HNSW` 벡터 필드를 둡니다.

#### HNSW 벡터 압축

`HNSW` 벡터 압축 지원은 Redis 8.12에서 추가되었습니다.

`HNSW` 벡터 필드는 검색 정확도가 다소 낮아지는 대신 각 벡터를 저장하는 데 사용하는 메모리를 줄이는 8비트 스칼라 양자화 알고리즘인 `SQ8`을 지원합니다. `COMPRESSION`은 모든 `DISTANCE_METRIC`에서 `TYPE FLOAT32` 또는 `FLOAT16`에만 지원되며, 인메모리 벡터 인덱스에서만 지원됩니다. 디스크 기반 벡터 인덱스는 `COMPRESSION`과 `TRAINING_THRESHOLD`를 모두 무시합니다.

`COMPRESSION SQ8`을 설정하면 필드에 `TRAINING_THRESHOLD`개의 벡터가 쌓일 때까지 인덱싱된 벡터를 전체 정밀도로 저장합니다. 그 시점에 Redis는 쌓인 벡터에서 양자화 매개변수를 학습하고 벡터를 압축 저장소로 옮깁니다. 이 마이그레이션 전후를 통틀어 벡터는 계속 검색할 수 있습니다. `TRAINING_THRESHOLD`를 `0`으로 설정하면 이 단계를 건너뛰므로 샘플에서 학습하지 않고 벡터를 즉시 양자화하며, 이로 인해 정확도가 낮아질 수 있습니다.

[`FT.INFO`](https://redis.io/docs/latest/commands/ft.info)는 압축된 필드에 대해 `compression`과 `training_threshold`를 보고합니다. `COMPRESSION`이 설정되지 않은 필드에서는 두 필드가 모두 생략됩니다.

!!! note "참고"

    인덱스를 다시 로드하면(예: RDB 파일에서 로드하거나 복제하는 동안) 원래의 소스 벡터에서 압축된 `HNSW` 필드를 다시 만들고 다시 훈련합니다. 다시 로드한 후의 근사 거리와 순위가 다시 로드하기 전과 일치한다는 보장은 없습니다. 삭제로 인해 훈련된 필드의 벡터 수가 `TRAINING_THRESHOLD` 아래로 다시 떨어지면, 다시 로드할 때 충분한 벡터가 돌아올 때까지 해당 필드가 전체 정밀도 누적 상태로 되돌아갑니다.

**예제**

```
FT.CREATE documents
  ON HASH
  PREFIX 1 docs:
  SCHEMA doc_embedding VECTOR HNSW 8
    TYPE FLOAT32
    DIM 1536
    DISTANCE_METRIC COSINE
    COMPRESSION SQ8
```

### SVS-VAMANA 인덱스

Scalable Vector Search(SVS)는 메모리 사용량을 줄이기 위해 압축 방법과 함께 동작하도록 최적화된 그래프 기반 벡터 검색 알고리즘을 특징으로 하는 Intel 프로젝트입니다. 프로젝트에 대한 자세한 내용은 [여기](https://intel.github.io/ScalableVectorSearch/intro.html)에서 읽을 수 있습니다. SVS-VAMANA 인덱싱 지원은 Redis 8.2에서 추가되었습니다.

다음 요구 사항이 모두 해당할 때 `SVS-VAMANA` 인덱스 타입을 선택하세요.

- 정확한 검색 정확도보다 높은 검색 성능과 확장성이 더 중요합니다(HNSW와 비슷)
- 메모리 사용량 감소
- Intel 하드웨어를 위한 성능 최적화

**필수 속성**

| 속성          | 설명                              |
|:-------------------|:-----------------------------------------|
| `TYPE`             | 벡터 타입입니다(`FLOAT16` 또는 `FLOAT32`). 참고: `COMPRESSION`은 두 타입 모두에서 지원됩니다. |
| `DIM`              | 이 필드에 저장되는 벡터 임베딩의 너비, 즉 차원 수입니다. 다시 말해 벡터를 구성하는 부동 소수점 요소의 개수입니다. `DIM`은 양의 정수여야 합니다. 이 필드를 쿼리하는 데 사용하는 벡터는 필드 자체와 정확히 같은 차원이어야 합니다.  |
| `DISTANCE_METRIC`  | 거리 지표입니다(`L2`, `IP`, `COSINE`).  |

**선택 속성**

`SVS-VAMANA`는 쿼리의 정확도를 조정할 수 있는 여러 추가 매개변수를 지원합니다.

| 속성                  | 설명                              | 기본값 |
|:---------------------------|:-----------------------------------------|:-------------:|
| `COMPRESSION`              | 압축 알고리즘입니다. `LVQ8`, `LVQ4`, `LVQ4x4`, `LVQ4x8`, `LeanVec4x8`, `LeanVec8x8` 중 하나입니다. 자세한 내용은 [이 페이지](svs-compression.md)를 참고하세요. | 없음 |
| `CONSTRUCTION_WINDOW_SIZE` | 그래프를 만드는 동안 사용할 검색 윈도 크기입니다. 검색 윈도 크기가 클수록 전체적으로 더 많은 정점을 고려하므로 그래프의 품질이 높아지지만 구성 시간이 늘어납니다. | 200 |
| `GRAPH_MAX_DEGREE`         | 노드당 최대 에지 수를 설정합니다. `HNSW’s M*2`와 같습니다. 최대 차수가 클수록 성능 대비 재현율 측면에서 그래프의 품질이 높아질 수 있지만, 그래프의 메모리 사용량은 최대 차수에 정비례합니다. | 32 |
| `SEARCH_WINDOW_SIZE`       | 검색 윈도의 크기입니다. `HSNW's EF_RUNTIME`과 같습니다. 검색 윈도 크기와 용량을 늘리면 일반적으로 더 정확하지만 더 느린 검색 결과를 얻습니다. | 10 |
| `EPSILON`                  | 범위 검색 근사 계수입니다. `HSNW's EPSILON`과 같습니다. | 0.01 |
| `TRAINING_THRESHOLD`       | 압축 매개변수를 학습하는 데 필요한 벡터 수입니다. `COMPRESSION`과 함께 사용할 때만 적용됩니다. 재현율이 낮으면 늘리세요. 참고: 이 값을 너무 높게 설정하면 검색이 느려질 수 있습니다. 값을 제공하는 경우 `100 * DEFAULT_BLOCK_SIZE`보다 작아야 하며, 여기서 `DEFAULT_BLOCK_SIZE`는 1024입니다. | `10 * DEFAULT_BLOCK_SIZE` |
| `REDUCE`              | 차원 축소를 위해 `LeanVec4x8` 또는 `LeanVec8x8` 압축을 사용할 때 사용하는 차원입니다. 값을 제공하는 경우 `DIM`보다 작아야 합니다. 이 값을 낮추면 검색 속도가 빨라지고 메모리 사용량이 줄어들 수 있습니다. | `DIM / 2` |

!!! warning "경고"

    일부 고급 벡터 압축 기능은 하드웨어나 Intel의 독점 최적화에 의존할 수 있습니다. Intel의 독점 LVQ 및 LeanVec 최적화는 Redis Open Source에서 사용할 수 없습니다. Intel이 아닌 플랫폼과 Redis Open Source 플랫폼에서 `COMPRESSION`을 사용하는 `SVS-VAMANA`는 기본적인 8비트 스칼라 양자화 구현으로 대체됩니다. 이 구현에서는 벡터의 모든 값을 전역 최솟값과 최댓값을 사용하여 스케일링한 다음, 각 차원을 8비트 정밀도를 사용하여 독립적으로 256단계로 양자화합니다.

**예제**

```
FT.CREATE documents
  ON HASH
  PREFIX 1 docs:
  SCHEMA doc_embedding VECTOR SVS-VAMANA 12
    TYPE FLOAT32
    DIM 1536
    DISTANCE_METRIC COSINE
    GRAPH_MAX_DEGREE 40
    CONSTRUCTION_WINDOW_SIZE 250
    COMPRESSION LVQ8
```

위 예제에서는 키 접두사가 `docs:`인 해시에 대해 `documents`라는 인덱스를 만들며, 여섯 개의 인덱스 속성 `TYPE`, `DIM`, `DISTANCE_METRIC`, `GRAPH_MAX_DEGREE`, `CONSTRUCTION_WINDOW_SIZE`, `COMPRESSION`을 가진 `doc_embedding`이라는 `SVS-VAMANA` 벡터 필드를 둡니다.

### 거리 지표

Redis는 두 벡터 $u$, $v$ $\in \mathbb{R}^n$ 사이의 유사도를 측정하는 널리 쓰이는 세 가지 거리 지표를 지원합니다. 여기서 $n$은 벡터의 길이입니다.

| 거리 지표 | 설명 | 수학적 표현 |
|:--------------- |:----------- |:--------------------------- |
| `L2` | 두 벡터 사이의 유클리드 거리의 제곱입니다. | $d(u, v) = \displaystyle\sum_{i=1}^n{(u_i - v_i)^2}$ |
| `IP` | 두 벡터의 내적입니다. | $d(u, v) = 1 -u\cdot v$ |
| `COSINE` | 두 벡터의 코사인 거리입니다. | $d(u, v) = 1 -\frac{u \cdot v}{\lVert u \rVert \lVert v  \rVert}$ |

위 지표는 두 벡터 사이의 거리를 계산하며, 값이 작을수록 벡터 공간에서 두 벡터가 더 가깝습니다.

## 벡터 저장하고 업데이트하기

인덱스를 만들 때 `<storage_type>`은 벡터와 메타데이터를 구성하고 Redis에 로드하는 방식을 결정합니다.

### 해시

[`HSET`](https://redis.io/docs/latest/commands/hset/) 명령을 사용하여 [해시](../../../data-types/hashes.md)에 벡터와 메타데이터를 저장하거나 업데이트합니다.

**예제**

```
HSET docs:01 doc_embedding <vector_bytes> category sports
```

!!! tip "팁"

    해시 값은 바이너리에 안전한 문자열로 저장됩니다. `<vector_bytes>` 값은 벡터의 기반 메모리 버퍼를 나타냅니다.

벡터를 바이트로 변환하는 일반적인 방법은 [redis-py](https://redis.readthedocs.io/en/stable/examples/search_vector_similarity_examples.html) 클라이언트 라이브러리와 Python [NumPy](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.tobytes.html) 라이브러리를 사용하는 것입니다.

**예제**

```python
import numpy as np
from redis import Redis

redis_client = Redis(host='localhost', port=6379)

# Create a FLOAT32 vector
vector = np.array([0.34, 0.63, -0.54, -0.69, 0.98, 0.61], dtype=np.float32)

# Convert vector to bytes
vector_bytes = vector.tobytes()

# Use the Redis client to store the vector bytes and metadata at a specified key
redis_client.hset('docs:01', mapping = {"vector": vector_bytes, "category": "sports"})
```

!!! tip "팁"

    벡터 블롭의 크기는 인덱스 스키마에 지정된 벡터 필드의 차원 및 부동 소수점 타입과 일치해야 합니다. 그렇지 않으면 인덱싱이 실패합니다.

### JSON

[`JSON.SET`](https://redis.io/docs/latest/commands/json.set) 명령을 사용하여 [JSON](../../../data-types/json/index.md)에 벡터와 관련 메타데이터를 저장하거나 업데이트할 수 있습니다.

Redis에 벡터를 JSON으로 저장하려면 벡터를 부동 소수점의 JSON 배열로 저장합니다. 이는 벡터를 원시 바이트로 저장하는 Redis 해시의 벡터 저장 방식과 다르다는 점에 유의하세요.

**예제**

```
JSON.SET docs:01 $ '{"doc_embedding":[0.34,0.63,-0.54,-0.69,0.98,0.61], "category": "sports"}'
```

JSON의 장점 중 하나는 스키마 유연성입니다. v2.6.1부터 JSON은 다중 값 인덱싱을 지원합니다.
이를 통해 같은 [JSONPath](../../../data-types/json/path.md) 아래에 여러 벡터를 인덱싱할 수 있습니다.

다음은 벡터를 사용한 다중 값 인덱싱의 몇 가지 예입니다.

**다중 값 인덱싱 예제**

```
JSON.SET docs:01 $ '{"doc_embedding":[[1,2,3,4], [5,6,7,8]]}'
JSON.SET docs:01 $ '{"chunk1":{"doc_embedding":[1,2,3,4]}, "chunk2":{"doc_embedding":[5,6,7,8]}}'
```

추가 정보와 예제는 [JSON 문서 인덱싱](../indexing/index.md#index-json-arrays-as-vector) 절에서 볼 수 있습니다.

## 벡터로 검색하기

[`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 또는 [`FT.AGGREGATE`](https://redis.io/docs/latest/commands/ft.aggregate/) 명령으로 벡터 검색 쿼리를 실행할 수 있습니다.

`FT.SEARCH`로 벡터 검색 쿼리를 실행하려면 `DIALECT` 옵션을 `2` 이상으로 설정해야 합니다. 자세한 내용은 [방언 문서](../advanced-concepts/dialects.md)를 참고하세요.

### KNN 벡터 검색

KNN 벡터 검색은 쿼리 벡터에 대한 상위 k개의 최근접 이웃을 찾습니다. 구문은 다음과 같습니다.

**구문**

```
FT.SEARCH <index_name>
  <primary_filter_query>=>[KNN <top_k> @<vector_field> $<vector_blob_param> $<vector_query_params> AS <distance_field>]
  PARAMS <query_params_count> [$<vector_blob_param> <vector_blob> <query_param_name> <query_param_value> ...]
  SORTBY <distance_field>
  DIALECT 2
```

**매개변수**

| 매개변수         | 설명                                                                                       |
|:------------------|:--------------------------------------------------------------------------------------------------|
| `index_name`  | 인덱스의 이름입니다.  |
| `primary_filter_query`  | [필터](#filters) 기준입니다. 필터가 필요하지 않으면 `*`를 사용하세요.  |
| `top_k` | 인덱스에서 가져올 최근접 이웃의 수입니다.  |
| `vector_field`  | 검색 대상 벡터 필드의 이름입니다.  |
| `vector_blob_param`  | 원시 바이트의 블롭으로 전달되는 쿼리 벡터입니다. 블롭의 바이트 크기는 벡터 필드의 차원 및 타입과 일치해야 합니다.  |
| `vector_query_params`(선택 사항) | `PARAMS` 절을 통해 전달되는 하나 이상의 벡터 쿼리 매개변수를 표시하는 선택적 부분입니다. 유효한 매개변수를 키-값 쌍으로 제공해야 합니다. 각 벡터 인덱스 타입에서 지원되는 [런타임 쿼리 매개변수](#vector-search-concepts)를 참고하세요.  |
| `distance_field`(선택 사항) | 응답이나 정렬에 사용하는 선택적 거리 필드 이름입니다. 기본적으로 거리 필드 이름은 `__<vector_field>_score`이며, 쿼리에서 `AS <distance_field>`를 사용하지 않고도 정렬에 사용할 수 있습니다.  |
| `vector_query_params_count` | 벡터 쿼리 매개변수의 개수입니다.  |
| `vector_query_param_name` | 벡터 쿼리 매개변수의 이름입니다.  |
| `vector_query_param_value` | 벡터 쿼리 매개변수의 값입니다.  |

**예제**

```
FT.SEARCH documents "*=>[KNN 10 @doc_embedding $BLOB]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" DIALECT 2
```

**쿼리 속성 사용하기**

또는 v2.6부터 아래와 같이 런타임 [쿼리 속성](../advanced-concepts/query_attributes.md)에서 `<vector_query_params>`와 `<distance_field>` 이름을 지정할 수 있습니다.

```
[KNN <top_k> @<vector_field> $<vector_blob_param>]=>{$yield_distance_as: <distance_field>}
```

### 벡터 범위 쿼리

벡터 범위 쿼리를 사용하면 입력 쿼리 벡터와 인덱싱된 벡터 필드 사이의 의미적 거리를 나타내는 `radius` 매개변수를 사용하여 인덱스를 필터링할 수 있습니다. 가져올 최근접 이웃의 정확한 수(`top_k`)는 모르지만 결과가 얼마나 비슷해야 하는지는 아는 시나리오에서 유용합니다.

예를 들어 벡터 인덱스에 일치하는 항목이 있는지 확실하지 않은 사기 탐지나 이상 탐지 시나리오를 생각해 보세요. 벡터 범위 쿼리를 실행하면 지정한 반경 안에 관심 있는 레코드가 인덱스에 있는지 빠르게 확인할 수 있습니다.

벡터 범위 쿼리는 KNN 벡터 쿼리와 조금 다르게 동작합니다.

- 벡터 범위 쿼리는 필터 기준으로 쿼리에 여러 번 나타날 수 있습니다.
- 벡터 범위 쿼리는 KNN 벡터 검색에서 `<primary_filter_query>`의 일부가 될 수 있습니다.

**구문**

```
FT.SEARCH <index_name>
  @<vector_field>:[VECTOR_RANGE (<radius> | $<radius_param>) $<vector_blob_param> $<vector_query_params>]
  PARAMS <vector_query_params_count> [<vector_query_param_name> <vector_query_param_value> ...]
  SORTBY <distance_field>
  DIALECT 2
```

| 매개변수         | 설명                                                                                       |
|:------------------|:--------------------------------------------------------------------------------------------------|
| `index_name`  | 인덱스의 이름입니다.  |
| `vector_field`  | 인덱스에 있는 벡터 필드의 이름입니다. |
| `radius` 또는 `radius_param` | 쿼리 벡터와 인덱싱된 벡터 사이에 허용되는 최대 의미적 거리입니다. 값을 쿼리에 직접 제공하거나, `PARAMS` 절에 전달하거나, 쿼리 속성으로 제공할 수 있습니다.
| `vector_blob_param`  | 원시 바이트의 블롭으로 전달되는 쿼리 벡터입니다. 블롭의 바이트 크기는 벡터 필드의 차원 및 타입과 일치해야 합니다. |
| `vector_query_params`(선택 사항) | `PARAMS` 절을 통해 전달되는 하나 이상의 벡터 쿼리 매개변수를 표시하는 선택적 부분입니다. 유효한 매개변수를 키-값 쌍으로 제공해야 합니다. 각 벡터 인덱스 타입에서 지원되는 [런타임 쿼리 매개변수](#vector-search-concepts)를 참고하세요.  |
| `vector_query_params_count` | 벡터 쿼리 매개변수의 개수입니다.  |
| `vector_query_param_name` | 벡터 쿼리 매개변수의 이름입니다.  |
| `vector_query_param_value` | 벡터 쿼리 매개변수의 값입니다.  |

**쿼리 속성 사용하기**

벡터 범위 쿼리 절 뒤에는 다음과 같이 쿼리 속성 부분이 올 수 있습니다.

```
@<vector_field>: [VECTOR_RANGE (<radius> | $<radius_param>) $<vector_blob_param>]=>{$<param>: (<value> |
    $<value_attribute>); ... }
```

이 경우 관련 매개변수는 `$yield_distance_as`와 `$epsilon`입니다. 범위 쿼리에는 기본 거리 필드 이름이 없다는 점에 유의하세요.

### 필터

Redis는 정의된 기준에 따라 검색 공간을 좁히는 필터가 포함된 벡터 검색을 지원합니다. 인덱스에 검색 가능한 필드(예: `TEXT`, `TAG`, `NUMERIC`, `GEO`, `GEOSHAPE`, `VECTOR`)가 있으면 필터를 사용한 벡터 검색을 수행할 수 있습니다.

**지원되는 필터 타입**

- [정확한 일치](https://redis.io/docs/develop/ai/search-and-query/query/exact-match/)
- [숫자 범위](https://redis.io/docs/develop/ai/search-and-query/query/range/)
- [전문](https://redis.io/docs/develop/ai/search-and-query/query/full-text/)
- [지리 공간](https://redis.io/docs/develop/ai/search-and-query/query/geo-spatial/)

[여러 쿼리를 결합](https://redis.io/docs/develop/ai/search-and-query/query/combined/)하여 필터로 사용할 수도 있습니다.

**구문**

필터를 사용한 벡터 검색 쿼리는 다음과 같은 기본 구조를 따릅니다.

```
FT.SEARCH <index_name> <primary_filter_query>=>[...]
```

여기서 `<primary_filter_query>`는 문서 선택과 필터링을 정의합니다.

**예제**

```
FT.SEARCH documents "(@title:Sports @year:[2020 2022])=>[KNN 10 @doc_embedding $BLOB]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" DIALECT 2
```

### 필터링의 동작 방식

Redis는 내부 알고리즘을 사용하여 벡터 검색의 필터링 계산을 최적화합니다.
런타임 알고리즘은 쿼리와 인덱스에서 도출한 여러 요소를 기반으로 쿼리 지연 시간을 최소화하는 것을 목표로 하는 휴리스틱에 따라 결정됩니다.

**배치 모드**

배치 모드는 인덱스에서 최근접 이웃의 작은 배치를 페이지 단위로 넘기며 동작합니다.

- 벡터 인덱스에서 점수가 높은 문서의 배치를 가져옵니다. 이 문서는 `<primary_filter_query>`를 만족하는 경우에만 산출됩니다. 즉 문서는 비슷한 벡터를 포함하고 필터 기준을 충족해야 합니다.
- 필터 기준을 통과하는 문서 `<top_k>`개가 산출되거나 인덱스의 모든 벡터가 처리되면 반복 절차가 종료됩니다.
- 배치 크기는 `<top_k>`와, `<primary_filter_query>`를 통과할 것으로 예상되는 인덱스의 문서 수와 벡터 인덱스 크기의 비율을 기반으로 하는 휴리스틱에 따라 자동으로 결정됩니다.
- 목표는 가능한 한 작은 배치 크기를 유지하면서 `<top_k>` 결과를 얻는 데 필요한 총 배치 수를 최소화하는 것입니다. 이전 배치에서 필터를 통과한 결과 수에 따라 각 반복에서 배치 크기가 동적으로 바뀔 수 있다는 점에 유의하세요.

**애드혹 무차별 대입 모드**

- 필터를 통과하는 문서에 해당하는 모든 벡터의 점수를 계산하고, `<top_k>` 결과를 선택하여 반환합니다.
- 이 방식은 `<primary_filter_query>`를 통과하는 문서 수가 비교적 적을 때 더 좋습니다.
- 기반 벡터 인덱스 알고리즘이 근사 알고리즘이더라도 이 모드에서 KNN 쿼리의 결과는 항상 정확합니다.

한 배치에서 다음 배치로 넘어가면서 업데이트된 관련 요소의 추정치에 따라, 실행 중에 실행 모드가 배치 모드에서 애드혹 무차별 대입 모드로 전환될 수 있습니다.

## 런타임 쿼리 매개변수

### 필터 모드

기본적으로 Redis는 쿼리 실행을 최적화하기 위해 가장 좋은 필터 모드를 선택합니다. 다음 선택적 매개변수를 사용하여 자동으로 선택된 정책을 재정의할 수 있습니다.

| 매개변수        | 설명 | 옵션 |
|:-----------------|:------------|:--------|
| `HYBRID_POLICY`  | 필터를 사용한 벡터 검색(하이브리드)에서 사용할 필터 모드를 지정합니다. | `BATCHES` 또는 `ADHOC_BF` |
| `BATCH_SIZE`     | `BATCHES` 정책이 자동으로 선택되거나 요청되었을 때 모든 반복에서 사용할 고정 배치 크기입니다. | 양의 정수. |

### 클러스터 전용 쿼리 매개변수

**$SHARD_K_RATIO**

`$SHARD_K_RATIO` 매개변수는 Redis 클러스터 환경에서 요청한 `top_k`에 비해 각 샤드가 얼마나 많은 결과를 가져올지 제어합니다. 이를 통해 정확도와 성능 사이의 균형을 조정할 수 있습니다.

| 매개변수        | 설명 | 값 범위 | 기본값 |
|:-----------------|:------------|:------------|:--------|
| `$SHARD_K_RATIO` | 클러스터 구성에서 샤드별로 가져올 `top_k` 결과의 비율입니다. 계산: `shard_results = top_k × ratio`. | 0.1 - 1.0(소수점 이하 최대 2자리) | 1.0 |

**중요한 고려 사항:**

- Redis 클러스터 환경의 벡터 KNN 쿼리에만 적용됩니다
- 각 샤드는 최소 `max(top_k / #shards, ceil(top_k × ratio))`개의 결과를 가져와야 합니다
- 사용자가 정의한 비율이 `top_k / #shards`보다 낮으면 서버는 이를 무시하고 필요한 최소 비율을 사용합니다
- 불균형한 샤드가 필요한 것보다 적은 결과를 반환하면 전체 결과가 `top_k`에서 요청한 것보다 적을 수 있습니다
- 유효하지 않은 비율은 설명이 담긴 오류 메시지를 반환합니다

### 인덱스별 쿼리 매개변수

**FLAT**

현재 FLAT 인덱스에 사용할 수 있는 런타임 매개변수는 없습니다.

**HNSW**

HNSW 인덱스의 선택적 런타임 매개변수는 다음과 같습니다.

| 매개변수       | 설명                                                                                               | 기본값       |
|:----------------|:----------------------------------------------------------------------------------------------------------|:--------------------|
| `EF_RUNTIME`    | KNN 검색 중에 유지할 상위 후보의 최대 수입니다. 값이 클수록 쿼리 실행 시간이 길어지는 대신 더 정확한 결과를 얻습니다. | 인덱스를 만들 때 전달한 값입니다. 기본값은 10입니다. |
| `EPSILON`       | 벡터 범위 쿼리의 경계를 설정하는 상대 계수입니다. 쿼리 벡터로부터의 거리가 `radius * (1 + EPSILON)`인 벡터 후보까지 스캔될 수 있으며, 실행 시간을 희생하는 대신 더 광범위한 검색과 더 정확한 결과를 얻을 수 있습니다. | 인덱스를 만들 때 전달한 값입니다. 기본값은 0.01입니다. |
| `RERANK`        | [Flex 데이터베이스](https://redis.io/docs/latest/operate/rs/flex/) 전용입니다. 이 쿼리에 대해 필드의 `RERANK` 설정을 재정의합니다(`TRUE` 또는 `FALSE`). | 인덱스를 만들 때 전달한 값입니다. |

**SVS-VAMANA**

SVS-VAMANA 인덱스의 선택적 런타임 매개변수는 다음과 같습니다.

| 매개변수 | 설명 | 기본값 |
|:----------|:------------|:--------------|
| `SEARCH_WINDOW_SIZE` | 검색 윈도의 크기입니다(KNN 검색에만 적용). | 10 또는 인덱스를 만들 때 전달한 값. |
| `EPSILON` | 범위 검색 근사 계수입니다. | 0.01 또는 인덱스를 만들 때 전달한 값. |
| `USE_SEARCH_HISTORY` | 인덱스를 만들 때 검색 버퍼의 내용을 사용하거나 전체 검색 기록을 사용합니다. 후자의 경우 검색 시간이 늘어나는 대신 약간 더 좋은 그래프를 얻을 수 있습니다. 불리언 옵션은 `OFF`, `ON`, `AUTO`입니다. `AUTO`는 내부적으로 항상 `ON`으로 평가됩니다. | `AUTO` |
| `SEARCH_BUFFER_CAPACITY` | 2단계 압축 타입(`LVQ<X>x<Y>` 또는 `LeanVec` 타입 중 하나)을 사용하는 압축된 `SVS-VAMANA` 인덱스에서 사용하는 조정 매개변수로, 재순위화 단계(두 번째 단계) 전에 검색의 첫 번째 단계에서 수집할 벡터 후보의 수를 결정합니다. | `SEARCH_WINDOW_SIZE` |

### 중요한 참고 사항

!!! note "중요한 참고 사항"

    1. KNN 벡터 검색을 수행할 때 최근접 이웃 `<top_k>`개를 지정합니다. 그러나 (페이지 나누기에 사용하는) 기본 Redis 쿼리 `LIMIT` 매개변수는 10입니다. `<top_k>`개의 결과를 반환받으려면 검색 명령에 `LIMIT 0 <top_k>`도 지정해야 합니다. 아래 예제를 참고하세요.

    2. 기본적으로 결과는 문서의 점수로 정렬됩니다. 벡터 유사도 점수로 정렬하려면 `SORTBY <distance_field>`를 사용하세요. 아래 예제를 참고하세요.

    3. 선택한 거리 지표에 따라 인덱스에 있는 벡터 사이에 계산된 거리의 경계가 다릅니다. 예를 들어 `Cosine` 거리는 `2`로 제한되지만 `L2` 거리는 제한이 없습니다. 벡터 범위 쿼리를 수행할 때는 사용 사례와 필요한 재현율 또는 정밀도 지표에 따라 `<radius>` 매개변수를 조정하는 것이 모범 사례입니다.

## 벡터 검색 예제

아래에는 시작하는 데 도움이 되는 여러 예제가 있습니다. 더 포괄적인 안내는 [Redis 벡터 빠른 시작 안내](../../../get-started/search-tutorial/vector-search.md)와 [Redis AI Resources](https://github.com/redis-developer/redis-ai-resources) Github 저장소를 참고하세요.

### KNN 벡터 검색 예제

`doc_embedding` 벡터 필드가 다음 4바이트 블롭으로 표현되는 쿼리 벡터에 가장 가까운 최근접 이웃 문서 10개를 반환합니다.

```
FT.SEARCH documents "*=>[KNN 10 @doc_embedding $BLOB]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY __vector_score DIALECT 2
```

상위 10개의 최근접 이웃을 반환하고 쿼리 매개변수를 사용하여 `K`와 `EF_RUNTIME` 매개변수를 사용자 정의합니다. [FT.SEARCH 명령](https://redis.io/docs/latest/commands/ft.search/)의 "Optional arguments" 절을 참고하세요. `doc_embedding`이 `HNSW` 인덱스라고 가정하고 `EF_RUNTIME` 값을 150으로 설정합니다.

```
FT.SEARCH documents "*=>[KNN $K @doc_embedding $BLOB EF_RUNTIME $EF]" PARAMS 6 BLOB "\x12\xa9\xf5\x6c" K 10 EF 150 DIALECT 2
```

거리 필드에 사용자 정의 이름(`vector_distance`)을 지정한 다음 그 이름으로 정렬합니다.

```
FT.SEARCH documents "*=>[KNN 10 @doc_embedding $BLOB AS vector_distance]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY vector_distance DIALECT 2
```

[쿼리 속성](../advanced-concepts/query_attributes.md) 구문을 사용하여 선택적 매개변수와 거리 필드 이름을 지정합니다.

```
FT.SEARCH documents "*=>[KNN 10 @doc_embedding $BLOB]=>{$EF_RUNTIME: $EF; $YIELD_DISTANCE_AS: vector_distance}" PARAMS 4 EF 150 BLOB "\x12\xa9\xf5\x6c" SORTBY vector_distance DIALECT 2
```

추가 Python 벡터 검색 예제를 살펴보려면 [`Redis Python`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/00_redispy.ipynb) 클라이언트 라이브러리와 [`Redis Vector Library`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/01_redisvl.ipynb)의 레시피를 검토하세요.

### 필터 예제

이 예제에서는 여러 영화의 레코드와 메타데이터를 담은 `movies`라는 인덱스를 만들었다고 가정합니다.

`title` 필드에 `'Dune'`이 있고 `year`가 `[2020, 2022]` 사이인 영화 중에서 `movie_distance`로 정렬된 상위 10개의 최근접 이웃을 반환합니다.

```
FT.SEARCH movies "(@title:Dune @year:[2020 2022])=>[KNN 10 @movie_embedding $BLOB AS movie_distance]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY movie_distance DIALECT 2
```

카테고리 태그가 `action`이지만 `drama`는 아닌 영화 중에서 `movie_distance`로 정렬된 상위 10개의 최근접 이웃을 반환합니다.

```
FT.SEARCH movies "(@category:{action} ~@category:{drama})=>[KNN 10 @doc_embedding $BLOB AS movie_distance]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY movie_distance DIALECT 2
```

카테고리 태그가 `drama` 또는 `action`인 영화 중에서 상위 10개의 최근접 이웃을 반환하고, 필터 모드(하이브리드 정책)를 자동으로 선택하게 두는 대신 "애드혹 무차별 대입"으로 명시적으로 설정합니다.

```
FT.SEARCH movies "(@category:{drama | action})=>[KNN 10 @doc_embedding $BLOB HYBRID_POLICY ADHOC_BF]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY __vec_score DIALECT 2
```

카테고리 태그가 `action`인 영화 중에서 상위 10개의 최근접 이웃을 반환하고, 필터 모드(하이브리드 정책)를 "배치"로, 배치 크기를 쿼리 매개변수를 사용하여 50으로 명시적으로 설정합니다.

```
FT.SEARCH movies "(@category:{action})=>[KNN 10 @doc_embedding $BLOB HYBRID_POLICY BATCHES BATCH_SIZE $BATCH_SIZE]" PARAMS 4 BLOB "\x12\xa9\xf5\x6c" BATCH_SIZE 50 DIALECT 2
```

위와 같은 쿼리를 실행하고 쿼리 속성 구문을 사용하여 선택적 매개변수를 지정합니다.

```
FT.SEARCH movies "(@category:{action})=>[KNN 10 @doc_embedding $BLOB]=>{$HYBRID_POLICY: BATCHES; $BATCH_SIZE: 50}" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" DIALECT 2
```

추가 Python 벡터 검색 예제를 살펴보려면 [`Redis Python`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/00_redispy.ipynb) 클라이언트 라이브러리와 [`Redis Vector Library`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/01_redisvl.ipynb)의 레시피를 검토하세요.

### 클러스터 최적화 예제

다음 예제는 `$SHARD_K_RATIO`를 사용하여 Redis 클러스터 환경에서 벡터 검색 성능을 최적화하는 방법을 보여 줍니다.

각 샤드가 요청한 결과의 50%(샤드당 50개)를 제공하도록 하여 상위 100개의 최근접 이웃을 반환합니다.

```
FT.SEARCH documents "*=>[KNN 100 @doc_embedding $BLOB]=>{$SHARD_K_RATIO: 0.5; $YIELD_DISTANCE_AS: vector_distance}" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY vector_distance DIALECT 2
```

클러스터 최적화를 필터링 및 다른 쿼리 속성과 결합합니다. `action` 카테고리의 영화 중에서 샤드 비율 30%와 사용자 정의 EF_RUNTIME으로 상위 50개의 최근접 이웃을 반환합니다.

```
FT.SEARCH movies "(@category:{action})=>[KNN 50 @movie_embedding $BLOB]=>{$SHARD_K_RATIO: 0.3; $EF_RUNTIME: 150; $YIELD_DISTANCE_AS: movie_distance}" PARAMS 4 BLOB "\x12\xa9\xf5\x6c" EF 150 SORTBY movie_distance DIALECT 2
```

성능보다 정밀도가 더 중요할 때 더 높은 비율을 사용하여 정확도를 높입니다.

```
FT.SEARCH products "*=>[KNN 20 @product_embedding $BLOB]=>{$SHARD_K_RATIO: 0.8; $YIELD_DISTANCE_AS: similarity}" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY similarity DIALECT 2
```

[`FT.HYBRID`](https://redis.io/docs/latest/commands/ft.hybrid/)도 `KNN` 절의 일부로 `SHARD_K_RATIO`를 지원합니다. 다음 쿼리는 `laptop`에 대한 텍스트 검색을 벡터 유사도와 결합하고, 각 샤드가 요청한 결과의 50%를 제공하도록 하여 상위 100개의 최근접 이웃을 반환합니다.

```
FT.HYBRID products-idx SEARCH "laptop" VSIM @description_vector $query_vec KNN 4 K 100 SHARD_K_RATIO 0.5 PARAMS 2 query_vec "\x12\xa9\xf5\x6c"
```

### 클러스터 고려 사항과 모범 사례

Redis 클러스터 환경에서 `$SHARD_K_RATIO`를 사용할 때는 다음 동작 특성과 모범 사례를 고려하세요.

#### 최소 결과 보장

클러스터가 요청한 `top_k` 결과를 반환할 수 있도록 각 샤드는 최소 `max(top_k / #shards, ceil(top_k × ratio))`개의 결과를 가져와야 합니다. 지정한 비율로 샤드당 결과가 이 최솟값보다 적어지면 Redis는 필요한 최소 비율로 자동 조정합니다.

**시나리오 예:**

- `top_k=100`, 샤드 4개, `ratio=0.5` → 샤드당 결과 50개(유효)
- `top_k=100`, 샤드 4개, `ratio=0.2` → 샤드당 결과 25개(최솟값: 25, 따라서 유효)
- `top_k=100`, 샤드 8개, `ratio=0.1` → 샤드당 결과 10개(최솟값: 13, 따라서 Redis는 13을 사용)

#### 불균형한 샤드 처리하기

일부 샤드에 `top_k` 결과를 채우는 데 필요한 것보다 적은 문서가 있는 경우, 더 낮은 비율을 사용하면 전체 결과가 요청한 것보다 적을 수 있습니다. 이를 완화하려면 다음과 같이 하세요.

1. **샤드 분포 모니터링**: 데이터가 샤드 사이에 비교적 균형 있게 분산되도록 하세요
2. **비율을 동적으로 조정**: 예상보다 적은 결과가 계속 나오면 비율을 높이세요
3. **중요한 쿼리에는 더 높은 비율 사용**: 성능보다 결과의 완전성이 더 중요할 때 이렇게 하세요

#### 성능과 정확도의 절충

| 비율 범위 | 사용 사례 | 성능 | 정확도 |
|:------------|:---------|:------------|:---------|
| 0.1 - 0.3   | 고성능, 근사 결과 | 매우 뛰어남 | 좋음 |
| 0.4 - 0.6   | 성능과 정확도의 균형 | 좋음 | 매우 좋음 |
| 0.7 - 1.0   | 높은 정확도, 정밀도가 중요한 경우 | 보통 | 매우 뛰어남 |

#### 오류 처리

Redis는 유효하지 않은 `$SHARD_K_RATIO` 값에 대해 설명이 담긴 오류 메시지를 반환합니다.

- 0.1 - 1.0 범위를 벗어난 값
- 소수점 이하가 2자리를 넘는 값
- 숫자가 아닌 값

### 범위 쿼리 예제

이 예제에서는 전자 상거래 사이트의 여러 제품 레코드와 메타데이터를 담은 `products`라는 인덱스를 만들었다고 가정합니다.

`description_vector` 필드와 지정한 쿼리 벡터 블롭 사이의 거리가 최대 5인 제품 100개를 반환합니다.

```
FT.SEARCH products "@description_vector:[VECTOR_RANGE 5 $BLOB]" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" LIMIT 0 100 DIALECT 2
```

위와 같은 쿼리를 실행하되, `description_vector`가 HNSW 인덱스라고 가정하고 `EPSILON` 매개변수를 `0.5`로 설정하고, `description_vector`와 쿼리 결과 사이의 벡터 거리를 `vector_distance`라는 필드로 산출하고, 그 거리로 결과를 정렬합니다.

```
FT.SEARCH products "@description_vector:[VECTOR_RANGE 5 $BLOB]=>{$EPSILON:0.5; $YIELD_DISTANCE_AS: vector_distance}" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY vector_distance LIMIT 0 100 DIALECT 2
```

벡터 범위 쿼리를 필터로 사용합니다. `type` 태그에 `'shirt'`가 있고 `year` 값이 `[2020, 2022]` 범위에 있거나, `description_vector`에 저장된 벡터와 쿼리 벡터 사이의 거리가 `0.8` 이하인 모든 문서를 반환한 다음, 범위 안에 있으면 벡터 거리로 결과를 정렬합니다.

```
FT.SEARCH products "(@type:{shirt} @year:[2020 2022]) | @description_vector:[VECTOR_RANGE 0.8 $BLOB]=>{$YIELD_DISTANCE_AS: vector_distance}" PARAMS 2 BLOB "\x12\xa9\xf5\x6c" SORTBY vector_distance DIALECT 2
```

추가 Python 벡터 검색 예제를 살펴보려면 [`Redis Python`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/00_redispy.ipynb) 클라이언트 라이브러리와 [`Redis Vector Library`](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/vector-search/01_redisvl.ipynb)의 레시피를 검토하세요.

## 메모리 사용량 비교

다음은 지원되는 벡터 타입인 `BFLOAT16`, `FLOAT16`, `FLOAT32`, `FLOAT64`의 벡터 크기를 보여 주는 Python+NumPy 예제입니다.

```python
import numpy as np

#install ml_dtypes from pip install ml-dtypes
from ml_dtypes import bfloat16

# random float64 100 dimensions
double_precision_vec = np.random.rand(100)

# for float64 and float32
print(f'length of float64 vector: {len(double_precision_vec.tobytes())}') # >>> 800
print(f'length of float32 vector: {len(double_precision_vec.astype(np.float32).tobytes())}') # >>> 400

# for float16
np_data_type = np.float16
half_precision_vec_float16 = double_precision_vec.astype(np_data_type)
print(f'length of float16 vector: {len(half_precision_vec_float16.tobytes())}') # >>> 200

# for bfloat16
bfloat_dtype = bfloat16
half_precision_vec_bfloat16 = double_precision_vec.astype(bfloat_dtype)
print(f'length of bfloat16 vector: {len(half_precision_vec_bfloat16.tobytes())}') # >>> 200
```

`HNSW` 필드에 [`COMPRESSION SQ8`](#hnsw-vector-compression)을 활성화하면 필드의 `TYPE`과 관계없이 각 벡터 차원을 `FLOAT32`의 4바이트나 `FLOAT16`의 2바이트 대신 1바이트로 저장합니다.

## 다음 단계

벡터 임베딩과 벡터 검색은 새로운 개념이 아닙니다. 많은 대기업이 10년 넘게 전자 상거래 카탈로그의 제품이나 광고 파이프라인의 콘텐츠를 나타내는 데 벡터를 사용해 왔습니다.

대규모 언어 모델(LLM)이 등장하고 고급 정보 검색 기법이 필요한 애플리케이션이 급증하면서, Redis는 의미 검색 등을 위한 고성능 쿼리 엔진 역할을 하기에 좋은 위치에 있습니다.

다음은 다양한 사용 사례에 벡터 검색을 적용하는 추가 자료입니다.

- [처음부터 만드는 검색 증강 생성](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/RAG/01_redisvl.ipynb)
- [시맨틱 캐싱](https://github.com/redis-developer/redis-ai-resources/blob/main/python-recipes/semantic-cache/00_semantic_caching_gemini.ipynb)
- 벡터 검색을 사용하여 장기 기억을 불러오는 [Redis Agent Memory를 사용한 에이전트 메모리](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/)

## Redis University에서 계속 배우기

자세한 내용은 [벡터 검색 입문 과정](https://university.redis.io/course/yz1lretjfpdlew?tab=details)을 참고하세요.
