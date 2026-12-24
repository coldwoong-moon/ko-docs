<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/evaluation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Multi-Vector Encoder 평가

이 디렉터리에는 Multi-Vector Encoder(ColBERT 방식, 후기 상호작용) 모델을 평가하는 방법을 보여 주는 예제가 있습니다.

다중 벡터 모델은 각 입력을 하나의 벡터가 아니라 토큰 벡터의 시퀀스로 인코딩하고, MaxSim으로 쿼리와 문서를 비교합니다. 각 쿼리 토큰에 대해 모든 문서 토큰과의 유사도 중 최댓값을 구한 다음 쿼리 토큰 전체에 대해 합산합니다. 평가기는 이를 처음부터 끝까지 처리합니다. `encode_query`와 `encode_document`로 인코딩하고(따라서 `[Q]`와 `[D]` 접두사, 쿼리 확장, 문서 스킵리스트가 적용됨), 모델의 `similarity_fn_name`(`maxsim` 또는 `meanmaxsim`)으로 점수를 계산하고, 그 점수로 일반적인 지표를 계산합니다. 토큰 임베딩에는 마트료시카 방식의 절단이 없으므로 이 평가기들은 `truncate_dim`을 지원하지 않는다는 점에 유의하세요.

이 평가 스크립트들은 Python 스크립트를 실행하기만 하면 됩니다. 각 스크립트는 다음을 수행합니다.

1. 사전 학습된 다중 벡터 모델을 불러옵니다.
1. 평가 데이터세트를 준비합니다.
1. 적절한 평가기를 설정합니다.
1. 평가를 실행합니다.
1. 결과를 보고합니다.

| 평가기 | 평가 스크립트 |
|---|---|
| [`MultiVectorNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorNanoBEIREvaluator) | [nano_beir.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/multi_vector_encoder/evaluation/nano_beir.py) |


## NanoBEIR 평가 예제

이 스크립트는 NanoBEIR에서 사전 학습된 다중 벡터 모델을 평가합니다([`nano_beir.py`](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/evaluation/nano_beir.py)). NanoBEIR는 하위 집합당 쿼리 약 50개와 문서 약 5,000개로 축소한 [BEIR](https://github.com/beir-cellar/beir) 버전으로, 전체 규모의 BEIR 실행에 들어가기 전에 검색 품질을 빠르게 비교할 수 있습니다. 데이터 준비는 필요하지 않습니다. 평가기가 Nano-\* 하위 집합을 직접 불러옵니다.

```python
"""Evaluate a pretrained multi-vector model on NanoBEIR.

NanoBEIR is a fast benchmarking suite of 13 small BEIR subsets, useful for quickly comparing models
without running the full BEIR evaluation. This script loads a model from the Hub and runs all 13
Nano-* IR datasets with MaxSim scoring.
"""

from __future__ import annotations

from pprint import pprint

from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator


def main() -> None:
    model = MultiVectorEncoder("lightonai/LateOn")
    evaluator = MultiVectorNanoBEIREvaluator(batch_size=16)
    results = evaluator(model)
    print(f"Primary metric: {evaluator.primary_metric} = {results[evaluator.primary_metric]:.4f}")
    pprint({k: v for k, v in results.items() if "ndcg@10" in k})


if __name__ == "__main__":
    main()
```

평가기는 모든 하위 집합에 대해 MRR@k, NDCG@k, Recall@k, Precision@k, Accuracy@k, MAP@k를 보고하고, 마지막에 하위 집합 전체의 지표를 집계합니다. 알아 두면 좋은 옵션은 다음과 같습니다.

- `dataset_names`는 실행을 13개 하위 집합 중 일부로 제한합니다. 예: `["msmarco", "nq", "fiqa2018"]`. 학습 중 평가에 흔히 선택하는 방법이며, 전체 평가는 실행이 끝날 때로 남겨 둡니다.
- `dataset_id`는 영어 이외의 평가를 위해 [NanoBEIR 컬렉션](https://huggingface.co/collections/sentence-transformers/nanobeir-datasets)의 번역본처럼 구조가 같은 다른 데이터세트를 평가기에 지정합니다.
- `batch_size`는 한 번에 인코딩하는 텍스트 수를, `corpus_chunk_size`는 한 번의 왕복에서 인코딩하고 점수를 계산하는 문서 수를 설정합니다.
- `chunk_elements`는 MaxSim 점수 계산의 중간 결과에 있는 요소 수의 상한입니다. 점수 계산 중에 사용하는 메모리를 줄이려면 이 값을 낮추세요.

## 그 밖의 평가기

이 디렉터리에 예제 스크립트가 있는 작업은 NanoBEIR뿐이지만, 패키지에는 다른 작업용으로 MaxSim 점수를 사용하는 평가기도 있습니다. 각 클래스 문서 문자열에 실행할 수 있는 예제가 있습니다.

| 평가기 | 필요한 데이터 |
|---|---|
| [`MultiVectorInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorInformationRetrievalEvaluator) | 쿼리(qid => question), 말뭉치(cid => document), 관련 문서(qid => set[cid]). |
| [`MultiVectorRerankingEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorRerankingEvaluator) | `{'query': '...', 'positive': [...], 'negative': [...]}` 딕셔너리의 리스트. |
| [`MultiVectorTripletEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorTripletEvaluator) | (anchor, positive, negative) 트리플렛. |
| [`MultiVectorDistillationEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorDistillationEvaluator) | 후보 문서와 교사 점수가 있는 쿼리. |


`MultiVectorInformationRetrievalEvaluator`는 `MultiVectorNanoBEIREvaluator`가 하위 집합마다 실행하는 평가기이므로, 자체 말뭉치에도 같은 지표 및 메모리 옵션을 사용할 수 있습니다. `MultiVectorRerankingEvaluator`는 쿼리마다 고정된 후보 목록에 대해 MAP, MRR@k, NDCG@k를 보고하며, 다중 벡터 모델을 두 번째 단계 리랭커로 사용할 때의 구성입니다. `MultiVectorTripletEvaluator`는 앵커와 포지티브의 점수가 네거티브의 점수보다 높은 비율을 확인합니다. `MultiVectorDistillationEvaluator`는 지식 증류 실행을 추적하기 위해 학생 점수와 교사 점수를 KL 발산과 스피어만 순위 상관으로 비교합니다.
