<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/unsloth | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Unsloth

[Unsloth](https://unsloth.ai/docs)는 대규모 언어 모델의 학습 속도를 높이고 메모리 사용량을 줄이는 파인튜닝 및 강화 학습 프레임워크입니다. 사용자 지정 RoPE 및 Triton 커널로 4비트, 8비트, 16비트 정밀도 학습을 지원합니다. Unsloth는 Llama, Mistral, Gemma, Qwen 및 기타 모델 제품군과 함께 사용할 수 있습니다.

```py
from datasets import load_dataset
from transformers import TrainingArguments
from unsloth import FastLanguageModel
from unsloth.trainer import UnslothTrainer

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name="unsloth/Llama-3.2-1B-Instruct",
    max_seq_length=2048,
    load_in_4bit=True,
)

model = FastLanguageModel.get_peft_model(
    model,
    r=16,
    lora_alpha=16,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)

dataset = load_dataset("trl-lib/Capybara", split="train[:500]")
dataset = dataset.map(lambda x: {"text": x["conversations"][0]["value"]})

trainer = UnslothTrainer(
    model=model,
    tokenizer=tokenizer,
    train_dataset=dataset,
    dataset_text_field="text",
    max_seq_length=2048,
    args=TrainingArguments(
        output_dir="outputs",
        per_device_train_batch_size=2,
        num_train_epochs=1,
    ),
)

trainer.train()
```

## Transformers 통합

Unsloth는 Transformers API를 감싸고 속도를 위해 내부 메서드를 패치합니다.

- `FastLanguageModel.from_pretrained`는 [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)로 설정을 불러옵니다. 그런 다음 [`AutoModelForCausalLM.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCausalLM.from_pretrained)로 기본 모델을 불러옵니다. 불러오기 전에 Unsloth는 Transformers 모델 안의 어텐션, 디코더 레이어, 로터리 임베딩 클래스를 패치합니다.

- `UnslothTrainer`는 TRL의 `SFTTrainer`를 확장합니다. Unsloth는 이전 Transformers 버전의 그레이디언트 누적을 수정하기 위해 [`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)와 [`training_step`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.training_step)을 패치합니다.

## 자료

- [Unsloth](https://unsloth.ai/docs) 문서
- [Make LLM Fine-tuning 2x faster with Unsloth and TRL](https://huggingface.co/blog/unsloth-trl) 블로그 게시물
