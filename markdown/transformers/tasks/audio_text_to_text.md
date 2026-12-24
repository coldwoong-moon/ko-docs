<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/audio_text_to_text | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 오디오-텍스트-투-텍스트

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/audio_text_to_text.ipynb)

오디오-텍스트-투-텍스트 모델은 오디오와 텍스트를 모두 입력으로 받아 텍스트를 출력으로 생성합니다. 오디오 이해와 언어 생성을 결합해 오디오 질의응답(예: "What is being said in this clip?"), 오디오 추론(예: "What emotion does the speaker convey?"), 음성 대화 이해 같은 작업을 할 수 있습니다. 음성을 텍스트로 전사하기만 하는 전통적인 자동 음성 인식(ASR) 모델과 달리, 오디오-텍스트-투-텍스트 모델은 오디오 내용을 추론하고 복잡한 지시를 따르며 들은 내용을 바탕으로 컨텍스트에 맞는 응답을 만들 수 있습니다.

아래 예제는 모델과 프로세서를 불러오고, 텍스트 프롬프트와 함께 오디오 파일을 전달하고, 응답을 생성하는 방법을 보여 줍니다. 여기서는 모델에 음성 녹음을 전사하도록 요청합니다.

```python
from transformers import AudioFlamingo3ForConditionalGeneration, AutoProcessor

model_id = "nvidia/audio-flamingo-3-hf"
processor = AutoProcessor.from_pretrained(model_id)
model = AudioFlamingo3ForConditionalGeneration.from_pretrained(model_id, device_map="auto")

conversation = [
    {
        "role": "user",
        "content": [
            {"type": "text", "text": "Transcribe the input speech."},
            {"type": "audio", "path": "https://huggingface.co/datasets/nvidia/AudioSkills/resolve/main/assets/WhDJDIviAOg_120_10.mp3"},
        ],
    }
]

inputs = processor.apply_chat_template(
    conversation,
    tokenize=True,
    add_generation_prompt=True,
    return_dict=True,
).to(model.device)

outputs = model.generate(**inputs, max_new_tokens=500)

decoded_outputs = processor.batch_decode(outputs[:, inputs.input_ids.shape[1]:], skip_special_tokens=True)
print(decoded_outputs)
## ["The transcription of the audio is 'summer follows spring the days grow longer and the nights are warm'."]
```

이 가이드에서는 다음을 수행하는 방법을 보여 줍니다.

1. LoRA를 사용해 오디오 캡셔닝을 위해 [AudioCaps](https://huggingface.co/datasets/OpenSound/AudioCaps) 데이터세트로 [Audio Flamingo 3](https://huggingface.co/nvidia/audio-flamingo-3-hf)를 파인튜닝합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/audio-text-to-text)를 확인하는 것이 좋습니다.


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install transformers datasets peft accelerate
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login
>>> notebook_login()  # doctest: +SKIP
```

## AudioCaps 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 [AudioCaps](https://huggingface.co/datasets/OpenSound/AudioCaps) 데이터세트를 스트리밍 모드로 불러옵니다. 이 데이터세트에는 설명 캡션이 있는 오디오 클립이 있어 오디오 캡셔닝 작업에 안성맞춤입니다.

```py
>>> from datasets import load_dataset, Audio
>>> dataset = load_dataset("OpenSound/AudioCaps", split="train", streaming=True)
```

Audio Flamingo의 Whisper 특징 추출기에 필요한 16kHz로 오디오 열을 변환합니다.

```py
>>> dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
```

스트리밍 데이터세트용 `.take()`와 `.skip()`을 사용해 데이터세트를 학습 세트와 테스트 세트로 나눕니다.

```py
>>> train_dataset = dataset.take(1000)
>>> eval_dataset = dataset.skip(1000).take(100)
```

예를 하나 살펴봅니다.

```py
>>> next(iter(train_dataset))  # doctest: +ELLIPSIS
{'audiocap_id': 91139, 'youtube_id': 'r1nicOVtvkQ', 'start_time': 130, 'caption': 'A woman talks nearby as water pours', 'audio_length': 480000, 'audio': <datasets.features._torchcodec.AudioDecoder object at ...>}

```

데이터세트에는 다음이 있습니다.

- `audio`: 오디오 파형
- `caption`: 오디오를 설명하는 텍스트 캡션

## 전처리

오디오 입력과 텍스트 입력을 모두 처리할 Audio Flamingo 프로세서를 불러옵니다.

```py
>>> from transformers import AutoProcessor
>>> processor = AutoProcessor.from_pretrained("nvidia/audio-flamingo-3-hf")
```

오디오-텍스트 쌍을 Audio Flamingo가 기대하는 형식으로 처리하는 데이터 콜레이터를 만듭니다. 콜레이터는 오디오 배열을 직접 넣는 채팅 템플릿 형식을 사용합니다.

```py
>>> class AudioFlamingo3DataCollator:
...     """Data collator for Audio Flamingo 3 audio captioning training."""
...
...     def __init__(self, processor):
...         self.processor = processor
...
...     def __call__(self, features):
...         conversations = []
...
...         for feature in features:
...             # Build conversation format for Audio Flamingo
...             # Audio is passed directly as an array, no base64 encoding needed
...             sample = [
...                 {
...                     "role": "user",
...                     "content": [
...                         {"type": "text", "text": "Describe the audio."},
...                         {"type": "audio", "audio": feature["audio"].get_all_samples().data[0].numpy()},
...                     ],
...                 },
...                 {
...                     "role": "assistant",
...                     "content": [{"type": "text", "text": feature["caption"]}],
...                 }
...             ]
...             conversations.append(sample)
...
...         # Apply chat template and format labels for training
...         return self.processor.apply_chat_template(
...             conversations,
...             tokenize=True,
...             add_generation_prompt=False,
...             return_dict=True,
...             output_labels=True,  # Automatically creates labels for training
...         )
```

데이터 콜레이터를 인스턴스화합니다.

```py
>>> data_collator = AudioFlamingo3DataCollator(processor)
```

## 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


Audio Flamingo 모델을 불러옵니다. 메모리를 효율적으로 사용하기 위해 `bfloat16` 정밀도와 `device_map="auto"`를 사용합니다.

```py
>>> from transformers import AudioFlamingo3ForConditionalGeneration
>>> import torch
>>> model = AudioFlamingo3ForConditionalGeneration.from_pretrained(
...     "nvidia/audio-flamingo-3-hf",
...     dtype=torch.bfloat16,
...     device_map="auto",
... )
```

### LoRA 설정하기

[LoRA](https://huggingface.co/docs/peft/conceptual_guides/adapter#low-rank-adaptation-lora)(Low-Rank Adaptation)는 소수의 추가 매개변수만 학습해 효율적으로 파인튜닝할 수 있게 합니다. 언어 모델의 어텐션 레이어와 피드포워드 레이어를 대상으로 LoRA를 설정합니다.

```py
>>> from peft import LoraConfig, get_peft_model
>>> lora_config = LoraConfig(
...     r=16,  # LoRA rank
...     lora_alpha=32,  # LoRA scaling factor
...     target_modules=[
...         # Language model attention
...         "q_proj",
...         "k_proj",
...         "v_proj",
...         "o_proj",
...         # Feed-forward layers
...         "gate_proj",
...         "up_proj",
...         "down_proj",
...     ],
...     lora_dropout=0.05,
...     bias="none",
...     task_type="CAUSAL_LM",
... )
>>> model = get_peft_model(model, lora_config)
>>> model.print_trainable_parameters()
trainable params: 44,302,336 || all params: 8,311,517,696 || trainable%: 0.5330

```

!!! tip

    LoRA는 전체 모델 대신 소수의 어댑터 매개변수만 업데이트해 메모리 사용량과 학습 시간을 크게 줄입니다. 이 설정은 오디오 인코더를 동결한 채 언어 모델의 어텐션 레이어와 피드포워드 레이어를 대상으로 하므로 단일 GPU에서 파인튜닝할 수 있습니다.


### 학습 설정하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 스트리밍 데이터세트를 사용하므로 에포크 대신 `max_steps`를 사용한다는 점에 유의하세요.

```py
>>> from transformers import TrainingArguments, Trainer
>>> training_args = TrainingArguments(
...     output_dir="audio-flamingo-3-hf-lora-finetuned",
...     per_device_train_batch_size=4,
...     per_device_eval_batch_size=4,
...     gradient_accumulation_steps=4,
...     learning_rate=1e-4,
...     max_steps=500,  # Use max_steps with streaming datasets
...     bf16=True,
...     logging_steps=10,
...     eval_steps=100,
...     save_steps=250,
...     save_total_limit=2,  # Keep only the latest 2 checkpoints
...     save_only_model=True,  # Skip saving optimizer state to save disk space
...     eval_strategy="steps",
...     save_strategy="steps",
...     remove_unused_columns=False,
...     dataloader_num_workers=0,  # Must be 0 for streaming datasets
...     gradient_checkpointing=True,
...     report_to="none",
... )
```

모델, 데이터세트, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.

```py
>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=train_dataset,
...     eval_dataset=eval_dataset,
...     data_collator=data_collator,
... )
>>> trainer.train()  # doctest: +SKIP
```

LoRA 어댑터와 프로세서를 저장합니다.

```py
>>> trainer.save_model()
>>> processor.save_pretrained("audio-flamingo-3-hf-lora-finetuned")
['audio-flamingo-3-hf-lora-finetuned/processor_config.json']

```

학습이 끝나면 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()  # doctest: +SKIP
```

## 추론

이제 모델을 파인튜닝했으니 오디오 캡셔닝에 사용할 수 있습니다.

파인튜닝한 모델과 프로세서를 불러옵니다.

```py
>>> from transformers import AudioFlamingo3ForConditionalGeneration, AutoProcessor
>>> from peft import PeftModel
>>> import torch
>>> base_model = AudioFlamingo3ForConditionalGeneration.from_pretrained(
...     "nvidia/audio-flamingo-3-hf",
...     dtype=torch.bfloat16,
...     device_map="auto",
... )
>>> model = PeftModel.from_pretrained(base_model, "audio-flamingo-3-hf-lora-finetuned")
>>> processor = AutoProcessor.from_pretrained("audio-flamingo-3-hf-lora-finetuned")
```

추론할 오디오 샘플을 불러옵니다.

```py
>>> from datasets import load_dataset, Audio
>>> dataset = load_dataset("OpenSound/AudioCaps", split="test", streaming=True)
>>> dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
>>> sample = next(iter(dataset))
>>> audio = sample["audio"]
>>> audio_array = audio.get_all_samples().data[0].numpy() if hasattr(audio, "get_all_samples") else audio["array"]
```

대화 형식으로 입력을 준비합니다.

```py
>>> messages = [
...     {
...         "role": "user",
...         "content": [
...             {"type": "text", "text": "Describe the audio."},
...             {"type": "audio", "audio": audio_array},
...         ],
...     }
... ]
>>> inputs = processor.apply_chat_template(
...     messages,
...     tokenize=True,
...     add_generation_prompt=True,
...     return_dict=True,
... ).to(device=model.device, dtype=model.dtype)
```

응답을 생성합니다.

```py
>>> with torch.no_grad():
...     output_ids = model.generate(**inputs, max_new_tokens=100)
>>> # Decode only the generated tokens
>>> input_len = inputs["input_ids"].shape[1]
>>> response = processor.tokenizer.decode(output_ids[0][input_len:], skip_special_tokens=True)
>>> print(response)
## A sewing machine is running while people are talking
```

## Pipeline

빠르게 추론하려면 `any-to-any` 모델과 함께 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) API를 사용하세요. 아래 예제는 오디오와 텍스트 입력을 받아 텍스트를 생성하는 [Voxtral](https://huggingface.co/mistralai/Voxtral-Mini-3B-2507)을 사용합니다. 더 많은 예제는 [any-to-any 작업 가이드](any_to_any.md)를 참고하세요.

```python
from transformers import pipeline

pipe = pipeline("any-to-any", model="mistralai/Voxtral-Mini-3B-2507")

messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "audio",
                "url": "https://huggingface.co/datasets/raushan-testing-hf/audio-test/resolve/main/glass-breaking-151256.mp3",
            },
            {"type": "text", "text": "What do you hear in this audio?"},
        ],
    },
]

outputs = pipe(text=messages, max_new_tokens=100, return_full_text=False)
print(outputs[0]["generated_text"])
```

## 더 읽을거리

- [오디오-텍스트-투-텍스트 작업 페이지](https://huggingface.co/tasks/audio-text-to-text)는 모델 유형, 사용 사례, 데이터세트를 다룹니다.
- [PEFT 문서](https://huggingface.co/docs/peft)에는 더 많은 LoRA 설정 옵션과 다른 어댑터 방법이 있습니다.
- [Audio Flamingo 3 모델 카드](https://huggingface.co/nvidia/audio-flamingo-3-hf)에는 모델별 세부 정보와 기능이 있습니다.
