<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

`sentence_transformers.sparse_encoder.evaluation`은 학습 중에 SparseEncoder 모델을 평가하는 데 사용할 수 있는 여러 클래스를 정의합니다.

## SparseInformationRetrievalEvaluator


### `SparseInformationRetrievalEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator(
    queries: dict[str, str],
    corpus: dict[str, str],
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
    max_active_dims: int | None = None,
    score_functions: dict[str, Callable[[torch.Tensor, torch.Tensor], torch.Tensor]] | None = None,
    main_score_function: str | SimilarityFunction | None = None,
    query_prompt: str | None = None,
    query_prompt_name: str | None = None,
    corpus_prompt: str | None = None,
    corpus_prompt_name: str | None = None,
    write_predictions: bool = False,
)
```

기반 클래스: `InformationRetrievalEvaluator`

이 평가기는 [`InformationRetrievalEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.InformationRetrievalEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.
- **`score_functions`** (`Dict[str, Callable[[Tensor, Tensor], Tensor]]`): 점수 함수 이름을 점수 함수에 매핑하는 딕셔너리입니다. 기본값은 각 호출에 전달된 모델의 `similarity` 함수이므로, 평가기를 재사용하면 각 모델 자체의 유사도를 따릅니다.
- **`main_score_function`** (`Union[str, SimilarityFunction], optional`): 평가에 사용할 주 점수 함수입니다. 기본값은 None입니다.
- **`query_prompt`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트입니다. 기본값은 None입니다.
- **`query_prompt_name`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트의 이름입니다. 기본값은 None입니다.
- **`corpus_prompt`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트입니다. 기본값은 None입니다.
- **`corpus_prompt_name`** (`str, optional`): 말뭉치를 인코딩할 때 사용할 프롬프트의 이름입니다. 기본값은 None입니다.
- **`write_predictions`** (`bool`): 예측을 JSONL 파일에 쓸지 여부입니다. 기본값은 False입니다. 미리 계산된 예측을 받는 [`ReciprocalRankFusionEvaluator`](#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 사용할 수 있으므로 다운스트림 평가에 유용할 수 있습니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseInformationRetrievalEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load the NFcorpus IR dataset (https://huggingface.co/datasets/BeIR/nfcorpus, https://huggingface.co/datasets/BeIR/nfcorpus-qrels)
corpus = load_dataset("BeIR/nfcorpus", "corpus", split="corpus")
queries = load_dataset("BeIR/nfcorpus", "queries", split="queries")
relevant_docs_data = load_dataset("BeIR/nfcorpus-qrels", split="test")

# For this dataset, we want to concatenate the title and texts for the corpus
corpus = corpus.map(lambda x: {"text": x["title"] + " " + x["text"]}, remove_columns=["title"])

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

# Given queries, a corpus and a mapping with relevant documents, the SparseInformationRetrievalEvaluator computes different IR metrics.
ir_evaluator = SparseInformationRetrievalEvaluator(
    queries=queries,
    corpus=corpus,
    relevant_docs=relevant_docs,
    name="BeIR-nfcorpus-subset-test",
    show_progress_bar=True,
    batch_size=16,
)

# Run evaluation
results = ir_evaluator(model)
'''
Queries: 323
Corpus: 3269

Score-Function: dot
Accuracy@1: 49.23%
Accuracy@3: 63.47%
Accuracy@5: 66.56%
Accuracy@10: 71.83%
Precision@1: 49.23%
Precision@3: 39.63%
Precision@5: 33.13%
Precision@10: 25.23%
Recall@1: 6.08%
Recall@3: 11.60%
Recall@5: 13.47%
Recall@10: 17.01%
MRR@10: 0.5706
NDCG@10: 0.3530
MAP@100: 0.1778
Model Query Sparsity: Active Dimensions: 40.0, Sparsity Ratio: 0.9987
Model Corpus Sparsity: Active Dimensions: 206.2, Sparsity Ratio: 0.9932
Average FLOPS: 4.66
'''
# Print the results
print(f"Primary metric: {ir_evaluator.primary_metric}")
# => Primary metric: BeIR-nfcorpus-subset-test_dot_ndcg@10
print(f"Primary metric value: {results[ir_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.3530
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_information_retrieval.py#L24-L317)


## SparseNanoBEIREvaluator


### `SparseNanoBEIREvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator(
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
    max_active_dims: int | None = None,
    score_functions: dict[str, Callable[[Tensor, Tensor], Tensor]] | None = None,
    main_score_function: str | SimilarityFunction | None = None,
    aggregate_fn: Callable[[list[float]], float] = np.mean,
    aggregate_key: str = 'mean',
    query_prompts: str | dict[str, str] | None = None,
    corpus_prompts: str | dict[str, str] | None = None,
    write_predictions: bool = False,
)
```

기반 클래스: `NanoBEIREvaluator`

이 평가기는 [`NanoBEIREvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.NanoBEIREvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

이 클래스는 정보 검색 데이터세트의 NanoBEIR 컬렉션으로 SparseEncoder 모델의 성능을 평가합니다.

NanoBEIR 컬렉션은 여러 BEIR 정보 검색 데이터세트의 축소판으로 구성되어 있어, 전체 규모의 BEIR 평가를 실행하기 전에 모델의 검색 성능을 빠르게 벤치마크하는 데 적합합니다. 데이터세트는 Hugging Face의 Sentence Transformers [NanoBEIR 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)에서 사용할 수 있습니다. 이 컬렉션은 Zeta Alpha의 [원본 컬렉션](https://huggingface.co/collections/zeta-alpha-ai/nanobeir)을 기본 [NanoBEIR-en](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en) 데이터세트로 재구성한 것이며, 여러 번역 버전도 함께 제공합니다. 이 평가기는 각 데이터세트와 평균에 대해 [`SparseInformationRetrievalEvaluator`](#sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator)와 같은 지표(즉 MRR, nDCG, Recall@k, Sparsity, FLOPS)를 반환합니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.
- **`score_functions`** (`Dict[str, Callable[[Tensor, Tensor], Tensor]]`): 점수 함수 이름을 점수 함수에 매핑하는 딕셔너리입니다. 기본값은 각 호출에 전달된 모델의 `similarity` 함수이므로, 평가기를 재사용하면 각 모델 자체의 유사도를 따릅니다.
- **`main_score_function`** (`Union[str, SimilarityFunction], optional`): 평가에 사용할 주 점수 함수입니다. 기본값은 None입니다.
- **`aggregate_fn`** (`Callable[[list[float]], float]`): 점수를 집계하는 함수입니다. 기본값은 np.mean입니다.
- **`aggregate_key`** (`str`): 집계된 점수에 사용할 키입니다. 기본값은 "mean"입니다.
- **`query_prompts`** (`str | dict[str, str], optional`): 쿼리에 추가할 프롬프트입니다. 문자열이면 모든 쿼리에 같은 프롬프트를 추가합니다. 딕셔너리이면 dataset_names의 모든 데이터세트가 키로 있을 것으로 기대합니다.
- **`corpus_prompts`** (`str | dict[str, str], optional`): 말뭉치에 추가할 프롬프트입니다. 문자열이면 모든 말뭉치에 같은 프롬프트를 추가합니다. 딕셔너리이면 dataset_names의 모든 데이터세트가 키로 있을 것으로 기대합니다.
- **`write_predictions`** (`bool`): 예측을 JSONL 파일에 쓸지 여부입니다. 기본값은 False입니다. 미리 계산된 예측을 받는 [`ReciprocalRankFusionEvaluator`](#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 사용할 수 있으므로 다운스트림 평가에 유용할 수 있습니다.

!!! tip

    여러 언어에 사용할 수 있는 유효한 NanoBEIR `dataset_id` 옵션은 [Hugging Face의 NanoBEIR 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)을 참고하세요.

**예제**

```python
import logging

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

datasets = ["QuoraRetrieval", "MSMARCO"]

evaluator = SparseNanoBEIREvaluator(
    dataset_names=datasets,
    show_progress_bar=True,
    batch_size=32,
)

# Run evaluation
results = evaluator(model)
'''
Evaluating NanoQuoraRetrieval
Information Retrieval Evaluation of the model on the NanoQuoraRetrieval dataset:
Queries: 50
Corpus: 5046

Score-Function: dot
Accuracy@1: 92.00%
Accuracy@3: 96.00%
Accuracy@5: 98.00%
Accuracy@10: 100.00%
Precision@1: 92.00%
Precision@3: 40.00%
Precision@5: 24.80%
Precision@10: 13.20%
Recall@1: 79.73%
Recall@3: 92.53%
Recall@5: 94.93%
Recall@10: 98.27%
MRR@10: 0.9439
NDCG@10: 0.9339
MAP@100: 0.9070
Model Query Sparsity: Active Dimensions: 59.4, Sparsity Ratio: 0.9981
Model Corpus Sparsity: Active Dimensions: 61.9, Sparsity Ratio: 0.9980
Average FLOPS: 4.10

Information Retrieval Evaluation of the model on the NanoMSMARCO dataset:
Queries: 50
Corpus: 5043

Score-Function: dot
Accuracy@1: 48.00%
Accuracy@3: 74.00%
Accuracy@5: 76.00%
Accuracy@10: 86.00%
Precision@1: 48.00%
Precision@3: 24.67%
Precision@5: 15.20%
Precision@10: 8.60%
Recall@1: 48.00%
Recall@3: 74.00%
Recall@5: 76.00%
Recall@10: 86.00%
MRR@10: 0.6191
NDCG@10: 0.6780
MAP@100: 0.6277
Model Query Sparsity: Active Dimensions: 45.4, Sparsity Ratio: 0.9985
Model Corpus Sparsity: Active Dimensions: 122.6, Sparsity Ratio: 0.9960
Average FLOPS: 2.41

Average Queries: 50.0
Average Corpus: 5044.5
Aggregated for Score Function: dot
Accuracy@1: 70.00%
Accuracy@3: 85.00%
Accuracy@5: 87.00%
Accuracy@10: 93.00%
Precision@1: 70.00%
Recall@1: 63.87%
Precision@3: 32.33%
Recall@3: 83.27%
Precision@5: 20.00%
Recall@5: 85.47%
Precision@10: 10.90%
Recall@10: 92.13%
MRR@10: 0.7815
NDCG@10: 0.8060
MAP@100: 0.7674
Model Query Sparsity: Active Dimensions: 52.4, Sparsity Ratio: 0.9983
Model Corpus Sparsity: Active Dimensions: 92.2, Sparsity Ratio: 0.9970
Average FLOPS: 2.59
'''
# Print the results
print(f"Primary metric: {evaluator.primary_metric}")
# => Primary metric: NanoBEIR_mean_dot_ndcg@10
print(f"Primary metric value: {results[evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.8060
```

사용자 정의 데이터세트나 번역된 데이터세트로 평가하는 예는 다음과 같습니다.

```python
import logging
from pprint import pprint

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

model = SparseEncoder("opensearch-project/opensearch-neural-sparse-encoding-multilingual-v1")
evaluator = SparseNanoBEIREvaluator(
    dataset_names=["msmarco", "nq"],
    dataset_id="lightonai/NanoBEIR-de",
    batch_size=32,
)
results = evaluator(model)
print(results[evaluator.primary_metric])
pprint({key: value for key, value in results.items() if "ndcg@10" in key})
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_nano_beir.py#L28-L332)


## SparseEmbeddingSimilarityEvaluator


### `SparseEmbeddingSimilarityEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator(
    sentences1: list[str],
    sentences2: list[str],
    scores: list[float],
    batch_size: int = 16,
    main_similarity: str | SimilarityFunction | None = None,
    similarity_fn_names: list[Literal['cosine', 'euclidean', 'manhattan', 'dot']] | None = None,
    name: str = '',
    show_progress_bar: bool = False,
    write_csv: bool = True,
    max_active_dims: int | None = None,
)
```

기반 클래스: `EmbeddingSimilarityEvaluator`

이 평가기는 [`EmbeddingSimilarityEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder, SimilarityFunction
from sentence_transformers.sparse_encoder.evaluation import SparseEmbeddingSimilarityEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load the STSB dataset (https://huggingface.co/datasets/sentence-transformers/stsb)
eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")

# Initialize the evaluator
dev_evaluator = SparseEmbeddingSimilarityEvaluator(
    sentences1=eval_dataset["sentence1"],
    sentences2=eval_dataset["sentence2"],
    scores=eval_dataset["score"],
    main_similarity=SimilarityFunction.COSINE, # even though the model is trained with dot, we need to set it to cosine for evaluation as the score in the dataset is cosine similarity
    name="sts_dev",
)
results = dev_evaluator(model)
'''
EmbeddingSimilarityEvaluator: Evaluating the model on the sts_dev dataset:
Cosine-Similarity:      Pearson: 0.8429 Spearman: 0.8366
Model Sparsity: Active Dimensions: 78.3, Sparsity Ratio: 0.9974
'''
# Print the results
print(f"Primary metric: {dev_evaluator.primary_metric}")
# => Primary metric: sts_dev_spearman_cosine
print(f"Primary metric value: {results[dev_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.8366
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_embedding_similarity.py#L22-L169)


## SparseBinaryClassificationEvaluator


### `SparseBinaryClassificationEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseBinaryClassificationEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseBinaryClassificationEvaluator(
    sentences1: list[str],
    sentences2: list[str],
    labels: list[int],
    name: str = '',
    batch_size: int = 32,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    max_active_dims: int | None = None,
    similarity_fn_names: list[Literal['cosine', 'dot', 'euclidean', 'manhattan']] | None = None,
)
```

기반 클래스: `BinaryClassificationEvaluator`

이 평가기는 [`BinaryClassificationEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.BinaryClassificationEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.
- **`similarity_fn_names`** (`Optional[List[Literal["cosine", "dot", "euclidean", "manhattan"]]], optional`): 사용할 유사도 함수입니다. 지정하지 않으면 모델의 `similarity_fn_name` 어트리뷰트를 사용합니다. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseBinaryClassificationEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S", level=logging.INFO)

# Initialize the SPLADE model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load a dataset with two text columns and a class label column (https://huggingface.co/datasets/sentence-transformers/quora-duplicates)
eval_dataset = load_dataset("sentence-transformers/quora-duplicates", "pair-class", split="train[-1000:]")

# Initialize the evaluator
binary_acc_evaluator = SparseBinaryClassificationEvaluator(
    sentences1=eval_dataset["sentence1"],
    sentences2=eval_dataset["sentence2"],
    labels=eval_dataset["label"],
    name="quora_duplicates_dev",
    show_progress_bar=True,
    similarity_fn_names=["cosine", "dot", "euclidean", "manhattan"],
)
results = binary_acc_evaluator(model)
'''
Accuracy with Cosine-Similarity:             75.00      (Threshold: 0.8668)
F1 with Cosine-Similarity:                   67.22      (Threshold: 0.5974)
Precision with Cosine-Similarity:            54.18
Recall with Cosine-Similarity:               88.51
Average Precision with Cosine-Similarity:    67.81
Matthews Correlation with Cosine-Similarity: 49.56

Accuracy with Dot-Product:             76.50    (Threshold: 23.4236)
F1 with Dot-Product:                   67.00    (Threshold: 19.0094)
Precision with Dot-Product:            55.93
Recall with Dot-Product:               83.54
Average Precision with Dot-Product:    65.89
Matthews Correlation with Dot-Product: 48.88

Accuracy with Euclidean-Distance:             74.40     (Threshold: 2.5143)
F1 with Euclidean-Distance:                   63.38     (Threshold: 5.2380)
Precision with Euclidean-Distance:            48.98
Recall with Euclidean-Distance:               89.75
Average Precision with Euclidean-Distance:    65.34
Matthews Correlation with Euclidean-Distance: 43.09

Accuracy with Manhattan-Distance:             72.40     (Threshold: 11.8888)
F1 with Manhattan-Distance:                   62.62     (Threshold: 31.5751)
Precision with Manhattan-Distance:            48.09
Recall with Manhattan-Distance:               89.75
Average Precision with Manhattan-Distance:    60.15
Matthews Correlation with Manhattan-Distance: 41.73

Model Sparsity: Active Dimensions: 61.3, Sparsity Ratio: 0.9980
'''
# Print the results
print(f"Primary metric: {binary_acc_evaluator.primary_metric}")
# => Primary metric: quora_duplicates_dev_max_ap
print(f"Primary metric value: {results[binary_acc_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.6781
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_binary_classification.py#L21-L191)


## SparseTripletEvaluator


### `SparseTripletEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator(
    anchors: list[str],
    positives: list[str],
    negatives: list[str],
    main_similarity_function: str | SimilarityFunction | None = None,
    margin: float | dict[str, float] | None = None,
    name: str = '',
    batch_size: int = 16,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    max_active_dims: int | None = None,
    similarity_fn_names: list[Literal['cosine', 'dot', 'euclidean', 'manhattan']] | None = None,
    main_distance_function: str | SimilarityFunction | None = 'deprecated',
)
```

기반 클래스: `TripletEvaluator`

이 평가기는 [`TripletEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.TripletEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

트리플렛 (sentence, positive_example, negative_example)을 기준으로 모델을 평가합니다. `similarity(sentence, positive_example) < similarity(sentence, negative_example) + margin`인지 확인합니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.
- **`similarity_fn_names`** (`List[str], optional`): 평가할 유사도 함수 이름의 리스트입니다. 지정하지 않으면 `model.similarity_fn_name`을 사용해 평가합니다. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseTripletEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load triplets from the AllNLI dataset
# The dataset contains triplets of (anchor, positive, negative) sentences
dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="dev[:1000]")

# Initialize the SparseTripletEvaluator
evaluator = SparseTripletEvaluator(
    anchors=dataset[:1000]["anchor"],
    positives=dataset[:1000]["positive"],
    negatives=dataset[:1000]["negative"],
    name="all_nli_dev",
    batch_size=32,
    show_progress_bar=True,
)

# Run the evaluation
results = evaluator(model)
'''
TripletEvaluator: Evaluating the model on the all_nli_dev dataset:
Accuracy Dot Similarity:        85.40%
Model Anchor Sparsity: Active Dimensions: 103.0, Sparsity Ratio: 0.9966
Model Positive Sparsity: Active Dimensions: 67.4, Sparsity Ratio: 0.9978
Model Negative Sparsity: Active Dimensions: 65.9, Sparsity Ratio: 0.9978
'''
# Print the results
print(f"Primary metric: {evaluator.primary_metric}")
# => Primary metric: all_nli_dev_dot_accuracy
print(f"Primary metric value: {results[evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.8540
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_triplet.py#L23-L199)


## SparseRerankingEvaluator


### `SparseRerankingEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseRerankingEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseRerankingEvaluator(
    samples: list[dict[str, str | list[str]]],
    at_k: int = 10,
    name: str = '',
    write_csv: bool = True,
    similarity_fct: Callable[[torch.Tensor, torch.Tensor], torch.Tensor] | None = None,
    batch_size: int = 64,
    show_progress_bar: bool = False,
    use_batched_encoding: bool = True,
    max_active_dims: int | None = None,
    mrr_at_k: int | None = None,
)
```

기반 클래스: `RerankingEvaluator`

이 평가기는 [`RerankingEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.RerankingEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

이 클래스는 재순위화(re-ranking) 작업에 대해 SparseEncoder 모델을 평가합니다.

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
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.
- **`mrr_at_k`** (`Optional[int], optional`): 사용 중단된 매개변수입니다. 대신 `at_k`를 사용하세요. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseRerankingEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load a dataset with queries, positives, and negatives
eval_dataset = load_dataset("microsoft/ms_marco", "v1.1", split="validation").select(range(1000))

samples = [
    {
        "query": sample["query"],
        "positive": [
            text
            for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"])
            if is_selected
        ],
        "negative": [
            text
            for is_selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"])
            if not is_selected
        ],
    }
    for sample in eval_dataset
]


# Now evaluate using only the documents from the 1000 samples
reranking_evaluator = SparseRerankingEvaluator(
    samples=samples,
    name="ms-marco-dev-small",
    show_progress_bar=True,
    batch_size=32,
)

results = reranking_evaluator(model)
'''
RerankingEvaluator: Evaluating the model on the ms-marco-dev-small dataset:
Queries: 967         Positives: Min 1.0, Mean 1.1, Max 3.0   Negatives: Min 1.0, Mean 7.1, Max 9.0
MAP: 62.28
MRR@10: 62.99
NDCG@10: 71.84
Model Query Sparsity: Active Dimensions: 42.2, Sparsity Ratio: 0.9986
Model Corpus Sparsity: Active Dimensions: 126.5, Sparsity Ratio: 0.9959
'''
# Print the results
print(f"Primary metric: {reranking_evaluator.primary_metric}")
# => Primary metric: ms-marco-dev-small_ndcg@10
print(f"Primary metric value: {results[reranking_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.7184
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_reranking.py#L22-L203)


## SparseTranslationEvaluator


### `SparseTranslationEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseTranslationEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseTranslationEvaluator(
    source_sentences: list[str],
    target_sentences: list[str],
    show_progress_bar: bool = False,
    batch_size: int = 16,
    name: str = '',
    print_wrong_matches: bool = False,
    write_csv: bool = True,
    max_active_dims: int | None = None,
)
```

기반 클래스: `TranslationEvaluator`

이 평가기는 [`TranslationEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.TranslationEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

서로 다른 언어로 된 두 문장 집합, 예를 들어 (en_1, en_2, en_3...)와 (fr_1, fr_2, fr_3, ...)이 주어지고 fr_i가 en_i의 번역이라고 가정합니다. 가장 비슷한 문장의 텍스트가 예상 번역과 같은지 확인합니다. 양방향으로 정확도를 계산합니다.

**매개변수**

- **`source_sentences`** (`List[str]`): 원본 언어로 된 문장의 리스트입니다.
- **`target_sentences`** (`List[str]`): 목표 언어로 된 문장의 리스트입니다.
- **`show_progress_bar`** (`bool`): 임베딩을 계산할 때 진행 표시줄을 표시할지 여부입니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 16입니다.
- **`name`** (`str`): 평가기의 이름입니다. 기본값은 빈 문자열입니다.
- **`print_wrong_matches`** (`bool`): 잘못된 일치 항목을 출력할지 여부입니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 평가 결과를 CSV 파일에 쓸지 여부입니다. 기본값은 True입니다.
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseTranslationEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model, not mutilingual but hope to see some on the hub soon
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load a parallel sentences dataset
dataset = load_dataset("sentence-transformers/parallel-sentences-news-commentary", "en-nl", split="train[:1000]")

# Initialize the TranslationEvaluator using the same texts from two languages
translation_evaluator = SparseTranslationEvaluator(
    source_sentences=dataset["english"],
    target_sentences=dataset["non_english"],
    name="news-commentary-en-nl",
)
results = translation_evaluator(model)
'''
Evaluating translation matching Accuracy of the model on the news-commentary-en-nl dataset:
Accuracy src2trg: 41.40
Accuracy trg2src: 47.60
Model Sparsity: Active Dimensions: 112.3, Sparsity Ratio: 0.9963
'''
# Print the results
print(f"Primary metric: {translation_evaluator.primary_metric}")
# => Primary metric: news-commentary-en-nl_mean_accuracy
print(f"Primary metric value: {results[translation_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.4450
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_translation.py#L23-L157)


## SparseMSEEvaluator


### `SparseMSEEvaluator` {#sentence_transformers.sparse_encoder.evaluation.SparseMSEEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.SparseMSEEvaluator(
    source_sentences: list[str],
    target_sentences: list[str],
    teacher_model=None,
    show_progress_bar: bool = False,
    batch_size: int = 32,
    name: str = '',
    write_csv: bool = True,
    max_active_dims: int | None = None,
)
```

기반 클래스: `MSEEvaluator`

이 평가기는 [`MSEEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.MSEEvaluator)를 확장하지만, 희소 인코더 모델을 위해 특별히 설계되었습니다.

이 평가기는 아직 torch의 희소 텐서 표현을 활용하지 않으므로 메모리 문제가 발생할 수 있습니다.

계산한 문장 임베딩과 목표 문장 임베딩 사이의 평균 제곱 오차(x100)를 계산합니다.

MSE는 `||teacher.encode(source_sentences) - student.encode(target_sentences)||`로 계산합니다.

다국어 지식 증류(https://huggingface.co/papers/2004.09813)에서 source_sentences는 영어이고 target_sentences는 독일어, 중국어, 스페인어 등 다른 언어입니다.

**매개변수**

- **`source_sentences`** (`List[str]`): 교사 모델로 임베딩할 원본 문장입니다.
- **`target_sentences`** (`List[str]`): 학생 모델로 임베딩할 목표 문장입니다.
- **`teacher_model`** (`SparseEncoder, optional`): 원본 문장 임베딩을 계산할 교사 모델입니다.
- **`show_progress_bar`** (`bool, optional`): 임베딩을 계산할 때 진행 표시줄을 표시합니다. 기본값은 False입니다.
- **`batch_size`** (`int, optional`): 문장 임베딩을 계산할 배치 크기입니다. 기본값은 32입니다.
- **`name`** (`str, optional`): 평가기의 이름입니다. 기본값은 ""입니다.
- **`write_csv`** (`bool, optional`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`max_active_dims`** (`Optional[int], optional`): 사용할 활성 차원의 최대 수입니다. `None`이면 모델의 현재 `max_active_dims`를 사용합니다. 기본값은 None입니다.

**예제**

```python
import logging

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseMSEEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)

# Load a model
student_model = SparseEncoder("prithivida/Splade_PP_en_v1")
teacher_model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load any dataset with some texts
dataset = load_dataset("sentence-transformers/stsb", split="validation")
sentences = dataset["sentence1"] + dataset["sentence2"]

# Given queries, a corpus and a mapping with relevant documents, the SparseMSEEvaluator computes different MSE metrics.
mse_evaluator = SparseMSEEvaluator(
    source_sentences=sentences,
    target_sentences=sentences,
    teacher_model=teacher_model,
    name="stsb-dev",
)
results = mse_evaluator(student_model)
'''
MSE evaluation (lower = better) on the stsb-dev dataset:
MSE (*100):     0.034905
Model Sparsity: Active Dimensions: 54.6, Sparsity Ratio: 0.9982
'''
# Print the results
print(f"Primary metric: {mse_evaluator.primary_metric}")
# => Primary metric: stsb-dev_negative_mse
print(f"Primary metric value: {results[mse_evaluator.primary_metric]:.4f}")
# => Primary metric value: -0.0349
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/sparse_mse.py#L20-L170)


## ReciprocalRankFusionEvaluator


### `ReciprocalRankFusionEvaluator` {#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator}

```python
class sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator(
    dense_samples: list[dict[str, str | list[str]]],
    sparse_samples: list[dict[str, str | list[str]]],
    at_k: int = 10,
    rrf_k: int = 60,
    name: str = '',
    batch_size: int = 32,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    write_predictions: bool = False,
)
```

기반 클래스: `BaseEvaluator`

이 클래스는 상호 순위 융합(Reciprocal Rank Fusion, RRF)을 사용하는 하이브리드 검색 방식을 평가합니다.

쿼리 하나와 서로 다른 검색기(예: 희소 검색기와 밀집 검색기)의 순위 문서 리스트 두 개가 주어지면, RRF 공식으로 이들을 결합하고 MRR@k, NDCG@k, MAP 같은 지표를 계산합니다. MAP와 NDCG는 검색된 리스트에 없는 것을 포함해 알려진 모든 포지티브를 사용해 정규화합니다.

**매개변수**

- **`dense_samples`** (`list`): 밀집 검색기 결과를 담은 딕셔너리의 리스트입니다. 각 딕셔너리에는 다음이 있어야 합니다. - 'query_id': 쿼리의 ID - 'query': 검색 쿼리 텍스트 - 'positive': 관련 문서의 리스트 - 'documents': 검색된 문서의 순위 리스트
- **`sparse_samples`** (`list`): 같은 형식의 희소 검색기 결과를 담은 딕셔너리의 리스트입니다.
- **`at_k`** (`int`): MRR과 NDCG에서 상위 k개 문서만 고려합니다. MAP는 검색된 전체 순위를 사용합니다. 기본값은 10입니다.
- **`rrf_k`** (`int`): RRF 공식의 상수입니다. 기본값은 60입니다.
- **`name`** (`str`): 평가기의 이름입니다. 기본값은 ""입니다.
- **`batch_size`** (`int`): 평가에 사용하는 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool`): 진행 표시줄을 출력합니다. 기본값은 False입니다.
- **`write_csv`** (`bool`): 결과를 CSV 파일에 씁니다. 기본값은 True입니다.
- **`write_predictions`** (`bool`): 융합된 예측을 JSONL 파일에 쓸지 여부입니다. 기본값은 False입니다.

**예제**

사용 예는 [애플리케이션 > 검색 및 재순위화](../../../examples/sparse_encoder/applications/retrieve_rerank/README.md)를 참고하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/evaluation/reciprocal_rank_fusion.py#L17-L342)
