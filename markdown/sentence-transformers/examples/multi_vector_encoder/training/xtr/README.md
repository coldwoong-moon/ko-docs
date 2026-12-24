<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/xtr/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# XTR

[XTR(ConteXtualized Token Retriever)](https://huggingface.co/papers/2304.01982)은 토큰 매칭의 점수를 계산하는 방식을 바꾸는 후기 상호작용 학습 목표입니다. 모든 문서 토큰에 대한 ColBERT 방식 MaxSim 대신, 각 쿼리 토큰이 배치 내 모든 문서 토큰 전체에서 상위 k개의 일치 항목을 검색하여 토큰 인덱스에서 검색하는 상황을 시뮬레이션합니다. 이를 통해 모델은 그 자체로 검색할 수 있는 토큰을 만들도록 학습되며, (원래 논문의 구성에서는) 전체 MaxSim 수집 단계 없이 검색할 수 있습니다.

**학습 코드: [training_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/xtr/training_contrastive.py)**

Sentence Transformers에서 XTR은 별도의 손실이 아니라 바로 교체할 수 있는 점수 계산 지표입니다. [`XTRScores`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.XTRScores)를 [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)(또는 캐시 버전)의 `similarity_fct`로 전달하면, 학습 구성의 다른 부분을 바꾸지 않고 ColBERT 방식 MaxSim에서 XTR 방식의 전역 상위 k개 점수 계산으로 전환할 수 있습니다.

```python
from sentence_transformers.multi_vector_encoder.losses import MultiVectorMultipleNegativesRankingLoss
from sentence_transformers.multi_vector_encoder.scoring import XTRScores

loss = MultiVectorMultipleNegativesRankingLoss(model=model, similarity_fct=XTRScores(top_k=256))
```

XTR 점수 계산은 집합에 의존한다는 점에 유의하세요. 상위 k개를 전체 후보 집합에서 뽑으므로 (쿼리, 문서) 쌍에는 독립적인 점수가 없습니다. 따라서 모델의 `similarity_fn_name`으로 설정할 수 없으며 평가기도 이를 거부합니다. XTR로 학습한 모델도 평가와 추론에서는 `model.similarity`를 통해 MaxSim으로 점수를 계산합니다. 고정된 후보 집합에서 필요할 때 XTR 점수를 계산하려면 [`xtr_scores()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.xtr_scores)를 직접 호출하세요.
