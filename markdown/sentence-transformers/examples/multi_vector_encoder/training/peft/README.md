<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/peft/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# PEFT 어댑터로 학습하기

Sentence Transformers는 [PEFT](https://huggingface.co/docs/peft/en/index)(매개변수 효율적 파인튜닝, Parameter-Efficient Fine-Tuning)와 통합되어 있어, 모델 매개변수를 모두 파인튜닝하지 않고도 다중 벡터(후기 상호작용) 모델을 파인튜닝할 수 있습니다. PEFT 방법을 사용하면 전체 모델 파인튜닝에 비해 성능을 약간만 잃으면서 (추가된) 모델 매개변수의 일부만 파인튜닝합니다.

## 호환 메서드

[`MultiVectorEncoder`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)는 PEFT 어댑터를 다루는 다음 메서드를 지원합니다.

> - [`add_adapter()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.add_adapter): 학습을 위해 현재 모델에 새 어댑터를 추가합니다.
> - [`load_adapter()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.load_adapter): 파일이나 Hugging Face Hub 저장소에서 어댑터 가중치를 불러옵니다.
> - [`active_adapters()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.active_adapters): 현재 활성화된 어댑터를 가져옵니다.
> - [`set_adapter()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.set_adapter): 모델이 특정 어댑터를 사용하고 다른 어댑터는 모두 비활성화하도록 합니다.
> - [`enable_adapters()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.enable_adapters): 모든 어댑터를 활성화합니다.
> - [`disable_adapters()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.disable_adapters): 모든 어댑터를 비활성화합니다.
> - [`get_adapter_state_dict()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_adapter_state_dict): 가중치가 있는 어댑터 상태 딕셔너리를 가져옵니다.
> - [`delete_adapter()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.delete_adapter): 모델에서 어댑터를 삭제합니다.


## 새 어댑터 추가하기

모델에 새 어댑터를 추가하려면 초기화된 Multi-Vector Encoder 모델에서 `PeftConfig`(의 서브클래스)로 [`add_adapter()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.add_adapter)를 호출하기만 하면 됩니다. 다음 예제에서는 `LoraConfig` 인스턴스를 사용합니다.

어댑터는 Transformer 백본에만 적용됩니다. 토큰 임베딩을 다중 벡터 차원으로 매핑하는 투영 레이어는 백본 바깥에 있어 전부 학습할 수 있는 상태로 남습니다. `answerdotai/ModernBERT-base` 같은 일반 백본에서 시작하면 이 레이어가 무작위로 초기화되므로 편리합니다.


```python
from peft import LoraConfig, TaskType

from sentence_transformers import MultiVectorEncoder

# 1. Load a model to finetune
model = MultiVectorEncoder("answerdotai/ModernBERT-base")

# 2. Create a LoRA adapter for the model & add it
peft_config = LoraConfig(
    task_type=TaskType.FEATURE_EXTRACTION,
    inference_mode=False,
    target_modules=["Wqkv", "Wo", "Wi"],  # ModernBERT attention and MLP linear layers
    r=64,
    lora_alpha=128,
    lora_dropout=0.1,
)
model.add_adapter(peft_config)

# Proceed as usual... See https://sbert.net/docs/multi_vector_encoder/training_overview.html
```

## 학습 스크립트

PEFT를 Multi-Vector Encoder 모델과 함께 사용하는 전체 예제는 다음 예제 파일을 참고하세요.

- **[training_msmarco_lora.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/peft/training_msmarco_lora.py)**: MultiVectorMultipleNegativesRankingLoss를 사용해 MS MARCO 트리플렛으로 [answerdotai/ModernBERT-base](https://huggingface.co/answerdotai/ModernBERT-base)를 파인튜닝하는, [training_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/msmarco/training_contrastive.py)와 같은 레시피이지만 PEFT의 [LoRA 어댑터](https://huggingface.co/docs/peft/en/package_reference/lora)를 사용하도록 바꾼 것입니다. LoRA 행렬과 투영 레이어만 학습하므로(매개변수의 8.4%) 그레이디언트와 옵티마이저 메모리가 상당히 줄어듭니다.
