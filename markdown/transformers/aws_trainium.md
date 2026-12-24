<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/aws_trainium | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AWS Trainium

[AWS Trainium](https://aws.amazon.com/ai/machine-learning/trainium/) 인스턴스는 `neuron` 디바이스를 등록하는 `torch-neuronx` 패키지를 통해 PyTorch를 네이티브로 실행합니다. Neuron은 만나는 입력 형상마다 모델을 하나 이상의 그래프로 컴파일하므로, 입력 형상을 정적으로 유지하면 재컴파일을 피할 수 있습니다.

## 설치

[AWS Neuron 설정 가이드](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/setup/pytorch/index.html)에 따라 `torch-neuronx`를 설치하세요. 그런 다음 PyTorch가 Neuron 디바이스를 인식하는지 확인하세요.

```py
import torch

print(torch.neuron.is_available(), torch.neuron.device_count())
```

`True`와 Neuron 디바이스 수를 출력합니다. 예: `True 4`.

## 추론 실행하기

`device_map="auto"`는 Neuron을 감지하지 못합니다. 자동 배치는 사용 가능한 디바이스를 나열하는 데 [Accelerate](https://huggingface.co/docs/accelerate/index)를 사용하는데, Accelerate는 Neuron 디바이스를 나열하지 않으므로 모델이 아무 알림 없이 CPU에 올라갑니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="neuron"`을, 또는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 `device="neuron"`을 명시적으로 전달하세요.

`.to(model.device)`를 호출하는 대신 생성 입력을 CPU에 둔 채 전달하세요. [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 `forward`가 소비하는 텐서만 Neuron 디바이스로 옮깁니다. 단계마다 커지는 텐서(출력 시퀀스, `attention_mask`)는 CPU에 머물므로 컴파일된 그래프가 안정적으로 유지됩니다. `generate`는 입력과 같은 디바이스에 출력을 반환합니다. 자세한 내용은 [생성 텐서를 CPU에 유지하기](kv_cache.md#keep-generation-tensors-on-cpu)를 참고하세요.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="neuron"
)

# leave the inputs on CPU
inputs = tokenizer("The French Bread Law states", return_tensors="pt")
output = model.generate(
    **inputs, do_sample=False, max_new_tokens=50, cache_implementation="static"
)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

```txt
The French Bread Law states that the French government must provide a certain amount of bread for the citizens of the country. The law is passed by the French parliament. The French parliament is a body of the French government. The French government is a body of the French state. The
```

정적 캐시를 사용하면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 Neuron에서 `torch.compile`로 순전파를 자동으로 컴파일합니다. 이를 원하지 않으면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 `disable_compile=True`를 전달하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 Neuron을 감지하고 디바이스를 `neuron`으로 자동 설정합니다. 모든 Trainium 세대는 bf16을 지원합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
```

### 모델 컴파일하기

`torch_compile=True`로 설정하면 모델을 `torch.compile`로 감쌉니다. 이렇게 하면 모델의 순전파가 컴파일되고, 옵티마이저 단계는 즉시 실행됩니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 Neuron을 감지하면 `torch_compile_backend`를 `"neuron"`으로 자동 설정합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
    torch_compile=True,
)
```

새로운 입력 형상마다 새로운 컴파일이 발생합니다. 입력을 고정 길이로 패딩하고(토크나이저에서 `padding="max_length"`), 마지막 배치의 크기가 달라지지 않도록 `dataloader_drop_last=True`로 설정하세요.

### 분산 학습

Neuron은 Transformers 분산 API를 지원합니다. 원하는 병렬 처리 크기로 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달하세요. Transformers가 불러올 때 모델을 샤딩하고, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 이를 그대로 사용합니다.

```py
import torch
from transformers import AutoModelForCausalLM, DistributedConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-1.7B",
    dtype=torch.bfloat16,
    distributed_config=DistributedConfig(tp_size=2, fsdp_size=2),
)
```

`torchrun`으로 스크립트를 실행하세요.

```bash
torchrun --nproc_per_node=4 train.py
```

사용할 수 있는 옵션은 [텐서 병렬 처리](tensor_parallelism.md), [전문가 병렬 처리](expert_parallelism.md), [FSDP](fsdp.md)를 참고하세요.

## 제한 사항

- `device_map="auto"`는 모델을 Neuron이 아니라 CPU에 불러옵니다. `device_map="neuron"`을 명시적으로 전달하세요.
- 동적 형상은 재컴파일을 유발합니다. 단계마다 입력 형상이 바뀌면 생성과 학습이 모두 느려집니다. 생성에는 정적 캐시를, 학습에는 고정 길이 패딩을 사용하세요.
