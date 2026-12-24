<!-- 원문: https://www.sbert.net/docs/cross_encoder/training_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습 개요

!!! tip

    AI 코딩 에이전트(Claude Code, Codex, Cursor, Gemini CLI 등)를 사용하시나요?

    ```bash
    hf skills add train-sentence-transformers [--claude] [--global]
    ```

    그런 다음 에이전트에게 원하는 작업에 맞게 리랭커를 파인튜닝해 달라고 요청하세요.


## 왜 파인튜닝하나요?

Cross Encoder 모델은 [검색과 재순위화](../../examples/sentence_transformer/applications/retrieve_rerank/README.md) 검색 스택의 2단계 리랭커로 매우 자주 사용됩니다. 이런 상황에서 Cross Encoder는 검색기([Sentence Transformer 모델](../sentence_transformer/usage/usage.md)일 수 있음)가 찾은 상위 X개 후보를 재순위화합니다. 리랭커 모델이 사용 사례의 성능을 떨어뜨리지 않게 하려면 파인튜닝이 매우 중요할 수 있습니다. 리랭커의 출력 레이블은 항상 1개뿐입니다.

그 밖에 Cross Encoder 모델을 쌍 분류기로 사용할 수도 있습니다. 예를 들어 자연어 추론 데이터로 학습한 모델은 텍스트 쌍을 "contradiction"(모순), "entailment"(함의), "neutral"(중립)로 분류하는 데 사용할 수 있습니다. 쌍 분류기의 출력 레이블은 일반적으로 2개 이상입니다.

일반적인 실제 응용에 맞게 가져다 쓸 수 있는 다양한 학습 스크립트는 [**학습 예제**](training/examples.md)를 참고하세요.

## 학습 구성 요소

[Sentence Transformer 모델 학습](../sentence_transformer/training_overview.md)과 마찬가지로, Cross Encoder 모델 학습에는 4~6개의 구성 요소가 필요합니다.

- [**모델**](#model): 학습할 **모델**을 초기화하는 방법을 알아봅니다.
- [**데이터세트**](#dataset): 학습용 **데이터**를 준비하는 방법을 알아봅니다.
- [**손실 함수**](#loss-function): **손실** 함수를 준비하고 선택하는 방법을 알아봅니다.
- [**학습 인수**](#training-arguments): 어떤 **학습 인수**가 유용한지 알아봅니다.
- [**평가기**](#evaluator): 학습 중과 학습 후에 **평가**하는 방법을 알아봅니다.
- [**트레이너**](#trainer): **학습** 과정을 시작하는 방법을 알아봅니다.

!!! tip

    학습 모델이나 데이터세트를 내려받기 전에 `hf auth login`으로 로그인하는 것을 권장합니다. Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


## 모델

Cross Encoder 모델은 사전 학습된 [transformers](https://huggingface.co/docs/transformers) 모델을 감싸고, 입력 쌍의 점수나 레이블을 생성하는 작은 헤드를 사용하거나 추가합니다. CrossEncoder 모델(예: [cross-encoder](https://huggingface.co/cross-encoder) 조직의 모델이나 [이미 CrossEncoder로 저장된 다른 체크포인트](https://huggingface.co/models?library=sentence-transformers&pipeline_tag=text-ranking))을 추가로 파인튜닝하려는 경우에는 보통 내부 아키텍처를 신경 쓰지 않아도 됩니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")
```

반면 다른 체크포인트에서 또는 처음부터 학습하려는 경우에 사용할 수 있는 가장 일반적인 아키텍처는 다음과 같습니다.

=== "Encoder / sequence-classification checkpoints"

    [BERT](https://huggingface.co/google-bert/bert-base-uncased), [RoBERTa](https://huggingface.co/FacebookAI/roberta-base), [ModernBERT](https://huggingface.co/answerdotai/ModernBERT-base) 같은 인코더 모델이나 시퀀스 분류 모델에서 CrossEncoder를 초기화할 수 있습니다. 체크포인트에 이미 시퀀스 분류 헤드가 있으면 CrossEncoder가 그것을 재사용합니다. 그렇지 않으면 새 헤드가 자동으로 추가되며, 출력 레이블의 수는 모델 설정이나 `num_labels` 인수에서 가져옵니다.

    !!! info "문서"

        - [`sentence_transformers.cross_encoder.model.CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)

    ```python
    from sentence_transformers import CrossEncoder

    # Single-label regression / reranking model
    reranker = CrossEncoder(
        "google-bert/bert-base-uncased", num_labels=1, model_kwargs={"torch_dtype": "float32"}
    )

    # Multi-class pair classification model (e.g. NLI)
    classifier = CrossEncoder(
        "FacebookAI/xlm-roberta-base", num_labels=3, model_kwargs={"torch_dtype": "float32"}
    )
    ```

    재순위화나 그 밖의 회귀 방식 작업에는 모델이 쌍마다 점수 하나를 출력하도록 `num_labels=1`을 사용하세요. [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss) 같은 손실과 잘 맞습니다. 다중 클래스 또는 다중 레이블 쌍 분류에는 `num_labels`를 클래스 수에 맞추고 적절한 분류 손실을 사용하세요.

    메모리가 충분하다면, 나중에 혼합 정밀도나 fp16을 사용할 계획이더라도 학습할 때는 모델을 fp32 정밀도로 불러오는 편이 나은 경우가 많습니다. 그러지 않으면 (학습이 끝날 무렵에 흔한) 작은 업데이트가 0으로 반올림됩니다. 위에서 보인 것처럼 `model_kwargs={"torch_dtype": "float32"}` 인수로 설정할 수 있습니다.

    !!! tip

        가장 강력한 베이스 모델은 대개 "인코더 모델", 즉 입력에 대해 의미 있는 토큰 임베딩을 생성하도록 학습된 모델입니다. 좋은 후보는 다음에서 찾을 수 있습니다.

        - [fill-mask 모델](https://huggingface.co/models?pipeline_tag=fill-mask) - 토큰 임베딩용으로 학습됨
        - [문장 유사도 모델](https://huggingface.co/models?pipeline_tag=sentence-similarity) - 텍스트 임베딩용으로 학습됨
        - [feature-extraction 모델](https://huggingface.co/models?pipeline_tag=feature-extraction) - 텍스트 임베딩용으로 학습됨

        관심 있는 언어나 분야에 맞게 설계된 베이스 모델을 찾아보세요. 예를 들어 한국어에는 [klue/bert-base](https://huggingface.co/klue/bert-base)가 [google-bert/bert-base-uncased](https://huggingface.co/google-bert/bert-base-uncased)보다 훨씬 잘 동작합니다.

=== "Decoder / text-generation checkpoints"

    CrossEncoder는 설정이 `ForCausalLM`으로 끝나는 텍스트 생성/인과 언어 모델도 감쌀 수 있습니다. 이 경우 텍스트 생성 백본을 사용하고 [`sentence_transformers.cross_encoder.modules.LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore)를 추가합니다. 이 모듈은 특정 "true"/"false" 토큰(예: "yes"와 "no" 또는 "1"과 "0")을 살펴보고 인과 로짓을 입력 쌍마다 하나의 스칼라 점수로 변환합니다.

    !!! info "문서"

        - [`sentence_transformers.cross_encoder.model.CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)
        - [`sentence_transformers.cross_encoder.modules.LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore)

    ```python
    from sentence_transformers import CrossEncoder

    # Use a text-generation checkpoint as a reranker
    model = CrossEncoder("google/gemma-2-2b-it")
    ```

    이 인과 언어 모델 구성은 항상 단일 레이블 점수 계산기(사실상 `num_labels=1`)처럼 동작합니다. 점수 계산과 재순위화 작업(예: 쿼리-문서 관련성)을 위해 설계되었으며, 클래스마다 로짓이 하나씩 필요한 다중 클래스 분류용이 **아닙니다**. 레이블이 2개 이상인 분류 문제에는 인코더/시퀀스 분류 체크포인트를 사용하세요.


## 데이터세트

`CrossEncoderTrainer`는 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)(데이터세트 하나) 또는 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict) 인스턴스(데이터세트 여러 개, [다중 데이터세트 학습](#multi-dataset-training)도 참고)로 학습하고 평가합니다.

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

데이터세트 형식이 손실 함수와 맞아야 합니다(또는 데이터세트 형식과 모델에 맞는 손실 함수를 선택해야 합니다). 데이터세트 형식과 모델이 손실 함수와 맞는지는 세 단계로 확인합니다.

1. 이름이 "label", "labels", "score", "scores"가 아닌 모든 열은 [손실 개요](loss_overview.md) 표에 따른 *입력*으로 간주됩니다. 나머지 열의 수는 선택한 손실의 유효한 입력 수와 일치해야 합니다. 이 열들의 이름은 **상관없고** **순서만 중요합니다**.
2. [손실 개요](loss_overview.md) 표에 따라 손실 함수에 *레이블*이 필요하다면, 데이터세트에 **이름이 "label", "labels", "score", "scores" 중 하나인 열**이 있어야 합니다. 이 열이 자동으로 레이블로 사용됩니다.
3. 모델 출력 레이블의 수가 [손실 개요](loss_overview.md) 표에서 그 손실에 요구하는 수와 일치해야 합니다.

예를 들어 열이 `["text1", "text2", "label"]`이고 "label" 열에 0부터 1까지의 부동소수점 유사도 점수가 있는 데이터세트와 레이블 1개를 출력하는 모델은 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)와 함께 사용할 수 있습니다. 그 이유는 다음과 같습니다.

1. 데이터세트에 이 손실 함수에 필요한 "label" 열이 있습니다.
2. 데이터세트에서 레이블이 아닌 열이 이 손실 함수에 필요한 수와 정확히 같은 2개입니다.
3. 모델의 출력 레이블이 이 손실 함수에 필요한 대로 정확히 1개입니다.

열 순서가 올바르지 않다면 반드시 [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 데이터세트 열의 순서를 바꾸세요. 예를 들어 데이터세트의 열이 `["good_answer", "bad_answer", "question"]`이라면, 기술적으로는 (anchor, positive, negative) 트리플렛이 필요한 손실과 함께 사용할 수 있지만 `good_answer` 열이 앵커, `bad_answer`가 포지티브, `question`이 네거티브로 사용됩니다.

또한 데이터세트에 불필요한 열(예: sample_id, metadata, source, type)이 있다면 입력으로 사용되지 않도록 [`Dataset.remove_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.remove_columns)로 제거해야 합니다. [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 원하는 열만 남길 수도 있습니다.


### 멀티모달 데이터세트

!!! tip

    멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

CrossEncoder 데이터세트는 텍스트 열로 한정되지 않습니다. 멀티모달 백본(예: 비전 언어 모델)을 사용할 때는 입력 열에 이미지(PIL 이미지, 파일 경로, URL), 오디오, 비디오, 또는 여러 모달리티를 결합한 멀티모달 딕셔너리도 들어갈 수 있습니다. [데이터세트 형식](#dataset-format)의 규칙은 그대로 적용됩니다. 레이블이 아닌 열은 입력으로 처리하고, `"label"` 열은 목표 점수나 클래스를 제공합니다.

예를 들어 이미지-텍스트 재순위화용 데이터세트에는 PIL 이미지가 든 `"image"` 열, 후보 캡션이 든 `"text"` 열, 이진 관련성 점수가 든 `"label"` 열이 있을 수 있습니다.

```python
from datasets import Dataset
from PIL import Image

dataset = Dataset.from_dict({
    "image": [Image.open("cat.jpg"), Image.open("cat.jpg"), Image.open("dog.jpg")],
    "text": ["a photo of a cat", "a photo of a dog", "a photo of a dog"],
    "label": [1, 0, 1],
})
```

별도의 하위 데이터세트를 만들어 [다중 데이터세트 학습](#multi-dataset-training)용 딕셔너리로 전달하면 양방향(예: 이미지-텍스트*와* 텍스트-이미지)으로 학습할 수도 있습니다.

```python
train_image_to_text = full_dataset.select_columns(["image", "text", "label"])
train_text_to_image = full_dataset.select_columns(["text", "image", "label"])

trainer = CrossEncoderTrainer(
    model=model,
    args=args,
    train_dataset={
        "image_to_text": train_image_to_text,
        "text_to_image": train_text_to_image,
    },
    loss=loss,
)
```

데이터 콜레이터가 모델의 `preprocess` 메서드를 통해 멀티모달 전처리를 자동으로 처리하므로 토큰화나 이미지 처리를 직접 할 필요가 없습니다. 내부 모델이 인코더든 인과 언어 모델이든 데이터세트 형식은 같으며, 모델 아키텍처만 다릅니다. 전체 학습 스크립트는 [학습 예제 > 멀티모달](../../examples/cross_encoder/training/multimodal/README.md)을 참고하세요.


### 어려운 네거티브 마이닝

CrossEncoder 모델 학습의 성공은 *네거티브*, 즉 쿼리-네거티브 점수가 낮아야 하는 구절의 품질에 좌우되는 경우가 많습니다. 네거티브는 두 유형으로 나눌 수 있습니다.

- **소프트 네거티브**: 전혀 관련이 없는 구절.
- **어려운 네거티브(hard negative)**: 쿼리와 관련이 있어 보이지만 실제로는 그렇지 않은 구절.

간결한 예는 다음과 같습니다.

- **쿼리**: Where was Apple founded?
- **소프트 네거티브**: The Cache River Bridge is a Parker pony truss that spans the Cache River between Walnut Ridge and Paragould, Arkansas.
- **어려운 네거티브**: The Fuji apple is an apple cultivar developed in the late 1930s, and brought to market in 1962.

가장 강력한 CrossEncoder 모델은 일반적으로 어려운 네거티브를 인식하도록 학습되므로, 어려운 네거티브를 "마이닝"할 수 있으면 유용합니다. Sentence Transformers는 쿼리-답변 쌍 데이터세트가 주어졌을 때 도움이 되는 강력한 [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives) 함수를 지원합니다.

!!! info "문서"

    - [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq)
    - [sentence-transformers/static-retrieval-mrl-en-v1](https://huggingface.co/sentence-transformers/static-retrieval-mrl-en-v1)
    - [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)
    - [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)

```python
from datasets import load_dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import mine_hard_negatives

# Load the GooAQ dataset: https://huggingface.co/datasets/sentence-transformers/gooaq
train_dataset = load_dataset("sentence-transformers/gooaq", split=f"train").select(range(100_000))
print(train_dataset)

# Mine hard negatives using a very efficient embedding model
embedding_model = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1", device="cpu")
hard_train_dataset = mine_hard_negatives(
    train_dataset,
    embedding_model,
    num_negatives=5,  # How many negatives per question-answer pair
    range_min=10,  # Skip the x most similar samples
    range_max=100,  # Consider only the x most similar samples
    max_score=0.8,  # Only consider samples with a similarity score of at most x
    absolute_margin=0.1,  # Anchor-negative similarity is at least x lower than anchor-positive similarity
    relative_margin=0.1,  # Anchor-negative similarity is below anchor-positive similarity by at least x of its magnitude, e.g. 10%
    sampling_strategy="top",  # Sample the top negatives from the range
    batch_size=4096,  # Use a batch size of 4096 for the embedding model
    output_format="labeled-pair",  # The output format is (query, passage, label), as required by BinaryCrossEntropyLoss
    use_faiss=True,  # Using FAISS is recommended to keep memory usage low (pip install faiss-gpu or pip install faiss-cpu)
)
print(hard_train_dataset)
print(hard_train_dataset[1])
```


??? note "이 스크립트의 출력을 보려면 클릭하세요."

    ```
    Dataset({
        features: ['question', 'answer'],
        num_rows: 100000
    })

    Batches: 100%|██████████████████████████████████████████████████████████████████████████████████████████████████████████████| 22/22 [00:01<00:00, 12.74it/s]
    Batches: 100%|██████████████████████████████████████████████████████████████████████████████████████████████████████████████| 25/25 [00:00<00:00, 37.50it/s]
    Querying FAISS index: 100%|███████████████████████████████████████████████████████████████████████████████████████████████████| 7/7 [00:18<00:00,  2.66s/it]
    Metric       Positive       Negative     Difference
    Count         100,000        436,925
    Mean           0.5882         0.4040         0.2157
    Median         0.5989         0.4024         0.1836
    Std            0.1425         0.0905         0.1013
    Min           -0.0514         0.1405         0.1014
    25%            0.4993         0.3377         0.1352
    50%            0.5989         0.4024         0.1836
    75%            0.6888         0.4681         0.2699
    Max            0.9748         0.7486         0.7545
    Skipped 2,420,871 potential negatives (23.97%) due to the absolute_margin of 0.1.
    Skipped 43 potential negatives (0.00%) due to the max_score of 0.8.
    Could not find enough negatives for 63075 samples (12.62%). Consider adjusting the range_max, range_min, absolute_margin, relative_margin and max_score parameters if you'd like to find more valid negatives.
    Dataset({
        features: ['question', 'answer', 'label'],
        num_rows: 536925
    })

    {
        'question': 'how to transfer bookmarks from one laptop to another?',
        'answer': 'Using an External Drive Just about any external drive, including a USB thumb drive, or an SD card can be used to transfer your files from one laptop to another. Connect the drive to your old laptop; drag your files to the drive, then disconnect it and transfer the drive contents onto your new laptop.',
        'label': 0
    }
    ```


## 손실 함수

손실 함수는 주어진 데이터 배치에서 모델의 성능이 얼마나 좋은지 수치화해, 옵티마이저가 더 유리한(즉, 더 낮은) 손실 값을 내도록 모델 가중치를 업데이트할 수 있게 합니다. 이것이 학습 과정의 핵심입니다.

아쉽게도 모든 사용 사례에 가장 잘 맞는 단 하나의 손실 함수는 없습니다. 어떤 손실 함수를 사용할지는 사용할 수 있는 데이터와 목표 작업에 크게 좌우됩니다. 어떤 데이터세트가 어떤 손실 함수에 유효한지는 [데이터세트 형식](#dataset-format)을 참고하세요. 선택지를 알아보는 데는 [손실 개요](loss_overview.md)가 가장 큰 도움이 됩니다.

대부분의 손실 함수는 다음과 같이 학습할 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)와 몇 가지 선택적 매개변수만으로 초기화할 수 있습니다.

!!! info "문서"

    - [`sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)
    - [손실 API 레퍼런스](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html)
    - [손실 개요](loss_overview.md)

```python
from datasets import load_dataset
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.losses import MultipleNegativesRankingLoss

# Load a model to train/finetune (num_labels=1 is for rerankers)
model = CrossEncoder("FacebookAI/xlm-roberta-base", num_labels=1, model_kwargs={"torch_dtype": "float32"})

# Initialize the MultipleNegativesRankingLoss
# This loss requires pairs of related texts or triplets
loss = MultipleNegativesRankingLoss(model)

# Load an example training dataset that works with our loss function:
train_dataset = load_dataset("sentence-transformers/gooaq", split="train")
```


## 학습 인수

[`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments) 클래스로 학습 성능에 영향을 주는 매개변수를 지정하고 추적/디버깅 매개변수를 정의할 수 있습니다. 선택 사항이지만 여러 유용한 인수를 실험해 보기를 강력히 권장합니다.


**학습 성능을 높이는 주요 학습 인수**


**학습 성능을 관찰하는 주요 학습 인수**


[`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)를 초기화하는 예는 다음과 같습니다.


```python
from sentence_transformers.cross_encoder import CrossEncoderTrainingArguments

args = CrossEncoderTrainingArguments(
    # Required parameter:
    output_dir="models/reranker-MiniLM-msmarco-v1",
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
    run_name="reranker-MiniLM-msmarco-v1",  # Will be used in W&B if `wandb` is installed
)
```

## 평가기

학습 중 평가 손실을 얻기 위해 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)에 `eval_dataset`을 제공할 수 있지만, 학습 중에 더 구체적인 지표를 얻는 것도 유용할 수 있습니다. 이를 위해 평가기로 학습 전, 학습 중, 학습 후에 유용한 지표로 모델의 성능을 평가할 수 있습니다. `eval_dataset`과 평가기를 둘 다 사용하거나, 하나만 사용하거나, 둘 다 사용하지 않을 수 있습니다. 이들은 `eval_strategy`와 `eval_steps` [학습 인수](#training-arguments)에 따라 평가합니다. [분산 데이터 병렬(DDP) 학습](../sentence_transformer/training/distributed.md) 중에는 트레이너가 평가기의 추론을 학습 프로세스 전체에 자동으로 분배합니다.

Cross Encoder 모델용으로 Sentence Transformers에 구현되어 있는 평가기는 다음과 같습니다.

| 평가기 | 필요한 데이터 |
|---|---|
| [`CrossEncoderClassificationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator) | 클래스 레이블(이진 또는 다중 클래스)이 있는 쌍. |
| [`CrossEncoderCorrelationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator) | 유사도 점수가 있는 쌍. |
| [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator) | 데이터가 필요하지 않음. |
| [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator) | `{'query': '...', 'positive': [...], 'negative': [...]}` 딕셔너리의 리스트. 네거티브는 [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)로 마이닝할 수 있음. |

또한 여러 평가기를 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)에 전달할 수 있는 하나의 평가기로 결합하려면 [`SequentialEvaluator`](https://www.sbert.net/docs/package_reference/base/evaluation.html#sentence_transformers.base.evaluation.SequentialEvaluator)를 사용해야 합니다.

이런 평가기를 직접 준비하는 데 필요한 평가 데이터가 없어도, 일반적인 벤치마크에서 모델의 성능이 얼마나 좋은지 추적하고 싶을 때가 있습니다. 이런 경우 Hugging Face의 데이터로 다음 평가기를 사용할 수 있습니다.

=== "CrossEncoderNanoBEIREvaluator"

    !!! info "문서"

        - [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2)
        - [`sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)

    ```python
    from sentence_transformers import CrossEncoder
    from sentence_transformers.cross_encoder.evaluation import CrossEncoderNanoBEIREvaluator

    # Load a model
    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

    # Initialize the evaluator. Unlike most other evaluators, this one loads the relevant datasets
    # directly from Hugging Face, so there's no mandatory arguments
    dev_evaluator = CrossEncoderNanoBEIREvaluator()
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "CrossEncoderRerankingEvaluator with GooAQ mined negatives"

    [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)에 쓸 데이터는 쿼리-포지티브 데이터 외에 네거티브도 필요하므로 준비하기 어려울 수 있습니다.

    [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives) 함수에는 편리한 `include_positives` 매개변수가 있으며, `True`로 설정하면 포지티브 텍스트도 마이닝합니다. 그 결과를 (1. 순위가 매겨져 있고 2. 포지티브를 포함해야 하는) `documents`로 [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)에 제공하면, 평가기는 CrossEncoder의 재순위화 성능뿐 아니라 마이닝에 사용한 임베딩 모델의 원래 순위도 평가합니다.

    예:

    ```text
    CrossEncoderRerankingEvaluator: Evaluating the model on the gooaq-dev dataset:
    Queries:  1000     Positives: Min 1.0, Mean 1.0, Max 1.0   Negatives: Min 49.0, Mean 49.1, Max 50.0
              Base  -> Reranked
    MAP:      53.28 -> 67.28
    MRR@10:   52.40 -> 66.65
    NDCG@10:  59.12 -> 71.35
    ```

    기본적으로 [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)를 `documents`와 함께 사용하면, 평가기는 포지티브가 documents에 없더라도 *모든* 포지티브를 포함해 재순위화합니다. 평가기에서 더 강한 신호를 얻는 데는 유용하지만 다소 비현실적인 성능이 나옵니다. 보통은 첫 단계 검색기가 포지티브를 실제로 검색했는지에 따라 최대 성능이 제한되는데, 이 경우에는 최대 성능이 100이 되기 때문입니다.

    [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)를 초기화할 때 `always_rerank_positives=False`로 설정하면 현실적인 동작을 활성화할 수 있습니다. 같은 스크립트를 이 현실적인 2단계 성능으로 다시 실행하면 결과는 다음과 같습니다.

    ```text
    CrossEncoderRerankingEvaluator: Evaluating the model on the gooaq-dev dataset:
    Queries:  1000     Positives: Min 1.0, Mean 1.0, Max 1.0   Negatives: Min 49.0, Mean 49.1, Max 50.0
              Base  -> Reranked
    MAP:      53.28 -> 66.12
    MRR@10:   52.40 -> 65.61
    NDCG@10:  59.12 -> 70.10
    ```

    !!! info "문서"

        - [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2)
        - [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq)
        - [`sentence_transformers.util.hard_negatives.mine_hard_negatives`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)
        - [`sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)

    ```python
    from datasets import load_dataset
    from sentence_transformers import SentenceTransformer
    from sentence_transformers.cross_encoder import CrossEncoder
    from sentence_transformers.cross_encoder.evaluation import CrossEncoderRerankingEvaluator
    from sentence_transformers.util import mine_hard_negatives

    # Load a model
    model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

    # Load the GooAQ dataset: https://huggingface.co/datasets/sentence-transformers/gooaq
    full_dataset = load_dataset("sentence-transformers/gooaq", split=f"train").select(range(100_000))
    dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
    train_dataset = dataset_dict["train"]
    eval_dataset = dataset_dict["test"]
    print(eval_dataset)
    """
    Dataset({
        features: ['question', 'answer'],
        num_rows: 1000
    })
    """

    # Mine hard negatives using a very efficient embedding model
    embedding_model = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1", device="cpu")
    hard_eval_dataset = mine_hard_negatives(
        eval_dataset,
        embedding_model,
        corpus=full_dataset["answer"],  # Use the full dataset as the corpus
        num_negatives=50,  # How many negatives per question-answer pair
        batch_size=4096,  # Use a batch size of 4096 for the embedding model
        output_format="n-tuple",  # The output format is (query, positive, negative1, negative2, ...) for the evaluator
        include_positives=True,  # Key: Include the positive answer in the list of negatives
        use_faiss=True,  # Using FAISS is recommended to keep memory usage low (pip install faiss-gpu or pip install faiss-cpu)
    )
    print(hard_eval_dataset)
    """
    Dataset({
        features: ['question', 'answer', 'negative_1', 'negative_2', 'negative_3', 'negative_4', 'negative_5', 'negative_6', 'negative_7', 'negative_8', 'negative_9', 'negative_10', 'negative_11', 'negative_12', 'negative_13', 'negative_14', 'negative_15', 'negative_16', 'negative_17', 'negative_18', 'negative_19', 'negative_20', 'negative_21', 'negative_22', 'negative_23', 'negative_24', 'negative_25', 'negative_26', 'negative_27', 'negative_28', 'negative_29', 'negative_30', 'negative_31', 'negative_32', 'negative_33', 'negative_34', 'negative_35', 'negative_36', 'negative_37', 'negative_38', 'negative_39', 'negative_40', 'negative_41', 'negative_42', 'negative_43', 'negative_44', 'negative_45', 'negative_46', 'negative_47', 'negative_48', 'negative_49', 'negative_50'],
        num_rows: 1000
    })
    """

    reranking_evaluator = CrossEncoderRerankingEvaluator(
        samples=[
            {
                "query": sample["question"],
                "positive": [sample["answer"]],
                "documents": [sample[column_name] for column_name in hard_eval_dataset.column_names[2:]],
            }
            for sample in hard_eval_dataset
        ],
        batch_size=32,
        name="gooaq-dev",
    )
    # You can run evaluation like so
    results = reranking_evaluator(model)
    """
    CrossEncoderRerankingEvaluator: Evaluating the model on the gooaq-dev dataset:
    Queries:  1000     Positives: Min 1.0, Mean 1.0, Max 1.0   Negatives: Min 49.0, Mean 49.1, Max 50.0
              Base  -> Reranked
    MAP:      53.28 -> 67.28
    MRR@10:   52.40 -> 66.65
    NDCG@10:  59.12 -> 71.35
    """
    # {'gooaq-dev_map': 0.6728370126462222, 'gooaq-dev_mrr@10': 0.6665190476190477, 'gooaq-dev_ndcg@10': 0.7135068904582963, 'gooaq-dev_base_map': 0.5327714512001362, 'gooaq-dev_base_mrr@10': 0.5239674603174603, 'gooaq-dev_base_ndcg@10': 0.5912299141913905}
    ```

=== "CrossEncoderCorrelationEvaluator with STSb"

    !!! info "문서"

        - [cross-encoder/stsb-TinyBERT-L4](https://huggingface.co/cross-encoder/stsb-TinyBERT-L4)
        - [sentence-transformers/stsb](https://huggingface.co/datasets/sentence-transformers/stsb)
        - [`sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator)

    ```python
    from datasets import load_dataset
    from sentence_transformers import CrossEncoder
    from sentence_transformers.cross_encoder.evaluation import CrossEncoderCorrelationEvaluator

    # Load a model
    model = CrossEncoder("cross-encoder/stsb-TinyBERT-L4")

    # Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
    eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")
    pairs = list(zip(eval_dataset["sentence1"], eval_dataset["sentence2"]))

    # Initialize the evaluator
    dev_evaluator = CrossEncoderCorrelationEvaluator(
        sentence_pairs=pairs,
        scores=eval_dataset["score"],
        name="sts_dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "CrossEncoderClassificationEvaluator with AllNLI"

    !!! info "문서"

        - [cross-encoder/nli-deberta-v3-base](https://huggingface.co/cross-encoder/nli-deberta-v3-base)
        - [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
        - [`sentence_transformers.sentence_transformer.evaluation.TripletEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator)

    ```python
    from datasets import load_dataset
    from sentence_transformers import CrossEncoder
    from sentence_transformers.sentence_transformer.evaluation import TripletEvaluator, SimilarityFunction

    # Load a model
    model = CrossEncoder("cross-encoder/nli-deberta-v3-base")

    # Load triplets from the AllNLI dataset (https://huggingface.co/datasets/sentence-transformers/all-nli)
    max_samples = 1000
    eval_dataset = load_dataset("sentence-transformers/all-nli", "pair-class", split=f"dev[:{max_samples}]")

    # Create a list of pairs, and map the labels to the labels that the model knows
    pairs = list(zip(eval_dataset["premise"], eval_dataset["hypothesis"]))
    label_mapping = {0: 1, 1: 2, 2: 0}
    labels = [label_mapping[label] for label in eval_dataset["label"]]

    # Initialize the evaluator
    cls_evaluator = CrossEncoderClassificationEvaluator(
        sentence_pairs=pairs,
        labels=labels,
        name="all-nli-dev",
    )
    # You can run evaluation like so:
    # results = cls_evaluator(model)
    ```


## 트레이너

[`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)는 앞의 모든 구성 요소가 합쳐지는 곳입니다. 트레이너에 모델, 학습 인수(선택 사항), 학습 데이터세트, 평가 데이터세트(선택 사항), 손실 함수, 평가기(선택 사항)를 지정하기만 하면 학습을 시작할 수 있습니다. 이 모든 구성 요소가 합쳐진 스크립트를 살펴보겠습니다.

=== "Simple Example"

    !!! info "문서"

        1. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)

        2. [`CrossEncoderModelCardData`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model_card.CrossEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq)

        5. [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss)

        6. [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)

        7. [`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)

        8. [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)

        9. [`CrossEncoderTrainer.train()`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer.train)

        10. [`CrossEncoder.save_pretrained()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)

        11. [`CrossEncoder.push_to_hub()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.push_to_hub)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging
    import traceback

    from datasets import load_dataset

    from sentence_transformers.cross_encoder import (
        CrossEncoder,
        CrossEncoderModelCardData,
        CrossEncoderTrainer,
        CrossEncoderTrainingArguments,
    )
    from sentence_transformers.cross_encoder.evaluation import CrossEncoderNanoBEIREvaluator
    from sentence_transformers.cross_encoder.losses import CachedMultipleNegativesRankingLoss

    # Set the log level to INFO to get more information
    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

    model_name = "microsoft/MiniLM-L12-H384-uncased"
    train_batch_size = 64
    num_epochs = 1
    num_rand_negatives = 5  # How many random negatives should be used for each question-answer pair

    # 1a. Load a model to finetune with 1b. (Optional) model card data
    model = CrossEncoder(
        model_name,
        model_card_data=CrossEncoderModelCardData(
            language="en",
            license="apache-2.0",
            model_name="MiniLM-L12-H384 trained on GooAQ",
        ),
        model_kwargs={"torch_dtype": "float32"},
    )
    print("Model max length:", model.max_length)
    print("Model num labels:", model.num_labels)

    # 2. Load the GooAQ dataset: https://huggingface.co/datasets/sentence-transformers/gooaq
    logging.info("Read the gooaq training dataset")
    full_dataset = load_dataset("sentence-transformers/gooaq", split="train").select(range(100_000))
    dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
    train_dataset = dataset_dict["train"]
    eval_dataset = dataset_dict["test"]
    logging.info(train_dataset)
    logging.info(eval_dataset)

    # 3. Define our training loss.
    loss = CachedMultipleNegativesRankingLoss(
        model=model,
        num_negatives=num_rand_negatives,
        mini_batch_size=32,  # Informs the memory usage
    )

    # 4. Use CrossEncoderNanoBEIREvaluator, a light-weight evaluator for English reranking
    evaluator = CrossEncoderNanoBEIREvaluator(
        dataset_names=["msmarco", "nfcorpus", "nq"],
        batch_size=train_batch_size,
    )
    evaluator(model)

    # 5. Define the training arguments
    short_model_name = model_name if "/" not in model_name else model_name.split("/")[-1]
    run_name = f"reranker-{short_model_name}-gooaq-cmnrl"
    args = CrossEncoderTrainingArguments(
        # Required parameter:
        output_dir=f"models/{run_name}",
        # Optional training parameters:
        num_train_epochs=num_epochs,
        per_device_train_batch_size=train_batch_size,
        per_device_eval_batch_size=train_batch_size,
        learning_rate=2e-5,
        warmup_steps=0.1,
        fp16=False,  # Set to False if you get an error that your GPU can't run on FP16
        bf16=True,  # Set to True if you have a GPU that supports BF16
        # Optional tracking/debugging parameters:
        eval_strategy="steps",
        eval_steps=0.1,
        save_strategy="steps",
        save_steps=0.1,
        save_total_limit=2,
        logging_steps=0.01,
        logging_first_step=True,
        run_name=run_name,  # Will be used in W&B if `wandb` is installed
        seed=12,
    )

    # 6. Create the trainer & start training
    trainer = CrossEncoderTrainer(
        model=model,
        args=args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        loss=loss,
        evaluator=evaluator,
    )
    trainer.train()

    # 7. Evaluate the final model, useful to include these in the model card
    evaluator(model)

    # 8. Save the final model
    final_output_dir = f"models/{run_name}/final"
    model.save_pretrained(final_output_dir)

    # 9. (Optional) save the model to the Hugging Face Hub!
    # It is recommended to run `hf auth login` to log into your Hugging Face account first
    try:
        model.push_to_hub(run_name)
    except Exception:
        logging.error(
            f"Error uploading model to the Hugging Face Hub:\n{traceback.format_exc()}To upload it manually, you can run "
            f"`hf auth login`, followed by loading the model using `model = CrossEncoder({final_output_dir!r})` "
            f"and saving it using `model.push_to_hub('{run_name}')`."
        )
    ```

=== "Extensive Example"

    !!! info "문서"

        1. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)

        2. [`CrossEncoderModelCardData`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model_card.CrossEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [sentence-transformers/gooaq](https://huggingface.co/datasets/sentence-transformers/gooaq)

        5. [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)

        6. [`mine_hard_negatives`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)

        7. [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)

        8. [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)

        9. `CrossEncoderRerankingEvaluators`

        10. [`SequentialEvaluator`](https://www.sbert.net/docs/package_reference/base/evaluation.html#sentence_transformers.base.evaluation.SequentialEvaluator)

        11. [`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)

        12. [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)

        13. [`CrossEncoderTrainer.train()`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer.train)

        14. [`CrossEncoder.save_pretrained()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained)

        15. [`CrossEncoder.push_to_hub()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.push_to_hub)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging
    import traceback

    import torch
    from datasets import load_dataset

    from sentence_transformers import SentenceTransformer
    from sentence_transformers.cross_encoder import (
        CrossEncoder,
        CrossEncoderModelCardData,
        CrossEncoderTrainer,
        CrossEncoderTrainingArguments,
    )
    from sentence_transformers.cross_encoder.evaluation import (
        CrossEncoderNanoBEIREvaluator,
        CrossEncoderRerankingEvaluator,
    )
    from sentence_transformers.cross_encoder.losses import BinaryCrossEntropyLoss
    from sentence_transformers.base.evaluation import SequentialEvaluator
    from sentence_transformers.util import mine_hard_negatives

    # Set the log level to INFO to get more information
    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)


    def main():
        model_name = "answerdotai/ModernBERT-base"

        train_batch_size = 64
        num_epochs = 1
        num_hard_negatives = 5  # How many hard negatives should be mined for each question-answer pair

        # 1a. Load a model to finetune with 1b. (Optional) model card data
        model = CrossEncoder(
            model_name,
            model_card_data=CrossEncoderModelCardData(
                language="en",
                license="apache-2.0",
                model_name="ModernBERT-base trained on GooAQ",
            ),
            model_kwargs={"torch_dtype": "float32"},
        )
        print("Model max length:", model.max_length)
        print("Model num labels:", model.num_labels)

        # 2a. Load the GooAQ dataset: https://huggingface.co/datasets/sentence-transformers/gooaq
        logging.info("Read the gooaq training dataset")
        full_dataset = load_dataset("sentence-transformers/gooaq", split="train").select(range(100_000))
        dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
        train_dataset = dataset_dict["train"]
        eval_dataset = dataset_dict["test"]
        logging.info(train_dataset)
        logging.info(eval_dataset)

        # 2b. Modify our training dataset to include hard negatives using a very efficient embedding model
        embedding_model = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1", device="cpu")
        hard_train_dataset = mine_hard_negatives(
            train_dataset,
            embedding_model,
            num_negatives=num_hard_negatives,  # How many negatives per question-answer pair
            margin=0,  # Similarity between query and negative samples should be x lower than query-positive similarity
            range_min=0,  # Skip the x most similar samples
            range_max=100,  # Consider only the x most similar samples
            sampling_strategy="top",  # Sample the top negatives from the range
            batch_size=4096,  # Use a batch size of 4096 for the embedding model
            output_format="labeled-pair",  # The output format is (query, passage, label), as required by BinaryCrossEntropyLoss
            use_faiss=True,
        )
        logging.info(hard_train_dataset)

        # 2c. (Optionally) Save the hard training dataset to disk
        # hard_train_dataset.save_to_disk("gooaq-hard-train")
        # Load again with:
        # hard_train_dataset = load_from_disk("gooaq-hard-train")

        # 3. Define our training loss.
        # pos_weight is recommended to be set as the ratio between positives to negatives, a.k.a. `num_hard_negatives`
        loss = BinaryCrossEntropyLoss(model=model, pos_weight=torch.tensor(num_hard_negatives))

        # 4a. Define evaluators. We use the CrossEncoderNanoBEIREvaluator, which is a light-weight evaluator for English reranking
        nano_beir_evaluator = CrossEncoderNanoBEIREvaluator(
            dataset_names=["msmarco", "nfcorpus", "nq"],
            batch_size=train_batch_size,
        )

        # 4b. Define a reranking evaluator by mining hard negatives given query-answer pairs
        # We include the positive answer in the list of negatives, so the evaluator can use the performance of the
        # embedding model as a baseline.
        hard_eval_dataset = mine_hard_negatives(
            eval_dataset,
            embedding_model,
            corpus=full_dataset["answer"],  # Use the full dataset as the corpus
            num_negatives=30,  # How many documents to rerank
            batch_size=4096,
            include_positives=True,
            output_format="n-tuple",
            use_faiss=True,
        )
        logging.info(hard_eval_dataset)
        reranking_evaluator = CrossEncoderRerankingEvaluator(
            samples=[
                {
                    "query": sample["question"],
                    "positive": [sample["answer"]],
                    "documents": [sample[column_name] for column_name in hard_eval_dataset.column_names[2:]],
                }
                for sample in hard_eval_dataset
            ],
            batch_size=train_batch_size,
            name="gooaq-dev",
            # Realistic setting: only rerank the positives that the retriever found
            # Set to True to rerank *all* positives
            always_rerank_positives=False,
        )

        # 4c. Combine the evaluators & run the base model on them
        evaluator = SequentialEvaluator([reranking_evaluator, nano_beir_evaluator])
        evaluator(model)

        # 5. Define the training arguments
        short_model_name = model_name if "/" not in model_name else model_name.split("/")[-1]
        run_name = f"reranker-{short_model_name}-gooaq-bce"
        args = CrossEncoderTrainingArguments(
            # Required parameter:
            output_dir=f"models/{run_name}",
            # Optional training parameters:
            num_train_epochs=num_epochs,
            per_device_train_batch_size=train_batch_size,
            per_device_eval_batch_size=train_batch_size,
            learning_rate=2e-5,
            warmup_steps=0.1,
            fp16=False,  # Set to False if you get an error that your GPU can't run on FP16
            bf16=True,  # Set to True if you have a GPU that supports BF16
            dataloader_num_workers=2,
            dataloader_persistent_workers=True,  # Recommended on Windows/macOS, can be False on Linux
            load_best_model_at_end=True,
            metric_for_best_model="eval_gooaq-dev_ndcg@10",
            # Optional tracking/debugging parameters:
            eval_strategy="steps",
            eval_steps=0.1,
            save_strategy="steps",
            save_steps=0.1,
            save_total_limit=2,
            logging_steps=0.01,
            logging_first_step=True,
            run_name=run_name,  # Will be used in W&B if `wandb` is installed
            seed=12,
        )

        # 6. Create the trainer & start training
        trainer = CrossEncoderTrainer(
            model=model,
            args=args,
            train_dataset=hard_train_dataset,
            loss=loss,
            evaluator=evaluator,
        )
        trainer.train()

        # 7. Evaluate the final model, useful to include these in the model card
        evaluator(model)

        # 8. Save the final model
        final_output_dir = f"models/{run_name}/final"
        model.save_pretrained(final_output_dir)

        # 9. (Optional) save the model to the Hugging Face Hub!
        # It is recommended to run `hf auth login` to log into your Hugging Face account first
        try:
            model.push_to_hub(run_name)
        except Exception:
            logging.error(
                f"Error uploading model to the Hugging Face Hub:\n{traceback.format_exc()}To upload it manually, you can run "
                f"`hf auth login`, followed by loading the model using `model = CrossEncoder({final_output_dir!r})` "
                f"and saving it using `model.push_to_hub('{run_name}')`."
            )


    if __name__ == "__main__":
        main()
    ```


### 콜백

이 CrossEncoder 트레이너는 다음과 같은 여러 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 서브클래스를 통합해 지원합니다.

- [`WandbCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.WandbCallback): `wandb`가 설치되어 있으면 학습 지표를 W&B에 자동으로 기록합니다.

- [`TensorBoardCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.TensorBoardCallback): `tensorboard`에 접근할 수 있으면 학습 지표를 TensorBoard에 기록합니다.

- [`CodeCarbonCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.CodeCarbonCallback): `codecarbon`이 설치되어 있으면 학습 중 모델의 탄소 배출량을 추적합니다.
    - 참고: 이 탄소 배출량은 자동으로 생성되는 모델 카드에 포함됩니다.

통합된 콜백과 자신만의 콜백을 작성하는 방법에 관한 자세한 내용은 Transformers [콜백](https://huggingface.co/docs/transformers/main/en/main_classes/callback) 문서를 참고하세요.


## 다중 데이터세트 학습

최고 성능의 모델은 여러 데이터세트를 한꺼번에 사용해 학습합니다. 보통은 데이터세트마다 형식이 달라 상당히 까다롭습니다. 그러나 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)는 각 데이터세트를 같은 형식으로 변환하지 않고도 여러 데이터세트로 학습할 수 있습니다. 데이터세트마다 다른 손실 함수를 적용할 수도 있습니다. 여러 데이터세트로 학습하는 단계는 다음과 같습니다.

- `train_dataset`(그리고 선택적으로 `eval_dataset`)으로 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset) 인스턴스의 딕셔너리(또는 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict))를 사용합니다.
- (선택 사항) 데이터세트 이름을 손실에 매핑하는 손실 함수 딕셔너리를 사용합니다. 데이터세트마다 다른 손실 함수를 사용하려는 경우에만 필요합니다.

각 학습/평가 배치에는 데이터세트 중 하나의 샘플만 들어갑니다. 여러 데이터세트에서 배치를 샘플링하는 순서는 [`MultiDatasetBatchSamplers`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.MultiDatasetBatchSamplers) 열거형으로 정의하며, `multi_dataset_batch_sampler`를 통해 [`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)에 전달할 수 있습니다. 유효한 옵션은 다음과 같습니다.

- `MultiDatasetBatchSamplers.ROUND_ROBIN`: 데이터세트 하나가 소진될 때까지 각 데이터세트에서 라운드 로빈 방식으로 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되지 않을 수 있지만, 각 데이터세트에서 똑같이 샘플링합니다.
- `MultiDatasetBatchSamplers.PROPORTIONAL`(기본값): 각 데이터세트에서 크기에 비례해 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되며, 큰 데이터세트에서 더 자주 샘플링합니다.


## 학습 팁

Cross Encoder 모델에는 고유한 특성이 있으므로 도움이 될 만한 팁을 소개합니다.

1. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델은 상당히 빨리 과적합됩니다. 따라서 [`CrossEncoderNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator)나 [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator) 같은 평가기를 `load_best_model_at_end` 및 `metric_for_best_model` 학습 인수와 함께 사용해, 학습 후 평가 성능이 가장 좋은 모델을 불러오는 것을 권장합니다.

2. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)는 강한 어려운 네거티브([`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives))에 특히 잘 반응합니다. 어려운 네거티브는 모델을 매우 엄격하게 만들어, 예를 들어 질문에 답하는 구절과 질문에 관련되기만 한 구절을 구별할 때 유용합니다.

    > 1.  어려운 네거티브만 사용하면 [모델이 더 쉬운 작업에서 예상외로 성능이 떨어질 수 있습니다](https://huggingface.co/papers/2411.11767). 이 경우 첫 단계 검색 시스템(예: [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델)의 상위 200개 결과를 재순위화한 것이 상위 100개를 재순위화한 것보다 실제로 더 나쁜 상위 10개 결과를 낼 수 있습니다. 어려운 네거티브와 함께 무작위 네거티브로 학습하면 이를 완화할 수 있습니다.

3. [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 과소평가하지 마세요. 순위 학습([`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.LambdaLoss), [`ListNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.ListNetLoss)) 손실이나 배치 내 네거티브([`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CachedMultipleNegativesRankingLoss), [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MultipleNegativesRankingLoss)) 손실보다 단순하지만 여전히 매우 강력한 선택지이며, 특히 [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 사용하면 데이터를 준비하기도 쉽습니다.


## 사용 중단된 학습 방식

Sentence Transformers v4.0 릴리스 이전에는 [`CrossEncoder.fit()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit) 메서드와 `InputExample`의 [`DataLoader`](https://pytorch.org/docs/stable/generated/torch.utils.data.DataLoader.html)로 모델을 학습했으며, 다음과 같은 모습이었습니다.

```python
from sentence_transformers import CrossEncoder, InputExample
from torch.utils.data import DataLoader

# Define the model. Either from scratch of by loading a pre-trained model
model = CrossEncoder("distilbert/distilbert-base-uncased")

# Define your train examples. You need more than just two examples...
train_examples = [
    InputExample(texts=["What are pandas?", "The giant panda ..."], label=1),
    InputExample(texts=["What's a panda?", "Mount Vesuvius is a ..."], label=0),
]

# Define your train dataset, the dataloader and the train loss
train_dataloader = DataLoader(train_examples, shuffle=True, batch_size=16)

# Tune the model
model.fit(train_dataloader=train_dataloader, epochs=1, warmup_steps=100)
```

v4.0 릴리스 이후에도 [`CrossEncoder.fit()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit)을 사용할 수 있지만 내부적으로 [`CrossEncoderTrainer`](https://www.sbert.net/docs/package_reference/cross_encoder/trainer.html#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)를 초기화합니다. [`CrossEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/cross_encoder/training_args.html#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)로 더 세밀하게 제어할 수 있으므로 Trainer를 직접 사용하는 것을 권장하지만, [`CrossEncoder.fit()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit)에 의존하는 기존 학습 스크립트도 계속 동작할 것입니다.

업데이트된 [`CrossEncoder.fit()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.fit)에 문제가 있다면 대신 [`CrossEncoder.old_fit()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.old_fit)을 호출해 이전과 똑같은 동작을 얻을 수도 있습니다. 다만 이 메서드는 앞으로 완전히 사용 중단될 예정입니다.


## SentenceTransformer 학습과의 비교

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델 학습은 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 학습과 매우 비슷하지만 몇 가지 주요 차이가 있습니다.

- [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 학습에서는 학습/평가 데이터세트의 열에 입력(예: 텍스트)의 리스트를 사용할 수 없습니다. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 학습에서는 한 열에 (크기가 가변적인) 텍스트 리스트를 사용할 수 **있습니다**. 예를 들어 [`ListNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.ListNetLoss) 클래스에는 이것이 필요합니다.

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 학습에 관한 자세한 내용은 [Sentence Transformer > 학습 개요](../sentence_transformer/training_overview.md) 문서를 참고하세요.


## 전체 과정 예제

처음부터 끝까지의 전체 학습 예제는 [리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-reranker) 블로그 글을 참고하세요. 이 문서에서 설명한 구성 요소를 실제 학습 작업에 적용한 다음, 만들어진 리랭커를 베이스 체크포인트와 다양한 크기의 다른 리랭커 모델에 대해 벤치마크합니다. 멀티모달 리랭커 학습에 관한 내용은 [멀티모달 임베딩과 리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers) 블로그 글에 일부 있습니다.
