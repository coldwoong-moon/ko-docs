<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/quantization/finetune | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 파인튜닝하기

양자화된 가중치는 기울기로 직접 업데이트할 수 없으므로, 고정된 양자화 가중치 위에서 작은 어댑터를 학습해 양자화된 모델을 파인튜닝합니다. 4비트 모델에서 [LoRA](https://huggingface.co/docs/peft/main/en/conceptual_guides/lora) 어댑터를 학습하는 것을 QLoRA라고 하며, bf16으로는 메모리에 들어가지 않는 모델을 파인튜닝할 수 있게 합니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 학습 전에 모델이 다음 조건을 충족하는지 확인합니다.

- 양자화 방법이 학습을 지원합니다. [방법 선택하기](selecting.md)의 파인튜닝 열을 참고하세요.
- 모델에 학습 가능한 어댑터가 연결되어 있습니다. 양자화 인식 학습을 지원하는 방법은 예외이며, [아래](#quantization-aware-training)에서 다룹니다.
- 모델이 `torch.compile`로 컴파일되지 않았습니다.

## 어댑터 학습하기

[PEFT](https://huggingface.co/docs/peft/index)를 설치합니다.

```bash
pip install -U peft
```

학습을 지원하는 방법으로 모델을 불러오고, [`add_adapter`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter)로 LoRA 어댑터를 연결하고, 모델을 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다. 아래 예제는 4비트 [bitsandbytes](bitsandbytes.md)를 사용하며 `train_dataset`이 토큰화된 데이터세트라고 가정합니다.

```py
import torch
from peft import LoraConfig
from transformers import AutoModelForCausalLM, BitsAndBytesConfig, Trainer, TrainingArguments

quantization_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    quantization_config=quantization_config,
    device_map="auto",
)

lora_config = LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM")
model.add_adapter(lora_config)

trainer = Trainer(
    model=model,
    args=TrainingArguments(output_dir="qwen3-qlora", bf16=True),
    train_dataset=train_dataset,
)
trainer.train()
```

어댑터 가중치만 학습됩니다. 양자화된 베이스 가중치는 고정된 상태로 유지됩니다.

## 어댑터 저장하기

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 몇 메가바이트 크기의 어댑터 가중치만 저장합니다. 양자화된 가중치를 저장할 수 없는 방법을 포함해 모든 방법에서 동작합니다.

```py
model.save_pretrained("qwen3-qlora-adapter")
```

어댑터를 사용하려면 같은 양자화 설정으로 베이스 모델을 불러오고 그 위에 어댑터를 불러옵니다. 자세한 내용은 [어댑터 불러오기](../peft.md#loading-an-adapter)를 참고하세요.

## 양자화 인식 학습

가중치가 학습 가능한 형태로 유지된다면 [BitNet](bitnet.md)과 [compressed-tensors](compressed_tensors.md)는 어댑터 없이 전체 모델을 학습할 수 있습니다.

- BitNet에는 [`BitNetQuantConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.BitNetQuantConfig)의 `linear_class="autobitlinear"`와 `quantization_mode="online"`이 필요합니다.
- compressed-tensors에는 압축되지 않은 체크포인트나 [`CompressedTensorsConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.CompressedTensorsConfig)의 `dequantize=True`가 필요합니다. FP8 커널을 사용하는 체크포인트는 학습할 수 없습니다.

양자화 인식 학습이 학습 후 양자화와 어떻게 다른지는 [양자화 개념](concept_guide.md)을 참고하세요.
