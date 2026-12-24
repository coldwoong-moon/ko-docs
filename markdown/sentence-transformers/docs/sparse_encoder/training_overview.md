<!-- 원문: https://www.sbert.net/docs/sparse_encoder/training_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습 개요

!!! tip

    AI 코딩 에이전트(Claude Code, Codex, Cursor, Gemini CLI 등)를 사용하시나요?

    ```bash
    hf skills add train-sentence-transformers [--claude] [--global]
    ```

    그런 다음 에이전트에게 원하는 작업에 맞게 SPLADE 모델을 파인튜닝해 달라고 요청하세요.


## 왜 파인튜닝하나요?
작업마다 필요한 유사도의 개념이 다르므로, Sparse Encoder 모델을 파인튜닝하면 사용 사례에서 모델의 성능이 크게 향상되는 경우가 많습니다. 예를 들어 다음과 같은 뉴스 기사가 있다고 합시다.

- "Apple launches the new iPad"
- "NVIDIA is gearing up for the next GPU generation"

이때 다음 사용 사례에 따라 유사도의 개념이 달라질 수 있습니다.

- 뉴스 기사를 경제, 스포츠, 기술, 정치 등으로 **분류**하는 모델은 이 텍스트들에 대해 **비슷한 임베딩**을 생성해야 합니다.
- **의미적 텍스트 유사도** 모델은 두 텍스트의 의미가 다르므로 **서로 다른 임베딩**을 생성해야 합니다.
- **시맨틱 검색** 모델은 쿼리와 문서만 비교하면 되므로 두 문서 사이의 **유사도 개념이 필요하지 않습니다**.


일반적인 실제 응용에 맞게 가져다 쓸 수 있는 다양한 학습 스크립트는 [**학습 예제**](training/examples.md)도 참고하세요.


## 학습 구성 요소
Sparse Encoder 모델 학습에는 4~6개의 구성 요소가 필요합니다.

- [**모델**](#model): 학습할 **모델**을 초기화하는 방법을 알아봅니다.
- [**데이터세트**](#dataset): 학습용 **데이터**를 준비하는 방법을 알아봅니다.
- [**손실 함수**](#loss-function): **손실** 함수를 준비하고 선택하는 방법을 알아봅니다.
- [**학습 인수**](#training-arguments): 어떤 **학습 인수**가 유용한지 알아봅니다.
- [**평가기**](#evaluator): 학습 중과 학습 후에 **평가**하는 방법을 알아봅니다.
- [**트레이너**](#trainer): **학습** 과정을 시작하는 방법을 알아봅니다.

!!! tip

    학습 모델이나 데이터세트를 내려받기 전에 `hf auth login`으로 로그인하는 것을 권장합니다. Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


## 모델
Sparse Encoder 모델은 일련의 [모듈](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html), [Sparse Encoder 전용 모듈](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html), [사용자 정의 모듈](../sentence_transformer/usage/custom_models.md#advanced-custom-modules)로 구성되어 유연성이 높습니다. SparseEncoder 모델을 추가로 파인튜닝하려는 경우(예: [modules.json 파일](https://huggingface.co/naver/splade-cocondenser-ensembledistil/blob/main/modules.json)이 있는 경우)에는 어떤 모듈이 사용되는지 신경 쓰지 않아도 됩니다.

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
```

반면 다른 체크포인트에서 또는 처음부터 학습하려는 경우에 사용할 수 있는 가장 일반적인 아키텍처는 다음과 같습니다.

=== "Splade"

    Splade 모델은 `transformer_task="fill-mask"`를 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈과 그 뒤에 오는 [`SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling) 모듈을 사용합니다. 전자는 사전 학습된 [마스크드 언어 모델링 트랜스포머 모델](https://huggingface.co/models?pipeline_tag=fill-mask)(예: [BERT](https://huggingface.co/google-bert/bert-base-uncased), [RoBERTa](https://huggingface.co/FacebookAI/roberta-base), [DistilBERT](https://huggingface.co/distilbert/distilbert-base-uncased), [ModernBERT](https://huggingface.co/answerdotai/ModernBERT-base) 등)을 불러오고, 후자는 마스크드 언어 모델링 헤드의 출력을 풀링해 어휘 크기의 희소 임베딩 하나를 생성합니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`sentence_transformers.sparse_encoder.modules.SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling)

    ```python
    from sentence_transformers import SparseEncoder
    from sentence_transformers.sparse_encoder.modules import Transformer, SpladePooling

    # Initialize Transformer (use a fill-mask model)
    # Loading in fp32 is preferred for training if your memory can handle it
    mlm_transformer = Transformer(
        "google-bert/bert-base-uncased", transformer_task="fill-mask", model_kwargs={"torch_dtype": "float32"}
    )

    # Initialize SpladePooling module
    splade_pooling = SpladePooling(pooling_strategy="max")

    # Create the Splade model
    model = SparseEncoder(modules=[mlm_transformer, splade_pooling])
    ```

    SparseEncoder에 fill-mask 모델 아키텍처를 제공하면 이 아키텍처가 기본값이므로 다음 단축 방법을 사용하는 편이 더 쉽습니다.

    ```python
    from sentence_transformers import SparseEncoder

    # Loading in fp32 is preferred for training if your memory can handle it
    model = SparseEncoder("google-bert/bert-base-uncased", model_kwargs={"torch_dtype": "float32"})
    # SparseEncoder(
    #   (0): Transformer({'transformer_task': 'fill-mask', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'logits'}}, 'module_output_name': 'token_embeddings', 'architecture': 'BertForMaskedLM'})
    #   (1): SpladePooling({'pooling_strategy': 'max', 'activation_function': 'relu', 'embedding_dimension': None})
    # )
    ```

=== "Inference-free Splade"

    추론이 필요 없는(inference-free) Splade는 쿼리와 문서에 서로 다른 모듈을 쓰는 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈을 사용합니다. 보통 이 유형의 아키텍처에서 문서 부분은 전통적인 Splade 아키텍처(`transformer_task="fill-mask"`를 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)와 그 뒤의 [`SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling) 모듈)이고, 쿼리 부분은 쿼리의 각 토큰에 대해 미리 계산된 점수를 반환하기만 하는 [`SparseStaticEmbedding`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding) 모듈입니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router)
        - [`sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding)
        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`sentence_transformers.sparse_encoder.modules.SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling)

    ```python
    from sentence_transformers import SparseEncoder
    from sentence_transformers.sparse_encoder.modules import Router, SparseStaticEmbedding, SpladePooling, Transformer

    # Initialize MLM Transformer for document encoding
    doc_encoder = Transformer("google-bert/bert-base-uncased", transformer_task="fill-mask")

    # Create a router model with different paths for queries and documents
    router = Router.for_query_document(
        query_modules=[SparseStaticEmbedding(tokenizer=doc_encoder.tokenizer, frozen=False)],
        # Document path: full MLM transformer + pooling
        document_modules=[doc_encoder, SpladePooling("max")],
    )

    # Create the inference-free model
    model = SparseEncoder(modules=[router], similarity_fn_name="dot")
    # SparseEncoder(
    #   (0): Router(
    #     default_route='document'
    #     (sub_modules): ModuleDict(
    #       (query): Sequential(
    #         (0): SparseStaticEmbedding({'frozen': False}, dim=30522, tokenizer=BertTokenizerFast)
    #       )
    #       (document): Sequential(
    #         (0): Transformer({'transformer_task': 'fill-mask', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'logits'}}, 'module_output_name': 'token_embeddings', 'architecture': 'BertForMaskedLM'})
    #         (1): SpladePooling({'pooling_strategy': 'max', 'activation_function': 'relu', 'embedding_dimension': None})
    #       )
    #     )
    #   )
    # )
    ```

    이 아키텍처는 선형 가중치로 볼 수 있고 학습할 수 있는 가벼운 SparseStaticEmbedding 방식으로 쿼리를 빠르게 처리하는 한편, 문서는 전체 MLM 트랜스포머와 SpladePooling으로 처리합니다.

    !!! tip

        추론이 필요 없는 Splade는 계산 부담을 오프라인으로 수행할 수 있는 문서 인덱싱 단계로 옮기므로, 쿼리 지연 시간이 중요한 검색 응용에 특히 유용합니다.

    !!! note

        [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈이 있는 모델을 학습할 때는 [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)의 `router_mapping` 인수로 학습 데이터세트의 열을 올바른 경로("query" 또는 "document")에 매핑해야 합니다. 예를 들어 데이터세트의 열이 `["question", "answer"]`라면 다음 매핑을 사용할 수 있습니다.

        ```python
        args = SparseEncoderTrainingArguments(
            ...,
            router_mapping={
                "question": "query",
                "answer": "document",
            }
        )
        ```

        또한 SparseStaticEmbedding 모듈에는 모델의 나머지 부분보다 훨씬 높은 학습률을 사용하기를 권장합니다. 이를 위해 [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)의 `learning_rate_mapping` 인수로 매개변수 패턴을 학습률에 매핑해야 합니다. 예를 들어 SparseStaticEmbedding 모듈에는 학습률 `1e-3`을, 모델의 나머지 부분에는 `2e-5`를 사용하려면 다음과 같이 합니다.

        ```python
        args = SparseEncoderTrainingArguments(
            ...,
            learning_rate=2e-5,
            learning_rate_mapping={
                r"SparseStaticEmbedding\.*": 1e-3,
            }
        )
        ```

=== "Contrastive Sparse Representation (CSR)"

    대조적 희소 표현(Contrastive Sparse Representation, CSR) 모델은 밀집 Sentence Transformer 모델 위에 [`SparseAutoEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseAutoEncoder) 모듈을 적용합니다. 밀집 모델은 보통 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)와 그 뒤의 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈로 구성됩니다. 다음과 같이 처음부터 초기화할 수 있습니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`sentence_transformers.sentence_transformer.modules.Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling)
        - [`sentence_transformers.sparse_encoder.modules.SparseAutoEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseAutoEncoder)

    ```python
    from sentence_transformers import SparseEncoder
    from sentence_transformers.sparse_encoder.modules import SparseAutoEncoder, Transformer
    from sentence_transformers.sentence_transformer.modules import Pooling

    # Initialize transformer (can be any dense encoder model)
    # Loading in fp32 is preferred for training if your memory can handle it
    transformer = Transformer("google-bert/bert-base-uncased", model_kwargs={"torch_dtype": "float32"})

    # Initialize pooling
    pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")

    # Initialize SparseAutoEncoder module
    sae = SparseAutoEncoder(
        input_dim=transformer.get_embedding_dimension(),
        hidden_dim=4 * transformer.get_embedding_dimension(),
        k=256,  # Number of top values to keep
        k_aux=512,  # Number of top values for auxiliary loss
    )
    # Create the CSR model
    model = SparseEncoder(modules=[transformer, pooling, sae])
    ```

    또는 베이스 모델이 1) 밀집 Sentence Transformer 모델이거나 2) MLM이 아닌 Transformer 모델(MLM 모델은 기본적으로 Splade 모델로 불러옴)이라면, 다음 단축 방법이 CSR 모델을 자동으로 초기화합니다.

    ```python
    from sentence_transformers import SparseEncoder

    # Loading in fp32 is preferred for training if your memory can handle it
    model = SparseEncoder("mixedbread-ai/mxbai-embed-large-v1", model_kwargs={"torch_dtype": "float32"})
    # SparseEncoder(
    #   (0): Transformer({'max_seq_length': 512, 'do_lower_case': False, 'architecture': 'BertModel'})
    #   (1): Pooling({'embedding_dimension': 1024, 'pooling_mode_cls_token': True, 'pooling_mode_mean_tokens': False, 'pooling_mode_max_tokens': False, 'pooling_mode_mean_sqrt_len_tokens': False, 'pooling_mode_weightedmean_tokens': False, 'pooling_mode_lasttoken': False, 'include_prompt': True})
    #   (2): SparseAutoEncoder({'input_dim': 1024, 'hidden_dim': 4096, 'k': 256, 'k_aux': 512, 'normalize': False, 'dead_threshold': 30})
    # )
    ```

    !!! warning

        (추론이 필요 없는 모델을 포함한) Splade 모델과 달리, CSR 모델의 희소 임베딩은 크기가 베이스 모델의 어휘 크기와 같지 않습니다. 따라서 각 차원이 어휘의 특정 토큰에 대응하는 Splade 모델처럼 임베딩에서 어떤 단어가 활성화되었는지 직접 해석할 수 없습니다.

        그 밖에 CSR 모델은 고차원 표현(예: 1024~4096차원)을 사용하는 밀집 인코더 모델에서 가장 효과적입니다.


## 데이터세트
`SparseEncoderTrainer`는 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)(데이터세트 하나) 또는 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict) 인스턴스(데이터세트 여러 개, [다중 데이터세트 학습](#multi-dataset-training)도 참고)로 학습하고 평가합니다.

=== "Data on 🤗 Hugging Face Hub"

    [Hugging Face Datasets](https://huggingface.co/datasets)에서 데이터를 불러오려면 [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)를 사용하세요.

    !!! info "문서"

        - [Datasets, Hugging Face Hub에서 불러오기](https://huggingface.co/docs/datasets/main/en/loading#hugging-face-hub)
        - [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)
        - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)

    ```python
    from datasets import load_dataset

    train_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="train")
    eval_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="dev")

    print(train_dataset)
    """
    Dataset({
        features: ['anchor', 'positive', 'negative'],
        num_rows: 557850
    })
    """
    ```

    일부 데이터세트([sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli) 포함)는 데이터세트 이름과 함께 "하위 집합"을 지정해야 합니다. `sentence-transformers/all-nli`에는 데이터 형식이 서로 다른 4개의 하위 집합 [pair](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair), [pair-class](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair-class), [pair-score](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair-score), [triplet](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/triplet)이 있습니다.

    !!! note

        Sentence Transformers에서 바로 사용할 수 있는 많은 Hugging Face 데이터세트에는 `sentence-transformers` 태그가 붙어 있어, <https://huggingface.co/datasets?other=sentence-transformers>에서 쉽게 찾을 수 있습니다. 작업에 유용한 학습 데이터세트를 찾을 수 있도록 이 데이터세트들을 둘러보기를 강력히 권장합니다.

=== "Local Data (CSV, JSON, Parquet, Arrow, SQL)"

    일반적인 파일 형식의 로컬 데이터가 있다면 [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)로 쉽게 불러올 수 있습니다.

    !!! info "문서"

        - [Datasets, 로컬 파일 불러오기](https://huggingface.co/docs/datasets/main/en/loading#local-and-remote-files)
        - [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

    ```python
    from datasets import load_dataset

    dataset = load_dataset("csv", data_files="my_file.csv")
    ```

    또는:

    ```python
    from datasets import load_dataset

    dataset = load_dataset("json", data_files="my_file.json")
    ```

=== "Local Data that requires pre-processing"

    추가 전처리가 필요한 로컬 데이터가 있다면, 다음과 같이 [`datasets.Dataset.from_dict()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.from_dict)와 리스트의 딕셔너리로 데이터세트를 초기화하기를 권장합니다.

    !!! info "문서"

        - [`datasets.Dataset.from_dict()`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.from_dict)

    ```python
    from datasets import Dataset

    anchors = []
    positives = []
    # Open a file, do preprocessing, filtering, cleaning, etc.
    # and append to the lists

    dataset = Dataset.from_dict({
        "anchor": anchors,
        "positive": positives,
    })
    ```

    딕셔너리의 각 키는 만들어진 데이터세트의 열이 됩니다.


### 데이터세트 형식

데이터세트 형식이 손실 함수와 맞아야 합니다(또는 데이터세트 형식에 맞는 손실 함수를 선택해야 합니다). 데이터세트 형식이 손실 함수와 맞는지는 두 단계로 확인합니다.

1. [손실 개요](loss_overview.md) 표에 따라 손실 함수에 *레이블*이 필요하다면, 데이터세트에 **이름이 "label" 또는 "score"인 열**이 있어야 합니다. 이 열이 자동으로 레이블로 사용됩니다.
2. 이름이 "label"이나 "score"가 아닌 모든 열은 [손실 개요](loss_overview.md) 표에 따른 *입력*으로 간주됩니다. 나머지 열의 수는 선택한 손실의 유효한 입력 수와 일치해야 합니다. 이 열들의 이름은 **상관없고** **순서만 중요합니다**.

예를 들어 열이 `["text1", "text2", "label"]`이고 "label" 열에 0과 1 사이의 부동소수점 유사도 점수가 있는 데이터세트는 [`SparseCoSENTLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseCoSENTLoss), [`SparseAnglELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseAnglELoss), [`SparseCosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseCosineSimilarityLoss)와 함께 사용할 수 있습니다. 그 이유는 다음과 같습니다.

1. 이 손실 함수에 필요한 "label" 열이 있습니다.
2. 레이블이 아닌 열이 이 손실 함수에 필요한 수와 정확히 같은 2개입니다.

열 순서가 올바르지 않다면 반드시 [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 데이터세트 열의 순서를 바꾸세요. 예를 들어 데이터세트의 열이 `["good_answer", "bad_answer", "question"]`이라면, 기술적으로는 (anchor, positive, negative) 트리플렛이 필요한 손실과 함께 사용할 수 있지만 `good_answer` 열이 앵커, `bad_answer`가 포지티브, `question`이 네거티브로 사용됩니다.

또한 데이터세트에 불필요한 열(예: sample_id, metadata, source, type)이 있다면 입력으로 사용되지 않도록 [`Dataset.remove_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.remove_columns)로 제거해야 합니다. [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 원하는 열만 남길 수도 있습니다.


## 손실 함수
손실 함수는 주어진 데이터 배치에서 모델의 성능이 얼마나 좋은지 수치화해, 옵티마이저가 더 유리한(즉, 더 낮은) 손실 값을 내도록 모델 가중치를 업데이트할 수 있게 합니다. 이것이 학습 과정의 핵심입니다.

아쉽게도 모든 사용 사례에 가장 잘 맞는 단 하나의 손실 함수는 없습니다. 어떤 손실 함수를 사용할지는 사용할 수 있는 데이터와 목표 작업에 크게 좌우됩니다. 어떤 데이터세트가 어떤 손실 함수에 유효한지는 [데이터세트 형식](#dataset-format)을 참고하세요. 선택지를 알아보는 데는 [손실 개요](loss_overview.md)가 가장 큰 도움이 됩니다.

!!! warning

    [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)를 학습하려면 아키텍처에 따라 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)나 [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CSRLoss)가 필요합니다. 이들은 주 손실 함수 위에 희소성 정규화를 추가하는 래퍼 손실이며, 주 손실 함수는 매개변수로 제공해야 합니다. 독립적으로 사용할 수 있는 손실은 [`SparseMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMSELoss)뿐입니다. 이 손실은 교사의 희소 임베딩을 직접 복사해 희소성을 보장하는 임베딩 수준의 증류를 수행합니다.

대부분의 손실 함수는 다음과 같이 학습할 [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)와 몇 가지 선택적 매개변수만으로 초기화할 수 있습니다.

!!! info "문서"

    - [`sentence_transformers.sparse_encoder.losses.SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)
    - [`sentence_transformers.sparse_encoder.losses.CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CSRLoss)
    - [손실 API 레퍼런스](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html)
    - [손실 개요](loss_overview.md)

```python
from datasets import load_dataset
from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.losses import SpladeLoss, SparseMultipleNegativesRankingLoss

# Load a model to train/finetune
# Loading in fp32 is preferred for training if your memory can handle it
model = SparseEncoder("distilbert/distilbert-base-uncased", model_kwargs={"torch_dtype": "float32"})

# Initialize the SpladeLoss with a SparseMultipleNegativesRankingLoss
# This loss requires pairs of related texts or triplets
loss = SpladeLoss(
    model=model,
    loss=SparseMultipleNegativesRankingLoss(model=model),
    query_regularizer_weight=5e-5,  # Weight for query loss
    document_regularizer_weight=3e-5,
) 

# Load an example training dataset that works with our loss function:
train_dataset = load_dataset("sentence-transformers/natural-questions", split="train")
print(train_dataset)
"""
Dataset({
    features: ['query', 'answer'],
    num_rows: 100231
})
"""
```


## 학습 인수

[`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments) 클래스로 학습 성능에 영향을 주는 매개변수를 지정하고 추적/디버깅 매개변수를 정의할 수 있습니다. 선택 사항이지만 여러 유용한 인수를 실험해 보기를 강력히 권장합니다.


**학습 성능을 높이는 주요 학습 인수**


**학습 성능을 관찰하는 주요 학습 인수**


[`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)를 초기화하는 예는 다음과 같습니다.


```python
args = SparseEncoderTrainingArguments(
    # Required parameter:
    output_dir="models/splade-distilbert-base-uncased-nq",
    # Optional training parameters:
    num_train_epochs=1,
    per_device_train_batch_size=16,
    per_device_eval_batch_size=16,
    learning_rate=2e-5,
    warmup_steps=0.1,
    fp16=True,  # Set to False if you get an error that your GPU can't run on FP16
    bf16=False,  # Set to True if you have a GPU that supports BF16
    batch_sampler=BatchSamplers.NO_DUPLICATES,  # losses that use "in-batch negatives" benefit from no duplicates
    # Optional tracking/debugging parameters:
    eval_strategy="steps",
    eval_steps=0.1,
    save_strategy="steps",
    save_steps=0.1,
    save_total_limit=2,
    logging_steps=0.01,
    run_name="splade-distilbert-base-uncased-nq",  # Will be used in W&B if `wandb` is installed
)
```

## 평가기

학습 중 평가 손실을 얻기 위해 [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)에 `eval_dataset`을 제공할 수 있지만, 학습 중에 더 구체적인 지표를 얻는 것도 유용할 수 있습니다. 이를 위해 평가기로 학습 전, 학습 중, 학습 후에 유용한 지표로 모델의 성능을 평가할 수 있습니다. `eval_dataset`과 평가기를 둘 다 사용하거나, 하나만 사용하거나, 둘 다 사용하지 않을 수 있습니다. 이들은 `eval_strategy`와 `eval_steps` [학습 인수](#training-arguments)에 따라 평가합니다. [분산 데이터 병렬(DDP) 학습](../sentence_transformer/training/distributed.md) 중에는 트레이너가 평가기의 추론을 학습 프로세스 전체에 자동으로 분배합니다.

Sparse Encoder 모델용으로 Sentence Transformers에 구현되어 있는 평가기는 다음과 같습니다.

| 평가기 | 필요한 데이터 |
|---|---|
| [`SparseBinaryClassificationEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseBinaryClassificationEvaluator) | 클래스 레이블이 있는 쌍. |
| [`SparseEmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator) | 유사도 점수가 있는 쌍. |
| [`SparseInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator) | 쿼리(qid => question), 말뭉치(cid => document), 관련 문서(qid => set[cid]). |
| [`SparseNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator) | 데이터가 필요하지 않음. |
| [`SparseMSEEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseMSEEvaluator) | 교사 모델로 임베딩할 원본 문장과 학생 모델로 임베딩할 대상 문장. 같은 텍스트여도 됨. |
| [`SparseRerankingEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseRerankingEvaluator) | `{'query': '...', 'positive': [...], 'negative': [...]}` 딕셔너리의 리스트. |
| [`SparseTranslationEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTranslationEvaluator) | 서로 다른 두 언어로 된 문장 쌍. |
| [`SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator) | (anchor, positive, negative) 쌍. |

또한 여러 평가기를 [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)에 전달할 수 있는 하나의 평가기로 결합하려면 [`SequentialEvaluator`](https://www.sbert.net/docs/package_reference/base/evaluation.html#sentence_transformers.base.evaluation.SequentialEvaluator)를 사용해야 합니다.

이런 평가기를 직접 준비하는 데 필요한 평가 데이터가 없어도, 일반적인 벤치마크에서 모델의 성능이 얼마나 좋은지 추적하고 싶을 때가 있습니다. 이런 경우 Hugging Face의 데이터로 다음 평가기를 사용할 수 있습니다.

=== "SparseNanoBEIREvaluator"

    !!! info "문서"

        - [`sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator)

    ```python
    from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator

    # Initialize the evaluator. Unlike most other evaluators, this one loads the relevant datasets
    # directly from Hugging Face, so there's no mandatory arguments
    dev_evaluator = SparseNanoBEIREvaluator()
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "SparseEmbeddingSimilarityEvaluator with STSb"

    !!! info "문서"

        - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb)
        - [`sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator)
        - [`sentence_transformers.util.similarity.SimilarityFunction`](https://www.sbert.net/docs/package_reference/util/similarity.html#sentence_transformers.util.similarity.SimilarityFunction)

    ```python
    from datasets import load_dataset
    from sentence_transformers.sentence_transformer.evaluation import SimilarityFunction
    from sentence_transformers.sparse_encoder.evaluation import SparseEmbeddingSimilarityEvaluator

    # Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
    eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")

    # Initialize the evaluator
    dev_evaluator = SparseEmbeddingSimilarityEvaluator(
        sentences1=eval_dataset["sentence1"],
        sentences2=eval_dataset["sentence2"],
        scores=eval_dataset["score"],
        main_similarity=SimilarityFunction.COSINE,
        name="sts-dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "SparseTripletEvaluator with AllNLI"

    !!! info "문서"

        - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
        - [`sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator)
        - [`sentence_transformers.util.similarity.SimilarityFunction`](https://www.sbert.net/docs/package_reference/util/similarity.html#sentence_transformers.util.similarity.SimilarityFunction)

    ```python
    from datasets import load_dataset
    from sentence_transformers.sentence_transformer.evaluation import SimilarityFunction
    from sentence_transformers.sparse_encoder.evaluation import SparseTripletEvaluator

    # Load triplets from the AllNLI dataset (https://huggingface.co/datasets/sentence-transformers/all-nli)
    max_samples = 1000
    eval_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split=f"dev[:{max_samples}]")

    # Initialize the evaluator
    dev_evaluator = SparseTripletEvaluator(
        anchors=eval_dataset["anchor"],
        positives=eval_dataset["positive"],
        negatives=eval_dataset["negative"],
        main_distance_function=SimilarityFunction.DOT,
        name="all-nli-dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

!!! tip

    작은 `eval_steps`로 학습 중에 자주 평가한다면 평가 오버헤드를 줄이도록 아주 작은 `eval_dataset`을 사용하는 것을 고려하세요. 평가 세트의 크기가 걱정된다면 90-1-9 비율의 학습-평가-테스트 분할로 균형을 맞춰, 최종 평가에 쓸 적당한 크기의 테스트 세트를 남겨 둘 수 있습니다. 학습 후에는 `trainer.evaluate(test_dataset)`으로 테스트 손실을 구하거나, 테스트용 평가기를 초기화하고 `test_evaluator(model)`로 자세한 테스트 지표를 구해 모델의 성능을 평가할 수 있습니다.

    학습 후 모델을 저장하기 전에 평가하면, 자동으로 생성되는 모델 카드에도 테스트 결과가 포함됩니다.


## 트레이너

[`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)는 앞의 모든 구성 요소가 합쳐지는 곳입니다. 트레이너에 모델, 학습 인수(선택 사항), 학습 데이터세트, 평가 데이터세트(선택 사항), 손실 함수, 평가기(선택 사항)를 지정하기만 하면 학습을 시작할 수 있습니다. 이 모든 구성 요소가 합쳐진 스크립트를 살펴보겠습니다.

=== "SPLADE"

    !!! info "문서"

        1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)

            1. [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)

            2. [`SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling)

        2. [`SparseEncoderModelCardData`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model_card.SparseEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)

        5. [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)

        6. [`SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator)

        7. [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)

        8. [`SparseEncoder.save_pretrained`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.save_pretrained)

        9. [`SparseEncoder.push_to_hub`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.push_to_hub)

        - [학습 예제](training/examples.md)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging

    from datasets import load_dataset

    from sentence_transformers import (
        SparseEncoder,
        SparseEncoderModelCardData,
        SparseEncoderTrainer,
        SparseEncoderTrainingArguments,
    )
    from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator
    from sentence_transformers.sparse_encoder.losses import SparseMultipleNegativesRankingLoss, SpladeLoss
    from sentence_transformers.sentence_transformer.training_args import BatchSamplers

    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

    # 1. Load a model to finetune with 2. (Optional) model card data
    model = SparseEncoder(
        "distilbert/distilbert-base-uncased",
        model_card_data=SparseEncoderModelCardData(
            language="en",
            license="apache-2.0",
            model_name="DistilBERT base trained on Natural-Questions tuples",
        ),
        model_kwargs={"torch_dtype": "float32"},
    )

    # 3. Load a dataset to finetune on
    full_dataset = load_dataset("sentence-transformers/natural-questions", split="train").select(range(100_000))
    dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
    train_dataset = dataset_dict["train"]
    eval_dataset = dataset_dict["test"]

    # 4. Define a loss function
    loss = SpladeLoss(
        model=model,
        loss=SparseMultipleNegativesRankingLoss(model=model),
        query_regularizer_weight=5e-5,
        document_regularizer_weight=3e-5,
    )

    # 5. (Optional) Specify training arguments
    run_name = "splade-distilbert-base-uncased-nq"
    args = SparseEncoderTrainingArguments(
        # Required parameter:
        output_dir=f"models/{run_name}",
        # Optional training parameters:
        num_train_epochs=1,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        learning_rate=2e-5,
        warmup_steps=0.1,
        fp16=True,  # Set to False if you get an error that your GPU can't run on FP16
        bf16=False,  # Set to True if you have a GPU that supports BF16
        batch_sampler=BatchSamplers.NO_DUPLICATES,  # MultipleNegativesRankingLoss benefits from no duplicate samples in a batch
        # Optional tracking/debugging parameters:
        eval_strategy="steps",
        eval_steps=0.1,
        save_strategy="steps",
        save_steps=0.1,
        save_total_limit=2,
        logging_steps=0.01,
        run_name=run_name,  # Will be used in W&B if `wandb` is installed
    )

    # 6. (Optional) Create an evaluator & evaluate the base model
    dev_evaluator = SparseNanoBEIREvaluator(dataset_names=["msmarco", "nfcorpus", "nq"], batch_size=16)

    # 7. Create a trainer & train
    trainer = SparseEncoderTrainer(
        model=model,
        args=args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        loss=loss,
        evaluator=dev_evaluator,
    )
    trainer.train()

    # 8. Evaluate the model performance again after training
    dev_evaluator(model)

    # 9. Save the trained model
    model.save_pretrained(f"models/{run_name}/final")

    # 10. (Optional) Push it to the Hugging Face Hub
    model.push_to_hub(run_name)
    ```

=== "Inference-free SPLADE"

    !!! info "문서"

        1. [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)

            1. [`SparseStaticEmbedding`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SparseStaticEmbedding)

            2. [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)

            3. [`SpladePooling`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sentence_transformers.sparse_encoder.modules.SpladePooling)

            4. [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router)

        2. [`SparseEncoderModelCardData`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model_card.SparseEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)

        5. [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)

        6. [`SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator)

        7. [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)

        8. [`SparseEncoder.save_pretrained`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.save_pretrained)

        9. [`SparseEncoder.push_to_hub`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.push_to_hub)

        - [학습 예제](training/examples.md)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging

    from datasets import load_dataset

    from sentence_transformers import (
        SparseEncoder,
        SparseEncoderModelCardData,
        SparseEncoderTrainer,
        SparseEncoderTrainingArguments,
    )
    from sentence_transformers.sparse_encoder.modules import Router, SparseStaticEmbedding, SpladePooling, Transformer
    from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator
    from sentence_transformers.sparse_encoder.losses import SparseMultipleNegativesRankingLoss, SpladeLoss
    from sentence_transformers.sentence_transformer.training_args import BatchSamplers

    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

    # 1. Load a model to finetune with 2. (Optional) model card data
    mlm_transformer = Transformer(
        "distilbert/distilbert-base-uncased",
        transformer_task="fill-mask",
        tokenizer_args={"model_max_length": 512},
        model_kwargs={"torch_dtype": "float32"},
    )
    splade_pooling = SpladePooling(
        pooling_strategy="max", embedding_dimension=mlm_transformer.get_embedding_dimension()
    )
    router = Router.for_query_document(
        query_modules=[SparseStaticEmbedding(tokenizer=mlm_transformer.tokenizer, frozen=False)],
        document_modules=[mlm_transformer, splade_pooling],
    )

    model = SparseEncoder(
        modules=[router],
        model_card_data=SparseEncoderModelCardData(
            language="en",
            license="apache-2.0",
            model_name="Inference-free SPLADE distilbert-base-uncased trained on Natural-Questions tuples",
        ),
    )

    # 3. Load a dataset to finetune on
    full_dataset = load_dataset("sentence-transformers/natural-questions", split="train").select(range(100_000))
    dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
    train_dataset = dataset_dict["train"]
    eval_dataset = dataset_dict["test"]
    print(train_dataset)
    print(train_dataset[0])

    # 4. Define a loss function
    loss = SpladeLoss(
        model=model,
        loss=SparseMultipleNegativesRankingLoss(model=model),
        query_regularizer_weight=0,
        document_regularizer_weight=3e-4,
    )

    # 5. (Optional) Specify training arguments
    run_name = "inference-free-splade-distilbert-base-uncased-nq"
    args = SparseEncoderTrainingArguments(
        # Required parameter:
        output_dir=f"models/{run_name}",
        # Optional training parameters:
        num_train_epochs=1,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        learning_rate=2e-5,
        learning_rate_mapping={r"SparseStaticEmbedding\.weight": 1e-3},  # Set a higher learning rate for the SparseStaticEmbedding module
        warmup_steps=0.1,
        fp16=True,  # Set to False if you get an error that your GPU can't run on FP16
        bf16=False,  # Set to True if you have a GPU that supports BF16
        batch_sampler=BatchSamplers.NO_DUPLICATES,  # MultipleNegativesRankingLoss benefits from no duplicate samples in a batch
        router_mapping={"query": "query", "answer": "document"},  # Map the column names to the routes
        # Optional tracking/debugging parameters:
        eval_strategy="steps",
        eval_steps=0.1,
        save_strategy="steps",
        save_steps=0.1,
        save_total_limit=2,
        logging_steps=0.01,
        run_name=run_name,  # Will be used in W&B if `wandb` is installed
    )

    # 6. (Optional) Create an evaluator & evaluate the base model
    dev_evaluator = SparseNanoBEIREvaluator(dataset_names=["msmarco", "nfcorpus", "nq"], batch_size=16)

    # 7. Create a trainer & train
    trainer = SparseEncoderTrainer(
        model=model,
        args=args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        loss=loss,
        evaluator=dev_evaluator,
    )
    trainer.train()

    # 8. Evaluate the model performance again after training
    dev_evaluator(model)

    # 9. Save the trained model
    model.save_pretrained(f"models/{run_name}/final")

    # 10. (Optional) Push it to the Hugging Face Hub
    model.push_to_hub(run_name)
    ```


### 콜백

이 Sparse Encoder 트레이너는 다음과 같은 여러 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 서브클래스를 통합해 지원합니다.

- [`SpladeRegularizerWeightSchedulerCallback`](https://www.sbert.net/docs/package_reference/sparse_encoder/callbacks.html#sentence_transformers.sparse_encoder.callbacks.splade_callbacks.SpladeRegularizerWeightSchedulerCallback): 학습 중에 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss) 손실의 람다 매개변수를 스케줄링합니다.

- [`WandbCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.WandbCallback): `wandb`가 설치되어 있으면 학습 지표를 W&B에 자동으로 기록합니다.

- [`TensorBoardCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.TensorBoardCallback): `tensorboard`에 접근할 수 있으면 학습 지표를 TensorBoard에 기록합니다.

- [`CodeCarbonCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.CodeCarbonCallback): `codecarbon`이 설치되어 있으면 학습 중 모델의 탄소 배출량을 추적합니다.
    - 참고: 이 탄소 배출량은 자동으로 생성되는 모델 카드에 포함됩니다.

통합된 콜백과 자신만의 콜백을 작성하는 방법에 관한 자세한 내용은 Transformers [콜백](https://huggingface.co/docs/transformers/main/en/main_classes/callback) 문서를 참고하세요.


## 다중 데이터세트 학습

최고 성능의 모델은 여러 데이터세트를 한꺼번에 사용해 학습합니다. 보통은 데이터세트마다 형식이 달라 상당히 까다롭습니다. 그러나 [`SparseEncoderTrainer`](https://www.sbert.net/docs/package_reference/sparse_encoder/trainer.html#sentence_transformers.sparse_encoder.trainer.SparseEncoderTrainer)는 각 데이터세트를 같은 형식으로 변환하지 않고도 여러 데이터세트로 학습할 수 있습니다. 데이터세트마다 다른 손실 함수를 적용할 수도 있습니다. 여러 데이터세트로 학습하는 단계는 다음과 같습니다.

- `train_dataset`(그리고 선택적으로 `eval_dataset`)으로 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset) 인스턴스의 딕셔너리(또는 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict))를 사용합니다.
- (선택 사항) 데이터세트 이름을 손실에 매핑하는 손실 함수 딕셔너리를 사용합니다. 데이터세트마다 다른 손실 함수를 사용하려는 경우에만 필요합니다.

각 학습/평가 배치에는 데이터세트 중 하나의 샘플만 들어갑니다. 여러 데이터세트에서 배치를 샘플링하는 순서는 [`MultiDatasetBatchSamplers`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.MultiDatasetBatchSamplers) 열거형으로 정의하며, `multi_dataset_batch_sampler`를 통해 [`SparseEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/sparse_encoder/training_args.html#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)에 전달할 수 있습니다. 유효한 옵션은 다음과 같습니다.

- `MultiDatasetBatchSamplers.ROUND_ROBIN`: 데이터세트 하나가 소진될 때까지 각 데이터세트에서 라운드 로빈 방식으로 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되지 않을 수 있지만, 각 데이터세트에서 똑같이 샘플링합니다.
- `MultiDatasetBatchSamplers.PROPORTIONAL`(기본값): 각 데이터세트에서 크기에 비례해 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되며, 큰 데이터세트에서 더 자주 샘플링합니다.


## 학습 팁

Sparse Encoder 모델에는 학습할 때 알아 두어야 할 특성이 몇 가지 있습니다.

1. Sparse Encoder 모델은 평가 점수만이 아니라 임베딩의 희소성으로도 평가해야 합니다. 희소성이 낮으면 모델 임베딩을 저장하는 비용이 크고 검색이 느려지기 때문입니다. 따라서 성능과 희소성의 균형을 잘 맞추도록 희소성을 결정하는 매개변수([`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)의 `query_regularizer_weight`, `document_regularizer_weight`와 [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CSRLoss)의 `beta`, `gamma` 등)를 튜닝해야 합니다. 각 [평가기](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html)는 임베딩의 희소성을 평가하는 데 사용할 수 있는 `active_dims`와 `sparsity_ratio` 지표를 출력합니다.
2. 학습 전에 학습되지 않은 모델에 [평가기](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html)를 사용하는 것은 권장하지 않습니다. 희소성이 매우 낮아 메모리 사용량이 예상외로 클 수 있기 때문입니다.
3. 강력한 Sparse Encoder 모델은 텍스트 쌍이나 트리플렛으로 직접 학습하는 대신, 거의 예외 없이 더 강력한 교사 모델(예: [CrossEncoder 모델](../cross_encoder/usage/usage.md))에서 증류해 학습합니다. 예를 들어 증류에 [`SparseDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseDistillKLDivLoss)와 [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss)를 사용하는 [SPLADE-v3 논문](https://huggingface.co/papers/2403.06789)을 참고하세요.
4. 대부분의 밀집 임베딩 모델은 코사인 유사도와 함께 사용하도록 학습하지만, [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder) 모델은 흔히 내적으로 유사도를 계산하도록 학습합니다. 일부 손실은 유사도 함수를 제공해야 하며, 이때 내적을 사용하는 편이 나을 수 있습니다. 대개 손실에 [`model.similarity`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity)나 [`model.similarity_pairwise`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity_pairwise)를 제공할 수 있습니다.


## 전체 과정 예제

처음부터 끝까지의 전체 학습 예제는 [희소 임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-sparse-encoder) 블로그 글을 참고하세요. 이 문서에서 설명한 구성 요소를 실제 학습 작업에 적용한 다음, 만들어진 희소 인코더를 베이스 체크포인트와 다른 희소 검색 모델에 대해 벤치마크합니다.
