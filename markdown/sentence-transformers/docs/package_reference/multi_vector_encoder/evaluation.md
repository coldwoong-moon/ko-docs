<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가

`sentence_transformers.multi_vector_encoder.evaluation`은 다중 벡터(후기 상호작용) 모델에 맞춘 평가기를 정의합니다. 모든 평가기는 MaxSim으로 점수를 매기며, 다중 벡터 모델의 길이가 제각각인(ragged) 토큰별 임베딩을 받아들입니다.

## MultiVectorInformationRetrievalEvaluator


### `MultiVectorInformationRetrievalEvaluator` {#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorInformationRetrievalEvaluator}

```python
class sentence_transformers.multi_vector_encoder.evaluation.MultiVectorInformationRetrievalEvaluator(
    queries: dict[str, SingleInput],
    corpus: dict[str, SingleInput],
    relevant_docs: dict[str, set[str]],
    *,
    corpus_chunk_size: int = 5000,
    chunk_elements: int | None = None,
    token_pooling: BaseTokenPooling | None = None,
    score_functions: dict[str, Callable[[Tensor, Tensor], Tensor]] | None = None,
    **kwargs,
)
```

기반 클래스: `InformationRetrievalEvaluator`

정보 검색(IR) 태스크에서 [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델을 평가합니다. 모델은 쿼리마다 ColBERT 방식의 MaxSim 점수 계산으로 말뭉치에서 가장 가까운 상위 k개 문서를 검색하고, 제공된 관련성 판정을 기준으로 표준 IR 지표(MRR@k, NDCG@k, Recall@k, Precision@k, Accuracy@k, MAP@k)를 보고합니다.

**매개변수**

- **`queries`** (`Dict[str, str]`): 쿼리 ID를 쿼리 텍스트에 매핑한 것입니다.
- **`corpus`** (`Dict[str, str]`): 문서 ID를 문서 텍스트에 매핑한 것입니다.
- **`relevant_docs`** (`Dict[str, Set[str]]`): 쿼리 ID를 관련 문서 ID의 집합에 매핑한 것입니다.
- **`corpus_chunk_size`** (`int`): 한 번의 왕복에서 인코딩하고 점수를 매길 문서 수입니다. 값이 크면 더 많은 문서 임베딩이 한꺼번에 메모리에 유지되지만 인코딩 왕복 횟수는 줄어듭니다. 기본값은 5000입니다.
- **`chunk_elements`** (`int, optional`): MaxSim 점수 계산의 4차원 중간 결과 `(batch_q, chunk, q_tokens, d_tokens)`에 대한 요소 수 예산입니다. [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)에 전달되며, 이 함수는 쿼리 수와 문서 길이에 맞춰 조정하면서 예산 안에서 문서 청크를 채웁니다. 기본값은 None입니다(maxsim의 요소 1억 개 예산으로, 최대 약 400MB이고 bf16 / fp16에서는 그 절반입니다). 평가 메모리를 줄이려면 값을 낮추세요.
- **`score_functions`** (`Dict[str, Callable], optional`): 기본 점수 계산 방식을 재정의합니다. 기본 방식은 호출 시점에 모델의 `similarity_fn_name`에서 결정됩니다(`chunk_elements`를 지정했다면 이를 적용합니다). 선택한 콜러블은 `(queries, documents)` 토큰 텐서를 받아 `(num_queries, num_documents)` 점수 행렬을 반환해야 합니다. XTR 점수 계산은 전체 후보 집합에 걸쳐 전역 상위 k개를 구하므로 말뭉치를 청크별로 채점하는 이 평가기와 호환되지 않아 여기서는 지원되지 않습니다.
- **`mrr_at_k`** (`List[int]`): MRR의 k 값입니다. 기본값은 `[10]`입니다.
- **`ndcg_at_k`** (`List[int]`): NDCG의 k 값입니다. 기본값은 `[10]`입니다.
- **`accuracy_at_k`** (`List[int]`): 정확도의 k 값입니다. 기본값은 `[1, 3, 5, 10]`입니다.
- **`precision_recall_at_k`** (`List[int]`): 정밀도와 재현율의 k 값입니다. 기본값은 `[1, 3, 5, 10]`입니다.
- **`map_at_k`** (`List[int]`): MAP의 k 값입니다. 기본값은 `[100]`입니다.
- **`show_progress_bar`** (`bool`): 평가하는 동안 진행률 표시줄을 표시합니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 인코딩할 때 사용하는 입력별 배치 크기입니다. 기본값은 32입니다.
- **`name`** (`str`): 평가 이름입니다(CSV 파일과 예측 파일 이름에서 데이터세트를 나타내는 부분으로 사용됩니다). 기본값은 `""`입니다.
- **`write_csv`** (`bool`): 호출별 지표 값을 `Information-Retrieval_evaluation_<name>_results.csv`에 덧붙입니다. 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 점수를 매기기 전에 각 토큰 임베딩을 잘라 내고 L2 정규화합니다. 기본값은 None입니다(모델의 기본 차원 사용).
- **`token_pooling`** (`BaseTokenPooling, optional`): 인코딩 중에 적용하는 풀링입니다. 어떤 입력을 풀링할지는 풀러의 `tasks`가 결정합니다. 기본값은 None입니다(모델의 기본 풀러 사용).
- **`main_score_function`** (`str or SimilarityFunction, optional`): 모델 카드와 트레이너에서 기본 지표로 취급할 점수 함수 키입니다. 기본값은 None입니다(`score_functions`의 첫 번째 키 또는 유일한 키 사용).
- **`query_prompt`** (`str, optional`): 인코딩할 때 모든 쿼리 앞에 붙이는 프롬프트입니다. 기본값은 None입니다.
- **`query_prompt_name`** (`str, optional`): 쿼리 앞에 붙일, 모델에 등록된 프롬프트의 이름입니다. `query_prompt`와 함께 사용할 수 없습니다. 기본값은 None입니다.
- **`corpus_prompt`** (`str, optional`): 모든 말뭉치 문서 앞에 붙이는 프롬프트입니다. 기본값은 None입니다.
- **`corpus_prompt_name`** (`str, optional`): 말뭉치 문서 앞에 붙일, 모델에 등록된 프롬프트의 이름입니다. `corpus_prompt`와 함께 사용할 수 없습니다. 기본값은 None입니다.
- **`write_predictions`** (`bool`): 쿼리별 상위 k개 예측을 [`ReciprocalRankFusionEvaluator`](../sparse_encoder/evaluation.md#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 알맞은 JSONL 파일에 기록합니다. 기본값은 False입니다.

**예제**

```python
from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorInformationRetrievalEvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")

# Load NanoMSMARCO subsets and convert to the evaluator's dict format.
corpus_ds = load_dataset("sentence-transformers/NanoBEIR-en", "corpus", split="NanoMSMARCO")
queries_ds = load_dataset("sentence-transformers/NanoBEIR-en", "queries", split="NanoMSMARCO")
qrels_ds = load_dataset("sentence-transformers/NanoBEIR-en", "qrels", split="NanoMSMARCO")

corpus = {row["_id"]: row["text"] for row in corpus_ds}
queries = {row["_id"]: row["text"] for row in queries_ds}
relevant_docs = {}
for row in qrels_ds:
    relevant_docs.setdefault(row["query-id"], set()).add(row["corpus-id"])

evaluator = MultiVectorInformationRetrievalEvaluator(
    queries=queries,
    corpus=corpus,
    relevant_docs=relevant_docs,
    name="NanoMSMARCO",
)
results = evaluator(model)
print(results[evaluator.primary_metric])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/evaluation/information_retrieval.py#L28-L228)


## MultiVectorNanoBEIREvaluator


### `MultiVectorNanoBEIREvaluator` {#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator}

```python
class sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator(
    *args,
    corpus_chunk_size: int = 5000,
    chunk_elements: int | None = None,
    token_pooling: BaseTokenPooling | None = None,
    name: str = '',
    **kwargs,
)
```

기반 클래스: `NanoBEIREvaluator`

[NanoBEIR 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)에서 [`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델을 평가합니다.

NanoBEIR는 [BEIR](https://github.com/beir-cellar/beir)의 축소판으로(하위 집합마다 쿼리 약 50개와 문서 5,000개), 전체 규모의 BEIR 평가를 실행하기 전에 검색 품질을 빠르게 벤치마킹하는 데 사용됩니다. 이 평가기는 요청한 Nano-* 하위 집합마다 `MultiVectorInformationRetrievalEvaluator`를 실행하고, 데이터세트마다 동일한 IR 지표(MRR@k, NDCG@k, Recall@k, Precision@k, Accuracy@k, MAP@k)를 보고하며, 끝으로 이를 전체 데이터세트에 걸쳐 집계합니다.

**매개변수**

- **`dataset_names`** (`List[str], optional`): 평가할 NanoBEIR 하위 집합의 짧은 이름입니다(`"climatefever"`, `"dbpedia"`, `"fever"`, `"fiqa2018"`, `"hotpotqa"`, `"msmarco"`, `"nfcorpus"`, `"nq"`, `"quoraretrieval"`, `"scidocs"`, `"arguana"`, `"scifact"`, `"touche2020"`). 기본값은 모든 하위 집합입니다.
- **`dataset_id`** (`str`): 말뭉치, 쿼리, qrels 하위 집합을 호스팅하는 HuggingFace 데이터세트 ID입니다. 기본값은 `"sentence-transformers/NanoBEIR-en"`입니다. 영어가 아닌 언어로 평가하려면 NanoBEIR 컬렉션의 번역된 변형으로 바꾸세요.
- **`corpus_chunk_size`** (`int`): 한 번의 왕복에서 인코딩하고 점수를 매길 문서 수입니다. 값이 크면 더 많은 문서 임베딩이 한꺼번에 메모리에 유지되지만 인코딩 왕복 횟수는 줄어듭니다. 기본값은 5000입니다.
- **`chunk_elements`** (`int, optional`): MaxSim 점수 계산의 4차원 중간 결과 `(batch_q, chunk, q_tokens, d_tokens)`에 대한 요소 수 예산입니다. [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim)에 전달되며, 이 함수는 쿼리 수와 문서 길이에 맞춰 조정하면서 예산 안에서 문서 청크를 채웁니다. 기본값은 None입니다(maxsim의 요소 1억 개 예산으로, 최대 약 400MB이고 bf16 / fp16에서는 그 절반입니다). 평가 메모리를 줄이려면 값을 낮추세요.
- **`mrr_at_k`** (`List[int]`): MRR의 k 값입니다. 기본값은 `[10]`입니다.
- **`ndcg_at_k`** (`List[int]`): NDCG의 k 값입니다. 기본값은 `[10]`입니다.
- **`accuracy_at_k`** (`List[int]`): 정확도의 k 값입니다. 기본값은 `[1, 3, 5, 10]`입니다.
- **`precision_recall_at_k`** (`List[int]`): 정밀도와 재현율의 k 값입니다. 기본값은 `[1, 3, 5, 10]`입니다.
- **`map_at_k`** (`List[int]`): MAP의 k 값입니다. 기본값은 `[100]`입니다.
- **`show_progress_bar`** (`bool`): 평가하는 동안 진행률 표시줄을 표시합니다. 기본값은 False입니다.
- **`batch_size`** (`int`): 인코딩할 때 사용하는 입력별 배치 크기입니다. 기본값은 32입니다.
- **`write_csv`** (`bool`): 호출별 지표 값을 CSV 파일에 덧붙입니다(평가 호출마다 한 행). 기본값은 True입니다.
- **`truncate_dim`** (`int, optional`): 점수를 매기기 전에 각 토큰 임베딩을 잘라 내고 L2 정규화합니다. 차원을 명시하면 평가기 이름 뒤에 붙습니다. 기본값은 None입니다(모델의 기본 차원 사용).
- **`token_pooling`** (`BaseTokenPooling, optional`): 인코딩 중에 적용하는 풀링입니다. 어떤 입력을 풀링할지는 풀러의 `tasks`가 결정합니다. 풀러를 명시하면 평가기 이름에 짧은 구성 레이블이 추가됩니다. 기본값은 None입니다(모델의 기본 풀러 사용).
- **`name`** (`str`): 집계 지표와 데이터세트별 지표의 이름, 그리고 출력 파일에 붙이는 선택적 접두사입니다. 짧은 구성 레이블이 같은 풀러에는 서로 다른 이름을 사용하세요. 기본값은 ""입니다.
- **`score_functions`** (`Dict[str, Callable], optional`): 하위 집합별 기본 점수 계산 방식을 재정의합니다. `MultiVectorInformationRetrievalEvaluator`를 참고하세요. 기본값은 None입니다.
- **`main_score_function`** (`str or SimilarityFunction, optional`): 모델 카드와 트레이너에서 기본 지표로 취급할 점수 함수 키입니다. 기본값은 None입니다.
- **`aggregate_fn`** (`Callable[[List[float]], float]`): 하위 집합별 점수를 최상위 요약으로 집계하는 방식입니다. 기본값은 `np.mean`입니다.
- **`aggregate_key`** (`str`): 집계된 지표의 키에 사용하는 접미사입니다. 기본값은 `"mean"`입니다.
- **`query_prompts`** (`str or Dict[str, str], optional`): 쿼리 앞에 붙이는 프롬프트입니다. 문자열은 모든 데이터세트에 적용됩니다. `dataset_names` 항목을 키로 하는 딕셔너리를 사용하면 데이터세트마다 프롬프트를 설정할 수 있습니다. 기본값은 None입니다.
- **`corpus_prompts`** (`str or Dict[str, str], optional`): 말뭉치 문서 앞에 붙이는 프롬프트입니다. 문자열과 딕셔너리의 의미는 `query_prompts`와 같습니다. 기본값은 None입니다.
- **`write_predictions`** (`bool`): 쿼리별 상위 k개 예측을 [`ReciprocalRankFusionEvaluator`](../sparse_encoder/evaluation.md#sentence_transformers.sparse_encoder.evaluation.ReciprocalRankFusionEvaluator)의 입력으로 알맞은 JSONL 파일에 기록합니다. 기본값은 False입니다.

**예제**

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")

evaluator = MultiVectorNanoBEIREvaluator(dataset_names=["msmarco", "nfcorpus"])
results = evaluator(model)
print(results[evaluator.primary_metric])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/evaluation/nano_beir.py#L16-L150)


## MultiVectorTripletEvaluator


### `MultiVectorTripletEvaluator` {#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorTripletEvaluator}

```python
class sentence_transformers.multi_vector_encoder.evaluation.MultiVectorTripletEvaluator(
    *args,
    token_pooling: BaseTokenPooling | None = None,
    **kwargs,
)
```

기반 클래스: `TripletEvaluator`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 트리플렛 평가기입니다.

`(anchor, positive, negative)` 트리플렛이 주어지면 `MaxSim(anchor, positive) > MaxSim(anchor, negative) + margin`이 얼마나 자주 성립하는지 확인합니다. 앵커는 (쿼리 접두사와 길이를 적용해) `encode_query()`로 인코딩합니다. 포지티브와 네거티브는 `encode_document()`로 인코딩합니다. `truncate_dim`은 토큰 임베딩을 잘라 내고 L2 정규화하며, `token_pooling`은 풀러의 `tasks`에 따라 풀링을 적용합니다. None이면 둘 다 모델의 인코딩 기본값을 사용합니다.

`margin` 딕셔너리는 지원되는 유사도인 `maxsim` 또는 `meanmaxsim`을 키로 사용해야 합니다(실수를 지정하면 둘 다에 적용됩니다). 두 유사도에는 서로 다른 마진이 필요합니다. MaxSim은 토큰별 최댓값을 쿼리 토큰 전체에 걸쳐 더하므로 점수가 쿼리 길이에 따라 커지지만(정규화된 임베딩에서는 쿼리 토큰당 약 1점), MeanMaxSim은 이를 토큰 수로 나누므로 코사인의 `[-1, 1]` 범위에 들어갑니다.

**예제**

```python
from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorTripletEvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")

dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="dev")

evaluator = MultiVectorTripletEvaluator(
    anchors=dataset[:1000]["anchor"],
    positives=dataset[:1000]["positive"],
    negatives=dataset[:1000]["negative"],
    name="all-nli-dev",
)
results = evaluator(model)
print(results[evaluator.primary_metric])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/evaluation/triplet.py#L21-L100)


## MultiVectorRerankingEvaluator


### `MultiVectorRerankingEvaluator` {#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorRerankingEvaluator}

```python
class sentence_transformers.multi_vector_encoder.evaluation.MultiVectorRerankingEvaluator(
    samples: list[dict],
    *,
    at_k: int = 10,
    name: str = '',
    write_csv: bool = True,
    similarity_fct: Callable[[Tensor | list[Tensor], list[Tensor]], Tensor] | None = None,
    batch_size: int = 16,
    show_progress_bar: bool = False,
    use_batched_encoding: bool = True,
    truncate_dim: int | None = None,
    token_pooling: BaseTokenPooling | None = None,
)
```

기반 클래스: `RerankingEvaluator`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 리랭킹 평가기입니다.

각 쿼리의 후보 문서를 모델의 다중 벡터 유사도(기본적으로 MaxSim)로 채점하고, `positive` 문서를 관련성 정답으로 삼아 MAP, MRR@k, NDCG@k를 보고합니다. 다중 벡터 모델을 2단계 리랭커로 평가할 때 유용합니다. 1단계 리트리버가 쿼리마다 후보(포지티브와 방해 문서가 섞인 것)를 반환하면 다중 벡터 모델이 이를 다시 채점합니다.

전체 인수 목록과 `samples` 형식은 [`RerankingEvaluator`](../sentence_transformer/evaluation.md#sentence_transformers.sentence_transformer.evaluation.RerankingEvaluator)를 참고하세요. 이 서브클래스는 `encode_query`와 `encode_document`를 통해 쿼리와 문서를 비대칭으로 인코딩하고, 각 텍스트의 토큰 임베딩을 텐서의 리스트로 유지합니다. 각 쿼리를 쿼리 하나짜리 배치로 모델의 다중 벡터 유사도에 전달하므로, 쿼리의 토큰은 모든 후보 문서에 대해 채점됩니다. `truncate_dim`은 토큰 임베딩을 잘라 내고 L2 정규화하며, `token_pooling`은 풀러의 `tasks`에 따라 풀링을 적용합니다. None이면 둘 다 모델의 인코딩 기본값을 사용합니다.

**예제**

```python
from datasets import load_dataset

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorRerankingEvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")

# Each sample pairs a query with its relevant documents and the first-stage distractors.
eval_dataset = load_dataset("microsoft/ms_marco", "v1.1", split="validation").select(range(100))
samples = [
    {
        "query": sample["query"],
        "positive": [
            text
            for selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"])
            if selected
        ],
        "negative": [
            text
            for selected, text in zip(sample["passages"]["is_selected"], sample["passages"]["passage_text"])
            if not selected
        ],
    }
    for sample in eval_dataset
]

evaluator = MultiVectorRerankingEvaluator(samples=samples, name="ms-marco-dev")
results = evaluator(model)
print(results[evaluator.primary_metric])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/evaluation/reranking.py#L18-L137)


## MultiVectorDistillationEvaluator


### `MultiVectorDistillationEvaluator` {#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorDistillationEvaluator}

```python
class sentence_transformers.multi_vector_encoder.evaluation.MultiVectorDistillationEvaluator(
    queries: Sequence[SingleInput],
    documents: Sequence[SingleInput] | Sequence[Sequence[SingleInput]],
    scores: list[float] | list[list[float]] | torch.Tensor,
    *,
    temperature: float = 1.0,
    student_temperature: float | None = None,
    teacher_temperature: float | None = None,
    similarity_fct: Callable | None = None,
    name: str = '',
    batch_size: int = 16,
    show_progress_bar: bool = False,
    write_csv: bool = True,
    truncate_dim: int | None = None,
    token_pooling: BaseTokenPooling | None = None,
)
```

기반 클래스: `BaseEvaluator`

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델용 증류 평가기입니다.

두 가지 데이터 형태를 지원합니다.

- **쿼리별 후보 집합**([`MultiVectorDistillKLDivLoss`](losses.md#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss) 및 PyLate와 일치하는 KD 학습 형식): `documents`는 쿼리마다 N개의 후보를 담은 리스트의 리스트이고, `scores`는 이에 대응하는 2차원 교사 점수입니다. 두 지표 모두 쿼리별로 계산되므로 학습 손실을 따라갑니다. KL 발산은 각 쿼리 자체의 후보 집합에 대해 계산됩니다(온도 처리 방식이 손실과 같고 쿼리 전체에 걸쳐 평균을 냅니다. 따라서 손실과 같은 온도를 사용하고, 점수 계산 방식이 기본값이 아닐 때 `similarity_fct`로 이를 맞추면, 보고되는 KL이 학습 손실과 일치합니다). 스피어만 상관은 쿼리별 순위 상관의 평균입니다.
- **평면 쌍**: 쿼리마다 문서가 하나이고 점수는 1차원입니다. 여기서는 쿼리별 분포나 순위가 정의되지 않으므로, KL은 전체 데이터세트를 하나의 분포로 보고 소프트맥스를 적용해 전체 발산을 보고합니다(쌍에 대한 합이며 쌍의 수로 나누지 않고, 쿼리별 KL이나 PyLate와 비교할 수 없습니다). 온도는 쿼리별 경로에서와 같은 방식으로 점수를 나눕니다. 스피어만 상관은 모든 쌍에 대한 하나의 전역 상관입니다.

보고되는 지표는 다음과 같습니다.

- 교사 점수 분포와 학생 점수 분포 사이의 KL 발산입니다(낮을수록 좋습니다).
- 교사 점수와 학생 점수 사이의 스피어만 순위 상관입니다(높을수록 좋으며, 기본 지표입니다). 후보 집합을 사용하면 위의 쿼리별 KL과 마찬가지로 쿼리별 상관의 평균입니다. 이는 스케일의 함정도 피합니다. MaxSim은 쿼리 토큰에 걸쳐 합산하므로 절대 점수를 쿼리 간에 비교할 수 없고(MeanMaxSim은 이를 나누어 없애지만, 어느 쪽이든 손실을 따라가는 것은 쿼리별 상관입니다), 모든 점수에 대한 단일 상관은 순위보다는 주로 쿼리별 오프셋을 측정하게 됩니다. 교사 점수나 학생 점수가 상수인 쿼리는 순위 상관이 정의되지 않으므로 평균에서 제외됩니다(모든 쿼리가 제외되면 0.0을 보고합니다).

스피어만 점수는 일반적으로 학습 도중의 신호로서 원시 KL보다 해석하기 쉽습니다.

**매개변수**

- **`queries`**: 쿼리 텍스트의 리스트입니다.
- **`documents`**: 쿼리마다 문서 하나 또는 쿼리마다 후보 문서 N개의 리스트입니다(N은 모든 쿼리에서 같아야 합니다). 길이가 `queries`와 같아야 합니다.
- **`scores`**: 교사 점수입니다. 평면 문서에는 1차원(쌍마다 하나), 후보 집합에는 2차원 `(num_queries, N)`입니다.
- **`temperature`**: 한쪽에 대해 따로 재정의하지 않는 한, 소프트맥스 전에 교사 점수와 학생 점수를 모두 나누는 온도입니다. `MultiVectorDistillKLDivLoss`와 똑같이 KL에 학생 온도의 제곱을 곱합니다. 쿼리별 KL이 학습 손실과 일치하도록 학습 손실의 온도로 설정하세요. 0보다 커야 합니다. 기본값은 1.0입니다.
- **`student_temperature`**: `temperature`의 학생 쪽 재정의 값으로, 손실의 같은 이름 매개변수에 대응합니다. 0보다 커야 합니다. 기본값은 None입니다.
- **`teacher_temperature`**: `temperature`의 교사 쪽 재정의 값으로, 손실의 같은 이름 매개변수에 대응합니다. 0보다 커야 합니다. 기본값은 None입니다.
- **`similarity_fct`**: 기본값이 아닌 학습용 `similarity_fct`에 맞추기 위해 `model.similarity_pairwise`를 대체하는 쌍별 점수 계산 콜러블입니다. 예를 들어 손실이 MeanMaxSim 점수 계산을 사용하면 `mean_colbert_scores_pairwise`를 전달하세요. 그러지 않으면 쿼리별 KL이 학습 손실과 일치할 수 없습니다. `model.similarity_fn_name = "meanmaxsim"`으로 설정하면 이 인수 없이도 같은 경우를 처리할 수 있습니다. 기본값은 None입니다(모델 자체의 쌍별 유사도).
- **`name`**: CSV 파일 이름에 덧붙이는 선택적 실행 이름입니다.
- **`batch_size`**: 인코딩의 배치 크기입니다.
- **`show_progress_bar`**: 진행률 표시줄을 표시할지 여부입니다.
- **`write_csv`**: 호출별 결과를 `output_path` 아래의 CSV 파일에 기록할지 여부입니다.
- **`truncate_dim`**: 점수를 매기기 전에 각 토큰 임베딩을 잘라 내고 L2 정규화합니다. 기본값은 None입니다(모델의 기본 차원 사용).
- **`token_pooling`**: 인코딩 중에 적용하는 풀링입니다. 어떤 입력을 풀링할지는 풀러의 `tasks`가 결정합니다. 기본값은 None입니다(모델의 기본 풀러 사용).

**예제**

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorDistillationEvaluator

model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")

queries = ["What is the capital of France?", "Who painted the Mona Lisa?"]
# One candidate list per query, with the matching teacher scores.
documents = [
    ["Paris is the capital of France.", "Berlin is the capital of Germany."],
    ["Leonardo da Vinci painted the Mona Lisa.", "Van Gogh painted The Starry Night."],
]
scores = [[9.5, 2.1], [8.8, 1.4]]

evaluator = MultiVectorDistillationEvaluator(
    queries=queries,
    documents=documents,
    scores=scores,
    # Match the training loss's temperature so the reported KL tracks the training loss.
    temperature=0.25,
    name="msmarco-dev",
)
results = evaluator(model)
print(results[evaluator.primary_metric])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/evaluation/distillation.py#L27-L288)
