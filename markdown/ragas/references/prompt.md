<!-- 원문: https://docs.ragas.io/en/stable/references/prompt/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 API 레퍼런스

Ragas의 프롬프트 시스템은 LLM 기반 지표와 그 밖의 구성 요소를 위한 프롬프트를 유연하고 타입 안전하게 정의하는 방법을 제공합니다. 이 페이지는 핵심 프롬프트 클래스와 그 사용법을 설명합니다.

## 개요

Ragas는 `BasePrompt` 클래스를 기반으로 하는 모듈식 프롬프트 아키텍처를 사용합니다. 프롬프트는 다음과 같은 것일 수 있습니다.

- **입력/출력 모델**: 프롬프트 입력과 출력의 구조를 정의하는 Pydantic BaseModel 클래스
- **프롬프트 클래스**: `BasePrompt`를 상속해 지시문, 예시, 프롬프트 생성 로직을 정의합니다
- **문자열 프롬프트**: 하위 호환성을 위한 간단한 텍스트 기반 프롬프트

## 핵심 클래스

<a id="ragas.prompt"></a>

<a id="ragas.prompt.pydantic_prompt.InputModel"></a>

## `InputModel` {#ragas.prompt.InputModel}

`module-attribute`

```python
InputModel = t.TypeVar('InputModel', bound=BaseModel)
```

<a id="ragas.prompt.pydantic_prompt.OutputModel"></a>

## `OutputModel` {#ragas.prompt.OutputModel}

`module-attribute`

```python
OutputModel = t.TypeVar('OutputModel', bound=BaseModel)
```

<a id="ragas.prompt.base.BasePrompt"></a>

## `BasePrompt` {#ragas.prompt.BasePrompt}

```python
BasePrompt(
    name: t.Optional[str] = None,
    language: str = 'english',
    original_hash: t.Optional[str] = None,
)
```

기반 클래스: `ABC`

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L24-L34)의 소스 코드

<a id="ragas.prompt.base.BasePrompt.generate"></a>

### `generate` {#ragas.prompt.BasePrompt.generate}

`abstractmethod` `async`

```python
generate(
    llm: BaseRagasLLM,
    data: t.Any,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: Callbacks = [],
) -> t.Any
```

프롬프트에서 단일 완성을 생성합니다.

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L39-L51)의 소스 코드

<a id="ragas.prompt.base.BasePrompt.generate_multiple"></a>

### `generate_multiple` {#ragas.prompt.BasePrompt.generate_multiple}

`abstractmethod`

```python
generate_multiple(
    llm: BaseRagasLLM,
    data: t.Any,
    n: int = 1,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: Callbacks = [],
) -> t.Any
```

프롬프트에서 여러 완성을 생성합니다.

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L53-L66)의 소스 코드

<a id="ragas.prompt.base.BasePrompt.save"></a>

### `save` {#ragas.prompt.BasePrompt.save}

```python
save(file_path: str)
```

프롬프트를 파일에 저장합니다.

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L68-L81)의 소스 코드

<a id="ragas.prompt.base.BasePrompt.load"></a>

### `load` {#ragas.prompt.BasePrompt.load}

`classmethod`

```python
load(file_path: str) -> 'BasePrompt'
```

파일에서 프롬프트를 로드합니다.

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L83-L105)의 소스 코드

<a id="ragas.prompt.base.StringPrompt"></a>

## `StringPrompt` {#ragas.prompt.StringPrompt}

```python
StringPrompt(
    name: t.Optional[str] = None,
    language: str = 'english',
    original_hash: t.Optional[str] = None,
)
```

기반 클래스: `BasePrompt`

f-string 구문을 사용해 추가 데이터로 서식을 지정할 수 있는 간단한 프롬프트입니다.

이 프롬프트는 Pydantic 모델 없이 더 유연한 접근 방식을 선호하는 사람을 위한, PydanticPrompt보다 간단한 대안입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `instruction` | `str` | 추가 데이터로 서식을 지정할 수 있는 지시문 문자열입니다. | *필수* |

**예제:**

```pycon
>>> from ragas.prompt import string_prompt
>>> await prompt.generate(llm=llm, data={"category": "commerce"})
```

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L24-L34)의 소스 코드

<a id="ragas.prompt.base.StringPrompt.generate"></a>

### `generate` {#ragas.prompt.StringPrompt.generate}

`async`

```python
generate(
    llm: BaseRagasLLM,
    data: str,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: Callbacks = [],
) -> str
```

지시문과 제공된 데이터를 기반으로 텍스트를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `llm` | `BaseRagasLLM` | 텍스트 생성에 사용할 언어 모델입니다. | *필수* |
| `data` | `Optional[Dict[str, Any]]` | 지시문의 서식을 지정하는 데 사용할 데이터입니다. 기본값은 None입니다. | *필수* |
| `n` | `int` | 생성할 완성의 수입니다. 기본값은 1입니다. | *필수* |
| `temperature` | `Optional[float]` | 텍스트 생성의 temperature입니다. 기본값은 None입니다. | `None` |
| `stop` | `Optional[List[str]]` | 텍스트 생성의 중지 시퀀스입니다. 기본값은 None입니다. | `None` |
| `callbacks` | `Callbacks` | 텍스트 생성 중에 사용할 콜백입니다. 기본값은 []입니다. | `[]` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `str` | 생성된 텍스트입니다. |

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L140-L178)의 소스 코드

<a id="ragas.prompt.base.StringPrompt.generate_multiple"></a>

### `generate_multiple` {#ragas.prompt.StringPrompt.generate_multiple}

`async`

```python
generate_multiple(
    llm: BaseRagasLLM,
    data: str,
    n: int = 1,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: Callbacks = [],
) -> t.List[str]
```

지시문과 제공된 데이터를 기반으로 서로 다른 여러 텍스트 출력을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `llm` | `BaseRagasLLM` | 텍스트 생성에 사용할 언어 모델입니다. | *필수* |
| `data` | `str` | 지시문의 서식을 지정하는 데 사용할 데이터입니다. | *필수* |
| `n` | `int` | 생성할 완성의 수입니다. 기본값은 1입니다. | `1` |
| `temperature` | `Optional[float]` | 텍스트 생성의 temperature입니다. 기본값은 None입니다. | `None` |
| `stop` | `Optional[List[str]]` | 텍스트 생성의 중지 시퀀스입니다. 기본값은 None입니다. | `None` |
| `callbacks` | `Callbacks` | 텍스트 생성 중에 사용할 콜백입니다. 기본값은 []입니다. | `[]` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[str]` | 생성된 출력 `n`개가 담긴 리스트입니다. |

!!! note "참고"
    - 캐싱이 활성화되어 있으면 중복을 방지하기 위해 각 출력을 고유하게 캐시합니다.
    - 이렇게 하면 같은 입력에 대한 여러 출력이 서로 구별됩니다.
    - 캐싱이 중복된 출력을 반환하던 이전 문제는 수정되었습니다.

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L180-L227)의 소스 코드

<a id="ragas.prompt.pydantic_prompt.PydanticPrompt"></a>

## `PydanticPrompt` {#ragas.prompt.PydanticPrompt}

```python
PydanticPrompt(
    name: t.Optional[str] = None,
    language: str = 'english',
    original_hash: t.Optional[str] = None,
)
```

기반 클래스: `BasePrompt`, `t.Generic[InputModel, OutputModel]`

[`ragas/prompt/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/base.py#L24-L34)의 소스 코드

<a id="ragas.prompt.pydantic_prompt.PydanticPrompt.generate"></a>

### `generate` {#ragas.prompt.PydanticPrompt.generate}

`async`

```python
generate(
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM, BaseLanguageModel],
    data: InputModel,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: t.Optional[Callbacks] = None,
    retries_left: int = 3,
) -> OutputModel
```

제공된 언어 모델과 입력 데이터를 사용해 단일 출력을 생성합니다.

이 메서드는 출력을 하나만 생성하는, `generate_multiple`의 특수한 경우입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `llm` | `BaseRagasLLM` | 생성에 사용할 언어 모델입니다. | *필수* |
| `data` | `InputModel` | 생성에 사용할 입력 데이터입니다. | *필수* |
| `temperature` | `float` | 생성의 무작위성을 제어하는 temperature 매개변수입니다. | `None` |
| `stop` | `List[str]` | 생성을 끝내는 중지 시퀀스의 리스트입니다. | `None` |
| `callbacks` | `Callbacks` | 생성 과정 중에 호출할 콜백 함수입니다. | `None` |
| `retries_left` | `int` | 유효하지 않은 LLM 응답에 대한 재시도 횟수 | `3` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `OutputModel` | 생성된 출력입니다. |

!!! note "참고"
    이 메서드는 내부적으로 `n=1`로 `generate_multiple`을 호출하고 첫 번째(그리고 유일한) 결과를 반환합니다.

[`ragas/prompt/pydantic_prompt.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/pydantic_prompt.py#L136-L186)의 소스 코드

<a id="ragas.prompt.pydantic_prompt.PydanticPrompt.generate_multiple"></a>

### `generate_multiple` {#ragas.prompt.PydanticPrompt.generate_multiple}

`async`

```python
generate_multiple(
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM, BaseLanguageModel],
    data: InputModel,
    n: int = 1,
    temperature: t.Optional[float] = None,
    stop: t.Optional[t.List[str]] = None,
    callbacks: t.Optional[Callbacks] = None,
    retries_left: int = 3,
) -> t.List[OutputModel]
```

제공된 언어 모델과 입력 데이터를 사용해 여러 출력을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `llm` | `BaseRagasLLM` | 생성에 사용할 언어 모델입니다. | *필수* |
| `data` | `InputModel` | 생성에 사용할 입력 데이터입니다. | *필수* |
| `n` | `int` | 생성할 출력의 수입니다. 기본값은 1입니다. | `1` |
| `temperature` | `float` | 생성의 무작위성을 제어하는 temperature 매개변수입니다. | `None` |
| `stop` | `List[str]` | 생성을 끝내는 중지 시퀀스의 리스트입니다. | `None` |
| `callbacks` | `Callbacks` | 생성 과정 중에 호출할 콜백 함수입니다. | `None` |
| `retries_left` | `int` | 유효하지 않은 LLM 응답에 대한 재시도 횟수 | `3` |

**반환:**

| 타입 | 설명 |
| --- | --- |
| `List[OutputModel]` | 생성된 출력의 리스트입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `RagasOutputParserException` | 출력을 파싱하는 중에 오류가 있는 경우입니다. |

[`ragas/prompt/pydantic_prompt.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/pydantic_prompt.py#L188-L349)의 소스 코드

<a id="ragas.prompt.pydantic_prompt.PydanticPrompt.adapt"></a>

### `adapt` {#ragas.prompt.PydanticPrompt.adapt}

`async`

```python
adapt(
    target_language: str,
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM],
    adapt_instruction: bool = False,
) -> 'PydanticPrompt[InputModel, OutputModel]'
```

프롬프트를 새로운 언어에 맞게 조정합니다.

[`ragas/prompt/pydantic_prompt.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/pydantic_prompt.py#L357-L394)의 소스 코드

<a id="ragas.prompt.pydantic_prompt.PydanticPrompt.save"></a>

### `save` {#ragas.prompt.PydanticPrompt.save}

```python
save(file_path: str)
```

프롬프트를 파일에 저장합니다.

[`ragas/prompt/pydantic_prompt.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/pydantic_prompt.py#L451-L471)의 소스 코드

<a id="ragas.prompt.base.BoolIO"></a>

## `BoolIO` {#ragas.prompt.BoolIO}

기반 클래스: `BaseModel`

<a id="ragas.prompt.base.StringIO"></a>

## `StringIO` {#ragas.prompt.StringIO}

기반 클래스: `BaseModel`

<a id="ragas.prompt.mixin.PromptMixin"></a>

## `PromptMixin` {#ragas.prompt.PromptMixin}

프롬프트가 있는 클래스를 위한 믹스인 클래스입니다. 예: [BaseSynthesizer](synthesizers.md#ragas.testset.synthesizers.base.BaseSynthesizer), [MetricWithLLM](metrics.md#ragas.metrics.base.MetricWithLLM)

<a id="ragas.prompt.mixin.PromptMixin.get_prompts"></a>

### `get_prompts` {#ragas.prompt.PromptMixin.get_prompts}

```python
get_prompts() -> t.Dict[str, PydanticPrompt]
```

클래스의 프롬프트 딕셔너리를 반환합니다.

[`ragas/prompt/mixin.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/mixin.py#L32-L39)의 소스 코드

<a id="ragas.prompt.mixin.PromptMixin.set_prompts"></a>

### `set_prompts` {#ragas.prompt.PromptMixin.set_prompts}

```python
set_prompts(**prompts)
```

클래스의 프롬프트를 설정합니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 프롬프트가 `PydanticPrompt`의 인스턴스가 아닌 경우입니다. |

[`ragas/prompt/mixin.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/mixin.py#L41-L61)의 소스 코드

<a id="ragas.prompt.mixin.PromptMixin.adapt_prompts"></a>

### `adapt_prompts` {#ragas.prompt.PromptMixin.adapt_prompts}

`async`

```python
adapt_prompts(
    language: str,
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM],
    adapt_instruction: bool = False,
) -> t.Dict[str, PydanticPrompt]
```

주어진 LLM을 사용해 클래스의 프롬프트를 주어진 언어에 맞게 조정합니다.

!!! note "참고"
    프롬프트를 조정할 때는 사용할 수 있는 가장 좋은 LLM을 사용하고, 그런 다음 [save_prompts](#ragas.prompt.mixin.PromptMixin.save_prompts) 및 [load_prompts](#ragas.prompt.mixin.PromptMixin.load_prompts) 메서드를 사용해 프롬프트를 저장하고 로드하세요.

[`ragas/prompt/mixin.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/mixin.py#L63-L84)의 소스 코드

<a id="ragas.prompt.mixin.PromptMixin.save_prompts"></a>

### `save_prompts` {#ragas.prompt.PromptMixin.save_prompts}

```python
save_prompts(path: str)
```

{name}_{language}.json 형식으로 프롬프트를 디렉터리에 저장합니다

[`ragas/prompt/mixin.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/mixin.py#L86-L103)의 소스 코드

<a id="ragas.prompt.mixin.PromptMixin.load_prompts"></a>

### `load_prompts` {#ragas.prompt.PromptMixin.load_prompts}

```python
load_prompts(path: str, language: t.Optional[str] = None)
```

경로에서 프롬프트를 로드합니다. 파일은 {name}_{language}.json 형식이어야 합니다

[`ragas/prompt/mixin.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/prompt/mixin.py#L105-L131)의 소스 코드

## 지표 컬렉션 프롬프트

Ragas의 최신 지표는 특화된 프롬프트 클래스를 사용합니다. 각 지표 모듈에는 다음이 들어 있습니다.

- **입력 모델**: 프롬프트에 필요한 데이터를 정의합니다(예: `FaithfulnessInput`)
- **출력 모델**: 예상되는 LLM 응답 구조를 정의합니다(예: `FaithfulnessOutput`)
- **프롬프트 클래스**: `BasePrompt`를 상속해 예시와 지시문이 포함된 프롬프트 문자열을 생성합니다

### 예제: 충실성 지표 프롬프트

```python
from ragas.metrics.collections.faithfulness.util import (
    FaithfulnessPrompt,
    FaithfulnessInput,
    FaithfulnessOutput,
)

# The prompt class combines input/output models with instructions and examples
prompt = FaithfulnessPrompt()

# Create input data
input_data = FaithfulnessInput(
    response="The capital of France is Paris.",
    context="Paris is the capital and most populous city of France.",
)

# Generate the prompt string for the LLM
prompt_string = prompt.to_string(input_data)

# The output will be structured according to FaithfulnessOutput model
```

### 사용할 수 있는 지표 프롬프트

프롬프트에 대한 자세한 내용은 개별 지표 문서를 참고하세요.

- [충실성](../concepts/metrics/available_metrics/faithfulness.md)
- [컨텍스트 재현율](../concepts/metrics/available_metrics/context_recall.md)
- [컨텍스트 정밀도](../concepts/metrics/available_metrics/context_precision.md)
- [답변 정확성](../concepts/metrics/available_metrics/answer_correctness.md)
- [사실 정확성](../concepts/metrics/available_metrics/factual_correctness.md)
- [노이즈 민감도](../concepts/metrics/available_metrics/noise_sensitivity.md)

## 사용자 지정

지표의 프롬프트를 사용자 지정하는 방법에 대한 자세한 안내는 [지표의 프롬프트 수정하기](../howtos/customizations/metrics/modifying-prompts-metrics.md)를 참고하세요.
