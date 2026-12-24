<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/training_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습 개요

!!! tip

    AI 코딩 에이전트(Claude Code, Codex, Cursor, Gemini CLI 등)를 사용하시나요?

    ```bash
    hf skills add train-sentence-transformers [--claude] [--global]
    ```

    그런 다음 에이전트에게 원하는 작업에 맞게 ColBERT 방식의 다중 벡터 검색 모델을 파인튜닝해 달라고 요청하세요.


## 왜 파인튜닝하나요?

다중 벡터(후기 상호작용 또는 ColBERT 방식이라고도 함) 모델을 파인튜닝하면 특정 분야에서의 검색 성능이 크게 향상됩니다. 웹 검색, 법률 증거 개시, 코드 검색, 과학 문헌 검토 등은 어휘, 쿼리 방식, 관련성의 개념이 모두 다르기 때문입니다. 쿼리와 문서를 MaxSim으로 *토큰 단위로* 매칭하므로, 다중 벡터 모델은 단일 벡터 모델이 평균을 내며 잃어버리기 쉬운 세밀한 분야 신호를 포착하며, 일반적으로 많지 않은 양의 해당 분야 파인튜닝 데이터에도 매우 잘 반응합니다.

일반적인 실제 응용에 맞게 가져다 쓸 수 있는 학습 스크립트는 [**학습 예제**](training/examples.md)도 참고하세요.

## 학습 구성 요소

MultiVectorEncoder 모델 학습에는 4~6개의 구성 요소가 필요합니다.

- [**모델**](#model): 학습할 **모델**을 초기화하는 방법을 알아봅니다.
- [**데이터세트**](#dataset): 학습용 **데이터**를 준비하는 방법을 알아봅니다.
- [**손실 함수**](#loss-function): **손실** 함수를 준비하고 선택하는 방법을 알아봅니다.
- [**학습 인수**](#training-arguments): 어떤 **학습 인수**가 유용한지 알아봅니다.
- [**평가기**](#evaluator): 학습 중과 학습 후에 **평가**하는 방법을 알아봅니다.
- [**트레이너**](#trainer): **학습** 과정을 시작하는 방법을 알아봅니다.

!!! tip

    학습 모델이나 데이터세트를 내려받기 전에 `hf auth login`으로 로그인하는 것을 권장합니다. Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트에 접근할 수 있습니다. [로그인 안내](../installation.md#log-in-to-hugging-face)를 참고하세요.


## 모델

다중 벡터 모델은 일련의 [모듈](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html), [Multi-Vector Encoder 전용 모듈](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html), [사용자 정의 모듈](usage/custom_models.md)로 구성되어 유연성이 높습니다. 기존 다중 벡터 모델을 추가로 파인튜닝하려는 경우(예: [modules.json 파일](https://huggingface.co/lightonai/LateOn/blob/main/modules.json)이 있는 경우)에는 어떤 모듈이 사용되는지 신경 쓰지 않아도 됩니다.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("lightonai/LateOn")
```

반면 다른 체크포인트에서 또는 처음부터 학습하려는 경우에 사용할 수 있는 가장 일반적인 아키텍처는 다음과 같습니다.

=== "Text Late Interaction (ColBERT)"

    베이스 트랜스포머 모델에서 학습할 때는 전통적인 ColBERT 아키텍처가 기본값입니다. 문맥화된 토큰 임베딩을 생성하는 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer), 각 토큰을 다중 벡터 차원(전통적으로 128)으로 투영하는 토큰 수준 [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense), 토큰별 점수 계산 마스크를 계산하는 [`MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask), 토큰 수준 [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize)로 이루어집니다.

    !!! info "문서"

        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html)
        - [`sentence_transformers.base.modules.Dense`](https://www.sbert.net/docs/package_reference/base/modules.html)
        - [`sentence_transformers.multi_vector_encoder.modules.MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html)
        - [`sentence_transformers.sentence_transformer.modules.Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html)

    ```python
    from sentence_transformers import MultiVectorEncoder

    # Loading in fp32 is preferred for training if your memory can handle it
    model = MultiVectorEncoder("answerdotai/ModernBERT-base", model_kwargs={"torch_dtype": "float32"})
    # MultiVectorEncoder(
    #   (0): Transformer({'transformer_task': 'feature-extraction', 'modality_config': {'text': {'method': 'forward', 'method_output_name': 'last_hidden_state'}}, 'module_output_name': 'token_embeddings', 'architecture': 'ModernBertModel'})
    #   (1): Dense({'in_features': 768, 'out_features': 128, 'bias': False, 'activation_function': 'torch.nn.modules.linear.Identity', 'module_input_name': 'token_embeddings', 'module_output_name': 'token_embeddings'})
    #   (2): MultiVectorMask({'skiplist_words': [], 'skiplist_tasks': ['document'], 'keep_only_token_ids': None})
    #   (3): Normalize({'module_input_name': 'token_embeddings', 'module_output_name': 'token_embeddings'})
    # )
    ```

    새 투영은 무작위로 초기화되므로, 이 모델을 쓸모 있게 만들려면 먼저 학습해야 합니다.

    전통적인 ColBERT 토큰화 기법은 기본적으로 모두 꺼져 있습니다. `[MASK]` 쿼리 확장, `[Q]` / `[D]` 접두사 토큰, 문서 길이 상한, 구두점 스킵리스트가 모두 없습니다. 전통적인 ColBERT 방식을 그대로 재현하려면 명시적으로 설정하세요.

    ```python
    from torch import nn

    from sentence_transformers import MultiVectorEncoder
    from sentence_transformers.base.modules import Dense, Transformer
    from sentence_transformers.multi_vector_encoder.modules import MultiVectorMask
    from sentence_transformers.base.modules import Normalize
    import string

    transformer = Transformer(
        "answerdotai/ModernBERT-base",
        query_expansion={"strategy": "fixed", "length": 32},  # pad queries to 32 tokens with [MASK], truncate longer ones
        document_length=300,  # also truncate (not pad) documents to 300 tokens
        model_kwargs={"torch_dtype": "float32"},
    )
    dense = Dense(
        in_features=transformer.get_embedding_dimension(),
        out_features=128,
        bias=False,
        activation_function=nn.Identity(),
        module_input_name="token_embeddings",
    )
    mask = MultiVectorMask(skiplist_words=list(string.punctuation))  # exclude punctuation from document scoring
    normalize = Normalize(module_input_name="token_embeddings")

    model = MultiVectorEncoder(
        modules=[transformer, dense, mask, normalize],
        prompts={"query": "[Q] ", "document": "[D] "},
    )
    ```

    토큰별 특성 채널을 추가하는 방법을 비롯한 모듈 파이프라인에 관한 자세한 내용은 [사용자 정의 모델 만들기](usage/custom_models.md)를 참고하세요.

=== "Visual Document Retrieval"

    !!! tip

        멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

    ColPali 방식 모델은 텍스트 쿼리를 페이지 *이미지*와 매칭하므로, 검색할 때 OCR, 레이아웃 파싱, 청킹을 완전히 생략합니다. 이런 모델은 텍스트 모델과 똑같은 방법으로 만듭니다. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)에 멀티모달 임베딩 백본을 지정하면 새로 초기화된 토큰 수준 투영이 추가되며, 애초에 VLM을 ColPali와 ColQwen으로 만든 것이 바로 이 구성입니다.

    !!! info "문서"

        - [Qwen/Qwen3-VL-Embedding-2B](https://huggingface.co/Qwen/Qwen3-VL-Embedding-2B)
        - [`sentence_transformers.base.modules.Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html)
        - [`sentence_transformers.base.modules.Dense`](https://www.sbert.net/docs/package_reference/base/modules.html)
        - [`sentence_transformers.multi_vector_encoder.modules.MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html)
        - [시각적 문서 검색 모델](pretrained_models.md#visual-document-retrieval-models)

    ```python
    from sentence_transformers import MultiVectorEncoder

    model = MultiVectorEncoder(
        "Qwen/Qwen3-VL-Embedding-2B",
        model_kwargs={"torch_dtype": "bfloat16"},
        processor_kwargs={"min_pixels": 28 * 28, "max_pixels": 600 * 600},
    )

    print([type(module).__name__ for module in model])
    # ['Transformer', 'Dense', 'MultiVectorMask', 'Normalize']
    print(model.modalities)
    # ['text', 'image', 'video', 'message']
    ```

    이는 텍스트 백본이 만드는 것과 같은 네 모듈 스택이므로 모든 다중 벡터 설정이 똑같이 동작합니다. 투영은 무작위로 초기화되므로 모델을 쓸모 있게 만들려면 먼저 학습해야 합니다. 이미지 문서(PIL 이미지, 파일 경로, URL)는 텍스트 문서와 같은 `encode_document` 경로를 거치며, 위의 `processor_kwargs`는 페이지당 패치 예산을 제한합니다. 이것이 메모리와 인덱스 크기를 모두 조절하는 주된 수단입니다.

    옴니모달 백본도 똑같은 경로를 따르며 오디오까지 추가로 다룹니다.

    ```python
    model = MultiVectorEncoder(
        "LCO-Embedding/LCO-Embedding-Omni-3B-2605",
        model_kwargs={"torch_dtype": "bfloat16"},
        trust_remote_code=True,
    )

    print(model.modalities)
    # ['text', 'image', 'audio', 'video', 'message']
    ```

    이미 공개된 transformers 네이티브 `*ForRetrieval` 체크포인트(ColPali, ColQwen2, ColModernVBert)도 불러올 수 있습니다. `config.json`의 아키텍처로 감지되며, `transformer_task="retrieval"`을 지정한 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer)와 그 뒤의 [`MultiVectorMask`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask)로 불러옵니다. 투영과 정규화가 transformers 모델 안에 있으므로 [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense)와 [`Normalize`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Normalize)는 추가되지 않으며, 프로세서에 쿼리 접두사와 시각적 프롬프트가 내장되어 있습니다. 이 경로는 기존 체크포인트가 계속 동작하게 하려고 존재하므로, 새로 만드는 것에는 멀티모달 백본을 사용하세요. 불러오기에 관한 자세한 내용은 [Transformers 네이티브 검색기](usage/custom_models.md#transformers-native-retrievers-colpali-family)를 참고하세요.

    두 경로를 모두 다루는 스크립트는 [학습 예제 > 멀티모달](../../examples/multi_vector_encoder/training/multimodal/README.md)을 참고하세요.


## 데이터세트

[`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)는 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)(데이터세트 하나) 또는 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict) 인스턴스(데이터세트 여러 개, [다중 데이터세트 학습](#multi-dataset-training)도 참고)로 학습하고 평가합니다.

=== "Data on 🤗 Hugging Face Hub"

    [Hugging Face Datasets](https://huggingface.co/datasets)에서 데이터를 불러오려면 [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)를 사용하세요.

    !!! info "문서"

        - [Datasets, Hugging Face Hub에서 불러오기](https://huggingface.co/docs/datasets/main/en/loading#hugging-face-hub)
        - [`datasets.load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)
        - [sentence-transformers/msmarco-bm25](https://huggingface.co/datasets/sentence-transformers/msmarco-bm25)

    ```python
    from datasets import load_dataset

    train_dataset = load_dataset("sentence-transformers/msmarco-bm25", "triplet", split="train")

    print(train_dataset)
    """
    Dataset({
        features: ['query', 'positive', 'negative'],
        num_rows: 502931
    })
    """
    ```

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

    queries = []
    positives = []
    # Open a file, do preprocessing, filtering, cleaning, etc.
    # and append to the lists

    dataset = Dataset.from_dict({
        "query": queries,
        "positive": positives,
    })
    ```

    딕셔너리의 각 키는 만들어진 데이터세트의 열이 됩니다.


### 데이터세트 형식

데이터세트 형식이 손실 함수와 맞아야 합니다(또는 데이터세트 형식에 맞는 손실 함수를 선택해야 합니다). 데이터세트 형식이 손실 함수와 맞는지는 두 단계로 확인합니다.

1. [손실 개요](loss_overview.md) 표에 따라 손실 함수에 *레이블*이 필요하다면, 데이터세트에 **이름이 "label" 또는 "score"인 열**이 있어야 합니다. 이 열이 자동으로 레이블로 사용됩니다.
2. 이름이 "label"이나 "score"가 아닌 모든 열은 [손실 개요](loss_overview.md) 표에 따른 *입력*으로 간주됩니다. 나머지 열의 수는 선택한 손실의 유효한 입력 수와 일치해야 합니다. 이 열들의 이름은 **상관없고** **순서만 중요합니다**.

열의 순서가 올바르지 않다면 [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 데이터세트의 열 순서를 반드시 바꾸세요. 예를 들어 데이터세트의 열이 `["good_answer", "bad_answer", "question"]`이라면 이 데이터세트는 기술적으로 (anchor, positive, negative) 트리플렛이 필요한 손실과 함께 사용할 수 있지만, `good_answer` 열은 쿼리로, `bad_answer`는 포지티브 문서로, `question`은 네거티브 문서로 처리됩니다.

또한 데이터세트에 불필요한 열(예: sample_id, metadata, source, type)이 있다면 입력으로 사용되지 않도록 [`Dataset.remove_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.remove_columns)로 제거해야 합니다. [`Dataset.select_columns`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset.select_columns)로 원하는 열만 남길 수도 있습니다.

여기에 더해 다중 벡터에만 해당하는 규칙이 두 가지 있습니다.

- **지식 증류 형식**: 후보 문서마다 열 하나, 즉 `(query, document_1, ..., document_N, scores)`이며 `scores`는 행마다 N개의 교사 점수가 든 리스트입니다. 이는 `(query, positive, negative_1, ...)`와 같은 다중 열 규칙이며, [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss)가 위치를 기준으로 읽습니다. 별도의 텍스트 데이터세트와 함께 쿼리 / 문서 *ID*를 저장하는 KD 데이터세트(예: [lightonai/ms-marco-en-bge](https://huggingface.co/datasets/lightonai/ms-marco-en-bge))에는 [`resolve_ids()`](https://www.sbert.net/docs/package_reference/util/dataset.html#sentence_transformers.util.dataset.resolve_ids)로 ID를 즉석에서 해석할 수 있습니다. 이 함수는 저장된 ID 리스트를 번호가 붙은 문서 열로 확장합니다.
- **위치에 따른 쿼리 / 문서 할당**: 첫 번째 열은 *쿼리*로, 그 뒤의 모든 열은 *문서*로 임베딩됩니다. 이 기본 동작은 표준 `router_mapping` 학습 인수로 열 이름을 `"query"` 또는 `"document"`에 매핑해 열별로 재정의할 수 있습니다.


### 멀티모달 데이터세트

!!! tip

    멀티모달 모델에는 추가 의존성이 필요합니다. 예를 들어 이미지 지원은 `pip install -U "sentence-transformers[image]"`로 설치합니다. 모든 옵션은 [설치](../installation.md)를 참고하세요.

MultiVectorEncoder 데이터세트는 텍스트 열로 한정되지 않습니다. ColPali 방식 검색기나 멀티모달 백본([모델](#model) 절 참고)을 사용하면 문서 열에 PIL 이미지, 파일 경로, URL 형태의 이미지가 들어갈 수 있습니다. 위치에 따른 할당을 포함해 [데이터세트 형식](#dataset-format)의 규칙은 그대로 적용됩니다. 첫 번째 열은 쿼리로, 그 뒤의 모든 열은 문서로 임베딩되므로 이미지 열을 특별히 처리할 필요가 없습니다.

따라서 시각적 문서 검색 데이터세트는 텍스트 쿼리 열과 하나 이상의 페이지 이미지 열로 이루어질 뿐입니다.

```python
from datasets import load_dataset

train_dataset = load_dataset("tomaarsen/llamaindex-vdr-en-train-preprocessed", "train", split="train")
print(train_dataset)
"""
Dataset({
    features: ['query', 'image', 'negative_0', 'negative_1', 'negative_2', 'negative_3'],
    num_rows: 10000
})
"""

# Keep the query, the positive page and one hard negative page
train_dataset = train_dataset.select_columns(["query", "image", "negative_0"])
```

쿼리-페이지 쌍도 마찬가지로 잘 동작합니다. [training/multimodal/finetuning_colqwen2.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/training/multimodal/finetuning_colqwen2.py)는 [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)로 두 열짜리 `(query, image)` 데이터세트에서 사전 학습된 ColQwen2를 파인튜닝하며, 배치의 다른 페이지를 배치 내 네거티브로 활용합니다.

데이터 콜레이터가 모델의 `preprocess` 메서드를 통해 멀티모달 전처리를 자동으로 처리하므로 토큰화나 이미지 처리를 직접 할 필요가 없습니다. MaxSim은 모든 쿼리 토큰을 모든 이미지 패치 임베딩과 비교하므로 페이지 이미지 하나는 텍스트 문장 하나보다 훨씬 많은 벡터를 만든다는 점에 유의하세요. 이때 [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)를 사용하면 한 번에 몇 개의 샘플만 인코딩하면서도 유효 배치를 크게 유지할 수 있어 유용합니다. 전체 학습 스크립트는 [학습 예제 > 멀티모달](../../examples/multi_vector_encoder/training/multimodal/README.md)을 참고하세요.


## 손실 함수

손실 함수는 주어진 데이터 배치에서 모델의 성능이 얼마나 좋은지 수치화해, 옵티마이저가 더 유리한(즉, 더 낮은) 손실 값을 내도록 모델 가중치를 업데이트할 수 있게 합니다. 이것이 학습 과정의 핵심입니다.

아쉽게도 모든 사용 사례에 가장 잘 맞는 단 하나의 손실 함수는 없습니다. 어떤 손실 함수를 사용할지는 사용할 수 있는 데이터와 목표 작업에 크게 좌우됩니다. 어떤 데이터세트가 어떤 손실 함수에 유효한지는 [데이터세트 형식](#dataset-format)을 참고하세요. 선택지를 알아보는 데는 [손실 개요](loss_overview.md)가 가장 큰 도움이 됩니다.

대부분의 손실 함수는 다음과 같이 학습할 [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)와 몇 가지 선택적 매개변수만으로 초기화할 수 있습니다.

!!! info "문서"

    - [`sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)
    - [손실 API 레퍼런스](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html)
    - [손실 개요](loss_overview.md)

```python
from datasets import load_dataset
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.losses import MultiVectorMultipleNegativesRankingLoss

# Load a model to train/finetune
# Loading in fp32 is preferred for training if your memory can handle it
model = MultiVectorEncoder("answerdotai/ModernBERT-base", model_kwargs={"torch_dtype": "float32"})

# Initialize the loss: in-batch negatives, scored with MaxSim
loss = MultiVectorMultipleNegativesRankingLoss(model=model)

# Load an example training dataset that works with our loss function:
train_dataset = load_dataset("sentence-transformers/msmarco-bm25", "triplet", split="train")
print(train_dataset)
"""
Dataset({
    features: ['query', 'positive', 'negative'],
    num_rows: 502931
})
"""
```


## 학습 인수

[`MultiVectorEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/training_args.html#sentence_transformers.multi_vector_encoder.training_args.MultiVectorEncoderTrainingArguments) 클래스로 학습 성능에 영향을 주는 매개변수를 지정하고 추적/디버깅 매개변수를 정의할 수 있습니다. 선택 사항이지만 여러 유용한 인수를 실험해 보기를 강력히 권장합니다.


**학습 성능을 높이는 주요 학습 인수**


**학습 성능을 관찰하는 주요 학습 인수**


[`MultiVectorEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/training_args.html#sentence_transformers.multi_vector_encoder.training_args.MultiVectorEncoderTrainingArguments)를 초기화하는 예는 다음과 같습니다.


```python
args = MultiVectorEncoderTrainingArguments(
    # Required parameter:
    output_dir="models/multivector-ModernBERT-base-msmarco",
    # Optional training parameters:
    num_train_epochs=1,
    per_device_train_batch_size=32,
    per_device_eval_batch_size=32,
    learning_rate=3e-5,
    warmup_steps=0.05,
    fp16=False,  # Set to True if your GPU doesn't support BF16
    bf16=True,  # Set to True if you have a GPU that supports BF16
    batch_sampler=BatchSamplers.NO_DUPLICATES,  # losses that use "in-batch negatives" benefit from no duplicates
    # Optional tracking/debugging parameters:
    eval_strategy="steps",
    eval_steps=0.1,
    save_strategy="steps",
    save_steps=0.1,
    save_total_limit=2,
    logging_steps=0.01,
    run_name="multivector-ModernBERT-base-msmarco",  # Will be used in W&B if `wandb` is installed
)
```

## 평가기

학습 중 평가 손실을 얻기 위해 [`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)에 `eval_dataset`을 제공할 수 있지만, 학습 중에 더 구체적인 지표를 얻는 것도 유용할 수 있습니다. 이를 위해 평가기로 학습 전, 학습 중, 학습 후에 유용한 지표로 모델의 성능을 평가할 수 있습니다. `eval_dataset`과 평가기를 둘 다 사용하거나, 하나만 사용하거나, 둘 다 사용하지 않을 수 있습니다. 이들은 `eval_strategy`와 `eval_steps` [학습 인수](#training-arguments)에 따라 평가합니다. [분산 데이터 병렬(DDP) 학습](../sentence_transformer/training/distributed.md) 중에는 트레이너가 평가기의 추론을 학습 프로세스 전체에 자동으로 분배합니다.

Multi-Vector Encoder 모델용으로 Sentence Transformers에 구현되어 있는 평가기는 다음과 같습니다.

| 평가기 | 필요한 데이터 |
|---|---|
| [`MultiVectorInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorInformationRetrievalEvaluator) | 쿼리(qid => question), 말뭉치(cid => document), 관련 문서(qid => set[cid]). |
| [`MultiVectorNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator) | 데이터가 필요하지 않음. |
| [`MultiVectorTripletEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorTripletEvaluator) | (anchor, positive, negative) 트리플렛. |
| [`MultiVectorRerankingEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorRerankingEvaluator) | `{'query': '...', 'positive': [...], 'negative': [...]}` 딕셔너리의 리스트. |
| [`MultiVectorDistillationEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorDistillationEvaluator) | 후보 문서와 교사 점수가 있는 쿼리. |

또한 여러 평가기를 [`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)에 전달할 수 있는 하나의 평가기로 결합하려면 [`SequentialEvaluator`](https://www.sbert.net/docs/package_reference/base/evaluation.html#sentence_transformers.base.evaluation.SequentialEvaluator)를 사용해야 합니다.

이런 평가기를 직접 준비하는 데 필요한 평가 데이터가 없어도, 일반적인 벤치마크에서 모델의 성능이 얼마나 좋은지 추적하고 싶을 때가 있습니다. 이런 경우 Hugging Face의 데이터로 다음 평가기를 사용할 수 있습니다.

=== "MultiVectorNanoBEIREvaluator"

    !!! info "문서"

        - [`sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html)

    ```python
    from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator

    # Initialize the evaluator. Unlike most other evaluators, this one loads the relevant datasets
    # directly from Hugging Face, so there's no mandatory arguments
    dev_evaluator = MultiVectorNanoBEIREvaluator()
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

=== "MultiVectorTripletEvaluator with MS MARCO"

    !!! info "문서"

        - [sentence-transformers/msmarco-bm25](https://huggingface.co/datasets/sentence-transformers/msmarco-bm25)
        - [`sentence_transformers.multi_vector_encoder.evaluation.MultiVectorTripletEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html)

    ```python
    from datasets import load_dataset
    from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorTripletEvaluator

    # Load triplets from the MS MARCO dataset (https://huggingface.co/datasets/sentence-transformers/msmarco-bm25)
    max_samples = 1000
    eval_dataset = load_dataset("sentence-transformers/msmarco-bm25", "triplet", split=f"train[:{max_samples}]")

    # Initialize the evaluator
    dev_evaluator = MultiVectorTripletEvaluator(
        anchors=eval_dataset["query"],
        positives=eval_dataset["positive"],
        negatives=eval_dataset["negative"],
        name="msmarco-dev",
    )
    # You can run evaluation like so:
    # results = dev_evaluator(model)
    ```

!!! tip

    작은 `eval_steps`로 학습 중에 자주 평가한다면 평가 오버헤드를 줄이도록 아주 작은 `eval_dataset`을 사용하는 것을 고려하세요. 평가 세트의 크기가 걱정된다면 90-1-9 비율의 학습-평가-테스트 분할로 균형을 맞춰, 최종 평가에 쓸 적당한 크기의 테스트 세트를 남겨 둘 수 있습니다. 학습 후에는 `trainer.evaluate(test_dataset)`으로 테스트 손실을 구하거나, 테스트용 평가기를 초기화하고 `test_evaluator(model)`로 자세한 테스트 지표를 구해 모델의 성능을 평가할 수 있습니다.

    학습 후 모델을 저장하기 전에 평가하면, 자동으로 생성되는 모델 카드에도 테스트 결과가 포함됩니다.


## 트레이너

[`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)는 앞의 모든 구성 요소가 합쳐지는 곳입니다. 트레이너에 모델, 학습 인수(선택 사항), 학습 데이터세트, 평가 데이터세트(선택 사항), 손실 함수, 평가기(선택 사항)를 지정하기만 하면 학습을 시작할 수 있습니다. 이 모든 구성 요소가 합쳐진 스크립트를 살펴보겠습니다.

=== "Contrastive (in-batch negatives)"

    !!! info "문서"

        1. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)

        2. [`MultiVectorEncoderModelCardData`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model_card.MultiVectorEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)

        5. [`MultiVectorEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/training_args.html#sentence_transformers.multi_vector_encoder.training_args.MultiVectorEncoderTrainingArguments)

        6. [`MultiVectorNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator)

        7. [`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)

        8. [`MultiVectorEncoder.save_pretrained()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.save_pretrained)

        9. [`MultiVectorEncoder.push_to_hub()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.push_to_hub)

        - [학습 예제](training/examples.md)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging

    from datasets import load_dataset

    from sentence_transformers import (
        MultiVectorEncoder,
        MultiVectorEncoderModelCardData,
        MultiVectorEncoderTrainer,
        MultiVectorEncoderTrainingArguments,
    )
    from sentence_transformers.base.sampler import BatchSamplers
    from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator
    from sentence_transformers.multi_vector_encoder.losses import MultiVectorMultipleNegativesRankingLoss

    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

    # 1. Load a model to finetune with 2. (Optional) model card data
    # Loading in fp32 is preferred for training if your memory can handle it
    model = MultiVectorEncoder(
        "answerdotai/ModernBERT-base",
        model_card_data=MultiVectorEncoderModelCardData(
            language="en",
            license="apache-2.0",
            model_name="ColBERT ModernBERT-base trained on MS MARCO triplets",
        ),
        model_kwargs={"torch_dtype": "float32"},
    )

    # 3. Load a dataset to finetune on
    full_dataset = load_dataset("sentence-transformers/msmarco-bm25", "triplet", split="train").select(range(51_000))
    dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
    train_dataset = dataset_dict["train"]
    eval_dataset = dataset_dict["test"]

    # 4. Define a loss function: in-batch negatives, scored with MaxSim
    loss = MultiVectorMultipleNegativesRankingLoss(model=model)

    # 5. (Optional) Specify training arguments
    run_name = "multivector-ModernBERT-base-msmarco"
    args = MultiVectorEncoderTrainingArguments(
        # Required parameter:
        output_dir=f"models/{run_name}",
        # Optional training parameters:
        num_train_epochs=1,
        per_device_train_batch_size=32,
        per_device_eval_batch_size=32,
        learning_rate=3e-5,
        warmup_steps=0.05,
        fp16=False,  # Set to True if your GPU doesn't support BF16
        bf16=True,  # Set to True if you have a GPU that supports BF16
        batch_sampler=BatchSamplers.NO_DUPLICATES,  # MultipleNegativesRankingLoss benefits from no duplicate samples in a batch
        load_best_model_at_end=True,
        metric_for_best_model="eval_NanoBEIR_mean_maxsim_ndcg@10",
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
    dev_evaluator = MultiVectorNanoBEIREvaluator(dataset_names=["msmarco", "nq", "fiqa2018"], batch_size=32)
    dev_evaluator(model)

    # 7. Create a trainer & train
    trainer = MultiVectorEncoderTrainer(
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

=== "Knowledge Distillation"

    가장 강력한 후기 상호작용 모델은 원시 쌍이나 트리플렛이 아니라, 쿼리당 N개의 후보 문서에 대한 강력한 교사(예: [Cross Encoder](../cross_encoder/usage/usage.md))의 순위를 증류해 학습합니다. [lightonai/ms-marco-en-bge](https://huggingface.co/datasets/lightonai/ms-marco-en-bge)가 바로 그것을 제공합니다. 쿼리별 후보 문서 ID와 교사 점수가 들어 있으며, [`resolve_ids()`](https://www.sbert.net/docs/package_reference/util/dataset.html#sentence_transformers.util.dataset.resolve_ids)가 ID를 즉석에서 텍스트로 해석합니다.

    LateOn 방식의 병목 투영 헤드로 모델을 구성하는 것까지 포함한 전체 지식 증류 실행은 [training_kd.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/training/msmarco/training_kd.py)를 참고하세요.

    !!! info "문서"

        1. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)

        2. [`MultiVectorEncoderModelCardData`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model_card.MultiVectorEncoderModelCardData)

        3. [`load_dataset()`](https://huggingface.co/docs/datasets/main/en/package_reference/loading_methods#datasets.load_dataset)

        4. [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss)

        5. [`MultiVectorEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/training_args.html#sentence_transformers.multi_vector_encoder.training_args.MultiVectorEncoderTrainingArguments)

        6. [`MultiVectorNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator)

        7. [`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)

        8. [`MultiVectorEncoder.save_pretrained()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.save_pretrained)

        9. [`MultiVectorEncoder.push_to_hub()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.push_to_hub)

        - [학습 예제](training/examples.md)

        학습한 모델을 `push_to_hub()`로 업로드하려면 대상 저장소에 대한 쓰기 권한이 있는 자격 증명으로 [Hugging Face에 로그인](../installation.md#log-in-to-hugging-face)하세요.

    ```python
    import logging

    from datasets import load_dataset

    from sentence_transformers import (
        MultiVectorEncoder,
        MultiVectorEncoderModelCardData,
        MultiVectorEncoderTrainer,
        MultiVectorEncoderTrainingArguments,
    )
    from sentence_transformers.util import resolve_ids
    from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator
    from sentence_transformers.multi_vector_encoder.losses import MultiVectorDistillKLDivLoss

    logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

    max_list_length = 32  # Number of candidate documents (1 positive + negatives) scored per query
    train_batch_size = 4  # Each batch holds train_batch_size * max_list_length documents, so keep it small

    # 1. Load a model to finetune with 2. (Optional) model card data
    # Loading in fp32 is preferred for training if your memory can handle it
    model = MultiVectorEncoder(
        "answerdotai/ModernBERT-base",
        model_card_data=MultiVectorEncoderModelCardData(
            language="en",
            license="apache-2.0",
            model_name="ColBERT ModernBERT-base distilled from BGE on MS MARCO",
        ),
        model_kwargs={"torch_dtype": "float32"},
    )

    # 3. Load the KD dataset: per-query candidate ids + teacher scores, with separate text datasets
    train_dataset = load_dataset("lightonai/ms-marco-en-bge", "train", split="train").select(range(20_000))
    queries = load_dataset("lightonai/ms-marco-en-bge", "queries", split="train")
    documents = load_dataset("lightonai/ms-marco-en-bge", "documents", split="train")

    # resolve_ids resolves query_id -> query text and document_ids -> document texts on the fly.
    train_dataset.set_transform(
        resolve_ids({"query_id": queries, "document_ids": documents}, max_list_length=max_list_length)
    )

    # 4. Define a loss function: KL divergence between the teacher and student score distributions
    loss = MultiVectorDistillKLDivLoss(model=model)

    # 5. (Optional) Specify training arguments
    run_name = "multivector-ModernBERT-base-msmarco-kd"
    args = MultiVectorEncoderTrainingArguments(
        # Required parameter:
        output_dir=f"models/{run_name}",
        # Optional training parameters:
        num_train_epochs=1,
        per_device_train_batch_size=train_batch_size,
        per_device_eval_batch_size=train_batch_size,
        learning_rate=3e-5,
        warmup_steps=0.05,
        fp16=False,  # Set to True if your GPU doesn't support BF16
        bf16=True,  # Set to True if you have a GPU that supports BF16
        load_best_model_at_end=True,
        metric_for_best_model="eval_NanoBEIR_mean_maxsim_ndcg@10",
        # Optional tracking/debugging parameters:
        eval_strategy="steps",  # The NanoBEIR evaluator runs on its own datasets, so no eval_dataset is needed
        eval_steps=0.1,
        save_strategy="steps",
        save_steps=0.1,
        save_total_limit=2,
        logging_steps=0.01,
        run_name=run_name,  # Will be used in W&B if `wandb` is installed
    )

    # 6. (Optional) Create an evaluator & evaluate the base model
    dev_evaluator = MultiVectorNanoBEIREvaluator(dataset_names=["msmarco", "nq", "fiqa2018"], batch_size=train_batch_size)
    dev_evaluator(model)

    # 7. Create a trainer & train
    trainer = MultiVectorEncoderTrainer(
        model=model,
        args=args,
        train_dataset=train_dataset,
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

이 Multi-Vector Encoder 트레이너는 다음과 같은 여러 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 서브클래스를 통합해 지원합니다.

- [`WandbCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.WandbCallback): `wandb`가 설치되어 있으면 학습 지표를 W&B에 자동으로 기록합니다.

- [`TensorBoardCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.TensorBoardCallback): `tensorboard`에 접근할 수 있으면 학습 지표를 TensorBoard에 기록합니다.

- [`CodeCarbonCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.CodeCarbonCallback): `codecarbon`이 설치되어 있으면 학습 중 모델의 탄소 배출량을 추적합니다.
    - 참고: 이 탄소 배출량은 자동으로 생성되는 모델 카드에 포함됩니다.

통합된 콜백과 자신만의 콜백을 작성하는 방법에 관한 자세한 내용은 Transformers [콜백](https://huggingface.co/docs/transformers/main/en/main_classes/callback) 문서를 참고하세요.


## 다중 데이터세트 학습

최고 성능의 모델은 여러 데이터세트를 한꺼번에 사용해 학습합니다. 보통은 데이터세트마다 형식이 달라 상당히 까다롭습니다. 그러나 [`MultiVectorEncoderTrainer`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/trainer.html#sentence_transformers.multi_vector_encoder.trainer.MultiVectorEncoderTrainer)는 각 데이터세트를 같은 형식으로 변환하지 않고도 여러 데이터세트로 학습할 수 있습니다. 데이터세트마다 다른 손실 함수를 적용할 수도 있습니다. 여러 데이터세트로 학습하는 단계는 다음과 같습니다.

- `train_dataset`(그리고 선택적으로 `eval_dataset`)으로 [`Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset) 인스턴스의 딕셔너리(또는 [`DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict))를 사용합니다.
- (선택 사항) 데이터세트 이름을 손실에 매핑하는 손실 함수 딕셔너리를 사용합니다. 데이터세트마다 다른 손실 함수를 사용하려는 경우에만 필요합니다.

각 학습/평가 배치에는 데이터세트 중 하나의 샘플만 들어갑니다. 여러 데이터세트에서 배치를 샘플링하는 순서는 [`MultiDatasetBatchSamplers`](https://www.sbert.net/docs/package_reference/base/sampler.html#sentence_transformers.base.sampler.MultiDatasetBatchSamplers) 열거형으로 정의하며, `multi_dataset_batch_sampler`를 통해 [`MultiVectorEncoderTrainingArguments`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/training_args.html#sentence_transformers.multi_vector_encoder.training_args.MultiVectorEncoderTrainingArguments)에 전달할 수 있습니다. 유효한 옵션은 다음과 같습니다.

- `MultiDatasetBatchSamplers.ROUND_ROBIN`: 데이터세트 하나가 소진될 때까지 각 데이터세트에서 라운드 로빈 방식으로 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되지 않을 수 있지만, 각 데이터세트에서 똑같이 샘플링합니다.
- `MultiDatasetBatchSamplers.PROPORTIONAL`(기본값): 각 데이터세트에서 크기에 비례해 샘플링합니다. 이 전략에서는 각 데이터세트의 모든 샘플이 사용되며, 큰 데이터세트에서 더 자주 샘플링합니다.


## 학습 팁

Multi-Vector Encoder 모델에는 학습할 때 알아 두어야 할 특성이 몇 가지 있습니다.

1. 대조 손실의 기본값은 PyLate와 같은 `scale=1.0`(즉, `temperature=1.0`)이며, 밀집 모델용 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)의 기본값 `scale=20.0`과 다릅니다. 20.0은 *유계인* 코사인 유사도(`[-1, 1]`)를 증폭하기 위한 값이지만, MaxSim은 쿼리 토큰 유사도의 *유계가 아닌* 합(범위 `~[0, num_query_tokens]`)이므로 증폭이 필요하지 않습니다. 밀집 모델용 손실이 내적 유사도에 `scale=1`을 권장하는 것과 정확히 같은 이유입니다. 여기서 `scale`을 크게 하면 소프트맥스가 포화되어 기울기가 사라집니다.
2. 가장 강력한 후기 상호작용 모델은 텍스트 쌍이나 트리플렛으로 직접 학습하는 대신, 거의 예외 없이 [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss)를 사용해 더 강력한 교사 모델에서 n-way 지식 증류로 학습합니다. [트레이너](#trainer) 아래의 Knowledge Distillation 탭을 참고하세요.
3. 배치 내 네거티브 손실은 배치 크기가 클수록 큰 이점을 얻습니다. GPU 메모리가 병목이라면 [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)가 [GradCache](https://huggingface.co/papers/2101.06983)를 통해 약간의 속도 손실만으로 훨씬 큰 유효 배치 크기를 달성합니다.
4. 베이스 트랜스포머에서 새로 만든 모델은 전통적인 ColBERT 토큰화 기법(`[MASK]` 쿼리 확장, `[Q]` / `[D]` 접두사, 문서 길이 상한, 구두점 스킵리스트) 없이 시작합니다. 이들은 명시적으로 설정할 가치가 있습니다. 특히 쿼리 확장과 접두사 토큰은 공개된 체크포인트 대부분이 사용하는 전통적인 방식의 일부입니다. 전체 기본값과 각각을 변경하는 방법은 [사용자 정의 모델 만들기](usage/custom_models.md)를 참고하세요.
5. 다중 벡터 모델은 MaxSim으로 평가하며(학습 중 점수 계산도 마찬가지), 쿼리 토큰별 점수 기여도를 살펴볼 수 있습니다. 이미지 문서의 유사도 맵과 히트맵은 [해석 가능성 유틸리티](https://www.sbert.net/docs/package_reference/multi_vector_encoder/interpretability.html)를 참고하세요.


## SentenceTransformer 학습과의 비교

[`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델 학습은 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 학습과 매우 비슷하지만 몇 가지 주요 차이가 있습니다.

- [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 학습에서는 `router_mapping` 학습 인수로 지정한 경우에만 열이 특정 작업으로 인코딩됩니다. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 학습에서는 기본적으로 위치에 따라 할당됩니다. 열 이름과 관계없이 첫 번째 열은 `"query"`로, 그 뒤의 모든 열은 `"document"`로 인코딩됩니다. 이 경우에도 `router_mapping`으로 열별로 재정의할 수 있습니다.
- [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델은 입력마다 임베딩 하나를 생성하지만 [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델은 토큰마다 임베딩 하나를 생성합니다. 따라서 쌍의 점수를 코사인 유사도가 아니라 MaxSim으로 계산하며, 이 때문에 대조 손실의 기본값이 `scale=20.0`이 아니라 `scale=1.0`입니다. [학습 팁](#training-tips)을 참고하세요.
- 다중 벡터 모델에는 밀집 모델에 대응하는 것이 없는 토큰화 설정이 있습니다. `[MASK]` 쿼리 확장, `[Q]` / `[D]` 접두사 토큰, 별도의 문서 길이 상한, 구두점 스킵리스트입니다. [사용자 정의 모델 만들기](usage/custom_models.md)를 참고하세요.

[`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델 학습에 관한 자세한 내용은 [Sentence Transformer > 학습 개요](../sentence_transformer/training_overview.md) 문서를 참고하세요.


## 전체 과정 예제

처음부터 끝까지의 전체 학습 예제는 [다중 벡터 임베딩 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multi-vector-encoder) 블로그 글을 참고하세요. 이 문서에서 설명한 구성 요소를 실제 학습 작업에 적용합니다.
