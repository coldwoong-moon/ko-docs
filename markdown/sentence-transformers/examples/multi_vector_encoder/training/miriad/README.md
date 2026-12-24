<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/miriad/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MIRIAD로 분야 특화 MultiVectorEncoder 학습하기

[training_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/miriad/training_contrastive.py)는 [MIRIAD](https://huggingface.co/datasets/tomaarsen/miriad-4.4M-split)에서 의료 질문 -> 단락 검색을 수행하는 ColBERT 방식 후기 상호작용 모델을 학습합니다. 단순한 대조 학습으로 다중 벡터 모델을 특정 도메인에 맞추는 예이며, 교사 점수나 마이닝한 네거티브 없이 (질문, 단락) 쌍만 있으면 됩니다.

MIRIAD 단락은 평균 약 940토큰이므로, 이 스크립트는 긴 문서의 후기 상호작용 예제이기도 합니다. `max_length` 학습 인수는 학습 중 토큰화 길이를 제한하지만 저장된 모델은 백본의 전체 컨텍스트를 유지합니다. 또한 MaxSim 점수 계산이 요소 예산에 맞춰 문서를 알아서 묶으므로, 평가 호출은 메모리를 수동으로 조정하지 않아도 전체 단락 길이로 실행됩니다.

참고 결과는 다음과 같습니다(nDCG@10, 분할별로 중복을 제거한 단락 말뭉치, RTX 3090 한 개, 약 9.5시간).

| 모델 | eval | test |
|---|---|---|
| [multivector-gte-modernbert-base-miriad](https://huggingface.co/tomaarsen/multivector-gte-modernbert-base-miriad)(이 스크립트) | **0.9827** | **0.9826** |
| [splade-modernbert-base-miriad](https://huggingface.co/tomaarsen/splade-modernbert-base-miriad) | 0.8609 | 0.8626 |
| 학습 전 기준선(웜 스타트한 백본, 무작위 투영) | 0.9176 | |
