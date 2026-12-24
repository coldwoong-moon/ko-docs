<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/any_to_any | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티모달 생성

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/any_to_any.ipynb)

멀티모달(any-to-any) 모델은 다양한 유형의 입력 데이터(예: 텍스트, 이미지, 오디오, 비디오)를 처리하고 이런 모달리티 중 어느 것으로든 출력을 생성할 수 있는 언어 모델입니다. 전통적인 단일 모달 또는 고정 모달리티 모델과 달리 입력과 출력을 유연하게 조합할 수 있어, 하나의 시스템으로 텍스트-이미지 생성부터 오디오-텍스트 전사, 이미지 캡셔닝, 비디오 이해 등 폭넓은 작업을 처리할 수 있습니다. 이 작업은 이미지-텍스트-투-텍스트와 비슷한 점이 많지만 더 다양한 입력 및 출력 모달리티를 지원합니다.

이 가이드에서는 any-to-any 모델을 간략히 소개하고 Transformers로 추론에 사용하는 방법을 보여 줍니다. 일반적으로 비전 및 언어 작업으로 제한되는 비전 LLM과 달리, 옴니모달 모델은 모달리티(예: 텍스트, 이미지, 오디오, 비디오)를 어떤 조합으로든 입력으로 받아 텍스트나 이미지 같은 여러 모달리티로 출력을 생성할 수 있습니다.

먼저 의존성을 설치하겠습니다.

```bash
pip install -q transformers accelerate flash_attn
```

모델과 프로세서를 초기화합니다.

```python
from transformers import AutoProcessor, AutoModelForMultimodalLM
import torch

model = AutoModelForMultimodalLM.from_pretrained(
    "Qwen/Qwen2.5-Omni-3B",
    device_map="auto",
    attn_implementation="flash_attention_2",
)

processor = AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-3B")
```

이런 모델에는 일반적으로 여러 모달리티에 걸친 대화를 구성하는 [채팅 템플릿](../chat_templating.md)이 있습니다. 입력은 한 턴에 이미지, 텍스트, 오디오 또는 지원되는 다른 형식을 섞을 수 있습니다. 출력도 설정에 따라 다를 수 있습니다(예: 텍스트 생성 또는 오디오 생성).

아래는 "텍스트 + 오디오" 입력을 제공하고 텍스트 응답을 요청하는 예제입니다.

```python
messages = [
    {
        "role": "user",
        "content": [
            {"type": "audio", "url": "https://huggingface.co/datasets/raushan-testing-hf/audio-test/resolve/main/f2641_0_throatclearing.wav"},
            {"type": "text", "text": "What do you hear in this audio?"},
        ]
    },
]
```

이제 프로세서의 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template) 메서드를 호출해 이미지 입력과 함께 그 출력을 전처리합니다.

```python
inputs = processor.apply_chat_template(
    messages,
    tokenize=True,
    return_dict=True,
    return_tensors="pt",
    add_generation_prompt=True,
).to(model.device)
```

이제 전처리된 입력을 모델에 전달할 수 있습니다.

```python
with torch.no_grad():
    generated_ids = model.generate(**inputs, max_new_tokens=100, generation_mode="text")
generated_texts = processor.batch_decode(generated_ids, skip_special_tokens=True)
print(generated_texts)
```

## Pipeline

시작하는 가장 빠른 방법은 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) API를 사용하는 것입니다. `"any-to-any"` 작업과 사용할 모델을 지정하세요.

```python
from transformers import pipeline
pipe = pipeline("any-to-any", model="mistralai/Voxtral-Mini-3B-2507")
```

아래 예제는 채팅 템플릿을 사용해 텍스트 입력의 형식을 맞추고, 오디오 모달리티를 멀티모달 데이터로 사용합니다.

```python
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
```

채팅 템플릿 형식의 텍스트와 이미지를 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 전달하고, 생성된 출력에서 입력을 제거하려면 `return_full_text=False`로 설정합니다.

```python
outputs = pipe(text=messages, max_new_tokens=20, return_full_text=False)
outputs[0]["generated_text"]
```

any-to-any 파이프라인은 any-to-any 모델로 오디오나 이미지를 생성하는 것도 지원합니다. 이를 위해서는 `generation_mode` 매개변수를 설정해야 합니다. 비디오 샘플링을 원하는 FPS로 설정하는 것을 잊지 마세요. 그러지 않으면 샘플링 없이 전체 비디오를 불러옵니다. 예제 코드는 다음과 같습니다.

```python
import soundfile as sf
pipe = pipeline("any-to-any", model="Qwen/Qwen2.5-Omni-3B")
messages = [
    {
        "role": "user",
        "content": [
            {"type": "video", "path": "https://huggingface.co/datasets/raushan-testing-hf/videos-test/resolve/main/Cooking_cake.mp4"},
            {"type": "text", "text": "Describe this video."},
        ],
    },
]
output = pipe(text=messages, fps=1, load_audio_from_video=True, max_new_tokens=20, generation_mode="audio")
sf.write("generated_audio.wav", output[0]["generated_audio"], samplerate=24000)
```
