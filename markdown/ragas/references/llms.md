<!-- 원문: https://docs.ragas.io/en/stable/references/llms/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->


<a id="ragas.llms"></a>

<a id="ragas.llms.litellm_llm.LiteLLMStructuredLLM"></a>

## `LiteLLMStructuredLLM` {#ragas.llms.LiteLLMStructuredLLM}

```python
LiteLLMStructuredLLM(
    client: t.Any,
    model: str,
    provider: str,
    cache: t.Optional[CacheInterface] = None,
    system_prompt: t.Optional[str] = None,
    **kwargs,
)
```

기반 클래스: `InstructorBaseRagasLLM`

구조화된 출력을 위해 LiteLLM을 사용하는 LLM 래퍼입니다.

Gemini, Ollama, vLLM, Groq 등 LiteLLM이 지원하는 100개가 넘는 모든 제공자에서 작동합니다.

LiteLLM 클라이언트는 구조화된 출력 지원과 함께 초기화해야 합니다.

인수:  
    client: LiteLLM 클라이언트 인스턴스  
    model: 모델 이름(예: "gemini-2.0-flash")  
    provider: 제공자 이름  
    cache: LLM 응답을 캐시하기 위한 선택적 캐시 백엔드  
    system_prompt: 모든 메시지 앞에 붙일 선택적 시스템 프롬프트  
    **kwargs: 추가 모델 인수(temperature, max_tokens 등)

[`ragas/llms/litellm_llm.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/litellm_llm.py#L24-L56)의 소스 코드

<a id="ragas.llms.litellm_llm.LiteLLMStructuredLLM.generate"></a>

### `generate` {#ragas.llms.LiteLLMStructuredLLM.generate}

```python
generate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 생성합니다.

비동기 클라이언트의 경우 적절한 이벤트 루프에서 비동기 메서드를 실행합니다.

인수:  
    prompt: 입력 프롬프트  
    response_model: 구조화된 출력을 위한 Pydantic 모델

반환:  
    생성된 데이터가 담긴 response_model의 인스턴스

[`ragas/llms/litellm_llm.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/litellm_llm.py#L175-L218)의 소스 코드

<a id="ragas.llms.litellm_llm.LiteLLMStructuredLLM.agenerate"></a>

### `agenerate` {#ragas.llms.LiteLLMStructuredLLM.agenerate}

`async`

```python
agenerate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 비동기로 생성합니다.

인수:  
    prompt: 입력 프롬프트  
    response_model: 구조화된 출력을 위한 Pydantic 모델

반환:  
    생성된 데이터가 담긴 response_model의 인스턴스

[`ragas/llms/litellm_llm.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/litellm_llm.py#L220-L263)의 소스 코드

<a id="ragas.llms.haystack_wrapper.HaystackLLMWrapper"></a>

## `HaystackLLMWrapper` {#ragas.llms.HaystackLLMWrapper}

```python
HaystackLLMWrapper(
    haystack_generator: t.Union[AzureOpenAIGenerator, HuggingFaceAPIGenerator, HuggingFaceLocalGenerator, OpenAIGenerator],
    run_config: t.Optional[RunConfig] = None,
    cache: t.Optional[CacheInterface] = None,
)
```

기반 클래스: `BaseRagasLLM`

Ragas 프레임워크 안에서 Haystack LLM 생성기를 사용하기 위한 래퍼 클래스입니다.

이 클래스는 Haystack의 LLM 구성 요소(예: `OpenAIGenerator`, `HuggingFaceAPIGenerator` 등)를 Ragas에 통합해 동기 및 비동기 텍스트 생성을 모두 가능하게 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `haystack_generator` | `AzureOpenAIGenerator \| HuggingFaceAPIGenerator \| HuggingFaceLocalGenerator \| OpenAIGenerator` | Haystack 생성기의 인스턴스입니다. | *필수* |
| `run_config` | `RunConfig` | LLM 실행 설정을 관리하는 구성 객체입니다. 기본값은 None입니다. | `None` |
| `cache` | `CacheInterface` | 결과를 저장하기 위한 캐시 인스턴스입니다. 기본값은 None입니다. | `None` |

[`ragas/llms/haystack_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/haystack_wrapper.py#L40-L93)의 소스 코드

<a id="ragas.llms.oci_genai_wrapper.OCIGenAIWrapper"></a>

## `OCIGenAIWrapper` {#ragas.llms.OCIGenAIWrapper}

```python
OCIGenAIWrapper(
    model_id: str,
    compartment_id: str,
    config: t.Optional[t.Dict[str, t.Any]] = None,
    endpoint_id: t.Optional[str] = None,
    run_config: t.Optional[RunConfig] = None,
    cache: t.Optional[t.Any] = None,
    default_system_prompt: t.Optional[str] = None,
    client: t.Optional[t.Any] = None,
)
```

기반 클래스: `BaseRagasLLM`

Ragas용 OCI Gen AI LLM 래퍼입니다.

이 래퍼는 LangChain이나 LlamaIndex 없이 Oracle Cloud Infrastructure Generative AI 서비스와 직접 통합할 수 있게 합니다.

인수:  
    model_id: 생성에 사용할 OCI 모델 ID  
    compartment_id: OCI 컴파트먼트 ID  
    config: OCI 구성 딕셔너리(선택 사항, 제공하지 않으면 기본값 사용)  
    endpoint_id: 모델의 선택적 엔드포인트 ID  
    run_config: Ragas 실행 구성  
    cache: 선택적 캐시 백엔드

[`ragas/llms/oci_genai_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/oci_genai_wrapper.py#L43-L99)의 소스 코드

<a id="ragas.llms.oci_genai_wrapper.OCIGenAIWrapper.generate_text"></a>

### `generate_text` {#ragas.llms.OCIGenAIWrapper.generate_text}

```python
generate_text(
    prompt: PromptValue,
    n: int = 1,
    temperature: t.Optional[float] = 0.01,
    stop: t.Optional[t.List[str]] = None,
    callbacks: t.Optional[t.Any] = None,
) -> LLMResult
```

OCI Gen AI를 사용해 텍스트를 생성합니다.

[`ragas/llms/oci_genai_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/oci_genai_wrapper.py#L188-L237)의 소스 코드

<a id="ragas.llms.oci_genai_wrapper.OCIGenAIWrapper.agenerate_text"></a>

### `agenerate_text` {#ragas.llms.OCIGenAIWrapper.agenerate_text}

`async`

```python
agenerate_text(
    prompt: PromptValue,
    n: int = 1,
    temperature: t.Optional[float] = 0.01,
    stop: t.Optional[t.List[str]] = None,
    callbacks: t.Optional[t.Any] = None,
) -> LLMResult
```

OCI Gen AI를 사용해 텍스트를 비동기로 생성합니다.

[`ragas/llms/oci_genai_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/oci_genai_wrapper.py#L239-L293)의 소스 코드

<a id="ragas.llms.oci_genai_wrapper.OCIGenAIWrapper.is_finished"></a>

### `is_finished` {#ragas.llms.OCIGenAIWrapper.is_finished}

```python
is_finished(response: LLMResult) -> bool
```

LLM 응답이 끝났는지(완전한지) 확인합니다.

[`ragas/llms/oci_genai_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/oci_genai_wrapper.py#L295-L306)의 소스 코드

<a id="ragas.llms.base.BaseRagasLLM"></a>

## `BaseRagasLLM` {#ragas.llms.BaseRagasLLM}

`dataclass`

```python
BaseRagasLLM(
    run_config: RunConfig = RunConfig(),
    multiple_completion_supported: bool = False,
    cache: t.Optional[CacheInterface] = None,
)
```

기반 클래스: `ABC`

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py)의 소스 코드

<a id="ragas.llms.base.BaseRagasLLM.get_temperature"></a>

### `get_temperature` {#ragas.llms.BaseRagasLLM.get_temperature}

```python
get_temperature(n: int) -> float
```

n을 기반으로 완성에 사용할 temperature를 반환합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L83-L85)의 소스 코드

<a id="ragas.llms.base.BaseRagasLLM.is_finished"></a>

### `is_finished` {#ragas.llms.BaseRagasLLM.is_finished}

`abstractmethod`

```python
is_finished(response: LLMResult) -> bool
```

LLM 응답이 끝났는지(완전한지) 확인합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L107-L110)의 소스 코드

<a id="ragas.llms.base.BaseRagasLLM.generate"></a>

### `generate` {#ragas.llms.BaseRagasLLM.generate}

`async`

```python
generate(
    prompt: PromptValue,
    n: int = 1,
    temperature: t.Optional[float] = 0.01,
    stop: t.Optional[t.List[str]] = None,
    callbacks: Callbacks = None,
) -> LLMResult
```

주어진 이벤트 루프를 사용해 텍스트를 생성합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L112-L139)의 소스 코드

<a id="ragas.llms.base.InstructorBaseRagasLLM"></a>

## `InstructorBaseRagasLLM` {#ragas.llms.InstructorBaseRagasLLM}

기반 클래스: `ABC`

Instructor 라이브러리 패턴을 사용하는 LLM의 기반 클래스입니다.

<a id="ragas.llms.base.InstructorBaseRagasLLM.generate"></a>

### `generate` {#ragas.llms.InstructorBaseRagasLLM.generate}

`abstractmethod`

```python
generate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 생성합니다.

비동기 클라이언트의 경우 적절한 이벤트 루프에서 비동기 메서드를 실행합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L790-L797)의 소스 코드

<a id="ragas.llms.base.InstructorBaseRagasLLM.agenerate"></a>

### `agenerate` {#ragas.llms.InstructorBaseRagasLLM.agenerate}

`abstractmethod` `async`

```python
agenerate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 비동기로 생성합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L799-L805)의 소스 코드

<a id="ragas.llms.base.InstructorLLM"></a>

## `InstructorLLM` {#ragas.llms.InstructorLLM}

```python
InstructorLLM(
    client: t.Any,
    model: str,
    provider: str,
    model_args: t.Optional[InstructorModelArgs] = None,
    cache: t.Optional[CacheInterface] = None,
    **kwargs,
)
```

기반 클래스: `InstructorBaseRagasLLM`

구조화된 출력을 위해 Instructor 라이브러리를 사용하는 LLM 래퍼입니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L811-L845)의 소스 코드

<a id="ragas.llms.base.InstructorLLM.generate"></a>

### `generate` {#ragas.llms.InstructorLLM.generate}

```python
generate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 생성합니다.

비동기 클라이언트의 경우 적절한 이벤트 루프에서 비동기 메서드를 실행합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L1161-L1185)의 소스 코드

<a id="ragas.llms.base.InstructorLLM.agenerate"></a>

### `agenerate` {#ragas.llms.InstructorLLM.agenerate}

`async`

```python
agenerate(
    prompt: str,
    response_model: t.Type[InstructorTypeVar],
) -> InstructorTypeVar
```

구성된 LLM을 사용해 응답을 비동기로 생성합니다.

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L1187-L1231)의 소스 코드

<a id="ragas.llms.oci_genai_wrapper.oci_genai_factory"></a>

## `oci_genai_factory` {#ragas.llms.oci_genai_factory}

```python
oci_genai_factory(
    model_id: str,
    compartment_id: str,
    config: t.Optional[t.Dict[str, t.Any]] = None,
    endpoint_id: t.Optional[str] = None,
    run_config: t.Optional[RunConfig] = None,
    cache: t.Optional[t.Any] = None,
    default_system_prompt: t.Optional[str] = None,
    client: t.Optional[t.Any] = None,
) -> OCIGenAIWrapper
```

OCI Gen AI LLM 인스턴스를 만드는 팩토리 함수입니다.

인수:  
    model_id: 생성에 사용할 OCI 모델 ID  
    compartment_id: OCI 컴파트먼트 ID  
    config: OCI 구성 딕셔너리(선택 사항)  
    endpoint_id: 모델의 선택적 엔드포인트 ID  
    run_config: Ragas 실행 구성  
    **kwargs: OCIGenAIWrapper에 전달할 추가 인수

반환:  
    OCIGenAIWrapper: OCI Gen AI LLM 래퍼의 인스턴스

예제:

    # Basic usage with default config
    llm = oci_genai_factory(
        model_id="cohere.command",
        compartment_id="ocid1.compartment.oc1..example"
    )

```python
# With custom config
llm = oci_genai_factory(
    model_id="cohere.command",
    compartment_id="ocid1.compartment.oc1..example",
    config={"user": "user_ocid", "key_file": "~/.oci/private_key.pem"}
)
```

[`ragas/llms/oci_genai_wrapper.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/oci_genai_wrapper.py#L312-L359)의 소스 코드

<a id="ragas.llms.base.llm_factory"></a>

## `llm_factory` {#ragas.llms.llm_factory}

```python
llm_factory(
    model: str,
    provider: str = 'openai',
    client: t.Optional[t.Any] = None,
    adapter: str = 'auto',
    cache: t.Optional[CacheInterface] = None,
    mode: t.Optional[instructor.Mode] = None,
    **kwargs: t.Any,
) -> InstructorBaseRagasLLM
```

어댑터를 자동으로 선택해 구조화된 출력 생성을 위한 LLM 인스턴스를 만듭니다.

동기 작업과 비동기 작업 모두에 통합된 인터페이스로 여러 LLM 제공자와 구조화된 출력 백엔드를 지원합니다. 구조화된 출력을 위해 Pydantic 모델을 받는 .generate() 및 .agenerate() 메서드가 있는 인스턴스를 반환합니다.

제공자에 가장 적합한 어댑터를 자동으로 감지합니다.

- Google Gemini → LiteLLM 어댑터를 사용합니다
- 그 외 제공자 → Instructor 어댑터를 사용합니다(기본값)
- adapter 매개변수로 명시적으로 제어할 수 있습니다

인수:  
    model: 모델 이름입니다(예: "gpt-4o", "claude-3-sonnet", "gemini-2.0-flash").  
    provider: LLM 제공자입니다(기본값: "openai"). 예: openai, anthropic, google, groq, mistral 등  
    client: 미리 초기화된 클라이언트 인스턴스입니다(필수). OpenAI의 경우 OpenAI(...) 또는 AsyncOpenAI(...)일 수 있습니다.  
    adapter: 사용할 구조화된 출력 어댑터입니다(기본값: "auto").  
            "auto": 제공자/클라이언트를 기반으로 자동 감지합니다(권장)  
            "instructor": Instructor 라이브러리를 사용합니다  
            "litellm": LiteLLM을 사용합니다(100개가 넘는 제공자 지원)  
    cache: LLM 응답을 캐시하기 위한 선택적 캐시 백엔드입니다. 여러 실행에 걸쳐 영구 캐싱을 하려면 DiskCacheBackend()를 전달하세요. 비용을 절약하고 반복되는 평가의 속도를 60배 높입니다.  
    mode: 구조화된 출력을 위한 Instructor 모드입니다(기본값: Mode.JSON). instructor 어댑터를 사용할 때만 적용됩니다. Google과 Perplexity는 여기에 모드를 전달하지 않는 한 해당 제공자에 대한 instructor 자체의 기본값을 사용합니다. 옵션: Mode.JSON, Mode.MD_JSON, Mode.TOOLS, Mode.JSON_SCHEMA 등. response_format 매개변수를 지원하지 않는 백엔드에는 Mode.MD_JSON을 사용하세요.  
    **kwargs: 추가 모델 인수입니다(temperature, max_tokens, top_p 등).

반환:  
    InstructorBaseRagasLLM: generate() 및 agenerate() 메서드가 있는 인스턴스입니다.

예외:  
    ValueError: client가 없거나, 제공자가 지원되지 않거나, 모델이 유효하지 않거나, 어댑터 초기화에 실패한 경우입니다.

예제:

    from openai import OpenAI

```python
# Basic usage
client = OpenAI(api_key="...")
llm = llm_factory("gpt-4o-mini", client=client)
response = llm.generate(prompt, ResponseModel)

# With caching (recommended for experiments)
from ragas.cache import DiskCacheBackend
cache = DiskCacheBackend()
llm = llm_factory("gpt-4o-mini", client=client, cache=cache)

# Anthropic
from anthropic import Anthropic
client = Anthropic(api_key="...")
llm = llm_factory("claude-3-sonnet", provider="anthropic", client=client)

# Google Gemini (auto-detects litellm adapter)
from litellm import OpenAI as LiteLLMClient
client = LiteLLMClient(api_key="...", model="gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", client=client)

# Explicit adapter selection
llm = llm_factory("gemini-2.0-flash", client=client, adapter="litellm")

# Custom instructor mode for backends without response_format support
import instructor
client = OpenAI(api_key="...", base_url="https://custom-backend")
llm = llm_factory("custom-model", client=client, mode=instructor.Mode.MD_JSON)

# Async
from openai import AsyncOpenAI
client = AsyncOpenAI(api_key="...")
llm = llm_factory("gpt-4o-mini", client=client)
response = await llm.agenerate(prompt, ResponseModel)
```

[`ragas/llms/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/llms/base.py#L624-L768)의 소스 코드

