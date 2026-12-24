<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/auto_docstring | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 독스트링 자동 생성

`@auto_docstring` 데코레이터는 모델 클래스와 메서드에 일관된 독스트링을 생성합니다. 표준 인수 설명을 자동으로 가져오므로 새 인수나 사용자 지정 인수의 문서만 작성하면 됩니다. [새 모델을 추가](modular_transformers.md)할 때 상용구는 건너뛰고 새로운 것에 집중하세요.

## @auto_docstring

`modular_model.py` 파일(이전 모델은 `modeling_model.py`)에서 데코레이터를 임포트하세요.

```python
from ...utils import auto_docstring
```

모델이 모듈식 파일에서 라이브러리의 다른 모델을 상속하면 `@auto_docstring`은 이미 부모에 적용되어 있습니다. `make fix-repo`가 생성된 `modeling_model.py` 파일에 이를 복사해 줍니다. 동작을 사용자 지정할 때만(독립 모델, 사용자 지정 소개, 재정의된 인수) 데코레이터를 명시적으로 적용하세요.

!!! warning

    모듈식 파일에서 데코레이터를 재정의할 때는 부모 함수나 클래스의 데코레이터를 **모두** 포함하세요. 일부만 재정의하면 나머지는 생성된 모델링 파일에 나타나지 않습니다.


데코레이터는 다음과 같은 선택적 인수를 받습니다.

| 인수 | 설명 |
|---|---|
| `custom_intro` | Args 섹션 앞에 삽입되는 클래스 또는 메서드의 설명입니다. `ForCausalLM`이나 `ForTokenClassification` 같은 [인식되는 접미사](#how-it-works)로 끝나지 않는 클래스에는 필수입니다. |
| `custom_args` | 특정 매개변수의 독스트링 텍스트입니다. 모델링 파일의 여러 곳에 같은 사용자 지정 인수가 나타날 때 유용합니다. |
| `checkpoint` | 사용 예제를 생성하는 데 쓰는 모델 체크포인트 식별자(`"org/my-model"`)입니다. 설정 클래스에서 자동으로 추론한 체크포인트를 재정의합니다. 보통 설정 클래스에 지정합니다. |

## 사용법

`@auto_docstring`의 동작 방식은 데코레이터를 붙이는 대상에 따라 다릅니다. 모델 클래스는 `__init__`에서 매개변수 문서를 가져오고, 설정 클래스는 클래스 수준 어노테이션에서 가져오고, 프로세서 클래스는 구성 요소에서 소개를 자동 생성하고, `forward` 같은 메서드에는 반환 타입과 사용 예제가 추가됩니다.

### 모델 클래스

클래스 정의 바로 위에 `@auto_docstring`을 두세요. 데코레이터는 `__init__` 메서드의 시그니처와 독스트링에서 매개변수 설명을 도출합니다.

```python
from transformers.modeling_utils import PreTrainedModel
from ...utils import auto_docstring

@auto_docstring
class MyAwesomeModel(PreTrainedModel):
    def __init__(self, config, custom_parameter: int = 10, another_custom_arg: str = "default"):
        r"""
        custom_parameter (`int`, *optional*, defaults to 10):
            Description of the custom_parameter for MyAwesomeModel.
        another_custom_arg (`str`, *optional*, defaults to "default"):
            Documentation for another unique argument.
        """
        super().__init__(config)
        self.custom_parameter = custom_parameter
        self.another_custom_arg = another_custom_arg
        # ... rest of your init

    # ... other methods
```

더 세밀하게 제어하려면 `custom_intro`와 `custom_args`를 전달하세요. 사용자 지정 인수는 `custom_args`나 `__init__` 독스트링에 넣을 수 있습니다. 같은 인수가 여러 메서드에서 반복되면 `custom_args`를 사용하세요.

```python
@auto_docstring(
    custom_intro="""This model performs specific synergistic operations.
    It builds upon the standard Transformer architecture with unique modifications.""",
    custom_args="""
    custom_parameter (`type`, *optional*, defaults to `default_value`):
        A concise description for custom_parameter if not defined or overriding the description in `auto_docstring.py`.
    internal_helper_arg (`type`, *optional*, defaults to `default_value`):
        A concise description for internal_helper_arg if not defined or overriding the description in `auto_docstring.py`.
    """
)
class MySpecialModel(PreTrainedModel):
    def __init__(self, config: ConfigType, custom_parameter: "type" = "default_value", internal_helper_arg=None):
        # ...
```

[`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)을 상속하는 클래스에도 `@auto_docstring`을 적용하세요.

```python
@auto_docstring(
    custom_intro="""
    Custom model outputs with additional fields.
    """
)
@dataclass
class MyModelOutput(ImageClassifierOutput):
    r"""
    loss (`torch.Tensor`, *optional*):
        The loss of the model.
    custom_field (`torch.Tensor` of shape `(batch_size, hidden_size)`, *optional*):
        A custom output field specific to this model.
    """

    # Standard fields (hidden_states, logits, attentions, etc.) are documented automatically when
    # the description matches the standard text. Loss typically varies per model, so document it above.
    loss: Optional[torch.Tensor] = None
    logits: Optional[torch.Tensor] = None
    hidden_states: Optional[tuple[torch.Tensor, ...]] = None
    attentions: Optional[tuple[torch.Tensor, ...]] = None
    # Custom fields need to be documented in the docstring above
    custom_field: Optional[torch.Tensor] = None
```

### 설정 클래스

[`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig) 서브클래스 바로 위에 `@strict` 데코레이터와 함께 `@auto_docstring`을 두세요. `@strict`는 런타임 타입 검증을 추가하고 클래스를 검증되는 데이터클래스로 바꿉니다. 설정 매개변수는 (`__init__` 인수가 아니라) *클래스 수준 어노테이션*이며, `@auto_docstring`은 클래스 본문에서 이를 읽어 문서를 생성합니다.

`ConfigArgs`는 `vocab_size`, `hidden_size`, `num_hidden_layers` 같은 표준 매개변수를 제공하므로, 동작이 다르지 않으면 설명이 필요하지 않습니다. [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)의 기본 매개변수는 자동으로 제외됩니다. `checkpoint` 인수는 사용 예제를 생성합니다.

````python
from huggingface_hub.dataclasses import strict
from ...configuration_utils import PreTrainedConfig
from ...utils import auto_docstring

@strict
@auto_docstring(checkpoint="org/my-model-checkpoint")
class MyModelConfig(PreTrainedConfig):
    r"""
    custom_param (`int`, *optional*, defaults to 64):
        Description of a parameter specific to this model.
    another_param (`str`, *optional*, defaults to `"gelu"`):
        Description of another model-specific parameter.

    ```python
    from transformers import MyModelConfig, MyModel

    configuration = MyModelConfig()
    model = MyModel(configuration)
    configuration = model.config
    ```
    """

    model_type = "my_model"

    # Standard params (vocab_size, hidden_size, etc.) are auto-documented from ConfigArgs.
    vocab_size: int = 32000
    hidden_size: int = 768
    num_hidden_layers: int = 12
    # Model-specific params must be documented in the class docstring above.
    custom_param: int = 64
    another_param: str = "gelu"
````

### 프로세서 클래스

멀티모달 프로세서([`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 서브클래스, `processing_*.py`)는 항상 인수 없는 `@auto_docstring`을 사용합니다. 클래스 소개는 자동으로 생성됩니다. `ProcessorArgs`가 이미 다루지 않는 `__init__` 매개변수만 문서화하세요(`image_processor`, `tokenizer`, `chat_template` 등은 이미 다룸).

모든 매개변수가 표준이면 독스트링을 생략하세요. `__call__`에도 `@auto_docstring` 데코레이터를 붙이세요. 본문 독스트링에는 `Returns:` 섹션과 모델별 추가 호출 인수만 넣습니다. `return_tensors`는 자동으로 추가됩니다.

```python
from ...processing_utils import ProcessorMixin, ProcessingKwargs, Unpack
from ...utils import auto_docstring

class MyModelProcessorKwargs(ProcessingKwargs, total=False):
    """
    custom_call_kwarg (`bool`, *optional*, defaults to `False`):
        A parameter with a default that can passed to __call__ which is not
        covered by the standard processor arguments (including each modality).
    """
    custom_call_kwarg: bool

@auto_docstring
class MyModelProcessor(ProcessorMixin):
    valid_processor_kwargs = MyModelProcessorKwargs
    custom_call_kwarg = False

    def __init__(self, image_processor=None, tokenizer=None, custom_param: int = 4, **kwargs):
        r"""
        custom_param (`int`, *optional*, defaults to 4):
            A parameter specific to this processor not covered by the standard ProcessorArgs.
        """
        super().__init__(image_processor, tokenizer)
        self.custom_param = custom_param

    @auto_docstring
    def __call__(self, images=None, text=None, **kwargs: Unpack[MyModelProcessorKwargs]):
        r"""
        Returns:
            [`BatchFeature`]: A [`BatchFeature`] with the following fields:

            - **input_ids** -- Token ids to be fed to the model.
            - **pixel_values** -- Pixel values to be fed to the model.
        """
        # ...
```

#### 이미지와 비디오 프로세서

이미지와 비디오 프로세서(`BaseImageProcessor` 서브클래스, `image_processing_*.py`)는 두 가지 패턴 중 하나를 따릅니다.

프로세서에 모델별 매개변수가 있으면 해당 매개변수의 독스트링과 함께 `XxxImageProcessorKwargs(ImagesKwargs, total=False)` TypedDict를 정의하고, 클래스에 `valid_kwargs`를 설정하고, 인수 없는 `@auto_docstring`을 사용하세요. `__init__`에는 독스트링이 없습니다.

```python
class MyModelImageProcessorKwargs(ImagesKwargs, total=False):
    r"""
    custom_threshold (`float`, *optional*, defaults to `self.custom_threshold`):
        A parameter specific to this image processor.
    """
    custom_threshold: float | None

@auto_docstring
class MyModelImageProcessor(TorchvisionBackend):
    valid_kwargs = MyModelImageProcessorKwargs
    custom_threshold: float = 0.5

    def __init__(self, **kwargs: Unpack[MyModelImageProcessorKwargs]):
        super().__init__(**kwargs)
```

클래스가 사용자 지정 kwargs 없이 표준 클래스 수준 어트리뷰트(`size`, `resample`, `image_mean` 등)만 설정하면 대신 `@auto_docstring(custom_intro="Constructs a MyModel image processor.")`을 사용하세요.

```python
@auto_docstring(custom_intro="Constructs a MyModel image processor.")
class MyModelImageProcessor(TorchvisionBackend):
    resample = PILImageResampling.BICUBIC
    image_mean = IMAGENET_STANDARD_MEAN
    image_std = IMAGENET_STANDARD_STD
    size = {"height": 224, "width": 224}
```

`preprocess`를 재정의할 때는 `@auto_docstring` 데코레이터를 붙이고 `ImageProcessorArgs`에 없는 인수만 문서화하세요. 표준 인수와 `return_tensors`는 자동으로 포함됩니다.

### 함수

함수 정의 바로 위에 `@auto_docstring`을 두세요. 데코레이터는 함수 시그니처에서 매개변수 설명을 도출합니다.

데코레이터는 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 클래스의 독스트링에서 반환값 텍스트를 생성합니다.

```python
class MyModel(PreTrainedModel):
    # ...
    @auto_docstring
    def forward(
        self,
        input_ids: Optional[torch.Tensor] = None,
        attention_mask: Optional[torch.Tensor] = None,
        new_custom_argument: Optional[torch.Tensor] = None,
        # ... other arguments
    ) -> Union[Tuple, ModelOutput]:
        r"""
        new_custom_argument (`torch.Tensor`, *optional*):
            Description of this new custom argument and its expected shape or type.
        """
        # ...
```

더 세밀하게 제어하려면 `custom_intro`와 `custom_args`를 전달하세요. 같은 매개변수가 여러 메서드에 나타나면 `custom_args`를 사용해 공유 인수 문서를 한 번만 정의하세요.

```python
MODEL_COMMON_CUSTOM_ARGS = r"""
    common_arg_1 (`torch.Tensor`, *optional*, defaults to `default_value`):
        Description of common_arg_1
    common_arg_2 (`torch.Tensor`, *optional*, defaults to `default_value`):
        Description of common_arg_2
"""

class MyModel(PreTrainedModel):
    # ...
    @auto_docstring(
        custom_intro="""This is a custom introduction for the function.""",
        custom_args=MODEL_COMMON_CUSTOM_ARGS
    )
    def forward(self, input_ids=None, common_arg_1=None, common_arg_2=None) -> ModelOutput:
        r"""method-specific args go here"""
        # ...
```

자동 생성된 버전을 재정의하려면 독스트링에 `Returns`와 `Examples` 섹션을 직접 작성하세요.

```python
    def forward(self, input_ids=None) -> torch.Tensor:
        r"""
        Returns:
            `torch.Tensor`: A custom Returns section for non-ModelOutput return types.

        Example:

        ```python
        model = MyModel.from_pretrained("org/my-model")
        output = model(input_ids)
        ```
        """

        # ...

```

### Documenting arguments

Follow these rules when documenting different argument types.

- `auto_docstring.py` defines standard arguments (`input_ids`, `attention_mask`, `pixel_values`, etc.) and includes them automatically. Don't redefine them locally unless the argument behaves differently in your model.

    If a standard argument behaves differently in your model, override it locally in a `r""" """` block. The local definition takes priority. The `labels` argument, for instance, is commonly customized per model and often needs an override.

- Standard config arguments (`vocab_size`, `hidden_size`, `num_hidden_layers`, etc.) follow the same principle but come from [`ConfigArgs`]. Standard processor arguments (`image_processor`, `tokenizer`, `do_resize`, `return_tensors`, etc.) come from [`ProcessorArgs`] and [`ImageProcessorArgs`]. Only document a parameter if it is model-specific or behaves differently from the standard description.

- Document new or custom arguments in an `r""" """` block. Place them after the signature for functions, in the `__init__` docstring for model or processor classes, in the class body docstring for config classes, or in the `XxxImageProcessorKwargs` TypedDict body for image processors.

    ```py
    argument_name (`type`, *optional*, defaults to `X`):
        Description of the argument.
        Explain its purpose, expected shape/type if complex, and default behavior.
        This can span multiple lines.
    ```

* `type`을 백틱으로 감싸 포함하세요.
* 인수가 필수가 아니거나 기본값이 있으면 *optional*을 추가하세요.
* 기본값이 있으면 "defaults to X"를 추가하세요. 기본값이 `None`이면 "defaults to `None`"을 추가할 필요가 없습니다.
* 같은 인수가 여러 메서드에서 반복되면 같은 블록을 `custom_args`에 전달하세요([위의 함수 예제](#functions) 참고).

- 데코레이터는 함수 시그니처에서 타입을 자동으로 추출합니다. 매개변수에 타입 어노테이션이 있으면 독스트링 형식 문자열에 타입을 반복할 필요가 없습니다. 둘 다 있으면 시그니처의 타입이 우선합니다. 독스트링의 타입은 어노테이션이 없는 매개변수의 폴백 역할을 합니다.

## 독스트링 검사하기

풀 리퀘스트를 열면 유틸리티 스크립트가 독스트링을 검증합니다. CI는 스크립트를 실행하고 다음을 검사합니다.

!!! tip

    출력에 `[ERROR]`가 보이면 매개변수의 설명을 독스트링이나 `auto_docstring.py`의 적절한 Args 클래스에 추가하세요.


* 관련 모델 클래스와 공개 메서드에 `@auto_docstring`이 적용되었는지 검사합니다.
* 인수의 완전성과 일관성을 검증합니다. 문서화된 인수는 시그니처에 있어야 하고 타입과 기본값이 일치해야 합니다. 로컬 설명이 없는 알 수 없는 인수는 표시됩니다.
* `<fill_type>`과 `<fill_docstring>` 같은 미완성 자리표시자를 표시합니다.
* 독스트링이 예상되는 서식 스타일을 따르는지 검증합니다.

커밋하기 전에 로컬에서 검사를 실행하세요.

```bash
make fix-repo
```

`make fix-repo`는 다른 여러 검사도 실행합니다. 독스트링과 자동 독스트링 검사만 실행하려면 아래 명령을 사용하세요.

```bash
# to only check files included in the diff without fixing them
python utils/check_docstrings.py
# to fix and overwrite the files in the diff
# python utils/check_docstrings.py --fix_and_overwrite
# to fix and overwrite all files
# python utils/check_docstrings.py --fix_and_overwrite --check_all
```

## 빠른 참조 체크리스트

| 할 일 | 하지 말 일 |
|---|---|
| 모델, 설정, 프로세서 클래스와 그 주요 메서드(`forward`, `__call__`, `preprocess`)에 `@auto_docstring`을 적용하세요. | 자동으로 이어지므로 모듈식 파일의 상속된 모델에 `@auto_docstring`을 추가하지 마세요. |
| 새 인수나 모델별 인수만 문서화하세요. | 기본 설명과 동일하게 동작하는 표준 인수(`input_ids`, `attention_mask`, `vocab_size` 등)를 다시 정의하지 마세요. |
| 설정 매개변수는 클래스 수준 어노테이션으로 클래스 본문 독스트링에 넣으세요. | 설정 매개변수를 `__init__`에 넣지 마세요. |
| 이미지 프로세서 매개변수는 `XxxImageProcessorKwargs` TypedDict에 넣으세요. | 이미지 프로세서 매개변수를 `__init__`에 넣지 마세요. |
| 커밋하기 전에 `python utils/check_docstrings.py --fix_and_overwrite`를 실행하세요. | 매개변수가 문서화되지 않았다는 뜻이므로 `[ERROR]` 출력을 무시하지 마세요. |

## 동작 방식

`@auto_docstring` 데코레이터는 다음 단계를 거쳐 독스트링을 생성합니다.

1. 데코레이터는 시그니처를 검사해 데코레이터가 붙은 클래스의 `__init__`이나 데코레이터가 붙은 함수에서 인수, 타입, 기본값을 읽습니다. 설정 클래스의 경우 상속 체인을 따라 올라가며 클래스 수준 어노테이션을 순회하고, 기본 클래스 필드를 제외하기 위해 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig) 앞에서 멈춥니다.

     `self`, `kwargs`, `args`, `deprecated_arguments`, `_`가 앞에 붙은 이름 같은 매개변수는 자동으로 걸러 냅니다. 일부 비공개 매개변수는 대응하는 공개 이름으로 바뀝니다(백본 모델에서 `_out_features` → `out_features`).

2. 공통 인수 설명은 `auto_docstring.py`에서 가져옵니다. `ModelArgs`(모델 입력), `ModelOutputArgs`(`hidden_states` 같은 출력 필드), `ImageProcessorArgs`(이미지 전처리), `ProcessorArgs`(멀티모달 프로세서 구성 요소), `ConfigArgs`(설정 하이퍼파라미터)입니다.

3. 각 매개변수의 설명은 다음 우선순위를 따릅니다.

    - 직접 작성한 독스트링(`r""" """` 블록 또는 `custom_args`)이 우선합니다.
    - 미리 정의된 소스 딕셔너리(`ModelArgs`, `ModelForArgs`, `ConfigArgs`, `ImageProcessorArgs`, `ProcessorArgs`, `ModelOutputArgs`)가 폴백입니다.
    - 어느 쪽에도 설명이 없으면 빌드 출력에서 매개변수가 `[ERROR]`로 표시됩니다.

4. `ModelForCausalLM`처럼 표준 이름을 가진 모델 클래스나 파이프라인에 매핑되는 클래스의 경우 `@auto_docstring`이 소개를 생성합니다. 멀티모달 프로세서의 경우 소개에 클래스가 감싸는 구성 요소(토크나이저, 이미지 프로세서 등)가 나열됩니다. 전체 목록은 [ClassDocstring](https://github.com/huggingface/transformers/blob/main/src/transformers/utils/auto_docstring.py#L2437)을 참고하세요.

     클래스 이름이 `ClassDocstring`에 없으면 `custom_intro`를 설정하세요.

5. 미리 정의된 독스트링은 `{processor_class}`, `{image_processor_class}`, `{config_class}`처럼 Transformers의 [auto_modules](https://github.com/huggingface/transformers/tree/main/src/transformers/models/auto)에 있는 동적 값을 참조할 수 있습니다. 자리표시자는 자동으로 결정됩니다.

6. 데코레이터는 모델의 작업이나 파이프라인 호환성에 따라 사용 예제를 고릅니다. 예제가 실제 모델 ID를 사용하도록 설정 클래스에서 체크포인트 메타데이터를 읽습니다. `checkpoint` 인수는 설정 클래스의 독스트링에서 추론한 체크포인트를 재정의합니다. 설정 클래스에서, 또는 체크포인트 추론이 실패할 때 `checkpoint`를 설정하세요. `"Config not found for <model_name>"` 같은 오류가 보이면 `auto_docstring.py`의 `HARDCODED_CONFIG_FOR_MODELS`에 항목을 추가하세요.

7. `forward` 같은 메서드의 경우 데코레이터는 메서드의 반환 타입에서 `Returns` 섹션을 작성합니다. 반환 타입이 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 서브클래스이면 `@auto_docstring`은 그 클래스의 독스트링에서 필드 설명을 가져옵니다. 함수 독스트링의 사용자 지정 `Returns` 블록이 우선합니다.

8. `UNROLL_KWARGS_METHODS`에 있는 메서드와 `UNROLL_KWARGS_CLASSES`에 있는 클래스의 경우, 데코레이터는 `Unpack[KwargsTypedDict]`로 타입이 지정된 `**kwargs`를 펼칩니다. `TypedDict`의 각 키가 문서화된 매개변수가 됩니다.

     같은 방식의 펼치기가 [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)와 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin) 서브클래스의 `__call__`과 `preprocess` 메서드에도 적용됩니다. 일반 기본 타입(`TextKwargs`, `ImagesKwargs`, `VideosKwargs`, `AudioKwargs`)은 건너뜁니다. 모델별 서브클래스만 펼칩니다.
