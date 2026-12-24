<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/token_classification | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토큰 분류

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/token_classification.ipynb)

[YouTube](https://www.youtube.com/watch?v=wVHdVlPScxA)

토큰 분류는 문장의 개별 토큰에 레이블을 할당합니다. 가장 일반적인 토큰 분류 작업 중 하나는 개체명 인식(NER)입니다. NER은 문장에서 사람, 장소, 조직 같은 각 개체의 레이블을 찾으려고 시도합니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [WNUT 17](https://huggingface.co/datasets/flaitenberger/wnut_17) 데이터세트로 [DistilBERT](https://huggingface.co/distilbert/distilbert-base-uncased)를 파인튜닝해 새로운 개체를 탐지합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/token-classification)를 확인하는 것이 좋습니다.


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate seqeval
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## WNUT 17 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 WNUT 17 데이터세트를 불러옵니다.

```py
>>> from datasets import load_dataset

>>> wnut = load_dataset("flaitenberger/wnut_17")
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> wnut["train"][0]
{'id': '0',
 'ner_tags': [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7, 8, 8, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0],
 'tokens': ['@paulwalk', 'It', "'s", 'the', 'view', 'from', 'where', 'I', "'m", 'living', 'for', 'two', 'weeks', '.', 'Empire', 'State', 'Building', '=', 'ESB', '.', 'Pretty', 'bad', 'storm', 'here', 'last', 'evening', '.']
}
```

`ner_tags`의 각 숫자는 개체를 나타냅니다. 숫자를 레이블 이름으로 변환해 어떤 개체인지 알아봅니다.

```py
>>> label_list = wnut["train"].features[f"ner_tags"].feature.names
>>> label_list
[
    "O",
    "B-corporation",
    "I-corporation",
    "B-creative-work",
    "I-creative-work",
    "B-group",
    "I-group",
    "B-location",
    "I-location",
    "B-person",
    "I-person",
    "B-product",
    "I-product",
]
```

각 `ner_tag` 앞에 붙은 글자는 개체의 토큰 위치를 나타냅니다.

- `B-`는 개체의 시작을 나타냅니다.
- `I-`는 토큰이 같은 개체 안에 있음을 나타냅니다(예를 들어 `State` 토큰은
    `Empire State Building` 같은 개체의 일부입니다).
- `0`은 토큰이 어떤 개체에도 해당하지 않음을 나타냅니다.

## 전처리

[YouTube](https://www.youtube.com/watch?v=iY2AZYdZAr0)

다음 단계로 `tokens` 필드를 전처리할 DistilBERT 토크나이저를 불러옵니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("distilbert/distilbert-base-uncased")
```

위의 예에 있는 `tokens` 필드에서 보았듯이 입력이 이미 토큰화된 것처럼 보입니다. 하지만 실제로는 아직 토큰화되지 않았으며, 단어를 하위 단어로 토큰화하려면 `is_split_into_words=True`로 설정해야 합니다. 예를 들면 다음과 같습니다.

```py
>>> example = wnut["train"][0]
>>> tokenized_input = tokenizer(example["tokens"], is_split_into_words=True)
>>> tokens = tokenizer.convert_ids_to_tokens(tokenized_input["input_ids"])
>>> tokens
['[CLS]', '@', 'paul', '##walk', 'it', "'", 's', 'the', 'view', 'from', 'where', 'i', "'", 'm', 'living', 'for', 'two', 'weeks', '.', 'empire', 'state', 'building', '=', 'es', '##b', '.', 'pretty', 'bad', 'storm', 'here', 'last', 'evening', '.', '[SEP]']
```

하지만 이렇게 하면 특수 토큰 `[CLS]`와 `[SEP]`가 추가되고, 하위 단어 토큰화 때문에 입력과 레이블이 일치하지 않게 됩니다. 단일 레이블에 해당하는 단어 하나가 이제 두 개의 하위 단어로 나뉠 수 있습니다. 다음과 같이 토큰과 레이블을 다시 정렬해야 합니다.

1. [`word_ids`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding.word_ids) 메서드로 모든 토큰을 해당하는 단어에 매핑합니다.
2. 특수 토큰 `[CLS]`와 `[SEP]`에 레이블 `-100`을 할당해 PyTorch 손실 함수가 무시하게 합니다([CrossEntropyLoss](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html) 참고).
3. 주어진 단어의 첫 번째 토큰에만 레이블을 지정합니다. 같은 단어의 다른 하위 토큰에는 `-100`을 할당합니다.

다음은 토큰과 레이블을 다시 정렬하고 시퀀스가 DistilBERT의 최대 입력 길이보다 길지 않도록 자르는 함수를 만드는 방법입니다.

```py
>>> def tokenize_and_align_labels(examples):
...     tokenized_inputs = tokenizer(examples["tokens"], truncation=True, is_split_into_words=True)

...     labels = []
...     for i, label in enumerate(examples[f"ner_tags"]):
...         word_ids = tokenized_inputs.word_ids(batch_index=i)  # Map tokens to their respective word.
...         previous_word_idx = None
...         label_ids = []
...         for word_idx in word_ids:  # Set the special tokens to -100.
...             if word_idx is None:
...                 label_ids.append(-100)
...             elif word_idx != previous_word_idx:  # Only label the first token of a given word.
...                 label_ids.append(label[word_idx])
...             else:
...                 label_ids.append(-100)
...             previous_word_idx = word_idx
...         labels.append(label_ids)

...     tokenized_inputs["labels"] = labels
...     return tokenized_inputs
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 함수를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하면 `map` 함수의 속도를 높일 수 있습니다.

```py
>>> tokenized_wnut = wnut.map(tokenize_and_align_labels, batched=True)
```

이제 [`DataCollatorWithPadding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithPadding)을 사용해 예의 배치를 만듭니다. 전체 데이터세트를 최대 길이로 패딩하는 대신, 콜레이션 중에 배치에서 가장 긴 길이로 문장을 *동적으로 패딩*하는 것이 더 효율적입니다.

```py
>>> from transformers import DataCollatorForTokenClassification

>>> data_collator = DataCollatorForTokenClassification(tokenizer=tokenizer)
```

## 평가

학습 중에 지표를 포함하면 모델의 성능을 평가하는 데 도움이 되는 경우가 많습니다. 🤗 [Evaluate](https://huggingface.co/docs/evaluate/index) 라이브러리로 평가 방법을 빠르게 불러올 수 있습니다. 이 작업에서는 [seqeval](https://huggingface.co/spaces/evaluate-metric/seqeval) 프레임워크를 불러옵니다(지표를 불러오고 계산하는 방법에 관한 자세한 내용은 🤗 Evaluate [빠른 둘러보기](https://huggingface.co/docs/evaluate/a_quick_tour) 참고). Seqeval은 실제로 정밀도, 재현율, F1, 정확도라는 여러 점수를 만듭니다.

```py
>>> import evaluate

>>> seqeval = evaluate.load("seqeval")
```

먼저 NER 레이블을 가져온 다음, 실제 예측과 실제 레이블을 `compute`에 전달해 점수를 계산하는 함수를 만듭니다.

```py
>>> import numpy as np

>>> labels = [label_list[i] for i in example[f"ner_tags"]]


>>> def compute_metrics(p):
...     predictions, labels = p
...     predictions = np.argmax(predictions, axis=2)

...     true_predictions = [
...         [label_list[p] for (p, l) in zip(prediction, label) if l != -100]
...         for prediction, label in zip(predictions, labels)
...     ]
...     true_labels = [
...         [label_list[l] for (p, l) in zip(prediction, label) if l != -100]
...         for prediction, label in zip(predictions, labels)
...     ]

...     results = seqeval.compute(predictions=true_predictions, references=true_labels)
...     return {
...         "precision": results["overall_precision"],
...         "recall": results["overall_recall"],
...         "f1": results["overall_f1"],
...         "accuracy": results["overall_accuracy"],
...     }
```

이제 `compute_metrics` 함수가 준비되었으며, 학습을 설정할 때 다시 사용합니다.

## 학습

모델 학습을 시작하기 전에 `id2label`과 `label2id`로 예상되는 ID와 레이블의 매핑을 만듭니다.

```py
>>> id2label = {
...     0: "O",
...     1: "B-corporation",
...     2: "I-corporation",
...     3: "B-creative-work",
...     4: "I-creative-work",
...     5: "B-group",
...     6: "I-group",
...     7: "B-location",
...     8: "I-location",
...     9: "B-person",
...     10: "I-person",
...     11: "B-product",
...     12: "I-product",
... }
>>> label2id = {
...     "O": 0,
...     "B-corporation": 1,
...     "I-corporation": 2,
...     "B-creative-work": 3,
...     "I-creative-work": 4,
...     "B-group": 5,
...     "I-group": 6,
...     "B-location": 7,
...     "I-location": 8,
...     "B-person": 9,
...     "I-person": 10,
...     "B-product": 11,
...     "I-product": 12,
... }
```

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! 예상되는 레이블 수, 레이블 매핑과 함께 [`AutoModelForTokenClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForTokenClassification)으로 DistilBERT를 불러옵니다.

```py
>>> from transformers import AutoModelForTokenClassification, TrainingArguments, Trainer

>>> model = AutoModelForTokenClassification.from_pretrained(
...     "distilbert/distilbert-base-uncased", num_labels=13, id2label=id2label, label2id=label2id
... )
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다). 각 에포크가 끝날 때마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 seqeval 점수를 평가하고 학습 체크포인트를 저장합니다.
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터, `compute_metrics` 함수와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="my_awesome_wnut_model",
...     learning_rate=2e-5,
...     per_device_train_batch_size=16,
...     per_device_eval_batch_size=16,
...     num_train_epochs=2,
...     weight_decay=0.01,
...     eval_strategy="epoch",
...     save_strategy="epoch",
...     load_best_model_at_end=True,
...     push_to_hub=True,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=tokenized_wnut["train"],
...     eval_dataset=tokenized_wnut["test"],
...     processing_class=tokenizer,
...     data_collator=data_collator,
...     compute_metrics=compute_metrics,
... )

>>> trainer.train()
```

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

!!! tip

    토큰 분류를 위해 모델을 파인튜닝하는 더 자세한 예제는 해당
    [PyTorch 노트북](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/token_classification.ipynb)을 살펴보세요.


## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

추론을 실행할 텍스트를 준비합니다.

```py
>>> text = "The Golden State Warriors are an American professional basketball team based in San Francisco."
```

파인튜닝한 모델로 추론을 시험해 보는 가장 간단한 방법은 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 사용하는 것입니다. 모델로 NER용 `pipeline`을 인스턴스화하고 텍스트를 전달합니다.

```py
>>> from transformers import pipeline

>>> classifier = pipeline("ner", model="stevhliu/my_awesome_wnut_model")
>>> classifier(text)
[{'entity': 'B-location',
  'score': 0.42658573,
  'index': 2,
  'word': 'golden',
  'start': 4,
  'end': 10},
 {'entity': 'I-location',
  'score': 0.35856336,
  'index': 3,
  'word': 'state',
  'start': 11,
  'end': 16},
 {'entity': 'B-group',
  'score': 0.3064001,
  'index': 4,
  'word': 'warriors',
  'start': 17,
  'end': 25},
 {'entity': 'B-location',
  'score': 0.65523505,
  'index': 13,
  'word': 'san',
  'start': 80,
  'end': 83},
 {'entity': 'B-location',
  'score': 0.4668663,
  'index': 14,
  'word': 'francisco',
  'start': 84,
  'end': 93}]
```

원한다면 `pipeline`의 결과를 수동으로 재현할 수도 있습니다.

텍스트를 토큰화하고 PyTorch 텐서를 반환합니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("stevhliu/my_awesome_wnut_model")
>>> inputs = tokenizer(text, return_tensors="pt")
```

입력을 모델에 전달하고 `logits`를 반환합니다.

```py
>>> import torch
>>> from transformers import AutoModelForTokenClassification

>>> model = AutoModelForTokenClassification.from_pretrained("stevhliu/my_awesome_wnut_model")
>>> with torch.no_grad():
...     logits = model(**inputs).logits
```

확률이 가장 높은 클래스를 가져오고, 모델의 `id2label` 매핑을 사용해 텍스트 레이블로 변환합니다.

```py
>>> predictions = torch.argmax(logits, dim=2)
>>> predicted_token_class = [model.config.id2label[t.item()] for t in predictions[0]]
>>> predicted_token_class
['O',
 'O',
 'B-location',
 'I-location',
 'B-group',
 'O',
 'O',
 'O',
 'O',
 'O',
 'O',
 'O',
 'O',
 'B-location',
 'B-location',
 'O',
 'O']
```
