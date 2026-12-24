<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/configuring-the-llm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# LLM 설정하기

LLM 평가자가 평가 입력에 점수를 매기려면 LLM이 필요합니다. Phoenix evals는 특정 제공자에 종속되지 않으며 거의 모든 파운데이션 모델에서 동작합니다.

## Python 설정

Phoenix evals Python 패키지는 어댑터 패턴으로 기반 클라이언트 SDK를 감싸 통일된 인터페이스를 제공합니다. 각 어댑터는 매개변수를 기반 클라이언트에 그대로 전달하므로 네이티브 SDK와 같은 설정 옵션을 사용할 수 있습니다.

- **클라이언트 설정 매개변수**(예: `api_key`, `base_url`, `api_version`)는 `LLM` 인스턴스를 만들 때 `**kwargs`로 전달합니다. 클라이언트 자체를 설정합니다.
- **모델 호출 매개변수**(예: `temperature`, `max_tokens`, `top_p`)는 평가자를 만들 때 `**kwargs`로 전달합니다. 모델이 응답을 생성하는 방식을 제어합니다. 어댑터의 SDK가 받는 매개변수만 전달하세요. 예를 들어 `anthropic` 1.0 이상은 `temperature`나 `top_p`를 받지 않습니다.

각 어댑터의 자세한 정보와 예제는 아래 절에서 확인할 수 있습니다.

`LLM`을 만들 때 다음을 지정합니다.

- `provider`: 제공자 이름(예: `"openai"`, `"azure"`, `"anthropic"`)
- `model`: 모델 식별자
- `client`(선택 사항): 여러 클라이언트 SDK가 설치된 경우 사용할 SDK(예: `"openai"`, `"langchain"`, `"litellm"`)
- `sync_client_kwargs`(선택 사항): 동기 클라이언트에만 전달되는 클라이언트 설정
- `async_client_kwargs`(선택 사항): 비동기 클라이언트에만 전달되는 클라이언트 설정
- `**kwargs`: 동기와 비동기 클라이언트 생성자 모두에 전달되는 클라이언트 설정 매개변수.

현재 지원되는 LLM 제공자와 사용 가능 여부를 보려면 `show_provider_availability` 함수를 사용하세요.

```python
from phoenix.evals.llm import show_provider_availability

show_provider_availability()
```

출력은 설치된 의존성에 따라 어떤 제공자를 사용할 수 있는지, 각 제공자에 어떤 클라이언트 SDK를 사용할 수 있는지 보여 줍니다.

```
📦 AVAILABLE PROVIDERS (sorted by client priority)
--------------------------------------------------------------------
Provider  | Status      | Client       | Dependencies                  
--------------------------------------------------------------------
azure     | ✓ Available | openai       | openai               
openai    | ✓ Available | openai       | openai               
openai    | ✓ Available | langchain    | langchain, langchain-openai
openai    | ✓ Available | litellm      | litellm              
anthropic | ✓ Available | anthropic    | anthropic            
anthropic | ✓ Available | langchain    | langchain, langchain-anthropic
anthropic | ✓ Available | litellm      | litellm              
google    | ✓ Available | google-genai | google-genai         
litellm   | ✓ Available | litellm      | litellm              
bedrock   | ✓ Available | litellm      | litellm, boto3       
vertex    | ✓ Available | litellm      | litellm              
```

`provider` 열은 지원되는 제공자를 보여 주며, 활성 Python 환경에 필요한 의존성이 설치되어 있으면 `status` 열에 "Available"이 표시됩니다. 한 제공자에 LLM 요청을 보내는 데 여러 클라이언트 SDK를 사용할 수 있으며, LLM 래퍼 클라이언트를 생성할 때 원하는 클라이언트 SDK를 지정할 수 있습니다.

### OpenAI 어댑터

**클라이언트**: `openai.OpenAI()` 또는 `openai.AsyncOpenAI()`
**호출**: `client.chat.completions.create()`
**문서**: [OpenAI Python Client](https://github.com/openai/openai-python#usage)

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator

# Client config → LLM creation
llm = LLM(
    provider="openai",
    model="gpt-4o",
    client="openai",
    api_key="your-api-key",  # Client config param
    timeout=30.0,  # Client config param
)

# Invocation params → Evaluator creation
evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    temperature=0.0,  # Invocation param
    max_tokens=100,  # Invocation param
)
```

### Azure OpenAI 어댑터

**클라이언트**: `openai.AzureOpenAI()` 또는 `openai.AsyncAzureOpenAI()`
**호출**: `client.chat.completions.create()`
**문서**: [Azure OpenAI Python SDK](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/migration?tabs=python-new%2Cpython-new#authentication)
**참고**: `model` 매개변수는 Azure 배포 이름이어야 합니다.

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator

llm = LLM(
    provider="azure",
    model="gpt-4o-deployment",  # Azure deployment name
    api_key="your-azure-api-key",
    api_version="2024-02-15-preview",
    azure_endpoint="https://your-resource.openai.azure.com",
)

evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    temperature=0.0,
    max_tokens=100,
)
```

### LiteLLM 어댑터

**클라이언트**: 가벼운 래퍼(전통적인 클라이언트 객체 없음)
**호출**: `litellm.completion()` 또는 `litellm.acompletion()`
**문서**: [LiteLLM Documentation](https://docs.litellm.ai/docs/providers)
**참고**: 모델 이름은 제공자 경로 형식인 `{provider}/{model}`을 사용해야 합니다(예: `"x-ai/grok-2"`).

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator
import os

os.environ["XAI_API_KEY"] = "your-xai-api-key"

llm = LLM(
    provider="litellm",
    model="x-ai/grok-2",  # Provider route format
    client="litellm",
)

evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    temperature=0.0,
    max_tokens=100,
)
```

### LangChain 어댑터

**클라이언트**: LangChain 채팅 모델 클래스(예: `langchain_openai.ChatOpenAI`, `langchain_anthropic.ChatAnthropic`)
**호출**: `client.invoke()` 또는 `client.predict()`
**문서**: [LangChain OpenAI](https://python.langchain.com/docs/integrations/chat/openai/), [LangChain Anthropic](https://python.langchain.com/docs/integrations/chat/anthropic/)

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator

llm = LLM(
    provider="openai",
    model="gpt-4o",
    client="langchain",
    api_key="your-api-key",
)

evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    temperature=0.0,
    max_tokens=100,
)
```

### Anthropic 어댑터

**클라이언트**: `anthropic.Anthropic()` 또는 `anthropic.AsyncAnthropic()`
**호출**: `client.messages.create()`
**문서**: [Anthropic Python SDK](https://github.com/anthropics/anthropic-sdk-python#usage)
**참고**: `max_tokens`는 필수이며 평가자를 만들 때 지정하지 않으면 기본값은 4096입니다. `anthropic` 1.0 이상은 `temperature`, `top_p`, `top_k`를 받지 않습니다. 이 중 하나를 전달하면 평가자가 `TypeError`를 발생시킵니다.

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator

llm = LLM(
    provider="anthropic",
    model="claude-sonnet-4-6",
    api_key="your-anthropic-api-key",
    timeout=30.0,
)

evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    max_tokens=1024,
)
```

### Google GenAI 어댑터

**클라이언트**: `google.genai.Client()`
**호출**: `client.models.generate_content()`
**문서**: [Google GenAI Python SDK](https://github.com/google/generative-ai-python)

```python
from phoenix.evals.llm import LLM
from phoenix.evals import ClassificationEvaluator

llm = LLM(
    provider="google",
    model="gemini-3.6-flash",
    api_key="your-google-api-key",  # or set env var
)

evaluator = ClassificationEvaluator(
    name="example",
    prompt_template="Classify: {input}",
    choices={"positive": 1, "negative": 0},
    llm=llm,
    temperature=0.0,
)
```

### 동기/비동기 클라이언트를 따로 설정하기

일부 제공자(OpenAI, Anthropic)는 내부적으로 동기와 비동기 SDK 클라이언트를 따로 만듭니다. `sync_client_kwargs`와 `async_client_kwargs` 매개변수를 사용하면 한 클라이언트 유형에만 적용되는 설정을 전달할 수 있으며, 다음과 같은 경우에 유용합니다.

- **서로 다른 타임아웃**: 비동기 일괄 작업에 더 긴 타임아웃
- **서로 다른 HTTP 클라이언트**: 동기와 비동기에 각각 사용자 지정 httpx 클라이언트
- **서로 다른 재시도 설정**: 일괄 비동기 호출에 더 적극적인 재시도

**예제: 동기와 비동기 클라이언트에 서로 다른 타임아웃**

```python
from phoenix.evals.llm import LLM

llm = LLM(
    provider="openai",
    model="gpt-4o",
    api_key="your-api-key",
    sync_client_kwargs={"timeout": 30.0},
    async_client_kwargs={"timeout": 120.0},
)
```

**예제: 사용자 지정 HTTP 클라이언트**

```python
import httpx
from phoenix.evals.llm import LLM

llm = LLM(
    provider="openai",
    model="gpt-4o",
    api_key="your-api-key",
    sync_client_kwargs={"http_client": httpx.Client(timeout=30.0)},
    async_client_kwargs={"http_client": httpx.AsyncClient(timeout=120.0)},
)
```

## TypeScript 설정

TypeScript 평가 라이브러리는 모델 추상화에 [AI SDK의](https://sdk.vercel.ai/docs) `LanguageModel` 타입을 사용합니다. 모델은 AI SDK 제공자 함수로 만들어 평가자에 직접 전달합니다.

### 설치

```bash
# Install model provider(s) separately based on your needs
npm install @ai-sdk/openai      # For OpenAI models
npm install @ai-sdk/anthropic   # For Anthropic models  
npm install @ai-sdk/google      # For Google models
npm install @ai-sdk/azure       # For Azure OpenAI models
```

### 모델 제공자 설정하기

모델 제공자를 임포트해 설정한 다음 평가자에 전달합니다.

```typescript
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";

// OpenAI model
const openaiModel = openai("gpt-6-luna");

// Anthropic model
const anthropicModel = anthropic("claude-sonnet-4-6");
```

AI SDK는 환경 변수(예: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`)로 인증을 처리하며, 설정을 직접 전달할 수도 있습니다.

```typescript
import { createOpenAI } from "@ai-sdk/openai";
import { createAzure } from "@ai-sdk/azure";

// OpenAI with custom configuration
const openai = createOpenAI({
  apiKey: "my-openai-api-key",
  baseURL: "https://custom-endpoint.com/v1",
});
const model = openai("gpt-6-luna");

// Azure OpenAI
const azure = createAzure({
  apiKey: "your-azure-api-key",
  resourceName: "your-resource-name",
});
const azureModel = azure("your-deployment-name");
```

### LLM 평가자와 함께 사용하기

```typescript
import { createClassificationEvaluator } from "@arizeai/phoenix-evals";
import { openai } from "@ai-sdk/openai";

const model = openai("gpt-6-luna");

// Create a classification evaluator
const evaluator = createClassificationEvaluator({
  name: "factual_check",
  model,
  choices: { factual: 1, hallucinated: 0 },
  promptTemplate: "Your evaluation prompt here: {input}",
});
```

### 호출 매개변수

모델 호출 매개변수(`temperature`, `maxTokens` 등)는 내부의 AI SDK `generateObject` 호출로 전달됩니다. 하지만 현재 TypeScript 타입 정의는 `CreateClassifierArgs`나 `CreateClassificationEvaluatorArgs`에 이러한 매개변수를 명시적으로 포함하지 않으므로, 직접 전달하려고 하면 TypeScript가 타입 오류를 표시합니다.

**참고**: 호출 매개변수는 런타임에 동작하지만(`createClassifierFn`의 `...rest` 스프레드로 캡처되어 `generateObject`로 전달됨) TypeScript는 컴파일 시점에 타입 오류를 표시합니다. AI SDK는 모델 수준에서 기본 호출 매개변수 설정을 지원하지 않으므로, 호출 매개변수를 사용하려면 아래 예제와 같이 타입 단언을 사용해야 합니다.

```typescript
const evaluator = createClassificationEvaluator({
  name: "factual_check",
  model,
  choices: { factual: 1, hallucinated: 0 },
  promptTemplate: "Your evaluation prompt here: {input}",
  temperature: 0.0,
  maxTokens: 100,
} as any);
```

더 많은 설정 옵션과 제공자별 설정은 [AI SDK 문서](https://sdk.vercel.ai/providers/ai-sdk-providers)를 참고하세요.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [LLM 심사자 작성하기](custom-llm-evaluators.md): 직접 만든 심사자에서 모델을 사용합니다.
