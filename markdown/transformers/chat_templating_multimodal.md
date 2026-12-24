<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_templating_multimodal | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티모달 채팅 템플릿

멀티모달 채팅 모델은 텍스트 외에 이미지, 오디오, 비디오 같은 입력도 받습니다. 멀티모달 채팅 기록의 `content` 키는 서로 다른 유형의 여러 항목이 담긴 리스트입니다. `content` 키가 하나의 문자열인 텍스트 전용 채팅 모델과 다릅니다.

[Tokenizer](fast_tokenizers.md) 클래스가 텍스트 전용 모델의 채팅 템플릿과 토큰화를 처리하는 것과 마찬가지로, [Processor](processors.md) 클래스는 멀티모달 모델의 전처리, 토큰화, 채팅 템플릿을 처리합니다. 두 클래스의 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template) 메서드는 거의 같습니다.

이 가이드에서는 고수준의 [`ImageTextToTextPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageTextToTextPipeline)으로, 그리고 더 낮은 수준에서 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template)과 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate) 메서드로 멀티모달 모델과 채팅하는 방법을 보여 줍니다.

## ImageTextToTextPipeline

[`ImageTextToTextPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageTextToTextPipeline)은 "채팅 모드"가 있는 고수준 이미지 및 텍스트 생성 클래스입니다. 대화형 모델이 감지되고 채팅 프롬프트의 [형식이 올바르면](llm_tutorial.md#prompt-format) 채팅 모드가 활성화됩니다.

채팅 기록의 `content` 키에 이미지와 텍스트 블록을 추가합니다.

```py
messages = [
    {
        "role": "system",
        "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
    },
    {
      "role": "user",
      "content": [
            {"type": "image", "url": "http://images.cocodataset.org/val2017/000000039769.jpg"},
            {"type": "text", "text": "What are these?"},
        ],
    },
]
```

[`ImageTextToTextPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.ImageTextToTextPipeline)을 만들고 채팅을 전달합니다. 큰 모델에서는 [device_map="auto"](models.md#big-model-inference)로 설정하면 모델을 더 빨리 불러오고 사용 가능한 가장 빠른 디바이스에 자동으로 배치합니다. 데이터 타입을 [auto](models.md#model-data-type)로 설정해도 메모리를 절약하고 속도를 높이는 데 도움이 됩니다.

```python
import torch
from transformers import pipeline

pipe = pipeline("image-text-to-text", model="Qwen/Qwen2.5-VL-3B-Instruct", device_map="auto", dtype="auto")
out = pipe(text=messages, max_new_tokens=128)
print(out[0]['generated_text'][-1]['content'])
```

```text
Ahoy, me hearty! These be two feline friends, likely some tabby cats, taking a siesta on a cozy pink blanket. They're resting near remote controls, perhaps after watching some TV or just enjoying some quiet time together. Cats sure know how to find comfort and relaxation, don't they?
```

해적 말투에서 현대 미국 영어로 서서히 바뀌는 점을 제외하면(어쨌든 3B 모델**이니까요**) 이 응답은 정확합니다!

## `apply_chat_template` 사용하기

[텍스트 전용 모델](chat_templating.md)과 마찬가지로 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template) 메서드를 사용해 멀티모달 모델에 쓸 채팅 메시지를 준비합니다. 이 메서드는 이미지와 다른 미디어 유형을 포함한 채팅 메시지의 토큰화와 형식 지정을 처리합니다. 결과로 얻은 입력은 생성을 위해 모델에 전달합니다.

```python
from transformers import AutoProcessor, AutoModelForImageTextToText

model = AutoModelForImageTextToText.from_pretrained("Qwen/Qwen2.5-VL-3B-Instruct", device_map="auto", dtype="auto")
processor = AutoProcessor.from_pretrained("Qwen/Qwen2.5-VL-3B-Instruct")

messages = [
    {
      "role": "system",
      "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
    },
    {
      "role": "user",
      "content": [
            {"type": "image", "url": "http://images.cocodataset.org/val2017/000000039769.jpg"},
            {"type": "text", "text": "What are these?"},
        ],
    },
]
```

입력 콘텐츠를 토큰화하려면 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template)에 `messages`를 전달합니다. 텍스트 모델과 달리 `apply_chat_template`의 출력에는 토큰화된 텍스트 외에 전처리된 이미지 데이터가 담긴 `pixel_values` 키가 있습니다.

```py
processed_chat = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt")
print(list(processed_chat.keys()))
```

```text
['input_ids', 'attention_mask', 'pixel_values', 'image_grid_thw']
```

이 입력을 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에 전달합니다.

```python
out = model.generate(**processed_chat.to(model.device), max_new_tokens=128)
print(processor.decode(out[0]))
```

디코딩된 출력에는 사용자 메시지와 이미지 정보가 담긴 자리 표시자 토큰을 포함해 지금까지의 전체 대화가 들어 있습니다. 사용자에게 표시하기 전에 출력에서 이전 대화를 잘라 내야 할 수 있습니다.

## 비디오 입력

일부 비전 모델은 비디오 입력도 지원합니다. 메시지 형식은 앞 절에서 설명한 이미지 입력의 형식과 매우 비슷합니다.

- 콘텐츠가 비디오임을 나타내려면 콘텐츠의 `"type"`이 `"video"`여야 합니다.
- 비디오는 비디오 링크(`"url"`)이거나 파일 경로(`"path"`)일 수 있습니다. 비디오는 [torchcodec](https://meta-pytorch.org/torchcodec/stable/index.html)으로 디코딩합니다. torchcodec을 사용할 수 없고 오래된 torchvision 버전을 사용 중이면 torchvision 디코딩으로 대체됩니다.
- URL이나 파일 경로에서 비디오를 불러오는 것 외에 디코딩된 비디오 데이터를 직접 전달할 수도 있습니다. 메모리의 다른 곳에서 비디오 프레임을 이미 전처리했거나 디코딩한 경우에 유용합니다. 파일로 저장하거나 URL에 저장할 필요가 없습니다.

!!! tip

    [PyAV](https://pyav.basswood-io.com/docs/stable/)와 [Decord](https://github.com/dmlc/decord)도 사용할 수 있지만, 비디오를 직접 디코딩하고 `load_video(backend=...)`로 백엔드를 명시적으로 요청하는 경우에만 가능합니다.


```python
from transformers import AutoProcessor, LlavaOnevisionForConditionalGeneration

model_id = "llava-hf/llava-onevision-qwen2-0.5b-ov-hf"
model = LlavaOnevisionForConditionalGeneration.from_pretrained(model_id)
processor = AutoProcessor.from_pretrained(model_id)

messages = [
    {
      "role": "system",
      "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
    },
    {
      "role": "user",
      "content": [
            {"type": "video", "url": "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_10MB.mp4"},
            {"type": "text", "text": "What do you see in this video?"},
        ],
    },
]
```

### 예: 디코딩된 비디오 객체 전달하기

```python
import numpy as np

video_object1 = np.random.randint(0, 255, size=(16, 224, 224, 3), dtype=np.uint8),

messages = [
    {
        "role": "system",
        "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
    },
    {
        "role": "user",
        "content": [
            {"type": "video", "video": video_object1},
            {"type": "text", "text": "What do you see in this video?"}
        ],
    },
]
```

기존의 (`"load_video()"`) 함수로 비디오를 불러와 메모리에서 편집한 다음 메시지로 전달할 수도 있습니다.

```python

# Make sure a video backend library (torchcodec, pyav, or decord) is available.
from transformers.video_utils import load_video

# load a video file in memory for testing
video_object2, _ = load_video(
    "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_10MB.mp4"
)

messages = [
    {
        "role": "system",
        "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
    },
    {
        "role": "user",
        "content": [
            {"type": "video", "video": video_object2},
            {"type": "text", "text": "What do you see in this video?"}
        ],
    },
]
```

입력 콘텐츠를 토큰화하려면 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template)에 `messages`를 전달합니다. [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template)에는 샘플링 과정을 제어하는 몇 가지 추가 매개변수를 포함할 수 있습니다.


=== "fixed number of frames"

    `num_frames` 매개변수는 비디오에서 균일하게 샘플링할 프레임 수를 제어합니다. 체크포인트마다 사전 학습에 사용한 최대 프레임 수가 있으며, 이 수를 초과하면 생성 품질이 크게 떨어질 수 있습니다. 모델의 용량과 하드웨어 자원에 모두 맞는 프레임 수를 선택하는 것이 중요합니다. `num_frames`를 지정하지 않으면 프레임을 샘플링하지 않고 비디오 전체를 불러옵니다.

    ```python
    processed_chat = processor.apply_chat_template(
        messages,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
        return_tensors="pt",
        num_frames=32,
    )
    print(processed_chat.keys())
    ```

    이제 이 입력을 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)에서 사용할 수 있습니다.

=== "fps"

    긴 비디오에서는 더 잘 표현할 수 있도록 `fps` 매개변수로 더 많은 프레임을 샘플링하는 편이 나을 수 있습니다. 이 매개변수는 초당 추출할 프레임 수를 결정합니다. 예를 들어 비디오의 길이가 10초이고 `fps=2`이면 모델은 20개 프레임을 샘플링합니다. 즉, 10초마다 2개 프레임을 균일하게 샘플링합니다.

    ```py
    processed_chat = processor.apply_chat_template(
        messages,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
        fps=16,
    )
    print(processed_chat.keys())
    ```

=== "list of image frames"

    비디오가 전체 비디오 파일이 아니라 이미지로 저장된 샘플링된 프레임의 집합으로 존재할 수도 있습니다.

    이 경우 이미지 파일 경로의 리스트를 전달하면 프로세서가 자동으로 이어 붙여 비디오로 만듭니다. 모든 이미지는 같은 비디오에서 나온 것으로 간주하므로 크기가 모두 같은지 확인하세요.

    ```py
    frames_paths = ["/path/to/frame0.png", "/path/to/frame5.png", "/path/to/frame10.png"]
    messages = [
        {
            "role": "system",
            "content": [{"type": "text", "text": "You are a friendly chatbot who always responds in the style of a pirate"}],
        },
        {
          "role": "user",
          "content": [
                {"type": "video", "path": frames_paths},
                {"type": "text", "text": "What do you see in this video?"},
            ],
        },
    ]

    processed_chat = processor.apply_chat_template(
        messages,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
    )
    print(processed_chat.keys())
    ```
