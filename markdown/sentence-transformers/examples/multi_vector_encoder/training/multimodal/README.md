<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/multimodal/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시각적 문서 검색

ColPali 방식의 후기 상호작용은 시각적 문서 검색의 최신 기술입니다. 모든 쿼리 토큰을 모든 이미지 패치 임베딩과 비교하여 텍스트 쿼리를 문서 페이지 이미지와 직접 매칭합니다. OCR, 레이아웃 파싱, 청킹을 완전히 건너뛰므로 표, 그림, 차트도 본문 텍스트처럼 검색됩니다. 이 페이지에서는 이런 모델을 만드는 두 가지 방법, 즉 멀티모달 임베딩 백본에서 새로운 후기 상호작용 모델을 학습하는 방법과 이미 공개된 ColVLM 체크포인트 중 하나를 파인튜닝하는 방법을 보여 줍니다.

직접 모델을 학습하지 않고 바로 사용할 수 있는 사전 학습된 모델이 있습니다. 자세한 내용은 [사전 학습된 모델 > 시각적 문서 검색 모델](../../../../docs/multi_vector_encoder/pretrained_models.md#visual-document-retrieval-models)을 참고하세요.

## 멀티모달 임베딩 백본에서 학습하기

**학습 코드: [training_visual_document_retrieval.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/multimodal/training_visual_document_retrieval.py)**

새 모델에 권장하는 방법입니다. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)는 아무 멀티모달 임베딩 백본에나 새로 초기화한 128차원 토큰 투영을 덧붙입니다. 이는 애초에 VLM을 ColPali / ColQwen으로 만든 것과 같은 구성이며, 결과로 나온 모듈 스택은 텍스트 백본이 만드는 것과 똑같습니다. 이 스크립트는 [Qwen/Qwen3-VL-Embedding-2B](https://huggingface.co/Qwen/Qwen3-VL-Embedding-2B)에서 후기 상호작용 모델을 만들고, [tomaarsen/llamaindex-vdr-en-train-preprocessed](https://huggingface.co/datasets/tomaarsen/llamaindex-vdr-en-train-preprocessed) 데이터세트의 (쿼리, 페이지 이미지, 어려운 네거티브 이미지) 트리플렛으로 학습합니다. 같은 데이터에서 [멀티모달 임베딩과 리랭커 모델 학습과 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers) 블로그 글의 단일 벡터 레시피([training_visual_document_retrieval.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/multimodal/training_visual_document_retrieval.py))를 그대로 따르므로 두 계열을 직접 비교할 수 있습니다. [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)는 한 번에 샘플 몇 개만 인코딩하면서 유효 배치를 크게 유지합니다.

백본 전체를 파인튜닝하며, 두 학습 인수가 큰 역할을 합니다. `learning_rate_mapping`은 새로 초기화한 투영에 백본의 10배에 해당하는 학습률을 적용하고, `max_grad_norm=30`은 새 헤드의 큰 그레이디언트 때문에 기본 클리핑이 모든 업데이트를 억제하는 일을 막습니다.


## 사전 학습된 ColVLM 파인튜닝하기

**학습 코드: [finetuning_colqwen2.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/multimodal/finetuning_colqwen2.py)**

이미 공개된 ColVLM 체크포인트 중 하나를 자신의 문서 모음에 맞추려면 이 방법을 사용하세요. [`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)는 [vidore/colqwen2-v1.0-hf](https://huggingface.co/vidore/colqwen2-v1.0-hf) 같은 transformers 네이티브 `*ForRetrieval` 체크포인트를 자동으로 감지하며, 이미지 문서는 텍스트와 똑같이 인코딩합니다. PIL 이미지, 파일 경로, URL을 `encode_document`에 전달하거나 학습 데이터세트의 문서 열로 사용하세요. [vidore/syntheticDocQA_energy_train](https://huggingface.co/datasets/vidore/syntheticDocQA_energy_train) 데이터세트(원래 ColPali 학습 데이터 조합의 도메인 구성 요소 중 하나)는 수집한 에너지 분야 PDF의 `(query, page_image)` 쌍을 제공하며, [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)는 각 쌍의 MaxSim 점수가 배치 내 다른 모든 페이지에 대한 점수보다 높아지도록 최적화합니다.

매개변수가 22억 개인 백본은 24GB 소비자용 GPU에서 전체 파인튜닝하기에는 너무 크므로, 스크립트는 언어 모델의 상위 레이어와 다중 벡터 투영을 제외한 모든 것을 동결합니다. 비전 타워를 동결하는 것은 ColVLM의 표준 관행이며(ViDoRe Col\* 체크포인트 자체도 동결된 비전 타워와 언어 모델의 LoRA 어댑터로 학습했습니다), 동결된 하위 레이어에는 활성화 저장 공간이나 옵티마이저 상태가 필요하지 않으므로 bf16 가중치에서 최대 VRAM 사용량이 24GB보다 훨씬 낮게 유지됩니다. 평가에는 따로 떼어 둔 페이지의 말뭉치에 따로 떼어 둔 쿼리를 사용해 [`MultiVectorInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/evaluation.html#sentence_transformers.multi_vector_encoder.evaluation.MultiVectorInformationRetrievalEvaluator)를 사용합니다.
