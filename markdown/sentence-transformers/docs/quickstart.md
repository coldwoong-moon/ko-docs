<!-- 원문: https://www.sbert.net/docs/quickstart.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빠른 시작

## Sentence Transformer

Sentence Transformer(바이 인코더라고도 함) 모델의 특징은 다음과 같습니다.

1. **텍스트, 이미지, 오디오, 비디오**가 주어지면 **고정 크기의 벡터 표현(임베딩)**을 계산합니다.
2. 임베딩 계산은 대체로 **효율적**이고, 임베딩 유사도 계산은 **매우 빠릅니다**.
3. 의미적 텍스트 유사도, 시맨틱 검색, 군집화, 분류, 패러프레이즈 마이닝 등 **폭넓은 작업**에 적용할 수 있습니다.
4. **2단계 검색 과정의 첫 단계**로 자주 사용됩니다. 이 과정에서는 Cross-Encoder(리랭커라고도 함) 모델이 바이 인코더의 상위 k개 결과를 재순위화합니다.

Sentence Transformers를 [설치](installation.md)하고 나면 Sentence Transformer 모델을 쉽게 사용할 수 있습니다.

!!! info "문서"

    1. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    2. [`SentenceTransformer.encode`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode)
    3. [`SentenceTransformer.encode_query`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_query)
    4. [`SentenceTransformer.encode_document`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.encode_document)
    5. [`SentenceTransformer.similarity`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity)

    **그 밖의 유용한 메서드와 링크:**

    - [`SentenceTransformer.similarity_pairwise`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.similarity_pairwise)
    - [SentenceTransformer > 사용법](sentence_transformer/usage/usage.md)
    - [SentenceTransformer > 추론 속도 높이기](sentence_transformer/usage/efficiency.md)
    - [SentenceTransformer > 사전 학습 모델](sentence_transformer/pretrained_models.md)
    - [SentenceTransformer > 학습 개요](sentence_transformer/training_overview.md)
    - [SentenceTransformer > 손실 개요](sentence_transformer/loss_overview.md)
    - [SentenceTransformer > 학습 예제](sentence_transformer/training/examples.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](installation.md#log-in-to-hugging-face)를 참고하세요.

=== "Text"

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("Qwen/Qwen3-Embedding-0.6B")

    query = "Which planet is known as the Red Planet?"
    documents = [
        "Jupiter is the largest planet in our solar system.",
        "Mars gets its reddish color from iron minerals in its soil.",
        "Photosynthesis lets plants turn sunlight into energy.",
    ]

    query_embedding = model.encode_query(query)
    document_embeddings = model.encode_document(documents)
    print(query_embedding.shape, document_embeddings.shape)
    # (1024,) (3, 1024)

    scores = model.similarity(query_embedding, document_embeddings)[0]
    for index in scores.argsort(descending=True):
        print(f"{scores[index]:.4f}: {documents[index]}")
    # 0.6115: Mars gets its reddish color from iron minerals in its soil.
    # 0.4360: Jupiter is the largest planet in our solar system.
    # 0.1893: Photosynthesis lets plants turn sunlight into energy.
    ```

=== "Multimodal"

    !!! tip

        이 예제를 실행하려면 `pip install -U "sentence-transformers[image]" transformers`로 이미지 지원을 설치하고 Transformers를 업데이트하세요. 모든 옵션은 [설치](installation.md)를 참고하세요.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("google/embeddinggemma-2")

    document_embeddings = model.encode_document([
        "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
        "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
    ])
    query_embeddings = model.encode_query([
        "A green car parked in front of a yellow building",
        "A bee on a pink flower",
    ])
    print(query_embeddings.shape, document_embeddings.shape)
    # (2, 768) (2, 768)

    similarities = model.similarity(query_embeddings, document_embeddings)
    print(similarities)
    # tensor([[0.7468, 0.5783],
    #         [0.6254, 0.8070]])
    ```

Sentence Transformer 모델 파인튜닝은 쉬우며 코드 몇 줄이면 됩니다. 자세한 내용은 [학습 개요](sentence_transformer/training_overview.md) 절을 참고하세요.

!!! tip

    모델 추론 속도를 최대 2~3배까지 높이는 방법은 [Sentence Transformer > 추론 속도 높이기](sentence_transformer/usage/efficiency.md)를 참고하세요.

## Cross Encoder

Cross Encoder(리랭커라고도 함) 모델의 특징은 다음과 같습니다.

1. **입력 쌍**(보통 텍스트이지만 이미지나 다른 모달리티도 가능)이 주어지면 **유사도 점수**를 계산합니다.
2. 일반적으로 Sentence Transformer(바이 인코더라고도 함) 모델보다 **성능이 뛰어납니다**.
3. 텍스트마다가 아니라 쌍마다 계산해야 하므로 Sentence Transformer 모델보다 대체로 **느립니다**.
4. 앞의 두 특징 때문에 Cross Encoder는 Sentence Transformer 모델의 **상위 k개 결과를 재순위화**하는 데 자주 사용됩니다.

Cross Encoder(리랭커라고도 함) 모델의 사용법은 Sentence Transformers와 비슷합니다.

!!! info "문서"

    1. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)
    2. [`CrossEncoder.rank`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.rank)
    3. [`CrossEncoder.predict`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.predict)

    **그 밖의 유용한 메서드와 링크:**

    - [CrossEncoder > 사용법](cross_encoder/usage/usage.md)
    - [CrossEncoder > 추론 속도 높이기](cross_encoder/usage/efficiency.md)
    - [CrossEncoder > 사전 학습 모델](cross_encoder/pretrained_models.md)
    - [CrossEncoder > 학습 개요](cross_encoder/training_overview.md)
    - [CrossEncoder > 손실 개요](cross_encoder/loss_overview.md)
    - [CrossEncoder > 학습 예제](cross_encoder/training/examples.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](installation.md#log-in-to-hugging-face)를 참고하세요.

=== "Text"

    ```python
    from sentence_transformers import CrossEncoder

    # 1. Load a pretrained CrossEncoder model
    model = CrossEncoder("cross-encoder/stsb-distilroberta-base")

    # We want to compute the similarity between the query sentence...
    query = "A man is eating pasta."

    # ... and all sentences in the corpus
    corpus = [
        "A man is eating food.",
        "A man is eating a piece of bread.",
        "The girl is carrying a baby.",
        "A man is riding a horse.",
        "A woman is playing violin.",
        "Two men pushed carts through the woods.",
        "A man is riding a white horse on an enclosed ground.",
        "A monkey is playing drums.",
        "A cheetah is running behind its prey.",
    ]

    # 2. We rank all sentences in the corpus for the query
    ranks = model.rank(query, corpus)

    # Print the scores
    print("Query: ", query)
    for rank in ranks:
        print(f"{rank['score']:.2f}\t{corpus[rank['corpus_id']]}")
    """
    Query:  A man is eating pasta.
    0.67    A man is eating food.
    0.34    A man is eating a piece of bread.
    0.08    A man is riding a horse.
    0.07    A man is riding a white horse on an enclosed ground.
    0.01    The girl is carrying a baby.
    0.01    Two men pushed carts through the woods.
    0.01    A monkey is playing drums.
    0.01    A woman is playing violin.
    0.01    A cheetah is running behind its prey.
    """

    # 3. Alternatively, you can also manually compute the score between two sentences
    import numpy as np

    sentence_combinations = [[query, sentence] for sentence in corpus]
    scores = model.predict(sentence_combinations)

    # Sort the scores in decreasing order to get the corpus indices
    ranked_indices = np.argsort(scores)[::-1]
    print("Scores:", scores)
    print("Indices:", ranked_indices)
    """
    Scores: [0.6732372, 0.34102544, 0.00542465, 0.07569341, 0.00525378, 0.00536814, 0.06676237, 0.00534825, 0.00516717]
    Indices: [0 1 3 6 2 5 7 4 8]
    """
    ```

=== "Multimodal"

    ```python
    from sentence_transformers import CrossEncoder

    model = CrossEncoder("Qwen/Qwen3-VL-Reranker-2B")

    query = "A green car parked in front of a yellow building"
    documents = [
        # Image documents (URL or local file path)
        "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
        "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
        # Text document
        "A vintage Volkswagen Beetle painted in bright green sits in a driveway.",
        # Combined text + image document
        {
            "text": "A car in a European city",
            "image": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
        },
    ]

    rankings = model.rank(query, documents)
    for rank in rankings:
        print(f"{rank['score']:.4f}\t(document {rank['corpus_id']})")
    """
    0.9375  (document 0)
    0.5000  (document 3)
    -1.2500 (document 2)
    -2.4375 (document 1)
    """
    ```

`CrossEncoder("cross-encoder/stsb-distilroberta-base")`로 어떤 [CrossEncoder 모델](cross_encoder/pretrained_models.md)을 불러올지 선택합니다. CrossEncoder 모델은 멀티모달 입력도 처리할 수 있습니다. [Qwen/Qwen3-VL-Reranker-2B](https://huggingface.co/Qwen/Qwen3-VL-Reranker-2B)는 쿼리와의 관련성에 따라 이미지와 텍스트의 순위를 매길 수 있습니다.

CrossEncoder 모델 파인튜닝은 쉬우며 코드 몇 줄이면 됩니다. 자세한 내용은 [학습 개요](cross_encoder/training_overview.md) 절을 참고하세요.

!!! tip

    모델 추론 속도를 최대 2~3배까지 높이는 방법은 [CrossEncoder > 추론 속도 높이기](cross_encoder/usage/efficiency.md)를 참고하세요.

## Sparse Encoder

Sparse Encoder 모델의 특징은 다음과 같습니다.

1. 대부분의 차원이 0인 **희소 벡터 표현**을 계산합니다.
2. 임베딩이 희소하므로 대규모 검색 시스템에서 **효율상의 이점**이 있습니다.
3. 0이 아닌 차원이 특정 토큰에 대응하므로 밀집 임베딩보다 **해석하기 쉬운** 경우가 많습니다.
4. **밀집 임베딩과 상호 보완적**이어서 두 접근 방식의 장점을 결합한 하이브리드 검색 시스템을 만들 수 있습니다.

Sparse Encoder 모델의 사용법은 Sentence Transformers와 비슷한 패턴을 따릅니다.

!!! info "문서"

    1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)
    2. [`SparseEncoder.encode`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.encode)
    3. [`SparseEncoder.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)
    4. [`SparseEncoder.sparsity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.sparsity)

    **그 밖의 유용한 메서드와 링크:**

    - [SparseEncoder > 사용법](sparse_encoder/usage/usage.md)
    - [SparseEncoder > 추론 속도 높이기](sparse_encoder/usage/efficiency.md)
    - [SparseEncoder > 사전 학습 모델](sparse_encoder/pretrained_models.md)
    - [SparseEncoder > 학습 개요](sparse_encoder/training_overview.md)
    - [SparseEncoder > 손실 개요](sparse_encoder/loss_overview.md)
    - [Sparse Encoder > 벡터 데이터베이스 통합](../examples/sparse_encoder/applications/semantic_search/README.md#vector-database-search)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](installation.md#log-in-to-hugging-face)를 참고하세요.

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

`SparseEncoder("naver/splade-cocondenser-ensembledistil")`로 희소 임베딩을 생성하는 사전 학습된 SPLADE 모델을 불러옵니다. SPLADE(SParse Lexical AnD Expansion) 모델은 MLM 예측 메커니즘을 사용해 정보 검색 작업에 특히 효과적인 희소 표현을 만듭니다.

Sparse Encoder 모델 파인튜닝은 쉬우며 코드 몇 줄이면 됩니다. 자세한 내용은 [학습 개요](sparse_encoder/training_overview.md) 절을 참고하세요.

!!! tip

    모델 추론 속도를 최대 2~3배까지 높이는 방법은 [Sparse Encoder > 추론 속도 높이기](sparse_encoder/usage/efficiency.md)를 참고하세요.

## Multi-Vector Encoder

Multi-Vector Encoder(ColBERT 방식 또는 "후기 상호작용"이라고도 함) 모델의 특징은 다음과 같습니다.

1. 고정 크기의 임베딩 하나 대신 입력마다 **토큰 수준 벡터의 시퀀스**를 계산합니다.
2. **MaxSim** 연산자로 문서에 대한 쿼리의 점수를 매깁니다. 각 쿼리 토큰에 대해 모든 문서 토큰과의 유사도 중 최댓값을 구한 다음 쿼리 토큰 전체에 걸쳐 합산합니다.
3. 단일 벡터 모델이 버리는 **토큰 수준의 매칭 정보**를 보존하므로, 인덱스가 커지는 대신 대체로 검색 성능이 더 좋습니다.
4. VLM을 백본으로 쓰는 최근의 변형(ColPali, ColQwen2, ColModernVBert 등)은 이를 **이미지 문서**로 확장해(각 이미지 패치가 "토큰"이 됨) OCR 없이 처음부터 끝까지 문서를 검색할 수 있게 합니다.

Multi-Vector Encoder 모델의 사용법은 Sentence Transformers와 비슷한 패턴을 따릅니다.

!!! info "문서"

    1. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)
    2. [`MultiVectorEncoder.encode_query`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_query)
    3. [`MultiVectorEncoder.encode_document`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_document)
    4. [`MultiVectorEncoder.similarity`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity)

    **그 밖의 유용한 메서드와 링크:**

    - [MultiVectorEncoder > 사용법](multi_vector_encoder/usage/usage.md)
    - [MultiVectorEncoder > 추론 속도 높이기](multi_vector_encoder/usage/efficiency.md)
    - [MultiVectorEncoder > 사전 학습 모델](multi_vector_encoder/pretrained_models.md)
    - [MultiVectorEncoder > 학습 개요](multi_vector_encoder/training_overview.md)
    - [MultiVectorEncoder > 손실 개요](multi_vector_encoder/loss_overview.md)

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](installation.md#log-in-to-hugging-face)를 참고하세요.

=== "Text"

    ```python
    from sentence_transformers import MultiVectorEncoder

    # 1. Load a pretrained MultiVectorEncoder model
    model = MultiVectorEncoder("lightonai/LateOn")

    queries = ["What is the capital of France?"]
    documents = [
        "Paris is the capital of France.",
        "Berlin is the capital of Germany.",
    ]

    # 2. Encode queries and documents (note the asymmetric encode_query / encode_document split)
    query_embeddings = model.encode_query(queries)
    document_embeddings = model.encode_document(documents)

    # Each entry is a 2D tensor of shape (num_tokens_i, embedding_dim), variable-length per input.
    print(query_embeddings[0].shape)
    # torch.Size([10, 128])

    # 3. Score with MaxSim
    scores = model.similarity(query_embeddings, document_embeddings)
    print(scores)
    # tensor([[9.1129, 8.8769]], device='cuda:0')
    ```

=== "Multimodal"

    ```python
    from sentence_transformers import MultiVectorEncoder

    # 1. Load a model that matches text queries against page images, no OCR step
    model = MultiVectorEncoder("vidore/colqwen2.5-v0.2")

    queries = [
        "What is the variable represented on the y-axis of the graph?",
        "Total outlay is maximum in which year?",
    ]
    # Image documents are passed as URLs, local paths, or PIL images
    images = [
        "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc1.jpg",
        "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc2.jpg",
        "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc3.jpg",
        "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc4.jpg",
    ]

    # 2. Encode with the same two calls as for text
    query_embeddings = model.encode_query(queries)
    document_embeddings = model.encode_document(images)

    # A page yields far more vectors than a query: one per image patch
    print(query_embeddings[0].shape, document_embeddings[0].shape)
    # torch.Size([25, 128]) torch.Size([755, 128])

    # 3. Score query text tokens against document image patches with MaxSim
    scores = model.similarity(query_embeddings, document_embeddings)
    print(scores)
    # tensor([[13.8672, 12.3115, 12.1670, 11.0293],
    #         [ 7.2012, 14.7207,  6.9414,  6.9746]])
    ```

`MultiVectorEncoder("lightonai/LateOn")`로 사전 학습된 후기 상호작용 모델을 선택합니다. 후기 상호작용 모델은 토큰 수준의 매칭이 중요한 **검색** 작업(개체명, 정확한 구문 쿼리, 문서 일부의 관련성)에 특히 강합니다. ColPali 방식의 변형은 이를 스캔한 페이지, 슬라이드, 그림에 대한 이미지 문서 검색으로 확장합니다.

Multi-Vector Encoder 모델 파인튜닝은 쉬우며 코드 몇 줄이면 됩니다. 자세한 내용은 [학습 개요](multi_vector_encoder/training_overview.md) 절을 참고하세요.

!!! tip

    벤치마크와 ONNX 및 OpenVINO 백엔드로 추론 속도를 높이는 방법은 [Multi-Vector Encoder > 추론 속도 높이기](multi_vector_encoder/usage/efficiency.md)를 참고하세요.

## 다음 단계

다음으로 아래 절 중 하나를 읽어 보세요.

- [Sentence Transformers > 사용법](sentence_transformer/usage/usage.md)
- [Sentence Transformers > 사전 학습 모델](sentence_transformer/pretrained_models.md)
- [Sentence Transformers > 학습 개요](sentence_transformer/training_overview.md)
- [Sentence Transformers > 학습 예제 > 다국어 모델](../examples/sentence_transformer/training/multilingual/README.md)
- [Sentence Transformers > 학습 예제 > 멀티모달 모델](../examples/sentence_transformer/training/multimodal/README.md)
- [Cross Encoder > 사용법](cross_encoder/usage/usage.md)
- [Cross Encoder > 사전 학습 모델](cross_encoder/pretrained_models.md)
- [Cross Encoder > 학습 예제 > 멀티모달 모델](../examples/cross_encoder/training/multimodal/README.md)
- [Sparse Encoder > 사용법](sparse_encoder/usage/usage.md)
- [Sparse Encoder > 사전 학습 모델](sparse_encoder/pretrained_models.md)
- [Sparse Encoder > 벡터 데이터베이스 통합](../examples/sparse_encoder/applications/semantic_search/README.md#vector-database-search)
- [Multi-Vector Encoder > 사용법](multi_vector_encoder/usage/usage.md)
- [Multi-Vector Encoder > 사전 학습 모델](multi_vector_encoder/pretrained_models.md)
- [Multi-Vector Encoder > 학습 개요](multi_vector_encoder/training_overview.md)
