<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

`sentence_transformers.sentence_transformer.evaluation`은 학습 중에 모델을 평가하는 데 사용할 수 있는 여러 클래스를 정의합니다.

`sentence_transformers.base.evaluation`의 모듈을 설명하는 [기본 > 평가](../base/evaluation.md)도 참고하세요.

## BinaryClassificationEvaluator


### `BinaryClassificationEvaluator` {#sentence_transformers.sentence_transformer.evaluation.BinaryClassificationEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.BinaryClassificationEvaluator(
    sentences1: list[str],
    sentences2: list[str],
    labels: list[int],
    name: str = '',
    batch_size: int = 32,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    truncate_dim: int | None = None,
    similarity_fn_names: list[Literal['cosine', 'dot', 'euclidean', 'manhattan']] | None = None,
)
```

기반 클래스: `BaseEvaluator`

비슷한 문장과 비슷하지 않은 문장을 식별하는 정확도를 계산해, 임베딩의 유사도를 기준으로 모델을 평가합니다. 지표는 코사인 유사도, 내적 점수, 유클리드 거리, 맨해튼 거리입니다. 반환하는 점수는 지정한 지표의 정확도입니다.

결과는 CSV에 기록됩니다. CSV가 이미 있으면 값을 덧붙입니다.

레이블은 비슷하지 않은 쌍이면 0, 비슷한 쌍이면 1이어야 합니다.

**매개변수**

- **`sentences1`** (`List[str]`): 문장의 첫 번째 열입니다.
- **`sentences2`** (`List[str]`): 문장의 두 번째 열입니다.
- **`labels`** (`List[int]`): labels[i]는 쌍 (sentences1[i], sentences2[i])의 레이블입니다. 0 또는 1이어야 합니다.
- **`name`** (`str, optional`): 출력의 이름입니다. 기본값은 ""입니다.
- **`batch_size`** (`int, optional`): 임베딩 계산에 사용하는 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): True이면 진행 표시줄을 출력합니다. 기본값은 False입니다.
- **`write_csv`** (`bool, optional`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`truncate_dim`** (`Optional[int], optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.
- **`similarity_fn_names`** (`Optional[List[Literal["cosine", "dot", "euclidean", "manhattan"]]], optional`): 사용할 유사도 함수입니다. 지정하지 않으면 모델의 `similarity_fn_name` 어트리뷰트를 사용합니다. 기본값은 None입니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import BinaryClassificationEvaluator
from datasets import load_dataset

# Load a model
model = SentenceTransformer('sentence-transformers/all-mpnet-base-v2')

# Load a dataset with two text columns and a class label column (https://huggingface.co/datasets/sentence-transformers/quora-duplicates)
eval_dataset = load_dataset("sentence-transformers/quora-duplicates", "pair-class", split="train[-1000:]")

# Initialize the evaluator
binary_acc_evaluator = BinaryClassificationEvaluator(
    sentences1=eval_dataset["sentence1"],
    sentences2=eval_dataset["sentence2"],
    labels=eval_dataset["label"],
    name="quora_duplicates_dev",
)
results = binary_acc_evaluator(model)
'''
Binary Accuracy Evaluation of the model on the quora_duplicates_dev dataset:
Accuracy with Cosine-Similarity:             81.60  (Threshold: 0.8352)
F1 with Cosine-Similarity:                   75.27  (Threshold: 0.7715)
Precision with Cosine-Similarity:            65.81
Recall with Cosine-Similarity:               87.89
Average Precision with Cosine-Similarity:    76.03
Matthews Correlation with Cosine-Similarity: 62.48
'''
print(binary_acc_evaluator.primary_metric)
# => "quora_duplicates_dev_cosine_ap"
print(results[binary_acc_evaluator.primary_metric])
# => 0.760277070888393
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/binary_classification.py#L27-L402)


## EmbeddingSimilarityEvaluator


### `EmbeddingSimilarityEvaluator` {#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator(
    sentences1: list[str],
    sentences2: list[str],
    scores: list[float],
    batch_size: int = 16,
    main_similarity: str | SimilarityFunction | None = None,
    similarity_fn_names: list[Literal['cosine', 'euclidean', 'manhattan', 'dot']] | None = None,
    name: str = '',
    show_progress_bar: bool = False,
    write_csv: bool = True,
    precision: Literal['float32', 'int8', 'uint8', 'binary', 'ubinary'] | None = None,
    truncate_dim: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

정답 레이블과 비교한 스피어만 및 피어슨 순위 상관관계를 계산해, 임베딩의 유사도를 기준으로 모델을 평가합니다. 지표는 코사인 유사도와 유클리드 거리, 맨해튼 거리입니다. 반환하는 점수는 지정한 지표의 스피어만 상관관계입니다.

**매개변수**

- **`sentences1`** (`List[str]`): 쌍의 첫 번째 문장을 담은 리스트입니다.
- **`sentences2`** (`List[str]`): 쌍의 두 번째 문장을 담은 리스트입니다.
- **`scores`** (`List[float]`): sentences1[i]와 sentences2[i] 사이의 유사도 점수입니다.
- **`batch_size`** (`int, optional`): 문장을 처리할 배치 크기입니다. 기본값은 16입니다.
- **`main_similarity`** (`Optional[Union[str, SimilarityFunction]], optional`): 사용할 주 유사도 함수입니다. 문자열(예: "cosine", "dot") 또는 SimilarityFunction 객체일 수 있습니다. 기본값은 None입니다.
- **`similarity_fn_names`** (`List[str], optional`): 사용할 유사도 함수 이름의 리스트입니다. None이면 모델의 `similarity_fn_name` 어트리뷰트를 사용합니다. 기본값은 None입니다.
- **`name`** (`str, optional`): 평가기의 이름입니다. 기본값은 ""입니다.
- **`show_progress_bar`** (`bool, optional`): 평가 중에 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.
- **`write_csv`** (`bool, optional`): 평가 결과를 CSV 파일에 쓸지 여부입니다. 기본값은 True입니다.
- **`precision`** (`Optional[Literal["float32", "int8", "uint8", "binary", "ubinary"]], optional`): 임베딩에 사용할 정밀도입니다. "float32", "int8", "uint8", "binary", "ubinary" 중 하나일 수 있습니다. 기본값은 None입니다.
- **`truncate_dim`** (`Optional[int], optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.

**예제**

```python
from datasets import load_dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import EmbeddingSimilarityEvaluator, SimilarityFunction

# Load a model
model = SentenceTransformer('sentence-transformers/all-mpnet-base-v2')

# Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")

# Initialize the evaluator
dev_evaluator = EmbeddingSimilarityEvaluator(
    sentences1=eval_dataset["sentence1"],
    sentences2=eval_dataset["sentence2"],
    scores=eval_dataset["score"],
    name="sts_dev",
)
results = dev_evaluator(model)
'''
EmbeddingSimilarityEvaluator: Evaluating the model on the sts-dev dataset:
Cosine-Similarity:  Pearson: 0.8806 Spearman: 0.8810
'''
print(dev_evaluator.primary_metric)
# => "sts_dev_pearson_cosine"
print(results[dev_evaluator.primary_metric])
# => 0.881019449484294
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/embedding_similarity.py#L27-L283)


## InformationRetrievalEvaluator


### `InformationRetrievalEvaluator` {#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator(
    queries: dict[str, SingleInput],
    corpus: dict[str, SingleInput],
    relevant_docs: dict[str, set[str]],
    corpus_chunk_size: int = 50000,
    mrr_at_k: list[int] = [10],
    ndcg_at_k: list[int] = [10],
    accuracy_at_k: list[int] = [1, 3, 5, 10],
    precision_recall_at_k: list[int] = [1, 3, 5, 10],
    map_at_k: list[int] = [100],
    show_progress_bar: bool = False,
    batch_size: int = 32,
    name: str = '',
    write_csv: bool = True,
    truncate_dim: int | None = None,
    score_functions: dict[str, Callable[[Tensor, Tensor], Tensor]] | None = None,
    main_score_function: str | SimilarityFunction | None = None,
    query_prompt: str | None = None,
    query_prompt_name: str | None = None,
    corpus_prompt: str | None = None,
    corpus_prompt_name: str | None = None,
    write_predictions: bool = False,
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 정보 검색(Information Retrieval, IR) 설정을 평가합니다.

쿼리 집합과 대규모 말뭉치 집합이 주어지면, 각 쿼리에 대해 가장 비슷한 상위 k개 문서를 검색합니다. 평균 역순위(Mean Reciprocal Rank, MRR), Recall@k, 정규화 할인 누적 이득(Normalized Discounted Cumulative Gain, NDCG)을 측정합니다.

**매개변수**

- **`queries`** (`Dict[str, str]`): 쿼리 ID를 쿼리에 매핑하는 딕셔너리입니다.
- **`corpus`** (`Dict[str, str]`): 문서 ID를 문서에 매핑하는 딕셔너리입니다.
- **`relevant_docs`** (`Dict[str, Set[str]]`): 쿼리 ID를 관련 문서 ID의 집합에 매핑하는 딕셔너리입니다.
- **`corpus_chunk_size`** (`int`): 말뭉치의 각 청크 크기입니다. 기본값은 50000입니다.
- **`mrr_at_k`** (`List[int]`): MRR 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [10]입니다.
- **`ndcg_at_k`** (`List[int]`): NDCG 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [10]입니다.
- **`accuracy_at_k`** (`List[int]`): 정확도 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [1, 3, 5, 10]입니다.
- **`precision_recall_at_k`** (`List[int]`): 정밀도와 재현율 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [1, 3, 5, 10]입니다.
- **`map_at_k`** (`List[int]`): MAP 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [100]입니다.
- **`show_progress_bar`** (`bool`): 평가 중에 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 평가의 배치 크기입니다. 기본값은 32입니다.
- **`name`** (`str`): 평가의 이름입니다. 기본값은 ""입니다.
- **`write_csv`** (`bool`): 평가 결과를 CSV 파일에 쓸지 여부입니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 임베딩을 잘라낼 차원입니다. 기본값은 None입니다.
- **`score_functions`** (`Dict[str, Callable[[Tensor, Tensor], Tensor]]`): 점수 함수 이름을 점수 함수에 매핑하는 딕셔너리입니다. 기본값은 각 호출에 전달된 모델의 `similarity` 함수이므로, 평가기를 재사용하면 각 모델 자체의 유사도를 따릅니다.
- **`main_score_function`** (`Union[str, SimilarityFunction], optional`): 평가에 사용할 주 점수 함수입니다. 기본값은 None입니다.
- **`query_prompt`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트입니다. 기본값은 None입니다.
- **`query_prompt_name`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트의 이름입니다. 기본값은 None입니다.
- **`corpus_prompt`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트입니다. 기본값은 None입니다.
- **`corpus_prompt_name`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트의 이름입니다. 기본값은 None입니다.
- **`write_predictions`** (`bool`): 예측을 JSONL 파일에 기록할지 여부입니다. 기본값은 False입니다. 미리 계산한 예측을 받는 [`ReciprocalRankFusionEvaluator`](../sparse_encoder/evaluation.md#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 사용할 수 있으므로 후속 평가에 유용할 수 있습니다.

**예제**

```python
import logging
import random

from datasets import load_dataset
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import InformationRetrievalEvaluator
from datasets import load_dataset

logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

# Load a model
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Load the Touche-2020 IR dataset (https://huggingface.co/datasets/mteb/webis-touche2020-v3)
corpus = load_dataset("mteb/webis-touche2020-v3", "corpus", split="corpus")
queries = load_dataset("mteb/webis-touche2020-v3", "queries", split="train")
relevant_docs_data = load_dataset("mteb/webis-touche2020-v3", "default", split="test")

# For this dataset, we want to concatenate the title and texts for the corpus
corpus = corpus.map(lambda x: {"text": (x["title"] + " " + x["text"]).strip()}, remove_columns=["title"])

# Shrink the corpus size heavily to only the relevant documents + 30,000 random documents
required_corpus_ids = set(map(str, relevant_docs_data["corpus-id"]))
required_corpus_ids |= set(random.sample(corpus["_id"], k=30_000))
corpus = corpus.filter(lambda x: x["_id"] in required_corpus_ids)

# Convert the datasets to dictionaries
corpus = dict(zip(corpus["_id"], corpus["text"]))  # Our corpus (cid => document)
queries = dict(zip(queries["_id"], queries["text"]))  # Our queries (qid => question)
relevant_docs = {}  # Query ID to relevant documents (qid => set([relevant_cids])
for qid, corpus_ids in zip(relevant_docs_data["query-id"], relevant_docs_data["corpus-id"]):
    qid = str(qid)
    corpus_ids = str(corpus_ids)
    if qid not in relevant_docs:
        relevant_docs[qid] = set()
    relevant_docs[qid].add(corpus_ids)

# Given queries, a corpus and a mapping with relevant documents, the InformationRetrievalEvaluator computes different IR metrics.
ir_evaluator = InformationRetrievalEvaluator(
    queries=queries,
    corpus=corpus,
    relevant_docs=relevant_docs,
    name="mteb-touche2020-subset-test",
)
results = ir_evaluator(model)
'''
Information Retrieval Evaluation of the model on the mteb-touche2020-subset-test dataset:
Queries: 49
Corpus: 32446

Score-Function: cosine
Accuracy@1: 100.00%
Accuracy@3: 100.00%
Accuracy@5: 100.00%
Accuracy@10: 100.00%
Precision@1: 100.00%
Precision@3: 93.88%
Precision@5: 91.84%
Precision@10: 91.63%
Recall@1: 1.76%
Recall@3: 4.98%
Recall@5: 8.14%
Recall@10: 16.25%
MRR@10: 1.0000
NDCG@10: 0.9295
MAP@100: 0.4844
'''
print(ir_evaluator.primary_metric)
# => "mteb-touche2020-subset-test_cosine_ndcg@10"
print(results[ir_evaluator.primary_metric])
# => 0.9294944073850905
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/information_retrieval.py#L24-L628)


## NanoBEIREvaluator


### `NanoBEIREvaluator` {#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator(
    dataset_names: list[DatasetNameType | str] | None = None,
    dataset_id: str = 'sentence-transformers/NanoBEIR-en',
    mrr_at_k: list[int] = [10],
    ndcg_at_k: list[int] = [10],
    accuracy_at_k: list[int] = [1, 3, 5, 10],
    precision_recall_at_k: list[int] = [1, 3, 5, 10],
    map_at_k: list[int] = [100],
    show_progress_bar: bool = False,
    batch_size: int = 32,
    write_csv: bool = True,
    truncate_dim: int | None = None,
    score_functions: dict[str, Callable[[Tensor, Tensor], Tensor]] | None = None,
    main_score_function: str | SimilarityFunction | None = None,
    aggregate_fn: Callable[[list[float]], float] = np.mean,
    aggregate_key: str = 'mean',
    query_prompts: str | dict[str, str] | None = None,
    corpus_prompts: str | dict[str, str] | None = None,
    write_predictions: bool = False,
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 정보 검색 데이터세트 모음인 NanoBEIR에서 SentenceTransformer 모델의 성능을 평가합니다.

NanoBEIR 모음은 여러 BEIR 정보 검색 데이터세트를 축소한 버전으로 구성되어 있어, 전체 규모의 BEIR 평가를 실행하기 전에 모델의 검색 성능을 빠르게 벤치마크하기에 적합합니다. 이 데이터세트는 Hugging Face의 Sentence Transformers [NanoBEIR 모음](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)에서 사용할 수 있습니다. 이 모음은 Zeta Alpha의 [원본 모음](https://huggingface.co/collections/zeta-alpha-ai/nanobeir)을 기본 [NanoBEIR-en](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en) 데이터세트로 재구성한 것이며, 여러 번역 버전도 함께 제공합니다. 이 평가기는 [`InformationRetrievalEvaluator`](#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator)와 같은 지표(예: MRR, nDCG, Recall@k)를 데이터세트별로, 그리고 모든 데이터세트를 집계하여 보고합니다.

**매개변수**

- **`dataset_names`** (`List[str]`): 평가할 데이터세트의 짧은 이름입니다(예: "climatefever", "msmarco"). 지정하지 않으면 미리 정의된 모든 NanoBEIR 데이터세트를 사용합니다. 사용할 수 있는 데이터세트의 전체 목록은 "climatefever", "dbpedia", "fever", "fiqa2018", "hotpotqa", "msmarco", "nfcorpus", "nq", "quoraretrieval", "scidocs", "arguana", "scifact", "touche2020"입니다.
- **`dataset_id`** (`str`): 데이터세트를 불러올 HuggingFace 데이터세트 ID입니다. 기본값은 "sentence-transformers/NanoBEIR-en"입니다. 데이터세트에는 각 NanoBEIR 데이터세트에 대한 "corpus", "queries", "qrels" 서브셋이 있어야 하며, `Nano{DatasetName}`이라는 이름의 분할(예: `NanoMSMARCO` 또는 `NanoNFCorpus`)에 저장되어 있어야 합니다.
- **`mrr_at_k`** (`List[int]`): MRR 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [10]입니다.
- **`ndcg_at_k`** (`List[int]`): NDCG 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [10]입니다.
- **`accuracy_at_k`** (`List[int]`): 정확도 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [1, 3, 5, 10]입니다.
- **`precision_recall_at_k`** (`List[int]`): 정밀도와 재현율 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [1, 3, 5, 10]입니다.
- **`map_at_k`** (`List[int]`): MAP 계산에 사용할 k 값을 나타내는 정수 리스트입니다. 기본값은 [100]입니다.
- **`show_progress_bar`** (`bool`): 평가 중에 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 평가의 배치 크기입니다. 기본값은 32입니다.
- **`write_csv`** (`bool`): 평가 결과를 CSV 파일에 쓸지 여부입니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 임베딩을 잘라낼 차원입니다. 기본값은 None입니다.
- **`score_functions`** (`Dict[str, Callable[[Tensor, Tensor], Tensor]]`): 점수 함수 이름을 점수 함수에 매핑하는 딕셔너리입니다. 기본값은 각 호출에 전달된 모델의 `similarity` 함수이므로, 평가기를 재사용하면 각 모델 자체의 유사도를 따릅니다.
- **`main_score_function`** (`Union[str, SimilarityFunction], optional`): 평가에 사용할 주 점수 함수입니다. 기본값은 None입니다.
- **`aggregate_fn`** (`Callable[[list[float]], float]`): 점수를 집계하는 함수입니다. 기본값은 np.mean입니다.
- **`aggregate_key`** (`str`): 집계된 점수에 사용할 키입니다. 기본값은 "mean"입니다.
- **`query_prompts`** (`str | dict[str, str], optional`): 쿼리에 추가할 프롬프트입니다. 문자열이면 모든 쿼리에 같은 프롬프트를 추가합니다. 딕셔너리이면 dataset_names의 모든 데이터세트가 키로 있을 것으로 기대합니다.
- **`corpus_prompts`** (`str | dict[str, str], optional`): 말뭉치에 추가할 프롬프트입니다. 문자열이면 모든 말뭉치에 같은 프롬프트를 추가합니다. 딕셔너리이면 dataset_names의 모든 데이터세트가 키로 있을 것으로 기대합니다.
- **`write_predictions`** (`bool`): 예측을 JSONL 파일에 기록할지 여부입니다. 기본값은 False입니다. 미리 계산한 예측을 받는 [`ReciprocalRankFusionEvaluator`](../sparse_encoder/evaluation.md#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 사용할 수 있으므로 후속 평가에 유용할 수 있습니다.

!!! tip

    여러 언어에 사용할 수 있는 유효한 NanoBEIR `dataset_id` 옵션은 [Hugging Face의 NanoBEIR 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)을 참고하세요.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import NanoBEIREvaluator

model = SentenceTransformer('intfloat/multilingual-e5-large-instruct')

datasets = ["QuoraRetrieval", "MSMARCO"]
query_prompts = {
    "QuoraRetrieval": "Instruct: Given a question, retrieve questions that are semantically equivalent to the given question\nQuery: ",
    "MSMARCO": "Instruct: Given a web search query, retrieve relevant passages that answer the query\nQuery: "
}

evaluator = NanoBEIREvaluator(
    dataset_names=datasets,
    query_prompts=query_prompts,
)

results = evaluator(model)
'''
NanoBEIR Evaluation of the model on ['QuoraRetrieval', 'MSMARCO'] dataset:
Evaluating NanoQuoraRetrieval
Information Retrieval Evaluation of the model on the NanoQuoraRetrieval dataset:
Queries: 50
Corpus: 5046

Score-Function: cosine
Accuracy@1: 92.00%
Accuracy@3: 98.00%
Accuracy@5: 100.00%
Accuracy@10: 100.00%
Precision@1: 92.00%
Precision@3: 40.67%
Precision@5: 26.00%
Precision@10: 14.00%
Recall@1: 81.73%
Recall@3: 94.20%
Recall@5: 97.93%
Recall@10: 100.00%
MRR@10: 0.9540
NDCG@10: 0.9597
MAP@100: 0.9395

Evaluating NanoMSMARCO
Information Retrieval Evaluation of the model on the NanoMSMARCO dataset:
Queries: 50
Corpus: 5043

Score-Function: cosine
Accuracy@1: 40.00%
Accuracy@3: 74.00%
Accuracy@5: 78.00%
Accuracy@10: 88.00%
Precision@1: 40.00%
Precision@3: 24.67%
Precision@5: 15.60%
Precision@10: 8.80%
Recall@1: 40.00%
Recall@3: 74.00%
Recall@5: 78.00%
Recall@10: 88.00%
MRR@10: 0.5849
NDCG@10: 0.6572
MAP@100: 0.5892
Average Queries: 50.0
Average Corpus: 5044.5

Aggregated for Score Function: cosine
Accuracy@1: 66.00%
Accuracy@3: 86.00%
Accuracy@5: 89.00%
Accuracy@10: 94.00%
Precision@1: 66.00%
Recall@1: 60.87%
Precision@3: 32.67%
Recall@3: 84.10%
Precision@5: 20.80%
Recall@5: 87.97%
Precision@10: 11.40%
Recall@10: 94.00%
MRR@10: 0.7694
NDCG@10: 0.8085
'''
print(evaluator.primary_metric)
# => "NanoBEIR_mean_cosine_ndcg@10"
print(results[evaluator.primary_metric])
# => 0.8084508771660436
```

사용자 정의 데이터세트나 번역된 데이터세트로 평가하는 예는 다음과 같습니다.

```python
import logging
from pprint import pprint

from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import NanoBEIREvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

model = SentenceTransformer("google/embeddinggemma-300m")
evaluator = NanoBEIREvaluator(
    ["msmarco", "nq"],
    dataset_id="lightonai/NanoBEIR-de",
    batch_size=32,
)
results = evaluator(model)
print(results[evaluator.primary_metric])
pprint({key: value for key, value in results.items() if "ndcg@10" in key})
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/nano_beir.py#L57-L549)


## MSEEvaluator


### `MSEEvaluator` {#sentence_transformers.sentence_transformer.evaluation.MSEEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.MSEEvaluator(
    source_sentences: list[str],
    target_sentences: list[str],
    teacher_model=None,
    show_progress_bar: bool = False,
    batch_size: int = 32,
    name: str = '',
    write_csv: bool = True,
    truncate_dim: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

계산한 문장 임베딩과 목표 문장 임베딩 사이의 평균 제곱 오차(x100)를 계산합니다.

MSE는 ||teacher.encode(source_sentences) - student.encode(target_sentences)|| 사이에서 계산합니다.

다국어 지식 증류(https://huggingface.co/papers/2004.09813)에서 source_sentences는 영어이고 target_sentences는 독일어, 중국어, 스페인어 등 다른 언어입니다.

**매개변수**

- **`source_sentences`** (`List[str]`): 교사 모델로 임베딩할 원본 문장입니다.
- **`target_sentences`** (`List[str]`): 학생 모델로 임베딩할 목표 문장입니다.
- **`teacher_model`** (`SentenceTransformer, optional`): 원본 문장 임베딩을 계산할 교사 모델입니다.
- **`show_progress_bar`** (`bool, optional`): 임베딩을 계산할 때 진행 표시줄을 표시합니다. 기본값은 False입니다.
- **`batch_size`** (`int, optional`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 32입니다.
- **`name`** (`str, optional`): 평가기의 이름입니다. 기본값은 ""입니다.
- **`write_csv`** (`bool, optional`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.

**예외**

- **`ValueError`**: source_sentences와 target_sentences의 길이가 다른 경우 발생합니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import MSEEvaluator
from datasets import load_dataset

# Load a model
student_model = SentenceTransformer('sentence-transformers/paraphrase-multilingual-mpnet-base-v2')
teacher_model = SentenceTransformer('sentence-transformers/all-mpnet-base-v2')

# Load any dataset with some texts
dataset = load_dataset("sentence-transformers/stsb", split="validation")
sentences = dataset["sentence1"] + dataset["sentence2"]

# Given queries, a corpus and a mapping with relevant documents, the MSEEvaluator computes different MSE metrics.
mse_evaluator = MSEEvaluator(
    source_sentences=sentences,
    target_sentences=sentences,
    teacher_model=teacher_model,
    name="stsb-dev",
)
results = mse_evaluator(student_model)
'''
MSE evaluation (lower = better) on the stsb-dev dataset:
MSE (*100):  0.805045
'''
print(mse_evaluator.primary_metric)
# => "stsb-dev_negative_mse"
print(results[mse_evaluator.primary_metric])
# => -0.8050452917814255
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/mse.py#L18-L166)


## ParaphraseMiningEvaluator


### `ParaphraseMiningEvaluator` {#sentence_transformers.sentence_transformer.evaluation.ParaphraseMiningEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.ParaphraseMiningEvaluator(
    sentences_map: dict[str, str],
    duplicates_list: list[tuple[str, str]] | None = None,
    duplicates_dict: dict[str, dict[str, bool]] | None = None,
    add_transitive_closure: bool = False,
    query_chunk_size: int = 5000,
    corpus_chunk_size: int = 100000,
    max_pairs: int = 500000,
    top_k: int = 100,
    show_progress_bar: bool = False,
    batch_size: int = 16,
    name: str = '',
    write_csv: bool = True,
    truncate_dim: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

큰 문장 집합이 주어지면, 이 평가기는 패러프레이즈(중복) 마이닝을 수행하여 유사도가 가장 높은 쌍을 식별합니다. 추출한 패러프레이즈 쌍을 정답 레이블 집합과 비교하고 F1 점수를 계산합니다.

**매개변수**

- **`sentences_map`** (`Dict[str, str]`): 문장 ID를 문장에 매핑하는 딕셔너리입니다. 예: sentences_map[id] => sentence.
- **`duplicates_list`** (`List[Tuple[str, str]], optional`): sentences_map에서 중복/패러프레이즈를 식별하는 ID 쌍의 리스트 [(id1, id2), (id1, id5)]입니다. 기본값은 None입니다.
- **`duplicates_dict`** (`Dict[str, Dict[str, bool]], optional`): id1과 id2가 중복이면 [id1][id2]를 true로 매핑하는 기본 딕셔너리입니다. 대칭이어야 합니다. 즉, [id1][id2] => True이면 [id2][id1] => True여야 합니다. 기본값은 None입니다.
- **`add_transitive_closure`** (`bool, optional`): True이면 추이적 폐포를 추가합니다. 즉, dup[a][b]이고 dup[b][c]이면 dup[a][c]입니다. 기본값은 False입니다.
- **`query_chunk_size`** (`int, optional`): 패러프레이즈를 식별하기 위해 모든 문장 쌍 사이의 유사도를 모델의 유사도 함수로 계산합니다. 메모리가 많이 필요할 수 있으므로 배치 단위로 계산합니다. query_chunk_size개의 문장을 최대 corpus_chunk_size개의 문장과 비교합니다. 기본 설정에서는 5000개의 문장을 묶어 최대 10만 개의 다른 문장과 비교합니다. 기본값은 5000입니다.
- **`corpus_chunk_size`** (`int, optional`): 메모리 요구량을 줄이기 위해 말뭉치를 배치로 나눕니다. 기본값은 100000입니다.
- **`max_pairs`** (`int, optional`): 잠재적인 패러프레이즈 후보를 최대 max_pairs개까지만 추출합니다. 기본값은 500000입니다.
- **`top_k`** (`int, optional`): 쿼리마다 가장 유사한 쌍을 top_k개 추출하여 정렬된 리스트에 추가합니다. 즉, 한 문장에 대해 top_k개보다 많은 패러프레이즈를 찾을 수 없습니다. 기본값은 100입니다.
- **`show_progress_bar`** (`bool, optional`): 진행률 표시줄을 출력합니다. 기본값은 False입니다.
- **`batch_size`** (`int, optional`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 16입니다.
- **`name`** (`str, optional`): 실험의 이름입니다. 기본값은 ""입니다.
- **`write_csv`** (`bool, optional`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`truncate_dim`** (`Optional[int], optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.

**예제**

```python
from datasets import load_dataset
from sentence_transformers.sentence_transformer.model import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import ParaphraseMiningEvaluator

# Load a model
model = SentenceTransformer('sentence-transformers/all-mpnet-base-v2')

# Load the Quora Duplicates Mining dataset
questions_dataset = load_dataset("sentence-transformers/quora-duplicates-mining", "questions", split="dev")
duplicates_dataset = load_dataset("sentence-transformers/quora-duplicates-mining", "duplicates", split="dev")

# Create a mapping from qid to question & a list of duplicates (qid1, qid2)
qid_to_questions = dict(zip(questions_dataset["qid"], questions_dataset["question"]))
duplicates = list(zip(duplicates_dataset["qid1"], duplicates_dataset["qid2"]))

# Initialize the paraphrase mining evaluator
paraphrase_mining_evaluator = ParaphraseMiningEvaluator(
    sentences_map=qid_to_questions,
    duplicates_list=duplicates,
    name="quora-duplicates-dev",
)
results = paraphrase_mining_evaluator(model)
'''
Paraphrase Mining Evaluation of the model on the quora-duplicates-dev dataset:
Number of candidate pairs: 250564
Average Precision: 56.51
Optimal threshold: 0.8325
Precision: 52.76
Recall: 59.19
F1: 55.79
'''
print(paraphrase_mining_evaluator.primary_metric)
# => "quora-duplicates-dev_average_precision"
print(results[paraphrase_mining_evaluator.primary_metric])
# => 0.5650940787776353
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/paraphrase_mining.py#L18-L287)


## RerankingEvaluator


### `RerankingEvaluator` {#sentence_transformers.sentence_transformer.evaluation.RerankingEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.RerankingEvaluator(
    samples: list[dict[str, str | list[str]]],
    at_k: int = 10,
    name: str = '',
    write_csv: bool = True,
    similarity_fct: Callable[[torch.Tensor, torch.Tensor], torch.Tensor] | None = None,
    batch_size: int = 64,
    show_progress_bar: bool = False,
    use_batched_encoding: bool = True,
    truncate_dim: int | None = None,
    mrr_at_k: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 재순위화 작업에서 SentenceTransformer 모델을 평가합니다.

쿼리와 문서 리스트가 주어지면, 가능한 모든 문서에 대해 점수 [query, doc_i]를 계산하고 내림차순으로 정렬합니다. 그런 다음 순위의 품질을 측정하기 위해 MRR@10, NDCG@10, MAP를 계산합니다.

**매개변수**

- **`samples`** (`list`): 딕셔너리의 리스트입니다. 각 딕셔너리는 샘플 하나를 나타내며 다음 키를 가집니다.

    - 'query': 검색 쿼리입니다.
    - 'positive': 포지티브(관련) 문서의 리스트 또는 문자열로 된 단일 포지티브 문서입니다.
    - 'negative': 네거티브(관련 없는) 문서의 리스트 또는 문자열로 된 단일 네거티브 문서입니다.

- **`at_k`** (`int, optional`): 평가할 때 각 쿼리와 가장 비슷한 상위 k개 문서만 고려합니다. 기본값은 10입니다.
- **`name`** (`str, optional`): 평가기의 이름입니다. 기본값은 ""입니다.
- **`write_csv`** (`bool, optional`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`similarity_fct`** (`Callable[[torch.Tensor, torch.Tensor], torch.Tensor], optional`): 문장 임베딩 간의 유사도 함수입니다. 기본값은 None이며, 이 경우 모델의 유사도 함수를 사용합니다.
- **`batch_size`** (`int, optional`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 64입니다.
- **`show_progress_bar`** (`bool, optional`): 임베딩을 계산할 때 진행 표시줄을 표시합니다. 기본값은 False입니다.
- **`use_batched_encoding`** (`bool, optional`): 속도를 높이기 위해 쿼리와 문서를 배치로 인코딩할지, 메모리를 절약하기 위해 하나씩 인코딩할지 여부입니다. 기본값은 True입니다.
- **`truncate_dim`** (`Optional[int], optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.
- **`mrr_at_k`** (`Optional[int], optional`): 사용 중단된 매개변수입니다. 대신 `at_k`를 사용하세요. 기본값은 None입니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import RerankingEvaluator
from datasets import load_dataset

# Load a model
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

# Load a dataset with queries, positives, and negatives
eval_dataset = load_dataset("microsoft/ms_marco", "v1.1", split="validation")

samples = [
    {
        "query": sample["query"],
        "positive": [text for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"]) if is_selected],
        "negative": [text for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"]) if not is_selected],
    }
    for sample in eval_dataset
]

# Initialize the evaluator
reranking_evaluator = RerankingEvaluator(
    samples=samples,
    name="ms-marco-dev",
)
results = reranking_evaluator(model)
'''
RerankingEvaluator: Evaluating the model on the ms-marco-dev dataset:
Queries: 9706      Positives: Min 1.0, Mean 1.1, Max 5.0   Negatives: Min 1.0, Mean 7.1, Max 9.0
MAP: 56.07
MRR@10: 56.70
NDCG@10: 67.08
'''
print(reranking_evaluator.primary_metric)
# => ms-marco-dev_ndcg@10
print(results[reranking_evaluator.primary_metric])
# => 0.6708042171399308
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/reranking.py#L26-L389)


## TranslationEvaluator


### `TranslationEvaluator` {#sentence_transformers.sentence_transformer.evaluation.TranslationEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.TranslationEvaluator(
    source_sentences: list[str],
    target_sentences: list[str],
    show_progress_bar: bool = False,
    batch_size: int = 16,
    name: str = '',
    print_wrong_matches: bool = False,
    write_csv: bool = True,
    truncate_dim: int | None = None,
)
```

기반 클래스: `BaseEvaluator`

서로 다른 언어로 된 두 문장 집합, 예를 들어 (en_1, en_2, en_3...)와 (fr_1, fr_2, fr_3, ...)이 주어지고 fr_i가 en_i의 번역이라고 가정합니다. 가장 비슷한 문장의 텍스트가 예상 번역과 같은지 확인합니다. 양방향으로 정확도를 계산합니다.

**매개변수**

- **`source_sentences`** (`List[str]`): 원본 언어로 된 문장의 리스트입니다.
- **`target_sentences`** (`List[str]`): 목표 언어로 된 문장의 리스트입니다.
- **`show_progress_bar`** (`bool`): 임베딩을 계산할 때 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 16입니다.
- **`name`** (`str`): 평가기의 이름입니다. 기본값은 빈 문자열입니다.
- **`print_wrong_matches`** (`bool`): 잘못된 일치 항목을 출력할지 여부입니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 평가 결과를 CSV 파일에 쓸지 여부입니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 문장 임베딩을 잘라낼 차원입니다. None이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import TranslationEvaluator
from datasets import load_dataset

# Load a model
model = SentenceTransformer('sentence-transformers/paraphrase-multilingual-mpnet-base-v2')

# Load a parallel sentences dataset
dataset = load_dataset("sentence-transformers/parallel-sentences-news-commentary", "en-nl", split="train[:1000]")

# Initialize the TranslationEvaluator using the same texts from two languages
translation_evaluator = TranslationEvaluator(
    source_sentences=dataset["english"],
    target_sentences=dataset["non_english"],
    name="news-commentary-en-nl",
)
results = translation_evaluator(model)
'''
Evaluating translation matching Accuracy of the model on the news-commentary-en-nl dataset:
Accuracy src2trg: 90.80
Accuracy trg2src: 90.40
'''
print(translation_evaluator.primary_metric)
# => "news-commentary-en-nl_mean_accuracy"
print(results[translation_evaluator.primary_metric])
# => 0.906
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/translation.py#L22-L191)


## TripletEvaluator


### `TripletEvaluator` {#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator}

```python
class sentence_transformers.sentence_transformer.evaluation.TripletEvaluator(
    anchors: Sequence[SingleInput],
    positives: Sequence[SingleInput],
    negatives: Sequence[SingleInput],
    main_similarity_function: str | SimilarityFunction | None = None,
    margin: float | dict[str, float] | None = None,
    name: str = '',
    batch_size: int = 16,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    truncate_dim: int | None = None,
    similarity_fn_names: list[Literal['cosine', 'dot', 'euclidean', 'manhattan']] | None = None,
    main_distance_function: str | SimilarityFunction | None = 'deprecated',
)
```

기반 클래스: `BaseEvaluator`

트리플렛 (sentence, positive_example, negative_example)을 기준으로 모델을 평가합니다. `similarity(sentence, positive_example) > similarity(sentence, negative_example) + margin`인지 확인합니다.

앵커는 모델의 `encode_query`로, 포지티브/네거티브는 `encode_document`로 임베딩하므로, 비대칭 모델의 `query`/`document` 프롬프트가 평가 중에 적용됩니다(이 프롬프트가 설정되지 않은 경우에는 아무 효과가 없습니다). 이는 검색 방식의 트리플렛(앵커 = 쿼리, 포지티브/네거티브 = 문서)을 가정합니다. 대칭 모델에서는 세 입력이 모두 동일하게 임베딩되도록 `query`/`document` 프롬프트를 설정하지 않거나, 두 프롬프트를 같은 프롬프트로 설정하여 하나의 접두사를 균일하게 적용하세요.

**매개변수**

- **`anchors`** (`List[str]`): 유사도를 확인할 기준 문장입니다(예: 쿼리).
- **`positives`** (`List[str]`): 포지티브 문장의 리스트입니다.
- **`negatives`** (`List[str]`): 네거티브 문장의 리스트입니다.
- **`main_similarity_function`** (`Union[str, SimilarityFunction], optional`): 사용할 유사도 함수입니다. 지정하지 않으면 코사인 유사도, 내적, 유클리드 유사도, 맨해튼 유사도를 사용합니다. 기본값은 None입니다.
- **`margin`** (`Union[float, Dict[str, float]], optional`): 여러 유사도 지표의 마진입니다. float를 제공하면 모든 유사도 지표의 마진으로 사용합니다. 딕셔너리를 제공하면 키는 'cosine', 'dot', 'manhattan', 'euclidean'이어야 합니다. 이 값은 네거티브 샘플이 포지티브 샘플보다 앵커에서 최소한 얼마나 더 멀리 떨어져 있어야 하는지를 지정합니다. 기본값은 None입니다.
- **`name`** (`str`): 출력의 이름입니다. 기본값은 ""입니다.
- **`batch_size`** (`int`): 임베딩 계산에 사용하는 배치 크기입니다. 기본값은 16입니다.
- **`show_progress_bar`** (`bool`): True이면 진행 표시줄을 출력합니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 문장 임베딩을 잘라낼 차원입니다. `None`이면 모델의 현재 잘라내기 차원을 사용합니다. 기본값은 None입니다.
- **`similarity_fn_names`** (`List[str], optional`): 평가할 유사도 함수 이름의 리스트입니다. 지정하지 않으면 `model.similarity_fn_name`을 사용해 평가합니다. 기본값은 None입니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.evaluation import TripletEvaluator
from datasets import load_dataset

# Load a model
model = SentenceTransformer('sentence-transformers/all-mpnet-base-v2')

# Load a dataset with (anchor, positive, negative) triplets
dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="dev")

# Initialize the TripletEvaluator using anchors, positives, and negatives
triplet_evaluator = TripletEvaluator(
    anchors=dataset[:1000]["anchor"],
    positives=dataset[:1000]["positive"],
    negatives=dataset[:1000]["negative"],
    name="all_nli_dev",
)
results = triplet_evaluator(model)
'''
TripletEvaluator: Evaluating the model on the all-nli-dev dataset:
Accuracy Cosine Similarity:        95.60%
'''
print(triplet_evaluator.primary_metric)
# => "all_nli_dev_cosine_accuracy"
print(results[triplet_evaluator.primary_metric])
# => 0.956
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/evaluation/triplet.py#L28-L277)
