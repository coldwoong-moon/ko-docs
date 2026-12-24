<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/question_answering | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 질의응답

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/question_answering.ipynb)

[YouTube](https://www.youtube.com/watch?v=ajPx5LwJD-I)

질의응답 작업은 질문이 주어지면 답변을 반환합니다. Alexa, Siri, Google 같은 가상 비서에게 날씨를 물어본 적이 있다면 이미 질의응답 모델을 사용해 본 것입니다. 질의응답 작업에는 일반적으로 두 가지 유형이 있습니다.

- 추출형: 주어진 컨텍스트에서 답변을 추출합니다.
- 추상형: 컨텍스트에서 질문에 올바르게 답하는 답변을 생성합니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. 추출형 질의응답을 위해 [SQuAD](https://huggingface.co/datasets/rajpurkar/squad) 데이터세트로 [DistilBERT](https://huggingface.co/distilbert/distilbert-base-uncased)를 파인튜닝합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/question-answering)를 확인하는 것이 좋습니다


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## SQuAD 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 SQuAD 데이터세트의 더 작은 하위 집합을 불러옵니다. 이렇게 하면 전체 데이터세트로 학습하는 데 더 많은 시간을 쓰기 전에 실험하면서 모든 것이 잘 동작하는지 확인할 수 있습니다.

```py
>>> from datasets import load_dataset

>>> squad = load_dataset("rajpurkar/squad", split="train[:5000]")
```

`train_test_split` 메서드로 데이터세트의 `train` 분할을 학습 세트와 테스트 세트로 나눕니다.

```py
>>> squad = squad.train_test_split(test_size=0.2)
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> squad["train"][0]
{'answers': {'answer_start': [515], 'text': ['Saint Bernadette Soubirous']},
 'context': 'Architecturally, the school has a Catholic character. Atop the Main Building\'s gold dome is a golden statue of the Virgin Mary. Immediately in front of the Main Building and facing it, is a copper statue of Christ with arms upraised with the legend "Venite Ad Me Omnes". Next to the Main Building is the Basilica of the Sacred Heart. Immediately behind the basilica is the Grotto, a Marian place of prayer and reflection. It is a replica of the grotto at Lourdes, France where the Virgin Mary reputedly appeared to Saint Bernadette Soubirous in 1858. At the end of the main drive (and in a direct line that connects through 3 statues and the Gold Dome), is a simple, modern stone statue of Mary.',
 'id': '5733be284776f41900661182',
 'question': 'To whom did the Virgin Mary allegedly appear in 1858 in Lourdes France?',
 'title': 'University_of_Notre_Dame'
}
```

여기에는 중요한 필드가 몇 개 있습니다.

- `answers`: 답변 토큰의 시작 위치와 답변 텍스트.
- `context`: 모델이 답변을 추출해야 하는 배경 정보.
- `question`: 모델이 답해야 하는 질문.

## 전처리

[YouTube](https://www.youtube.com/watch?v=qgaM0weJHpA)

다음 단계로 `question`과 `context` 필드를 처리할 DistilBERT 토크나이저를 불러옵니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilbert-base-uncased")
```

질의응답 작업에만 해당하는, 알아 두어야 할 전처리 단계가 몇 가지 있습니다.

1. 데이터세트의 일부 예에는 모델의 최대 입력 길이를 초과하는 매우 긴 `context`가 있을 수 있습니다. 긴 시퀀스를 처리하려면 `truncation="only_second"`로 설정해 `context`만 자르세요.
2. 다음으로 아래와 같이 설정해 답변의 시작 위치와 끝 위치를 원래 `context`에 매핑합니다.
`return_offset_mapping=True`.
3. 매핑이 준비되면 답변의 시작 토큰과 끝 토큰을 찾을 수 있습니다. `sequence_ids` 메서드를 사용해
    오프셋의 어느 부분이 `question`에 해당하고 어느 부분이 `context`에 해당하는지 찾으세요.

다음은 `answer`의 시작 토큰과 끝 토큰을 잘라 내고 `context`에 매핑하는 함수를 만드는 방법입니다.

```py
>>> def preprocess_function(examples):
...     questions = [q.strip() for q in examples["question"]]
...     inputs = tokenizer(
...         questions,
...         examples["context"],
...         max_length=384,
...         truncation="only_second",
...         return_offsets_mapping=True,
...         padding="max_length",
...     )

...     offset_mapping = inputs.pop("offset_mapping")
...     answers = examples["answers"]
...     start_positions = []
...     end_positions = []

...     for i, offset in enumerate(offset_mapping):
...         answer = answers[i]
...         start_char = answer["answer_start"][0]
...         end_char = answer["answer_start"][0] + len(answer["text"][0])
...         sequence_ids = inputs.sequence_ids(i)

...         # Find the start and end of the context
...         idx = 0
...         while sequence_ids[idx] != 1:
...             idx += 1
...         context_start = idx
...         while sequence_ids[idx] == 1:
...             idx += 1
...         context_end = idx - 1

...         # If the answer is not fully inside the context, label it (0, 0)
...         if offset[context_start][0] > end_char or offset[context_end][1] < start_char:
...             start_positions.append(0)
...             end_positions.append(0)
...         else:
...             # Otherwise it's the start and end token positions
...             idx = context_start
...             while idx <= context_end and offset[idx][0] <= start_char:
...                 idx += 1
...             start_positions.append(idx - 1)

...             idx = context_end
...             while idx >= context_start and offset[idx][1] >= end_char:
...                 idx -= 1
...             end_positions.append(idx + 1)

...     inputs["start_positions"] = start_positions
...     inputs["end_positions"] = end_positions
...     return inputs
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 함수를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하면 `map` 함수의 속도를 높일 수 있습니다. 필요 없는 열은 제거하세요.

```py
>>> tokenized_squad = squad.map(preprocess_function, batched=True, remove_columns=squad["train"].column_names)
```

이제 [`DefaultDataCollator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DefaultDataCollator)를 사용해 예의 배치를 만듭니다. 🤗 Transformers의 다른 데이터 콜레이터와 달리 [`DefaultDataCollator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DefaultDataCollator)는 패딩 같은 추가 전처리를 적용하지 않습니다.

```py
>>> from transformers import DefaultDataCollator

>>> data_collator = DefaultDataCollator()
```

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForQuestionAnswering`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForQuestionAnswering)으로 DistilBERT를 불러옵니다.

```py
>>> from transformers import AutoModelForQuestionAnswering, TrainingArguments, Trainer

>>> model = AutoModelForQuestionAnswering.from_pretrained("distilbert/distilbert-base-uncased")
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다).
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="my_awesome_qa_model",
...     eval_strategy="epoch",
...     learning_rate=2e-5,
...     per_device_train_batch_size=16,
...     per_device_eval_batch_size=16,
...     num_train_epochs=3,
...     weight_decay=0.01,
...     push_to_hub=True,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=tokenized_squad["train"],
...     eval_dataset=tokenized_squad["test"],
...     processing_class=tokenizer,
...     data_collator=data_collator,
... )

>>> trainer.train()
```

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

!!! tip

    질의응답을 위해 모델을 파인튜닝하는 더 자세한 예제는 해당
    [PyTorch 노트북](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/question_answering.ipynb)을 살펴보세요.


## 평가

질의응답 평가에는 상당한 양의 후처리가 필요합니다. 시간을 너무 많이 빼앗지 않도록 이 가이드에서는 평가 단계를 건너뜁니다. 그래도 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 학습 중에 평가 손실을 계산하므로 모델의 성능을 전혀 모르는 것은 아닙니다.

시간이 더 있고 질의응답 모델을 평가하는 방법에 관심이 있다면 🤗 Hugging Face 강좌의 [질의응답](https://huggingface.co/course/chapter7/7?fw=pt#post-processing) 장을 살펴보세요!

## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

모델이 예측하기를 원하는 질문과 컨텍스트를 준비합니다.

```py
>>> question = "How many programming languages does BLOOM support?"
>>> context = "BLOOM has 176 billion parameters and can generate text in 46 languages natural languages and 13 programming languages."
```

텍스트를 토큰화하고 PyTorch 텐서를 반환합니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("my_awesome_qa_model")
>>> inputs = tokenizer(question, context, return_tensors="pt")
```

입력을 모델에 전달하고 `logits`를 반환합니다.

```py
>>> import torch
>>> from transformers import AutoModelForQuestionAnswering

>>> model = AutoModelForQuestionAnswering.from_pretrained("my_awesome_qa_model")
>>> with torch.no_grad():
...     outputs = model(**inputs)
```

시작 위치와 끝 위치에 대한 모델 출력에서 가장 높은 확률을 가져옵니다.

```py
>>> answer_start_index = outputs.start_logits.argmax()
>>> answer_end_index = outputs.end_logits.argmax()
```

예측한 토큰을 디코딩해 답변을 얻습니다.

```py
>>> predict_answer_tokens = inputs.input_ids[0, answer_start_index : answer_end_index + 1]
>>> tokenizer.decode(predict_answer_tokens)
'176 billion parameters and can generate text in 46 languages natural languages and 13'
```
