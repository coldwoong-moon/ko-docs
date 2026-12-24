<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/distillation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 증류

이 페이지에는 SparseEncoder 모델의 지식 증류 예제가 있습니다. 가장 효과적인 희소 인코더는 부분적으로든 전체적으로든 강력한 교사 모델에서 증류해 학습하므로, 가장 강력한 희소 모델을 학습하려면 지식 증류가 필수입니다.

지식 증류를 사용하면 더 크고 계산 비용이 많이 드는 모델(교사 모델)의 지식을 더 작고 효율적인 희소 모델(학생 모델)로 압축할 수 있습니다. 이 접근 방식은 Cross-Encoder와 밀집 바이 인코더 같은 비희소 모델을 포함해 더 큰 모델의 결과를 활용하여, 원래 성능을 상당 부분 유지하면서 그 지식을 작은 희소 모델로 압축할 수 있습니다.

## MarginMSE

**학습 코드: [train_splade_msmarco_margin_mse.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/distillation/train_splade_msmarco_margin_mse.py)**

[`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMarginMSELoss)는 [Hofstätter et al](https://huggingface.co/papers/2010.02666)의 논문을 기반으로 합니다. [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)로 학습할 때처럼 트리플렛 `(query, passage1, passage2)`를 사용할 수 있습니다. 하지만 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)와 달리 `passage1`과 `passage2`의 유사도 점수를 사용하므로, 이들이 반드시 엄격한 포지티브/네거티브일 필요는 없으며 주어진 쿼리에 둘 다 관련이 있거나 둘 다 없을 수도 있습니다.

증류 과정은 강력한 교사 모델(예: Cross-Encoder 앙상블)의 지식을 효율적인 희소 인코더 학생 모델로 전달하는 방식으로 동작합니다. 교사 모델을 사용해 `(query, passage1)`과 `(query, passage2)`의 [Cross-Encoder](../../../cross_encoder/applications/README.md) 점수를 계산합니다. 이런 쌍 1억 6천만 개의 점수를 [msmarco-hard-negatives 데이터세트](https://huggingface.co/datasets/sentence-transformers/msmarco-scores-ms-marco-MiniLM-L6-v2)에서 제공하며, 여기에는 BERT 앙상블 Cross-Encoder로 미리 계산한 점수가 있습니다. 그런 다음 거리를 계산합니다. `CE_distance = CEScore(query, passage1) - CEScore(query, passage2)`.

SparseEncoder(여기서는 Splade 모델) 학생을 학습할 때는 `query`, `passage1`, `passage2`를 임베딩으로 인코딩한 다음 `(query, passage1)`과 `(query, passage2)`의 내적을 측정합니다. 여기서도 거리를 측정합니다. `SE_distance = DotScore(query, passage1) - DotScore(query, passage2)`

지식 전달은 Splade 모델이 예측한 거리가 교사 Cross-Encoder가 예측한 거리와 일치하게 함으로써 이루어집니다. 즉, `CE_distance`와 `SE_distance` 사이의 평균 제곱 오차(MSE)를 최적화합니다. 이를 통해 희소 모델은 훨씬 더 큰 교사 모델의 정교한 순위 매기기 동작을 학습할 수 있습니다.
