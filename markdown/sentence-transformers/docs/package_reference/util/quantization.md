<!-- 원문: https://www.sbert.net/docs/package_reference/util/quantization.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# quantization

`sentence_transformers.util.quantization`은 임베딩 양자화를 수행하는 여러 유용한 함수를 정의합니다.

!!! note

    [임베딩 양자화](../../../examples/sentence_transformer/applications/embedding-quantization/README.md)는 모델 양자화와 다릅니다. 전자는 임베딩의 크기를 줄여 시맨틱 검색을 더 빠르게 하고 메모리와 디스크 공간을 덜 사용하게 합니다. 후자는 모델 가중치의 정밀도를 낮추어 추론 속도를 높이는 것을 말합니다. 이 페이지는 전자에 대한 문서만 보여 줍니다.


#### `quantize_embeddings` {#sentence_transformers.util.quantization.quantize_embeddings}

```python
quantize_embeddings(
    embeddings: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    precision: Literal['float32', 'int8', 'uint8', 'binary', 'ubinary'],
    ranges: np.ndarray | None = None,
    calibration_embeddings: np.ndarray | None = None,
) -> np.ndarray | list[np.ndarray]
```

임베딩을 더 낮은 정밀도로 양자화합니다. 메모리 사용량을 줄이고 유사도 검색 속도를 높이는 데 사용할 수 있습니다. 지원하는 정밀도는 "float32", "int8", "uint8", "binary", "ubinary"입니다.

**매개변수**

- **`embeddings`**: 주어진 정밀도로 양자화할, 양자화되지 않은(예: float) 임베딩입니다.
- **`precision`**: 변환할 정밀도입니다. 옵션은 "float32", "int8", "uint8", "binary", "ubinary"입니다.
- **`ranges`** (`Optional[np.ndarray]`): 임베딩을 양자화할 범위입니다. int8 및 uint8 양자화에만 사용하며, 범위는 각 차원의 최솟값과 최댓값을 뜻합니다. 따라서 형상이 (2, embedding_dim)인 2차원 배열입니다. 기본값은 None이며, 이 경우 보정 임베딩에서 범위를 계산합니다.
- **`calibration_embeddings`** (`Optional[np.ndarray]`): 양자화 중에 보정에 사용하는 임베딩입니다. int8 및 uint8 양자화에만 사용하며, 보정 임베딩으로 범위, 즉 각 차원의 최솟값과 최댓값을 계산할 수 있습니다. 기본값은 None이며, 이 경우 임베딩에서 범위를 계산합니다. 이 방식은 권장하지 않습니다.

**반환값**

- 지정한 정밀도로 양자화한 임베딩입니다. 다중 벡터 행렬(길이가 가변인 `(num_tokens, dim)` 배열)의 리스트이면, 차원별 버킷을 공유하는 양자화된 행렬의 리스트를 반환합니다.

**예외**

- **`ValueError`**: 명시적인 `ranges`나 `calibration_embeddings` 없이 임베딩 하나에서 int8 또는 uint8 범위를 추론해야 하는 경우 발생합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/quantization.py#L469-L564)

#### `semantic_search_faiss` {#sentence_transformers.util.quantization.semantic_search_faiss}

```python
semantic_search_faiss(
    query_embeddings: np.ndarray,
    corpus_embeddings: np.ndarray | None = None,
    corpus_index: faiss.Index | None = None,
    corpus_precision: Literal['float32', 'uint8', 'ubinary'] = 'float32',
    top_k: int = 10,
    ranges: np.ndarray | None = None,
    calibration_embeddings: np.ndarray | None = None,
    rescore: bool = True,
    rescore_multiplier: int = 2,
    exact: bool = True,
    output_index: bool = False,
) -> tuple[list[list[dict[str, int | float]]], float, faiss.Index]
```

FAISS 라이브러리를 사용하여 시맨틱 검색을 수행합니다.

다음 조건을 만족하면 재점수화를 수행합니다.

1. `rescore`가 True입니다.
2. 쿼리 임베딩이 양자화되지 않았습니다.
3. 말뭉치가 양자화되어 있습니다. 즉, 말뭉치의 정밀도가 float32가 아닙니다. 이 조건이 모두 참인 경우에만 `top_k * rescore_multiplier`개의 샘플을 검색한 다음 점수를 다시 매겨 `top_k`개만 유지합니다.

스칼라 양자화된 후보는 재점수화 전에 역양자화합니다. 말뭉치를 양자화할 때 사용한 것과 같은 `ranges` 또는 `calibration_embeddings`를 사용하세요.

**매개변수**

- **`query_embeddings`**: 쿼리 문장의 임베딩입니다. 재점수화할 수 있도록 양자화하지 않는 것이 이상적입니다.
- **`corpus_embeddings`**: 말뭉치 문장의 임베딩입니다. `corpus_embeddings`와 `corpus_index` 중 하나만 사용해야 하며 둘 다 사용하면 안 됩니다. 더 효율적으로 검색하기 위해 임베딩을 "uint8" 또는 "ubinary"로 양자화할 수 있습니다.
- **`corpus_index`**: 말뭉치 문장의 FAISS 인덱스입니다. `corpus_embeddings`와 `corpus_index` 중 하나만 사용해야 하며 둘 다 사용하면 안 됩니다.
- **`corpus_precision`**: 말뭉치 임베딩의 정밀도입니다. 옵션은 "float32", "uint8", "ubinary"입니다. 기본값은 "float32"입니다.
- **`top_k`**: 검색할 상위 결과의 수입니다. 기본값은 10입니다.
- **`ranges`**: 임베딩을 양자화할 범위입니다. uint8 양자화에만 사용하며, 범위는 각 차원의 최솟값과 최댓값을 뜻합니다. 따라서 형상이 (2, embedding_dim)인 2차원 배열입니다. 기본값은 None이며, 이 경우 보정 임베딩에서 범위를 계산합니다.
- **`calibration_embeddings`**: 양자화 중에 보정에 사용하는 임베딩입니다. uint8 양자화에만 사용하며, 보정 임베딩으로 범위, 즉 각 차원의 최솟값과 최댓값을 계산할 수 있습니다. 기본값은 None이며, 이 경우 쿼리 임베딩에서 범위를 계산합니다. 이 방식은 권장하지 않습니다.
- **`rescore`**: 재점수화를 수행할지 여부입니다. 이 값을 설정하더라도 재점수화는 쿼리 임베딩이 양자화되지 않았고 말뭉치가 양자화된 경우, 즉 말뭉치의 정밀도가 "float32"가 아닌 경우에만 사용된다는 점에 유의하세요. 기본값은 True입니다.
- **`rescore_multiplier`**: 재점수화를 위한 오버샘플링 계수입니다. 코드는 `top_k * rescore_multiplier`개의 샘플을 검색한 다음 점수를 다시 매겨 `top_k`개만 유지합니다. 기본값은 2입니다.
- **`exact`**: 정확 검색을 사용할지 근사 검색을 사용할지 여부입니다. 기본값은 True입니다.
- **`output_index`**: 검색에 사용한 FAISS 인덱스를 출력할지 여부입니다. 기본값은 False입니다.

**반환값**

- 검색 결과 리스트와 검색에 걸린 시간을 담은 튜플입니다. `output_index`가 True이면 검색에 사용한 FAISS 인덱스도 튜플에 포함됩니다.

**예외**

- **`ValueError`**: `corpus_embeddings`와 `corpus_index`를 모두 제공하거나 둘 다 제공하지 않은 경우 발생합니다.
- **`ValueError`**: `corpus_precision`이 "float32", "uint8", "ubinary"가 아닌 경우 발생합니다.

검색 결과 리스트의 형식은 다음과 같습니다: [[{"corpus_id": int, "score": float}, ...], ...] 각 쿼리는 최대 `top_k`개의 결과를 내며, 인덱스에 있는 일치 항목이 더 적으면 결과도 더 적습니다. 검색에 걸린 시간은 부동소수점 값입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/quantization.py#L20-L212)

#### `semantic_search_usearch` {#sentence_transformers.util.quantization.semantic_search_usearch}

```python
semantic_search_usearch(
    query_embeddings: np.ndarray,
    corpus_embeddings: np.ndarray | None = None,
    corpus_index: usearch.index.Index | None = None,
    corpus_precision: Literal['float32', 'int8', 'ubinary', 'binary'] = 'float32',
    top_k: int = 10,
    ranges: np.ndarray | None = None,
    calibration_embeddings: np.ndarray | None = None,
    rescore: bool = True,
    rescore_multiplier: int = 2,
    exact: bool = True,
    output_index: bool = False,
) -> tuple[list[list[dict[str, int | float]]], float, usearch.index.Index]
```

usearch 라이브러리를 사용하여 시맨틱 검색을 수행합니다.

다음 조건을 만족하면 재점수화를 수행합니다.

1. `rescore`가 True입니다.
2. 쿼리 임베딩이 양자화되지 않았습니다.
3. 말뭉치가 양자화되어 있습니다. 즉, 말뭉치의 정밀도가 float32가 아닙니다. 이 조건이 모두 참인 경우에만 `top_k * rescore_multiplier`개의 샘플을 검색한 다음 점수를 다시 매겨 `top_k`개만 유지합니다.

스칼라 양자화된 후보는 재점수화 전에 역양자화합니다. 말뭉치를 양자화할 때 사용한 것과 같은 `ranges` 또는 `calibration_embeddings`를 사용하세요.

**매개변수**

- **`query_embeddings`**: 쿼리 문장의 임베딩입니다. 재점수화할 수 있도록 양자화하지 않는 것이 이상적입니다.
- **`corpus_embeddings`**: 말뭉치 문장의 임베딩입니다. `corpus_embeddings`와 `corpus_index` 중 하나만 사용해야 하며 둘 다 사용하면 안 됩니다. 더 효율적으로 검색하기 위해 임베딩을 "int8", "ubinary", "binary"로 양자화할 수 있습니다.
- **`corpus_index`**: 말뭉치 문장의 usearch 인덱스입니다. `corpus_embeddings`와 `corpus_index` 중 하나만 사용해야 하며 둘 다 사용하면 안 됩니다.
- **`corpus_precision`**: 말뭉치 임베딩의 정밀도입니다. 옵션은 "float32", "int8", "ubinary", "binary"입니다. 기본값은 "float32"입니다. 제공한 인덱스가 부동소수점 임베딩을 float16이나 bfloat16으로 저장하더라도, 부동소수점 임베딩에는 "float32"를 사용하세요.
- **`top_k`**: 검색할 상위 결과의 수입니다. 기본값은 10입니다.
- **`ranges`**: 임베딩을 양자화할 범위입니다. int8 양자화에만 사용하며, 범위는 각 차원의 최솟값과 최댓값을 뜻합니다. 따라서 형상이 (2, embedding_dim)인 2차원 배열입니다. 기본값은 None이며, 이 경우 보정 임베딩에서 범위를 계산합니다.
- **`calibration_embeddings`**: 양자화 중에 보정에 사용하는 임베딩입니다. int8 양자화에만 사용하며, 보정 임베딩으로 범위, 즉 각 차원의 최솟값과 최댓값을 계산할 수 있습니다. 기본값은 None이며, 이 경우 쿼리 임베딩에서 범위를 계산합니다. 이 방식은 권장하지 않습니다.
- **`rescore`**: 재점수화를 수행할지 여부입니다. 이 값을 설정하더라도 재점수화는 쿼리 임베딩이 양자화되지 않았고 말뭉치가 양자화된 경우, 즉 말뭉치의 정밀도가 "float32"가 아닌 경우에만 사용된다는 점에 유의하세요. 기본값은 True입니다.
- **`rescore_multiplier`**: 재점수화를 위한 오버샘플링 계수입니다. 코드는 `top_k * rescore_multiplier`개의 샘플을 검색한 다음 점수를 다시 매겨 `top_k`개만 유지합니다. 기본값은 2입니다.
- **`exact`**: 정확 검색을 사용할지 근사 검색을 사용할지 여부입니다. 기본값은 True입니다.
- **`output_index`**: 검색에 사용한 usearch 인덱스를 출력할지 여부입니다. 기본값은 False입니다.

**반환값**

- 검색 결과 리스트와 검색에 걸린 시간을 담은 튜플입니다. `output_index`가 True이면 검색에 사용한 usearch 인덱스도 튜플에 포함됩니다.

**예외**

- **`ValueError`**: `corpus_embeddings`와 `corpus_index`를 모두 제공하거나 둘 다 제공하지 않은 경우 발생합니다.
- **`ValueError`**: `corpus_precision`이 "float32", "int8", "ubinary", "binary"가 아닌 경우 발생합니다.

검색 결과 리스트의 형식은 다음과 같습니다: [[{"corpus_id": int, "score": float}, ...], ...] 각 쿼리는 최대 `top_k`개의 결과를 내며, 인덱스에 있는 일치 항목이 더 적으면 결과도 더 적습니다. 검색에 걸린 시간은 부동소수점 값입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/quantization.py#L215-L428)
