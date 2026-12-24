<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/trl | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# TRL

[TRL](https://huggingface.co/docs/trl/index)은 파운데이션 모델을 위한 사후 학습 프레임워크입니다. SFT, GRPO, DPO 같은 방법이 있습니다. 방법마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 클래스를 기반으로 하는 전용 트레이너가 있으며, 단일 GPU부터 다중 노드 클러스터까지 확장됩니다.

```py
from datasets import load_dataset
from trl import GRPOTrainer
from trl.rewards import accuracy_reward

dataset = load_dataset("trl-lib/DeepMath-103K", split="train")

trainer = GRPOTrainer(
    model="Qwen/Qwen2-0.5B-Instruct",
    reward_funcs=accuracy_reward,
    train_dataset=dataset,
)
trainer.train()
```

## Transformers 통합

TRL은 Transformers API를 확장하고 방법별 설정을 추가합니다.

- TRL 트레이너는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 기반으로 합니다. `GRPOTrainer` 같은 방법별 트레이너는 생성, 보상 점수 매기기, 손실 계산을 추가합니다. 설정 클래스는 방법별 필드로 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 확장합니다.

- 모델을 불러올 때는 [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)를 사용한 다음, 설정에 있는 모델 클래스를 해당 클래스의 `from_pretrained`로 인스턴스화합니다.

## 자료

- [TRL](https://huggingface.co/docs/trl/index) 문서
- [Fine Tuning with TRL](https://huggingface.co/datasets/trl-lib/documentation-images/resolve/main/Fine%20tuning%20with%20TRL%20(Oct%2025).pdf) 강연
