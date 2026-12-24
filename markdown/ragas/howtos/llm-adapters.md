<!-- 원문: https://docs.ragas.io/en/stable/howtos/llm-adapters/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 어댑터: 여러 구조화된 출력 백엔드 사용하기

Ragas는 어댑터 패턴을 통해 여러 구조화된 출력 백엔드를 지원합니다. 이 안내서는 여러 LLM 공급자에 서로 다른 어댑터를 사용하는 방법을 설명합니다.

## 개요

Ragas는 어댑터를 사용해 여러 LLM 공급자의 구조화된 출력을 처리합니다.

- **Instructor 어댑터**: OpenAI, Anthropic, Azure, Groq, Mistral, Cohere 등 여러 공급자에서 동작합니다
- **LiteLLM 어댑터**: LiteLLM이 지원하는 100개 이상의 모든 공급자(Gemini, Ollama, vLLM, Bedrock 등)에서 동작합니다

프레임워크가 공급자에 가장 적합한 어댑터를 자동으로 선택하지만, 명시적으로 선택할 수도 있습니다.

## 빠른 시작

### 자동 어댑터 선택(권장)

Ragas가 가장 적합한 어댑터를 자동 감지하게 합니다.

```python
from ragas.llms import llm_factory
from openai import OpenAI

# For OpenAI - automatically uses Instructor adapter
client = OpenAI(api_key="...")
llm = llm_factory("gpt-4o-mini", client=client)
```

```python
from ragas.llms import llm_factory
import google.generativeai as genai

# For Gemini - automatically uses LiteLLM adapter
genai.configure(api_key="...")
client = genai.GenerativeModel("gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
```

### 명시적 어댑터 선택

더 세밀한 제어가 필요하면 특정 어댑터를 선택합니다.

```python
from ragas.llms import llm_factory

# Force using Instructor adapter
llm = llm_factory("gpt-4o", client=client, adapter="instructor")

# Force using LiteLLM adapter
llm = llm_factory("gemini-2.0-flash", client=client, adapter="litellm")
```

## 자동 감지 로직

`adapter="auto"`(기본값)이면 Ragas는 다음 로직을 사용합니다.

1. **클라이언트 유형 확인**: 클라이언트가 `litellm` 모듈에서 온 것이면 → LiteLLM 어댑터를 사용합니다
2. **공급자 확인**: 공급자가 `google`이나 `gemini`이면 → LiteLLM 어댑터를 사용합니다
3. **기본값**: 그 밖의 모든 경우에는 Instructor 어댑터를 사용합니다

```python
from ragas.llms.adapters import auto_detect_adapter

# See which adapter will be used
adapter_name = auto_detect_adapter(client, "google")
print(adapter_name)  # Output: "litellm"

adapter_name = auto_detect_adapter(client, "openai")
print(adapter_name)  # Output: "instructor"
```

## 공급자별 예제

### OpenAI

```python
from openai import OpenAI
from ragas.llms import llm_factory

client = OpenAI(api_key="your-key")
llm = llm_factory("gpt-4o", client=client)
# Uses Instructor adapter automatically
```

### Anthropic Claude

```python
from anthropic import Anthropic
from ragas.llms import llm_factory

client = Anthropic(api_key="your-key")
llm = llm_factory("claude-3-sonnet", provider="anthropic", client=client)
# Uses Instructor adapter automatically
```

### Google Gemini(google-generativeai 사용, 권장)

```python
import google.generativeai as genai
from ragas.llms import llm_factory

genai.configure(api_key="your-key")
client = genai.GenerativeModel("gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
# Uses LiteLLM adapter automatically for google provider
```

### Google Gemini(LiteLLM 프록시 사용, 고급)

```python
from openai import OpenAI
from ragas.llms import llm_factory

# Requires running: litellm --model gemini-2.0-flash
client = OpenAI(
    api_key="anything",
    base_url="http://0.0.0.0:4000",  # LiteLLM proxy endpoint
)
llm = llm_factory("gemini-2.0-flash", client=client, adapter="litellm")
# Uses LiteLLM adapter explicitly
```

### 로컬 모델(Ollama)

```python
from openai import OpenAI
from ragas.llms import llm_factory

# Ollama exposes OpenAI-compatible API
client = OpenAI(api_key="ollama", base_url="http://localhost:11434/v1")
llm = llm_factory("mistral", provider="openai", client=client)
# Uses Instructor adapter
```

### AWS Bedrock

```python
from openai import OpenAI
from ragas.llms import llm_factory

# Use LiteLLM proxy for Bedrock
# Note: Set up LiteLLM with Bedrock credentials first
client = OpenAI(
    api_key="",  # Bedrock uses IAM auth
    base_url="http://0.0.0.0:4000",  # LiteLLM proxy endpoint
)
llm = llm_factory("claude-3-sonnet", client=client, adapter="litellm")
```

### Groq

```python
from groq import Groq
from ragas.llms import llm_factory

client = Groq(api_key="your-key")
llm = llm_factory("mixtral-8x7b", provider="groq", client=client)
# Uses Instructor adapter automatically
```

### Mistral

```python
from mistralai import Mistral
from ragas.llms import llm_factory

client = Mistral(api_key="your-key")
llm = llm_factory("mistral-large", provider="mistral", client=client)
# Uses Instructor adapter automatically
```

### Cohere

```python
from cohere import Cohere
from ragas.llms import llm_factory

client = Cohere(api_key="your-key")
llm = llm_factory("command-r-plus", provider="cohere", client=client)
# Uses Instructor adapter automatically
```

## 어댑터 선택 안내

필요에 따라 어댑터를 선택하세요.

### 다음과 같은 경우 Instructor 어댑터를 사용하세요:
- OpenAI, Anthropic, Azure, Groq, Mistral, Cohere를 사용하는 경우
- 공급자를 Instructor가 기본적으로 지원하는 경우
- 가장 안정적이고 잘 테스트된 옵션을 원하는 경우
- 공급자에 특별한 처리가 필요하지 않은 경우

### 다음과 같은 경우 LiteLLM 어댑터를 사용하세요:
- Google Gemini를 사용하는 경우
- 로컬 모델(Ollama, vLLM 등)을 사용하는 경우
- 100개 이상의 옵션이 있는 공급자(Bedrock 등)를 사용하는 경우
- 공급자 호환성이 최대한 필요한 경우
- 자동 감지가 해당 공급자에 이 어댑터를 선택하는 경우

## 어댑터 직접 다루기

### 사용 가능한 어댑터 가져오기

```python
from ragas.llms.adapters import ADAPTERS

print(ADAPTERS)
# Output: {
#     "instructor": InstructorAdapter(),
#     "litellm": LiteLLMAdapter()
# }
```

### 특정 어댑터 가져오기

```python
from ragas.llms.adapters import get_adapter

instructor = get_adapter("instructor")
litellm = get_adapter("litellm")

# Create LLM using adapter directly
llm = instructor.create_llm(client, "gpt-4o", "openai")
```

## 고급 사용법

### 모델 인수

모든 어댑터는 같은 모델 인수를 지원합니다.

```python
llm = llm_factory(
    "gpt-4o",
    client=client,
    temperature=0.7,
    max_tokens=2048,
    top_p=0.9,
)
```

### 시스템 프롬프트

두 어댑터 모두 특정 지침이 필요한 모델을 위해 시스템 프롬프트를 지원합니다.

```python
llm = llm_factory(
    "gpt-4o",
    client=client,
    system_prompt="You are a helpful assistant that evaluates RAG systems.",
)
```

시스템 프롬프트는 다음과 같은 경우에 유용합니다.

- LLM에 특정 동작 지침이 필요한 경우
- 사용자 지정 시스템 프롬프트가 있는 미세 조정된 모델을 사용하는 경우
- 모든 지표에 걸쳐 평가 스타일을 이끌고 싶은 경우

시스템 프롬프트는 시스템 메시지로 모든 LLM 호출 앞에 추가됩니다.

### 사용자 지정 Instructor 모드

instructor 어댑터는 구조화된 출력 생성을 위한 여러 모드를 지원합니다. 기본적으로 `Mode.JSON`을 사용하지만, 특정 기능을 지원하지 않는 백엔드에는 다른 모드를 지정할 수 있습니다.

```python
import instructor
from ragas.llms import llm_factory
from openai import OpenAI

# Use MD_JSON mode for backends without response_format support
client = OpenAI(api_key="...", base_url="https://custom-backend")
llm = llm_factory(
    "custom-model", provider="openai", client=client, mode=instructor.Mode.MD_JSON
)
```

사용 가능한 instructor 모드:

- `Mode.JSON`(기본값) - OpenAI의 response_format 매개변수를 사용합니다
- `Mode.MD_JSON` - 프롬프트에서 마크다운 JSON을 사용합니다(지원되지 않는 백엔드를 위한 대체 수단)
- `Mode.TOOLS` - 함수 호출을 사용합니다
- `Mode.JSON_SCHEMA` - JSON 스키마 검증을 사용합니다

다음과 같은 오류가 발생하면 `Mode.MD_JSON`을 사용하세요.
```
Error code: 400 - {'message': 'only pytorch backend can use response_format now'}
```

### 비동기 지원

두 어댑터 모두 비동기 작업을 지원합니다.

```python
from openai import AsyncOpenAI
from ragas.llms import llm_factory

async_client = AsyncOpenAI(api_key="...")
llm = llm_factory("gpt-4o", client=async_client)

# Async generation
response = await llm.agenerate(prompt, ResponseModel)
```

### LiteLLM으로 사용자 지정 공급자 사용하기

LiteLLM은 Instructor가 다루는 범위를 넘어 많은 공급자를 지원합니다. LiteLLM 프록시 방식을 사용하세요.

```python
from openai import OpenAI
from ragas.llms import llm_factory

# Set up LiteLLM proxy first:
# litellm --model grok-1  (for xAI)
# litellm --model deepseek-chat  (for DeepSeek)
# etc.

client = OpenAI(
    api_key="your-provider-api-key",
    base_url="http://0.0.0.0:4000",  # LiteLLM proxy endpoint
)

# xAI Grok
llm = llm_factory("grok-1", client=client, adapter="litellm")

# DeepSeek
llm = llm_factory("deepseek-chat", client=client, adapter="litellm")

# Together AI
llm = llm_factory("mistral-7b", client=client, adapter="litellm")
```

## 전체 평가 예제

```python
from datasets import Dataset
from ragas import evaluate
from ragas.llms import llm_factory
from ragas.metrics import (
    ContextPrecision,
    ContextRecall,
    Faithfulness,
    AnswerCorrectness,
)

# Initialize LLM with your provider
import google.generativeai as genai

genai.configure(api_key="...")
client = genai.GenerativeModel("gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)

# Create evaluation dataset
data = {
    "question": ["What is the capital of France?"],
    "answer": ["Paris"],
    "contexts": [["France is in Europe. Paris is its capital."]],
    "ground_truth": ["Paris"],
}
dataset = Dataset.from_dict(data)

# Define metrics
metrics = [
    ContextPrecision(llm=llm),
    ContextRecall(llm=llm),
    Faithfulness(llm=llm),
    AnswerCorrectness(llm=llm),
]

# Evaluate
results = evaluate(dataset, metrics=metrics)
print(results)
```

## 문제 해결

### "Unknown adapter: xyz"

유효한 어댑터 이름을 사용하고 있는지 확인하세요.

```python
# Valid: "instructor" or "litellm"
llm = llm_factory("model", client=client, adapter="instructor")

# Invalid: "dspy" (not yet implemented)
# llm = llm_factory("model", client=client, adapter="dspy")  # Error!
```

### "Failed to initialize provider client"

다음을 확인하세요.

1. 클라이언트가 올바르게 초기화되었는지
2. API 키가 유효한지
3. 어댑터가 공급자를 지원하는지

```python
# Check if adapter can handle your provider
from ragas.llms.adapters import auto_detect_adapter

adapter = auto_detect_adapter(client, "my-provider")
print(f"Will use: {adapter}")
```

### 어댑터 불일치

자동 감지가 대부분의 경우를 처리하지만, 명시적으로 선택하는 것이 도움이 될 수 있습니다.

```python
# If auto-detection picks the wrong adapter:
llm = llm_factory(
    "model",
    provider="provider-name",
    client=client,
    adapter="litellm",  # Explicit override
)
```

## 마이그레이션 안내

### 텍스트 전용에서 구조화된 출력으로

텍스트 전용 LLM 사용에서 업그레이드하는 경우:

```python
# Before (deprecated)
# from ragas.llms import LangchainLLMWrapper
# llm = LangchainLLMWrapper(langchain_llm)

# After (new way)
from ragas.llms import llm_factory

llm = llm_factory("gpt-4o", client=client)
```

### 공급자 전환하기

OpenAI에서 Gemini로 전환하려면 다음과 같이 합니다.

```python
# Before: OpenAI
from openai import OpenAI

client = OpenAI(api_key="...")
llm = llm_factory("gpt-4o", client=client)

# After: Gemini (similar code pattern!)
import google.generativeai as genai

genai.configure(api_key="...")
client = genai.GenerativeModel("gemini-2.0-flash")
llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
# Adapter automatically switches to LiteLLM for google provider
```

## 함께 보기

- [Gemini 통합 안내서](integrations/gemini.md) - 자세한 Gemini 설정입니다
- [LLM Factory 레퍼런스](https://docs.ragas.io/en/stable/howtos/llm-factory/) - 전체 API 레퍼런스입니다
- [지표 문서](../concepts/metrics/index.md) - LLM과 함께 지표를 사용하는 방법입니다
