<!-- 원문: https://docs.langchain.com/oss/python/langchain/models | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델

LangChain 에이전트의 추론 엔진인 채팅 모델을 초기화하고 설정합니다. 도구 호출, 구조화된 출력, 멀티모달 입력을 지원합니다.

[LLM](https://en.wikipedia.org/wiki/Large_language_model)은 사람처럼 텍스트를 해석하고 생성할 수 있는 강력한 AI 도구입니다. 작업마다 특별한 훈련을 하지 않아도 콘텐츠 작성, 언어 번역, 요약, 질문 답변을 할 수 있을 만큼 다재다능합니다.

텍스트 생성 외에도 많은 모델이 다음을 지원합니다.

* [도구 호출](#tool-calling): 데이터베이스 쿼리나 API 호출 같은 외부 도구를 호출하고 결과를 응답에 사용합니다.
* [구조화된 출력](#structured-output): 모델의 응답이 정의된 형식을 따르도록 제한합니다.
* [멀티모달](#multimodal): 이미지, 오디오, 비디오처럼 텍스트가 아닌 데이터를 처리하고 반환합니다.
* [추론](#reasoning): 모델이 결론에 도달하기 위해 여러 단계의 추론을 수행합니다.

모델은 [에이전트](agents.md)의 추론 엔진입니다. 어떤 도구를 호출할지, 결과를 어떻게 해석할지, 언제 최종 답변을 제공할지 결정하면서 에이전트의 의사 결정 과정을 이끕니다.

선택한 모델의 품질과 기능은 에이전트의 기본 신뢰성과 성능에 직접 영향을 미칩니다. 모델마다 잘하는 작업이 다릅니다. 어떤 모델은 복잡한 지시를 따르는 데, 어떤 모델은 구조화된 추론에 더 뛰어나며, 어떤 모델은 더 많은 정보를 처리할 수 있는 더 큰 컨텍스트 윈도를 지원합니다.

LangChain의 표준 모델 인터페이스를 통해 여러 제공자 통합을 사용할 수 있으므로, 모델을 실험하고 전환하면서 사용 사례에 가장 잘 맞는 모델을 쉽게 찾을 수 있습니다.

제공자별 통합 정보와 기능은 해당 제공자의 [채팅 모델 페이지](https://docs.langchain.com/oss/python/integrations/chat)를 참고하세요.

!!! tip

    [LangSmith](https://docs.langchain.com/langsmith/observability)는 각 모델 호출을 추적하므로 제공자를 비교하고, 도구 라우팅을 살펴보고, 실패를 디버깅할 수 있습니다. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요.

    트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

## 기본 사용법

모델은 두 가지 방식으로 사용할 수 있습니다.

1. **에이전트와 함께**: [에이전트](agents.md#model)를 만들 때 모델을 동적으로 지정할 수 있습니다.
2. **단독으로**: 에이전트 프레임워크 없이 텍스트 생성, 분류, 추출 같은 작업을 위해 (에이전트 루프 바깥에서) 모델을 직접 호출할 수 있습니다.

두 경우 모두 같은 모델 인터페이스가 작동하므로, 간단하게 시작한 다음 필요에 따라 더 복잡한 에이전트 기반 워크플로로 확장할 수 있습니다.

### 모델 초기화하기

[`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 사용해 팩토리가 지원하는 제공자의 채팅 모델을 단독으로 초기화합니다.

=== "OpenAI"

    👉 [OpenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = init_chat_model("gpt-6.1-sol")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = ChatOpenAI(model="gpt-6.1-sol")
        ```

=== "Anthropic"

    👉 [Anthropic 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/anthropic)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[anthropic]"
        ```

    === "uv"

        ```bash
        uv add "langchain[anthropic]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = init_chat_model("claude-sonnet-4-6")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_anthropic import ChatAnthropic

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = ChatAnthropic(model="claude-sonnet-4-6")
        ```

=== "Azure"

    👉 [Azure 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/azure_chat_openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = init_chat_model(
            "azure_openai:gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import AzureChatOpenAI

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = AzureChatOpenAI(
            model="gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
        )
        ```

=== "Google Gemini"

    👉 [Google GenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[google-genai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[google-genai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["GOOGLE_API_KEY"] = "..."

        model = init_chat_model("google_genai:gemini-4-hydrogen")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_google_genai import ChatGoogleGenerativeAI

        os.environ["GOOGLE_API_KEY"] = "..."

        model = ChatGoogleGenerativeAI(model="gemini-4-hydrogen")
        ```

=== "AWS Bedrock"

    👉 [AWS Bedrock 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[aws]"
        ```

    === "uv"

        ```bash
        uv add "langchain[aws]"
        ```

    === "init_chat_model"

        ```python
        from langchain.chat_models import init_chat_model

        # Follow the steps here to configure your credentials:
        # https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html

        model = init_chat_model(
            "us.anthropic.claude-sonnet-4-6",
            model_provider="bedrock_converse",
        )
        ```

    === "모델 클래스"

        ```python
        from langchain_aws import ChatBedrock

        model = ChatBedrock(model="us.anthropic.claude-sonnet-4-6")
        ```

=== "HuggingFace"

    👉 [HuggingFace 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/huggingface)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[huggingface]"
        ```

    === "uv"

        ```bash
        uv add "langchain[huggingface]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        model = init_chat_model(
            "microsoft/Phi-3-mini-4k-instruct",
            model_provider="huggingface",
            temperature=0.7,
            max_tokens=1024,
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        llm = HuggingFaceEndpoint(
            repo_id="microsoft/Phi-3-mini-4k-instruct",
            temperature=0.7,
            max_length=1024,
        )
        model = ChatHuggingFace(llm=llm)
        ```

=== "OpenRouter"

    👉 [OpenRouter 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openrouter)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain-openrouter"
        ```

    === "uv"

        ```bash
        uv add "langchain-openrouter"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = init_chat_model(
            "auto",
            model_provider="openrouter",
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openrouter import ChatOpenRouter

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = ChatOpenRouter(model="auto")
        ```

=== "Vercel AI Gateway"

    👉 [Vercel AI Gateway 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = init_chat_model(
            "openai:anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = ChatOpenAI(
            model="anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

```python
response = model.invoke("Why do parrots talk?")
```

모델 [매개변수](#parameters)를 전달하는 방법을 포함한 자세한 내용은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 참고하세요.

### 지원되는 제공자와 모델

LangChain은 전용 통합 패키지를 통해 모든 주요 모델 제공자를 지원합니다. 각 제공자 패키지는 같은 표준 인터페이스를 구현하므로 애플리케이션 로직을 다시 작성하지 않고 제공자를 바꿀 수 있습니다. 제공자 패키지가 모델 이름을 제공자의 API에 직접 전달하므로, LangChain을 업데이트하지 않아도 새 모델 이름이 바로 작동합니다.

[지원되는 제공자의 전체 목록](https://docs.langchain.com/oss/python/integrations/providers/overview)을 살펴보거나, LangChain에서 제공자, 패키지, 모델 이름이 함께 작동하는 방식에 대한 개념 설명은 [제공자와 모델](concepts/providers-and-models.md)을 참고하세요.

### 주요 메서드

- **[Invoke](#invoke)**

    모델이 메시지를 입력으로 받아 전체 응답을 생성한 뒤 메시지를 출력합니다.

- **[Stream](#stream)**

    모델을 호출하되 출력이 생성되는 대로 실시간으로 스트리밍합니다.

- **[Batch](#batch)**

    더 효율적인 처리를 위해 여러 요청을 묶어 모델에 보냅니다.

!!! info

    채팅 모델 외에도 LangChain은 임베딩 모델과 벡터 저장소 같은 인접 기술을 지원합니다. 자세한 내용은 [통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

## 매개변수

채팅 모델은 동작을 설정하는 데 사용할 수 있는 매개변수를 받습니다. 지원되는 전체 매개변수는 모델과 제공자마다 다르지만, 표준 매개변수는 다음과 같습니다.

- `model`(`string`, 필수)

    제공자에서 사용하려는 특정 모델의 이름 또는 식별자. '{model_provider}:{model}' 형식(예: 'openai:o1')을 사용해 모델과 제공자를 하나의 인수로 함께 지정할 수도 있습니다.

- `api_key` (`string`)

    모델 제공자에 인증하는 데 필요한 키. 보통 모델 사용을 신청할 때 발급됩니다. <abbr title="프로그램 바깥에서, 보통 운영 체제나 마이크로서비스에 내장된 기능으로 값을 설정하는 변수.">환경 변수</abbr>를 설정해 접근하는 경우가 많습니다.

- `temperature` (`number`)

    모델 출력의 무작위성을 제어합니다. 값이 높을수록 응답이 더 창의적이고, 낮을수록 더 결정적입니다.

- `max_tokens` (`number`)

    응답의 총 <abbr title="모델이 읽고 생성하는 기본 단위. 제공자마다 정의가 다를 수 있지만 일반적으로 단어 전체나 일부를 나타냅니다.">토큰</abbr> 수를 제한해 출력의 길이를 사실상 제어합니다.

- `timeout` (`number`)

    요청을 취소하기 전에 모델의 응답을 기다리는 최대 시간(초).

- `max_retries`(`number`, 기본값: `6`)

    네트워크 타임아웃이나 속도 제한 같은 문제로 요청이 실패했을 때 시스템이 요청을 다시 보내는 최대 시도 횟수. 재시도에는 지터를 적용한 지수 백오프를 사용합니다. 네트워크 오류, 속도 제한(429), 서버 오류(5xx)는 자동으로 재시도합니다. 401(인증되지 않음)이나 404 같은 클라이언트 오류는 재시도하지 않습니다. 불안정한 네트워크에서 오래 실행되는 [에이전트](https://docs.langchain.com/oss/python/deepagents/overview) 작업에는 이 값을 10~15로 늘리는 것을 고려하세요.

[`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 사용할 때는 이 매개변수들을 인라인 <abbr title="임의의 키워드 인수">`**kwargs`</abbr>로 전달합니다([자세히 알아보기](https://www.w3schools.com/python/python_args_kwargs.asp)).

```python title="Initialize using model parameters"
model = init_chat_model(
    "claude-sonnet-4-6",
    # Kwargs passed to the model:
    temperature=0.7,
    timeout=30,
    max_tokens=1000,
    max_retries=6,  # Default; increase for unreliable networks
)
```

### 연결 복원력

대부분의 LangChain 채팅 모델 통합은 실패한 API 요청을 지수 백오프로 자동 재시도합니다. 네트워크 오류, 속도 제한(429), 서버 오류(5xx)를 재시도합니다. 401(인증되지 않음)이나 404 같은 클라이언트 오류는 재시도하지 않습니다.

모델이 기본적으로 재시도하는 횟수는 통합마다 다릅니다. 예를 들어 `ChatOpenAI`와 `ChatAnthropic`은 최대 **2번**, `ChatGoogleGenerativeAI`는 최대 **6번** 재시도하며, `ChatOllama`는 재시도하지 않습니다.

모델을 만들 때 `max_retries`와 `timeout`을 조정한 다음, 그 인스턴스를 `create_agent`나 `create_deep_agent`에 전달하거나 단독으로 호출할 수 있습니다.

```python
from langchain.chat_models import init_chat_model

model = init_chat_model(
    "google_genai:gemini-4-hydrogen",
    max_retries=10,  # Increase for unreliable networks (default: 6)
    timeout=120,  # Seconds; increase for slow connections
)
```

!!! tip

    불안정한 네트워크에서 오래 실행되는 에이전트 그래프에는 더 높은 `max_retries`(예: 10~15)와, 실패가 발생해도 진행 상황이 유지되도록 [체크포인터](https://docs.langchain.com/oss/python/langgraph/persistence)를 고려하세요.

!!! info

    각 채팅 모델 통합에는 제공자별 기능을 제어하는 추가 매개변수가 있을 수 있습니다.

    예를 들어 [`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI)에는 OpenAI Responses API와 Completions API 중 무엇을 사용할지 지정하는 `use_responses_api`가 있습니다.

    특정 채팅 모델이 지원하는 모든 매개변수를 확인하려면 [채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat) 페이지로 이동하세요.

---

## 호출

출력을 생성하려면 채팅 모델을 호출해야 합니다. 주요 호출 메서드는 세 가지이며, 각각 알맞은 사용 사례가 다릅니다.

### Invoke

모델을 호출하는 가장 간단한 방법은 메시지 하나나 메시지 리스트로 [`invoke()`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/invoke)를 사용하는 것입니다.

```python title="Single message"
response = model.invoke("Why do parrots have colorful feathers?")
print(response)
```

대화 이력을 나타내기 위해 메시지 리스트를 채팅 모델에 제공할 수 있습니다. 각 메시지에는 대화에서 누가 메시지를 보냈는지 모델에 알려 주는 역할이 있습니다.

역할, 타입, 콘텐츠에 대한 자세한 내용은 [메시지](messages.md) 안내서를 참고하세요.

```python title="Dictionary format"
conversation = [
    {"role": "system", "content": "You are a helpful assistant that translates English to French."},
    {"role": "user", "content": "Translate: I love programming."},
    {"role": "assistant", "content": "J'adore la programmation."},
    {"role": "user", "content": "Translate: I love building applications."}
]

response = model.invoke(conversation)
print(response)  # AIMessage("J'adore créer des applications.")
```

```python title="Message objects"
from langchain.messages import HumanMessage, AIMessage, SystemMessage

conversation = [
    SystemMessage("You are a helpful assistant that translates English to French."),
    HumanMessage("Translate: I love programming."),
    AIMessage("J'adore la programmation."),
    HumanMessage("Translate: I love building applications.")
]

response = model.invoke(conversation)
print(response)  # AIMessage("J'adore créer des applications.")
```

!!! info

    호출의 반환 타입이 문자열이라면 LLM이 아니라 채팅 모델을 사용하고 있는지 확인하세요. 기존의 텍스트 완성 LLM은 문자열을 직접 반환합니다. LangChain 채팅 모델은 [`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI)(/oss/integrations/chat/openai)처럼 이름이 "Chat"으로 시작합니다.

### Stream

대부분의 모델은 출력 콘텐츠를 생성하는 동안 스트리밍할 수 있습니다. 출력을 점진적으로 표시하므로 스트리밍은 특히 긴 응답에서 사용자 경험을 크게 개선합니다.

[`stream()`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/stream)을 호출하면 출력 청크를 만들어지는 대로 내보내는 <abbr title="컬렉션의 각 항목에 순서대로 점진적으로 접근할 수 있게 해 주는 객체.">이터레이터</abbr>를 반환합니다. 루프를 사용해 각 청크를 실시간으로 처리할 수 있습니다.

=== "기본 텍스트 스트리밍"

    ```python
    for chunk in model.stream("Why do parrots have colorful feathers?"):
        print(chunk.text, end="|", flush=True)
    ```

=== "도구 호출, 추론, 기타 콘텐츠 스트리밍"

    ```python
    for chunk in model.stream("What color is the sky?"):
        for block in chunk.content_blocks:
            if block["type"] == "reasoning" and (reasoning := block.get("reasoning")):
                print(f"Reasoning: {reasoning}")
            elif block["type"] == "tool_call_chunk":
                print(f"Tool call chunk: {block}")
            elif block["type"] == "text":
                print(block["text"])
            else:
                ...
    ```

모델이 전체 응답을 생성한 뒤 단일 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)를 반환하는 [`invoke()`](#invoke)와 달리, `stream()`은 출력 텍스트의 일부를 담은 여러 [`AIMessageChunk`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessageChunk) 객체를 반환합니다. 중요한 점은 스트림의 각 청크가 더하기를 통해 전체 메시지로 모을 수 있도록 설계되었다는 것입니다.

```python title="Construct an AIMessage"
full = None  # None | AIMessageChunk
for chunk in model.stream("What color is the sky?"):
    full = chunk if full is None else full + chunk
    print(full.text)

# The
# The sky
# The sky is
# The sky is typically
# The sky is typically blue
# ...

print(full.content_blocks)
# [{"type": "text", "text": "The sky is typically blue..."}]
```

결과 메시지는 [`invoke()`](#invoke)로 생성한 메시지와 똑같이 다룰 수 있습니다. 예를 들어 메시지 이력에 모아 대화 컨텍스트로 모델에 다시 전달할 수 있습니다.

!!! warning

    스트리밍은 프로그램의 모든 단계가 청크 스트림을 처리할 줄 알 때만 작동합니다. 예를 들어 처리하기 전에 전체 출력을 메모리에 저장해야 하는 애플리케이션은 스트리밍을 지원하지 않는 애플리케이션입니다.

??? note "고급 스트리밍 주제"

    ??? note "이벤트 스트리밍"

        LangChain 채팅 모델은 `astream_events()`를 사용해 시맨틱 이벤트도 스트리밍할 수 있습니다.

        이벤트 타입과 기타 메타데이터로 필터링하기가 간단해지며, 백그라운드에서 전체 메시지를 집계합니다. 예제는 아래를 참고하세요.

        ```python
        async for event in model.astream_events("Hello"):

            if event["event"] == "on_chat_model_start":
                print(f"Input: {event['data']['input']}")

            elif event["event"] == "on_chat_model_stream":
                print(f"Token: {event['data']['chunk'].text}")

            elif event["event"] == "on_chat_model_end":
                print(f"Full message: {event['data']['output'].text}")

            else:
                pass
        ```

        ```text
        Input: Hello
        Token: Hi
        Token:  there
        Token: !
        Token:  How
        Token:  can
        Token:  I
        ...
        Full message: Hi there! How can I help today?
        ```

        !!! tip

            이벤트 타입과 기타 세부 사항은 [`astream_events()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.astream_events) 레퍼런스를 참고하세요.

    ??? note "채팅 모델의 '자동 스트리밍'"

        LangChain은 스트리밍 메서드를 명시적으로 호출하지 않아도 특정 경우에 스트리밍 모드를 자동으로 활성화해 채팅 모델의 스트리밍을 간단하게 만듭니다. 스트리밍하지 않는 invoke 메서드를 사용하면서도 채팅 모델의 중간 결과를 포함해 전체 애플리케이션을 스트리밍하고 싶을 때 특히 유용합니다.

        예를 들어 [LangGraph 에이전트](agents.md)에서는 노드 안에서 `model.invoke()`를 호출할 수 있지만, 스트리밍 모드로 실행 중이면 LangChain이 자동으로 스트리밍에 위임합니다.

        #### 작동 방식

        채팅 모델을 `invoke()`할 때 LangChain은 전체 애플리케이션을 스트리밍하려는 것을 감지하면 내부 스트리밍 모드로 자동 전환합니다. invoke를 사용한 코드 입장에서는 호출 결과가 같습니다. 하지만 채팅 모델이 스트리밍되는 동안 LangChain은 콜백 시스템에서 [`on_llm_new_token`](https://reference.langchain.com/python/langchain-core/callbacks/base/AsyncCallbackHandler/on_llm_new_token) 이벤트를 호출합니다.

        콜백 이벤트 덕분에 LangGraph의 `stream()`과 `astream_events()`가 채팅 모델의 출력을 실시간으로 보여 줄 수 있습니다.

### Batch

독립적인 요청들을 묶어 모델에 배치로 보내면 병렬로 처리할 수 있으므로 성능이 크게 향상되고 비용이 줄어듭니다.

```python title="Batch"
responses = model.batch([
    "Why do parrots have colorful feathers?",
    "How do airplanes fly?",
    "What is quantum computing?"
])
for response in responses:
    print(response)
```

!!! note

    이 절에서는 클라이언트 측에서 모델 호출을 병렬화하는 채팅 모델 메서드 [`batch()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch)를 설명합니다.

    [OpenAI](https://platform.openai.com/docs/guides/batch)나 [Anthropic](https://platform.claude.com/docs/en/build-with-claude/batch-processing#message-batches-api) 같은 추론 제공자가 지원하는 배치 API와는 **다릅니다**.

기본적으로 [`batch()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch)는 전체 배치의 최종 출력만 반환합니다. 개별 입력의 출력을 생성이 끝나는 대로 받으려면 [`batch_as_completed()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch_as_completed)로 결과를 스트리밍할 수 있습니다.

```python title="Yield batch responses upon completion"
for response in model.batch_as_completed([
    "Why do parrots have colorful feathers?",
    "How do airplanes fly?",
    "What is quantum computing?"
]):
    print(response)
```

!!! note

    [`batch_as_completed()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch_as_completed)를 사용하면 결과가 순서와 다르게 도착할 수 있습니다. 필요하면 원래 순서를 재구성할 수 있도록 각 결과에 입력 인덱스가 포함됩니다.

!!! tip

    [`batch()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch)나 [`batch_as_completed()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch_as_completed)로 많은 입력을 처리할 때는 병렬 호출의 최대 개수를 제어하고 싶을 수 있습니다. [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 딕셔너리의 [`max_concurrency`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 어트리뷰트를 설정하면 됩니다.

    ```python title="Batch with max concurrency"
    model.batch(
        list_of_inputs,
        config={
            'max_concurrency': 5,  # Limit to 5 parallel calls
        }
    )
    ```

    지원되는 어트리뷰트의 전체 목록은 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 레퍼런스를 참고하세요.

배치에 대한 자세한 내용은 [레퍼런스](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch)를 참고하세요.

---

## 도구 호출

모델은 데이터베이스에서 데이터 가져오기, 웹 검색, 코드 실행 같은 작업을 수행하는 도구의 호출을 요청할 수 있습니다. 도구는 다음 둘의 조합입니다.

1. 도구의 이름, 설명, 인수 정의를 포함하는 스키마(JSON 스키마인 경우가 많음)
2. 실행할 함수나 <abbr title="실행을 일시 중단했다가 나중에 재개할 수 있는 메서드">코루틴</abbr>.

!!! note

    "함수 호출(function calling)"이라는 용어를 들어 보았을 수 있습니다. 이 문서에서는 "도구 호출"과 같은 뜻으로 사용합니다.

사용자와 모델 사이의 기본적인 도구 호출 흐름은 다음과 같습니다.

```mermaid
sequenceDiagram
    participant U as User
    participant M as Model
    participant T as Tools

    U->>M: "What's the weather in SF and NYC?"
    M->>M: Analyze request & decide tools needed

    par Parallel Tool Calls
        M->>T: get_weather("San Francisco")
        M->>T: get_weather("New York")
    end

    par Tool Execution
        T-->>M: SF weather data
        T-->>M: NYC weather data
    end

    M->>M: Process results & generate response
    M->>U: "SF: 72°F sunny, NYC: 68°F cloudy"
```

정의한 도구를 모델이 사용할 수 있게 하려면 [`bind_tools`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/bind_tools)로 바인딩해야 합니다. 이후 호출에서 모델은 필요에 따라 바인딩된 도구를 호출할 수 있습니다.

일부 모델 제공자는 모델 또는 호출 매개변수로 활성화할 수 있는 <abbr title="웹 검색과 코드 인터프리터처럼 서버 측에서 실행되는 도구">내장 도구</abbr>를 제공합니다(예: [`ChatOpenAI`](https://docs.langchain.com/oss/python/integrations/chat/openai), [`ChatAnthropic`](https://docs.langchain.com/oss/python/integrations/chat/anthropic)). 자세한 내용은 해당 [제공자 레퍼런스](https://docs.langchain.com/oss/python/integrations/providers/overview)를 확인하세요.

!!! tip

    자세한 내용과 도구를 만드는 다른 방법은 [도구 안내서](tools.md)를 참고하세요.

```python title="Binding user tools" hl_lines="9"
from langchain.tools import tool

@tool
def get_weather(location: str) -> str:
    """Get the weather at a location."""
    return f"It's sunny in {location}."

model_with_tools = model.bind_tools([get_weather])

response = model_with_tools.invoke("What's the weather like in Boston?")
for tool_call in response.tool_calls:
    # View tool calls made by the model
    print(f"Tool: {tool_call['name']}")
    print(f"Args: {tool_call['args']}")
```

사용자 정의 도구를 바인딩하면 모델의 응답에 도구를 실행해 달라는 **요청**이 포함됩니다. [에이전트](agents.md)와 별개로 모델을 사용할 때는 요청된 도구를 직접 실행하고, 이후 추론에 사용할 수 있도록 결과를 모델에 돌려줘야 합니다. [에이전트](agents.md)를 사용하면 에이전트 루프가 도구 실행 루프를 처리해 줍니다.

아래에서 도구 호출을 사용하는 몇 가지 흔한 방법을 보여 줍니다.

??? note "도구 실행 루프"

    모델이 도구 호출을 반환하면 도구를 실행하고 결과를 모델에 다시 전달해야 합니다. 이렇게 하면 모델이 도구 결과를 사용해 최종 응답을 생성하는 대화 루프가 만들어집니다. LangChain에는 이 오케스트레이션을 처리하는 [에이전트](agents.md) 추상화가 있습니다.

    간단한 예는 다음과 같습니다.

    ```python title="Tool execution loop"
    # Bind (potentially multiple) tools to the model
    tools = [get_weather]
    tools_by_name = {tool.name: tool for tool in tools}
    model_with_tools = model.bind_tools(tools)

    # Step 1: Model generates tool calls
    messages = [{"role": "user", "content": "What's the weather in Boston?"}]
    ai_msg = model_with_tools.invoke(messages)
    messages.append(ai_msg)

    # Step 2: Execute tools and collect results
    for tool_call in ai_msg.tool_calls:
        # Execute the tool with the generated arguments
        tool = tools_by_name[tool_call["name"]]
        tool_result = tool.invoke(tool_call)
        messages.append(tool_result)

    # Step 3: Pass results back to model for final response
    final_response = model_with_tools.invoke(messages)
    print(final_response.text)
    # "The current weather in Boston is 72°F and sunny."
    ```

    도구가 반환하는 각 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)에는 원래 도구 호출과 일치하는 `tool_call_id`가 있어 모델이 결과와 요청을 연결하는 데 도움이 됩니다.

??? note "도구 호출 강제하기"

    기본적으로 모델은 사용자의 입력에 따라 바인딩된 도구 중 무엇을 사용할지 자유롭게 선택합니다. 하지만 모델이 특정 도구나 주어진 목록의 **아무** 도구나 반드시 사용하도록 도구 선택을 강제하고 싶을 수 있습니다.

    === "아무 도구나 강제 사용"

        ```python
        model_with_tools = model.bind_tools([tool_1], tool_choice="any")
        ```

    === "특정 도구 강제 사용"

        ```python
        model_with_tools = model.bind_tools([tool_1], tool_choice="tool_1")
        ```

    !!! warning

        호출을 강제하면 바인딩된 도구 중 요청에 맞는 것이 없어도 모델이 그중 하나를 호출합니다. 도구 필터나 라우터가 제외한 경우처럼 요청에 필요한 도구가 바인딩되어 있지 않으면, 모델이 대신 상태를 바꾸는 도구를 호출할 수 있습니다. 예를 들어 사용자는 티켓의 상태만 물었는데 티켓을 닫는 도구를 호출할 수 있습니다. 바인딩된 도구에 요청에 필요한 도구가 포함되어 있을 때만 호출을 강제하세요. 그렇지 않으면 모델이 선택하게 하세요.

??? note "병렬 도구 호출"

    많은 모델이 적절한 경우 여러 도구를 병렬로 호출하는 기능을 지원합니다. 이를 통해 모델은 여러 출처에서 동시에 정보를 수집할 수 있습니다.

    ```python title="Parallel tool calls"
    tools = [get_weather]
    tools_by_name = {tool.name: tool for tool in tools}
    model_with_tools = model.bind_tools(tools)

    response = model_with_tools.invoke(
        "What's the weather in Boston and Tokyo?"
    )

    # The model may generate multiple tool calls
    print(response.tool_calls)
    # [
    #   {'name': 'get_weather', 'args': {'location': 'Boston'}, 'id': 'call_1'},
    #   {'name': 'get_weather', 'args': {'location': 'Tokyo'}, 'id': 'call_2'},
    # ]

    # Execute all tools (can be done in parallel with async)
    results = []
    for tool_call in response.tool_calls:
        tool = tools_by_name[tool_call["name"]]
        result = tool.invoke(tool_call)
        results.append(result)
    ```

    모델은 요청된 작업의 독립성을 바탕으로 병렬 실행이 적절한지 지능적으로 판단합니다.

    !!! tip

        도구 호출을 지원하는 모델은 대부분 병렬 도구 호출이 기본으로 활성화되어 있습니다.
        일부([OpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai)와 [Anthropic](https://docs.langchain.com/oss/python/integrations/chat/anthropic) 포함)는 이 기능을 비활성화할 수 있습니다. 그러려면 `parallel_tool_calls=False`를 설정합니다.

        ```python
        model.bind_tools([get_weather], parallel_tool_calls=False)
        ```

??? note "도구 호출 스트리밍하기"

    응답을 스트리밍할 때 도구 호출은 [`ToolCallChunk`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolCallChunk)를 통해 점진적으로 만들어집니다. 덕분에 전체 응답을 기다리지 않고 도구 호출이 생성되는 과정을 볼 수 있습니다.

    ```python title="Streaming tool calls"
    for chunk in model_with_tools.stream(
        "What's the weather in Boston and Tokyo?"
    ):
        # Tool call chunks arrive progressively
        for tool_chunk in chunk.tool_call_chunks:
            if name := tool_chunk.get("name"):
                print(f"Tool: {name}")
            if id_ := tool_chunk.get("id"):
                print(f"ID: {id_}")
            if args := tool_chunk.get("args"):
                print(f"Args: {args}")

    # Output:
    # Tool: get_weather
    # ID: call_SvMlU1TVIZugrFLckFE2ceRE
    # Args: {"lo
    # Args: catio
    # Args: n": "B
    # Args: osto
    # Args: n"}
    # Tool: get_weather
    # ID: call_QMZdy6qInx13oWKE7KhuhOLR
    # Args: {"lo
    # Args: catio
    # Args: n": "T
    # Args: okyo
    # Args: "}
    ```

    청크를 누적해 완전한 도구 호출을 만들 수 있습니다.

    ```python title="Accumulate tool calls"
    gathered = None
    for chunk in model_with_tools.stream("What's the weather in Boston?"):
        gathered = chunk if gathered is None else gathered + chunk
        print(gathered.tool_calls)
    ```

---

## 구조화된 출력

주어진 스키마와 일치하는 형식으로 응답하도록 모델에 요청할 수 있습니다. 출력을 쉽게 파싱해 이후 처리에 사용할 수 있게 하는 데 유용합니다. LangChain은 구조화된 출력을 강제하는 여러 스키마 타입과 방법을 지원합니다.

!!! tip

    구조화된 출력에 대해 알아보려면 [구조화된 출력](structured-output.md)을 참고하세요.

=== "Pydantic"

    [Pydantic 모델](https://docs.pydantic.dev/latest/concepts/models/#basic-model-usage)은 필드 검증, 설명, 중첩 구조 등 가장 풍부한 기능을 제공합니다.

    ```python
    from pydantic import BaseModel, Field

    class Movie(BaseModel):
        """A movie with details."""
        title: str = Field(description="The title of the movie")
        year: int = Field(description="The year the movie was released")
        director: str = Field(description="The director of the movie")
        rating: float = Field(description="The movie's rating out of 10")

    model_with_structure = model.with_structured_output(Movie)
    response = model_with_structure.invoke("Provide details about the movie Inception")
    print(response)  # Movie(title="Inception", year=2010, director="Christopher Nolan", rating=8.8)
    ```

=== "TypedDict"

    Python의 `TypedDict`는 Pydantic 모델보다 간단한 대안이며, 런타임 검증이 필요하지 않을 때 이상적입니다.

    ```python
    from typing_extensions import TypedDict, Annotated

    class MovieDict(TypedDict):
        """A movie with details."""
        title: Annotated[str, ..., "The title of the movie"]
        year: Annotated[int, ..., "The year the movie was released"]
        director: Annotated[str, ..., "The director of the movie"]
        rating: Annotated[float, ..., "The movie's rating out of 10"]

    model_with_structure = model.with_structured_output(MovieDict)
    response = model_with_structure.invoke("Provide details about the movie Inception")
    print(response)  # {'title': 'Inception', 'year': 2010, 'director': 'Christopher Nolan', 'rating': 8.8}
    ```

=== "JSON Schema"

    최대한의 제어와 상호 운용성이 필요하면 [JSON Schema](https://json-schema.org/understanding-json-schema/about)를 제공하세요.

    ```python
    import json

    json_schema = {
        "title": "Movie",
        "description": "A movie with details",
        "type": "object",
        "properties": {
            "title": {
                "type": "string",
                "description": "The title of the movie"
            },
            "year": {
                "type": "integer",
                "description": "The year the movie was released"
            },
            "director": {
                "type": "string",
                "description": "The director of the movie"
            },
            "rating": {
                "type": "number",
                "description": "The movie's rating out of 10"
            }
        },
        "required": ["title", "year", "director", "rating"]
    }

    model_with_structure = model.with_structured_output(
        json_schema,
        method="json_schema",
    )
    response = model_with_structure.invoke("Provide details about the movie Inception")
    print(response)  # {'title': 'Inception', 'year': 2010, ...}
    ```

!!! note

    **구조화된 출력의 주요 고려 사항**

    - **method 매개변수**: 일부 제공자는 구조화된 출력을 위한 여러 방법을 지원합니다.

        - `'json_schema'`: 제공자가 제공하는 전용 구조화된 출력 기능을 사용합니다.
        - `'function_calling'`: 주어진 스키마를 따르는 [도구 호출](#tool-calling)을 강제해 구조화된 출력을 얻습니다.
        - `'json_mode'`: 일부 제공자가 제공하는, `'json_schema'`의 전신입니다. 유효한 JSON을 생성하지만 프롬프트에 스키마를 설명해야 합니다.

    - **원시 응답 포함**: 파싱된 출력과 원시 AI 메시지를 모두 얻으려면 `include_raw=True`를 설정합니다.
    - **검증**: Pydantic 모델은 자동 검증을 제공합니다. `TypedDict`와 JSON Schema는 직접 검증해야 합니다.
    - **거부**: 모델이 거부하면 구조화된 출력은 `ModelRefusalError`를 발생시킵니다. [모델 거부 처리하기](#handle-a-model-refusal)와 [구조화된 출력](structured-output.md#model-refusal)을 참고하세요.

    지원되는 방법과 설정 옵션은 [제공자의 통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

??? note "예제: 파싱된 구조와 함께 메시지 출력하기"

    [토큰 수](#token-usage) 같은 응답 메타데이터에 접근하기 위해 파싱된 표현과 함께 원시 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체를 반환하는 것이 유용할 수 있습니다. 그러려면 [`with_structured_output`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/with_structured_output)을 호출할 때 [`include_raw=True`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/with_structured_output)를 설정합니다.

    ```python hl_lines="10"
    from pydantic import BaseModel, Field

    class Movie(BaseModel):
        """A movie with details."""
        title: str = Field(description="The title of the movie")
        year: int = Field(description="The year the movie was released")
        director: str = Field(description="The director of the movie")
        rating: float = Field(description="The movie's rating out of 10")

    model_with_structure = model.with_structured_output(Movie, include_raw=True)
    response = model_with_structure.invoke("Provide details about the movie Inception")
    response
    # {
    #     "raw": AIMessage(...),
    #     "parsed": Movie(title=..., year=..., ...),
    #     "parsing_error": None,
    # }
    ```

??? note "예제: 중첩 구조"

    스키마는 중첩할 수 있습니다.

    === "Pydantic BaseModel"

        ```python
        from pydantic import BaseModel, Field

        class Actor(BaseModel):
            name: str
            role: str

        class MovieDetails(BaseModel):
            title: str
            year: int
            cast: list[Actor]
            genres: list[str]
            budget: float | None = Field(None, description="Budget in millions USD")

        model_with_structure = model.with_structured_output(MovieDetails)
        ```

    === "TypedDict"

        ```python
        from typing_extensions import Annotated, TypedDict

        class Actor(TypedDict):
            name: str
            role: str

        class MovieDetails(TypedDict):
            title: str
            year: int
            cast: list[Actor]
            genres: list[str]
            budget: Annotated[float | None, ..., "Budget in millions USD"]

        model_with_structure = model.with_structured_output(MovieDetails)
        ```

### 모델 거부 처리하기

제공자는 안전 정책에 따른 거부 같은 거부를 오류가 아니라 성공 응답으로 보고합니다. 일반 모델 호출은 [`refusal` 콘텐츠 블록](messages.md#content-block-reference)이 있는 메시지를 반환합니다. `with_structured_output`은 파싱 오류 대신 `langchain_core.exceptions`의 [`ModelRefusalError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelRefusalError)를 발생시킵니다. 오류의 `raw_message`에는 거부된 응답이 담깁니다. 메시지의 `response_metadata["normalized_finish_reason"]`은 `"refusal"`입니다. [종료 이유](messages.md#finish-reason)를 참고하세요.

```python
from langchain_core.exceptions import ModelRefusalError

model_with_structure = model.with_structured_output(Movie)

try:
    response = model_with_structure.invoke("Provide details about the movie Inception")
except ModelRefusalError as error:
    print(error)  # Model refused to produce the requested output (category='cyber'): ...
    refused = error.raw_message
```

`include_raw=True`이면 `with_structured_output`은 오류를 발생시키는 대신 `parsing_error`로 반환합니다.

```python
model_with_structure = model.with_structured_output(Movie, include_raw=True)
response = model_with_structure.invoke("Provide details about the movie Inception")
if isinstance(response["parsing_error"], ModelRefusalError):
    refused = response["raw"]
```

LangChain은 OpenAI, Anthropic, Gemini 모델의 거부를 감지합니다. 에이전트에서는 [`ModelRefusalMiddleware`](middleware/built-in.md#model-refusal)를 추가하면 `create_agent`의 `response_format`이 `ModelRefusalError`를 발생시킵니다. [구조화된 출력](structured-output.md#model-refusal)과 [거부 처리하기](middleware/built-in.md#handle-a-refusal)를 참고하세요.

!!! note

    거부 처리에는 `langchain-core>=1.7.5`가 필요하고, Gemini에는 `langchain-google-genai>=4.4.3`이 필요합니다. `langchain-core`를 1.7.5 이상으로 업그레이드한다면 `langchain-openai>=1.7.4`로도 업그레이드하세요. 이전 버전은 Responses API의 구조화된 출력 거부에 대해 `OpenAIRefusalError` 대신 일반 `ValueError`를 발생시킵니다.

---

## 고급 주제

### 모델 프로필

LangChain 채팅 모델은 `profile` 어트리뷰트를 통해 지원하는 기능과 역량의 딕셔너리를 제공할 수 있습니다.

```python
model.profile
# {
#   "max_input_tokens": 400000,
#   "image_inputs": True,
#   "reasoning_output": True,
#   "tool_calling": True,
#   ...
# }
```

전체 필드는 [API 레퍼런스](https://reference.langchain.com/python/langchain-core/language_models/model_profile/ModelProfile)를 참고하세요.

모델 프로필 데이터의 상당 부분은 모델 역량 데이터를 제공하는 오픈 소스 프로젝트인 [models.dev](https://github.com/sst/models.dev)를 바탕으로 합니다. 이 데이터에는 LangChain에서 사용하기 위한 추가 필드가 보강됩니다. 이 보강 내용은 업스트림 프로젝트가 발전함에 따라 그에 맞춰 유지됩니다.

모델 프로필 데이터를 사용하면 애플리케이션이 모델 역량에 동적으로 대응할 수 있습니다. 예를 들면 다음과 같습니다.

1. [요약 미들웨어](middleware/built-in.md#summarization)는 모델의 컨텍스트 윈도 크기에 따라 요약을 시작할 수 있습니다.
2. `create_agent`의 [구조화된 출력](structured-output.md) 전략을 자동으로 추론할 수 있습니다(예: 네이티브 구조화된 출력 기능의 지원 여부 확인).
3. 지원되는 [모달리티](#multimodal)와 최대 입력 토큰에 따라 모델 입력을 제한할 수 있습니다.
4. [Deep Agents Code](https://docs.langchain.com/oss/deepagents/code/overview)는 [대화형 모델 전환기](https://docs.langchain.com/oss/python/deepagents/code/providers#which-models-appear-in-the-switcher)를 프로필에서 `tool_calling` 지원과 텍스트 입출력을 보고하는 모델로 필터링하고, 선택기 상세 보기에 컨텍스트 윈도 크기와 역량 플래그를 표시합니다.

??? note "프로필 데이터 업데이트 또는 덮어쓰기"

    모델 프로필 데이터가 없거나, 오래되었거나, 잘못되었으면 변경할 수 있습니다.

    **방법 1(빠른 수정)**

    유효한 프로필로 채팅 모델을 인스턴스화할 수 있습니다.

    ```python
    custom_profile = {
        "max_input_tokens": 100_000,
        "tool_calling": True,
        "structured_output": True,
        # ...
    }
    model = init_chat_model("...", profile=custom_profile)
    ```

    `profile`은 일반 `dict`이기도 하므로 제자리에서 업데이트할 수 있습니다. 모델 인스턴스를 공유한다면 공유 상태를 변경하지 않도록 `model_copy` 사용을 고려하세요.

    ```python
    new_profile = model.profile | {"key": "value"}
    model.model_copy(update={"profile": new_profile})
    ```

    **방법 2(업스트림 데이터 수정)**

    데이터의 주된 출처는 [models.dev](https://models.dev/) 프로젝트입니다. 이 데이터는 LangChain [통합 패키지](https://docs.langchain.com/oss/python/integrations/providers/overview)의 추가 필드 및 재정의와 병합되어 해당 패키지와 함께 배포됩니다.

    모델 프로필 데이터는 다음 과정으로 업데이트할 수 있습니다.

    1. (필요하면) [GitHub 저장소](https://github.com/sst/models.dev)에 풀 리퀘스트를 보내 [models.dev](https://models.dev/)의 원본 데이터를 업데이트합니다.
    2. (필요하면) LangChain [통합 패키지](https://docs.langchain.com/oss/python/integrations/providers/overview)에 풀 리퀘스트를 보내 `langchain_<package>/data/profile_augmentations.toml`의 추가 필드와 재정의를 업데이트합니다.
    3. [`langchain-model-profiles`](https://pypi.org/project/langchain-model-profiles/) CLI 도구로 [models.dev](https://models.dev/)에서 최신 데이터를 가져오고, 보강 내용을 병합하고, 프로필 데이터를 업데이트합니다.

    === "pip"

        ```bash
        pip install -U langchain-model-profiles
        ```

    === "uv"

        ```bash
        uv add langchain-model-profiles
        ```

    ```bash
    langchain-profiles refresh --provider <provider> --data-dir <data_dir>
    ```

    이 명령은 다음을 수행합니다.

    - models.dev에서 `<provider>`의 최신 데이터를 내려받습니다
    - `<data_dir>`에 있는 `profile_augmentations.toml`의 보강 내용을 병합합니다
    - 병합된 프로필을 `<data_dir>`의 `_profiles.py`에 씁니다

    예를 들어 [LangChain 모노레포](https://github.com/langchain-ai/langchain)의 [`libs/partners/anthropic`](https://github.com/langchain-ai/langchain/tree/master/libs/partners/anthropic)에서는 다음과 같이 실행합니다.

    ```bash
    uv run --with langchain-model-profiles langchain-profiles refresh --provider anthropic --data-dir langchain_anthropic/data
    ```

!!! warning

    모델 프로필은 베타 기능입니다. 프로필의 형식은 변경될 수 있습니다.

### 멀티모달

일부 모델은 이미지, 오디오, 비디오처럼 텍스트가 아닌 데이터를 처리하고 반환할 수 있습니다. [콘텐츠 블록](messages.md#message-content)을 제공해 텍스트가 아닌 데이터를 모델에 전달할 수 있습니다.

!!! tip

    멀티모달 역량을 갖춘 모든 LangChain 채팅 모델은 다음을 지원합니다.

    1. 제공자 공통 표준 형식의 데이터([메시지 안내서](messages.md) 참고)
    2. OpenAI [채팅 완성](https://platform.openai.com/docs/api-reference/chat) 형식
    3. 해당 제공자 고유의 모든 형식(예: Anthropic 모델은 Anthropic 고유 형식을 받음)

자세한 내용은 메시지 안내서의 [멀티모달 절](messages.md#multimodal)을 참고하세요.

<abbr title="모든 LLM이 똑같이 만들어지지는 않습니다!">일부 모델</abbr>([레퍼런스 참고](https://models.dev/))은 응답의 일부로 멀티모달 데이터를 반환할 수 있습니다. 그렇게 하도록 호출하면 결과 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage)에 멀티모달 타입의 콘텐츠 블록이 들어 있습니다.

```python title="Multimodal output"
response = model.invoke("Create a picture of a cat")
print(response.content_blocks)
# [
#     {"type": "text", "text": "Here's a picture of a cat"},
#     {"type": "image", "base64": "...", "mime_type": "image/jpeg"},
# ]
```

특정 제공자에 대한 자세한 내용은 [통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)를 참고하세요.

### 추론

많은 모델이 결론에 도달하기 위해 여러 단계의 추론을 수행할 수 있습니다. 복잡한 문제를 더 작고 다루기 쉬운 단계로 나누는 과정입니다.

**기반 모델이 지원한다면,** 이 추론 과정을 드러내 모델이 최종 답변에 도달한 과정을 더 잘 이해할 수 있습니다.

=== "추론 출력 스트리밍"

    ```python
    for chunk in model.stream("Why do parrots have colorful feathers?"):
        reasoning_steps = [r for r in chunk.content_blocks if r["type"] == "reasoning"]
        print(reasoning_steps if reasoning_steps else chunk.text)
    ```

=== "전체 추론 출력"

    ```python
    response = model.invoke("Why do parrots have colorful feathers?")
    reasoning_steps = [b for b in response.content_blocks if b["type"] == "reasoning"]
    print(" ".join(step["reasoning"] for step in reasoning_steps))
    ```

모델에 따라 추론에 들일 노력의 수준을 지정할 수 있는 경우가 있습니다. 마찬가지로 모델에 추론을 완전히 끄도록 요청할 수도 있습니다. 추론의 범주형 "등급"(예: `'low'`나 `'high'`)이나 정수 토큰 예산의 형태일 수 있습니다.

!!! note

    표준 매개변수 `reasoning_effort`에는 `langchain-core>=1.5.2`와 해당 파트너 패키지 버전이 필요합니다. `langchain-anthropic>=1.5.3`, `langchain-openai>=1.4.1`, `langchain-fireworks>=1.5.2`, `langchain-xai>=1.3.0`, `langchain-google-genai>=4.3.1`, `langchain-aws>=1.7.0`입니다.

[`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI), [`ChatAnthropic`](https://reference.langchain.com/python/langchain-anthropic/chat_models/ChatAnthropic), [`ChatFireworks`](https://reference.langchain.com/python/langchain-fireworks/chat_models/ChatFireworks), [`ChatXAI`](https://reference.langchain.com/python/langchain-xai/chat_models/ChatXAI), [`ChatGoogleGenerativeAI`](https://reference.langchain.com/python/langchain-google-genai/chat_models/ChatGoogleGenerativeAI), [`ChatBedrockConverse`](https://reference.langchain.com/python/langchain-aws/chat_models/bedrock_converse/ChatBedrockConverse)는 표준 `reasoning_effort` 매개변수를 지원합니다. `temperature`처럼 모델을 생성할 때나 호출별로 설정할 수 있으며, 각 제공자가 이를 자체 API 형식으로 변환합니다.

```python
from langchain_anthropic import ChatAnthropic

model = ChatAnthropic(model="claude-sonnet-4-6")
response = model.invoke(
    "Why do parrots have colorful feathers?",
    reasoning_effort="high",
)
```

지원되는 노력 수준과 제공자가 문서화한 기본값은 모델마다 다릅니다. 모델이 지원하는 수준과 기본값은 모델의 [프로필](#model-profiles)에서 확인하세요.

```python
model.profile["reasoning_effort_levels"]  # e.g. ['low', 'medium', 'high']
model.profile["reasoning_effort_default"]  # e.g. 'high'
```

일부 제공자는 `reasoning_effort`의 고유 별칭도 받습니다(예: `ChatAnthropic`은 `effort`를, `ChatGoogleGenerativeAI`는 `thinking_level`을 받음). 제공자별 세부 사항은 [채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat) 페이지를 참고하세요.

자세한 내용은 해당 채팅 모델의 [통합 페이지](https://docs.langchain.com/oss/python/integrations/providers/overview)나 [레퍼런스](https://reference.langchain.com/python/integrations/)를 참고하세요.

### 로컬 모델

LangChain은 자체 하드웨어에서 모델을 로컬로 실행하는 것을 지원합니다. 데이터 프라이버시가 중요하거나, 사용자 지정 모델을 호출하고 싶거나, 클라우드 기반 모델을 사용할 때 드는 비용을 피하고 싶을 때 유용합니다.

[Ollama](https://docs.langchain.com/oss/python/integrations/chat/ollama)는 채팅 모델과 임베딩 모델을 로컬에서 실행하는 가장 쉬운 방법 중 하나입니다.

### 프롬프트 캐싱

많은 제공자가 같은 토큰을 반복 처리할 때 지연 시간과 비용을 줄이는 프롬프트 캐싱 기능을 제공합니다. 캐싱은 세 가지 수준에서 사용할 수 있습니다.

- **제공자의 암시적 캐싱:** 요청이 캐시에 적중하면 제공자가 비용 절감분을 자동으로 돌려주며, 설정이 필요 없습니다. 예: [OpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai)와 [Gemini](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai).
- **제공자 수준의 명시적 제어:** 더 세밀하게 제어하거나 비용 절감을 보장하기 위해 캐시 지점을 직접 지정할 수 있습니다. 기반 제공자/API의 동작을 그대로 따릅니다. 예는 다음과 같습니다.

    - [`ChatOpenAI`](https://reference.langchain.com/python/langchain-openai/chat_models/base/ChatOpenAI)(`prompt_cache_key` 사용)
    - Anthropic 콘텐츠 블록 [`cache_control`](https://docs.langchain.com/oss/python/integrations/chat/anthropic#prompt-caching)
    - [Gemini](https://reference.langchain.com/python/langchain-google-genai).
    - AWS Bedrock [`cachePoint`](https://docs.langchain.com/oss/python/integrations/chat/bedrock#prompt-caching) 블록

- **LangChain 미들웨어:** 에이전트에서는 미들웨어를 통해 LangChain이 안정적인 시스템 프롬프트와 도구 콘텐츠의 캐싱을 최적화할 수 있습니다. 예는 다음과 같습니다.

    - Anthropic의 [`AnthropicPromptCachingMiddleware`](https://docs.langchain.com/oss/python/integrations/middleware/anthropic#prompt-caching)
    - AWS Bedrock의 [`BedrockPromptCachingMiddleware`](https://docs.langchain.com/oss/python/integrations/middleware/aws#prompt-caching)

!!! warning

    프롬프트 캐싱은 최소 입력 토큰 임계값을 넘어야만 작동하는 경우가 많습니다. 자세한 내용은 [제공자 페이지](https://docs.langchain.com/oss/python/integrations/chat)를 참고하세요.

캐시 사용량은 모델 응답의 [사용량 메타데이터](messages.md#token-usage)에 반영됩니다.

### 서버 측 도구 사용

일부 제공자는 서버 측 [도구 호출](#tool-calling) 루프를 지원합니다. 모델이 웹 검색, 코드 인터프리터 등의 도구와 상호작용하고 그 결과를 한 번의 대화 턴에서 분석할 수 있습니다.

모델이 서버 측에서 도구를 호출하면 응답 메시지의 콘텐츠에 도구의 호출과 결과를 나타내는 콘텐츠가 포함됩니다. 응답의 [콘텐츠 블록](messages.md#standard-content-blocks)에 접근하면 서버 측 도구 호출과 결과를 제공자에 구애받지 않는 형식으로 반환합니다.

```python title="Invoke with server-side tool use"
from langchain.chat_models import init_chat_model

model = init_chat_model("gpt-5.4-mini")

tool = {"type": "web_search"}
model_with_tools = model.bind_tools([tool])

response = model_with_tools.invoke("What was a positive news story from today?")
print(response.content_blocks)
```

```python title="Result"
[
    {
        "type": "server_tool_call",
        "name": "web_search",
        "args": {
            "query": "positive news stories today",
            "type": "search"
        },
        "id": "ws_abc123"
    },
    {
        "type": "server_tool_result",
        "tool_call_id": "ws_abc123",
        "status": "success"
    },
    {
        "type": "text",
        "text": "Here are some positive news stories from today...",
        "annotations": [
            {
                "end_index": 410,
                "start_index": 337,
                "title": "article title",
                "type": "citation",
                "url": "..."
            }
        ]
    }
]
```

이는 한 번의 대화 턴을 나타냅니다. 클라이언트 측 [도구 호출](#tool-calling)에서처럼 전달해야 하는 [ToolMessage](messages.md#tool-message) 객체는 없습니다.

사용할 수 있는 도구와 사용법은 해당 제공자의 [통합 페이지](https://docs.langchain.com/oss/python/integrations/chat)를 참고하세요.

### 모델 예외

주요 통합 패키지는 인증 오류, 속도 제한, 타임아웃 같은 흔한 모델 실패에 대해 `langchain_core.exceptions`의 표준 예외 타입을 발생시킵니다. 이 예외들은 LangChain 기본 타입과 제공자 SDK의 자체 예외 타입을 모두 상속하므로 어느 쪽으로든 잡을 수 있습니다.

```python
from langchain.chat_models import init_chat_model
from langchain_core.exceptions import ModelTimeoutError

model = init_chat_model("openai:gpt-5.6-luna", timeout=0.0001)

try:
    response = model.invoke("Hello")
except ModelTimeoutError:
    print("caught")
```

각 타입에는 [재시도 미들웨어](middleware/built-in.md#model-retry)가 기본적으로 따르는 `is_retryable` 어트리뷰트가 있습니다.

??? note "예외 타입"

    - [`ModelAuthenticationError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelAuthenticationError): API 키가 없거나, 유효하지 않거나, 만료됨(재시도 불가)
    - [`ModelPermissionDeniedError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelPermissionDeniedError): 자격 증명에 권한이 없음(재시도 불가)
    - [`ModelInvalidRequestError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelInvalidRequestError): 제공자가 요청을 거부함(재시도 불가)
    - [`ModelNotFoundError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelNotFoundError): 요청한 모델을 찾을 수 없음(재시도 불가)
    - [`ModelRateLimitError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelRateLimitError): 제공자의 속도 제한을 초과함(재시도 가능)
    - [`ModelAPIError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelAPIError): 제공자 서버 실패(재시도 가능)
    - [`ModelConnectionError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelConnectionError): 제공자에 연결할 수 없음(재시도 가능)
    - [`ModelTimeoutError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelTimeoutError): 요청 시간이 초과됨(재시도 가능)
    - [`ContextOverflowError`](https://reference.langchain.com/python/langchain-core/exceptions/ContextOverflowError): 입력이 모델의 컨텍스트 한도를 초과함(재시도 불가)
    - [`IncompleteStreamError`](https://reference.langchain.com/python/langchain-core/exceptions/IncompleteStreamError): 스트리밍 응답이 종료 이유 없이 끝나 잘렸을 수 있음(재시도 가능). [불완전한 스트림](messages.md#incomplete-streams)을 참고하세요.

### 속도 제한

많은 채팅 모델 제공자가 일정 시간 동안 호출할 수 있는 횟수를 제한합니다. 속도 제한에 도달하면 보통 제공자로부터 속도 제한 오류 응답을 받으며, 추가 요청을 보내기 전에 기다려야 합니다.

속도 제한을 관리하는 데 도움이 되도록, 채팅 모델 통합은 요청 속도를 제어하기 위해 초기화할 때 제공할 수 있는 `rate_limiter` 매개변수를 받습니다.

??? note "속도 제한기 초기화와 사용"

    LangChain에는 (선택적인) 내장 [`InMemoryRateLimiter`](https://reference.langchain.com/python/langchain-core/rate_limiters/InMemoryRateLimiter)가 있습니다. 이 제한기는 스레드 안전하며 같은 프로세스의 여러 스레드가 공유할 수 있습니다.

    ```python title="Define a rate limiter" hl_lines="12"
    from langchain.rate_limiters import InMemoryRateLimiter

    rate_limiter = InMemoryRateLimiter(
        requests_per_second=0.1,  # 1 request every 10s
        check_every_n_seconds=0.1,  # Check every 100ms whether allowed to make a request
        max_bucket_size=10,  # Controls the maximum burst size.
    )

    model = init_chat_model(
        model="gpt-6.1-sol",
        model_provider="openai",
        rate_limiter=rate_limiter
    )
    ```

    !!! warning

        제공된 속도 제한기는 단위 시간당 요청 수만 제한할 수 있습니다. 요청의 크기에 따라서도 제한해야 한다면 도움이 되지 않습니다.

### 기본 URL과 프록시 설정

OpenAI Chat Completions API를 구현하는 제공자에 사용자 지정 기본 URL을 설정할 수 있습니다.

!!! warning

    `model_provider="openai"`(또는 `ChatOpenAI` 직접 사용)는 공식 OpenAI API 명세를 대상으로 합니다. 라우터와 프록시의 제공자별 필드는 추출되거나 보존되지 않을 수 있습니다.

    OpenRouter와 LiteLLM에는 전용 통합을 우선하세요.

    - [`ChatOpenRouter`를 통한 OpenRouter](https://docs.langchain.com/oss/python/integrations/chat/openrouter)(`langchain-openrouter`)
    - [`ChatLiteLLM` / `ChatLiteLLMRouter`를 통한 LiteLLM](https://docs.langchain.com/oss/python/integrations/chat)(`langchain-litellm`)

    Vercel AI Gateway에는 전용 통합이 없습니다. `ChatOpenAI`를 통해 연결하려면 [Vercel AI Gateway](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 참고하세요.

??? note "사용자 지정 기본 URL"

    많은 모델 제공자가 OpenAI 호환 API를 제공합니다(예: [Together AI](https://www.together.ai/), [vLLM](https://github.com/vllm-project/vllm)). 알맞은 `base_url` 매개변수를 지정해 이런 제공자에 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)을 사용할 수 있습니다.

    ```python
    model = init_chat_model(
        model="MODEL_NAME",
        model_provider="openai",
        base_url="BASE_URL",
        api_key="YOUR_API_KEY",
    )
    ```

    !!! note

        채팅 모델 클래스를 직접 인스턴스화할 때는 매개변수 이름이 제공자마다 다를 수 있습니다. 자세한 내용은 해당 [레퍼런스](https://docs.langchain.com/oss/python/integrations/providers/overview)를 확인하세요.

??? note "HTTP 프록시 설정"

    HTTP 프록시가 필요한 배포를 위해 일부 모델 통합은 프록시 설정을 지원합니다.

    ```python
    from langchain_openai import ChatOpenAI

    model = ChatOpenAI(
        model="gpt-6.1-sol",
        openai_proxy="http://proxy.example.com:8080"
    )
    ```

    !!! note

        프록시 지원은 통합마다 다릅니다. 프록시 설정 옵션은 해당 모델 제공자의 [레퍼런스](https://docs.langchain.com/oss/python/integrations/providers/overview)를 확인하세요.

### 로그 확률

일부 모델은 초기화할 때 `logprobs` 매개변수를 설정하면 주어진 토큰의 가능도를 나타내는 토큰 수준의 로그 확률을 반환하도록 설정할 수 있습니다.

```python
model = init_chat_model(
    model="gpt-6.1-sol",
    model_provider="openai"
).bind(logprobs=True)

response = model.invoke("Why do parrots talk?")
print(response.response_metadata["logprobs"])
```

### 토큰 사용량

여러 모델 제공자가 호출 응답의 일부로 토큰 사용량 정보를 반환합니다. 사용할 수 있는 경우 이 정보는 해당 모델이 만든 [`AIMessage`](https://reference.langchain.com/python/langchain-core/messages/ai/AIMessage) 객체에 포함됩니다. 자세한 내용은 [메시지](messages.md) 안내서를 참고하세요.

!!! note

    OpenAI와 Azure OpenAI 채팅 완성을 비롯한 일부 제공자 API에서는 스트리밍할 때 토큰 사용량 데이터를 받으려면 사용자가 명시적으로 활성화해야 합니다. 자세한 내용은 통합 안내서의 [스트리밍 사용량 메타데이터](https://docs.langchain.com/oss/python/integrations/chat/openai#streaming-usage-metadata) 절을 참고하세요.

아래와 같이 콜백이나 컨텍스트 관리자를 사용해 애플리케이션의 여러 모델에 걸친 총 토큰 수를 추적할 수 있습니다.

=== "콜백 핸들러"

    ```python
    from langchain.chat_models import init_chat_model
    from langchain_core.callbacks import UsageMetadataCallbackHandler

    model_1 = init_chat_model(model="gpt-5.4-mini")
    model_2 = init_chat_model(model="claude-haiku-4-5-20251001")

    callback = UsageMetadataCallbackHandler()
    result_1 = model_1.invoke("Hello", config={"callbacks": [callback]})
    result_2 = model_2.invoke("Hello", config={"callbacks": [callback]})
    print(callback.usage_metadata)
    ```

    ```python
    {
        'gpt-5.4-mini': {
            'input_tokens': 8,
            'output_tokens': 10,
            'total_tokens': 18,
            'input_token_details': {'audio': 0, 'cache_read': 0},
            'output_token_details': {'audio': 0, 'reasoning': 0}
        },
        'claude-haiku-4-5-20251001': {
            'input_tokens': 8,
            'output_tokens': 21,
            'total_tokens': 29,
            'input_token_details': {'cache_read': 0, 'cache_creation': 0}
        }
    }
    ```

=== "컨텍스트 관리자"

    ```python
    from langchain.chat_models import init_chat_model
    from langchain_core.callbacks import get_usage_metadata_callback

    model_1 = init_chat_model(model="gpt-5.4-mini")
    model_2 = init_chat_model(model="claude-haiku-4-5-20251001")

    with get_usage_metadata_callback() as cb:
        model_1.invoke("Hello")
        model_2.invoke("Hello")
        print(cb.usage_metadata)
    ```

    ```python
    {
        'gpt-5.4-mini': {
            'input_tokens': 8,
            'output_tokens': 10,
            'total_tokens': 18,
            'input_token_details': {'audio': 0, 'cache_read': 0},
            'output_token_details': {'audio': 0, 'reasoning': 0}
        },
        'claude-haiku-4-5-20251001': {
            'input_tokens': 8,
            'output_tokens': 21,
            'total_tokens': 29,
            'input_token_details': {'cache_read': 0, 'cache_creation': 0}
        }
    }
    ```

### 호출 설정

모델을 호출할 때 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 딕셔너리를 사용해 `config` 매개변수로 추가 설정을 전달할 수 있습니다. 이를 통해 실행 동작, 콜백, 메타데이터 추적을 런타임에 제어합니다.

일반적인 설정 옵션은 다음과 같습니다.

```python title="Invocation with config"
response = model.invoke(
    "Tell me a joke",
    config={
        "run_name": "joke_generation",      # Custom name for this run
        "tags": ["humor", "demo"],          # Tags for categorization
        "metadata": {"user_id": "123"},     # Custom metadata
        "callbacks": [my_callback_handler], # Callback handlers
    }
)
```

이 설정 값들은 다음의 경우에 특히 유용합니다.

- [LangSmith](https://docs.langchain.com/langsmith/observability) 추적으로 디버깅할 때
- 사용자 지정 로깅이나 모니터링을 구현할 때
- 프로덕션에서 자원 사용량을 제어할 때
- 복잡한 파이프라인에 걸친 호출을 추적할 때

??? note "주요 설정 어트리뷰트"

    - `run_name` (`string`)

        로그와 트레이스에서 이 특정 호출을 식별합니다. 하위 호출에는 상속되지 않습니다.

    - `tags` (`string[]`)

        디버깅 도구에서 필터링하고 정리하기 위해 모든 하위 호출에 상속되는 레이블입니다.

    - `metadata` (`object`)

        추가 컨텍스트를 추적하기 위한 사용자 지정 키-값 쌍이며, 모든 하위 호출에 상속됩니다.

    - `max_concurrency` (`number`)

        [`batch()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch)나 [`batch_as_completed()`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.batch_as_completed)를 사용할 때 병렬 호출의 최대 개수를 제어합니다.

    - `callbacks` (`array`)

        실행 중 이벤트를 모니터링하고 그에 반응하는 핸들러입니다.

    - `recursion_limit` (`number`)

        복잡한 파이프라인에서 무한 루프를 막기 위한 체인의 최대 재귀 깊이입니다.

!!! tip

    지원되는 모든 어트리뷰트는 전체 [`RunnableConfig`](https://reference.langchain.com/python/langchain-core/runnables/config/RunnableConfig) 레퍼런스를 참고하세요.

### 설정 가능한 모델

[`configurable_fields`](https://reference.langchain.com/python/langchain_core/language_models/#langchain_core.language_models.chat_models.BaseChatModel.configurable_fields)를 지정해 런타임에 설정할 수 있는 모델을 만들 수도 있습니다. 모델 값을 지정하지 않으면 기본적으로 `'model'`과 `'model_provider'`를 설정할 수 있습니다.

```python
from langchain.chat_models import init_chat_model

configurable_model = init_chat_model(temperature=0)

configurable_model.invoke(
    "what's your name",
    config={"configurable": {"model": "gpt-5-nano"}},  # Run with GPT-5-Nano
)
configurable_model.invoke(
    "what's your name",
    config={"configurable": {"model": "claude-sonnet-4-6"}},  # Run with Claude
)
```

??? note "기본값이 있는 설정 가능한 모델"

    기본 모델 값이 있는 설정 가능한 모델을 만들고, 설정할 수 있는 매개변수를 지정하고, 설정 가능한 매개변수에 접두사를 추가할 수 있습니다.

    ```python
    first_model = init_chat_model(
            model="gpt-5.4-mini",
            temperature=0,
            configurable_fields=("model", "model_provider", "temperature", "max_tokens"),
            config_prefix="first",  # Useful when you have a chain with multiple models
    )

    first_model.invoke("what's your name")
    ```

    ```python
    first_model.invoke(
        "what's your name",
        config={
            "configurable": {
                "first_model": "claude-sonnet-4-6",
                "first_temperature": 0.5,
                "first_max_tokens": 100,
            }
        },
    )
    ```

    `configurable_fields`와 `config_prefix`에 대한 자세한 내용은 [`init_chat_model`](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model) 레퍼런스를 참고하세요.

??? note "설정 가능한 모델을 선언적으로 사용하기"

    설정 가능한 모델에서 `bind_tools`, `with_structured_output`, `with_configurable` 같은 선언적 연산을 호출할 수 있고, 일반적으로 인스턴스화한 채팅 모델 객체와 같은 방식으로 설정 가능한 모델을 체인으로 연결할 수 있습니다.

    ```python
    from pydantic import BaseModel, Field

    class GetWeather(BaseModel):
        """Get the current weather in a given location"""

        location: str = Field(description="The city and state, e.g. San Francisco, CA")

    class GetPopulation(BaseModel):
        """Get the current population in a given location"""

        location: str = Field(description="The city and state, e.g. San Francisco, CA")

    model = init_chat_model(temperature=0)
    model_with_tools = model.bind_tools([GetWeather, GetPopulation])

    model_with_tools.invoke(
        "what's bigger in 2024 LA or NYC", config={"configurable": {"model": "gpt-5.4-mini"}}
    ).tool_calls
    ```

    ```
    [
        {
            'name': 'GetPopulation',
            'args': {'location': 'Los Angeles, CA'},
            'id': 'call_Ga9m8FAArIyEjItHmztPYA22',
            'type': 'tool_call'
        },
        {
            'name': 'GetPopulation',
            'args': {'location': 'New York, NY'},
            'id': 'call_jh2dEvBaAHRaw5JUDthOs7rt',
            'type': 'tool_call'
        }
    ]
    ```

    ```python
    model_with_tools.invoke(
        "what's bigger in 2024 LA or NYC",
        config={"configurable": {"model": "claude-sonnet-4-6"}},
    ).tool_calls
    ```

    ```
    [
        {
            'name': 'GetPopulation',
            'args': {'location': 'Los Angeles, CA'},
            'id': 'toolu_01JMufPf4F4t2zLj7miFeqXp',
            'type': 'tool_call'
        },
        {
            'name': 'GetPopulation',
            'args': {'location': 'New York City, NY'},
            'id': 'toolu_01RQBHcE8kEEbYTuuS8WqY1u',
            'type': 'tool_call'
        }
    ]
    ```

### 동적 모델 선택

동적 모델은 현재 <abbr title="메시지, 사용자 지정 필드, 처리 중에 추적하고 수정할 수 있어야 하는 정보(예: 사용자 선호나 도구 사용 통계)를 포함해 에이전트의 실행을 따라 흐르는 데이터.">상태</abbr>와 컨텍스트에 따라 <abbr title="에이전트의 실행 환경. 에이전트가 실행되는 동안 유지되는 변경할 수 없는 설정과 컨텍스트 데이터(예: 사용자 ID, 세션 세부 정보, 애플리케이션별 설정)를 담습니다.">런타임</abbr>에 선택됩니다. 이를 통해 정교한 라우팅 로직과 비용 최적화가 가능합니다.

동적 모델을 사용하려면 [`@wrap_model_call`](https://reference.langchain.com/python/langchain/agents/middleware/types/wrap_model_call) 데코레이터로 요청의 모델을 수정하는 미들웨어를 만듭니다.

```python
from langchain_openai import ChatOpenAI
from langchain.agents import create_agent
from langchain.agents.middleware import wrap_model_call, ModelRequest, ModelResponse

basic_model = ChatOpenAI(model="gpt-5.4-mini")
advanced_model = ChatOpenAI(model="gpt-6.1-sol")

@wrap_model_call
def dynamic_model_selection(request: ModelRequest, handler) -> ModelResponse:
    """Choose model based on conversation complexity."""
    message_count = len(request.state["messages"])

    if message_count > 10:
        # Use an advanced model for longer conversations
        model = advanced_model
    else:
        model = basic_model

    return handler(request.override(model=model))

agent = create_agent(
    model=basic_model,  # Default model
    tools=[],
    middleware=[dynamic_model_selection]
)
```

!!! warning

    구조화된 출력을 사용할 때는 미리 바인딩된 모델([`bind_tools`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/bind_tools)를 이미 호출한 모델)을 지원하지 않습니다. 구조화된 출력과 함께 동적 모델 선택이 필요하면 미들웨어에 전달하는 모델이 미리 바인딩되어 있지 않은지 확인하세요.

!!! tip

    모델 설정에 대한 자세한 내용은 [모델](#)을, 동적 모델 선택 패턴은 [미들웨어의 동적 모델](middleware/overview.md)을 참고하세요.
