<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/multimodal_processing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티모달 프로세서

프로세서는 토크나이저를 이미지 프로세서, 비디오 프로세서, 특징 추출기 같은 하나 이상의 모달리티 프로세서와 결합합니다. 각 입력을 알맞은 구성 요소로 보내고 출력을 하나의 딕셔너리로 병합하는 단일 `__call__` 메서드를 제공합니다.

일부 멀티모달 모델은 텍스트에 이미지, 비디오, 오디오를 끼워 넣습니다. 이런 모델에서 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)은 `<image>`, `<video>`, `<audio>` 같은 자리 표시자 토큰을 모델이 기대하는 토큰 패턴으로 바꿀 수 있습니다.


## 새 프로세서 추가하기

`src/transformers/models/<model>/processing_<my_model_name>.py`를 만들고 `ProcessorMixin`을 서브클래싱해 프로세서 클래스를 정의합니다. 기본값이 있는 `TypedDict` 객체를 정의하고 `cls.valid_processor_kwargs`로 할당해야 합니다.

```python
from ...processing_utils import ProcessorMixin

class MyModelProcessor(ProcessorMixin):

    def __init__(self, image_processor, tokenizer, chat_template=None, **kwargs):
        self.image_token = tokenizer.image_token
        self.image_token_id = tokenizer.image_token_id
        super().__init__(
            image_processor=image_processor,
            tokenizer=tokenizer,
            chat_template=chat_template,
            **kwargs,
        )
```

필요하면 `replace_<modality>_token`을 구현합니다. 이 메서드는 하위 프로세서의 전체 출력 딕셔너리와 현재 입력의 인덱스를 받아 그 입력에 해당하는 확장된 대체 문자열을 반환합니다. 대체 문자열은 모델이 입력 시퀀스에서 기대하는 내용입니다.

모델이 자리 표시자 반복을 전혀 사용하지 않으면(`image_token`이 정의되지 않음) 이 메서드를 재정의할 필요가 없습니다. `self.image_token`을 설정하지 않으면 기본 클래스가 대체를 완전히 건너뜁니다.

```python
def replace_image_token(self, image_inputs: dict, image_idx: int) -> str:
    num_crops = image_inputs["num_crops"][image_idx]
    return f"{self.boi_token}{self.image_token * self.num_image_tokens * num_crops}{self.eoi_token}"
```


선택적으로 `prepare_inputs_layout`과 `validate_inputs` 메서드를 재정의합니다. 이미지를 중첩 리스트로 재배열하는 것처럼 처리를 시작하기 전에 모델이 특정 입력 구조를 요구하거나, 공통 검사 외에 모델별 검증이 필요한 경우에 해당합니다.

```python
def prepare_inputs_layout(self, images=None, text=None, videos=None, audio=None, **kwargs):
    # Call `super()` to apply common preparation steps first 
    images, text, videos, audio = super().prepare_inputs_layout(images, text, videos, audio)
    if images is not None:
        images = make_nested_list_of_images(images)
    return images, text, videos, audio

def validate_inputs(self, images=None, text=None, videos=None, audio=None, **kwargs):
    super().validate_inputs(images=images, text=text, **kwargs)
    if text is not None and images is not None:
        n_tokens = [s.count(self.image_token) for s in text]
        n_images = [len(img_list) for img_list in images]
        if n_tokens != n_images:
            raise ValueError(
                f"Number of {self.image_token} tokens in text {n_tokens} does not match "
                f"number of images {n_images}."
            )
```

!!! tip

    [`Gemma4Processor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma4#transformers.Gemma4Processor)와 [`Qwen2VLProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/qwen2_vl#transformers.Qwen2VLProcessor)를 참고하세요.


### 사용자 정의 인수 추가하기

프로세서에 사용자 정의 인수를 추가하는 방법은 세 가지입니다.

| 추가할 위치 | 용도 | 기본값 | 실행 시 설정 가능 | 예 |
|---|---|---|---|---|
| `__init__` | 설정에 저장되는 항목(모델 프로퍼티) | 일반적으로 기본값이 있음 | 아니요 | [`Gemma3Processor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gemma3#transformers.Gemma3Processor)의 `image_seq_length` |
| `__call__` | 실행 시에만 알 수 있는 입력 | 기본값 없음 또는 `None` | 예 | `images`, `labels`, `suffix` 등 |
| 사용자 정의 `MyModelProcessingKwargs` 클래스 | 실행 시 설정할 수 있는 항목 | 프로세서 클래스 어트리뷰트로 설정 | 예 | [`MiniCPMV4_7Processor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/minicpmv4_7#transformers.MiniCPMV4_7Processor)의 `use_image_id` |

기본값이 있을 수 있는 실행 시 인수는 사용자 정의 `MyModelProcessingKwargs`에 추가해야 하며 `**kwargs`의 일부로 `__call__`에 전달됩니다. 이 값의 기본값은 프로세서 클래스 어트리뷰트로 설정할 수 있습니다. 토크나이저나 이미지 프로세서 같은 모달리티별 프로세서의 기본값도 같은 방식으로 정의할 수 있습니다. 모달리티별 프로세서에는 각 클래스에 이미 기본값이 정의되어 있으므로 보통은 필요하지 않습니다. 프로세서가 모달리티별 프로세서 설정을 재정의해야 할 때만 이 옵션을 사용하세요. 물론 실행 시 `__call__`에 전달한 인수는 항상 모든 기본값보다 우선합니다.

```python
from ...processing_utils import ProcessingKwargs, ProcessorMixin, Unpack

class MyModelProcessorKwargs(ProcessingKwargs, total=False):
    """
    use_image_id (`bool`, defaults to `False`):
        Whether to prepend an image-id tag (``<image_id>N</image_id>``) before
        each image placeholder.
    """
    use_image_id: bool


class MyModelProcessor(ProcessorMixin):
    valid_processor_kwargs = MyModelProcessorKwargs
    use_image_id = False

    text_kwargs = {"padding": True}   # default passed to tokenizer

    def __init__(self, image_processor=None, tokenizer=None, chat_template=None, image_seq_length: int = 256, **kwargs):
        super().__init__(image_processor, tokenizer, chat_template=chat_template, **kwargs)
        self.image_seq_length = image_seq_length

    @auto_docstring
    def __call__(
        self,
        images: ImageInput | None = None,
        text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
        suffix: str | None = None,
        **kwargs: Unpack[MyModelProcessorKwargs],
    ):
        images, text, videos, audio = self.prepare_inputs_layout(images=images, text=text, **kwargs)
        self.validate_inputs(images=images, text=text, **kwargs)

        merged_kwargs = self._merge_kwargs(tokenizer_init_kwargs=self.tokenizer.init_kwargs, **kwargs)

        merged_kwargs["use_image_id"] # is `False` as default from class attribute is added by _merge_kwargs
        merged_kwargs["text_kwargs"]["padding"] # is `True`
```


## 테스트

모든 멀티모달 프로세서에는 `ProcessorTesterMixin`을 상속하는 테스트 클래스가 있어야 합니다. 이 믹스인은 토큰화, 이미지 처리, 배치 처리, 왕복 인코딩을 다루는 표준 테스트 모음을 제공합니다.

```python
# tests/models/my_model_name/test_processor_<my_model_name>.py

from transformers.testing_utils import require_vision
from transformers.utils import is_vision_available
from ...test_processing_common import ProcessorTesterMixin

if is_vision_available():
    from transformers import MyModelProcessor

@require_vision
class MyModelProcessorTest(ProcessorTesterMixin, unittest.TestCase):
    processor_class = MyModelProcessor

    def get_processor(self):
        return MyModelProcessor.from_pretrained("hf-internal-testing/my-model-test")
```
