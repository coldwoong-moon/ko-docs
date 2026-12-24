<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/translation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 번역

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/translation.ipynb)

[YouTube](https://www.youtube.com/watch?v=1JvfrvZgi6c)

번역은 텍스트 시퀀스를 한 언어에서 다른 언어로 변환합니다. 번역은 번역이나 요약처럼 입력에서 출력을 반환하는 강력한 프레임워크인 시퀀스-투-시퀀스 문제로 정식화할 수 있는 여러 작업 중 하나입니다. 번역 시스템은 흔히 서로 다른 언어의 텍스트 간 번역에 사용하지만, 음성이나 텍스트-음성 변환, 음성-텍스트 변환 같은 그 중간의 조합에도 사용할 수 있습니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [OPUS Books](https://huggingface.co/datasets/Helsinki-NLP/opus_books) 데이터세트의 영어-프랑스어 하위 집합으로 [T5](https://huggingface.co/google-t5/t5-small)를 파인튜닝해 영어 텍스트를 프랑스어로 번역합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/translation)를 확인하는 것이 좋습니다.


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate sacrebleu
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## OPUS Books 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 [OPUS Books](https://huggingface.co/datasets/Helsinki-NLP/opus_books) 데이터세트의 영어-프랑스어 하위 집합을 불러옵니다.

```py
>>> from datasets import load_dataset

>>> books = load_dataset("Helsinki-NLP/opus_books", "en-fr")
```

`train_test_split` 메서드로 데이터세트를 학습 세트와 테스트 세트로 나눕니다.

```py
>>> books = books["train"].train_test_split(test_size=0.2)
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> books["train"][0]
{'id': '90560',
 'translation': {'en': 'But this lofty plateau measured only a few fathoms, and soon we reentered Our Element.',
  'fr': 'Mais ce plateau élevé ne mesurait que quelques toises, et bientôt nous fûmes rentrés dans notre élément.'}}
```

`translation`: 텍스트의 영어 번역과 프랑스어 번역.

## 전처리

[YouTube](https://www.youtube.com/watch?v=XAR8jnZZuUs)

다음 단계로 영어-프랑스어 언어 쌍을 처리할 T5 토크나이저를 불러옵니다.

```py
>>> from transformers import AutoTokenizer

>>> checkpoint = "google-t5/t5-small"
>>> tokenizer = AutoTokenizer.from_pretrained(checkpoint)
```

만들려는 전처리 함수는 다음을 수행해야 합니다.

1. T5가 번역 작업임을 알 수 있도록 입력 앞에 프롬프트를 붙입니다. 여러 NLP 작업을 할 수 있는 일부 모델은 특정 작업마다 프롬프트가 필요합니다.
2. 토크나이저가 대상 텍스트를 올바르게 처리하도록 `text_target` 매개변수에 대상 언어(프랑스어)를 설정합니다. `text_target`을 설정하지 않으면 토크나이저는 대상 텍스트를 영어로 처리합니다.
3. `max_length` 매개변수로 설정한 최대 길이보다 길지 않도록 시퀀스를 자릅니다.

```py
>>> source_lang = "en"
>>> target_lang = "fr"
>>> prefix = "translate English to French: "


>>> def preprocess_function(examples):
...     inputs = [prefix + example[source_lang] for example in examples["translation"]]
...     targets = [example[target_lang] for example in examples["translation"]]
...     model_inputs = tokenizer(inputs, text_target=targets, max_length=128, truncation=True)
...     return model_inputs
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 메서드를 사용하세요. `batched=True`로 설정해 데이터세트의 여러 요소를 한꺼번에 처리하면 `map` 함수의 속도를 높일 수 있습니다.

```py
>>> tokenized_books = books.map(preprocess_function, batched=True)
```

이제 [`DataCollatorForSeq2Seq`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorForSeq2Seq)를 사용해 예의 배치를 만듭니다. 전체 데이터세트를 최대 길이로 패딩하는 대신, 콜레이션 중에 배치에서 가장 긴 길이로 문장을 *동적으로 패딩*하는 것이 더 효율적입니다.

```py
>>> from transformers import DataCollatorForSeq2Seq

>>> data_collator = DataCollatorForSeq2Seq(tokenizer=tokenizer, model=checkpoint)
```

## 평가

학습 중에 지표를 포함하면 모델의 성능을 평가하는 데 도움이 되는 경우가 많습니다. 🤗 [Evaluate](https://huggingface.co/docs/evaluate/index) 라이브러리로 평가 방법을 빠르게 불러올 수 있습니다. 이 작업에서는 [SacreBLEU](https://huggingface.co/spaces/evaluate-metric/sacrebleu) 지표를 불러옵니다(지표를 불러오고 계산하는 방법에 관한 자세한 내용은 🤗 Evaluate [빠른 둘러보기](https://huggingface.co/docs/evaluate/a_quick_tour) 참고).

```py
>>> import evaluate

>>> metric = evaluate.load("sacrebleu")
```

그런 다음 예측과 레이블을 `compute`에 전달해 SacreBLEU 점수를 계산하는 함수를 만듭니다.

```py
>>> import numpy as np


>>> def postprocess_text(preds, labels):
...     preds = [pred.strip() for pred in preds]
...     labels = [[label.strip()] for label in labels]

...     return preds, labels


>>> def compute_metrics(eval_preds):
...     preds, labels = eval_preds
...     if isinstance(preds, tuple):
...         preds = preds[0]
...     decoded_preds = tokenizer.batch_decode(preds, skip_special_tokens=True)

...     labels = np.where(labels != -100, labels, tokenizer.pad_token_id)
...     decoded_labels = tokenizer.batch_decode(labels, skip_special_tokens=True)

...     decoded_preds, decoded_labels = postprocess_text(decoded_preds, decoded_labels)

...     result = metric.compute(predictions=decoded_preds, references=decoded_labels)
...     result = {"bleu": result["score"]}

...     prediction_lens = [np.count_nonzero(pred != tokenizer.pad_token_id) for pred in preds]
...     result["gen_len"] = np.mean(prediction_lens)
...     result = {k: round(v, 4) for k, v in result.items()}
...     return result
```

이제 `compute_metrics` 함수가 준비되었으며, 학습을 설정할 때 다시 사용합니다.

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForSeq2SeqLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForSeq2SeqLM)으로 T5를 불러옵니다.

```py
>>> from transformers import AutoModelForSeq2SeqLM, Seq2SeqTrainingArguments, Seq2SeqTrainer

>>> model = AutoModelForSeq2SeqLM.from_pretrained(checkpoint)
```

이제 세 단계만 남았습니다.

1. [`Seq2SeqTrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Seq2SeqTrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다). 각 에포크가 끝날 때마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 SacreBLEU 지표를 평가하고 학습 체크포인트를 저장합니다.
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터, `compute_metrics` 함수와 함께 학습 인수를 [`Seq2SeqTrainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Seq2SeqTrainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = Seq2SeqTrainingArguments(
...     output_dir="my_awesome_opus_books_model",
...     eval_strategy="epoch",
...     learning_rate=2e-5,
...     per_device_train_batch_size=16,
...     per_device_eval_batch_size=16,
...     weight_decay=0.01,
...     save_total_limit=3,
...     num_train_epochs=2,
...     predict_with_generate=True,
...     fp16=True, #change to bf16=True for XPU
...     push_to_hub=True,
... )

>>> trainer = Seq2SeqTrainer(
...     model=model,
...     args=training_args,
...     train_dataset=tokenized_books["train"],
...     eval_dataset=tokenized_books["test"],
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

    번역을 위해 모델을 파인튜닝하는 더 자세한 예제는 해당
    [PyTorch 노트북](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/translation.ipynb)을 살펴보세요.


## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

다른 언어로 번역할 텍스트를 준비합니다. T5에서는 수행하려는 작업에 따라 입력 앞에 접두사를 붙여야 합니다. 영어를 프랑스어로 번역하려면 아래와 같이 입력 앞에 접두사를 붙이세요.

```py
>>> text = "translate English to French: Legumes share resources with nitrogen-fixing bacteria."
```

텍스트를 토큰화하고 `input_ids`를 PyTorch 텐서로 반환합니다.

```py
>>> from transformers import AutoTokenizer

>>> tokenizer = AutoTokenizer.from_pretrained("username/my_awesome_opus_books_model")
>>> inputs = tokenizer(text, return_tensors="pt").input_ids
```

[`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드로 번역을 만듭니다. 다양한 텍스트 생성 전략과 생성을 제어하는 매개변수에 관한 자세한 내용은 [텍스트 생성](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation) API를 확인하세요.

```py
>>> from transformers import AutoModelForSeq2SeqLM

>>> model = AutoModelForSeq2SeqLM.from_pretrained("username/my_awesome_opus_books_model")
>>> outputs = model.generate(inputs, max_new_tokens=40, do_sample=True, top_k=30, top_p=0.95)
```

생성된 토큰 ID를 다시 텍스트로 디코딩합니다.

```py
>>> tokenizer.decode(outputs[0], skip_special_tokens=True)
'Les lignées partagent des ressources avec des bactéries enfixant l'azote.'
```
