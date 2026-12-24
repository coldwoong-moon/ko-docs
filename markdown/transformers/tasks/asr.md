<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/asr | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 음성 인식

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/asr.ipynb)

[YouTube](https://www.youtube.com/watch?v=TksaY_FDgnk)

자동 음성 인식(ASR)은 음성 신호를 텍스트로 변환하며, 오디오 입력 시퀀스를 텍스트 출력에 매핑합니다. Siri와 Alexa 같은 가상 비서는 ASR 모델을 사용해 매일 사용자를 돕고 있으며, 실시간 자막이나 회의 중 메모 작성처럼 사용자가 직접 접하는 유용한 응용도 많습니다.

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. [MInDS-14](https://huggingface.co/datasets/PolyAI/minds14) 데이터세트로 [Wav2Vec2](https://huggingface.co/facebook/wav2vec2-base)를 파인튜닝해 오디오를 텍스트로 전사합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/automatic-speech-recognition)를 확인하는 것이 좋습니다


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets evaluate jiwer soundfile torchcodec
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## MInDS-14 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 [MInDS-14](https://huggingface.co/datasets/PolyAI/minds14) 데이터세트의 더 작은 하위 집합을 불러옵니다. 이렇게 하면 전체 데이터세트로 학습하는 데 더 많은 시간을 쓰기 전에 실험하면서 모든 것이 잘 동작하는지 확인할 수 있습니다.

```py
>>> from datasets import load_dataset, Audio

>>> minds = load_dataset("PolyAI/minds14", name="en-US", split="train[:100]")
```

`train_test_split` 메서드로 데이터세트의 `train` 분할을 학습 세트와 테스트 세트로 나눕니다.

```py
>>> minds = minds.train_test_split(test_size=0.2)
```

그런 다음 데이터세트를 살펴봅니다.

```py
>>> minds
DatasetDict({
    train: Dataset({
        features: ['path', 'audio', 'transcription', 'english_transcription', 'intent_class', 'lang_id'],
        num_rows: 16
    })
    test: Dataset({
        features: ['path', 'audio', 'transcription', 'english_transcription', 'intent_class', 'lang_id'],
        num_rows: 4
    })
})
```

데이터세트에는 `lang_id`, `english_transcription` 같은 유용한 정보가 많지만, 이 가이드에서는 `audio`와 `transcription`에 집중합니다. `remove_columns` 메서드로 다른 열을 제거합니다.

```py
>>> minds = minds.remove_columns(["english_transcription", "intent_class", "lang_id"])
```

예를 다시 살펴봅니다.

```py
>>> minds["train"][0]
{'audio': {'array': array([-0.00024414,  0.        ,  0.        , ...,  0.00024414,
          0.00024414,  0.00024414], dtype=float32),
  'path': '/root/.cache/huggingface/datasets/downloads/extracted/f14948e0e84be638dd7943ac36518a4cf3324e8b7aa331c5ab11541518e9368c/en-US~APP_ERROR/602ba9e2963e11ccd901cd4f.wav',
  'sampling_rate': 8000},
 'path': '/root/.cache/huggingface/datasets/downloads/extracted/f14948e0e84be638dd7943ac36518a4cf3324e8b7aa331c5ab11541518e9368c/en-US~APP_ERROR/602ba9e2963e11ccd901cd4f.wav',
 'transcription': "hi I'm trying to use the banking app on my phone and currently my checking and savings account balance is not refreshing"}
```

두 개의 필드가 있습니다.

- `audio`: 오디오 파일을 불러오고 리샘플링하려면 호출해야 하는 음성 신호의 1차원 `array`.
- `transcription`: 대상 텍스트.

## 전처리

다음 단계로 오디오 신호를 처리할 Wav2Vec2 프로세서를 불러옵니다.

```py
>>> from transformers import AutoProcessor

>>> processor = AutoProcessor.from_pretrained("facebook/wav2vec2-base")
```

MInDS-14 데이터세트의 샘플링 레이트는 8000Hz입니다(이 정보는 [데이터세트 카드](https://huggingface.co/datasets/PolyAI/minds14)에서 찾을 수 있습니다). 따라서 사전 학습된 Wav2Vec2 모델을 사용하려면 데이터세트를 16000Hz로 리샘플링해야 합니다.

```py
>>> minds = minds.cast_column("audio", Audio(sampling_rate=16_000))
>>> minds["train"][0]
{'audio': {'array': array([-2.38064706e-04, -1.58618059e-04, -5.43987835e-06, ...,
          2.78103951e-04,  2.38446111e-04,  1.18740834e-04], dtype=float32),
  'path': '/root/.cache/huggingface/datasets/downloads/extracted/f14948e0e84be638dd7943ac36518a4cf3324e8b7aa331c5ab11541518e9368c/en-US~APP_ERROR/602ba9e2963e11ccd901cd4f.wav',
  'sampling_rate': 16000},
 'path': '/root/.cache/huggingface/datasets/downloads/extracted/f14948e0e84be638dd7943ac36518a4cf3324e8b7aa331c5ab11541518e9368c/en-US~APP_ERROR/602ba9e2963e11ccd901cd4f.wav',
 'transcription': "hi I'm trying to use the banking app on my phone and currently my checking and savings account balance is not refreshing"}
```

위의 `transcription`에서 볼 수 있듯이 텍스트에는 대문자와 소문자가 섞여 있습니다. Wav2Vec2 토크나이저는 대문자로만 학습되었으므로 텍스트가 토크나이저의 어휘와 일치하도록 해야 합니다.

```py
>>> def uppercase(example):
...     return {"transcription": example["transcription"].upper()}


>>> minds = minds.map(uppercase)
```

이제 다음을 수행하는 전처리 함수를 만듭니다.

1. `audio` 열을 호출해 오디오 파일을 불러오고 리샘플링합니다.
2. 프로세서로 오디오 파일에서 `input_values`를 추출하고 `transcription` 열을 토큰화합니다.

```py
>>> def prepare_dataset(batch):
...     audio = batch["audio"]
...     batch = processor(audio["array"], sampling_rate=audio["sampling_rate"], text=batch["transcription"])
...     batch["input_length"] = len(batch["input_values"][0])
...     return batch
```

전체 데이터세트에 전처리 함수를 적용하려면 🤗 Datasets의 `map` 함수를 사용하세요. `num_proc` 매개변수로 프로세스 수를 늘리면 `map`의 속도를 높일 수 있습니다. `remove_columns` 메서드로 필요 없는 열을 제거합니다.

```py
>>> encoded_minds = minds.map(prepare_dataset, remove_columns=minds.column_names["train"], num_proc=4)
```

🤗 Transformers에는 ASR용 데이터 콜레이터가 없으므로 [`DataCollatorWithPadding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithPadding)을 바꾸어 예의 배치를 만들어야 합니다. 이 콜레이터는 텍스트와 레이블을 (전체 데이터세트가 아니라) 배치에서 가장 긴 요소의 길이로 동적으로 패딩해 길이를 똑같이 맞춥니다. `tokenizer` 함수에서 `padding=True`로 설정해 텍스트를 패딩할 수도 있지만 동적 패딩이 더 효율적입니다.

다른 데이터 콜레이터와 달리 이 데이터 콜레이터는 `input_values`와 `labels`에 서로 다른 패딩 방법을 적용해야 합니다.

```py
>>> import torch

>>> from dataclasses import dataclass, field
>>> from typing import Any, Dict, List, Optional, Union


>>> @dataclass
... class DataCollatorCTCWithPadding:
...     processor: AutoProcessor
...     padding: Union[bool, str] = "longest"

...     def __call__(self, features: list[dict[str, Union[list[int], torch.Tensor]]]) -> dict[str, torch.Tensor]:
...         # split inputs and labels since they have to be of different lengths and need
...         # different padding methods
...         input_features = [{"input_values": feature["input_values"][0]} for feature in features]
...         label_features = [{"input_ids": feature["labels"]} for feature in features]

...         batch = self.processor.pad(input_features, padding=self.padding, return_tensors="pt")

...         labels_batch = self.processor.pad(labels=label_features, padding=self.padding, return_tensors="pt")

...         # replace padding with -100 to ignore loss correctly
...         labels = labels_batch["input_ids"].masked_fill(labels_batch.attention_mask.ne(1), -100)

...         batch["labels"] = labels

...         return batch
```

이제 `DataCollatorCTCWithPadding`을 인스턴스화합니다.

```py
>>> data_collator = DataCollatorCTCWithPadding(processor=processor, padding="longest")
```

## 평가

학습 중에 지표를 포함하면 모델의 성능을 평가하는 데 도움이 되는 경우가 많습니다. 🤗 [Evaluate](https://huggingface.co/docs/evaluate/index) 라이브러리로 평가 방법을 빠르게 불러올 수 있습니다. 이 작업에서는 [단어 오류율](https://huggingface.co/spaces/evaluate-metric/wer)(WER) 지표를 불러옵니다(지표를 불러오고 계산하는 방법에 관한 자세한 내용은 🤗 Evaluate [빠른 둘러보기](https://huggingface.co/docs/evaluate/a_quick_tour) 참고).

```py
>>> import evaluate

>>> wer = evaluate.load("wer")
```

그런 다음 예측과 레이블을 `compute`에 전달해 WER을 계산하는 함수를 만듭니다.

```py
>>> import numpy as np


>>> def compute_metrics(pred):
...     pred_logits = pred.predictions
...     pred_ids = np.argmax(pred_logits, axis=-1)

...     pred.label_ids[pred.label_ids == -100] = processor.tokenizer.pad_token_id

...     pred_str = processor.batch_decode(pred_ids)
...     label_str = processor.batch_decode(pred.label_ids, group_tokens=False)

...     wer_score = wer.compute(predictions=pred_str, references=label_str)

...     return {"wer": wer_score}
```

이제 `compute_metrics` 함수가 준비되었으며, 학습을 설정할 때 다시 사용합니다.

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForCTC`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForCTC)로 Wav2Vec2를 불러옵니다. `ctc_loss_reduction` 매개변수로 적용할 축소 방식을 지정하세요. 기본값인 합계 대신 평균을 사용하는 것이 더 나은 경우가 많습니다.

```py
>>> from transformers import AutoModelForCTC, TrainingArguments, Trainer

>>> model = AutoModelForCTC.from_pretrained(
...     "facebook/wav2vec2-base",
...     ctc_loss_reduction="mean",
...     pad_token_id=processor.tokenizer.pad_token_id,
... )
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다). 각 에포크가 끝날 때마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 WER을 평가하고 학습 체크포인트를 저장합니다.
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터, `compute_metrics` 함수와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="my_awesome_asr_mind_model",
...     per_device_train_batch_size=8,
...     gradient_accumulation_steps=2,
...     learning_rate=1e-5,
...     warmup_steps=500,
...     max_steps=2000,
...     gradient_checkpointing=True,
...     fp16=True,
...     train_sampling_strategy="group_by_length",
...     eval_strategy="steps",
...     per_device_eval_batch_size=8,
...     save_steps=1000,
...     eval_steps=1000,
...     logging_steps=25,
...     load_best_model_at_end=True,
...     metric_for_best_model="wer",
...     greater_is_better=False,
...     push_to_hub=True,
...     report_to="trackio",
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=encoded_minds["train"],
...     eval_dataset=encoded_minds["test"],
...     processing_class=processor,
...     data_collator=data_collator,
...     compute_metrics=compute_metrics,
... )

>>> trainer.train()
```

학습이 끝나면 누구나 모델에 접근할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

!!! tip

    자동 음성 인식을 위해 모델을 파인튜닝하는 더 자세한 예제는 영어 ASR에 관한 이 블로그 [글](https://huggingface.co/blog/fine-tune-wav2vec2-english)과 다국어 ASR에 관한 이 [글](https://huggingface.co/blog/fine-tune-xlsr-wav2vec2)을 살펴보세요.


## 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

추론을 실행할 오디오 파일을 불러옵니다. 필요하면 오디오 파일의 샘플링 레이트를 모델의 샘플링 레이트에 맞게 리샘플링하는 것을 잊지 마세요!

```py
>>> from datasets import load_dataset, Audio

>>> dataset = load_dataset("PolyAI/minds14", "en-US", split="train")
>>> dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
>>> sampling_rate = dataset.features["audio"].sampling_rate
>>> audio_file = dataset[0]["audio"]["path"]
```

파인튜닝한 모델로 추론을 시험해 보는 가장 간단한 방법은 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 사용하는 것입니다. 모델로 자동 음성 인식용 `pipeline`을 인스턴스화하고 오디오 파일을 전달합니다.

```py
>>> from transformers import pipeline

>>> transcriber = pipeline("automatic-speech-recognition", model="stevhliu/my_awesome_asr_minds_model")
>>> transcriber(audio_file)
{'text': 'I WOUD LIKE O SET UP JOINT ACOUNT WTH Y PARTNER'}
```

!!! tip

    전사 결과는 괜찮지만 더 좋아질 수 있습니다! 더 많은 예로 모델을 파인튜닝해 더 좋은 결과를 얻어 보세요!


원한다면 `pipeline`의 결과를 수동으로 재현할 수도 있습니다.

오디오 파일과 전사를 전처리할 프로세서를 불러오고 `input`을 PyTorch 텐서로 반환합니다.

```py
>>> from transformers import AutoProcessor

>>> processor = AutoProcessor.from_pretrained("stevhliu/my_awesome_asr_mind_model")
>>> inputs = processor(dataset[0]["audio"]["array"], sampling_rate=sampling_rate, return_tensors="pt")
```

입력을 모델에 전달하고 로짓을 반환합니다.

```py
>>> from transformers import AutoModelForCTC

>>> model = AutoModelForCTC.from_pretrained("stevhliu/my_awesome_asr_mind_model")
>>> with torch.no_grad():
...     logits = model(**inputs).logits
```

확률이 가장 높은 예측된 `input_ids`를 가져오고, 프로세서를 사용해 예측된 `input_ids`를 다시 텍스트로 디코딩합니다.

```py
>>> import torch

>>> predicted_ids = torch.argmax(logits, dim=-1)
>>> transcription = processor.batch_decode(predicted_ids)
>>> transcription
['I WOUL LIKE O SET UP JOINT ACOUNT WTH Y PARTNER']
```
