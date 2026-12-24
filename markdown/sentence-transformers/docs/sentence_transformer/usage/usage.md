<!-- 원문: https://www.sbert.net/docs/sentence_transformer/usage/usage.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용법

Sentence Transformer(바이 인코더라고도 함) 모델의 특징은 다음과 같습니다.

1. (모델에 따라) **텍스트, 이미지, 오디오, 비디오 또는 이들의 조합**이 주어지면 **고정 크기의 벡터 표현(임베딩)**을 계산합니다.
2. 임베딩 계산은 대체로 **효율적**이고, 임베딩 유사도 계산은 **매우 빠릅니다**.
3. 의미적 텍스트 유사도, 시맨틱 검색, 군집화, 분류, 패러프레이즈 마이닝 등 **폭넓은 작업**에 적용할 수 있습니다.
4. **2단계 검색 과정의 첫 단계**로 자주 사용됩니다. 이 과정에서는 Cross-Encoder(리랭커라고도 함) 모델이 바이 인코더의 상위 k개 결과를 재순위화합니다.

Sentence Transformers를 [설치](../../installation.md)하고 나면 Sentence Transformer 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    2. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    3. [`SentenceTransformer.encode_query`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)
    4. [`SentenceTransformer.encode_document`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)
    5. [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)
    6. [추론 속도 높이기](efficiency.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](../../installation.md#log-in-to-hugging-face)를 참고하세요.

```python
from sentence_transformers import SentenceTransformer

# 1. Load a pretrained Sentence Transformer model
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# The sentences to encode
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]

# 2. Calculate embeddings by calling model.encode()
embeddings = model.encode(sentences)
print(embeddings.shape)
# [3, 384]

# 3. Calculate the embedding similarities
similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[1.0000, 0.6660, 0.1046],
#         [0.6660, 1.0000, 0.1411],
#         [0.1046, 0.1411, 1.0000]])
```

일부 Sentence Transformer 모델은 텍스트 외에 이미지, 오디오, 비디오 같은 입력도 지원합니다. [`model.modalities`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.supports)로 모달리티 지원 여부를 확인하세요. 허용되는 표현, 메타데이터, 배치 처리는 [입력 형식](../../input_formats.md)을 참고하세요.

다음 예제는 멀티모달 모델을 불러와 텍스트 임베딩과 이미지 임베딩의 유사도를 계산합니다.

!!! info "모달리티 지원"

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("Qwen/Qwen3-VL-Embedding-2B")

    # List all supported modalities
    print(model.modalities)
    # ['text', 'image', 'video', 'message']

    # Check for a specific modality
    print(model.supports("image"))
    # True
    print(model.supports("audio"))
    # False
    ```

```python
from sentence_transformers import SentenceTransformer

# 1. Load a model that supports both text and images
model = SentenceTransformer("Qwen/Qwen3-VL-Embedding-2B")

# 2. Encode images from URLs
img_embeddings = model.encode([
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
])

# 3. Encode text queries (one matching + one hard negative per image)
text_embeddings = model.encode([
    "A green car parked in front of a yellow building",
    "A red car driving on a highway",
    "A bee on a pink flower",
    "A wasp on a wooden table",
])

# 4. Compute cross-modal similarities
similarities = model.similarity(text_embeddings, img_embeddings)
print(similarities)
# tensor([[0.5115, 0.1078],
#         [0.1999, 0.1108],
#         [0.1255, 0.6749],
#         [0.1283, 0.2704]])
```

검색 작업에는 [`encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)와 [`encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document) 메서드를 권장합니다. 많은 임베딩 모델은 쿼리와 문서에 서로 다른 프롬프트나 지시문을 사용하며, 이 메서드가 이를 자동으로 처리합니다.

- [`encode_query()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)는 모델의 `"query"` 프롬프트를 (있으면) 사용하고 `task="query"`로 설정합니다.
- [`encode_document()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)는 `"document"`, `"passage"`, `"corpus"` 중 사용 가능한 첫 번째 프롬프트를 사용하고 `task="document"`로 설정합니다.

이 메서드는 [`encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)와 같은 입력 유형(텍스트, 이미지, URL, 멀티모달 딕셔너리 등)을 모두 받으며 같은 매개변수를 모두 그대로 전달합니다. 쿼리/문서 전용 프롬프트가 없는 모델에서는 [`encode()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)와 똑같이 동작합니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("Qwen/Qwen3-VL-Embedding-2B")

# Encode text queries with the query prompt
query_embeddings = model.encode_query([
    "Find me a photo of a vehicle parked near a building",
    "Show me an image of a pollinating insect",
])

# Encode document screenshots with the document prompt
doc_embeddings = model.encode_document([
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
    "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
])

# Compute similarities
similarities = model.similarity(query_embeddings, doc_embeddings)
print(similarities)
# tensor([[0.3907, 0.1490],
#         [0.1235, 0.4872]])
```

**작업과 고급 사용법**

- [입력 형식](../../input_formats.md)
- [임베딩 계산](../../../examples/sentence_transformer/applications/computing-embeddings/README.md)
- [의미적 텍스트 유사도](semantic_textual_similarity.md)
- [시맨틱 검색](../../../examples/sentence_transformer/applications/semantic-search/README.md)
- [검색과 재순위화](../../../examples/sentence_transformer/applications/retrieve_rerank/README.md)
- [군집화](../../../examples/sentence_transformer/applications/clustering/README.md)
- [패러프레이즈 마이닝](../../../examples/sentence_transformer/applications/paraphrase-mining/README.md)
- [번역 문장 마이닝](../../../examples/sentence_transformer/applications/parallel-sentence-mining/README.md)
- [이미지 검색](../../../examples/sentence_transformer/applications/image-search/README.md)
- [임베딩 양자화](../../../examples/sentence_transformer/applications/embedding-quantization/README.md)
- [사용자 정의 모델 만들기](custom_models.md)
- [MTEB로 평가하기](mteb_evaluation.md)
