<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/import_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 임포트 유틸리티

이 페이지에서는 객체를 지연 방식으로 빠르게 임포트할 수 있게 하는 transformers 유틸리티를 살펴봅니다. 의존성을 최소화하려고 노력하지만, 일부 모델에는 피할 수 없는 특정 의존성 요구 사항이 있습니다. 다른 모델을 사용하려는 모든 `transformers` 사용자가 이런 의존성을 설치해야 하는 상황을 원하지 않으므로, 이를 필수 의존성이 아닌 소프트 의존성으로 표시합니다.

transformers 툴킷은 특정 의존성이 있는 모델을 임포트할 때 오류가 나도록 만들어지지 않았습니다. 대신 의존성이 없는 객체는 메서드를 호출할 때 오류가 납니다. 예를 들어 `torchvision`이 설치되어 있지 않으면 빠른 이미지 프로세서를 사용할 수 없습니다.

이 객체는 여전히 임포트할 수 있습니다.

```python
>>> from transformers import DetrImageProcessor
>>> print(DetrImageProcessor)
<class 'transformers.models.detr.image_processing_detr.DetrImageProcessor'>
```

하지만 이 객체의 메서드는 호출될 때 선택적 의존성을 확인합니다. 예를 들어 `torchvision`을 사용할 수 없으면 이 호출은 `ImportError`를 발생시킵니다.

```python
>>> DetrImageProcessor.from_pretrained("facebook/detr-resnet-50")  # doctest: +SKIP
ImportError:
DetrImageProcessor requires the Torchvision library but it was not found in your environment. Check out the instructions on the
installation page: https://pytorch.org/get-started/locally/ and follow the ones that match your environment.
Please note that you may need to restart your runtime after installation.
```

특정 객체의 의존성을 지정하는 방법을 살펴보겠습니다.

## 객체 의존성 지정하기

### 파일 이름 기반

주어진 파일 이름에 있는 모든 객체는 그 파일 이름과 연결된 도구에 대한 의존성을 자동으로 가집니다.

**PyTorch**: `modeling_`으로 시작하는 모든 파일은 PyTorch 의존성을 자동으로 가집니다.

**Tokenizers**: `tokenization_`으로 시작하고 `_fast`로 끝나는 모든 파일은 `tokenizers` 의존성을 자동으로 가집니다.

**Vision**: `image_processing_`으로 시작하는 모든 파일은 `vision` 의존성 그룹에 대한 의존성을 자동으로 가집니다. 이 글을 쓰는 시점에 이 그룹에는 `pillow` 의존성만 들어 있습니다.

**Vision + Torch + Torchvision**: `image_processing_`으로 시작하고 `_fast`로 끝나는 모든 파일은 `vision`, `torch`, `torchvision`에 대한 의존성을 자동으로 가집니다.

이 자동 의존성은 모두 아래에서 자세히 설명하는 명시적 의존성에 더해집니다.

### 명시적 객체 의존성

주어진 객체의 의존성을 명시적으로 지정하는 데 사용하는 `requires`라는 메서드를 추가했습니다. 예를 들어 `Trainer` 클래스에는 `torch`와 `accelerate`라는 필수 의존성이 두 가지 있습니다. 이 필수 의존성은 다음과 같이 지정합니다.

```python
from .utils.import_utils import requires

@requires(backends=("torch", "accelerate"))
class Trainer:
    ...
```

여기에 추가할 수 있는 백엔드는 `import_utils.py` 모듈에서 사용할 수 있는 모든 백엔드입니다.

또한 각 백엔드에 특정 버전을 지정할 수 있습니다. 예를 들어 `Trainer` 클래스에 torch>=2.6 요구 사항을 지정하는 방법은 다음과 같습니다.

```python
from .utils.import_utils import requires

@requires(backends=("torch>=2.6", "accelerate"))
class Trainer:
    ...
```

다음 연산자를 지정할 수 있습니다: `==`, `>`, `>=`, `<`, `<=`, `!=`.

## 메서드


### `transformers.utils.import_utils.define_import_structure` {#transformers.utils.import_utils.define_import_structure}

```python
transformers.utils.import_utils.define_import_structure(
    module_path: str,
    prefix: str | None = None,
) -> IMPORT_STRUCTURE_T
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/import_utils.py#L3519)

이 메서드는 module_path를 입력으로 받아 _LazyModule이 처리할 수 있는 임포트 구조를 만듭니다.

다음은 src.transformers.models 수준에서 출력되는 임포트 구조의 예입니다.

{ frozenset({'tokenizers'}): { 'albert.tokenization_albert_fast': {'AlbertTokenizer'} }, frozenset(): { 'albert.configuration_albert': {'AlbertConfig'}, 'align.processing_align': {'AlignProcessor'}, 'align.configuration_align': {'AlignConfig', 'AlignTextConfig', 'AlignVisionConfig'}, 'altclip.configuration_altclip': {'AltCLIPConfig', 'AltCLIPTextConfig', 'AltCLIPVisionConfig'}, 'altclip.processing_altclip': {'AltCLIPProcessor'} } }

임포트 구조는 frozenset을 키로, 문자열에서 객체 집합으로의 딕셔너리를 값으로 하여 정의한 딕셔너리입니다.

`prefix`가 None이 아니면 반환되는 딕셔너리의 모든 키에 그 접두사를 추가합니다.


### `transformers.utils.import_utils.requires` {#transformers.utils.import_utils.requires}

```python
transformers.utils.import_utils.requires(*, backends=())
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/import_utils.py#L3095)

이 데코레이터는 두 가지를 가능하게 합니다.

- 객체에 `__backends` 튜플을 붙여, 객체를 인스턴스화하지 않고도 올바르게 실행하는 데 필요한 백엔드가 무엇인지 알 수 있게 합니다.
- '@requires' 문자열은 객체를 동적으로 임포트하는 데 사용됩니다.


### `transformers.utils.import_utils.requires_backends` {#transformers.utils.import_utils.requires_backends}

```python
transformers.utils.import_utils.requires_backends(obj, backends)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/import_utils.py#L2515)

지정한 백엔드를 사용할 수 없는 경우 자동으로 예외를 발생시키는 메서드입니다. 필요한 의존성이 설치되어 있는지 확인하기 위해 클래스 초기화 중에 자주 사용합니다.

```py
requires_backends(self, ["torch"])
```

백엔드는 `transformers.utils.import_utils`에 정의된 `BACKEND_MAPPING`에 정의되어 있어야 합니다.

**매개변수:**

- **`obj`**:

    확인할 객체입니다.

- **`backends`**:

    확인할 백엔드의 리스트 또는 튜플입니다.
