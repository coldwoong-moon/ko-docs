<!-- 원문: https://www.sbert.net/index.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

!!! hint

    Sentence Transformers v6.3은 다중 벡터 모델을 위한 토큰 풀링 인식 학습([문서](examples/multi_vector_encoder/training/token_pooling/README.md))과 마트료시카 학습([문서](examples/multi_vector_encoder/training/matryoshka/README.md))을 도입해, 메모리와 디스크 공간을 덜 쓰면서 검색 품질을 유지하도록 돕습니다. 이 릴리스는 더 빠른 점수 계산, 토큰 풀링, 트랜스포머 백본을 위한 선택적 커널([문서](docs/multi_vector_encoder/usage/kernels.md))과 네이티브 AWS Neuron 추론([문서](docs/multi_vector_encoder/usage/efficiency.md#aws-trainium))도 추가합니다. 방법과 실험은 [토큰 풀링 블로그 글](https://huggingface.co/blog/token-pooling)에서, 예제와 모든 변경 사항은 [v6.3 릴리스 노트](https://github.com/huggingface/sentence-transformers/releases/tag/v6.3.0)에서 확인하세요.

# SentenceTransformers 문서

Sentence Transformers(SBERT라고도 함)는 최신 임베딩 모델과 리랭커 모델을 사용하고 학습하기 위한 대표적인 Python 모듈입니다. Sentence Transformer 모델로 텍스트, 이미지, 오디오, 비디오의 임베딩을 계산하고([빠른 시작](docs/quickstart.md#sentence-transformer)), Cross-Encoder(리랭커라고도 함) 모델로 유사도 점수를 계산하며([빠른 시작](docs/quickstart.md#cross-encoder)), Sparse Encoder 모델로 희소 임베딩을 생성하고([빠른 시작](docs/quickstart.md#sparse-encoder)), Multi-Vector Encoder 모델로 ColBERT 방식의 후기 상호작용 검색에 쓰는 토큰 수준 임베딩을 계산할 수 있습니다([빠른 시작](docs/quickstart.md#multi-vector-encoder)). 이를 통해 [시맨틱 검색](examples/sentence_transformer/applications/semantic-search/README.md), [의미적 텍스트 유사도](docs/sentence_transformer/usage/semantic_textual_similarity.md), [패러프레이즈 마이닝](examples/sentence_transformer/applications/paraphrase-mining/README.md)을 비롯한 폭넓은 응용이 가능해집니다.

[25,000개가 넘는 사전 학습된 Sentence Transformers 모델](https://huggingface.co/models?library=sentence-transformers)을 🤗 Hugging Face에서 바로 사용할 수 있으며, 여기에는 [Massive Text Embeddings Benchmark(MTEB) 리더보드](https://huggingface.co/spaces/mteb/leaderboard)의 최신 모델이 다수 포함됩니다. 또한 Sentence Transformers로 자신만의 [임베딩 모델](docs/sentence_transformer/training_overview.md), [리랭커 모델](docs/cross_encoder/training_overview.md), [희소 인코더 모델](docs/sparse_encoder/training_overview.md), [다중 벡터 인코더 모델](docs/multi_vector_encoder/training_overview.md)을 쉽게 학습하거나 파인튜닝할 수 있어, 사용 사례에 맞는 모델을 만들 수 있습니다.

Sentence Transformers는 [UKP Lab](http://www.ukp.tu-darmstadt.de/)이 만들었으며 [🤗 Hugging Face](https://huggingface.co)가 유지 관리하고 있습니다. 문제가 있거나 질문이 있으면 [Sentence Transformers 저장소](https://github.com/huggingface/sentence-transformers)에 주저하지 말고 이슈를 열어 주세요.

# 사용법

!!! note "참고"

    Sentence Transformers 사용법에 관한 더 간단한 정보는 [빠른 시작](docs/quickstart.md)을 참고하세요.

Sentence Transformer 모델을 사용하는 방법은 간단합니다.

!!! info "설치"

    pip로 *sentence-transformers*를 설치할 수 있습니다.

    ```python
    pip install -U sentence-transformers
    ```

    **Python 3.10 이상**과 **PyTorch 1.11.0 이상**을 권장합니다. 다른 설치 옵션은 [설치](docs/installation.md)를 참고하세요.

    !!! tip

        `hf auth login`으로 로그인하면 Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 모델이나 접근 제한(gated) 모델에 접근할 수 있습니다. [로그인 안내](docs/installation.md#log-in-to-hugging-face)를 참고하세요.

=== "Embedding Models"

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

        ```python
        from sentence_transformers import SentenceTransformer

        model = SentenceTransformer("google/embeddinggemma-2")

        query_embeddings = model.encode_query([
            "A green car parked in front of a yellow building",
            "A bee on a pink flower",
        ])
        document_embeddings = model.encode_document([
            "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg",
            "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
        ])
        print(query_embeddings.shape, document_embeddings.shape)
        # (2, 768) (2, 768)

        similarities = model.similarity(query_embeddings, document_embeddings)
        print(similarities)
        # tensor([[0.7468, 0.5783],
        #         [0.6254, 0.8070]])
        ```

=== "Reranker Models"

    === "Text"

        ```python
        from sentence_transformers import CrossEncoder

        # 1. Load a pretrained CrossEncoder model
        model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

        # The texts for which to predict similarity scores
        query = "How many people live in Berlin?"
        passages = [
            "Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers.",
            "Berlin has a yearly total of about 135 million day visitors, making it one of the most-visited cities in the European Union.",
            "In 2013 around 600,000 Berliners were registered in one of the more than 2,300 sport and fitness clubs.",
        ]

        # 2a. Either predict scores pairs of texts
        scores = model.predict([(query, passage) for passage in passages])
        print(scores)
        # => [8.607139 5.506266 6.352977]

        # 2b. Or rank a list of passages for a query
        ranks = model.rank(query, passages, return_documents=True)

        print("Query:", query)
        for rank in ranks:
            print(f"- #{rank['corpus_id']} ({rank['score']:.2f}): {rank['text']}")
        """
        Query: How many people live in Berlin?
        - #0 (8.61): Berlin had a population of 3,520,031 registered inhabitants in an area of 891.82 square kilometers.
        - #2 (6.35): In 2013 around 600,000 Berliners were registered in one of the more than 2,300 sport and fitness clubs.
        - #1 (5.51): Berlin has a yearly total of about 135 million day visitors, making it one of the most-visited cities in the European Union.
        """
        ```

    === "Multimodal"

        ```python
        from sentence_transformers import CrossEncoder

        # 1. Load a multimodal CrossEncoder model
        model = CrossEncoder("Qwen/Qwen3-VL-Reranker-2B")

        # 2. Rank images by relevance to a text query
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

=== "Sparse Encoder Models"

    === "Text"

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

        # 3. Calculate the embedding similarities
        similarities = model.similarity(embeddings, embeddings)
        print(similarities)
        # tensor([[   35.629,     9.154,     0.098],
        #         [    9.154,    27.478,     0.019],
        #         [    0.098,     0.019,    29.553]])

        # 4. Check sparsity stats
        stats = SparseEncoder.sparsity(embeddings)
        print(f"Sparsity: {stats['sparsity_ratio']:.2%}")
        # Sparsity: 99.84%
        ```

    === "Multimodal"

        ```python
        from sentence_transformers import SparseEncoder

        model = SparseEncoder("naver/v-splade-efficient", trust_remote_code=True)

        queries = [
            "A contour plot with shaded confidence regions",
            "How much was spent on natural resources in 1971?",
        ]
        images = [
            "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc1.jpg",
            "https://huggingface.co/datasets/sentence-transformers/example-documents/resolve/main/doc2.jpg",
        ]

        query_embeddings = model.encode_query(queries)
        document_embeddings = model.encode_document(images)

        similarities = model.similarity(query_embeddings, document_embeddings)
        print(similarities)
        # tensor([[1.9358, 0.0000],
        #         [0.0000, 2.6950]], device='cuda:0')
        ```

=== "Multi-Vector Encoder Models"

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

# 다음 단계

다음 절을 읽으면 관련 질문의 답을 찾을 수 있습니다.

- 임베딩 모델:
    - Sentence Transformer 모델은 어떻게 **사용**하나요? [Sentence Transformers > 사용법](docs/sentence_transformer/usage/usage.md)
    - 어떤 Sentence Transformer **모델**을 사용할 수 있나요? [Sentence Transformers > 사전 학습 모델](docs/sentence_transformer/pretrained_models.md)
    - Sentence Transformer 모델을 어떻게 **더 빠르게** 만드나요? [Sentence Transformers > 추론 속도 높이기](docs/sentence_transformer/usage/efficiency.md)
    - Sentence Transformer 모델을 어떻게 **학습하고 파인튜닝**하나요? [Sentence Transformers > 학습 개요](docs/sentence_transformer/training_overview.md)

- 리랭커 모델:
    - Cross Encoder 모델은 어떻게 **사용**하나요? [Cross Encoder > 사용법](docs/cross_encoder/usage/usage.md)
    - 어떤 Cross Encoder **모델**을 사용할 수 있나요? [Cross Encoder > 사전 학습 모델](docs/cross_encoder/pretrained_models.md)
    - Cross Encoder 모델을 어떻게 **더 빠르게** 만드나요? [Cross Encoder > 추론 속도 높이기](docs/cross_encoder/usage/efficiency.md)
    - Cross Encoder 모델을 어떻게 **학습하고 파인튜닝**하나요? [Cross Encoder > 학습 개요](docs/cross_encoder/training_overview.md)

- 희소 인코더 모델:
    - Sparse Encoder 모델은 어떻게 **사용**하나요? [Sparse Encoder > 사용법](docs/sparse_encoder/usage/usage.md)
    - 어떤 Sparse Encoder **모델**을 사용할 수 있나요? [Sparse Encoder > 사전 학습 모델](docs/sparse_encoder/pretrained_models.md)
    - Sparse Encoder 모델을 어떻게 **더 빠르게** 만드나요? [Sparse Encoder > 추론 속도 높이기](docs/sparse_encoder/usage/efficiency.md)
    - Sparse Encoder 모델을 어떻게 **학습하고 파인튜닝**하나요? [Sparse Encoder > 학습 개요](docs/sparse_encoder/training_overview.md)
    - Sparse Encoder 모델을 검색 엔진과 어떻게 **통합**하나요? [Sparse Encoder > 벡터 데이터베이스 통합](examples/sparse_encoder/applications/semantic_search/README.md#vector-database-search)

- 다중 벡터 인코더 모델:
    - Multi-Vector Encoder 모델은 어떻게 **사용**하나요? [Multi-Vector Encoder > 사용법](docs/multi_vector_encoder/usage/usage.md)
    - 어떤 Multi-Vector Encoder **모델**을 사용할 수 있나요? [Multi-Vector Encoder > 사전 학습 모델](docs/multi_vector_encoder/pretrained_models.md)
    - Multi-Vector Encoder 모델을 어떻게 **더 빠르게** 만드나요? [Multi-Vector Encoder > 추론 속도 높이기](docs/multi_vector_encoder/usage/efficiency.md)
    - Multi-Vector Encoder 모델을 어떻게 **학습하고 파인튜닝**하나요? [Multi-Vector Encoder > 학습 개요](docs/multi_vector_encoder/training_overview.md)

# 관련 블로그 글

다음 Hugging Face 블로그 글은 서술형 설명과 전체 학습 예제로 이 문서를 보완합니다.

- 모델 유형:
    - [다중 벡터(후기 상호작용) 임베딩 모델](https://huggingface.co/blog/multi-vector-encoder): 후기 상호작용과 Multi-Vector Encoder 모델 계열 소개.

- 학습 가이드:
    - [임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-sentence-transformers): 바이 인코더 임베딩 모델의 전체 학습 과정.
    - [리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-reranker): Cross Encoder(리랭커) 모델 학습.
    - [희소 임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-sparse-encoder): SPLADE와 그 밖의 희소 인코더 학습.
    - [다중 벡터 임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multi-vector-encoder): ColBERT 방식의 후기 상호작용 모델 학습.

- 멀티모달:
    - [멀티모달 임베딩과 리랭커 모델](https://huggingface.co/blog/multimodal-sentence-transformers): 하나의 API로 사용하는 텍스트, 이미지, 오디오, 비디오 모델.
    - [멀티모달 임베딩과 리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers): 시각 문서 검색을 위한 멀티모달 임베딩 모델 파인튜닝.

- 효율화 기법:
    - [마트료시카 임베딩 모델 소개](https://huggingface.co/blog/matryoshka): 잘라 내도 성능이 완만하게 유지되는 가변 크기 임베딩.
    - [정적 임베딩 모델을 400배 빠르게 학습하기](https://huggingface.co/blog/static-embeddings): 어텐션이 없는, CPU에 적합한 임베딩 모델.
    - [훨씬 빠르고 저렴한 검색을 위한 이진 및 스칼라 임베딩 양자화](https://huggingface.co/blog/embedding-quantization): 임베딩 벡터의 학습 후 압축.

# 인용

이 저장소가 도움이 되었다면 논문 [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://huggingface.co/papers/1908.10084)를 인용해 주세요.

> ``` bibtex
> @inproceedings{reimers-2019-sentence-bert,
>   title = "Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks",
>   author = "Reimers, Nils and Gurevych, Iryna",
>   booktitle = "Proceedings of the 2019 Conference on Empirical Methods in Natural Language Processing",
>   month = "11",
>   year = "2019",
>   publisher = "Association for Computational Linguistics",
>   url = "https://arxiv.org/abs/1908.10084",
> }
> ```

다국어 모델을 사용한다면 논문 [Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813)을 인용해 주세요.

> ``` bibtex
> @inproceedings{reimers-2020-multilingual-sentence-bert,
>   title = "Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation",
>   author = "Reimers, Nils and Gurevych, Iryna",
>   booktitle = "Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing",
>   month = "11",
>   year = "2020",
>   publisher = "Association for Computational Linguistics",
>   url = "https://arxiv.org/abs/2004.09813",
> }
> ```

[데이터 증강](https://github.com/huggingface/sentence-transformers/tree/main/examples/sentence_transformer/training/data_augmentation) 코드를 사용한다면 논문 [Augmented SBERT: Data Augmentation Method for Improving Bi-Encoders for Pairwise Sentence Scoring Tasks](https://huggingface.co/papers/2010.08240)를 인용해 주세요.

> ``` bibtex
> @inproceedings{thakur-2020-AugSBERT,
>   title = "Augmented {SBERT}: Data Augmentation Method for Improving Bi-Encoders for Pairwise Sentence Scoring Tasks",
>   author = "Thakur, Nandan and Reimers, Nils and Daxenberger, Johannes  and Gurevych, Iryna",
>   booktitle = "Proceedings of the 2021 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies",
>   month = jun,
>   year = "2021",
>   address = "Online",
>   publisher = "Association for Computational Linguistics",
>   url = "https://www.aclweb.org/anthology/2021.naacl-main.28",
>   pages = "296--310",
> }
> ```

**시작하기**

- [설치](docs/installation.md)
- [빠른 시작](docs/quickstart.md)
- [마이그레이션 가이드](docs/migration_guide.md)

**Sentence Transformer**

- [사용법](docs/sentence_transformer/usage/usage.md)
- [사전 학습 모델](docs/sentence_transformer/pretrained_models.md)
- [추론 속도 높이기](docs/sentence_transformer/usage/efficiency.md)
- [학습 개요](docs/sentence_transformer/training_overview.md)
- [데이터세트 개요](docs/sentence_transformer/dataset_overview.md)
- [손실 개요](docs/sentence_transformer/loss_overview.md)
- [학습 예제](docs/sentence_transformer/training/examples.md)

**Cross Encoder**

- [사용법](docs/cross_encoder/usage/usage.md)
- [사전 학습 모델](docs/cross_encoder/pretrained_models.md)
- [추론 속도 높이기](docs/cross_encoder/usage/efficiency.md)
- [학습 개요](docs/cross_encoder/training_overview.md)
- [데이터세트 개요](docs/sentence_transformer/dataset_overview.md)
- [손실 개요](docs/cross_encoder/loss_overview.md)
- [학습 예제](docs/cross_encoder/training/examples.md)

**Sparse Encoder**

- [사용법](docs/sparse_encoder/usage/usage.md)
- [사전 학습 모델](docs/sparse_encoder/pretrained_models.md)
- [추론 속도 높이기](docs/sparse_encoder/usage/efficiency.md)
- [학습 개요](docs/sparse_encoder/training_overview.md)
- [데이터세트 개요](docs/sentence_transformer/dataset_overview.md)
- [손실 개요](docs/sparse_encoder/loss_overview.md)
- [학습 예제](docs/sparse_encoder/training/examples.md)

**Multi-Vector Encoder**

- [사용법](docs/multi_vector_encoder/usage/usage.md)
- [사전 학습 모델](docs/multi_vector_encoder/pretrained_models.md)
- [추론 속도 높이기](docs/multi_vector_encoder/usage/efficiency.md)
- [학습 개요](docs/multi_vector_encoder/training_overview.md)
- [데이터세트 개요](docs/sentence_transformer/dataset_overview.md)
- [손실 개요](docs/multi_vector_encoder/loss_overview.md)
- [학습 예제](docs/multi_vector_encoder/training/examples.md)

**패키지 레퍼런스**

- [Sentence Transformer](https://www.sbert.net/docs/package_reference/sentence_transformer/index.html)
- [Cross Encoder](https://www.sbert.net/docs/package_reference/cross_encoder/index.html)
- [Sparse Encoder](https://www.sbert.net/docs/package_reference/sparse_encoder/index.html)
- [Multi-Vector Encoder](https://www.sbert.net/docs/package_reference/multi_vector_encoder/index.html)
- [기본](https://www.sbert.net/docs/package_reference/base/index.html)
- [유틸리티 함수](https://www.sbert.net/docs/package_reference/util/index.html)
