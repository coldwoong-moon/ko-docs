<!-- 원문: https://www.sbert.net/docs/sentence_transformer/usage/semantic_textual_similarity.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의미적 텍스트 유사도

의미적 텍스트 유사도(Semantic Textual Similarity, STS)에서는 관련된 모든 텍스트의 임베딩을 생성하고 그 사이의 유사도를 계산합니다. 유사도 점수가 가장 높은 텍스트 쌍이 의미가 가장 비슷합니다. 임베딩 점수를 얻는 방법에 관한 더 자세한 고급 내용은 [임베딩 계산하기](../../../examples/sentence_transformer/applications/computing-embeddings/README.md) 문서도 참고하세요.

!!! info "문서"

    1. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    2. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    3. [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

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
- The dog plays in the garden   : 0.0543
- The new movie is so great     : 0.8939
- A woman watches TV            : -0.0502
The cat sits outside
- The dog plays in the garden   : 0.2838
- The new movie is so great     : -0.0029
- A woman watches TV            : 0.1310
A man is playing guitar
- The dog plays in the garden   : 0.2277
- The new movie is so great     : -0.0136
- A woman watches TV            : -0.0327
```

이 예제에서 [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity) 메서드는 `embeddings1`과 `embeddings2` 사이의 가능한 모든 쌍에 대한 코사인 유사도 점수가 든 3x3 행렬을 반환합니다.

## 유사도 계산

사용하는 유사도 지표는 SentenceTransformer 인스턴스의 [`SentenceTransformer.similarity_fn_name`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity_fn_name)에 저장됩니다. 유효한 옵션은 다음과 같습니다.

- `SimilarityFunction.COSINE`("cosine"이라고도 함): 코사인 유사도(**기본값**)
- `SimilarityFunction.DOT_PRODUCT`("dot"이라고도 함): 내적
- `SimilarityFunction.EUCLIDEAN`("euclidean"이라고도 함): 음의 유클리드 거리
- `SimilarityFunction.MANHATTAN`("manhattan"이라고도 함): 음의 맨해튼 거리

이 값은 몇 가지 방법으로 바꿀 수 있습니다.

1. 원하는 유사도 함수로 SentenceTransformer 인스턴스를 초기화합니다.

    ```python
    from sentence_transformers import SentenceTransformer, SimilarityFunction

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", similarity_fn_name=SimilarityFunction.DOT_PRODUCT)
    ```

2. SentenceTransformer 인스턴스에 값을 직접 설정합니다.

    ```python
    from sentence_transformers import SentenceTransformer, SimilarityFunction

    model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
    model.similarity_fn_name = SimilarityFunction.DOT_PRODUCT
    ```

3. 저장된 모델의 `config_sentence_transformers.json` 파일에서 `"similarity_fn_name"` 키에 값을 설정합니다. Sentence Transformer 모델을 저장하면 이 값도 자동으로 저장됩니다.

Sentence Transformers는 임베딩 사이의 유사도를 계산하는 두 가지 메서드를 구현합니다.

- [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity): 모든 임베딩 쌍 사이의 유사도를 계산합니다.
- [`SentenceTransformer.similarity_pairwise`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity_pairwise): 임베딩 사이의 유사도를 짝지어진 쌍별로 계산합니다.

```python
from sentence_transformers import SentenceTransformer, SimilarityFunction

# Load a pretrained Sentence Transformer model
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Embed some sentences
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]
embeddings = model.encode(sentences)

similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[1.0000, 0.6660, 0.1046],
#         [0.6660, 1.0000, 0.1411],
#         [0.1046, 0.1411, 1.0000]])

# Change the similarity function to Manhattan distance
model.similarity_fn_name = SimilarityFunction.MANHATTAN
print(model.similarity_fn_name)
# => "manhattan"

similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[ -0.0000, -12.6269, -20.2167],
#         [-12.6269,  -0.0000, -20.1288],
#         [-20.2167, -20.1288,  -0.0000]])
```

!!! note

    Sentence Transformer 인스턴스가 [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize) 모듈로 끝난다면 "cosine" 대신 "dot" 지표를 선택하는 것이 합리적입니다.

    정규화된 임베딩의 내적은 코사인 유사도와 같지만, "cosine"은 임베딩을 다시 정규화합니다. 따라서 "dot" 지표가 "cosine"보다 빠릅니다.

긴 문장 목록에서 점수가 가장 높은 쌍을 찾으려면 [패러프레이즈 마이닝](../../../examples/sentence_transformer/applications/paraphrase-mining/README.md)을 살펴보세요.
