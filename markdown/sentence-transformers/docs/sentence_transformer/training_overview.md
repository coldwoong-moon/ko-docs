<!-- 원문: https://www.sbert.net/docs/sentence_transformer/training_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습 개요

!!! tip

    AI 코딩 에이전트(Claude Code, Codex, Cursor, Gemini CLI 등)를 사용하시나요?

    ```bash
    hf skills add train-sentence-transformers [--claude] [--global]
    ```

    그런 다음 에이전트에게 원하는 작업에 맞게 임베딩 모델을 파인튜닝해 달라고 요청하세요.


## 왜 파인튜닝하나요?

작업마다 필요한 유사도의 개념이 다르므로, Sentence Transformer 모델을 파인튜닝하면 사용 사례에서 모델의 성능이 크게 향상되는 경우가 많습니다. 예를 들어 다음과 같은 뉴스 기사가 있다고 합시다.

- "Apple launches the new iPad"
- "NVIDIA is gearing up for the next GPU generation"

이때 다음 사용 사례에 따라 유사도의 개념이 달라질 수 있습니다.

- 뉴스 기사를 경제, 스포츠, 기술, 정치 등으로 **분류**하는 모델은 이 텍스트들에 대해 **비슷한 임베딩**을 생성해야 합니다.
- **의미적 텍스트 유사도** 모델은 두 텍스트의 의미가 다르므로 **서로 다른 임베딩**을 생성해야 합니다.
- **시맨틱 검색** 모델은 쿼리와 문서만 비교하면 되므로 두 문서 사이의 **유사도 개념이 필요하지 않습니다**.

일반적인 실제 응용에 맞게 가져다 쓸 수 있는 다양한 학습 스크립트는 [**학습 예제**](training/examples.md)도 참고하세요.

## 학습 구성 요소

Sentence Transformer 모델 학습에는 4~6개의 구성 요소가 필요합니다.

- [**모델**](#model): 학습할 **모델**을 초기화하는 방법을 알아봅니다.
- [**데이터세트**](#dataset): 학습용 **데이터**를 준비하는 방법을 알아봅니다.
- [**손실 함수**](#loss-function): **손실** 함수를 준비하고 선택하는 방법을 알아봅니다.
- [**학습 인수**](#training-arguments): 어떤 **학습 인수**가 유용한지 알아봅니다.
- [**평가기**](#evaluator): 학습 중과 학습 후에 **평가**하는 방법을 알아봅니다.
- [**트레이너**](#trainer): **학습** 과정을 시작하는 방법을 알아봅니다.

!!! tip

    학습 모델이나 데이터세트를 내려받기 전에 `hf auth login`으로 로그인하는 것을 권장합니다. Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


## 모델

Sentence Transformer 모델은 일련의 [모듈](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html)이나 [사용자 정의 모듈](usage/custom_models.md#advanced-custom-modules)로 구성되어 유연성이 높습니다. SentenceTransformer 모델을 추가로 파인튜닝하려는 경우(예: [modules.json 파일](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/blob/main/modules.json)이 있는 경우)에는 어떤 모듈이 사용되는지 신경 쓰지 않아도 됩니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
```

반면 다른 체크포인트에서 또는 처음부터 학습하려는 경우에 사용할 수 있는 가장 일반적인 아키텍처는 다음과 같습니다.

=== "Transformers"

    대부분의 Sentence Transformer 모델은 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈과 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 모듈을 사용합니다. 전자는 사전 학습된 트랜스포머 모델(예: [BERT](https://huggingface.co/google-bert/bert-base-uncased), [RoBERTa](https://huggingface.co/FacebookAI/roberta-base), [DistilBERT](https://huggingface.co/distilbert/distilbert-base-uncased), [ModernBERT](https://huggingface.co/answerdotai/ModernBERT-base) 등)을 불러오고, 후자는 트랜스포머의 출력을 풀링해 입력 문장마다 하나의 벡터 표현을 생성합니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`sentence_transformers.sentence_transformer.modules.Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling)

    ```python
    from sentence_transformers import SentenceTransformer
    from sentence_transformers.sentence_transformer.modules import Transformer, Pooling

    # Loading in fp32 is preferred for training if your memory can handle it
    transformer = Transformer("google-bert/bert-base-uncased", model_kwargs={"torch_dtype": "float32"})
    pooling = Pooling(transformer.get_embedding_dimension(), pooling_mode="mean")

    model = SentenceTransformer(modules=[transformer, pooling])
    ```

    이것이 Sentence Transformers의 기본 옵션이므로 다음 단축 방법을 사용하는 편이 더 쉽습니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("google-bert/bert-base-uncased", model_kwargs={"torch_dtype": "float32"})
    ```

    !!! tip

        가장 강력한 베이스 모델은 대개 "인코더 모델", 즉 입력에 대해 의미 있는 토큰 임베딩을 생성하도록 학습된 모델입니다. 좋은 후보는 다음에서 찾을 수 있습니다.

        - [fill-mask 모델](https://huggingface.co/models?pipeline_tag=fill-mask) - 토큰 임베딩용으로 학습됨
        - [문장 유사도 모델](https://huggingface.co/models?pipeline_tag=sentence-similarity) - 텍스트 임베딩용으로 학습됨
        - [feature-extraction 모델](https://huggingface.co/models?pipeline_tag=feature-extraction) - 텍스트 임베딩용으로 학습됨

        관심 있는 언어나 분야에 맞게 설계된 베이스 모델을 찾아보세요. 예를 들어 튀르키예어에는 [google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased)보다 [FacebookAI/xlm-roberta-base](https://huggingface.co/FacebookAI/xlm-roberta-base)가 더 잘 동작합니다.

=== "Static"

    정적 임베딩 모델([블로그 글](https://huggingface.co/blog/static-embeddings))은 [`StaticEmbedding`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.StaticEmbedding) 모듈을 사용하며, 느린 트랜스포머나 어텐션 메커니즘을 사용하지 않는 인코더 모델입니다. 이런 모델에서 임베딩을 계산하는 방법은 간단합니다. 입력 토큰이 주어지면 미리 계산된 토큰 임베딩을 반환합니다. 이 모델은 수십 배에서 수백 배 빠르지만, 토큰 임베딩을 문맥과 별개로 계산하므로 복잡한 의미를 포착하지 못합니다.

    !!! info "문서"

        - [정적 임베딩 모델](https://huggingface.co/blog/static-embeddings)
        - [`sentence_transformers.sentence_transformer.modules.StaticEmbedding`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.StaticEmbedding)
        - [`sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_model2vec`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_model2vec)
        - [`sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_distillation`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.StaticEmbedding.from_distillation)

    ```python
    from sentence_transformers import SentenceTransformer
    from sentence_transformers.sentence_transformer.modules import StaticEmbedding
    from tokenizers import Tokenizer

    # Load any Tokenizer from Hugging Face
    tokenizer = Tokenizer.from_pretrained("google-bert/bert-base-uncased")
    # The `embedding_dim` is the dimensionality (size) of the token embeddings
    static_embedding = StaticEmbedding(tokenizer, embedding_dim=512)

    model = SentenceTransformer(modules=[static_embedding])
    ```

=== "Multimodal / Vision-Language"

    !!! tip

        멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

    비전 언어 모델(VLM) 체크포인트로 멀티모달 Sentence Transformer 모델을 학습할 수도 있습니다. [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈은 모델의 프로세서에서 지원하는 모달리티(텍스트, 이미지, 오디오, 비디오)를 자동으로 감지합니다. 이미 학습된 멀티모달 임베딩 모델을 불러올 수 있습니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`Transformer.modalities`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer.modalities)
        - [`SentenceTransformer.supports()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.supports)
        - [멀티모달 학습 예제](../../examples/sentence_transformer/training/multimodal/README.md)

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer(
        "Qwen/Qwen3-VL-Embedding-2B",
        model_kwargs={"attn_implementation": "flash_attention_2", "torch_dtype": "bfloat16"},
        processor_kwargs={"min_pixels": 28 * 28, "max_pixels": 600 * 600},
    )
    ```

    또는 아직 임베딩용으로 학습되지 않은 새 VLM 체크포인트로 초기화합니다.

    ```python
    from sentence_transformers import SentenceTransformer

    model = SentenceTransformer("Qwen/Qwen3-VL-2B")
    ```

    두 경우 모두 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈이 프로세서를 검사해 사용 가능한 모달리티를 판단하고, 필요하면 [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling)을 자동으로 추가합니다. 지원하는 모달리티는 다음과 같이 확인할 수 있습니다.

    ```text
    print(model.modalities)
    # ['text', 'image', 'video', 'message']

    print(model.supports("image"))
    # True
    ```

    `"message"` 모달리티는 모델이 채팅 템플릿 형식을 통해 혼합 모달리티 입력(예: 이미지와 텍스트를 함께)을 처리할 수 있다는 뜻입니다. 멀티모달 학습 데이터에는 텍스트 문자열, PIL 이미지, 이미지 파일 경로나 URL, 오디오 배열, 또는 `{"image": <PIL.Image>, "text": "describe this"}` 같은 멀티모달 딕셔너리가 들어갈 수 있습니다. 전체 학습 스크립트는 [멀티모달 학습 예제](../../examples/sentence_transformer/training/multimodal/README.md)를 참고하세요.

=== "Multimodal via Router"

    [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 모듈로 모달리티별 인코더를 조합해 멀티모달 모델을 만들 수도 있습니다. (여러 모달리티를 기본적으로 처리하는 단일 백본을 사용하는) 위의 VLM 접근 방식과 달리, Router 접근 방식에서는 *어떤* 기존 인코더든 결합할 수 있습니다. 예를 들어 텍스트 인코더와 이미지 인코더를 결합하고, 감지한 모달리티에 따라 입력을 적절한 인코더로 라우팅합니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router)
        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)
        - [`sentence_transformers.sentence_transformer.modules.Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling)
        - [`sentence_transformers.base.modules.Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense)

    ```python
    from sentence_transformers import SentenceTransformer
    from sentence_transformers.sentence_transformer.modules import Dense, Pooling, Router, Transformer

    # Create separate encoders for different modalities
    text_encoder = Transformer("sentence-transformers/all-MiniLM-L6-v2")
    text_pooling = Pooling(text_encoder.get_embedding_dimension(), pooling_mode="mean")
    # Project text embeddings to match image encoder dimension
    text_projection = Dense(text_encoder.get_embedding_dimension(), 768)

    # SigLIP outputs pooled embeddings directly, so no separate Pooling module is needed
    image_encoder = Transformer("google/siglip2-base-patch16-224")

    # Route inputs based on modality
    router = Router(
        sub_modules={
            "text": [text_encoder, text_pooling, text_projection],
            "image": [image_encoder],
        },
    )

    model = SentenceTransformer(modules=[router])
    ```

    Router는 입력 데이터에서 모달리티를 자동으로 추론합니다. 텍스트 문자열은 텍스트 인코더로, 이미지 URL(또는 PIL 이미지)은 이미지 인코더로 라우팅됩니다.

    ```python
    text_embeddings = model.encode(["A photo of a cat", "A pollinator on a flower"])
    image_embeddings = model.encode([
        "https://huggingface.co/datasets/huggingface/cats-image/resolve/main/cats_image.jpeg",
        "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg",
    ])
    print(text_embeddings.shape, image_embeddings.shape)
    # (2, 768) (2, 768)

    similarity = model.similarity(text_embeddings, image_embeddings)
    print(similarity)
    # tensor([[ 0.0028, -0.0144],
    #         [-0.0233, -0.0355]])
    ```

    `route_mappings`를 사용해 Router 기반 멀티모달리티를 작업 기반 라우팅(예: 쿼리와 문서에 서로 다른 인코더)과 결합할 수도 있습니다. 고급 라우팅 시나리오는 [`Router`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Router) 문서를 참고하세요.

    !!! warning

        Router 기반 멀티모달 모델은 모달리티마다 별도의 인코더를 사용하므로 처음에는 임베딩 공간이 서로 정렬되어 있지 않습니다. 의미 있는 교차 모달 유사도를 얻으려면 학습으로 공간을 정렬해야 합니다. 위에서 보인 것처럼 [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense) 투영 계층을 사용해 서로 다른 인코더의 임베딩을 공유 공간으로 매핑하는 방법을 고려하세요.


## 데이터세트

`SentenceTransformerTrainer`는 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)(데이터세트 하나) 또는 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict) 인스턴스(데이터세트 여러 개, [다중 데이터세트 학습](#multi-dataset-training)도 참고)로 학습하고 평가합니다.

=== "Data on 🤗 Hugging Face Hub"

    [Hugging Face Datasets](https://huggingface.co/datasets)에서 데이터를 불러오려면 [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)를 사용하세요.

    !!! info "문서"

        - [Datasets, Hugging Face Hub에서 불러오기](https://huggingface.co/docs/datasets/main/en/loading#hugging-face-hub)
        - [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)
        - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)

    ```python
    from datasets import load_dataset

    train_dataset = load_dataset("sentence-transformers/all-nli", "pair-class", split="train")
    eval_dataset = load_dataset("sentence-transformers/all-nli", "pair-class", split="dev")

    print(train_dataset)
    """
    Dataset({
        features: ['premise', 'hypothesis', 'label'],
        num_rows: 942069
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

1. [손실 개요](loss_overview.md) 표에 따라 손실 함수에 *레이블*이 필요하다면, 데이터세트에 **이름이 "label", "labels", "score", "scores" 중 하나인 열**이 있어야 합니다. 이 열이 자동으로 레이블로 사용됩니다.
2. 이름이 "label", "labels", "score", "scores"가 아닌 모든 열은 [손실 개요](loss_overview.md) 표에 따른 *입력*으로 간주됩니다. 나머지 열의 수는 선택한 손실의 유효한 입력 수와 일치해야 합니다. 이 열들의 이름은 **상관없고** **순서만 중요합니다**.

예를 들어 열이 `["text1", "text2", "label"]`이고 "label" 열에 0과 1 사이의 부동소수점 유사도 점수가 있는 데이터세트는 [`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CoSENTLoss), [`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.AnglELoss), [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)와 함께 사용할 수 있습니다. 그 이유는 다음과 같습니다.

1. 이 손실 함수에 필요한 "label" 열이 있습니다.
2. 레이블이 아닌 열이 이 손실 함수에 필요한 수와 정확히 같은 2개입니다.

열 순서가 올바르지 않다면 반드시 [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 데이터세트 열의 순서를 바꾸세요. 예를 들어 데이터세트의 열이 `["good_answer", "bad_answer", "question"]`이라면, 기술적으로는 (anchor, positive, negative) 트리플렛이 필요한 손실과 함께 사용할 수 있지만 `good_answer` 열이 앵커, `bad_answer`가 포지티브, `question`이 네거티브로 사용됩니다.

또한 데이터세트에 불필요한 열(예: sample_id, metadata, source, type)이 있다면 입력으로 사용되지 않도록 [`Dataset.remove_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.remove_columns)로 제거해야 합니다. [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 원하는 열만 남길 수도 있습니다.


### 멀티모달 데이터세트

!!! tip

    멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

SentenceTransformer 데이터세트는 텍스트 열로 한정되지 않습니다. 멀티모달 모델(예: 비전 언어 모델)을 사용할 때는 입력 열에 이미지(PIL 이미지, 파일 경로, URL), 오디오, 비디오, 또는 여러 모달리티를 결합한 멀티모달 딕셔너리도 들어갈 수 있습니다. [데이터세트 형식](#dataset-format)의 규칙은 그대로 적용됩니다. 레이블이 아닌 열은 입력으로 처리하고, `"label"` 열은 목표 점수나 클래스를 제공합니다.

예를 들어 문서 스크린샷 검색용 데이터세트에는 텍스트 `"query"` 열과 PIL 이미지가 든 `"image"` 열이 있을 수 있습니다.

```python
from datasets import load_dataset

dataset = load_dataset("tomaarsen/llamaindex-vdr-en-train-preprocessed", "train", split="train")
"""
Dataset({
    features: ['query', 'image', 'negative_0', 'negative_1', 'negative_2', 'negative_3'],
    num_rows: 10000
})
"""
```

데이터 콜레이터가 모델의 `preprocess` 메서드를 통해 멀티모달 전처리를 자동으로 처리하므로 토큰화나 이미지 처리를 직접 할 필요가 없습니다. 전체 학습 스크립트는 [학습 예제 > 멀티모달](../../examples/sentence_transformer/training/multimodal/README.md)을 참고하세요.


## 손실 함수

손실 함수는 주어진 데이터 배치에서 모델의 성능이 얼마나 좋은지 수치화해, 옵티마이저가 더 유리한(즉, 더 낮은) 손실 값을 내도록 모델 가중치를 업데이트할 수 있게 합니다. 이것이 학습 과정의 핵심입니다.

아쉽게도 모든 사용 사례에 가장 잘 맞는 단 하나의 손실 함수는 없습니다. 어떤 손실 함수를 사용할지는 사용할 수 있는 데이터와 목표 작업에 크게 좌우됩니다. 어떤 데이터세트가 어떤 손실 함수에 유효한지는 [데이터세트 형식](#dataset-format)을 참고하세요. 선택지를 알아보는 데는 [손실 개요](loss_overview.md)가 가장 큰 도움이 됩니다.

대부분의 손실 함수는 다음과 같이 학습할 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)와 몇 가지 선택적 매개변수만으로 초기화할 수 있습니다.

!!! info "문서"

    - [`sentence_transformers.sentence_transformer.losses.CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CoSENTLoss)
    - [손실 API 레퍼런스](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html)
    - [손실 개요](loss_overview.md)

```python
from datasets import load_dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss

# Load a model to train/finetune
model = SentenceTransformer("FacebookAI/xlm-roberta-base", model_kwargs={"torch_dtype": "float32"})

# Initialize the CoSENTLoss
# This loss requires pairs of text and a float similarity score as a label
loss = CoSENTLoss(model)

# Load an example training dataset that works with our loss function:
train_dataset = load_dataset("sentence-transformers/all-nli", "pair-score", split="train")
"""
Dataset({
    features: ['sentence1', 'sentence2', 'score'],
    num_rows: 942069
})
"""
```


## 학습 인수

[`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments) 클래스로 학습 성능에 영향을 주는 매개변수를 지정하고 추적/디버깅 매개변수를 정의할 수 있습니다. 선택 사항이지만 여러 유용한 인수를 실험해 보기를 강력히 권장합니다.


**학습 성능을 높이는 주요 학습 인수**


**학습 성능을 관찰하는 주요 학습 인수**


[`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)를 초기화하는 예는 다음과 같습니다.


```python
args = SentenceTransformerTrainingArguments(
    # Required parameter:
    output_dir="models/mpnet-base-all-nli-triplet",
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
    run_name="mpnet-base-all-nli-triplet",  # Will be used in W&B if `wandb` is installed
)
```

## 평가기

학습 중 평가 손실을 얻기 위해 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)에 `eval_dataset`을 제공할 수 있지만, 학습 중에 더 구체적인 지표를 얻는 것도 유용할 수 있습니다. 이를 위해 평가기로 학습 전, 학습 중, 학습 후에 유용한 지표로 모델의 성능을 평가할 수 있습니다. `eval_dataset`과 평가기를 둘 다 사용하거나, 하나만 사용하거나, 둘 다 사용하지 않을 수 있습니다. 이들은 `eval_strategy`와 `eval_steps` [학습 인수](#training-arguments)에 따라 평가합니다. [분산 데이터 병렬(DDP) 학습](training/distributed.md) 중에는 트레이너가 평가기의 추론을 학습 프로세스 전체에 자동으로 분배합니다.

Sentence Transformers에 구현되어 있는 평가기는 다음과 같습니다.

| 평가기 | 필요한 데이터 |
|---|---|
| [`BinaryClassificationEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.BinaryClassificationEvaluator) | 클래스 레이블이 있는 쌍. |
| [`EmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator) | 유사도 점수가 있는 쌍. |
| [`InformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator) | 쿼리(qid => question), 말뭉치(cid => document), 관련 문서(qid => set[cid]). |
| [`NanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator) | 데이터가 필요하지 않음. |
| [`MSEEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.MSEEvaluator) | 교사 모델로 임베딩할 원본 문장과 학생 모델로 임베딩할 대상 문장. 같은 텍스트여도 됨. |
| [`ParaphraseMiningEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.ParaphraseMiningEvaluator) | ID와 문장의 매핑, 중복 문장의 ID 쌍. |
| [`RerankingEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.RerankingEvaluator) | `{'query': '...', 'positive': [...], 'negative': [...]}` 딕셔너리의 리스트. |
| [`TranslationEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TranslationEvaluator) | 서로 다른 두 언어로 된 문장 쌍. |
| [`TripletEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator) | (anchor, positive, negative) 쌍. |

또한 여러 평가기를 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)에 전달할 수 있는 하나의 평가기로 결합하려면 [`SequentialEvaluator`](https://www.sbert.net/docs/package_reference/base/evaluation.html#sentence_transformers.base.evaluation.SequentialEvaluator)를 사용해야 합니다.

이런 평가기를 직접 준비하는 데 필요한 평가 데이터가 없어도, 일반적인 벤치마크에서 모델의 성능이 얼마나 좋은지 추적하고 싶을 때가 있습니다. 이런 경우 Hugging Face의 데이터로 다음 평가기를 사용할 수 있습니다.

=== "EmbeddingSimilarityEvaluator with STSb"

    !!! info "문서"

        - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb)
        - [`sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator)
        - [`sentence_transformers.util.similarity.SimilarityFunction`](https://www.sbert.net/docs/package_reference/util/similarity.html#sentence_transformers.util.similarity.SimilarityFunction)

    ```python
    from datasets import load_dataset
    from sentence_transformers.sentence_transformer.evaluation import EmbeddingSimilarityEvaluator, SimilarityFunction

    # Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
    eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")

    # Initialize the evaluator
    dev_evaluator = EmbeddingSimilarityEvaluator(
        sentences1=eval_dataset["sentence1"],
        sentences2=eval_dataset["sentence2"],
        scores=eval_dataset["score"],
        main_similarity=SimilarityFunction.COSINE,
        name="sts-dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "TripletEvaluator with AllNLI"

    !!! info "문서"

        - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
        - [`sentence_transformers.sentence_transformer.evaluation.TripletEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator)
        - [`sentence_transformers.util.similarity.SimilarityFunction`](https://www.sbert.net/docs/package_reference/util/similarity.html#sentence_transformers.util.similarity.SimilarityFunction)

    ```python
    from datasets import load_dataset
    from sentence_transformers.sentence_transformer.evaluation import TripletEvaluator, SimilarityFunction

    # Load triplets from the AllNLI dataset (https://huggingface.co/datasets/sentence-transformers/all-nli)
    max_samples = 1000
    eval_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split=f"dev[:{max_samples}]")

    # Initialize the evaluator
    dev_evaluator = TripletEvaluator(
        anchors=eval_dataset["anchor"],
        positives=eval_dataset["positive"],
        negatives=eval_dataset["negative"],
        main_similarity_function=SimilarityFunction.COSINE,
        name="all-nli-dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "NanoBEIREvaluator"

    !!! info "문서"

        - [`sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator)

    ```python
    from sentence_transformers.sentence_transformer.evaluation import NanoBEIREvaluator

    # Initialize the evaluator. Unlike most other evaluators, this one loads the relevant datasets
    # directly from Hugging Face, so there's no mandatory arguments
    dev_evaluator = NanoBEIREvaluator()
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

!!! tip

    작은 `eval_steps`로 학습 중에 자주 평가한다면 평가 오버헤드를 줄이도록 아주 작은 `eval_dataset`을 사용하는 것을 고려하세요. 평가 세트의 크기가 걱정된다면 90-1-9 비율의 학습-평가-테스트 분할로 균형을 맞춰, 최종 평가에 쓸 적당한 크기의 테스트 세트를 남겨 둘 수 있습니다. 학습 후에는 `trainer.evaluate(test_dataset)`으로 테스트 손실을 구하거나, 테스트용 평가기를 초기화하고 `test_evaluator(model)`로 자세한 테스트 지표를 구해 모델의 성능을 평가할 수 있습니다.

    학습 후 모델을 저장하기 전에 평가하면, 자동으로 생성되는 모델 카드에도 테스트 결과가 포함됩니다.


## 트레이너

[`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)는 앞의 모든 구성 요소가 합쳐지는 곳입니다. 트레이너에 모델, 학습 인수(선택 사항), 학습 데이터세트, 평가 데이터세트(선택 사항), 손실 함수, 평가기(선택 사항)를 지정하기만 하면 학습을 시작할 수 있습니다. 이 모든 구성 요소가 합쳐진 스크립트를 살펴보겠습니다.

!!! info "문서"

    1. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    2. [`SentenceTransformerModelCardData`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model_card.SentenceTransformerModelCardData)
    3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)
    4. [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)
    5. [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)
    6. [`TripletEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator)
    7. [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)
    8. [`SentenceTransformer.save_pretrained`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.save_pretrained)
    9. [`SentenceTransformer.push_to_hub`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.push_to_hub)

    - [학습 예제](training/examples.md)

    학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

```python
from datasets import load_dataset
from sentence_transformers import (
    SentenceTransformer,
    SentenceTransformerTrainer,
    SentenceTransformerTrainingArguments,
    SentenceTransformerModelCardData,
)
from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss
from sentence_transformers.sentence_transformer.training_args import BatchSamplers
from sentence_transformers.sentence_transformer.evaluation import TripletEvaluator

# 1. Load a model to finetune with 2. (Optional) model card data
model = SentenceTransformer(
    "microsoft/mpnet-base",
    model_card_data=SentenceTransformerModelCardData(
        language="en",
        license="apache-2.0",
        model_name="MPNet base trained on AllNLI triplets",
    ),
    model_kwargs={"torch_dtype": "float32"},
)

# 3. Load a dataset to finetune on
dataset = load_dataset("sentence-transformers/all-nli", "triplet")
train_dataset = dataset["train"].select(range(100_000))
eval_dataset = dataset["dev"]
test_dataset = dataset["test"]

# 4. Define a loss function
loss = MultipleNegativesRankingLoss(model)

# 5. (Optional) Specify training arguments
args = SentenceTransformerTrainingArguments(
    # Required parameter:
    output_dir="models/mpnet-base-all-nli-triplet",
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
    run_name="mpnet-base-all-nli-triplet",  # Will be used in W&B if `wandb` is installed
)

# 6. (Optional) Create an evaluator & evaluate the base model
dev_evaluator = TripletEvaluator(
    anchors=eval_dataset["anchor"],
    positives=eval_dataset["positive"],
    negatives=eval_dataset["negative"],
    name="all-nli-dev",
)
dev_evaluator(model)

# 7. Create a trainer & train
trainer = SentenceTransformerTrainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    loss=loss,
    evaluator=dev_evaluator,
)
trainer.train()

# (Optional) Evaluate the trained model on the test set
test_evaluator = TripletEvaluator(
    anchors=test_dataset["anchor"],
    positives=test_dataset["positive"],
    negatives=test_dataset["negative"],
    name="all-nli-test",
)
test_evaluator(model)

# 8. Save the trained model
model.save_pretrained("models/mpnet-base-all-nli-triplet/final")

# 9. (Optional) Push it to the Hugging Face Hub
model.push_to_hub("mpnet-base-all-nli-triplet")
```


### 콜백

이 Sentence Transformers 트레이너는 다음과 같은 여러 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 서브클래스를 통합해 지원합니다.

- [`WandbCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.WandbCallback): `wandb`가 설치되어 있으면 학습 지표를 W&B에 자동으로 기록합니다.

- [`TensorBoardCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.TensorBoardCallback): `tensorboard`에 접근할 수 있으면 학습 지표를 TensorBoard에 기록합니다.

- [`CodeCarbonCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.CodeCarbonCallback): `codecarbon`이 설치되어 있으면 학습 중 모델의 탄소 배출량을 추적합니다.
    - 참고: 이 탄소 배출량은 자동으로 생성되는 모델 카드에 포함됩니다.

통합된 콜백과 자신만의 콜백을 작성하는 방법에 관한 자세한 내용은 Transformers [콜백](https://huggingface.co/docs/transformers/main/en/main_classes/callback) 문서를 참고하세요.


## 다중 데이터세트 학습

최고 성능의 모델은 여러 데이터세트를 한꺼번에 사용해 학습합니다. 보통은 데이터세트마다 형식이 달라 상당히 까다롭습니다. 그러나 [`sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)는 각 데이터세트를 같은 형식으로 변환하지 않고도 여러 데이터세트로 학습할 수 있습니다. 데이터세트마다 다른 손실 함수를 적용할 수도 있습니다. 여러 데이터세트로 학습하는 단계는 다음과 같습니다.

- `train_dataset`(그리고 선택적으로 `eval_dataset`)으로 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset) 인스턴스의 딕셔너리(또는 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict))를 사용합니다.
- (선택 사항) 데이터세트 이름을 손실에 매핑하는 손실 함수 딕셔너리를 사용합니다. 데이터세트마다 다른 손실 함수를 사용하려는 경우에만 필요합니다.

각 학습/평가 배치에는 데이터세트 중 하나의 샘플만 들어갑니다. 여러 데이터세트에서 배치를 샘플링하는 순서는 [`MultiDatasetBatchSamplers`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.MultiDatasetBatchSamplers) 열거형으로 정의하며, `multi_dataset_batch_sampler`를 통해 [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)에 전달할 수 있습니다. 유효한 옵션은 다음과 같습니다.

- `MultiDatasetBatchSamplers.ROUND_ROBIN`: 데이터세트 하나가 소진될 때까지 각 데이터세트에서 라운드 로빈 방식으로 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되지 않을 수 있지만, 각 데이터세트에서 똑같이 샘플링합니다.
- `MultiDatasetBatchSamplers.PROPORTIONAL`(기본값): 각 데이터세트에서 크기에 비례해 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되며, 큰 데이터세트에서 더 자주 샘플링합니다.

이 다중 작업 학습은 매우 효과적인 것으로 나타났습니다. 예를 들어 [Huang et al.](https://huggingface.co/papers/2405.06932)은 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss), [`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CoSENTLoss), 그리고 배치 내 네거티브 없이 어려운 네거티브만 사용하는 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)의 변형을 사용해 중국어에서 최고 수준의 성능을 달성했습니다. 심지어 [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MatryoshkaLoss)를 적용해 모델이 [마트료시카 임베딩](../../examples/sentence_transformer/training/matryoshka/README.md)을 생성할 수 있게 했습니다.

여러 데이터세트로 학습하는 방법은 다음과 같습니다.

!!! info "문서"

    - [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)
    - [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    - [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)
    - [`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CoSENTLoss)
    - [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)
    - [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)
    - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
    - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb)
    - [sentence-transformers/quora-duplicates](https://huggingface.co/datasets/sentence-transformers/quora-duplicates)
    - [sentence-transformers/natural-questions](https://huggingface.co/datasets/sentence-transformers/natural-questions)

    **학습 예제:**

    - [Quora 중복 질문 > 다중 작업 학습](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/quora_duplicate_questions/training_multi_task_learning.py)
    - [AllNLI + STSb > 다중 작업 학습](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/other/training_multi_task.py)

```python
from datasets import load_dataset
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer
from sentence_transformers.sentence_transformer.losses import CoSENTLoss, MultipleNegativesRankingLoss, SoftmaxLoss

# 1. Load a model to finetune
model = SentenceTransformer("google-bert/bert-base-uncased", model_kwargs={"torch_dtype": "float32"})

# 2. Load several Datasets to train with
# (anchor, positive)
all_nli_pair_train = load_dataset("sentence-transformers/all-nli", "pair", split="train[:10000]")
# (premise, hypothesis) + label
all_nli_pair_class_train = load_dataset("sentence-transformers/all-nli", "pair-class", split="train[:10000]")
# (sentence1, sentence2) + score
all_nli_pair_score_train = load_dataset("sentence-transformers/all-nli", "pair-score", split="train[:10000]")
# (anchor, positive, negative)
all_nli_triplet_train = load_dataset("sentence-transformers/all-nli", "triplet", split="train[:10000]")
# (sentence1, sentence2) + score
stsb_pair_score_train = load_dataset("sentence-transformers/stsb", split="train[:10000]")
# (anchor, positive)
quora_pair_train = load_dataset("sentence-transformers/quora-duplicates", "pair", split="train[:10000]")
# (query, answer)
natural_questions_train = load_dataset("sentence-transformers/natural-questions", split="train[:10000]")

# We can combine all datasets into a dictionary with dataset names to datasets
train_dataset = {
    "all-nli-pair": all_nli_pair_train,
    "all-nli-pair-class": all_nli_pair_class_train,
    "all-nli-pair-score": all_nli_pair_score_train,
    "all-nli-triplet": all_nli_triplet_train,
    "stsb": stsb_pair_score_train,
    "quora": quora_pair_train,
    "natural-questions": natural_questions_train,
}

# 3. Load several Datasets to evaluate with
# (anchor, positive, negative)
all_nli_triplet_dev = load_dataset("sentence-transformers/all-nli", "triplet", split="dev")
# (sentence1, sentence2, score)
stsb_pair_score_dev = load_dataset("sentence-transformers/stsb", split="validation")
# (anchor, positive)
quora_pair_dev = load_dataset("sentence-transformers/quora-duplicates", "pair", split="train[10000:11000]")
# (query, answer)
natural_questions_dev = load_dataset("sentence-transformers/natural-questions", split="train[10000:11000]")

# We can use a dictionary for the evaluation dataset too, but we don't have to. We could also just use
# no evaluation dataset, or one dataset.
eval_dataset = {
    "all-nli-triplet": all_nli_triplet_dev,
    "stsb": stsb_pair_score_dev,
    "quora": quora_pair_dev,
    "natural-questions": natural_questions_dev,
}

# 4. Load several loss functions to train with
# (anchor, positive), (anchor, positive, negative)
mnrl_loss = MultipleNegativesRankingLoss(model)
# (sentence_A, sentence_B) + class
softmax_loss = SoftmaxLoss(model, model.get_embedding_dimension(), 3)
# (sentence_A, sentence_B) + score
cosent_loss = CoSENTLoss(model)

# Create a mapping with dataset names to loss functions, so the trainer knows which loss to apply where.
# Note that you can also just use one loss if all of your training/evaluation datasets use the same loss
losses = {
    "all-nli-pair": mnrl_loss,
    "all-nli-pair-class": softmax_loss,
    "all-nli-pair-score": cosent_loss,
    "all-nli-triplet": mnrl_loss,
    "stsb": cosent_loss,
    "quora": mnrl_loss,
    "natural-questions": mnrl_loss,
}

# 5. Define a simple trainer, although it's recommended to use one with args & evaluators
trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    loss=losses,
)
trainer.train()

# 6. save the trained model and optionally push it to the Hugging Face Hub
model.save_pretrained("bert-base-all-nli-stsb-quora-nq")
model.push_to_hub("bert-base-all-nli-stsb-quora-nq")
```


## 사용 중단된 학습 방식

Sentence Transformers v3.0 릴리스 이전에는 [`SentenceTransformer.fit()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit) 메서드와 `InputExample`의 [`DataLoader`](https://pytorch.org/docs/stable/generated/torch.utils.data.DataLoader.html)로 모델을 학습했으며, 다음과 같은 모습이었습니다.

```python
from sentence_transformers import SentenceTransformer, InputExample, losses
from torch.utils.data import DataLoader

# Define the model. Either from scratch of by loading a pre-trained model
model = SentenceTransformer("distilbert/distilbert-base-uncased")

# Define your train examples. You need more than just two examples...
train_examples = [
    InputExample(texts=["My first sentence", "My second sentence"], label=0.8),
    InputExample(texts=["Another pair", "Unrelated sentence"], label=0.3),
]

# Define your train dataset, the dataloader and the train loss
train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)
train_loss = losses.CosineSimilarityLoss(model)

# Tune the model
model.fit(train_objectives=[(train_dataloader, train_loss)], epochs=1, warmup_steps=100)
```

v3.0 릴리스 이후에도 [`SentenceTransformer.fit()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)을 사용할 수 있지만 내부적으로 [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)를 초기화합니다. [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)로 더 세밀하게 제어할 수 있으므로 Trainer를 직접 사용하는 것을 권장하지만, [`SentenceTransformer.fit()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)에 의존하는 기존 학습 스크립트도 계속 동작할 것입니다.

업데이트된 [`SentenceTransformer.fit()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.fit)에 문제가 있다면 대신 [`SentenceTransformer.old_fit()`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.old_fit)을 호출해 이전과 똑같은 동작을 얻을 수도 있습니다. 다만 이 메서드는 앞으로 완전히 사용 중단될 예정입니다.


## 최고의 베이스 임베딩 모델

텍스트 임베딩 모델의 품질은 어떤 트랜스포머 모델을 선택하는지에 달려 있습니다. 아쉽게도 GLUE나 SuperGLUE 같은 벤치마크에서 성능이 더 좋다고 해서 그 모델이 더 좋은 표현을 내놓는다고 추론할 수는 없습니다.

트랜스포머 모델의 적합성을 테스트하기 위해 [training_nli_v2.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/nli/training_nli_v2.py) 스크립트로 560k개의 (anchor, positive, negative) 트리플렛을 배치 크기 64로 1에포크 동안 학습합니다. 그런 다음 여러 분야의 다양한 텍스트 유사도 작업 14개(군집화, 시맨틱 검색, 중복 탐지 등)로 평가합니다.

다음 표는 여러 모델과 이 벤치마크에서의 성능입니다.

| 모델 | 성능(문장 유사도 작업 14개) |
|:---|:---|
| [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base) | 60.99 |
| [nghuyong/ernie-2.0-en](https://huggingface.co/nghuyong/ernie-2.0-en) | 60.73 |
| [microsoft/deberta-base](https://huggingface.co/microsoft/deberta-base) | 60.21 |
| [FacebookAI/roberta-base](https://huggingface.co/FacebookAI/roberta-base) | 59.63 |
| [google-t5/t5-base](https://huggingface.co/google-t5/t5-base) | 59.21 |
| [google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased) | 59.17 |
| [distilbert/distilbert-base-uncased](https://huggingface.co/distilbert/distilbert-base-uncased) | 59.03 |
| [nreimers/TinyBERT_L-6_H-768_v2](https://huggingface.co/nreimers/TinyBERT_L-6_H-768_v2) | 58.27 |
| [google/t5-v1_1-base](https://huggingface.co/google/t5-v1_1-base) | 57.63 |
| [nreimers/MiniLMv2-L6-H768-distilled-from-BERT-Large](https://huggingface.co/nreimers/MiniLMv2-L6-H768-distilled-from-BERT-Large) | 57.31 |
| [albert/albert-base-v2](https://huggingface.co/albert/albert-base-v2) | 57.14 |
| [microsoft/MiniLM-L12-H384-uncased](https://huggingface.co/microsoft/MiniLM-L12-H384-uncased) | 56.79 |
| [microsoft/deberta-v3-base](https://huggingface.co/microsoft/deberta-v3-base) | 54.46 |

## CrossEncoder 학습과의 비교

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 학습은 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델 학습과 매우 비슷하지만 몇 가지 주요 차이가 있습니다.

- [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 학습에서는 한 열에 (크기가 가변적인) 텍스트 리스트를 사용할 수 있습니다. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 학습에서는 학습/평가 데이터세트의 열에 입력(예: 텍스트)의 리스트를 사용할 수 **없습니다**. 요컨대 네거티브의 수가 가변적인 학습은 지원하지 않습니다.

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델 학습에 관한 자세한 내용은 [Cross Encoder > 학습 개요](../cross_encoder/training_overview.md) 문서를 참고하세요.


## 전체 과정 예제

처음부터 끝까지의 전체 학습 예제는 [임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-sentence-transformers) 블로그 글을 참고하세요. 이 문서에서 설명한 구성 요소를 실제 학습 작업에 적용한 다음, 만들어진 임베딩 모델을 베이스 체크포인트와 다양한 크기의 기존 모델에 대해 벤치마크합니다. 멀티모달 임베딩 학습(텍스트 + 이미지 + 오디오 + 비디오)은 시각 문서 검색 모델에 대해 같은 방식으로 평가하는 [멀티모달 임베딩과 리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers) 블로그 글을 참고하세요.
