<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/processors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로세서

멀티모달 모델에는 둘 이상의 모달리티를 결합한 입력을 처리할 수 있는 전처리기가 필요합니다. 프로세서는 입력 모달리티에 따라 텍스트를 텐서 배열로, 이미지를 픽셀 값으로, 오디오를 올바른 샘플링 속도의 텐서 배열로 변환해야 합니다.

예를 들어 [PaliGemma](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/paligemma)는 [SigLIP](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/siglip) 이미지 프로세서와 [Llama](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama) 토크나이저를 사용하는 비전 언어 모델입니다. [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 클래스는 두 전처리기 유형을 감싸 멀티모달 모델에 하나의 통합된 프로세서 클래스를 제공합니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.from_pretrained)를 호출해 프로세서를 불러옵니다. 입력 유형을 프로세서에 전달하면 모델이 기대하는 입력인 입력 ID와 픽셀 값을 생성합니다.

```py
from transformers import AutoProcessor, PaliGemmaForConditionalGeneration
from PIL import Image
import requests

processor = AutoProcessor.from_pretrained("google/paligemma-3b-pt-224")

prompt = "answer en Where is the cat standing?"
url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/pipeline-cat-chonk.jpeg"
image = Image.open(requests.get(url, stream=True).raw)

inputs = processor(text=prompt, images=image, return_tensors="pt")
inputs
```

이 가이드에서는 프로세서 클래스와 멀티모달 입력을 전처리하는 방법을 설명합니다.

## 프로세서 클래스

모든 프로세서는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 클래스를 상속합니다. 이 클래스는 프로세서를 불러오고, 저장하고, Hub에 공유하는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.from_pretrained), [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.save_pretrained), [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.push_to_hub) 같은 메서드를 제공합니다.

프로세서를 불러오는 방법은 [`AutoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoProcessor)를 사용하는 방법과 모델별 프로세서 클래스를 사용하는 방법, 두 가지입니다.


=== "AutoProcessor"

    [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) API는 프로세서가 속한 특정 모델 클래스를 직접 지정하지 않고 프로세서를 불러오는 간단한 인터페이스를 제공합니다.

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoProcessor.from_pretrained)로 프로세서를 불러옵니다.

    ```py
    from transformers import AutoProcessor

    processor = AutoProcessor.from_pretrained("google/paligemma-3b-pt-224")
    ```

=== "model-specific processor"

    프로세서는 특정 사전 학습된 멀티모달 모델 클래스와도 연결되어 있습니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.from_pretrained)로 모델 클래스에서 프로세서를 직접 불러올 수 있습니다.

    ```py
    from transformers import WhisperProcessor

    processor = WhisperProcessor.from_pretrained("openai/whisper-tiny")
    ```

    두 전처리기 유형 `WhisperTokenizerFast`와 [`WhisperFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/whisper#transformers.WhisperFeatureExtractor)를 따로 불러올 수도 있습니다.

    ```py
    from transformers import WhisperTokenizerFast, WhisperFeatureExtractor, WhisperProcessor

    tokenizer = WhisperTokenizerFast.from_pretrained("openai/whisper-tiny")
    feature_extractor = WhisperFeatureExtractor.from_pretrained("openai/whisper-tiny")
    processor = WhisperProcessor(feature_extractor=feature_extractor, tokenizer=tokenizer)
    ```


## 프로세서 저장하고 불러오기

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.save_pretrained)는 프로세서의 설정을 하나의 `processor_config.json` 파일에 기록합니다. 토크나이저와 채팅 템플릿은 각자의 파일에 저장됩니다.

```py
from transformers import AutoProcessor

processor = AutoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf")
processor.save_pretrained("./llava-onevision")
```

```text
llava-onevision/
├── chat_template.jinja
├── processor_config.json
├── tokenizer.json
└── tokenizer_config.json
```

토크나이저를 제외한 모든 하위 프로세서는 `image_processor`, `video_processor`, `feature_extractor` 같은 어트리뷰트 이름 아래 `processor_config.json` 안에 중첩됩니다. `image_token`처럼 프로세서 자체에 속하는 설정은 최상위에 있습니다. 아래 예제는 줄인 것입니다.

```json
{
  "image_processor": {
    "image_processor_type": "LlavaOnevisionImageProcessor",
    "do_resize": true,
    "size": {"height": 384, "width": 384},
    "image_mean": [0.5, 0.5, 0.5]
  },
  "image_token": "<image>",
  "processor_class": "LlavaOnevisionProcessor",
  "video_processor": {
    "video_processor_type": "LlavaOnevisionVideoProcessor",
    "do_resize": true,
    "size": {"height": 384, "width": 384},
    "image_mean": [0.5, 0.5, 0.5]
  },
  "video_token": "<video>"
}
```

다른 파일은 별도로 저장됩니다.

- 토크나이저는 `tokenizer.json`과 `tokenizer_config.json` 같은 일반적인 파일을 기록합니다. 프로세서에 두 번째 토크나이저가 있으면 `decoder_tokenizer/`처럼 어트리뷰트 이름을 딴 하위 폴더에 저장됩니다.
- 채팅 템플릿은 `chat_template.jinja`에 저장됩니다. 프로세서에 채팅 템플릿이 여러 개 있으면 `default` 템플릿은 `chat_template.jinja`에, 나머지는 `chat_templates/` 폴더에 저장됩니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.from_pretrained)로 프로세서를 불러오면 각 하위 프로세서는 먼저 `processor_config.json`에서 중첩된 키를 찾습니다. 키가 없으면 독립된 파일로 대체합니다. 이미지 프로세서와 특징 추출기는 `preprocessor_config.json`을 읽고, 비디오 프로세서는 `video_preprocessor_config.json`을 읽은 다음 `preprocessor_config.json`을 읽습니다. 각 하위 프로세서를 자체 파일에 저장한 오래된 체크포인트도 이 방식으로 계속 불러올 수 있습니다.

!!! note

    중첩된 설정은 독립된 파일보다 우선합니다. 체크포인트에 둘 다 있으면 `preprocessor_config.json`이나 `video_preprocessor_config.json`을 편집해도 효과가 없습니다. 대신 `processor_config.json`의 중첩된 항목을 편집하세요.


## 전처리

프로세서는 멀티모달 입력을 Transformers가 기대하는 형식으로 전처리합니다. 프로세서가 처리할 수 있는 입력 모달리티 조합에는 텍스트와 오디오, 텍스트와 이미지 등이 있습니다.

자동 음성 인식(ASR) 작업에는 텍스트와 오디오 입력을 처리할 수 있는 프로세서가 필요합니다. 데이터세트를 불러와 `audio`와 `text` 열을 살펴보세요(필요하지 않은 다른 열은 제거해도 됨).

```py
from datasets import load_dataset

dataset = load_dataset("keithito/lj_speech", split="train")
dataset = dataset.map(remove_columns=["file", "id", "normalized_text"])
dataset[0]["audio"]
{'array': array([-7.3242188e-04, -7.6293945e-04, -6.4086914e-04, ...,
         7.3242188e-04,  2.1362305e-04,  6.1035156e-05], dtype=float32),
 'path': '/root/.cache/huggingface/datasets/downloads/extracted/917ece08c95cf0c4115e45294e3cd0dee724a1165b7fc11798369308a465bd26/LJSpeech-1.1/wavs/LJ001-0001.wav',
 'sampling_rate': 22050}

dataset[0]["text"]
'Printing, in the only sense with which we are at present concerned, differs from most if not from all the arts and crafts represented in the Exhibition'
```

사전 학습된 모델에 필요한 샘플링 속도에 맞게 샘플링 속도를 리샘플링하는 것을 잊지 마세요.

```py
from datasets import Audio

dataset = dataset.cast_column("audio", Audio(sampling_rate=16000))
```

프로세서를 불러와 오디오 `array`와 `text` 열을 전달합니다.

```py
from transformers import AutoProcessor

processor = AutoProcessor.from_pretrained("openai/whisper-tiny")

def prepare_dataset(example):
    audio = example["audio"]
    example.update(processor(audio=audio["array"], text=example["text"], sampling_rate=16000))
    return example
```

`prepare_dataset` 함수를 적용해 데이터세트를 전처리합니다. 프로세서는 `audio` 열에 대해 `input_features`를, 텍스트 열에 대해 `labels`를 반환합니다.

```py
prepare_dataset(dataset[0])
```
