<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/training | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파인튜닝

파인튜닝은 작업이나 분야에 특화된 더 작은 데이터세트로 큰 사전 학습 모델을 계속 학습하는 것입니다. 예를 들어 코딩 예제 데이터세트로 파인튜닝하면 모델의 코딩 능력이 좋아집니다. 파인튜닝은 무작위 가중치에서 시작하지 않는다는 점을 제외하면 사전 학습과 동일합니다. 필요한 계산, 데이터, 시간도 훨씬 적습니다.

아래 튜토리얼에서는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 대규모 언어 모델을 파인튜닝하는 과정을 안내합니다.

!!! info "에이전트 프롬프트"

    사용자가 자신의 작업에 맞는 파인튜닝 실행을 계획하도록 도와주세요. 설정을 제안하기 전에 작업, 사전 학습 모델과 리비전, 데이터세트 필드, 평가 데이터, Transformers 버전, 하드웨어, 사용할 수 있는 메모리를 파악하세요. 이 튜토리얼을 사용해 사용자의 경우에 적용되는 데이터 준비, 모델 불러오기, `Trainer` 설정을 확인하세요. 예제의 데이터세트나 모델이 다른 작업에도 맞는다고 가정하지 마세요.

    1. 모델, 전처리, 학습 설정을 바꿀 수 있는 누락된 세부 사항을 물어보세요. 가정한 내용이 있다면 밝히세요.
    2. 평가 예시를 학습 데이터와 분리하세요. 작업에 맞는 모델과 토크나이저를 선택하고, 모델이 기대하는 입력과 레이블을 준비하고, 그 입력에 맞는 데이터 콜레이터를 고르세요.
    3. 사용자의 하드웨어와 목표에 맞게 `TrainingArguments`를 설정하세요. 사용자에게 필요하면 평가와 체크포인트 저장을 설정하세요. 전체 학습 작업 전에 작은 테스트를 실행하고, 모델이 기대한 입력을 받는지, 손실이 유한한지, 평가가 완료되는지 확인하세요.
    4. 사용자가 요청하지 않는 한 전체 학습을 시작하거나 산출물을 업로드하지 마세요. 제안하는 설정, 테스트에서 얻은 근거, 예상되는 자원 절충, 확인할 수 없었던 내용을 보고하세요.


파인튜닝한 모델을 Hub에 푸시하려면 사용자 토큰으로 Hugging Face 계정에 로그인합니다.

```py
from huggingface_hub import login

login()
```

## 토큰화

데이터세트를 불러오고 모델이 학습할 텍스트 열(아래 데이터세트에서는 `horoscope`)을 [토큰화](fast_tokenizers.md)합니다.

[데모](https://huggingface.co/datasets/karthiksagarn/astro_horoscope/embed/viewer/default/train)

토크나이저는 모델 입력인 `input_ids`와 `attention_mask`를 만듭니다. 모델의 forward 메서드는 `input_ids`와 `attention_mask`만 받으므로, 토큰화한 후 `horoscope` 같은 열을 제거하도록 `remove_columns`를 설정합니다.

- 더 긴 시퀀스를 지정한 최대 길이로 자르려면 `truncation=True`와 `max_length`를 설정합니다.
- 모델 평가용 테스트 분할을 만들려면 `train_test_split` 메서드를 사용합니다.

```py
from datasets import load_dataset
from transformers import AutoTokenizer, DataCollatorForLanguageModeling

model_name = "Qwen/Qwen3-0.6B"
tokenizer = AutoTokenizer.from_pretrained(model_name)
dataset = load_dataset("karthiksagarn/astro_horoscope", split="train")

def tokenize(batch):
    return tokenizer(
        batch["horoscope"],
        truncation=True,
        max_length=512,
    )

dataset = dataset.map(tokenize, batched=True, remove_columns=dataset.column_names)
dataset = dataset.train_test_split(test_size=0.1)
```

데이터 콜레이터는 모델이 처리할 수 있도록 데이터세트 샘플을 배치로 구성합니다. [`DataCollatorForLanguageModeling`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorForLanguageModeling)은 데이터세트의 모든 시퀀스를 같은 길이로 패딩하는 대신, 각 배치를 그 배치에서 가장 긴 시퀀스에 맞춰 *동적으로* 패딩합니다. 불필요한 패딩 토큰을 계산하지 않으므로 계산과 메모리가 절약됩니다.

- 토큰을 무작위로 마스킹하지 않으려면 `mlm=False`로 설정합니다.

```py
data_collator = DataCollatorForLanguageModeling(tokenizer, mlm=False)
```

## 모델 불러오기

파인튜닝할 사전 학습 체크포인트를 불러옵니다(모델 불러오기에 관한 자세한 내용은 [모델 불러오기](models.md) 가이드 참고).

- 저장된 dtype으로 가중치를 불러오려면 `dtype="auto"`로 설정합니다. 이렇게 하지 않으면 PyTorch가 가중치를 `torch.float32`로 불러오며, 원래 가중치가 `torch.bfloat16`이라면 메모리 사용량이 두 배가 됩니다.

```py
from transformers import AutoModelForCausalLM, TrainingArguments, Trainer

model_name = "Qwen/Qwen3-0.6B"
model = AutoModelForCausalLM.from_pretrained(model_name, dtype="auto")
```

## 학습 설정

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 학습 실행을 사용자 정의하는 모든 옵션을 제공합니다. 여기서는 가장 일반적인 인수만 다룹니다. 나머지는 모두 합리적인 기본값이 있거나 분산 학습 같은 특정 시나리오에만 관련이 있습니다. 전체 인수 목록은 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) API 문서를 참고하세요.


=== "training duration"

    - `num_train_epochs`와 `per_device_train_batch_size`는 학습 기간과 배치 크기를 제어합니다. `learning_rate`는 옵티마이저의 초기 학습률을 설정합니다.

=== "training optimizations"

    - 하드웨어(Ampere 이상의 GPU)가 지원한다면 빠른 혼합 정밀도 학습을 위해 `bf16=True`로 설정합니다. 그렇지 않은 이전 하드웨어에서는 `fp16=True`를 사용하세요.
    - `gradient_accumulation_steps`는 가중치를 업데이트하기 전에 여러 순전파의 기울기를 누적해 더 큰 유효 배치 크기를 시뮬레이션합니다.
    - `gradient_checkpointing`은 중간 활성화 값을 저장하는 대신 역전파 중에 다시 계산해, 계산을 늘리는 대신 메모리를 줄입니다. 메모리와 속도를 절충하려면 [부분 체크포인팅](grad_checkpointing.md#partial-checkpointing)을 참고하세요.
    - `gradient_checkpointing=True`일 때 `gradient_checkpointing_kwargs={"offload": True}`를 설정하면 저장된 활성화 값을 고정된 호스트 메모리에 유지해 긴 시퀀스의 GPU 메모리 사용량을 줄입니다. 절충 관계는 [저장된 활성화 값 오프로딩](grad_checkpointing.md#offloading-the-saved-activations)을 참고하세요.
    - 길이가 비슷한 예시를 배치로 묶어 패딩을 줄이려면 `train_sampling_strategy="group_by_length"`로 설정합니다. 프로세서 기반 멀티모달 데이터세트와 미리 계산된 길이는 [길이별로 샘플 묶기](trainer_recipes.md#group-samples-by-length)를 참고하세요.

=== "evaluation and checkpointing"

    - `eval_strategy`와 `save_strategy`는 학습 중에 모델을 평가하는 시점과 체크포인트를 저장하는 시점을 결정합니다.
    - `load_best_model_at_end`는 학습이 끝나면 가장 좋은 체크포인트를 불러옵니다. `eval_strategy`를 설정해야 합니다.

=== "logging"

    - `logging_steps`는 학습 중에 손실을 업데이트하고 반환하는 빈도를 제어합니다.


```py
training_args = TrainingArguments(
    output_dir="qwen3-finetuned",
    num_train_epochs=3,
    per_device_train_batch_size=2,
    gradient_accumulation_steps=8,
    gradient_checkpointing=True,
    gradient_checkpointing_kwargs={"every_n_layers": 4},
    bf16=True,
    learning_rate=2e-5,
    logging_steps=10,
    eval_strategy="epoch",
    save_strategy="epoch",
    load_best_model_at_end=True,
)
```

## 학습하기

필요한 모든 구성 요소로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 인스턴스를 만든 다음 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 시작합니다.

```py
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset["train"],
    eval_dataset=dataset["test"],
    processing_class=tokenizer,
    data_collator=DataCollatorForLanguageModeling(tokenizer, mlm=False),
)

trainer.train()
trainer.push_to_hub()
```

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)는 파인튜닝된 가중치, 생성 설정, 토크나이저, 모델 설정을 Hub에 업로드합니다.

## 다음 단계

- 사용자 정의 손실 함수, 메모리 효율적인 평가, 체크포인팅 등 일반적인 Trainer 기능의 최소 동작 예제는 [Trainer 기능](trainer_recipes.md) 가이드를 읽어 보세요.
- 새로운 기능과 사용자 정의 기능을 지원하도록 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 메서드를 서브클래싱하는 방법은 [Trainer 메서드 서브클래싱](trainer_customize.md) 가이드를 읽어 보세요.
- 로깅, 조기 종료, 그 밖의 사용자 정의 동작을 위해 학습 이벤트에 연결하는 방법은 [콜백](trainer_callbacks.md) 가이드를 읽어 보세요.
- 샘플을 배치로 구성하는 방식을 사용자 정의하는 방법은 [데이터 콜레이터](data_collators.md) 가이드를 읽어 보세요.
- [Hugging Face Jobs](https://huggingface.co/docs/hub/jobs-training)로 대여한 GPU에서 학습 스크립트를 실행하세요.
- 다양한 텍스트, 오디오, 비전, 멀티모달 작업의 추가 학습 예제는 [노트북](notebooks.md)이나 **자료 > 작업별 레시피** 절을 둘러보세요.
