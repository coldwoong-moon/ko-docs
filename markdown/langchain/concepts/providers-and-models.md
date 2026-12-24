<!-- 원문: https://docs.langchain.com/oss/python/concepts/providers-and-models | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 제공자와 모델

LangChain이 제공자를 사용해 모든 제공자의 모든 모델에 단일 API를 제공하는 방식 이해하기

LangChain은 모든 제공자의 모델을 다루는 하나의 통합 API를 제공합니다. 제공자 패키지를 설치하고, 모델 이름을 고르고, 개발을 시작하세요. OpenAI, Anthropic, Google, 기타 지원되는 어떤 제공자를 사용하든 같은 코드가 작동합니다.

```mermaid
graph LR
    subgraph "Your code"
        A["LangChain API<br/>(invoke, stream, bind_tools)"]
    end

    subgraph "Providers"
        B["OpenAI"]
        C["Anthropic"]
        D["Google"]
        E["AWS Bedrock"]
        F["...and more"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    A --> F

    classDef code fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef provider fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class A code
    class B,C,D,E,F provider
```

## 모든 모델을 위한 하나의 API

모든 LangChain 채팅 모델은 제공자와 관계없이 같은 인터페이스를 구현합니다. 따라서 다음을 할 수 있습니다.

- 애플리케이션 로직을 다시 작성하지 않고 **제공자 교체하기**
- 동일한 코드로 **모델을 나란히 비교하기**
- 모든 제공자에서 [도구 호출](../tools.md), [구조화된 출력](../structured-output.md), [스트리밍](../streaming.md) 같은 **고급 기능 사용하기**

```python
from langchain.chat_models import init_chat_model

openai_model = init_chat_model("openai:gpt-6.1-sol")
anthropic_model = init_chat_model("anthropic:claude-opus-4-8")
google_model = init_chat_model("google-genai:gemini-3.1-pro-preview")

for model in [openai_model, anthropic_model, google_model]:
    response = model.invoke("Explain quantum computing in one sentence.")
    print(response.text)
```

## 제공자란?

**제공자(provider)**는 AI 모델을 호스팅하고 API를 통해 노출하는 회사나 플랫폼입니다. OpenAI, Anthropic, Google, AWS Bedrock 등이 있습니다.

LangChain에서 각 제공자에는 그 제공자의 모델에 대한 표준 LangChain 인터페이스를 구현하는 전용 **통합 패키지**(예: `langchain-openai`, `langchain-anthropic`)가 있습니다. 이는 다음을 뜻합니다.

- 적절한 버전 관리와 의존성 관리를 갖춘 제공자별 **전용 패키지**
- 필요할 때 사용할 수 있는 **제공자별 기능**(예: OpenAI의 Responses API, Anthropic의 확장된 사고)
- 환경 변수를 통한 **자동 API 키 처리**

```shell
uv add langchain-openai       # For OpenAI models
uv add langchain-anthropic    # For Anthropic models
uv add langchain-google-genai # For Google models
```

제공자 패키지의 전체 목록은 [통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

## 모델 이름 찾기

각 제공자는 채팅 모델을 초기화할 때 전달하는 특정 모델 이름을 지원합니다. 모델을 지정하는 방법은 두 가지입니다.

=== "제공자 접두사 형식"

    ```python
    from langchain.chat_models import init_chat_model

    model = init_chat_model("openai:gpt-6.1-sol")
    ```

=== "클래스 직접 인스턴스화"

    ```python
    from langchain_openai import ChatOpenAI

    model = ChatOpenAI(model="gpt-6.1-sol")
    ```

`provider:model` 형식은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model) 레퍼런스에 나열된 제공자 키에서만 작동합니다. 통합 패키지를 설치해도 새 제공자 키가 등록되지는 않습니다. 일부 모델 이름에서는 `init_chat_model`이 이름으로 제공자를 추론합니다. 예를 들어 `gpt-6.1-sol`은 OpenAI로 추론합니다.

`init_chat_model`이 제공자를 지원하지 않으면 통합 패키지의 채팅 모델 클래스를 인스턴스화하세요. 인스턴스는 같은 [BaseChatModel](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel) 인터페이스를 사용합니다. 모델을 호출하는 방식을 바꾸지 않고 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 전달하거나 기존 체인에서 사용할 수 있습니다.

제공자가 제공하는 모델 이름을 찾으려면 제공자의 자체 문서를 참고하세요. 널리 쓰이는 제공자는 다음과 같습니다.

| 제공자 | 모델 이름을 찾는 곳 |
| :--- | :--- |
| [OpenAI](https://docs.langchain.com/oss/python/integrations/providers/openai) | [OpenAI 모델 페이지](https://platform.openai.com/docs/models) |
| [Anthropic](https://docs.langchain.com/oss/python/integrations/providers/anthropic) | [Anthropic 모델 페이지](https://docs.anthropic.com/en/docs/about-claude/models) |
| [Google](https://docs.langchain.com/oss/python/integrations/providers/google) | [Google AI 모델 페이지](https://ai.google.dev/gemini-api/docs/models) |
| [AWS Bedrock](https://docs.langchain.com/oss/python/integrations/providers/aws) | [Bedrock 지원 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/models-supported.html) |
| [Ollama](https://docs.langchain.com/oss/python/integrations/providers/ollama) | [Ollama 모델 라이브러리](https://ollama.com/library) |
| [Groq](https://docs.langchain.com/oss/python/integrations/providers/groq) | [Groq 지원 모델](https://console.groq.com/docs/models) |

## 새 모델 바로 사용하기

LangChain 제공자 패키지는 모델 이름을 제공자의 API에 직접 전달하므로, 제공자가 새 모델을 출시하는 즉시 사용할 수 있습니다(LangChain 업데이트 불필요). 새 모델 이름을 전달하기만 하면 됩니다.

```python
model = init_chat_model("google_genai:gemini-mythos")
```

제공자 패키지 버전이 모델에 필요한 API 버전을 지원하는 한 새 모델 이름은 바로 작동합니다. 대부분의 경우 모델 릴리스는 하위 호환되며 패키지 업데이트가 필요하지 않습니다.

## 모델 역량

제공자와 모델마다 지원하는 기능이 다릅니다.
채팅 모델 통합과 역량의 목록은 [채팅 모델 통합 페이지](https://docs.langchain.com/oss/python/integrations/chat)를 참고하세요.

## 라우터와 프록시

**라우터**(프록시나 게이트웨이라고도 함)를 사용하면 하나의 API와 자격 증명으로 여러 제공자의 모델에 접근할 수 있습니다. 청구를 단순화하고, 통합을 변경하지 않고 모델을 전환할 수 있게 하고, 자동 폴백과 부하 분산 같은 기능을 제공합니다.

| 제공자 | 통합 | 설명 |
| :------- | :---------- | :---------- |
| [OpenRouter](https://openrouter.ai/) | [`ChatOpenRouter`](https://docs.langchain.com/oss/python/integrations/chat/openrouter) | OpenAI, Anthropic, Google, Meta 등의 모델에 대한 통합 접근 |
| [Vercel AI Gateway](https://vercel.com/docs/ai-gateway) | [`ChatOpenAI`](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway) | 제공자 폴백과 지출 추적을 갖춘, OpenAI, Anthropic, Google 등의 모델에 대한 통합 접근 |
| [LiteLLM](https://www.litellm.ai/) | [`ChatLiteLLM`](https://docs.langchain.com/oss/python/integrations/chat/litellm) | 라우팅, 폴백, 지출 추적을 갖춘 100개 이상의 제공자를 위한 통합 인터페이스 |

라우터는 다음을 원할 때 유용합니다.

- 하나의 API 키와 청구 계정으로 **많은 제공자에 접근하기**
- 여러 제공자 자격 증명을 관리하지 않고 **모델을 동적으로 전환하기**
- 기본 모델이 실패하면 다른 모델로 자동으로 재시도하는 **폴백 모델 사용하기**

```python
from langchain.chat_models import init_chat_model

model = init_chat_model("openrouter:anthropic/claude-sonnet-4-6")
response = model.invoke("Hello!")
```

## OpenAI 호환 엔드포인트

많은 제공자가 OpenAI의 [Chat Completions API](https://platform.openai.com/docs/api-reference/chat)와 호환되는 엔드포인트를 제공합니다. 사용자 지정 `base_url`과 함께 [`ChatOpenAI`](https://docs.langchain.com/oss/python/integrations/chat/openai)를 사용해 연결할 수 있습니다.

```python
from langchain_openai import ChatOpenAI

model = ChatOpenAI(
    base_url="https://your-provider.com/v1",
    api_key="your-api-key",
    model="provider-model-name",
)
```

!!! warning

    `ChatOpenAI`는 [공식 OpenAI API 명세](https://github.com/openai/openai-openapi)만 대상으로 합니다. 서드파티 제공자의 비표준 응답 필드는 추출되거나 보존되지 않습니다. 비표준 기능에 접근해야 하면 전용 제공자 패키지나 라우터를 사용하세요.

## 다음 단계

- **[모델 안내서](../models.md)**

    호출, 스트리밍, 배치, 도구 호출 등 모델을 사용하는 방법을 알아봅니다.

- **[채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat)**

    모든 채팅 모델 통합과 역량을 살펴봅니다.

- **[모든 제공자](https://docs.langchain.com/oss/python/integrations/providers/overview)**

    제공자 패키지와 통합의 전체 목록을 확인합니다.

- **[에이전트](../agents.md)**

    모델을 추론 엔진으로 사용하는 에이전트를 만듭니다.
