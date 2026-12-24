<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/data_collators | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터 콜레이터

데이터 콜레이터는 개별 데이터세트 샘플을 모델에 쓸 배치로 구성합니다. 또한 *각 배치*에서 가장 긴 시퀀스에 맞춰 샘플을 동적으로 패딩할 수 있으며, 전역 최대 길이로 패딩하는 것보다 효율적입니다.

```md
Dataset[0] → {"input_ids": [101, 2003], "labels": 1}
Dataset[1] → {"input_ids": [101, 2003, 1996], "labels": 0}
Dataset[2] → {"input_ids": [101, 7592], "labels": 1}
         ↓  collator
{
  "input_ids": tensor([[101, 2003,    0],   # padded to longest
                        [101, 2003, 1996],
                        [101, 7592,    0]]),
  "labels":    tensor([1, 0, 1])
}
```

Transformers는 다양한 작업용 데이터 콜레이터를 제공합니다(사용할 수 있는 모든 [데이터 콜레이터](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator) 참고). 사용자 정의 데이터 콜레이터는 다음으로 만드세요.

- [DataCollatorWithPadding](#datacollatorwithpadding): 토크나이저 기반의 표준 패딩에 추가 필드가 필요한 경우.
- [DataCollatorMixin](#datacollatormixin): 사용자 정의 패딩 로직, 샘플당 여러 개의 쌍으로 된 입력, 토크나이저만으로는 만들 수 없는 배치 구조가 필요한 경우.

## DataCollatorWithPadding

필드를 추가하는 것 같은 간단한 사용 사례에는 [`DataCollatorWithPadding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithPadding)을 서브클래싱하고 `__call__` 메서드를 확장합니다. 아래 예제는 `"score"` 필드를 추가합니다.

1. [`pad`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.pad)가 인식하지 못하므로 사용자 정의 필드를 먼저 제거합니다.
2. 부모 클래스를 호출해 `input_ids`와 `attention_mask`를 처리합니다.
3. `"score"` 필드를 배치에 다시 추가합니다.

```py
import torch
from dataclasses import dataclass
from transformers import DataCollatorWithPadding, PreTrainedTokenizerBase

@dataclass
class DataCollatorWithScore(DataCollatorWithPadding):
    tokenizer: PreTrainedTokenizerBase

    def __call__(self, features):
        scores = [f.pop("score") for f in features]

        batch = super().__call__(features)
        batch["score"] = torch.tensor(scores, dtype=torch.float)

        return batch
```

다른 데이터 콜레이터와 마찬가지로 사용자 정의 데이터 콜레이터를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.

```py
trainer = Trainer(
    ...,
    data_collator=DataCollatorWithScore(tokenizer=tokenizer),
)
```

## DataCollatorMixin

배치 구성을 완전히 제어하려면 `DataCollatorMixin`을 서브클래싱하고 자체 `__call__` 메서드를 구현합니다. 사용자 정의 패딩 로직을 만들거나, 여러 입력 유형을 처리하거나, 완전히 새로운 배치 구조를 만들 수 있습니다. 아래 [DataCollatorForPreference](https://github.com/huggingface/trl/blob/cfbdd3bea4448cde878c0da0de49551f553c61fe/trl/trainer/reward_trainer.py#L126) 예제가 `DataCollatorMixin`을 사용하는 이유는 각 학습 샘플에 선택된 응답과 거부된 응답이 있고 모델이 둘 다 보아야 하기 때문입니다.

1. [`pad`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/image_processing_utils#transformers.image_transforms.pad)는 평탄한 리스트를 기대하므로 `chosen_ids`와 `rejected_ids`를 분리합니다.
2. 입력 쌍을 하나의 리스트로 이어 붙입니다.
3. 콜레이터가 원시 토큰 ID 리스트를 다루므로 토크나이저 대신 [torch.ones_like](https://docs.pytorch.org/docs/stable/generated/torch.ones_like.html)로 `attention_mask`를 생성합니다.
4. `input_ids`와 `attention_mask`를 패딩합니다.

```py
import torch
from dataclasses import dataclass
from transformers.data.data_collator import DataCollatorMixin
from trl.trainer.utils import pad

@dataclass
class DataCollatorForPreference(DataCollatorMixin):
    pad_token_id: int
    pad_to_multiple_of: int | None = None

    def __call__(self, examples: list[dict]) -> dict:
        chosen_input_ids   = [torch.tensor(ex["chosen_ids"])   for ex in examples]
        rejected_input_ids = [torch.tensor(ex["rejected_ids"]) for ex in examples]

        input_ids      = chosen_input_ids + rejected_input_ids
        attention_mask = [torch.ones_like(ids) for ids in input_ids]

        output = {
            "input_ids": pad(
                input_ids,
                padding_value=self.pad_token_id,
                padding_side="right",
                pad_to_multiple_of=self.pad_to_multiple_of,
            ),
            "attention_mask": pad(
                attention_mask,
                padding_value=0,
                padding_side="right",
                pad_to_multiple_of=self.pad_to_multiple_of,
            ),
        }

        ...

        return output
```

## 다음 단계

- 토큰 분류 같은 일반적인 작업에 사용할 수 있는 모든 [데이터 콜레이터](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator)를 확인하세요.
