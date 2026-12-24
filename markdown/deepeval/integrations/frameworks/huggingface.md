<!-- 원문: https://deepeval.com/integrations/frameworks/huggingface | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Hugging Face

## 빠른 요약

Hugging Face는 `transformers` 라이브러리를 통해 사전 학습된 NLP 모델의 포괄적인 모음을 개발자에게 제공합니다. 복습하자면, Hugging Face의 `transformers` 라이브러리로 Mistral의 `mistralai/Mistral-7B-v0.1` 모델을 사용하는 방법은 다음과 같습니다.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
device = "cuda" # the device to load the model onto

model = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")
tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")

prompt = "My favourite condiment is"

model_inputs = tokenizer([prompt], return_tensors="pt").to(device)
model.to(device)

generated_ids = model.generate(**model_inputs, max_new_tokens=100, do_sample=True)
print(tokenizer.batch_decode(generated_ids)[0])
# "The expected output"
```

## 파인튜닝 중 평가

`deepeval`은 `DeepEvalHuggingFaceCallback`을 통해 Hugging Face의 `transformers.Trainer` 모듈과 통합되어, 모델 파인튜닝 중 에포크마다 LLM 출력을 실시간으로 평가할 수 있게 합니다.

!!! info "Info"
    이 섹션에서는 Mistral의 7B 모델을 파인튜닝하는 예제를 살펴봅니다.

### 파인튜닝용 데이터셋 준비하기

```python
from transformers import AutoTokenizer
from datasets import load_dataset

####################
### Load dataset ###
####################
training_dataset = load_dataset("text", data_files={"train": "train.txt"})

########################
### Tokenize dataset ###
########################
def tokenize_function(examples):
    return tokenizer(examples["text"], padding="max_length", truncation=True)

tokenizer = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")
tokenized_dataset = training_dataset.map(tokenize_function, batched=True)
```

### 학습 인수 설정하기

```python
from transformers import TrainingArguments
...

training_args = TrainingArguments(
    output_dir="./results",
    num_train_epochs=5,
    per_device_train_batch_size=4,
    warmup_steps=500,
    weight_decay=0.01,
    logging_dir="./logs",
    logging_steps=10,
)
```

### 파인튜닝을 위한 LLM과 Trainer 초기화하기

```python
from transformers import AutoModelForCausalLM, Trainer
...

######################
### Initialize LLM ###
######################
llm = AutoModelForCausalLM.from_pretrained("mistralai/Mistral-7B-v0.1")

##########################
### Initialize Trainer ###
##########################
trainer = Trainer(
    model=llm,
    args=training_args,
    train_dataset=tokenized_dataset["train"],
)
```

### 평가 기준 정의하기

`deepeval`을 사용해 `EvaluationDataset`과 LLM을 평가할 지표를 정의하세요.

```python
from deepeval.test_case import SingleTurnParams
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.metrics import GEval

first_golden = Golden(input="...")
second_golden = Golden(input="...")

dataset = EvaluationDataset(goldens=[first_golden, second_golden])
coherence_metric = GEval(
    name="Coherence",
    criteria="Coherence - determine if the actual output is coherent with the input.",
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT],
)
```

!!! info "Info"
    평가 시점에 추론을 실행하므로 `EvaluationDataset`을 [테스트 케이스 대신 골든으로](../../docs/evaluation-datasets.md#with-goldens) 초기화합니다.

### 파인튜닝하고 평가하기

그런 다음 `DeepEvalHuggingFaceCallback`을 만드세요.

```python
from deepeval.integrations.hugging_face import DeepEvalHuggingFaceCallback
...

deepeval_hugging_face_callback = DeepEvalHuggingFaceCallback(
    evaluation_dataset=dataset,
    metrics=[coherence_metric],
    trainer=trainer
)
```

`DeepEvalHuggingFaceCallback`은 다음 인수를 받습니다.

- `metrics`: 활용하려는 `deepeval` 평가 지표입니다.
- `evaluation_dataset`: a `deepeval` `EvaluationDataset`.
- `aggregation_method`: 지표 점수를 집계하는 방법을 결정하는 'avg', 'min', 'max' 중 하나의 문자열입니다.
- `trainer`: `transformers.trainer` 인스턴스입니다.
- `tokenizer_args`: 토크나이저의 인수입니다.

마지막으로 `transformers.Trainer`에 `deepeval_hugging_face_callback`을 추가하고 파인튜닝을 시작하세요.

```python
...
#############################
### Add DeepEval Callback ###
#############################
trainer.add_callback(deepeval_hugging_face_callback)

#########################
### Start Fine-tuning ###
#########################
trainer.train()
```

이렇게 설정하면 각 `epoch`이 끝날 때마다 정의한 지표에 따라 `EvaluationDataset` 전체에 대해 평가가 실행됩니다.
