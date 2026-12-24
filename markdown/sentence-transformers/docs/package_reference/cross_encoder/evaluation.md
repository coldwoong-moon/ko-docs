<!-- 원문: https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

CrossEncoder에는 `sentence_transformers.cross_encoder.evaluation`에 자체 평가 클래스가 있습니다.

## CrossEncoderRerankingEvaluator


### `CrossEncoderRerankingEvaluator` {#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator}

```python
class sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator(
    samples: list[dict[str, str | list[str]]],
    at_k: int = 10,
    always_rerank_positives: bool = True,
    name: str = '',
    prompt_name: str | None = None,
    batch_size: int = 64,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    mrr_at_k: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 재순위화(re-ranking) 작업에 대해 CrossEncoder 모델을 평가합니다.

쿼리와 문서 리스트가 주어지면, 가능한 모든 문서에 대해 점수 [query, doc_i]를 계산하고 내림차순으로 정렬합니다. 그런 다음 순위의 품질을 측정하기 위해 `MRR@10`, `NDCG@10`, `MAP`를 계산합니다.

평가기는 샘플의 리스트를 기대합니다. 각 샘플은 필수 키 "query"와 "positive", 그리고 "negative" 또는 "documents" 키가 있는 딕셔너리입니다. "query"는 검색 쿼리이고, "positive"는 관련 문서의 리스트이며, "negative"는 관련 없는 문서의 리스트입니다. 또는 "documents" 키를 사용해 포지티브 문서를 포함한 모든 문서의 리스트를 제공할 수 있습니다. 이 경우 평가기는 리스트가 이미 유사도순으로 순위가 매겨져 가장 비슷한 문서가 먼저 온다고 가정하고, 재순위화 성능과 재순위화 전의 성능을 모두 보고합니다. 이는 1단계 검색(예: SentenceTransformer 모델) 위에서 재순위화가 얼마나 개선되는지 측정하는 데 유용할 수 있습니다.

모든 포지티브 문서가 순위에 포함되므로 기본적으로 최고 점수는 1.0입니다. `negative` 대신 `documents`가 있는 샘플, 즉 포지티브 문서를 포함한 모든 문서의 순위 리스트를 `always_rerank_positives=False`와 함께 사용하면 이 동작을 끌 수 있습니다. `always_rerank_positives=False`는 `negative` 대신 `documents`를 사용할 때만 작동합니다. MAP와 NDCG는 `documents`에 없는 것을 포함해 알려진 모든 포지티브를 사용해 정규화합니다.

**매개변수**

- **`samples`** (`list`): 딕셔너리의 리스트입니다. 각 딕셔너리는 샘플 하나를 나타내며 다음 키를 가집니다.

    - 'query'(필수): 검색 쿼리입니다.
    - 'positive'(필수): 포지티브(관련) 문서의 리스트입니다.
    - 'negative'(선택): 네거티브(관련 없는) 문서의 리스트입니다. 'documents'와 함께 사용할 수 없습니다.
    - 'documents'(선택): 포지티브 문서를 포함한 모든 문서의 리스트입니다. 이 리스트는 유사도순으로 순위가 매겨져 가장 비슷한 문서가 먼저 온다고 가정합니다. 'negative'와 함께 사용할 수 없습니다.

- **`at_k`** (`int, optional`): 평가할 때 각 쿼리와 가장 비슷한 상위 k개 문서만 고려합니다. 기본값은 10입니다.
- **`always_rerank_positives`** (`bool`): True이면 항상 모든 포지티브를 포함해 평가합니다. False이면 이미 documents 리스트에 있는 포지티브만 포함합니다. `samples`에 `documents` 대신 `negative`가 있으면 항상 True로 설정하세요. `documents`를 사용할 때는 True로 설정하면 더 유용한 평가 신호를 얻고, False로 설정하면 더 현실적인 평가가 됩니다. 기본값은 True입니다.
- **`name`** (`str, optional`): 로깅, CSV 저장, 모델 카드에 사용하는 평가기의 이름입니다. 기본값은 ""입니다.
- **`prompt_name`** (`str, optional`): `model.predict()`를 호출할 때 사용할 프롬프트의 이름입니다. 모델의 `prompts` 딕셔너리에 있는 키여야 합니다. 기본값은 None입니다.
- **`batch_size`** (`int`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 64입니다.
- **`show_progress_bar`** (`bool`): 임베딩을 계산할 때 진행 표시줄을 표시합니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`mrr_at_k`** (`Optional[int], optional`): 사용 중단된 매개변수입니다. 대신 `at_k`를 사용하세요. 기본값은 None입니다.

**예제**

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.evaluation import CrossEncoderRerankingEvaluator
from datasets import load_dataset

# Load a model
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

# Load a dataset with queries, positives, and negatives
eval_dataset = load_dataset("microsoft/ms_marco", "v1.1", split="validation")

samples = [
    {
        "query": sample["query"],
        "positive": [text for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"]) if is_selected],
        "documents": sample["passages"]["passage_text"],
        # or
        # "negative": [text for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"]) if not is_selected],
    }
    for sample in eval_dataset
]

# Initialize the evaluator
reranking_evaluator = CrossEncoderRerankingEvaluator(
    samples=samples,
    name="ms-marco-dev",
    show_progress_bar=True,
)
results = reranking_evaluator(model)
'''
CrossEncoderRerankingEvaluator: Evaluating the model on the ms-marco-dev dataset:
Queries: 10047    Positives: Min 0.0, Mean 1.1, Max 5.0   Negatives: Min 1.0, Mean 7.1, Max 10.0
         Base  -> Reranked
MAP:     34.03 -> 62.36
MRR@10:  34.67 -> 62.97
NDCG@10: 49.05 -> 71.05
'''
print(reranking_evaluator.primary_metric)
# => ms-marco-dev_ndcg@10
print(results[reranking_evaluator.primary_metric])
# => 0.7104656857184184
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/evaluation/reranking.py#L19-L333)


## CrossEncoderNanoBEIREvaluator


### `CrossEncoderNanoBEIREvaluator` {#sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator}

```python
class sentence_transformers.cross_encoder.evaluation.CrossEncoderNanoBEIREvaluator(
    dataset_names: list[DatasetNameType | str] | None = None,
    dataset_id: str = 'sentence-transformers/NanoBEIR-en',
    rerank_k: int = 100,
    at_k: int = 10,
    always_rerank_positives: bool = True,
    prompt_name: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    aggregate_fn: Callable[[list[float]], float] = np.mean,
    aggregate_key: str = 'mean',
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 정보 검색(Information Retrieval) 데이터세트의 NanoBEIR 컬렉션으로 CrossEncoder 모델을 평가합니다.

이 컬렉션은 BEIR 컬렉션을 기반으로 하지만 크기가 훨씬 작은 데이터세트 모음이므로, 전체 평가를 진행하기 전에 모델의 검색 성능을 빠르게 평가하는 데 사용할 수 있습니다. 데이터세트는 Hugging Face의 [NanoBEIR 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)에서 사용할 수 있습니다. 이 평가기는 각 데이터세트와 평균에 대해 [`CrossEncoderRerankingEvaluator`](#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)와 같은 지표(즉 MRR@k, nDCG@k, MAP)를 반환합니다.

평가기는 각 쿼리에 대해 모든 문서를 재순위화하는 대신 BM25 순위에서 `rerank_k`개 문서만 재순위화합니다. 로깅을 INFO로 설정하면 평가기는 각 데이터세트의 MAP, MRR@k, nDCG@k와 전체 데이터세트의 평균을 출력합니다.

모든 포지티브 문서가 순위에 포함되므로 기본적으로 최고 점수는 1.0입니다. `always_rerank_positives=False`로 설정하면 이 동작을 끌 수 있으며, 이때 최고 점수는 BM25가 상위 `rerank_k`개 문서 안에 올린 포지티브 문서의 수로 제한됩니다.

!!! note

    이 평가기는 `NanoBEIR_R{rerank_k}_{aggregate_key}_{metric}` 형식의 키를 사용해 결과를 출력합니다. 여기서 `metric`은 `map`, `mrr@{at_k}`, `ndcg@{at_k}` 중 하나이고, `rerank_k`, `aggregate_key`, `at_k`는 평가기의 매개변수입니다. 주 지표는 `ndcg@{at_k}`입니다. 기본적으로 주 지표의 이름은 `NanoBEIR_R100_mean_ndcg@10`입니다.

    각 데이터세트의 결과에 대한 키는 `Nano{dataset_name}_R{rerank_k}_{metric}` 형식이며, 예를 들면 `NanoMSMARCO_R100_mrr@10`입니다.

    이 키들을 [`CrossEncoderTrainingArguments`](training_args.md#sentence_transformers.cross_encoder.training_args.CrossEncoderTrainingArguments)에서 `load_best_model_at_end=True`와 함께 `metric_for_best_model`로 사용하면, 관심 있는 특정 지표를 기준으로 최고의 모델을 자동으로 불러올 수 있습니다.

!!! warning

    `dataset_names`를 직접 지정하지 않으면 평가기는 `arguana`와 `touche2020` 데이터세트를 제외합니다. 이들의 논증 검색(Argument Retrieval) 작업이 다른 데이터세트와 의미 있게 다르기 때문입니다. 이는 기본적으로 모든 데이터세트를 포함하는 [`NanoBEIREvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator) 및 [`SparseNanoBEIREvaluator`](../sparse_encoder/evaluation.md#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator)와 다릅니다.

**매개변수**

- **`dataset_names`** (`List[str]`): 평가할 데이터세트의 짧은 이름입니다(예: "climatefever", "msmarco"). 지정하지 않으면 arguana와 touche2020을 제외한 미리 정의된 모든 NanoBEIR 데이터세트를 사용합니다. 사용할 수 있는 데이터세트의 전체 목록은 "climatefever", "dbpedia", "fever", "fiqa2018", "hotpotqa", "msmarco", "nfcorpus", "nq", "quoraretrieval", "scidocs", "arguana", "scifact", "touche2020"입니다.
- **`dataset_id`** (`str`): 데이터세트를 불러올 HuggingFace 데이터세트 ID입니다. 기본값은 "sentence-transformers/NanoBEIR-en"입니다. 데이터세트에는 각 NanoBEIR 데이터세트에 대한 "corpus", "queries", "qrels", "bm25" 서브셋이 있어야 하며, `Nano{DatasetName}`이라는 이름의 분할(예: `NanoMSMARCO` 또는 `NanoNFCorpus`)에 저장되어 있어야 합니다.
- **`rerank_k`** (`int`): BM25 순위에서 재순위화할 문서 수입니다. 기본값은 100입니다.
- **`at_k`** (`int, optional`): 평가할 때 각 쿼리와 가장 비슷한 상위 k개 문서만 고려합니다. 기본값은 10입니다.
- **`always_rerank_positives`** (`bool`): True이면 항상 모든 포지티브를 포함해 평가합니다. False이면 이미 documents 리스트에 있는 포지티브만 포함합니다. `samples`에 `documents` 대신 `negative`가 있으면 항상 True로 설정하세요. `documents`를 사용할 때는 True로 설정하면 더 유용한 평가 신호를 얻고, False로 설정하면 더 현실적인 평가가 됩니다. 기본값은 True입니다.
- **`prompt_name`** (`str, optional`): `model.predict()`를 호출할 때 사용할 프롬프트의 이름입니다. 모델의 `prompts` 딕셔너리에 있는 키여야 합니다. 기본값은 None입니다.
- **`batch_size`** (`int`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 64입니다.
- **`show_progress_bar`** (`bool`): 임베딩을 계산할 때 진행 표시줄을 표시합니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`aggregate_fn`** (`Callable[[list[float]], float]`): 점수를 집계하는 함수입니다. 기본값은 np.mean입니다.
- **`aggregate_key`** (`str`): 집계된 점수에 사용할 키입니다. 기본값은 "mean"입니다.

!!! tip

    여러 언어에 사용할 수 있는 유효한 NanoBEIR `dataset_id` 옵션은 [Hugging Face의 NanoBEIR 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)을 참고하세요. 재순위화 평가가 작동하려면 데이터세트에 BM25 순위가 담긴 "bm25" 서브셋이 있어야 합니다.

**예제**

```python
from sentence_transformers.cross_encoder import CrossEncoder
from sentence_transformers.cross_encoder.evaluation import CrossEncoderNanoBEIREvaluator
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(message)s")

# Load a model
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

# Load & run the evaluator
dataset_names = ["msmarco", "nfcorpus", "nq"]
evaluator = CrossEncoderNanoBEIREvaluator(dataset_names)
results = evaluator(model)
'''
NanoBEIR Evaluation of the model on ['msmarco', 'nfcorpus', 'nq'] dataset:
Evaluating NanoMSMARCO
CrossEncoderRerankingEvaluator: Evaluating the model on the NanoMSMARCO dataset:
         Base  -> Reranked
MAP:     48.96 -> 60.35
MRR@10:  47.75 -> 59.63
NDCG@10: 54.04 -> 66.86

Evaluating NanoNFCorpus
CrossEncoderRerankingEvaluator: Evaluating the model on the NanoNFCorpus dataset:
Queries: 50   Positives: Min 1.0, Mean 50.4, Max 463.0        Negatives: Min 54.0, Mean 92.8, Max 100.0
         Base  -> Reranked
MAP:     12.40 -> 34.61
MRR@10:  49.98 -> 58.85
NDCG@10: 32.50 -> 39.30

Evaluating NanoNQ
CrossEncoderRerankingEvaluator: Evaluating the model on the NanoNQ dataset:
Queries: 50   Positives: Min 1.0, Mean 1.1, Max 2.0   Negatives: Min 98.0, Mean 99.0, Max 100.0
         Base  -> Reranked
MAP:     41.96 -> 70.98
MRR@10:  42.67 -> 73.55
NDCG@10: 50.06 -> 75.99

CrossEncoderNanoBEIREvaluator: Aggregated Results:
         Base  -> Reranked
MAP:     34.44 -> 55.31
MRR@10:  46.80 -> 64.01
NDCG@10: 45.54 -> 60.72
'''
print(evaluator.primary_metric)
# NanoBEIR_R100_mean_ndcg@10
print(results[evaluator.primary_metric])
# 0.60716840988382
```

사용자 정의 데이터세트나 번역된 데이터세트로 평가하는 예는 다음과 같습니다.

```python
import logging
from pprint import pprint

from sentence_transformers.cross_encoder import CrossEncoder
from sentence_transformers.cross_encoder.evaluation import CrossEncoderNanoBEIREvaluator

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(message)s")

# Load a model
model = CrossEncoder("cross-encoder/mmarco-mMiniLMv2-L12-H384-v1")

# Load & run the evaluator
evaluator = CrossEncoderNanoBEIREvaluator(
    ["msmarco", "nq"],
    dataset_id="Serbian-AI-Society/NanoBEIR-sr",
    batch_size=16,
)
results = evaluator(model)
print(results[evaluator.primary_metric])
pprint({key: value for key, value in results.items() if "ndcg@10" in key})
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/evaluation/nano_beir.py#L53-L430)


## CrossEncoderClassificationEvaluator


### `CrossEncoderClassificationEvaluator` {#sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator}

```python
class sentence_transformers.cross_encoder.evaluation.CrossEncoderClassificationEvaluator(
    sentence_pairs: list[list[str]],
    labels: list[int],
    *,
    name: str = '',
    prompt_name: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    write_csv: bool = True,
    **kwargs,
)
```

기반 클래스: `BaseEvaluator`

정답 레이블과 비교한 예측 클래스의 정확도를 기준으로 CrossEncoder 모델을 평가합니다. 평가기는 문장 쌍의 리스트와 정답 레이블의 리스트를 기대합니다. 모델의 출력이 하나이면 이진 분류 모델로 간주하고 정확도, F1, 정밀도, 재현율, 평균 정밀도를 계산합니다. 모델의 출력이 여러 개이면 매크로 F1, 마이크로 F1, 가중 F1을 계산합니다.

**매개변수**

- **`sentence_pairs`** (`List[List[str]]`): 문장 쌍의 리스트로, 각 요소는 문자열 두 개의 리스트입니다.
- **`labels`** (`List[int]`): 각 문장 쌍의 정답 레이블을 담은 정수 리스트입니다.
- **`name`** (`str`): 평가기의 이름으로, 생성되는 모델 카드에 유용합니다.
- **`prompt_name`** (`str, optional`): `model.predict()`를 호출할 때 사용할 프롬프트의 이름입니다. 모델의 `prompts` 딕셔너리에 있는 키여야 합니다. 기본값은 None입니다.
- **`batch_size`** (`int`): 평가에 사용하는 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool`): 진행 표시줄을 출력합니다. 기본값은 None이며, 이 경우 로깅 수준이 INFO나 DEBUG이면 진행 표시줄을 표시합니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. CSV가 이미 있으면 값을 덧붙입니다. 기본값은 True입니다.

**예제**

```python
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.evaluation import CrossEncoderClassificationEvaluator
from datasets import load_dataset

# Load a model
model = CrossEncoder("cross-encoder/nli-deberta-v3-base")

# Load a dataset with two text columns and a class label column (https://huggingface.co/datasets/sentence-transformers/all-nli)
eval_dataset = load_dataset("sentence-transformers/all-nli", "pair-class", split="dev[-1000:]")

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
results = cls_evaluator(model)
'''
CrossEncoderClassificationEvaluator: Evaluating the model on all-nli-dev dataset:
Macro F1:           89.43
Micro F1:           89.30
Weighted F1:        89.33
'''
print(cls_evaluator.primary_metric)
# => all-nli-dev_f1_macro
print(results[cls_evaluator.primary_metric])
# => 0.8942858180262628
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/evaluation/classification.py#L20-L189)


## CrossEncoderCorrelationEvaluator


### `CrossEncoderCorrelationEvaluator` {#sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator}

```python
class sentence_transformers.cross_encoder.evaluation.CrossEncoderCorrelationEvaluator(
    sentence_pairs: list[list[str]],
    scores: list[float],
    name: str = '',
    prompt_name: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    write_csv: bool = True,
)
```

기반 클래스: `BaseEvaluator`

이 평가기는 CrossEncoder 클래스와 함께 사용할 수 있습니다. 문장 쌍과 연속 점수가 주어지면, 문장 쌍의 예측 점수와 정답 점수 사이의 피어슨 상관관계와 스피어만 상관관계를 계산합니다.

**매개변수**

- **`sentence_pairs`** (`List[List[str]]`): 문장 쌍의 리스트로, 각 요소는 문자열 두 개의 리스트입니다.
- **`scores`** (`List[float]`): 각 문장 쌍의 정답 점수를 담은 리스트입니다.
- **`name`** (`str`): 평가기의 이름으로, 생성되는 모델 카드에 유용합니다.
- **`prompt_name`** (`str, optional`): `model.predict()`를 호출할 때 사용할 프롬프트의 이름입니다. 모델의 `prompts` 딕셔너리에 있는 키여야 합니다. 기본값은 None입니다.
- **`batch_size`** (`int`): 평가에 사용하는 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool`): 진행 표시줄을 출력합니다. 기본값은 None이며, 이 경우 로깅 수준이 INFO나 DEBUG이면 진행 표시줄을 표시합니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. CSV가 이미 있으면 값을 덧붙입니다. 기본값은 True입니다.

**예제**

```python
from datasets import load_dataset
from sentence_transformers import CrossEncoder
from sentence_transformers.cross_encoder.evaluation import CrossEncoderCorrelationEvaluator

# Load a model
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

# Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")
pairs = list(zip(eval_dataset["sentence1"], eval_dataset["sentence2"]))

# Initialize the evaluator
dev_evaluator = CrossEncoderCorrelationEvaluator(
    sentence_pairs=pairs,
    scores=eval_dataset["score"],
    name="sts_dev",
)
results = dev_evaluator(model)
'''
CrossEncoderCorrelationEvaluator: Evaluating the model on sts_dev dataset:
Correlation: Pearson: 0.8503 Spearman: 0.8486
'''
print(dev_evaluator.primary_metric)
# => sts_dev_spearman
print(results[dev_evaluator.primary_metric])
# => 0.8486467897872038
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/evaluation/correlation.py#L19-L142)
