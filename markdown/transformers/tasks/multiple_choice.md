<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/multiple_choice | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 객관식 문제

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/multiple_choice.ipynb)

객관식 작업은 질의응답과 비슷하지만, 컨텍스트와 함께 여러 후보 답변이 제공되고 모델이 올바른 답변을 선택하도록 학습된다는 점이 다릅니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [SWAG](https://huggingface.co/datasets/allenai/swag) 데이터세트의 `regular` 설정으로 [BERT](https://huggingface.co/google-bert/bert-base-uncased)를 파인튜닝해, 여러 선택지와 컨텍스트가 주어졌을 때 가장 좋은 답변을 선택합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## SWAG 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 SWAG 데이터세트의 `regular` 설정을 불러옵니다.

```py
>>> from datasets import load_dataset

>>> swag = load_dataset("allenai/swag", "regular")
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> swag["train"][0]
{'ending0': 'passes by walking down the street playing their instruments.',
 'ending1': 'has heard approaching them.',
 'ending2': "arrives and they're outside dancing and asleep.",
 'ending3': 'turns the lead singer watches the performance.',
 'fold-ind': '3416',
 'gold-source': 'gold',
 'label': 0,
 'sent1': 'Members of the procession walk down the street holding small horn brass instruments.',
 'sent2': 'A drum line',
 'startphrase': 'Members of the procession walk down the street holding small horn brass instruments. A drum line',
 'video-id': 'anetv_jkn6uvmqwh4'}
```

필드가 많아 보이지만 실제로는 매우 간단합니다.

- `sent1`과 `sent2`: 문장이 어떻게 시작하는지 보여 주는 필드이며, 둘을 합치면 `startphrase` 필드가 됩니다.
- `ending`: 문장이 어떻게 끝날 수 있는지 제시하지만, 그중 하나만 올바릅니다.
- `label`: 올바른 문장 끝부분을 식별합니다.

## 전처리

다음 단계로 문장의 시작 부분과 가능한 끝부분 네 개를 처리할 BERT 토크나이저를 불러옵니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("google-bert/bert-base-uncased")
```

만들려는 전처리 함수는 다음을 수행해야 합니다.

1. `sent1` 필드의 사본을 네 개 만들고 각각을 `sent2`와 결합해 문장이 어떻게 시작하는지 다시 만듭니다.
2. `sent2`를 가능한 문장 끝부분 네 개와 각각 결합합니다.
3. 토큰화할 수 있도록 이 두 리스트를 평탄화한 다음, 각 예에 해당하는 `input_ids`, `attention_mask`, `labels` 필드가 있도록 나중에 다시 원래 구조로 되돌립니다.

```py
>>> ending_names = ["ending0", "ending1", "ending2", "ending3"]


>>> def preprocess_function(examples):
...     first_sentences = [[context] * 4 for context in examples["sent1"]]
...     question_headers = examples["sent2"]
...     second_sentences = [
...         [f"{header} {examples[end][i]}" for end in ending_names] for i, header in enumerate(question_headers)
...     ]

...     first_sentences = sum(first_sentences, [])
...     second_sentences = sum(second_sentences, [])

...     tokenized_examples = tokenizer(first_sentences, second_sentences, truncation=True)
...     return {k: [v[i : i + 4] for i in range(0, len(v), 4)] for k, v in tokenized_examples.items()}
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 메서드를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하면 `map` 함수의 속도를 높일 수 있습니다.

```py
>>> tokenized_swag = swag.map(preprocess_function, batched=True)
```

예의 배치를 만들 때는 전체 데이터세트를 최대 길이로 패딩하는 대신, 콜레이션 중에 배치에서 가장 긴 길이로 문장을 *동적으로 패딩*하는 것이 더 효율적입니다. [`DataCollatorForMultipleChoice`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorForMultipleChoice)는 모든 모델 입력을 평탄화하고 패딩을 적용한 다음 결과를 다시 원래 구조로 되돌립니다.

```py
>>> from transformers import DataCollatorForMultipleChoice
>>> collator = DataCollatorForMultipleChoice(tokenizer=tokenizer)
```

## 평가

학습 중에 지표를 포함하면 모델의 성능을 평가하는 데 도움이 되는 경우가 많습니다. 🤗 [Evaluate](https://huggingface.co/docs/evaluate/index) 라이브러리로 평가 방법을 빠르게 불러올 수 있습니다. 이 작업에서는 [accuracy](https://huggingface.co/spaces/evaluate-metric/accuracy) 지표를 불러옵니다(지표를 불러오고 계산하는 방법에 관한 자세한 내용은 🤗 Evaluate [빠른 둘러보기](https://huggingface.co/docs/evaluate/a_quick_tour) 참고).

```py
>>> import evaluate

>>> accuracy = evaluate.load("accuracy")
```

그런 다음 예측과 레이블을 `compute`에 전달해 정확도를 계산하는 함수를 만듭니다.

```py
>>> import numpy as np


>>> def compute_metrics(eval_pred):
...     predictions, labels = eval_pred
...     predictions = np.argmax(predictions, axis=1)
...     return accuracy.compute(predictions=predictions, references=labels)
```

이제 `compute_metrics` 함수가 준비되었으며, 학습을 설정할 때 다시 사용합니다.

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForMultipleChoice`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForMultipleChoice)로 BERT를 불러옵니다.

```py
>>> from transformers import AutoModelForMultipleChoice, TrainingArguments, Trainer

>>> model = AutoModelForMultipleChoice.from_pretrained("google-bert/bert-base-uncased")
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다). 각 에포크가 끝날 때마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 정확도를 평가하고 학습 체크포인트를 저장합니다.
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터, `compute_metrics` 함수와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="my_awesome_swag_model",
...     eval_strategy="epoch",
...     save_strategy="epoch",
...     load_best_model_at_end=True,
...     learning_rate=5e-5,
...     per_device_train_batch_size=16,
...     per_device_eval_batch_size=16,
...     num_train_epochs=3,
...     weight_decay=0.01,
...     push_to_hub=True,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=tokenized_swag["train"],
...     eval_dataset=tokenized_swag["validation"],
...     processing_class=tokenizer,
...     data_collator=collator,
...     compute_metrics=compute_metrics,
... )

>>> trainer.train()
```

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

!!! tip

    객관식 문제를 위해 모델을 파인튜닝하는 더 자세한 예제는 해당
    [PyTorch 노트북](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/multiple_choice.ipynb)을 살펴보세요.


## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

텍스트와 후보 답변 두 개를 준비합니다.

```py
>>> prompt = "France has a bread law, Le Décret Pain, with strict rules on what is allowed in a traditional baguette."
>>> candidate1 = "The law does not apply to croissants and brioche."
>>> candidate2 = "The law applies to baguettes."
```

각 프롬프트와 후보 답변 쌍을 토큰화하고 PyTorch 텐서를 반환합니다. `labels`도 만들어야 합니다.

```py
>>> import torch
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("username/my_awesome_swag_model")
>>> inputs = tokenizer([[prompt, candidate1], [prompt, candidate2]], return_tensors="pt", padding=True)
>>> labels = torch.tensor(0).unsqueeze(0)
```

입력과 레이블을 모델에 전달하고 `logits`를 반환합니다.

```py
>>> from transformers import AutoModelForMultipleChoice

>>> model = AutoModelForMultipleChoice.from_pretrained("username/my_awesome_swag_model")
>>> outputs = model(**{k: v.unsqueeze(0) for k, v in inputs.items()}, labels=labels)
>>> logits = outputs.logits
```

확률이 가장 높은 클래스를 가져옵니다.

```py
>>> predicted_class = logits.argmax().item()
>>> predicted_class
0
```
