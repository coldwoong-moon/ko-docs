<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/video_text_to_text | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비디오-텍스트-투-텍스트

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/video_text_to_text.ipynb)

비디오 언어 모델이라고도 하는 비디오-텍스트-투-텍스트 모델은 비디오를 처리하고 텍스트를 출력할 수 있는 모델입니다. 이런 모델은 비디오 질의응답부터 비디오 캡셔닝까지 다양한 작업을 다룰 수 있습니다.

비디오 데이터는 본질적으로 시간적 의존성이 있는 이미지 프레임이므로, 이런 모델은 비디오 데이터를 받기 위한 일부 변경 사항을 제외하면 [이미지-텍스트-투-텍스트](image_text_to_text.md) 모델과 아키텍처가 거의 같습니다. 일부 이미지-텍스트-투-텍스트 모델은 여러 이미지를 받지만, 이것만으로는 모델이 비디오를 받기에 충분하지 않습니다.

또한 비디오-텍스트-투-텍스트 모델은 모든 비전 모달리티로 학습되는 경우가 많습니다. 각 예에는 비디오, 여러 비디오, 이미지, 여러 이미지가 있을 수 있습니다. 이런 모델 중 일부는 인터리브된 입력도 받을 수 있습니다. 예를 들어 "What is happening in this video? `<video>`"처럼 텍스트에 비디오 토큰을 추가해 텍스트 문자열 안에서 특정 비디오를 가리킬 수 있습니다.

이런 모델은 오디오 없이 비디오를 처리한다는 점에 유의하세요. 반면 [Any-to-any](any_to_any.md) 모델은 오디오가 있는 비디오를 처리할 수 있습니다.

이 가이드에서는 비디오 LM을 간략히 소개하고 Transformers로 추론에 사용하는 방법을 보여 줍니다.

먼저 비디오 LM에는 여러 유형이 있습니다.

- 파인튜닝에 사용하는 기본 모델
- 대화를 위해 채팅용으로 파인튜닝된 모델
- 지시용으로 파인튜닝된 모델

이 가이드는 인터리브된 데이터를 받을 수 있는 지시 튜닝된 모델 [llava-hf/llava-onevision-qwen2-0.5b-ov-hf](https://huggingface.co/llava-hf/llava-interleave-qwen-7b-hf)로 추론하는 데 중점을 둡니다. 하드웨어에서 7B 모델을 실행할 수 없다면 대신 [llava-interleave-qwen-0.5b-hf](https://huggingface.co/llava-hf/llava-interleave-qwen-0.5b-hf)를 사용해 보세요.

먼저 의존성을 설치하겠습니다.

```bash
pip install -q transformers accelerate flash_attn torchcodec
```

모델과 프로세서를 초기화합니다.

```python
from transformers import AutoProcessor, LlavaOnevisionForConditionalGeneration
import torch
model_id = "llava-hf/llava-onevision-qwen2-0.5b-ov-hf"

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"
processor = AutoProcessor.from_pretrained(model_id, device=device)

model = LlavaOnevisionForConditionalGeneration.from_pretrained(model_id, device_map="auto", dtype=torch.float16)
```

고양이가 나오는 두 개의 비디오로 추론합니다.


    [비디오](https://huggingface.co/spaces/merve/llava-interleave/resolve/main/cats_1.mp4)


    [비디오](https://huggingface.co/spaces/merve/llava-interleave/resolve/main/cats_2.mp4)


비디오는 이미지 프레임의 연속입니다. 하드웨어 제한에 따라 다운샘플링이 필요합니다. 다운샘플링한 프레임 수가 너무 적으면 예측의 품질이 낮아집니다.

비디오-텍스트-투-텍스트 모델에는 비디오 프로세서가 추상화되어 들어 있는 프로세서가 있습니다. 비디오 추론 관련 인수를 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.apply_chat_template) 함수에 전달할 수 있습니다.

!!! warning

    비디오 프로세서에 관한 자세한 내용은 [여기](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor)에서 알아볼 수 있습니다.


아래와 같이 URL로 비디오를 전달해 채팅 기록을 정의할 수 있습니다.

```python
messages = [
    {
        "role": "user",
        "content": [
            {"type": "video", "video": "https://huggingface.co/spaces/merve/llava-interleave/resolve/main/cats_1.mp4"},
            {"type": "text", "text": "Describe what is happening in this video."},
        ],
    }
]
```

메시지를 전달하고, `do_sample_frames`를 True로 설정하고, `num_frames`를 전달해 비디오를 전처리할 수 있습니다. 여기서는 10개의 프레임을 샘플링합니다.

```python
inputs = processor.apply_chat_template(
    messages,
    tokenize=True,
    add_generation_prompt=True,
    return_dict=True,
    return_tensors="pt",
    num_frames=10,
    do_sample_frames=True
)
inputs.to(model.device)
```

입력에는 토큰화된 텍스트의 `input_ids`, 10개 프레임의 `pixel_values_videos`, 그리고 어떤 토큰인지를 나타내는 `attention_mask`가 있습니다.

이제 전처리된 입력으로 추론하고 디코딩할 수 있습니다.

```python
generated_ids = model.generate(**inputs, max_new_tokens=128)
input_length = len(inputs["input_ids"][0])
output_text = processor.batch_decode(
    generated_ids[:, input_length:], skip_special_tokens=True, clean_up_tokenization_spaces=False
)
output_text = processor.batch_decode(
    generated_ids, skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print(output_text[0])

#"The video features a fluffy, long-haired cat with a mix of brown and white fur, lying on a beige carpeted floor. The cat's eyes are wide open, and its whiskers are prominently visible. The cat appears to be in a relaxed state, with its head slightly"
```

아래와 같이 채팅 템플릿에서 여러 비디오를 텍스트와 직접 인터리브할 수도 있습니다.

```python
messages = [
    {
        "role": "user",
        "content": [
            {"type": "text", "text": "Here's a video."},
            {"type": "video", "video": "https://huggingface.co/spaces/merve/llava-interleave/resolve/main/cats_1.mp4"},
            {"type": "text", "text": "Here's another video."},
            {"type": "video", "video": "https://huggingface.co/spaces/merve/llava-interleave/resolve/main/cats_2.mp4"},
            {"type": "text", "text": "Describe similarities in these videos."},
        ],
    }
]
```

추론은 앞의 예제와 같습니다.

```python
inputs = processor.apply_chat_template(
    messages,
    tokenize=True,
    add_generation_prompt=True,
    return_dict=True,
    return_tensors="pt",
    num_frames=100,
    do_sample_frames=True
)
inputs.to(model.device)

generated_ids = model.generate(**inputs, max_new_tokens=50)
input_length = len(inputs["input_ids"][0])
output_text = processor.batch_decode(
    generated_ids[:, input_length:], skip_special_tokens=True, clean_up_tokenization_spaces=False
)
print(output_text)
#['Both videos feature a cat with a similar appearance, characterized by a fluffy white coat with black markings, a pink nose, and a pink tongue. The cat\'s eyes are wide open, and it appears to be in a state of alertness or excitement. ']
```
