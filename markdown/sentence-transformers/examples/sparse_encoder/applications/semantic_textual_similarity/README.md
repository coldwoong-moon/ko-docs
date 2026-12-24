<!-- 원문: https://www.sbert.net/examples/sparse_encoder/applications/semantic_textual_similarity/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의미적 텍스트 유사도

의미적 텍스트 유사도(STS)에서는 관련된 모든 텍스트의 희소 임베딩을 생성하고 그 사이의 유사도를 계산합니다. 유사도 점수가 가장 높은 텍스트 쌍이 의미가 가장 비슷합니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)
    3. [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)

```python
from sentence_transformers import SparseEncoder

# Initialize the SPLADE model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Two lists of sentences
sentences1 = [
    "The new movie is awesome",
    "The cat sits outside",
    "A man is playing guitar",
]

sentences2 = [
    "The dog plays in the garden",
    "The new movie is so great",
    "A woman watches TV",
]

# Compute embeddings for both lists
embeddings1 = model.encode(sentences1)
embeddings2 = model.encode(sentences2)

# Compute cosine similarities
similarities = model.similarity(embeddings1, embeddings2)

# Output the pairs with their score
for idx_i, sentence1 in enumerate(sentences1):
    print(sentence1)
    for idx_j, sentence2 in enumerate(sentences2):
        print(f" - {sentence2: <30}: {similarities[idx_i][idx_j]:.4f}")
```

```text
The new movie is awesome
- The dog plays in the garden   : 1.1750
- The new movie is so great     : 24.0100
- A woman watches TV            : 0.1358
The cat sits outside
- The dog plays in the garden   : 2.7264
- The new movie is so great     : 0.6256
- A woman watches TV            : 0.2129
A man is playing guitar
- The dog plays in the garden   : 7.5841
- The new movie is so great     : 0.0316
- A woman watches TV            : 1.5672
```

이 예제에서 [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity) 메서드는 `embeddings1`과 `embeddings2` 사이의 가능한 모든 쌍에 대한 코사인 유사도 점수가 든 3x3 행렬을 반환합니다.

## 유사도 계산

사용하는 유사도 지표는 SparseEncoder 인스턴스의 [`SparseEncoder.similarity_fn_name`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity_fn_name)에 저장됩니다. 유효한 옵션은 다음과 같습니다.

- `SimilarityFunction.DOT_PRODUCT`("dot"이라고도 함): 내적(**기본값**)
- `SimilarityFunction.COSINE`("cosine"이라고도 함): 코사인 유사도
- `SimilarityFunction.EUCLIDEAN`("euclidean"이라고도 함): 음의 유클리드 거리
- `SimilarityFunction.MANHATTAN`("manhattan"이라고도 함): 음의 맨해튼 거리

이 값은 몇 가지 방법으로 바꿀 수 있습니다.

1. 원하는 유사도 함수로 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 인스턴스를 초기화합니다.

    ```python
    from sentence_transformers import SparseEncoder, SimilarityFunction

    model = SparseEncoder(
        "naver/splade-cocondenser-ensembledistil",
        similarity_fn_name=SimilarityFunction.COSINE,
    )
    ```

2. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 인스턴스에 값을 직접 설정합니다.

    ```python
    from sentence_transformers import SparseEncoder, SimilarityFunction

    model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
    model.similarity_fn_name = SimilarityFunction.COSINE
    ```

3. 저장된 모델의 `config_sentence_transformers.json` 파일에서 `"similarity_fn_name"` 키에 값을 설정합니다. Sparse Encoder 모델을 저장하면 이 값도 자동으로 저장됩니다.

[`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 클래스는 임베딩 사이의 유사도를 계산하는 두 가지 메서드를 구현합니다.

- [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity): 모든 임베딩 쌍 사이의 유사도를 계산합니다.
- [`SparseEncoder.similarity_pairwise`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity_pairwise): 임베딩 사이의 유사도를 짝지어진 쌍별로 계산합니다.

```python
from sentence_transformers import SparseEncoder, SimilarityFunction

# Load a pretrained Sparse Encoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Embed some sentences
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]
embeddings = model.encode(sentences)

similarities = model.similarity(embeddings, embeddings)
print(model.similarity_fn_name)
# => "dot"
print(similarities)
# tensor([[   35.629,     9.154,     0.098],
#         [    9.154,    27.478,     0.019],
#         [    0.098,     0.019,    29.553]])

# Change the similarity function to Manhattan distance
model.similarity_fn_name = SimilarityFunction.COSINE
print(model.similarity_fn_name)
# => "cosine"

similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[    1.000,     0.293,     0.003],
#         [    0.293,     1.000,     0.001],
#         [    0.003,     0.001,     1.000]])
```
