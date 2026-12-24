<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/padding_free | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 패딩 없는 학습

패딩 없는 학습(패킹이라고도 함)은 각 샘플을 고정된 길이로 패딩하는 대신 여러 샘플을 하나의 시퀀스로 이어 붙입니다. (선형) 어텐션이 샘플 사이의 토큰을 섞지 않도록 모델은 각 샘플이 어디에서 끝나는지 알아야 합니다.

이 경계를 제공하는 방법은 두 가지입니다.

- 데이터 콜레이터로 미리 준비합니다.
- 실행 시 `position_ids`에서 추론합니다.

권장하는 방식은 데이터 콜레이터입니다. 이 가이드에서는 그 이유를 설명하고 `position_ids` 경로의 주의 사항을 다룹니다.

!!! warning

    `position_ids`에서 경계를 추론하는 것은 선호되는 방식이 아니며, 표준 어텐션 모델에서만 동작합니다. Qwen3-Next와 Qwen3.5(Gated DeltaNet) 같은 선형 어텐션 모델과 컨볼루션 기반 모델은 `position_ids` 경계를 무시하므로 데이터 콜레이터가 필요합니다. [선형 어텐션과 컨볼루션 모델](#linear-attention-and-convolution-models)을 참고하세요.


## 데이터 콜레이터로 경계 준비하기

경계 kwargs를 미리 준비하면 위의 문제가 사라지고 컴파일 여부와 관계없이 똑같이 동작합니다.

[`DataCollatorWithFlattening`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithFlattening)을 사용해 각 배치를 평탄화하고 경계 정보를 반환합니다. `return_flash_attn_kwargs=True`로 설정하면 실행 시 `position_ids`에서 경계를 추론하도록 두지 않고 콜레이터가 미리 계산합니다. 이를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달하고 `attention_mask`는 추가하지 마세요. 평탄화된 배치에 이미 경계가 인코딩되어 있으며 마스크는 패킹된 레이아웃과 충돌합니다.

!!! tip

    평탄화된 배치에 필요한 가변 길이 경로는 FlashAttention 커널만 제공하므로, 표준 어텐션 모델의 패딩 없는 학습은 FlashAttention 구현에 의존합니다.

    로컬 빌드 없이 미리 빌드된 FlashAttention 커널을 가져오는 [kernels](kernels.md) 라이브러리를 설치하세요. [flash-attn](https://github.com/Dao-AILab/flash-attention)이 로컬에 설치되어 있지 않을 때 대체 수단으로도 동작합니다. `attn_implementation="kernels-community/flash-attn2"`로 모델을 불러옵니다.


```python
import torch
from datasets import load_dataset
from transformers import AutoModelForCausalLM, AutoTokenizer, DataCollatorWithFlattening, Trainer, TrainingArguments

model_id = "meta-llama/Llama-3.2-1B"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForCausalLM.from_pretrained(
    model_id,
    attn_implementation="flash_attention_2",
    device_map="auto",
)

dataset = load_dataset("Salesforce/wikitext", "wikitext-2-raw-v1", split="train")
dataset = dataset.map(
    lambda example: tokenizer(example["text"], truncation=True, max_length=512),
    remove_columns=dataset.column_names,
)

# return_flash_attn_kwargs=True precomputes the sequence boundaries
data_collator = DataCollatorWithFlattening(return_flash_attn_kwargs=True)

trainer = Trainer(
    model=model,
    args=TrainingArguments(output_dir="padding-free-llama"),
    train_dataset=dataset,
    data_collator=data_collator,
)
trainer.train()
```

## position_ids에서 경계 추론하기

FlashAttention은 `position_ids`만으로 패딩 없는 배치를 감지할 수 있습니다. TRL 같은 하위 프레임워크가 여기에 의존하므로 하위 호환성을 위해 남아 있습니다.

`position_ids`에 의존하면 두 가지 문제가 있습니다.

- `position_ids`에서 패킹된 시퀀스를 감지하는 것은 데이터에 의존하는 동적 검사입니다. 컴파일하지 않으면 동작하지만 `torch.compile`에서는 그래프 중단을 일으킵니다. 실제 배치 크기는 보통 더 크므로, 실행 빈도를 제한하기 위해 현재 이 검사는 `batch_size == 1`로 한정되어 있습니다.
- 컴파일된 FlashAttention은 일부 kwargs가 일반 Python `int`이기를 요구합니다. 실행 시 `position_ids`에서 이를 추론하면 디바이스와 호스트의 동기화가 강제되고, 오래된 PyTorch 버전에서는 텐서를 정수로 변환하면서 그래프 중단이 추가로 발생합니다.

## 선형 어텐션과 컨볼루션 모델

Gated DeltaNet(GDN), 다른 선형 어텐션 레이어, 인과적 컨볼루션에는 설계상 `position_ids`만 사용하는 경로가 없습니다. 이런 모델에서는 콜레이터로 데이터를 준비하는 것이 유일하게 지원되는 방법입니다.

!!! warning

    GDN, 선형 어텐션, 인과적 컨볼루션 모델에서는 `position_ids`만 믿지 마세요. `seq_idx`를 포함한 경계 kwargs를 데이터 콜레이터로 준비하세요.


이런 모델에서는 `return_flash_attn_kwargs=True`와 `return_seq_idx=True`를 모두 설정합니다.

```python
from transformers import DataCollatorWithFlattening

data_collator = DataCollatorWithFlattening(
    return_flash_attn_kwargs=True,
    return_seq_idx=True,
)
```

정확한 커널 패키지는 모델의 원래 구현에 따라 다릅니다. Qwen3-Next와 Qwen3.5 같은 Gated DeltaNet 모델은 [flash-linear-attention](https://github.com/fla-org/flash-linear-attention)을, Bamba 같은 Mamba 기반 모델은 [mamba-ssm](https://github.com/state-spaces/mamba)을 사용합니다. 둘 다 컨볼루션에 [causal-conv1d](https://github.com/Dao-AILab/causal-conv1d)를 사용합니다. 올바른 커널이 없으면 모델은 경계 kwargs를 무시하고 샘플 사이의 토큰을 섞는 참조 구현으로 대체됩니다.

!!! tip

    이런 커널 중 다수는 호환되는 빌드를 가져와 주는 [kernels](kernels.md) 라이브러리로도 사용할 수 있습니다. flash-linear-attention은 일반적으로 여전히 직접 설치해야 합니다.


경계 kwargs가 없으면 커널은 별다른 알림 없이 배치 전체를 하나의 시퀀스로 처리합니다. 실행 시 검사를 하면 `torch.compile`과 충돌하는 데이터 의존적 분기가 추가되므로 오류나 경고가 발생하지 않습니다.

## 다음 단계

- 다른 콜레이터는 [데이터 콜레이터](data_collators.md) 가이드를 참고하세요.
- 전체 인수는 [`DataCollatorWithFlattening`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithFlattening) API 레퍼런스를 살펴보세요.
- 벤치마크와 더 자세한 설명은 [Flash Attention 패킹으로 Hugging Face 학습 효율 높이기](https://huggingface.co/blog/packing-with-FA2)를 읽어 보세요.
