<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/text-to-speech | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 텍스트-음성 변환

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/text-to-speech.ipynb)

텍스트-음성 변환(TTS)은 텍스트에서 자연스러운 음성을 만드는 작업으로, 여러 언어와 여러 화자의 음성을 생성할 수 있습니다. 현재 🤗 Transformers에서는 [Dia](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/dia), [CSM](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/csm),
[Bark](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bark), [MMS](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mms), [VITS](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vits), [SpeechT5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/speecht5) 등 여러 텍스트-음성 변환 모델을 사용할 수 있습니다.

`"text-to-audio"` 파이프라인(또는 별칭인 `"text-to-speech"`)을 사용하면 오디오를 쉽게 생성할 수 있습니다.
다음은 [CSM](https://huggingface.co/sesame/csm-1b)과 함께 `"text-to-speech"` 파이프라인을 사용하는 예입니다.

```python
>>> from transformers import pipeline

>>> pipe = pipeline("text-to-audio", model="sesame/csm-1b")
>>> output = pipe("Hello from Sesame.")
```

다음은 노트북에서 결과 오디오를 듣는 데 사용할 수 있는 코드입니다.

```python
>>> from IPython.display import Audio
>>> Audio(output["audio"], rate=output["sampling_rate"])
```

기본적으로 CSM은 무작위 음성을 사용합니다. 채팅 템플릿 딕셔너리의 일부로 참조 오디오를 제공하면 음성 복제를 할 수 있습니다.

```python
>>> import soundfile as sf
>>> import torch
>>> from datasets import Audio, load_dataset
>>> from transformers import pipeline

>>> pipe = pipeline("text-to-audio", model="sesame/csm-1b")

>>> ds = load_dataset("hf-internal-testing/dailytalk-dummy", split="train")
>>> ds = ds.cast_column("audio", Audio(sampling_rate=24000))
>>> conversation = [
...     {
...         "role": "0",
...         "content": [
...             {"type": "text", "text": "What are you working on?"},
...             {"type": "audio", "path": ds[0]["audio"]["array"]},
...         ],
...     },
...     {"role": "0", "content": [{"type": "text", "text": "How much money can you spend?"}]},
... ]
>>> output = pipe(conversation)
```

[Dia](https://huggingface.co/nari-labs/Dia-1.6B-0626) 같은 일부 모델은 웃음, 한숨, 울음 같은 비언어적 소통을 생성하거나 음악을 추가하도록 조건을 줄 수도 있습니다. 아래는 그런 예입니다.

```python
>>> from transformers import pipeline

>>> pipe = pipeline("text-to-speech", model="nari-labs/Dia-1.6B-0626")
>>> text = "[S1] (clears throat) Hello! How are you? [S2] I'm good, thanks! How about you?"
>>> output = pipe(text)
```

Dia는 고유한 음성 사이의 대화를 생성하기 위해 [S1], [S2] 같은 화자 태그도 받습니다.

CSM과 다른 사전 학습된 TTS 모델로 할 수 있는 일의 더 많은 예는
[오디오 강좌](https://huggingface.co/learn/audio-course/chapter6/pre-trained_models)를 참고하세요.

TTS 모델을 파인튜닝하려는 경우, 현재 🤗 Transformers에서 사용할 수 있는 텍스트-음성 변환 모델은
[SpeechT5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/speecht5), [FastSpeech2Conformer](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/fastspeech2_conformer), [Dia](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/dia), [CSM](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/csm)뿐이지만 앞으로 더 추가될 예정입니다. SpeechT5는 음성-텍스트 변환 데이터와 텍스트-음성 변환 데이터의 조합으로 사전 학습되어, 텍스트와 음성이 모두 공유하는 은닉 표현의 통합 공간을 학습할 수 있습니다. 즉, 같은 사전 학습된 모델을 여러 작업에 맞게 파인튜닝할 수 있습니다. 또한 SpeechT5는 x-벡터 화자 임베딩을 통해 여러 화자를 지원합니다.

이 가이드의 나머지 부분에서는 다음을 수행하는 방법을 설명합니다.

1. 원래 영어 음성으로 학습된 [SpeechT5](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/speecht5)를 [VoxPopuli](https://huggingface.co/datasets/qmeeus/voxpopuli) 데이터세트의 네덜란드어(`nl`) 하위 집합으로 파인튜닝합니다.
2. 개선된 모델을 파이프라인을 사용하거나 직접 사용하는 두 가지 방법 중 하나로 추론에 사용합니다.

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets soundfile torchcodec speechbrain accelerate
```

SpeechT5의 모든 기능이 아직 공식 릴리스에 병합되지는 않았으므로 소스에서 🤗Transformers를 설치하세요.

```bash
pip install git+https://github.com/huggingface/transformers.git
```

!!! tip

    이 가이드를 따라 하려면 GPU가 필요합니다. 노트북에서 작업한다면 다음 줄을 실행해 GPU를 사용할 수 있는지 확인하세요.

    ```bash
    !nvidia-smi
    ```

    AMD GPU라면 다음을 실행하세요.

    ```bash
    !rocm-smi
    ```


모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## 데이터세트 불러오기

[VoxPopuli](https://huggingface.co/datasets/qmeeus/voxpopuli)는 2009~2020년 유럽 의회 행사 녹음에서 얻은 데이터로 이루어진 대규모 다국어 음성 말뭉치입니다. 15개 유럽 언어의 레이블이 지정된 오디오-전사 데이터가 있습니다. 이 가이드에서는 네덜란드어 하위 집합을 사용하지만, 다른 하위 집합을 골라도 됩니다.

VoxPopuli나 다른 자동 음성 인식(ASR) 데이터세트가 TTS 모델을 학습하는 데 가장 적합한 선택이 아닐 수 있다는 점에 유의하세요. 지나친 배경 소음처럼 ASR에 유익한 특징은 일반적으로 TTS에는 바람직하지 않습니다. 하지만 최고 품질의 다국어, 다중 화자 TTS 데이터세트를 찾기는 매우 어려울 수 있습니다.

데이터를 불러옵니다.

```py
>>> from datasets import load_dataset, Audio

>>> dataset = load_dataset("qmeeus/voxpopuli", "nl", split="train")
>>> len(dataset)
20968
```

20968개의 예면 파인튜닝하기에 충분합니다. SpeechT5는 샘플링 레이트가 16kHz인 오디오 데이터를 기대하므로, 데이터세트의 예가 이 요구 사항을 충족하는지 확인하세요.

```py
dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
```

## 데이터 전처리하기

먼저 사용할 모델 체크포인트를 정의하고 적절한 프로세서를 불러옵니다.

```py
>>> from transformers import SpeechT5Processor

>>> checkpoint = "microsoft/speecht5_tts"
>>> processor = SpeechT5Processor.from_pretrained(checkpoint)
```

### SpeechT5 토큰화를 위한 텍스트 정리

먼저 텍스트 데이터를 정리합니다. 텍스트를 처리하려면 프로세서의 토크나이저 부분이 필요합니다.

```py
>>> tokenizer = processor.tokenizer
```

데이터세트의 예에는 전사가 담긴 `text` 특징이 있습니다. SpeechT5 토크나이저에는 숫자용 토큰이 없으므로 텍스트의 숫자는 `<unk>` 토큰으로 변환된다는 점에 유의하세요. 데이터세트에 숫자가 있다면 글로 쓴 형태로 정규화하는 것을 고려하세요.

SpeechT5는 영어로 학습되었으므로 네덜란드어 데이터세트의 일부 문자를 인식하지 못할 수 있습니다. 그대로 두면 이런 문자는 `<unk>` 토큰으로 변환됩니다. 하지만 네덜란드어에서 `à` 같은 일부 문자는 음절을 강조하는 데 사용합니다. 텍스트의 의미를 보존하기 위해 이 문자를 일반 `a`로 바꿀 수 있습니다.

지원되지 않는 토큰을 식별하려면 문자를 토큰으로 다루는 `SpeechT5Tokenizer`를 사용해 데이터세트의 고유한 문자를 모두 추출합니다. 이를 위해 모든 예의 전사를 하나의 문자열로 연결하고 문자 집합으로 변환하는 `extract_all_chars` 매핑 함수를 작성하세요.
매핑 함수에서 모든 전사를 한꺼번에 사용할 수 있도록 `dataset.map()`에서 `batched=True`와 `batch_size=-1`을 설정해야 합니다.

```py
>>> def extract_all_chars(batch):
...     all_text = " ".join(batch["text"])
...     vocab = list(set(all_text))
...     return {"vocab": [vocab], "all_text": [all_text]}


>>> vocabs = dataset.map(
...     extract_all_chars,
...     batched=True,
...     batch_size=-1,
...     keep_in_memory=True,
...     remove_columns=dataset.column_names,
... )

>>> dataset_vocab = set(vocabs["vocab"][0])
>>> tokenizer_vocab = {k for k, _ in tokenizer.get_vocab().items()}
```

이제 두 개의 문자 집합이 있습니다. 하나는 데이터세트의 어휘이고 다른 하나는 토크나이저의 어휘입니다.
데이터세트에서 지원되지 않는 문자를 식별하려면 이 두 집합의 차집합을 구하면 됩니다. 결과 집합에는 데이터세트에는 있지만 토크나이저에는 없는 문자가 들어 있습니다.

```py
>>> dataset_vocab - tokenizer_vocab
{' ', 'à', 'ç', 'è', 'ë', 'í', 'ï', 'ö', 'ü'}
```

이전 단계에서 식별한 지원되지 않는 문자를 처리하려면 이런 문자를 유효한 토큰에 매핑하는 함수를 정의합니다. 토크나이저에서 공백은 이미 `▁`로 대체되므로 따로 처리할 필요가 없습니다.

```py
>>> replacements = [
...     ("à", "a"),
...     ("ç", "c"),
...     ("è", "e"),
...     ("ë", "e"),
...     ("í", "i"),
...     ("ï", "i"),
...     ("ö", "o"),
...     ("ü", "u"),
... ]


>>> def cleanup_text(inputs):
...     for src, dst in replacements:
...         inputs["text"] = inputs["text"].replace(src, dst)
...     return inputs


>>> dataset = dataset.map(cleanup_text)
```

이제 텍스트의 특수 문자를 처리했으니 오디오 데이터로 관심을 옮길 차례입니다.

### 화자

VoxPopuli 데이터세트에는 여러 화자의 음성이 있습니다. 그렇다면 데이터세트에 화자가 몇 명이나 있을까요? 이를 알아보기 위해 고유한 화자 수와 각 화자가 데이터세트에 기여한 예의 수를 셀 수 있습니다.
데이터세트에 예가 모두 20,968개 있으므로, 이 정보는 데이터의 화자와 예의 분포를 더 잘 이해하는 데 도움이 됩니다.

```py
>>> from collections import defaultdict

>>> speaker_counts = defaultdict(int)

>>> for speaker_id in dataset["speaker_id"]:
...     speaker_counts[speaker_id] += 1
```

히스토그램을 그리면 화자마다 데이터가 얼마나 있는지 감을 잡을 수 있습니다.

```py
>>> import matplotlib.pyplot as plt

>>> plt.figure()
>>> plt.hist(speaker_counts.values(), bins=20)
>>> plt.ylabel("Speakers")
>>> plt.xlabel("Examples")
>>> plt.show()
```


![Speakers histogram](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/tts_speakers_histogram.png)


히스토그램을 보면 데이터세트에 있는 화자의 약 3분의 1은 예가 100개 미만이고, 약 10명의 화자는 예가 500개를 넘습니다. 학습 효율을 높이고 데이터세트의 균형을 맞추기 위해, 예가 100개에서 400개 사이인 화자로 데이터를 제한할 수 있습니다.

```py
>>> def select_speaker(speaker_id):
...     return 100 <= speaker_counts[speaker_id] <= 400


>>> dataset = dataset.filter(select_speaker, input_columns=["speaker_id"])
```

화자가 몇 명 남았는지 확인합니다.

```py
>>> len(set(dataset["speaker_id"]))
42
```

예가 몇 개 남았는지 확인합니다.

```py
>>> len(dataset)
9973
```

약 40명의 고유한 화자가 만든 10,000개에 조금 못 미치는 예가 남았으며, 이 정도면 충분합니다.

예의 길이가 길다면 예가 적은 일부 화자에게 실제로는 오디오가 더 많이 있을 수 있습니다. 하지만 각 화자의 전체 오디오 양을 알아내려면 전체 데이터세트를 훑어야 하며, 각 오디오 파일을 불러와 디코딩하느라 시간이 오래 걸립니다. 그래서 여기서는 이 단계를 건너뛰었습니다.

### 화자 임베딩

TTS 모델이 여러 화자를 구별할 수 있게 하려면 각 예의 화자 임베딩을 만들어야 합니다.
화자 임베딩은 특정 화자의 음성 특성을 담은, 모델의 추가 입력입니다.
이 화자 임베딩을 생성하려면 SpeechBrain의 사전 학습된 [spkrec-xvect-voxceleb](https://huggingface.co/speechbrain/spkrec-xvect-voxceleb) 모델을 사용하세요.

입력 오디오 파형을 받아 해당 화자 임베딩이 담긴 요소 512개짜리 벡터를 출력하는 `create_speaker_embedding()` 함수를 만듭니다.

```py
>>> import os
>>> import torch
>>> from speechbrain.inference.classifiers import EncoderClassifier
>>> from accelerate import Accelerator

>>> spk_model_name = "speechbrain/spkrec-xvect-voxceleb"
>>> device = Accelerator().device
>>> speaker_model = EncoderClassifier.from_hparams(
...     source=spk_model_name,
...     run_opts={"device": device},
...     savedir=os.path.join("/tmp", spk_model_name),
... )


>>> def create_speaker_embedding(waveform):
...     with torch.no_grad():
...         speaker_embeddings = speaker_model.encode_batch(torch.tensor(waveform))
...         speaker_embeddings = torch.nn.functional.normalize(speaker_embeddings, dim=2)
...         speaker_embeddings = speaker_embeddings.squeeze().cpu().numpy()
...     return speaker_embeddings
```

`speechbrain/spkrec-xvect-voxceleb` 모델은 VoxCeleb 데이터세트의 영어 음성으로 학습되었지만 이 가이드의 학습 예는 네덜란드어라는 점에 유의해야 합니다. 이 모델이 네덜란드어 데이터세트에서도 적절한 화자 임베딩을 생성할 것으로 생각하지만, 이 가정이 모든 경우에 성립하지는 않을 수 있습니다.

최적의 결과를 얻으려면 먼저 대상 음성으로 X-벡터 모델을 학습하는 것이 좋습니다. 그러면 모델이 네덜란드어에 있는 고유한 음성 특성을 더 잘 포착할 수 있습니다.

### 데이터세트 처리하기

마지막으로 데이터를 모델이 기대하는 형식으로 처리합니다. 예 하나를 받아 `SpeechT5Processor` 객체로 입력 텍스트를 토큰화하고 대상 오디오를 로그 멜 스펙트로그램으로 불러오는 `prepare_dataset` 함수를 만드세요.
이 함수는 화자 임베딩도 추가 입력으로 넣어야 합니다.

```py
>>> def prepare_dataset(example):
...     audio = example["audio"]

...     example = processor(
...         text=example["text"],
...         audio_target=audio["array"],
...         sampling_rate=audio["sampling_rate"],
...         return_attention_mask=False,
...     )

...     # strip off the batch dimension
...     example["labels"] = example["labels"][0]

...     # use SpeechBrain to obtain x-vector
...     example["speaker_embeddings"] = create_speaker_embedding(audio["array"])

...     return example
```

예 하나를 살펴보며 처리가 올바른지 확인합니다.

```py
>>> processed_example = prepare_dataset(dataset[0])
>>> list(processed_example.keys())
['input_ids', 'labels', 'stop_labels', 'speaker_embeddings']
```

화자 임베딩은 요소 512개짜리 벡터여야 합니다.

```py
>>> processed_example["speaker_embeddings"].shape
(512,)
```

레이블은 멜 빈이 80개인 로그 멜 스펙트로그램이어야 합니다.

```py
>>> import matplotlib.pyplot as plt

>>> plt.figure()
>>> plt.imshow(processed_example["labels"].T)
>>> plt.show()
```


![Log-mel spectrogram with 80 mel bins](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/tts_logmelspectrogram_1.png)


참고로, 이 스펙트로그램이 혼란스럽게 느껴진다면 낮은 주파수를 그래프 아래쪽에, 높은 주파수를 위쪽에 두는 관례에 익숙하기 때문일 수 있습니다. 하지만 matplotlib 라이브러리로 스펙트로그램을 이미지로 그리면 y축이 뒤집혀 스펙트로그램이 위아래가 바뀐 것처럼 보입니다.

이제 전체 데이터세트에 처리 함수를 적용합니다. 5분에서 10분 정도 걸립니다.

```py
>>> dataset = dataset.map(prepare_dataset, remove_columns=dataset.column_names)
```

데이터세트의 일부 예가 모델이 처리할 수 있는 최대 입력 길이(600토큰)보다 길다는 경고가 표시됩니다.
데이터세트에서 이런 예를 제거하세요. 여기서는 한 걸음 더 나아가, 더 큰 배치 크기를 사용할 수 있도록 200토큰이 넘는 것은 모두 제거합니다.

```py
>>> def is_not_too_long(input_ids):
...     input_length = len(input_ids)
...     return input_length < 200


>>> dataset = dataset.filter(is_not_too_long, input_columns=["input_ids"])
>>> len(dataset)
8259
```

다음으로 기본적인 학습/테스트 분할을 만듭니다.

```py
>>> dataset = dataset.train_test_split(test_size=0.1)
```

### 데이터 콜레이터

여러 예를 하나의 배치로 결합하려면 사용자 지정 데이터 콜레이터를 정의해야 합니다. 이 콜레이터는 짧은 시퀀스를 패딩 토큰으로 채워 모든 예의 길이를 똑같이 맞춥니다. 스펙트로그램 레이블에서는 패딩된 부분을 특수 값 `-100`으로 바꿉니다. 이 특수 값은 스펙트로그램 손실을 계산할 때 스펙트로그램의 해당 부분을 무시하라고 모델에 알려 줍니다.

```py
>>> from dataclasses import dataclass
>>> from typing import Any, Dict, List, Union


>>> @dataclass
... class TTSDataCollatorWithPadding:
...     processor: Any

...     def __call__(self, features: list[dict[str, Union[list[int], torch.Tensor]]]) -> dict[str, torch.Tensor]:
...         input_ids = [{"input_ids": feature["input_ids"]} for feature in features]
...         label_features = [{"input_values": feature["labels"]} for feature in features]
...         speaker_features = [feature["speaker_embeddings"] for feature in features]

...         # collate the inputs and targets into a batch
...         batch = processor.pad(input_ids=input_ids, labels=label_features, return_tensors="pt")

...         # replace padding with -100 to ignore loss correctly
...         batch["labels"] = batch["labels"].masked_fill(batch.decoder_attention_mask.unsqueeze(-1).ne(1), -100)

...         # not used during fine-tuning
...         del batch["decoder_attention_mask"]

...         # round down target lengths to multiple of reduction factor
...         if model.config.reduction_factor > 1:
...             target_lengths = torch.tensor([len(feature["input_values"]) for feature in label_features])
...             target_lengths = target_lengths.new(
...                 [length - length % model.config.reduction_factor for length in target_lengths]
...             )
...             max_length = max(target_lengths)
...             batch["labels"] = batch["labels"][:, :max_length]

...         # also add in the speaker embeddings
...         batch["speaker_embeddings"] = torch.tensor(speaker_features)

...         return batch
```

SpeechT5에서는 모델 디코더 부분의 입력이 2분의 1로 줄어듭니다. 다시 말해, 대상 시퀀스에서 시간 단계를 하나 걸러 하나씩 버립니다. 그런 다음 디코더는 길이가 두 배인 시퀀스를 예측합니다. 원래 대상 시퀀스의 길이가 홀수일 수 있으므로, 데이터 콜레이터는 배치의 최대 길이를 2의 배수로 내림합니다.

```py
>>> data_collator = TTSDataCollatorWithPadding(processor=processor)
```

## 모델 학습하기

프로세서를 불러올 때 사용한 것과 같은 체크포인트에서 사전 학습된 모델을 불러옵니다.

```py
>>> from transformers import SpeechT5ForTextToSpeech

>>> model = SpeechT5ForTextToSpeech.from_pretrained(checkpoint)
```

`use_cache=True` 옵션은 그레이디언트 체크포인팅과 호환되지 않습니다. 학습할 때는 비활성화하세요.

```py
>>> model.config.use_cache = False
```

학습 인수를 정의합니다. 여기서는 학습 과정에서 평가 지표를 계산하지 않고 손실만 살펴봅니다.

```python
>>> from transformers import Seq2SeqTrainingArguments

>>> training_args = Seq2SeqTrainingArguments(
...     output_dir="speecht5_finetuned_voxpopuli_nl",  # change to a repo name of your choice
...     per_device_train_batch_size=4,
...     gradient_accumulation_steps=8,
...     learning_rate=1e-5,
...     warmup_steps=500,
...     max_steps=4000,
...     gradient_checkpointing=True,
...     fp16=True,
...     eval_strategy="steps",
...     per_device_eval_batch_size=2,
...     save_steps=1000,
...     eval_steps=1000,
...     logging_steps=25,
...     report_to="trackio",
...     load_best_model_at_end=True,
...     greater_is_better=False,
...     label_names=["labels"],
...     push_to_hub=True,
... )
```

`Trainer` 객체를 인스턴스화하고 모델, 데이터세트, 데이터 콜레이터를 전달합니다.

```py
>>> from transformers import Seq2SeqTrainer

>>> trainer = Seq2SeqTrainer(
...     args=training_args,
...     model=model,
...     train_dataset=dataset["train"],
...     eval_dataset=dataset["test"],
...     data_collator=data_collator,
...     processing_class=processor,
... )
```

이제 학습을 시작할 준비가 되었습니다! 학습에는 몇 시간이 걸립니다. GPU에 따라 학습을 시작할 때 CUDA "메모리 부족(out-of-memory)" 오류가 발생할 수 있습니다. 이 경우 `per_device_train_batch_size`를 2분의 1씩 점차 줄이고, 이를 보완하기 위해 `gradient_accumulation_steps`를 2배로 늘리면 됩니다.

```py
>>> trainer.train()
```

체크포인트를 파이프라인과 함께 사용할 수 있도록 프로세서를 체크포인트와 함께 저장하세요.

```py
>>> processor.save_pretrained("YOUR_ACCOUNT_NAME/speecht5_finetuned_voxpopuli_nl")
```

최종 모델을 🤗 Hub로 푸시합니다.

```py
>>> trainer.push_to_hub()
```

## 추론

### 파이프라인으로 추론하기

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!
먼저 해당 파이프라인과 함께 사용하는 방법을 살펴보겠습니다. 체크포인트로 `"text-to-speech"` 파이프라인을 만듭니다.

```py
>>> from transformers import pipeline

>>> pipe = pipeline("text-to-speech", model="YOUR_ACCOUNT_NAME/speecht5_finetuned_voxpopuli_nl")
```

낭독할 네덜란드어 텍스트를 고릅니다. 예를 들면 다음과 같습니다.

```py
>>> text = "hallo allemaal, ik praat nederlands. groetjes aan iedereen!"
```

SpeechT5를 파이프라인과 함께 사용하려면 화자 임베딩이 필요합니다. 테스트 데이터세트의 예에서 가져옵니다.

```py
>>> example = dataset["test"][304]
>>> speaker_embeddings = torch.tensor(example["speaker_embeddings"]).unsqueeze(0)
```

이제 텍스트와 화자 임베딩을 파이프라인에 전달하면 나머지는 파이프라인이 처리합니다.

```py
>>> forward_params = {"speaker_embeddings": speaker_embeddings}
>>> output = pipe(text, forward_params=forward_params)
>>> output
{'audio': array([-6.82714235e-05, -4.26525949e-04,  1.06134125e-04, ...,
        -1.22392643e-03, -7.76011671e-04,  3.29112721e-04], dtype=float32),
 'sampling_rate': 16000}
```

그런 다음 결과를 들어 볼 수 있습니다.

```py
>>> from IPython.display import Audio
>>> Audio(output['audio'], rate=output['sampling_rate'])
```

### 수동으로 추론 실행하기

파이프라인을 사용하지 않고도 같은 추론 결과를 얻을 수 있지만, 더 많은 단계가 필요합니다.

🤗 Hub에서 모델을 불러옵니다.

```py
>>> model = SpeechT5ForTextToSpeech.from_pretrained("YOUR_ACCOUNT/speecht5_finetuned_voxpopuli_nl")
```

테스트 데이터세트에서 예를 골라 화자 임베딩을 얻습니다.

```py
>>> example = dataset["test"][304]
>>> speaker_embeddings = torch.tensor(example["speaker_embeddings"]).unsqueeze(0)
```

입력 텍스트를 정의하고 토큰화합니다.

```py
>>> text = "hallo allemaal, ik praat nederlands. groetjes aan iedereen!"
>>> inputs = processor(text=text, return_tensors="pt")
```

모델로 스펙트로그램을 만듭니다.

```py
>>> spectrogram = model.generate_speech(inputs["input_ids"], speaker_embeddings)
```

원한다면 스펙트로그램을 시각화합니다.

```py
>>> plt.figure()
>>> plt.imshow(spectrogram.T)
>>> plt.show()
```


![Generated log-mel spectrogram](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/tts_logmelspectrogram_2.png)


마지막으로 보코더를 사용해 스펙트로그램을 소리로 바꿉니다.

```py
>>> from transformers import SpeechT5HifiGan

>>> vocoder = SpeechT5HifiGan.from_pretrained("microsoft/speecht5_hifigan")
>>> with torch.no_grad():
...     speech = vocoder(spectrogram)

>>> from IPython.display import Audio

>>> Audio(speech.numpy(), rate=16000)
```

경험상 이 모델에서 만족스러운 결과를 얻기는 어려울 수 있습니다. 화자 임베딩의 품질이 중요한 요인으로 보입니다. SpeechT5는 영어 x-벡터로 사전 학습되었으므로 영어 화자 임베딩을 사용할 때 성능이 가장 좋습니다. 합성된 음성이 좋지 않게 들리면 다른 화자 임베딩을 사용해 보세요.

학습 시간을 늘리면 결과의 품질도 좋아질 가능성이 큽니다. 그렇더라도 음성은 분명히 영어가 아니라 네덜란드어이며, 화자의 음성 특성을 잘 담고 있습니다(예제의 원본 오디오와 비교해 보세요).
실험해 볼 만한 또 다른 것은 모델의 설정입니다. 예를 들어 `config.reduction_factor = 1`을 사용해 결과가 좋아지는지 확인해 보세요.

마지막으로 윤리적인 측면을 반드시 고려해야 합니다. TTS 기술에는 유용한 응용이 많지만, 본인이 모르거나 동의하지 않은 채 누군가의 목소리를 사칭하는 등 악의적인 목적으로 사용될 수도 있습니다. TTS는 신중하고 책임감 있게 사용하세요.
