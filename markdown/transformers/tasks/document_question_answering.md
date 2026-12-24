<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/document_question_answering | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 문서 질의응답

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/document_question_answering.ipynb)

문서 시각 질의응답이라고도 하는 문서 질의응답은 문서 이미지에 대한 질문에 답을 제공하는 작업입니다. 이 작업을 지원하는 모델의 입력은 일반적으로 이미지와 질문의 조합이며, 출력은 자연어로 표현된 답입니다. 이런 모델은 텍스트, 단어의 위치(경계 상자), 이미지 자체를 포함한 여러 모달리티를 활용합니다.

이 가이드에서는 다음을 수행하는 방법을 설명합니다.

- [DocVQA 데이터세트](https://huggingface.co/datasets/nielsr/docvqa_1200_examples_donut)로 [LayoutLMv2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/layoutlmv2)를 파인튜닝합니다.
- 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/image-to-text)를 확인하는 것이 좋습니다


LayoutLMv2는 토큰의 마지막 은닉 상태 위에 질의응답 헤드를 추가해 답의 시작 토큰과 끝 토큰의 위치를 예측하는 방식으로 문서 질의응답 작업을 해결합니다. 다시 말해, 이 문제를 추출형 질의응답으로 다룹니다. 즉, 컨텍스트가 주어지면 어떤 정보가 질문에 답하는지 추출합니다. 컨텍스트는 OCR 엔진의 출력에서 나오며, 여기서는 Google의 Tesseract를 사용합니다.

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요. LayoutLMv2는 detectron2, torchvision, tesseract에 의존합니다.

```bash
pip install -q transformers datasets
```

```bash
pip install 'git+https://github.com/facebookresearch/detectron2.git'
pip install torchvision
```

```bash
sudo apt install tesseract-ocr
pip install -q pytesseract
```

의존성을 모두 설치했으면 런타임을 다시 시작하세요.

모델을 커뮤니티와 공유하는 것이 좋습니다. 🤗 Hub에 업로드하려면 Hugging Face 계정에 로그인하세요.
메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

전역 변수를 몇 개 정의합니다.

```py
>>> model_checkpoint = "microsoft/layoutlmv2-base-uncased"
>>> batch_size = 4
```

## 데이터 불러오기

이 가이드에서는 🤗 Hub에서 찾을 수 있는 전처리된 DocVQA의 작은 샘플을 사용합니다. 전체 DocVQA 데이터세트를 사용하려면 [DocVQA 홈페이지](https://rrc.cvc.uab.es/?ch=17)에서 등록하고 내려받으세요. 이 경우 이 가이드를 계속 진행하려면 [🤗 데이터세트로 파일을 불러오는 방법](https://huggingface.co/docs/datasets/loading#local-and-remote-files)을 확인하세요.

```py
>>> from datasets import load_dataset

>>> dataset = load_dataset("nielsr/docvqa_1200_examples")
>>> dataset
DatasetDict({
    train: Dataset({
        features: ['id', 'image', 'query', 'answers', 'words', 'bounding_boxes', 'answer'],
        num_rows: 1000
    })
    test: Dataset({
        features: ['id', 'image', 'query', 'answers', 'words', 'bounding_boxes', 'answer'],
        num_rows: 200
    })
})
```

보다시피 데이터세트는 이미 학습 세트와 테스트 세트로 분할되어 있습니다. 무작위로 예를 하나 살펴보며 특징에 익숙해지세요.

```py
>>> dataset["train"].features
```

개별 필드가 나타내는 내용은 다음과 같습니다.

* `id`: 예의 ID
* `image`: 문서 이미지가 담긴 PIL.Image.Image 객체
* `query`: 질문 문자열. 여러 언어로 된 자연어 질문
* `answers`: 사람 주석자가 제공한 올바른 답의 리스트
* `words`와 `bounding_boxes`: OCR 결과. 여기서는 사용하지 않습니다
* `answer`: 다른 모델이 매칭한 답. 여기서는 사용하지 않습니다

영어 질문만 남기고, 다른 모델의 예측이 담긴 것으로 보이는 `answer` 특징을 삭제합니다.
또한 주석자가 제공한 답 집합에서 첫 번째 답을 사용합니다. 아니면 무작위로 샘플링해도 됩니다.

```py
>>> updated_dataset = dataset.map(lambda example: {"question": example["query"]["en"]}, remove_columns=["query"])
>>> updated_dataset = updated_dataset.map(
...     lambda example: {"answer": example["answers"][0]}, remove_columns=["answer", "answers"]
... )
```

이 가이드에서 사용하는 LayoutLMv2 체크포인트는 `max_position_embeddings = 512`로 학습되었다는 점에 유의하세요(이 정보는 [체크포인트의 `config.json` 파일](https://huggingface.co/microsoft/layoutlmv2-base-uncased/blob/main/config.json#L18)에서 찾을 수 있습니다).
예를 자를 수도 있지만, 답이 큰 문서의 끝에 있어 잘려 나가는 상황을 피하기 위해 여기서는 임베딩이 512보다 길어질 가능성이 큰 몇 가지 예를 제거합니다.
데이터세트의 문서가 대부분 길다면 슬라이딩 윈도우 전략을 구현할 수 있습니다. 자세한 내용은 [이 노트북](https://github.com/huggingface/notebooks/blob/main/examples/question_answering.ipynb)을 확인하세요.

```py
>>> updated_dataset = updated_dataset.filter(lambda x: len(x["words"]) + len(x["question"].split()) < 512)
```

이 시점에서 데이터세트의 OCR 특징도 제거합니다. 이는 다른 모델을 파인튜닝하기 위한 OCR의 결과입니다. 이 가이드에서 사용하는 모델의 입력 요구 사항과 맞지 않으므로, 사용하려면 여전히 처리가 필요합니다. 대신 원본 데이터에 [`LayoutLMv2Processor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/layoutlmv2#transformers.LayoutLMv2Processor)를 사용해 OCR과 토큰화를 모두 수행할 수 있습니다. 이렇게 하면 모델이 기대하는 입력과 일치하는 입력을 얻습니다. 이미지를 수동으로 처리하려면 [`LayoutLMv2` 모델 문서](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/layoutlmv2)에서 모델이 기대하는 입력 형식을 확인하세요.

```py
>>> updated_dataset = updated_dataset.remove_columns("words")
>>> updated_dataset = updated_dataset.remove_columns("bounding_boxes")
```

마지막으로 이미지 예를 하나 살펴보지 않고는 데이터 탐색이 끝났다고 할 수 없습니다.

```py
>>> updated_dataset["train"][11]["image"]
```


![DocVQA Image Example](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/docvqa_example.jpg)


## 데이터 전처리하기

문서 질의응답은 멀티모달 작업이며, 각 모달리티의 입력이 모델의 기대에 맞게 전처리되도록 해야 합니다. 먼저 이미지 데이터를 처리하는 이미지 프로세서와 텍스트 데이터를 인코딩하는 토크나이저를 내부적으로 결합한 [`LayoutLMv2Processor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/layoutlmv2#transformers.LayoutLMv2Processor)를 불러오겠습니다.

```py
>>> from transformers import AutoProcessor

>>> processor = AutoProcessor.from_pretrained(model_checkpoint)
```

### 문서 이미지 전처리하기

먼저 프로세서의 `image_processor`를 사용해 모델에 맞게 문서 이미지를 준비합니다.
기본적으로 이미지 프로세서는 이미지 크기를 224x224로 조정하고, 색상 채널의 순서가 올바른지 확인하고, tesseract로 OCR을 적용해 단어와 정규화된 경계 상자를 얻습니다. 이 튜토리얼에서는 이런 기본값이 모두 정확히 필요한 것입니다.
이미지 배치에 기본 이미지 처리를 적용하고 OCR 결과를 반환하는 함수를 작성합니다.

```py
>>> image_processor = processor.image_processor


>>> def get_ocr_words_and_boxes(examples):
...     images = [image.convert("RGB") for image in examples["image"]]
...     encoded_inputs = image_processor(images)

...     examples["image"] = encoded_inputs.pixel_values
...     examples["words"] = encoded_inputs.words
...     examples["boxes"] = encoded_inputs.boxes

...     return examples
```

이 전처리를 전체 데이터세트에 빠르게 적용하려면 `map`을 사용하세요.

```py
>>> dataset_with_ocr = updated_dataset.map(get_ocr_words_and_boxes, batched=True, batch_size=2)
```

### 텍스트 데이터 전처리하기

이미지에 OCR을 적용했으면 모델에 맞게 준비하기 위해 데이터세트의 텍스트 부분을 인코딩해야 합니다.
이를 위해 이전 단계에서 얻은 단어와 상자를 토큰 수준의 `input_ids`, `attention_mask`, `token_type_ids`, `bbox`로 변환합니다. 텍스트를 전처리하려면 프로세서의 `tokenizer`가 필요합니다.

```py
>>> tokenizer = processor.tokenizer
```

위에서 언급한 전처리 외에도 모델을 위한 레이블을 추가해야 합니다. 🤗 Transformers의 `xxxForQuestionAnswering` 모델에서 레이블은 `start_positions`와 `end_positions`로 이루어지며, 답의 시작 부분과 끝부분에 어떤 토큰이 있는지 나타냅니다.

여기서부터 시작하겠습니다. 더 큰 리스트(단어 리스트)에서 하위 리스트(단어로 나눈 답)를 찾을 수 있는 헬퍼 함수를 정의합니다.

이 함수는 `words_list`와 `answer_list`라는 두 리스트를 입력으로 받습니다. 그런 다음 `words_list`를 순회하면서 `words_list`의 현재 단어(words_list[i])가 answer_list의 첫 번째 단어(answer_list[0])와 같은지, 그리고 현재 단어에서 시작하고 `answer_list`와 길이가 같은 `words_list`의 하위 리스트가 `to answer_list`와 같은지 확인합니다.
이 조건이 참이면 일치하는 항목을 찾은 것이므로, 함수는 일치 항목과 시작 인덱스(idx), 끝 인덱스(idx + len(answer_list) - 1)를 기록합니다. 일치 항목이 두 개 이상이면 첫 번째 항목만 반환합니다.
일치 항목이 없으면 함수는 (`None`, 0, 0)을 반환합니다.

```py
>>> def subfinder(words_list, answer_list):
...     matches = []
...     start_indices = []
...     end_indices = []
...     for idx, i in enumerate(range(len(words_list))):
...         if words_list[i] == answer_list[0] and words_list[i : i + len(answer_list)] == answer_list:
...             matches.append(answer_list)
...             start_indices.append(idx)
...             end_indices.append(idx + len(answer_list) - 1)
...     if matches:
...         return matches[0], start_indices[0], end_indices[0]
...     else:
...         return None, 0, 0
```

이 함수가 답의 위치를 어떻게 찾는지 보여 주기 위해 예에 사용해 보겠습니다.

```py
>>> example = dataset_with_ocr["train"][1]
>>> words = [word.lower() for word in example["words"]]
>>> match, word_idx_start, word_idx_end = subfinder(words, example["answer"].lower().split())
>>> print("Question: ", example["question"])
>>> print("Words:", words)
>>> print("Answer: ", example["answer"])
>>> print("start_index", word_idx_start)
>>> print("end_index", word_idx_end)
Question:  Who is in  cc in this letter?
Words: ['wie', 'baw', 'brown', '&', 'williamson', 'tobacco', 'corporation', 'research', '&', 'development', 'internal', 'correspondence', 'to:', 'r.', 'h.', 'honeycutt', 'ce:', 't.f.', 'riehl', 'from:', '.', 'c.j.', 'cook', 'date:', 'may', '8,', '1995', 'subject:', 'review', 'of', 'existing', 'brainstorming', 'ideas/483', 'the', 'major', 'function', 'of', 'the', 'product', 'innovation', 'graup', 'is', 'to', 'develop', 'marketable', 'nove!', 'products', 'that', 'would', 'be', 'profitable', 'to', 'manufacture', 'and', 'sell.', 'novel', 'is', 'defined', 'as:', 'of', 'a', 'new', 'kind,', 'or', 'different', 'from', 'anything', 'seen', 'or', 'known', 'before.', 'innovation', 'is', 'defined', 'as:', 'something', 'new', 'or', 'different', 'introduced;', 'act', 'of', 'innovating;', 'introduction', 'of', 'new', 'things', 'or', 'methods.', 'the', 'products', 'may', 'incorporate', 'the', 'latest', 'technologies,', 'materials', 'and', 'know-how', 'available', 'to', 'give', 'then', 'a', 'unique', 'taste', 'or', 'look.', 'the', 'first', 'task', 'of', 'the', 'product', 'innovation', 'group', 'was', 'to', 'assemble,', 'review', 'and', 'categorize', 'a', 'list', 'of', 'existing', 'brainstorming', 'ideas.', 'ideas', 'were', 'grouped', 'into', 'two', 'major', 'categories', 'labeled', 'appearance', 'and', 'taste/aroma.', 'these', 'categories', 'are', 'used', 'for', 'novel', 'products', 'that', 'may', 'differ', 'from', 'a', 'visual', 'and/or', 'taste/aroma', 'point', 'of', 'view', 'compared', 'to', 'canventional', 'cigarettes.', 'other', 'categories', 'include', 'a', 'combination', 'of', 'the', 'above,', 'filters,', 'packaging', 'and', 'brand', 'extensions.', 'appearance', 'this', 'category', 'is', 'used', 'for', 'novel', 'cigarette', 'constructions', 'that', 'yield', 'visually', 'different', 'products', 'with', 'minimal', 'changes', 'in', 'smoke', 'chemistry', 'two', 'cigarettes', 'in', 'cne.', 'emulti-plug', 'te', 'build', 'yaur', 'awn', 'cigarette.', 'eswitchable', 'menthol', 'or', 'non', 'menthol', 'cigarette.', '*cigarettes', 'with', 'interspaced', 'perforations', 'to', 'enable', 'smoker', 'to', 'separate', 'unburned', 'section', 'for', 'future', 'smoking.', '«short', 'cigarette,', 'tobacco', 'section', '30', 'mm.', '«extremely', 'fast', 'buming', 'cigarette.', '«novel', 'cigarette', 'constructions', 'that', 'permit', 'a', 'significant', 'reduction', 'iretobacco', 'weight', 'while', 'maintaining', 'smoking', 'mechanics', 'and', 'visual', 'characteristics.', 'higher', 'basis', 'weight', 'paper:', 'potential', 'reduction', 'in', 'tobacco', 'weight.', '«more', 'rigid', 'tobacco', 'column;', 'stiffing', 'agent', 'for', 'tobacco;', 'e.g.', 'starch', '*colored', 'tow', 'and', 'cigarette', 'papers;', 'seasonal', 'promotions,', 'e.g.', 'pastel', 'colored', 'cigarettes', 'for', 'easter', 'or', 'in', 'an', 'ebony', 'and', 'ivory', 'brand', 'containing', 'a', 'mixture', 'of', 'all', 'black', '(black', 'paper', 'and', 'tow)', 'and', 'ail', 'white', 'cigarettes.', '499150498']
Answer:  T.F. Riehl
start_index 17
end_index 18
```

하지만 예를 인코딩하면 다음과 같은 모습이 됩니다.

```py
>>> encoding = tokenizer(example["question"], example["words"], example["boxes"])
>>> tokenizer.decode(encoding["input_ids"])
[CLS] who is in cc in this letter? [SEP] wie baw brown & williamson tobacco corporation research & development ...
```

인코딩된 입력에서 답의 위치를 찾아야 합니다.

* `token_type_ids`는 어떤 토큰이 질문의 일부이고 어떤 토큰이 문서 단어의 일부인지 알려 줍니다.
* `tokenizer.cls_token_id`는 입력의 시작 부분에 있는 특수 토큰을 찾는 데 도움이 됩니다.
* `word_ids`는 원래 `words`에서 찾은 답을 인코딩된 전체 입력에 있는 같은 답과 매칭하고, 인코딩된 입력에서 답의 시작/끝 위치를
    결정하는 데 도움이 됩니다.

이를 염두에 두고 데이터세트의 예 배치를 인코딩하는 함수를 만들어 보겠습니다.

```py
>>> def encode_dataset(examples, max_length=512):
...     questions = examples["question"]
...     words = examples["words"]
...     boxes = examples["boxes"]
...     answers = examples["answer"]

...     # encode the batch of examples and initialize the start_positions and end_positions
...     encoding = tokenizer(questions, words, boxes, max_length=max_length, padding="max_length", truncation=True)
...     start_positions = []
...     end_positions = []

...     # loop through the examples in the batch
...     for i in range(len(questions)):
...         cls_index = encoding["input_ids"][i].index(tokenizer.cls_token_id)

...         # find the position of the answer in example's words
...         words_example = [word.lower() for word in words[i]]
...         answer = answers[i]
...         match, word_idx_start, word_idx_end = subfinder(words_example, answer.lower().split())

...         if match:
...             # if match is found, use `token_type_ids` to find where words start in the encoding
...             token_type_ids = encoding["token_type_ids"][i]
...             token_start_index = 0
...             while token_type_ids[token_start_index] != 1:
...                 token_start_index += 1

...             token_end_index = len(encoding["input_ids"][i]) - 1
...             while token_type_ids[token_end_index] != 1:
...                 token_end_index -= 1

...             word_ids = encoding.word_ids(i)[token_start_index : token_end_index + 1]
...             start_position = cls_index
...             end_position = cls_index

...             # loop over word_ids and increase `token_start_index` until it matches the answer position in words
...             # once it matches, save the `token_start_index` as the `start_position` of the answer in the encoding
...             for id in word_ids:
...                 if id == word_idx_start:
...                     start_position = token_start_index
...                 else:
...                     token_start_index += 1

...             # similarly loop over `word_ids` starting from the end to find the `end_position` of the answer
...             for id in word_ids[::-1]:
...                 if id == word_idx_end:
...                     end_position = token_end_index
...                 else:
...                     token_end_index -= 1

...             start_positions.append(start_position)
...             end_positions.append(end_position)

...         else:
...             start_positions.append(cls_index)
...             end_positions.append(cls_index)

...     encoding["image"] = examples["image"]
...     encoding["start_positions"] = start_positions
...     encoding["end_positions"] = end_positions

...     return encoding
```

이제 이 전처리 함수가 있으니 전체 데이터세트를 인코딩할 수 있습니다.

```py
>>> encoded_train_dataset = dataset_with_ocr["train"].map(
...     encode_dataset, batched=True, batch_size=2, remove_columns=dataset_with_ocr["train"].column_names
... )
>>> encoded_test_dataset = dataset_with_ocr["test"].map(
...     encode_dataset, batched=True, batch_size=2, remove_columns=dataset_with_ocr["test"].column_names
... )
```

인코딩된 데이터세트의 특징이 어떤 모습인지 확인해 보겠습니다.

```py
>>> encoded_train_dataset.features
{'image': Sequence(feature=Sequence(feature=Sequence(feature=Value(dtype='uint8', id=None), length=-1, id=None), length=-1, id=None), length=-1, id=None),
 'input_ids': Sequence(feature=Value(dtype='int32', id=None), length=-1, id=None),
 'token_type_ids': Sequence(feature=Value(dtype='int8', id=None), length=-1, id=None),
 'attention_mask': Sequence(feature=Value(dtype='int8', id=None), length=-1, id=None),
 'bbox': Sequence(feature=Sequence(feature=Value(dtype='int64', id=None), length=-1, id=None), length=-1, id=None),
 'start_positions': Value(dtype='int64', id=None),
 'end_positions': Value(dtype='int64', id=None)}
```

## 평가

문서 질의응답을 평가하려면 상당한 양의 후처리가 필요합니다. 시간을 너무 많이 빼앗지 않도록 이 가이드에서는 평가 단계를 건너뜁니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 여전히 학습 중에 평가 손실을 계산하므로 모델의 성능을 전혀 알 수 없는 것은 아닙니다. 추출형 질의응답은 일반적으로 F1/정확히 일치(exact match)로 평가합니다.
직접 구현하려면 Hugging Face 강좌의 [질의응답 장](https://huggingface.co/course/chapter7/7?fw=pt#postprocessing)을 참고하세요.

## 학습

축하합니다! 이 가이드의 가장 어려운 부분을 무사히 마쳤으니, 이제 자신만의 모델을 학습할 준비가 되었습니다.
학습은 다음 단계로 이루어집니다.

* 전처리에 사용한 것과 같은 체크포인트로 [`AutoModelForDocumentQuestionAnswering`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForDocumentQuestionAnswering)을 사용해 모델을 불러옵니다.
* [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다.
* 예를 배치로 묶는 함수를 정의합니다. 여기서는 [`DefaultDataCollator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DefaultDataCollator)면 충분합니다
* 모델, 데이터세트, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
* [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> from transformers import AutoModelForDocumentQuestionAnswering

>>> model = AutoModelForDocumentQuestionAnswering.from_pretrained(model_checkpoint)
```

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `output_dir`로 모델을 저장할 위치를 지정하고, 하이퍼파라미터를 적절히 설정하세요.
모델을 커뮤니티와 공유하려면 `push_to_hub`를 `True`로 설정하세요(모델을 업로드하려면 Hugging Face에 로그인해야 합니다).
이 경우 `output_dir`은 모델 체크포인트를 푸시할 저장소의 이름이기도 합니다.

```py
>>> from transformers import TrainingArguments

>>> # REPLACE THIS WITH YOUR REPO ID
>>> repo_id = "MariaK/layoutlmv2-base-uncased_finetuned_docvqa"

>>> training_args = TrainingArguments(
...     output_dir=repo_id,
...     per_device_train_batch_size=4,
...     num_train_epochs=20,
...     save_steps=200,
...     logging_steps=50,
...     eval_strategy="steps",
...     learning_rate=5e-5,
...     save_total_limit=2,
...     remove_unused_columns=False,
...     push_to_hub=True,
... )
```

예를 배치로 묶는 간단한 데이터 콜레이터를 정의합니다.

```py
>>> from transformers import DefaultDataCollator

>>> data_collator = DefaultDataCollator()
```

마지막으로 모든 것을 모아 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출합니다.

```py
>>> from transformers import Trainer

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     data_collator=data_collator,
...     train_dataset=encoded_train_dataset,
...     eval_dataset=encoded_test_dataset,
...     processing_class=processor,
... )

>>> trainer.train()
```

최종 모델을 🤗 Hub에 추가하려면 모델 카드를 만들고 `push_to_hub`를 호출하세요.

```py
>>> trainer.create_model_card()
>>> trainer.push_to_hub()
```

## 추론

이제 LayoutLMv2 모델을 파인튜닝하고 🤗 Hub에 업로드했으니 추론에 사용할 수 있습니다. 파인튜닝한 모델로 추론을 시험해 보는 가장 간단한 방법은 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에서 사용하는 것입니다.

예를 하나 들어 보겠습니다.

```py
>>> example = dataset["test"][2]
>>> question = example["query"]["en"]
>>> image = example["image"]
>>> print(question)
>>> print(example["answers"])
'Who is ‘presiding’ TRRF GENERAL SESSION (PART 1)?'
['TRRF Vice President', 'lee a. waller']
```

다음으로 모델로 문서 질의응답용 파이프라인을 인스턴스화하고, 이미지 + 질문 조합을 전달합니다.

```py
>>> from transformers import pipeline

>>> qa_pipeline = pipeline("document-question-answering", model="MariaK/layoutlmv2-base-uncased_finetuned_docvqa")
>>> qa_pipeline(image, question)
[{'score': 0.9949808120727539,
  'answer': 'Lee A. Waller',
  'start': 55,
  'end': 57}]
```

원한다면 파이프라인의 결과를 수동으로 재현할 수도 있습니다.

1. 이미지와 질문을 가져와 모델의 프로세서로 모델에 맞게 준비합니다.
2. 전처리 결과를 모델에 전달합니다.
3. 모델은 답의 시작 부분에 있는 토큰과 끝부분에 있는 토큰을 나타내는 `start_logits`와 `end_logits`를
    반환합니다. 둘 다 형상은 (batch_size, sequence_length)입니다.
4. `start_logits`와 `end_logits` 모두의 마지막 차원에서 argmax를 구해 예측한 `start_idx`와 `end_idx`를 얻습니다.
5. 토크나이저로 답을 디코딩합니다.

```py
>>> import torch
>>> from transformers import AutoProcessor
>>> from transformers import AutoModelForDocumentQuestionAnswering

>>> processor = AutoProcessor.from_pretrained("MariaK/layoutlmv2-base-uncased_finetuned_docvqa")
>>> model = AutoModelForDocumentQuestionAnswering.from_pretrained("MariaK/layoutlmv2-base-uncased_finetuned_docvqa")

>>> with torch.no_grad():
...     encoding = processor(image.convert("RGB"), question, return_tensors="pt")
...     outputs = model(**encoding)
...     start_logits = outputs.start_logits
...     end_logits = outputs.end_logits
...     predicted_start_idx = start_logits.argmax(-1).item()
...     predicted_end_idx = end_logits.argmax(-1).item()

>>> processor.tokenizer.decode(encoding.input_ids.squeeze()[predicted_start_idx : predicted_end_idx + 1])
'lee a. waller'
```
