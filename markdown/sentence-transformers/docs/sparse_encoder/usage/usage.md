<!-- 원문: https://www.sbert.net/docs/sparse_encoder/usage/usage.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용법

Sparse Encoder 모델의 특징은 다음과 같습니다.

1. 대부분의 차원이 0인 **희소 벡터 표현**을 계산합니다.
2. 임베딩이 희소하므로 대규모 검색 시스템에서 **효율상의 이점**이 있습니다.
3. 0이 아닌 차원이 특정 토큰에 대응하므로 밀집 임베딩보다 **해석하기 쉬운** 경우가 많습니다.
4. **밀집 임베딩과 상호 보완적**이어서 두 접근 방식의 장점을 결합한 하이브리드 검색 시스템을 만들 수 있습니다.

Sentence Transformers를 [설치](../../installation.md)하고 나면 Sparse Encoder 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)
    3. [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)
    4. [`SparseEncoder.sparsity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.sparsity)
    5. [추론 속도 높이기](efficiency.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../../installation.md#log-in-to-hugging-face)를 참고하세요.

```python
from sentence_transformers import SparseEncoder

# 1. Load a pretrained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# The sentences to encode
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]

# 2. Calculate sparse embeddings by calling model.encode()
embeddings = model.encode(sentences)
print(embeddings.shape)
# [3, 30522] - sparse representation with vocabulary size dimensions

# 3. Calculate the embedding similarities (using dot product by default)
similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[   35.629,     9.154,     0.098],
#         [    9.154,    27.478,     0.019],
#         [    0.098,     0.019,    29.553]])

# 4. Check sparsity statistics
stats = SparseEncoder.sparsity(embeddings)
print(f"Sparsity: {stats['sparsity_ratio']:.2%}")  # Typically >99% zeros
print(f"Avg non-zero dimensions per embedding: {stats['active_dims']:.2f}")
```

일부 Sparse Encoder 모델은 멀티모달 입력도 지원합니다. 예를 들어 [naver/v-splade-efficient](https://huggingface.co/naver/v-splade-efficient)와 [naver/v-splade-quality](https://huggingface.co/naver/v-splade-quality)는 텍스트 쿼리를 문서 페이지 이미지와 매칭합니다. [`model.modalities`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.supports)로 모달리티 지원 여부를 확인하세요. 허용되는 표현, 메타데이터, 배치 처리는 [입력 형식](../../input_formats.md)을 참고하세요.

일부 Sparse Encoder 모델은 사용 사례(예: 쿼리와 문서)마다 특정 프롬프트로 학습되었습니다. `prompt_name` 매개변수와 함께 [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)를 사용하거나, 편의 메서드인 [`encode_query()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query)와 [`encode_document()`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document)를 사용할 수 있습니다.

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("model-with-prompts")

# Encode queries and documents with the appropriate prompts
query_embeddings = model.encode_query(["What is the weather like?"])
document_embeddings = model.encode_document(["The weather is lovely today."])

# Equivalent to:
query_embeddings = model.encode(["What is the weather like?"], prompt_name="query")
document_embeddings = model.encode(["The weather is lovely today."], prompt_name="document")
```

`prompts`와 `default_prompt_name` 어트리뷰트로 사용 가능한 프롬프트를 확인하거나 설정할 수 있습니다.

```text
print(model.prompts)
# {'query': 'query: ', 'document': 'document: '}

model.default_prompt_name = "query"
```

**작업과 고급 사용법**

- [입력 형식](../../input_formats.md)
- [희소 임베딩 계산](../../../examples/sparse_encoder/applications/computing_embeddings/README.md)
- [의미적 텍스트 유사도](../../../examples/sparse_encoder/applications/semantic_textual_similarity/README.md)
- [시맨틱 검색](../../../examples/sparse_encoder/applications/semantic_search/README.md)
- [검색과 재순위화](../../../examples/sparse_encoder/applications/retrieve_rerank/README.md)
- [Sparse Encoder 평가](../../../examples/sparse_encoder/evaluation/README.md)
