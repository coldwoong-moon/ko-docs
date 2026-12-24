<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/usage/usage.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용법

Multi-Vector Encoder(ColBERT 또는 후기 상호작용이라고도 함) 모델의 특징은 다음과 같습니다.

1. 텍스트 전체에 대한 하나의 벡터가 아니라 입력마다 **토큰 수준 벡터의 시퀀스**를 계산합니다.
2. 쿼리와 문서의 점수를 **MaxSim 연산자**로 계산합니다. 각 쿼리 토큰에 대해 모든 문서 토큰과의 유사도 중 최댓값을 구한 다음, 쿼리 토큰 전체에 대해 합산합니다.
3. 단일 벡터 모델이 버리는 **토큰 수준의 매칭 정보**를 보존하므로, **인덱스가 차지하는 공간이 커지는** 대신 일반적으로 **검색 성능이 더 뛰어납니다**.
4. 텍스트 쿼리를 페이지 이미지와 직접 매칭해 OCR을 완전히 생략하는 **시각적 문서 검색**(ColPali 방식)에서 최고 수준의 성능을 냅니다.

Sentence Transformers를 [설치](../../installation.md)했다면 Multi-Vector Encoder 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)
    2. [`MultiVectorEncoder.encode`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode)
    3. [`MultiVectorEncoder.encode_query`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_query)
    4. [`MultiVectorEncoder.encode_document`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_document)
    5. [`MultiVectorEncoder.similarity`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity)
    6. [`MultiVectorEncoder.similarity_pairwise`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity_pairwise)
    7. [추론 속도 높이기](efficiency.md)
    8. [커널 가속](kernels.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../../installation.md#log-in-to-hugging-face)를 참고하세요.

```python
from sentence_transformers import MultiVectorEncoder

# 1. Load a pretrained MultiVectorEncoder model
model = MultiVectorEncoder("lightonai/LateOn")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]

# 2. Encode queries and documents. Each embedding is a 2D array of
# shape (num_tokens, embedding_dim), variable-length per input.
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

# 3. Compute the MaxSim similarity matrix
scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[9.1129, 8.8769]])
```

일부 Multi-Vector Encoder 모델은 텍스트 외의 입력도 지원하며, 가장 대표적인 것이 시각적 문서 검색용 페이지 이미지입니다. 모달리티 지원 여부는 [`model.modalities`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.supports)로 확인하세요. 허용되는 표현, 메타데이터, 배치 처리는 [입력 형식](../../input_formats.md)을 참고하세요.

다음 예제는 ColQwen2.5 모델을 불러와 텍스트 쿼리와 페이지 이미지의 점수를 직접 계산하며, OCR을 완전히 생략합니다.

!!! info "모달리티 지원"

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder("vidore/colqwen2.5-v0.2")

    # List all supported modalities
    print(model.modalities)
    # ['text', 'image']

    # Check for a specific modality
    print(model.supports("image"))
    # True
    print(model.supports("audio"))
    # False
    ```

```python
from sentence_transformers import MultiVectorEncoder

# 1. Load a model that supports both text and images
model = MultiVectorEncoder("vidore/colqwen2.5-v0.2")

queries = [
    "What is the variable represented on the y-axis of the graph?",
    "Total outlay is maximum in which year?",
]
# 2. Image documents are passed as URLs, local paths, or PIL images
images = [
    "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc1.jpg",
    "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc2.jpg",
    "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc3.jpg",
    "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc4.jpg",
]

# 3. Image documents encode the same way as text ones
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(images)

# 4. Compute cross-modal MaxSim scores
scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[13.8672, 12.3115, 12.1670, 11.0293],
#         [ 7.2012, 14.7207,  6.9414,  6.9746]])
```

검색에는 [`encode_query()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_query)와 [`encode_document()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_document)를 사용하세요. 이 메서드들은 올바른 접두사 토큰(`[Q]` / `[D]`)과 최대 길이를 설정하고, 모델에 설정된 문서 측 스킵리스트(skiplist)를 적용합니다(기본값은 비어 있지만, 기존 ColBERT / PyLate 체크포인트는 구두점 토큰으로 미리 채워져 있음). 쿼리 확장이 활성화되어 있으면 쿼리는 추가로 설정된 길이까지 확장됩니다.

접두사 토큰은 모델의 `"query"`와 `"document"` 프롬프트로 저장되므로, 각 메서드가 앞에 정확히 무엇을 붙이는지 확인할 수 있습니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/mLateOn")

print(model.prompts)
# {'query': '[Q] ', 'document': '[D] '}

query_embeddings = model.encode_query(["What is the capital of France?"])
document_embeddings = model.encode_document([
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
])

scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[9.6578, 9.5248]])
```

접두사는 체크포인트마다 다릅니다. 원래의 ColBERT 형식을 쓰는 모델은 대신 예약된 어휘 항목을 재사용합니다. 예를 들어 `answerdotai/answerai-colbert-small-v1`의 접두사는 `{'query': '[unused0] ', 'document': '[unused1] '}`입니다.

점수 계산에서 `model.similarity`는 모든 쌍의 전체 MaxSim 점수 행렬을 반환하고, `model.similarity_pairwise`는 짝지어진 쌍의 점수를 반환합니다. 둘 다 모델의 `similarity_fn_name`을 따르며, 이 값은 `"maxsim"`(기본값) 또는 `"meanmaxsim"`(MaxSim을 쿼리의 토큰 수로 나눈 값)입니다.

```python
scores = model.similarity(query_embeddings, document_embeddings)
print(scores.shape)  # torch.Size([1, 2]), one query against two documents

pairwise = model.similarity_pairwise([query_embeddings[0], query_embeddings[0]], document_embeddings)
print(pairwise.shape)  # torch.Size([2])
```

다중 벡터 모델은 다음 소스 중 어느 것에서나 투명하게 불러올 수 있습니다.

```python
from sentence_transformers import MultiVectorEncoder

# Checkpoints in the native Sentence Transformers format, e.g. models trained with this
# library. PyLate builds on the same schema, so its checkpoints load identically:
model = MultiVectorEncoder("lightonai/LateOn")
model = MultiVectorEncoder("lightonai/mLateOn")
model = MultiVectorEncoder("LiquidAI/LFM2-ColBERT-350M")

# Some native checkpoints ship custom architecture code and need trust_remote_code
model = MultiVectorEncoder("perplexity-ai/pplx-embed-v1-late-0.6b", trust_remote_code=True)

# Stanford-NLP ColBERT format, auto-detected via the `HF_ColBERT` architecture marker.
# The inline projection weight and special tokens are read from artifact.metadata
model = MultiVectorEncoder("colbert-ir/colbertv2.0")
model = MultiVectorEncoder("answerdotai/answerai-colbert-small-v1")

# transformers-native late-interaction retrievers (`*ForRetrieval` architectures, e.g.
# ColPali / ColQwen2 / ColModernVBert) are auto-detected. The projection and normalization
# live inside the model, and queries / image documents are formatted by the processor
model = MultiVectorEncoder("vidore/colqwen2-v1.0-hf")

# Bare transformer: a fresh random projection is appended, so training is required
model = MultiVectorEncoder("answerdotai/ModernBERT-base")
```

**작업과 고급 사용법**

- [입력 형식](../../input_formats.md)
- [응용](../../../examples/multi_vector_encoder/applications/README.md)
- [Multi-Vector Encoder 평가](../../../examples/multi_vector_encoder/evaluation/README.md)
- [사용자 정의 모델 만들기](custom_models.md)
- [커널 가속](kernels.md)
