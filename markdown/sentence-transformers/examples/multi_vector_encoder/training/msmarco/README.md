<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/msmarco/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MS MARCO

[MS MARCO Passage Ranking](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 정보 검색용 모델을 학습하기 위한 대규모 데이터세트입니다. Bing 검색 엔진의 실제 검색 쿼리 약 50만 개와 그 쿼리에 답하는 관련 텍스트 단락으로 이루어집니다. 이 페이지에서는 이 데이터세트로 Multi-Vector Encoder(ColBERT 방식) 모델을 학습해, 쿼리(핵심어, 구, 질문)가 주어졌을 때 텍스트 단락을 검색하는 데 사용하는 방법을 보여 줍니다.

직접 모델을 학습하지 않고 바로 사용할 수 있는 사전 학습된 모델이 있습니다. 자세한 내용은 [사전 학습된 모델](../../../../docs/multi_vector_encoder/pretrained_models.md)을 참고하세요.

## MultiVectorMultipleNegativesRankingLoss

**학습 코드: [training_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/msmarco/training_contrastive.py)**

[`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)를 사용할 때는 트리플렛 `(query, positive_passage, negative_passage)`를 제공합니다. 여기서 `positive_passage`는 쿼리와 관련된 단락이고, `negative_passage`는 [sentence-transformers/msmarco-bm25](https://huggingface.co/datasets/sentence-transformers/msmarco-bm25) 데이터세트에서 BM25로 마이닝한 관련 없는 단락입니다. 모든 쿼리 토큰을 모든 단락 토큰과 비교하며, 그 결과로 얻은 `(query, positive_passage)` 쌍의 MaxSim 점수가 네거티브 단락 및 배치 내 다른 모든 단락에 대한 점수보다 높아지도록 최적화합니다.

배치 내 네거티브를 사용하는 손실은 배치 크기가 커지면 큰 이점을 얻습니다. GPU 메모리가 병목이라면, **학습 코드:** [training_cached_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/msmarco/training_cached_contrastive.py)가 [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)를 사용하는 같은 레시피를 보여 줍니다. 이 손실은 [GradCache](https://huggingface.co/papers/2101.06983)를 통해 약간의 속도 비용으로 훨씬 더 큰 유효 배치 크기에 도달합니다.


## MultiVectorDistillKLDivLoss

**학습 코드: [training_kd.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/msmarco/training_kd.py)**

가장 강력한 후기 상호작용 모델(예: ColBERTv2, GTE-ModernColBERT)은 **지식 증류**로 학습합니다. 이진 관련성 대신, 쿼리마다 N개의 후보 문서에 대한 더 강력한 교사 모델의 점수 분포를 재현하도록 모델을 학습합니다. [lightonai/ms-marco-en-bge](https://huggingface.co/datasets/lightonai/ms-marco-en-bge) 데이터세트는 쿼리별 후보 문서 ID를 BGE 모델의 교사 점수와 함께 제공합니다. [`resolve_ids()`](https://www.sbert.net/docs/package_reference/util/dataset.html#sentence_transformers.util.dataset.resolve_ids)는 ID를 쿼리와 문서 텍스트로 즉석에서 변환하고, [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorDistillKLDivLoss)는 (소프트맥스를 적용한) 교사 점수와 학생의 MaxSim 점수 사이의 KL 발산을 최소화합니다. 스크립트는 또한 [lightonai/LateOn](https://huggingface.co/lightonai/LateOn) 같은 최신 PyLate 모델의 방식으로 `modules=...`를 사용해 모델을 명시적으로 만듭니다. 즉, 최종 투영 앞의 잔차 병목 헤드, 쿼리 길이 상한, 문장 부호 스킵리스트를 사용합니다. FlashAttention-2와 함께 bf16 autocast에서 fp32 가중치를 학습하고, 같은 autocast에서 평가를 실행합니다.

학습 분할을 스트리밍(`streaming=True`)해 처음의 다운로드를 생략할 수도 있습니다. `features=`를 명시한 `IterableDataset.map`으로 `resolve_ids`를 적용하세요(스트리밍 `map`은 출력 스키마를 추론할 수 없으며 트레이너에는 스키마가 필요합니다). 정확한 레시피는 [`resolve_ids()`](https://www.sbert.net/docs/package_reference/util/dataset.html#sentence_transformers.util.dataset.resolve_ids) 문서에 나와 있습니다. 쿼리와 문서 조회 데이터세트는 임의 접근 조인이므로 일반(구체화된) 데이터세트로 유지해야 합니다.
