<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/visual_question_answering | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시각 질의응답

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/visual_question_answering.ipynb)

시각 질의응답(VQA)은 이미지를 바탕으로 개방형 질문에 답하는 작업입니다.
이 작업을 지원하는 모델의 입력은 일반적으로 이미지와 질문의 조합이며, 출력은 자연어로 표현된 답입니다.

VQA의 주목할 만한 사용 사례는 다음과 같습니다.

* 시각 장애가 있는 사람을 위한 접근성 애플리케이션.
* 교육: 강의나 교과서에 나온 시각 자료에 대해 질문하기. VQA는 박물관의 대화형 전시나 유적지에서도 활용할 수 있습니다.
* 고객 서비스와 전자 상거래: VQA는 사용자가 제품에 대해 질문할 수 있게 해 사용자 경험을 향상할 수 있습니다.
* 이미지 검색: VQA 모델을 사용해 특정한 특성이 있는 이미지를 검색할 수 있습니다. 예를 들어 사용자는 "Is there a dog?"라고 물어 이미지 집합에서 개가 있는 이미지를 모두 찾을 수 있습니다.

이 가이드에서는 다음을 수행하는 방법을 알아봅니다.

- Graphcore/vqa 데이터세트로 분류 VQA 모델, 구체적으로 [ViLT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vilt)를 파인튜닝합니다.
- 파인튜닝한 ViLT를 추론에 사용합니다.
- BLIP-2 같은 생성 모델로 제로샷 VQA 추론을 실행합니다.

## ViLT 파인튜닝하기

ViLT 모델은 텍스트 임베딩을 Vision Transformer(ViT)에 통합해 비전-언어 사전 학습(VLP)을 위한 최소한의 설계를 갖출 수 있습니다. 이 모델은 여러 후속 작업에 사용할 수 있습니다. VQA 작업에서는 분류기 헤드(`[CLS]` 토큰의 마지막 은닉 상태 위에 있는 선형 레이어)를 맨 위에 놓고 무작위로 초기화합니다.
따라서 시각 질의응답은 **분류 문제**로 다루어집니다.

BLIP, BLIP-2, InstructBLIP 같은 더 최근의 모델은 VQA를 생성 작업으로 다룹니다. 이 가이드의 뒷부분에서 이런 모델을 제로샷 VQA 추론에 사용하는 방법을 보여 드립니다.

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install -q transformers datasets accelerate
```

모델을 커뮤니티와 공유하는 것이 좋습니다. 🤗 Hub에 업로드하려면 Hugging Face 계정에 로그인하세요.
메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

모델 체크포인트를 전역 변수로 정의합니다.

```py
>>> model_checkpoint = "dandelin/vilt-b32-mlm"
```

## 데이터 불러오기

설명을 위해 이 가이드에서는 주석이 달린 시각 질의응답 데이터세트 `Graphcore/vqa`의 아주 작은 샘플을 사용합니다.

Graphcore/vqa 데이터세트 대신 공식 [VQA 데이터세트 페이지](https://visualqa.org/download.html)에서 같은 데이터를 수동으로 내려받을 수 있습니다. 사용자 지정 데이터로 튜토리얼을 따라 하려면 🤗 Datasets 문서의 [이미지 데이터세트 만들기](https://huggingface.co/docs/datasets/image_dataset#loading-script) 가이드를 확인하세요.

검증 분할에서 처음 200개의 예를 불러와 데이터세트의 특징을 살펴보겠습니다.

```python
>>> from datasets import load_dataset

>>> dataset = load_dataset("Graphcore/vqa", split="validation[:200]")
>>> dataset
Dataset({
    features: ['question', 'question_type', 'question_id', 'image_id', 'answer_type', 'label'],
    num_rows: 200
})
```

데이터세트의 특징을 이해하기 위해 예를 하나 살펴보겠습니다.

```py
>>> dataset[0]
{'question': 'Where is he looking?',
 'question_type': 'none of the above',
 'question_id': 262148000,
 'image_id': '/root/.cache/huggingface/datasets/downloads/extracted/ca733e0e000fb2d7a09fbcc94dbfe7b5a30750681d0e965f8e0a23b1c2f98c75/val2014/COCO_val2014_000000262148.jpg',
 'answer_type': 'other',
 'label': {'ids': ['at table', 'down', 'skateboard', 'table'],
  'weights': [0.30000001192092896,
   1.0,
   0.30000001192092896,
   0.30000001192092896]}}
```

이 작업과 관련된 특징은 다음과 같습니다.

* `question`: 이미지를 보고 답해야 할 질문
* `image_id`: 질문이 가리키는 이미지의 경로
* `label`: 주석

나머지 특징은 필요하지 않으므로 제거해도 됩니다.

```py
>>> dataset = dataset.remove_columns(['question_type', 'question_id', 'answer_type'])
```

보다시피 `label` 특징에는 같은 질문에 대해 여러 사람 주석자가 모은 여러 답(여기서는 `ids`라고 함)이 있습니다.
질문에 대한 답은 주관적일 수 있기 때문입니다. 이 경우 질문은 "where is he looking?"입니다. 어떤 사람은 "down"으로, 다른 사람은 "at table"로, 또 다른 사람은 "skateboard"로 주석을 달았습니다.

이미지를 보고 어떤 답을 할지 생각해 보세요.

```python
>>> from PIL import Image

>>> image = Image.open(dataset[0]['image_id'])
>>> image
```


![VQA Image Example](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/vqa-example.png)


질문과 답의 모호함 때문에 이런 데이터세트는 다중 레이블 분류 문제로 다루어집니다(여러 답이 유효할 수 있으므로). 또한 원-핫 인코딩 벡터를 만드는 것이 아니라, 주석에 특정 답이 나타난 횟수를 기반으로 소프트 인코딩을 만듭니다.

예를 들어 위의 예에서 "down"이라는 답은 다른 답보다 훨씬 더 자주 선택되었으므로 점수(데이터세트에서는 `weight`라고 함)가 1.0이고, 나머지 답의 점수는 1.0보다 작습니다.

나중에 적절한 분류 헤드로 모델을 인스턴스화하기 위해 두 개의 딕셔너리를 만듭니다. 하나는 레이블 이름을 정수에 매핑하고 다른 하나는 그 반대입니다.

```py
>>> import itertools

>>> labels = [item['ids'] for item in dataset['label']]
>>> flattened_labels = list(itertools.chain(*labels))
>>> unique_labels = list(set(flattened_labels))

>>> label2id = {label: idx for idx, label in enumerate(unique_labels)}
>>> id2label = {idx: label for label, idx in label2id.items()}
```

이제 매핑이 있으니 문자열 답을 해당 ID로 바꾸고, 이후의 전처리가 더 편리하도록 데이터세트를 평탄화할 수 있습니다.

```python
>>> def replace_ids(inputs):
...   inputs["label"]["ids"] = [label2id[x] for x in inputs["label"]["ids"]]
...   return inputs


>>> dataset = dataset.map(replace_ids)
>>> flat_dataset = dataset.flatten()
>>> flat_dataset.features
{'question': Value(dtype='string', id=None),
 'image_id': Value(dtype='string', id=None),
 'label.ids': Sequence(feature=Value(dtype='int64', id=None), length=-1, id=None),
 'label.weights': Sequence(feature=Value(dtype='float64', id=None), length=-1, id=None)}
```

## 데이터 전처리하기

다음 단계로 모델에 맞게 이미지와 텍스트 데이터를 준비할 ViLT 프로세서를 불러옵니다.
[`ViltProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vilt#transformers.ViltProcessor)는 BERT 토크나이저와 ViLT 이미지 프로세서를 편리한 하나의 프로세서로 감쌉니다.

```py
>>> from transformers import ViltProcessor

>>> processor = ViltProcessor.from_pretrained(model_checkpoint)
```

데이터를 전처리하려면 [`ViltProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vilt#transformers.ViltProcessor)를 사용해 이미지와 질문을 인코딩해야 합니다. 프로세서는 `BertTokenizerFast`를 사용해 텍스트를 토큰화하고 텍스트 데이터의 `input_ids`, `attention_mask`, `token_type_ids`를 만듭니다.
이미지의 경우 프로세서는 [`ViltImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vilt#transformers.ViltImageProcessor)를 활용해 이미지의 크기를 조정하고 정규화하며, `pixel_values`와 `pixel_mask`를 만듭니다.

이 전처리 단계는 모두 내부에서 수행되므로 `processor`를 호출하기만 하면 됩니다. 하지만 대상 레이블은 여전히 준비해야 합니다. 이 표현에서 각 요소는 가능한 답(레이블)에 해당합니다. 올바른 답의 요소에는 해당 점수(가중치)가 있고, 나머지 요소는 0으로 설정됩니다.

다음 함수는 이미지와 질문에 `processor`를 적용하고 위에서 설명한 대로 레이블의 형식을 맞춥니다.

```py
>>> import torch

>>> def preprocess_data(examples):
...     image_paths = examples['image_id']
...     images = [Image.open(image_path) for image_path in image_paths]
...     texts = examples['question']

...     encoding = processor(images, texts, padding="max_length", truncation=True, return_tensors="pt")

...     for k, v in encoding.items():
...           encoding[k] = v.squeeze()

...     targets = []

...     for labels, scores in zip(examples['label.ids'], examples['label.weights']):
...         target = torch.zeros(len(id2label))

...         for label, score in zip(labels, scores):
...             target[label] = score

...         targets.append(target)

...     encoding["labels"] = targets

...     return encoding
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 함수를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하면 `map`의 속도를 높일 수 있습니다. 이 시점에서 필요하지 않은 열은 제거해도 됩니다.

```py
>>> processed_dataset = flat_dataset.map(preprocess_data, batched=True, remove_columns=['question','question_type',  'question_id', 'image_id', 'answer_type', 'label.ids', 'label.weights'])
>>> processed_dataset
Dataset({
    features: ['input_ids', 'token_type_ids', 'attention_mask', 'pixel_values', 'pixel_mask', 'labels'],
    num_rows: 200
})
```

마지막 단계로 [`DefaultDataCollator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DefaultDataCollator)를 사용해 예의 배치를 만듭니다.

```py
>>> from transformers import DefaultDataCollator

>>> data_collator = DefaultDataCollator()
```

## 모델 학습하기

이제 모델 학습을 시작할 준비가 되었습니다! [`ViltForQuestionAnswering`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vilt#transformers.ViltForQuestionAnswering)으로 ViLT를 불러옵니다. 레이블 수를 레이블 매핑과 함께 지정하세요.

```py
>>> from transformers import ViltForQuestionAnswering

>>> model = ViltForQuestionAnswering.from_pretrained(model_checkpoint, num_labels=len(id2label), id2label=id2label, label2id=label2id)
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다.

```py
>>> from transformers import TrainingArguments

>>> repo_id = "MariaK/vilt_finetuned_200"

>>> training_args = TrainingArguments(
...     output_dir=repo_id,
...     per_device_train_batch_size=4,
...     num_train_epochs=20,
...     save_steps=200,
...     logging_steps=50,
...     learning_rate=5e-5,
...     save_total_limit=2,
...     remove_unused_columns=False,
...     push_to_hub=True,
... )
```

2. 모델, 데이터세트, 프로세서, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.

```py
>>> from transformers import Trainer

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     data_collator=data_collator,
...     train_dataset=processed_dataset,
...     processing_class=processor,
... )
```

3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> trainer.train()
```

학습이 끝나면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 최종 모델을 🤗 Hub에 공유하세요.

```py
>>> trainer.push_to_hub()
```

## 추론

이제 ViLT 모델을 파인튜닝하고 🤗 Hub에 업로드했으니 추론에 사용할 수 있습니다.

1. 이미지와 질문을 가져와 모델의 프로세서로 모델에 맞게 준비합니다.
2. 전처리 결과를 모델에 전달합니다.
3. 로짓에서 가능성이 가장 높은 답의 ID를 얻고, `id2label`에서 실제 답을 찾습니다.

```py
>>> processor = ViltProcessor.from_pretrained("MariaK/vilt_finetuned_200")

>>> example = dataset[0]
>>> image = Image.open(example['image_id'])
>>> question = example['question']

>>> # prepare inputs
>>> inputs = processor(image, question, return_tensors="pt")

>>> model = ViltForQuestionAnswering.from_pretrained("MariaK/vilt_finetuned_200")

>>> # forward pass
>>> with torch.no_grad():
...     outputs = model(**inputs)

>>> logits = outputs.logits
>>> idx = logits.argmax(-1).item()
>>> print("Predicted answer:", model.config.id2label[idx])
Predicted answer: down
```

## 제로샷 VQA

앞의 모델은 VQA를 분류 작업으로 다루었습니다. BLIP, BLIP-2, InstructBLIP 같은 일부 최신 모델은 VQA를 생성 작업으로 접근합니다. [BLIP-2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/blip-2)를 예로 들어 보겠습니다. 이 모델은 사전 학습된 비전 인코더와 LLM을 어떤 조합으로든 사용할 수 있는 새로운 시각-언어 사전 학습 패러다임을 도입했습니다(자세한 내용은 [BLIP-2 블로그 게시물](https://huggingface.co/blog/blip-2) 참고).
이를 통해 시각 질의응답을 포함한 여러 시각-언어 작업에서 최첨단 결과를 달성할 수 있습니다.

이 모델을 VQA에 사용하는 방법을 살펴보겠습니다. 먼저 모델을 불러옵니다. 여기서는 GPU를 사용할 수 있으면 모델을 명시적으로 GPU로 보냅니다. 앞에서 학습할 때는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 자동으로 처리하므로 이렇게 할 필요가 없었습니다.

```py
>>> from transformers import AutoProcessor, Blip2ForConditionalGeneration
>>> from accelerate import Accelerator
>>> import torch

>>> processor = AutoProcessor.from_pretrained("Salesforce/blip2-opt-2.7b")
>>> model = Blip2ForConditionalGeneration.from_pretrained("Salesforce/blip2-opt-2.7b", dtype=torch.float16)
>>> device = Accelerator().device
>>> model.to(device)
```

모델은 이미지와 텍스트를 입력으로 받으므로, VQA 데이터세트의 첫 번째 예에 있는 것과 똑같은 이미지/질문 쌍을 사용하겠습니다.

```py
>>> example = dataset[0]
>>> image = Image.open(example['image_id'])
>>> question = example['question']
```

BLIP-2를 시각 질의응답 작업에 사용하려면 텍스트 프롬프트가 `Question: {} Answer:`라는 특정 형식을 따라야 합니다.

```py
>>> prompt = f"Question: {question} Answer:"
```

이제 모델의 프로세서로 이미지/프롬프트를 전처리하고, 처리된 입력을 모델에 전달하고, 출력을 디코딩해야 합니다.

```py
>>> inputs = processor(image, text=prompt, return_tensors="pt").to(device, torch.float16)

>>> generated_ids = model.generate(**inputs, max_new_tokens=10)
>>> generated_text = processor.batch_decode(generated_ids, skip_special_tokens=True)[0].strip()
>>> print(generated_text)
"He is looking at the crowd"
```

보다시피 모델은 군중과 얼굴의 방향(아래를 봄)을 인식했지만, 군중이 스케이터 뒤에 있다는 사실은 놓친 것 같습니다. 그렇지만 사람이 주석을 단 데이터세트를 확보하기 어려운 경우 이 접근 방식으로 유용한 결과를 빠르게 얻을 수 있습니다.
