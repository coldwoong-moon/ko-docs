<!-- 원문: https://docs.langchain.com/langsmith/manage-prompts-programmatically | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프로그램으로 프롬프트 관리하기

LangSmith Python, TypeScript, Java SDK를 사용해 프로그램으로 프롬프트를 관리할 수 있습니다.

!!! note

    이전에는 이 기능이 `langchainhub` 패키지에 있었으며 그 패키지는 이제 사용 중단되었습니다. 앞으로 모든 기능은 `langsmith` 패키지에 있습니다.

## 패키지 설치하기

Python에서는 LangSmith SDK를 직접 사용하거나(*권장, 전체 기능*) LangChain 패키지를 통해 사용할 수 있습니다(프롬프트 푸시와 가져오기로 제한됨).

TypeScript에서 프롬프트를 가져오려면 LangChain npm 패키지를 사용해야 합니다(푸시도 가능). 그 밖의 모든 기능에는 LangSmith 패키지를 사용하세요.

=== "pip"

    ```bash
    pip install -U langsmith # version >= 0.1.99
    ```

=== "uv"

    ```bash
    uv add langsmith  # version >= 0.1.99
    ```

## 환경 변수 설정하기

`LANGSMITH_API_KEY`가 이미 현재 워크스페이스의 LangSmith API 키로 설정되어 있다면 이 단계를 건너뛸 수 있습니다.

그렇지 않다면 LangSmith에서 `Settings > API Keys > Create API Key`로 이동해 워크스페이스의 API 키를 받습니다.

환경 변수를 설정합니다.

```bash
export LANGSMITH_API_KEY="lsv2_..."
```

!!! note

    지금 "프롬프트"라고 부르는 것은 예전에 "repo"라고 불렀으므로, 코드에 나오는 "repo"는 모두 프롬프트를 가리킵니다.

## 프롬프트 푸시하기

새 프롬프트를 만들거나 기존 프롬프트를 업데이트하려면 `push prompt` 메서드를 사용합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langchain_core.prompts import ChatPromptTemplate

    client = Client()
    prompt = ChatPromptTemplate.from_template("tell me a joke about {topic}")
    url = client.push_prompt("joke-generator", object=prompt)
    # url is a link to the prompt in the UI
    print(url)
    ```

=== "LangChain (Python)"

    ```python
    from langchain_classic import hub as prompts
    from langchain_core.prompts import ChatPromptTemplate

    prompt = ChatPromptTemplate.from_template("tell me a joke about {topic}")
    url = prompts.push("joke-generator", prompt)
    # url is a link to the prompt in the UI
    print(url)
    ```

프롬프트와 모델의 RunnableSequence로 프롬프트를 푸시할 수도 있습니다. 이 프롬프트와 함께 사용할 모델 설정을 저장하는 데 유용합니다. 제공자는 플레이그라운드가 지원하는 것이어야 합니다. [지원되는 모델 제공자](playground-model-providers.md)를 참고하세요.

=== "Python"

    ```python
    from langsmith import Client
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_openai import ChatOpenAI

    client = Client()
    model = ChatOpenAI(model="gpt-5.4-mini")
    prompt = ChatPromptTemplate.from_template("tell me a joke about {topic}")
    chain = prompt | model
    client.push_prompt("joke-generator-with-model", object=chain)
    ```

=== "LangChain (Python)"

    ```python
    from langchain_classic import hub as prompts
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_openai import ChatOpenAI

    model = ChatOpenAI(model="gpt-5.4-mini")
    prompt = ChatPromptTemplate.from_template("tell me a joke about {topic}")
    chain = prompt | model
    url = prompts.push("joke-generator-with-model", chain)
    # url is a link to the prompt in the UI
    print(url)
    ```

## StructuredPrompt 푸시하기

`StructuredPrompt`는 프롬프트 템플릿과 출력 스키마를 결합해 모델이 정의된 구조로 데이터를 반환하도록 보장합니다. `StructuredPrompt.from_messages_and_schema`(Python) 또는 `StructuredPrompt.fromMessagesAndSchema`(TypeScript)로 만든 다음 다른 프롬프트처럼 허브에 푸시합니다.

### 모델 없이

템플릿과 스키마를 모델 설정과 독립적으로 저장하려면 구조화된 프롬프트만 단독으로 푸시합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langchain_core.prompts.structured import StructuredPrompt
    from pydantic import BaseModel, Field

    class ResponseSchema(BaseModel):
        positive_sentiment: bool = Field(description="Was the user sentiment positive?")

    prompt = StructuredPrompt.from_messages_and_schema(
        [
            ("system", "Evaluate the sentiment of the following conversation."),
            ("human", "{conversation}"),
        ],
        schema=ResponseSchema.model_json_schema(),
    )

    client = Client()
    url = client.push_prompt("sentiment-evaluator", object=prompt)
    print(url)
    ```

### 모델과 함께

모델 설정을 포함한 전체 파이프라인을 허브에 저장하려면 구조화된 프롬프트를 모델과의 RunnableSequence로 푸시합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langchain_core.prompts.structured import StructuredPrompt
    from langchain_openai import ChatOpenAI
    from pydantic import BaseModel, Field

    class ResponseSchema(BaseModel):
        positive_sentiment: bool = Field(description="Was the user sentiment positive?")

    prompt = StructuredPrompt.from_messages_and_schema(
        [
            ("system", "Evaluate the sentiment of the following conversation."),
            ("human", "{conversation}"),
        ],
        schema=ResponseSchema.model_json_schema(),
    )

    model = ChatOpenAI(model="gpt-5.4-mini")
    chain = prompt | model

    client = Client()
    url = client.push_prompt("sentiment-evaluator-with-model", object=chain)
    print(url)
    ```

## 프롬프트 가져오기

프롬프트를 가져오려면 `pull prompt` 메서드를 사용합니다. 이 메서드는 프롬프트를 langchain `PromptTemplate`으로 반환합니다.

**비공개 프롬프트**를 가져올 때는 소유자 핸들을 지정할 필요가 없습니다(설정된 핸들이 있다면 지정할 수는 있습니다).

LangChain Hub에서 **공개 프롬프트**를 가져오려면 프롬프트 작성자의 핸들을 지정해야 합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langchain_openai import ChatOpenAI

    client = Client()
    prompt = client.pull_prompt("joke-generator")
    model = ChatOpenAI(model="gpt-5.4-mini")
    chain = prompt | model
    chain.invoke({"topic": "cats"})
    ```

=== "LangChain (Python)"

    ```python
    from langchain_classic import hub as prompts
    from langchain_openai import ChatOpenAI

    prompt = prompts.pull("joke-generator")
    model = ChatOpenAI(model="gpt-5.4-mini")
    chain = prompt | model
    chain.invoke({"topic": "cats"})
    ```

프롬프트 푸시와 마찬가지로 프롬프트와 모델의 RunnableSequence로 프롬프트를 가져올 수도 있습니다. 프롬프트를 가져올 때 include\_model을 지정하기만 하면 됩니다. 저장된 프롬프트에 모델이 포함되어 있으면 RunnableSequence로 반환됩니다. 사용하는 모델에 맞는 환경 변수가 설정되어 있는지 확인하세요.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()
    chain = client.pull_prompt("joke-generator-with-model", include_model=True)
    chain.invoke({"topic": "cats"})
    ```

=== "LangChain (Python)"

    ```python
    from langchain_classic import hub as prompts

    chain = prompts.pull("joke-generator-with-model", include_model=True)
    chain.invoke({"topic": "cats"})
    ```

프롬프트를 가져올 때 특정 커밋 해시나 [커밋 태그](manage-prompts.md#commit-tags)를 지정해 프롬프트의 특정 버전을 가져올 수도 있습니다.

=== "Python"

    ```python
    prompt = client.pull_prompt("joke-generator:12344e88")
    ```

=== "LangChain (Python)"

    ```python
    prompt = prompts.pull("joke-generator:12344e88")
    ```

LangChain Hub에서 공개 프롬프트를 가져오려면 프롬프트 작성자의 핸들을 지정해야 합니다.

=== "Python"

    ```python
    prompt = client.pull_prompt("efriis/my-first-prompt")
    ```

=== "LangChain (Python)"

    ```python
    prompt = prompts.pull("efriis/my-first-prompt")
    ```

!!! note

    프롬프트를 가져올 때 Node.js 또는 동적 임포트를 지원하는 환경을 사용한다면 `langchain/hub/node` 진입점을 사용하는 것이 좋습니다. 이 진입점은 프롬프트 설정과 연결된 모델의 역직렬화를 자동으로 처리합니다.

    Node가 아닌 환경에서는 OpenAI가 아닌 모델에 "includeModel"이 지원되지 않으므로 기본 `langchain/hub` 진입점을 사용해야 합니다.

## LLM Gateway와 함께 사용하기

워크스페이스가 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 사용한다면, 프롬프트를 가져와 호출하기 전에 환경 변수를 설정해 프롬프트의 모델 호출을 게이트웨이로 라우팅할 수 있습니다. 그 밖의 코드 변경은 필요하지 않습니다.

```bash
export LANGSMITH_GATEWAY="true"
```

인증에는 기존 `LANGSMITH_API_KEY`를 사용합니다. 기본값 대신 리전별 게이트웨이 인스턴스를 사용하려면 `LANGSMITH_GATEWAY`를 전체 게이트웨이 URL로 설정합니다.

```bash
export LANGSMITH_GATEWAY="https://eu.gateway.smith.langchain.com"
```

!!! note

    게이트웨이 호출에 기본 `LANGSMITH_API_KEY`와 다른 API 키를 사용해야 한다면 `LANGSMITH_GATEWAY_API_KEY`를 설정해 재정의하세요. `gateway:invoke` 권한이 있는 워크스페이스 범위 키여야 합니다. 키 유형과 권한은 [LLM Gateway에 인증하기](https://docs.langchain.com/langsmith/llm-gateway-authentication)를 참고하세요.

환경 변수를 설정한 뒤에는 평소처럼 모델이 포함된 프롬프트를 가져와 호출합니다.

```python title="Python"
from langsmith import Client

client = Client()

# Pull a prompt that includes a stored model configuration
prompt_with_model = client.pull_prompt("my-prompt", include_model=True)

# The model call is routed through the gateway automatically
result = prompt_with_model.invoke({"topic": "cats"})
```

!!! note

    LangChain 채팅 모델의 게이트웨이 라우팅에는 Python과 지원되는 `langchain-*` 통합 패키지가 필요합니다. 이전 통합 패키지를 사용하면 호출이 게이트웨이를 우회해 제공자로 직접 전송됩니다.

지원되는 제공자와 리전별 엔드포인트는 [LangChain과 Deep Agents 설정하기](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access#configure-langchain-and-deep-agents)를 참고하세요.

## 프롬프트 캐싱

LangSmith SDK에는 프롬프트를 위한 내장 인메모리 캐싱이 포함되어 있습니다. 활성화하면 LangSmith가 가져온 프롬프트를 메모리에 캐시하므로 자주 사용하는 프롬프트의 지연 시간과 API 호출이 줄어듭니다. 캐시는 모든 클라이언트가 공유하고 프로세스가 끝날 때까지 유지되는 전역 싱글턴 인스턴스를 사용합니다. stale-while-revalidate 패턴을 구현하므로, 애플리케이션은 항상 빠른 응답을 받으면서 백그라운드에서 프롬프트가 최신 상태로 유지됩니다.

**요구 사항:**

- Python SDK: `langsmith >= 0.7.0`
- TypeScript SDK: `langsmith >= 0.5.0`

### 기본 동작

캐싱은 **기본적으로 활성화되어 있습니다**. 활성화된 경우 기본 설정은 다음과 같습니다.

| 설정 | 기본값 | 설명 |
|---------|---------|-------------|
| `max_size` | 100 | 캐시할 프롬프트의 최대 개수 |
| `ttl_seconds` | 300(5분) | 캐시된 프롬프트를 오래된 것으로 간주하기까지의 시간 |
| `refresh_interval_seconds` | 60 | 오래된 프롬프트를 확인하고 백그라운드에서 새로 고치는 주기 |

새로 고칠 때 전역 캐시는 해당 프롬프트를 마지막으로 요청한 클라이언트를 사용해 새 데이터를 가져옵니다.

### 캐시 사용하기

기본적으로 모든 클라이언트는 전역 프롬프트 캐시를 사용합니다. 별도의 설정은 필요하지 않습니다.

=== "Python"

    ```python
    from langsmith import Client
    # Obtain a reference to the global cache just for logging metrics
    from langsmith.prompt_cache import prompt_cache_singleton

    # Caching is enabled by default using the global singleton
    client = Client()

    # First pull - fetches from API and caches
    prompt = client.pull_prompt("joke-generator")

    # Subsequent pulls - returns cached version instantly
    prompt = client.pull_prompt("joke-generator")

    # Check cache metrics
    print(f"Cache hits: {prompt_cache_singleton.metrics.hits}")
    print(f"Cache misses: {prompt_cache_singleton.metrics.misses}")
    print(f"Hit rate: {prompt_cache_singleton.metrics.hit_rate:.1%}")
    ```

### 전역 캐시 설정하기

모든 클라이언트가 기본으로 사용하는 전역 프롬프트 캐시를 설정할 수 있습니다. 전체 애플리케이션의 캐싱 동작을 사용자 지정하려는 경우에 유용합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.prompt_cache import (
        configure_global_prompt_cache,
        prompt_cache_singleton,
    )

    # Configure global cache before creating any clients
    configure_global_prompt_cache(
        max_size=200,  # Cache up to 200 prompts
        ttl_seconds=7200,  # Consider prompts stale after 2 hours
        refresh_interval_seconds=600,  # Check for stale prompts every 10 minutes
    )

    # All clients will use these settings
    client1 = Client()
    client2 = Client()

    # Both clients share the same global cache with your custom settings
    prompt1 = client1.pull_prompt("prompt-1")
    prompt2 = client2.pull_prompt("prompt-2")

    # Check global cache metrics
    print(f"Global cache hits: {prompt_cache_singleton.metrics.hits}")
    print(f"Global cache misses: {prompt_cache_singleton.metrics.misses}")
    ```

### 캐시 비활성화하기

특정 클라이언트의 캐싱을 비활성화하려면 `disable_prompt_cache=True`를 전달합니다. 전역으로 최대 크기를 0으로 설정할 수도 있습니다.

=== "Python"

    ```python
    from langsmith import Client

    # Disable caching for this client
    client = Client(disable_prompt_cache=True)

    # Every pull will fetch from the API
    prompt = client.pull_prompt("joke-generator")
    ```

### 캐시 건너뛰기

개별 요청에서 캐시를 우회해 API에서 새 프롬프트를 가져오려면 `skip_cache` 매개변수를 사용합니다.

=== "Python"

    ```python
    # Force a fresh fetch, ignoring any cached version
    prompt = client.pull_prompt("joke-generator", skip_cache=True)
    ```

LangSmith UI에서 변경한 직후처럼 프롬프트의 최신 버전을 확실히 사용해야 할 때 유용합니다.

### 오프라인 모드

네트워크 연결이 제한되거나 없는 환경에서는 캐시를 미리 채워 오프라인으로 사용할 수 있습니다. `ttl_seconds`를 `None`(Python) 또는 `null`(TypeScript)로 설정하면 캐시 항목이 만료되지 않고 백그라운드 새로 고침이 비활성화됩니다.

**1단계: 프롬프트를 캐시 파일로 내보내기(온라인 상태에서)**

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.prompt_cache import prompt_cache_singleton

    # Create client (caching is enabled by default)
    client = Client()

    # Pull the prompts you need
    client.pull_prompt("prompt-1")
    client.pull_prompt("prompt-2")
    client.pull_prompt("prompt-3")

    # Export cache to a file
    prompt_cache_singleton.dump("prompts_cache.json")
    ```

**2단계: 오프라인 환경에서 캐시 파일 불러오기**

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.prompt_cache import (
        configure_global_prompt_cache,
        prompt_cache_singleton,
    )

    # Configure cache with infinite TTL (never expire, no background refresh)
    configure_global_prompt_cache(ttl_seconds=None)

    # Load the cache file
    prompt_cache_singleton.load("prompts_cache.json")

    # Create client (uses the loaded cache)
    client = Client()

    # Uses cached version without any API calls
    prompt = client.pull_prompt("prompt-1")
    ```

### 캐시 작업

캐시는 캐시된 프롬프트를 관리하는 여러 작업을 지원합니다.

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.prompt_cache import prompt_cache_singleton

    client = Client()

    # Invalidate a specific prompt from cache
    prompt_cache_singleton.invalidate("joke-generator:latest")

    # Clear all cached prompts
    prompt_cache_singleton.clear()

    # Reset metrics
    prompt_cache_singleton.reset_metrics()

    # Check if cache is running background refresh
    # (only runs if ttl_seconds is not None)
    if prompt_cache_singleton._refresh_thread is not None:
        print("Background refresh is active")
    ```

### 정리

`stop()`을 직접 호출해 백그라운드 새로 고침 태스크를 중지할 수 있습니다.

=== "Python"

    ```python
    prompt_cache_singleton.stop()
    ```

!!! note

    백그라운드 새로 고침 태스크는 캐시에 값을 처음 설정할 때만, 그리고 `ttl_seconds`가 `None`이 아닐 때만 시작됩니다. `ttl_seconds`가 `None`이면(오프라인 모드) 백그라운드 태스크가 만들어지지 않습니다.

## LangChain 없이 프롬프트 사용하기

프롬프트를 LangSmith에 저장하되 모델 제공자의 API로 직접 사용하려면 변환 메서드를 사용할 수 있습니다. 이 메서드는 프롬프트를 OpenAI 또는 Anthropic API에 필요한 페이로드로 변환합니다.

이 변환 메서드는 LangChain 통합 패키지의 로직에 의존하므로, 선택한 공식 SDK 외에 해당 패키지를 의존성으로 설치해야 합니다. 다음은 몇 가지 예제입니다.

### OpenAI

=== "Python"

    ```bash
    pip install -U langchain_openai
    ```

=== "Python"

    ```python
    from openai import OpenAI
    from langsmith.client import Client, convert_prompt_to_openai_format

    # langsmith client
    client = Client()
    # openai client
    oai_client = OpenAI()

    # pull prompt and invoke to populate the variables
    prompt = client.pull_prompt("joke-generator")
    prompt_value = prompt.invoke({"topic": "cats"})
    openai_payload = convert_prompt_to_openai_format(prompt_value)
    openai_response = oai_client.chat.completions.create(**openai_payload)
    ```

### Anthropic

=== "Python"

    ```bash
    pip install -U langchain_anthropic
    ```

=== "Python"

    ```python
    from anthropic import Anthropic
    from langsmith.client import Client, convert_prompt_to_anthropic_format

    # langsmith client
    client = Client()
    # anthropic client
    anthropic_client = Anthropic()

    # pull prompt and invoke to populate the variables
    prompt = client.pull_prompt("joke-generator")
    prompt_value = prompt.invoke({"topic": "cats"})
    anthropic_payload = convert_prompt_to_anthropic_format(prompt_value)
    anthropic_response = anthropic_client.messages.create(**anthropic_payload)
    ```

## 프롬프트 나열, 삭제, 좋아요

`list prompts`, `delete prompt`, `like prompt`, `unlike prompt` 메서드를 사용해 프롬프트를 나열하고, 삭제하고, 좋아요를 표시하거나 취소할 수도 있습니다. 이 메서드에 대한 자세한 문서는 [Python SDK](https://github.com/langchain-ai/langsmith-python)와 [JavaScript SDK](https://github.com/langchain-ai/langsmith-javascript)를 참고하세요.

=== "Python"

    ```python
    # List all prompts in my workspace
    prompts = client.list_prompts()

    # List my private prompts that include "joke"
    prompts = client.list_prompts(query="joke", is_public=False)

    # Delete a prompt
    client.delete_prompt("joke-generator")

    # Like a prompt
    client.like_prompt("efriis/my-first-prompt")

    # Unlike a prompt
    client.unlike_prompt("efriis/my-first-prompt")
    ```
