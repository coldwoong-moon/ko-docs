<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/multimodal/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티모달 학습

[`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델은 멀티모달 데이터로 학습할 수 있으며, 서로 다른 모달리티가 섞인 쌍의 점수를 매기는 교차 모달 재순위화가 가능합니다. 모달리티 지원 여부는 [`model.modalities`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.modalities)와 [`model.supports()`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.supports)로 확인하세요. 입력 표현과 쌍을 구성하는 방법은 [입력 형식](../../../../docs/input_formats.md)을 참고하세요.

여기서는 두 가지 아키텍처 접근 방식을 보여 주며, 둘 다 [doodles-captions-manual](https://huggingface.co/datasets/julianmoraes/doodles-captions-manual) 데이터세트에서 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)와 다중 데이터세트 학습(이미지에서 텍스트, 텍스트에서 이미지 방향)을 사용합니다.


## Transformer (Any-to-Any) + LogitScore

- **[training_doodles_any_to_any.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/multimodal/training_doodles_any_to_any.py)**:
    이 예제는 모듈 체인 [`Transformer(transformer_task="any-to-any")`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) + [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore)를 사용해 `Qwen/Qwen3.5-0.8B`로 멀티모달 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 만듭니다.

    `"any-to-any"` 작업은 [`AutoModelForMultimodalLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForMultimodalLM)을 통해 언어 모델 헤드가 **있는** 전체 인과 LM을 불러오며, `add_generation_prompt=True`는 모델이 올바른 위치에서 생성하도록 어시스턴트 턴 시작 토큰을 덧붙입니다. 그런 다음 [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore)가 다음 토큰 로짓을 가져와 `"1"`(일치)과 `"0"`(불일치)을 생성할 로그 오즈로 관련성 점수를 계산합니다.

    모델은 두 개의 하위 데이터세트로 다중 데이터세트 학습을 하며 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)로 학습합니다.

    - **image_to_text**: 이미지 쿼리가 주어지면 텍스트 후보의 점수를 매깁니다
    - **text_to_image**: 텍스트 쿼리가 주어지면 이미지 후보의 점수를 매깁니다

    각 샘플은 포지티브와 네거티브가 1:4 비율이 되도록 네거티브로 확장됩니다. 평가에는 양방향 모두 [`CrossEncoderRerankingEvaluator`](https://www.sbert.net/docs/package_reference/cross_encoder/evaluation.html#sentence_transformers.cross_encoder.evaluation.CrossEncoderRerankingEvaluator)를 사용합니다.


## Transformer (Feature Extraction) + Pooling + Dense

- **[training_doodles_feature_extraction.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/multimodal/training_doodles_feature_extraction.py)**:
    이 예제는 모듈 체인 [`Transformer(transformer_task="feature-extraction")`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) + [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) (`lasttoken`) + [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense)를 사용해 `Qwen/Qwen3.5-0.8B`로 멀티모달 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)를 만듭니다.

    `"feature-extraction"` 작업은 [`AutoModel`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModel)을 통해 LM 헤드 **없이** 베이스 모델만 불러오므로 메모리 효율이 더 높은 접근 방식입니다. [`Pooling`](https://www.sbert.net/docs/package_reference/sentence_transformer/modules.html#sentence_transformers.sentence_transformer.modules.Pooling) 레이어가 마지막 토큰의 은닉 상태를 추출하고, [`Dense`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Dense) 레이어가 이를 점수 하나로 투영합니다.

    초기화할 때 [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore)의 동작을 근사하기 위해, Dense 레이어의 가중치를 모델의 입력 임베딩을 사용한 `embed("1") - embed("0")`으로 초기화합니다. 대부분의 인과 LM은 입력 임베딩을 LM 헤드 가중치와 묶으므로, 이는 `"1"` 토큰과 `"0"` 토큰의 로그 오즈를 계산하는 것과 같은 출발점이 됩니다.

    데이터세트, 손실, 평가 구성은 위의 LogitScore 변형과 같습니다.


## 두 접근 방식 비교

| | Any-to-Any + LogitScore | Feature Extraction + Pooling + Dense |
|---|---|---|
| **LM 헤드** | 불러옴(전체 어휘 로짓) | 불러오지 않음(은닉 상태만) |
| **메모리 사용량** | 더 높음 | 더 낮음 |
| **점수 메커니즘** | 생성 출력의 로그 오즈 | 학습된 Dense 투영 |
| **초기화** | 사전 학습된 LM 헤드를 직접 사용 | 임베딩 초기화로 LM 헤드를 근사 |

GPU 메모리가 우려되는 대형 모델에서는 특징 추출 접근 방식이 더 나을 수 있습니다. 두 접근 방식의 결과는 비슷합니다.

## 그 밖의 모듈 체인

이 두 접근 방식이 유일한 선택지는 아닙니다. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)는 작업에 따라 여러 모듈 체인 패턴을 지원합니다.

- **Transformer(시퀀스 분류)**: 전통적인 인코더 기반 접근 방식(예: BERT, RoBERTa)입니다. 단일 [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) 모듈이 [`AutoModelForSequenceClassification`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForSequenceClassification)을 통해 사전 학습된 분류 헤드가 있는 모델을 불러오며, 이후 모듈 없이 점수를 만듭니다. 텍스트 전용 재순위화의 기본값입니다.
- **Transformer(텍스트 생성) + LogitScore**: 위의 Any-to-Any 변형과 비슷하지만 [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForCausalLM)으로 불러오는 텍스트 전용 CausalLM 리랭커용입니다. `"any-to-any"` 대신 `transformer_task="text-generation"`을 사용합니다.

모듈식 아키텍처에 관한 자세한 내용은 [사용자 지정 CrossEncoder 모델 만들기](../../../../docs/cross_encoder/usage/custom_models.md)를 참고하세요.


## 참고 자료

- [`Transformer`](https://www.sbert.net/docs/package_reference/base/modules.html#sentence_transformers.base.modules.Transformer) `transformer_task` 매개변수
- [`LogitScore`](https://www.sbert.net/docs/package_reference/cross_encoder/modules.html#sentence_transformers.cross_encoder.modules.LogitScore) API 레퍼런스
- [CrossEncoder 학습 개요](../../../../docs/cross_encoder/training_overview.md)
- [CrossEncoder 손실 개요](../../../../docs/cross_encoder/loss_overview.md)
