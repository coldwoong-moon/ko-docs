<!-- 원문: https://docs.langchain.com/oss/python/langchain/quickstart | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 빠른 시작

몇 분 만에 첫 에이전트 만들기

이 빠른 시작에서는 완전히 작동하는 AI 에이전트를 단 몇 분 만에 만드는 방법을 보여 줍니다.

??? note "LangChain 빠른 시작 에이전트 만들기"

    LangChain 빠른 시작을 따라 이 작업 디렉터리에 기본 LangChain 에이전트를 만들어 줘.

    ## 1단계: 안내서 읽기

    이 프로젝트가 Python을 쓰는지 TypeScript/JavaScript를 쓰는지 알아내. 해당 페이지를 가져와 따르고, 패키지 이름, 모델 문자열, 코드는 그 페이지를 기준으로 삼아.

    - Python: https://docs.langchain.com/oss/python/langchain/quickstart.md
    - TypeScript: https://docs.langchain.com/oss/javascript/langchain/quickstart.md

    ## 2단계: 의존성 설치하기

    이 프로젝트에서 이미 사용하는 패키지 관리자(`uv`, `pip`, `npm`, `pnpm`, `yarn`, `bun`)로 안내서의 패키지를 설치해 줘. 프로젝트가 이미 버전을 고정하고 있다면 유동적인 `latest` 태그보다 현재 안정 버전으로 고정하는 것을 우선해 줘.

    ## 3단계: 모델 자격 증명 설정하기

    지원되는 제공자의 API 키가 이미 설정되어 있는지 확인해 줘(예: `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `ANTHROPIC_API_KEY`). 설정된 것이 없으면 어떤 제공자를 사용할지 사용자에게 물어본 다음, 사용자가 키를 만들어 셸이나 `.env` 파일에 설정하는 동안 멈추고 기다려 줘. API 키를 지어내거나, 하드코딩하거나, 커밋하지 마.

    ## 4단계: 기본 에이전트 구현하기

    안내서의 "Build a basic agent" 예제를 만들어 줘. `create_agent`, `get_weather` 같은 간단한 도구, 짧은 시스템 프롬프트, `invoke` 호출이 필요하다. 사용자가 선택한 제공자의 모델 문자열을 사용해 줘. 사용자가 실행을 확인할 수 있도록 최종 메시지 내용(Python: `.content_blocks`)을 출력해 줘.

    ## 5단계: LangSmith 추적(선택)

    추적을 원하는지 사용자에게 물어봐 줘. 원한다면 https://docs.langchain.com/langsmith/create-an-agent 를 따라 에이전트를 등록해 줘. 사용자가 `LANGSMITH_AGENT_ID`, `LANGSMITH_AGENT_ENVIRONMENT`, `LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY`를 설정하게 한 다음 다시 실행해 줘. LangSmith 키를 지어내지 마.

    ## 규칙

    - 이 빠른 시작의 범위를 벗어나지 마. 관련 없는 프레임워크, 평가, 프로덕션 배포를 추가하지 마.
    - 안내서에 나온 대로 `langchain.agents` / `langchain`의 `create_agent`를 우선해 줘.
    - 비밀 값, 제공자 선택, 프로젝트 관례가 불분명하면 추측하지 말고 물어봐 줘.

!!! tip

    **AI 코딩 어시스턴트를 사용하나요?**

    - [LangChain 문서 MCP 서버](https://docs.langchain.com/use-these-docs)를 설치하면 에이전트가 최신 LangChain 문서와 예제에 접근할 수 있습니다.

        ??? note "LangChain 문서 MCP 서버 연결하기"

            내 코딩 에이전트가 최신 LangChain, LangGraph, LangSmith 문서와 API 레퍼런스를 찾아볼 수 있도록 두 LangChain 문서 MCP 서버를 모두 연결해 줘.

            추가할 서버:

            - `docs-langchain`: https://docs.langchain.com/mcp
            - `reference-langchain`: https://reference.langchain.com/mcp

            내가 어떤 에이전트나 편집기를 쓰는지(Claude Code, Cursor, Codex CLI, Claude Desktop, Deep Agents Code, VS Code, Antigravity 또는 다른 MCP 호환 클라이언트) 알아내고, https://docs.langchain.com/use-these-docs.md 에서 그에 맞는 설정을 사용해 줘.

            - Claude Code: 각 서버에 대해 `claude mcp add --transport http`를 사용합니다(기본값은 프로젝트 범위. 내가 전역 접근을 요청할 때만 `--scope user`를 사용).
            - Codex CLI: 각 서버 URL로 `codex mcp add`를 사용합니다.
            - Cursor, Deep Agents Code, VS Code 또는 Antigravity: 해당 페이지에 나온 내 클라이언트용 필드 이름으로 두 항목을 MCP 설정 JSON에 병합합니다.
            - Claude Desktop: Settings > Connectors에서 두 URL을 추가합니다.

            다른 MCP URL을 지어내지 마. 설정한 뒤 두 서버가 모두 목록에 있고 접근할 수 있는지 확인해 줘.

    - [LangChain Skills](https://github.com/langchain-ai/langchain-skills)를 설치하면 LangChain 생태계 작업에서 에이전트의 성능이 좋아집니다.

        ??? note "LangChain Skills 설치하기"

            내 코딩 에이전트가 LangChain, LangGraph, Deep Agents, LangSmith 추적과 평가 작업을 더 잘하도록 LangChain Skills를 설치해 줘.

            내가 어떤 코딩 에이전트를 쓰는지 알아낸 다음 https://github.com/langchain-ai/langchain-skills 에서 설치해 줘.

            플러그인을 우선 사용해 줘. 플러그인에는 스킬과 함께 LangChain 문서 및 API 레퍼런스 MCP 서버가 들어 있어.

            - Claude Code: `claude plugin install langchain-skills --marketplace langchain-ai/langchain-skills`를 실행합니다. v2.1.292 이전의 Claude Code 버전에서는 세션 안에서 `/plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `/plugin install langchain-skills@langchain-skills`를 실행합니다.
            - Codex: `codex plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `codex plugin add langchain-skills@langchain-skills`를 실행합니다.
            - Deep Agents Code: `dcode plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `dcode plugin install langchain-skills@langchain-skills`를 실행합니다.

            Agent Skills를 지원하는 다른 에이전트라면 스킬만 설치해 줘.

            ```bash
            npx skills add langchain-ai/langchain-skills --skill '*' --yes
            ```

            내가 전역 설치를 요청하면 `--global`을 추가해 줘. 사용 중단된 `langsmith-skills` 저장소의 스킬이 이미 있다면, 저장소 README의 마이그레이션 단계에 따라 먼저 제거해 줘.

            다른 스킬 패키지 이름이나 설치 URL을 지어내지 마. 설치한 뒤에는 새 에이전트 세션을 시작하라고 알려 주고, 스킬을 사용할 수 있는지 확인해 줘.

## 의존성 설치하기

따라 하려면 다음 패키지를 설치하세요.

=== "uv"

    ```bash
    uv python pin 3.11
    uv init
    uv add langchain
    uv sync
    ```

=== "pip"

    ```bash
    # Install Python 3.11+ separately if needed.
    pip install -U langchain
    ```

=== "venv"

    ```bash
    # Install Python 3.11+ separately if needed.
    python3.11 -m venv .venv
    source .venv/bin/activate
    # Windows: .venv\Scripts\activate
    pip install -U langchain
    ```

## API 키 설정하기

[지원되는 모델 제공자](https://docs.langchain.com/oss/python/integrations/providers/overview)(예: Google Gemini나 OpenAI)에서 API 키를 발급받습니다.

셸이나 `.env` 파일에 API 키를 설정합니다. 예를 들면 다음과 같습니다.

=== "OpenAI"

    === "Shell"

        ```bash
        export OPENAI_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        OPENAI_API_KEY=your-api-key
        ```

=== "Google Gemini"

    === "Shell"

        ```bash
        export GOOGLE_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        GOOGLE_API_KEY=your-api-key
        ```

=== "Claude (Anthropic)"

    === "Shell"

        ```bash
        export ANTHROPIC_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        ANTHROPIC_API_KEY=your-api-key
        ```

=== "OpenRouter"

    === "Shell"

        ```bash
        export OPENROUTER_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        OPENROUTER_API_KEY=your-api-key
        ```

=== "Fireworks"

    === "Shell"

        ```bash
        export FIREWORKS_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        FIREWORKS_API_KEY=your-api-key
        ```

=== "Baseten"

    === "Shell"

        ```bash
        export BASETEN_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        BASETEN_API_KEY=your-api-key
        ```

=== "Ollama"

    === "Shell"

        ```bash
        # Local: Ollama must be running (https://ollama.com)
        # Cloud: Set your Ollama API key for hosted inference
        export OLLAMA_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        # Local: Ollama must be running (https://ollama.com)
        # Cloud: Set your Ollama API key for hosted inference
        OLLAMA_API_KEY=your-api-key
        ```

=== "Azure"

    === "Shell"

        ```bash
        export AZURE_OPENAI_API_KEY="your-api-key"
        export AZURE_OPENAI_ENDPOINT="https://your-resource.openai.azure.com"
        export AZURE_OPENAI_DEPLOYMENT_NAME="your-deployment"
        ```

    === ".env"

        ```bash
        AZURE_OPENAI_API_KEY=your-api-key
        AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
        AZURE_OPENAI_DEPLOYMENT_NAME=your-deployment
        ```

=== "AWS Bedrock"

    === "Shell"

        ```bash
        export AWS_ACCESS_KEY_ID="your-access-key"
        export AWS_SECRET_ACCESS_KEY="your-secret-key"
        export AWS_REGION="us-east-1"
        ```

    === ".env"

        ```bash
        AWS_ACCESS_KEY_ID=your-access-key
        AWS_SECRET_ACCESS_KEY=your-secret-key
        AWS_REGION=us-east-1
        ```

=== "HuggingFace"

    === "Shell"

        ```bash
        export HUGGINGFACEHUB_API_TOKEN="hf_..."
        ```

    === ".env"

        ```bash
        HUGGINGFACEHUB_API_TOKEN=hf_...
        ```

=== "Vercel AI Gateway"

    === "Shell"

        ```bash
        export AI_GATEWAY_API_KEY="your-api-key"
        ```

    === ".env"

        ```bash
        AI_GATEWAY_API_KEY=your-api-key
        ```

=== "기타"

    지원되는 [채팅 모델 통합](https://docs.langchain.com/oss/python/integrations/chat)의 전체 목록을 참고하세요.

`.env` 파일을 불러오려면 [`python-dotenv`](https://pypi.org/project/python-dotenv/)(`load_dotenv()`)를 사용하세요.

!!! tip

    LangSmith [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 사용한다면 제공자로 가는 트래픽이 LangSmith를 거쳐 라우팅됩니다. 이 경우 게이트웨이 키를 API 키로 사용하세요.

## 기본 에이전트 만들기

질문에 답하고 도구를 호출할 수 있는 간단한 에이전트부터 만듭니다. 이 예제의 에이전트는 선택한 언어 모델, 도구로 쓰는 기본 날씨 함수, 동작을 안내하는 간단한 프롬프트를 사용합니다.

프로젝트 디렉터리에 `agent.py`를 만듭니다([Studio](studio.md)를 사용할 계획이면 `src/agent.py`).

=== "OpenAI"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openai:gpt-6.1-sol",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Google Gemini"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="google_genai:gemini-2.5-flash-lite",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Claude (Anthropic)"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "OpenRouter"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="openrouter:anthropic/claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Fireworks"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="fireworks:accounts/fireworks/models/qwen3p5-397b-a17b",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Baseten"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="baseten:zai-org/GLM-5.2",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Ollama"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="ollama:devstral-2",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Azure"

    ```python
    import os
    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    model = init_chat_model(
        "azure_openai:gpt-6.1-sol",
        azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
    )
    agent = create_agent(
        model=model,
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "AWS Bedrock"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="bedrock_converse:us.anthropic.claude-sonnet-4-6",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "HuggingFace"

    ```python
    from langchain.agents import create_agent

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    agent = create_agent(
        model="huggingface:microsoft/Phi-3-mini-4k-instruct",
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

=== "Vercel AI Gateway"

    ```python
    import os
    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model

    def get_weather(city: str) -> str:
        """Get weather for a given city."""
        return f"It's always sunny in {city}!"

    model = init_chat_model(
        "openai:anthropic/claude-sonnet-4-6",
        base_url="https://ai-gateway.vercel.sh/v1",
        api_key=os.environ["AI_GATEWAY_API_KEY"],
    )
    agent = create_agent(
        model=model,
        tools=[get_weather],
        system_prompt="You are a helpful assistant",
    )

    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]}
    )
    print(result["messages"][-1].content_blocks)
    ```

코드를 실행하고 에이전트에 샌프란시스코의 날씨를 알려 달라고 요청하면, 에이전트는 그 입력과 사용할 수 있는 컨텍스트를 활용합니다.
에이전트는 샌프란시스코라는 도시의 날씨를 묻는 것임을 이해하고, 제공된 도시 이름으로 날씨 도구를 호출합니다.

!!! tip

    모델 이름을 바꾸고 알맞은 API 키를 설정하면 [지원되는 모든 모델](https://docs.langchain.com/oss/python/integrations/providers/overview)을 사용할 수 있습니다. [LangSmith](https://smith.langchain.com)로 에이전트 안에서 일어나는 일을 추적하세요. 설정하려면 [추적 빠른 시작](https://docs.langchain.com/langsmith/trace-with-langchain)을 따르세요.

    트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

## 실제 활용 에이전트 만들기

다음 예제에서는 텍스트 파일에 대한 질문에 답할 수 있는 조사 에이전트를 만듭니다.
만들면서 다음 개념을 살펴봅니다.

1. 더 나은 에이전트 동작을 위한 **상세한 시스템 프롬프트**
1. 외부 데이터와 통합되는 **도구 만들기**
1. 일관된 응답을 위한 **모델 설정**
1. 채팅 같은 상호작용을 위한 **대화 메모리**
1. 내장 기능을 위한 **Deep Agents**
1. 에이전트 **테스트**

이 절의 코드 조각을 `src/research_agent.py`(또는 프로젝트 루트의 단일 `research_agent.py`)에 넣습니다.

1. **시스템 프롬프트 정의하기**

    시스템 프롬프트는 에이전트의 역할과 동작을 정의합니다. 구체적이고 실행 가능하게 유지하세요.

    ```python title="src/research_agent.py"
    SYSTEM_PROMPT = """You are a literary data assistant.

    ## Capabilities

    - `fetch_text_from_url`: loads document text from a URL into the conversation.
    Do not guess line counts or positions—ground them in tool results from the saved file."""
    ```

2. **도구 만들기**

    [도구](tools.md)를 사용하면 정의한 함수를 호출해 모델이 외부 시스템과 상호작용할 수 있습니다.
    도구는 [런타임 컨텍스트](runtime.md)에 의존할 수 있고 [에이전트 메모리](short-term-memory.md)와도 상호작용할 수 있습니다.

    이 예제는 주어진 URL에서 문서를 불러오는 도구를 사용합니다.

    ```python title="src/research_agent.py"
    import urllib.error
    import urllib.request

    from langchain.tools import tool

    @tool
    def fetch_text_from_url(url: str) -> str:
        """Fetch the document from a URL.
        """
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; quickstart-research/1.0)"},
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = resp.read()
        except urllib.error.URLError as e:
            return f"Fetch failed: {e}"
        text = raw.decode("utf-8", errors="replace")
        return text
    ```

    !!! tip

        도구는 문서화를 잘 해야 합니다. 도구의 이름, 설명, 인수 이름이 모델 프롬프트의 일부가 되기 때문입니다.
        LangChain의 [`@tool` 데코레이터](https://reference.langchain.com/python/langchain-core/tools/convert/tool)는 메타데이터를 추가하고 `ToolRuntime` 매개변수로 런타임 주입을 가능하게 합니다.
        자세한 내용은 [도구 안내서](tools.md)를 참고하세요.

3. **모델 설정하기**

    전체 스크립트에 사용할 [언어 모델](models.md) 설정을 다음 중에서 하나 고릅니다.

    === "OpenAI"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "openai:gpt-6.1-sol",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Google Gemini"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "gemini-3.1-pro-preview",
            model_provider="google-genai",
            temperature=0.5,
            timeout=600,
            max_tokens=25000,
            streaming=True,
        )
        ```

    === "Claude (Anthropic)"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "claude-sonnet-4-6",
            temperature=0.5,
            timeout=600,
            max_tokens=25000,
            streaming=True,
        )
        ```

    === "OpenRouter"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "openrouter:anthropic/claude-sonnet-4-6",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Fireworks"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "fireworks:accounts/fireworks/models/qwen3p5-397b-a17b",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Baseten"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "baseten:zai-org/GLM-5.2",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Ollama"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "ollama:devstral-2",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Azure"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "azure_openai:gpt-6.1-sol",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        )
        ```

    === "AWS Bedrock"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "us.anthropic.claude-sonnet-4-6",
            model_provider="bedrock_converse",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "HuggingFace"

        ```python
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "microsoft/Phi-3-mini-4k-instruct",
            model_provider="huggingface",
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    === "Vercel AI Gateway"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        model = init_chat_model(
            "openai:anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
            temperature=0.5,
            timeout=300,
            max_tokens=25000,
        )
        ```

    선택한 모델과 제공자에 따라 초기화 매개변수가 다를 수 있습니다. 자세한 내용은 해당 레퍼런스 페이지를 참고하세요.

4. **메모리 추가하기**

    상호작용에 걸쳐 상태를 유지하도록 에이전트에 [메모리](short-term-memory.md)를 추가합니다. 그러면 에이전트가 이전 대화와 컨텍스트를 기억할 수 있습니다.

    ```python title="src/research_agent.py"
    from langgraph.checkpoint.memory import InMemorySaver

    checkpointer = InMemorySaver()
    ```

    !!! info

        프로덕션에서는 메시지 이력을 데이터베이스에 저장하는 영속적인 체크포인터를 사용하세요.
        자세한 내용은 [메모리 추가와 관리](https://docs.langchain.com/oss/python/langgraph/add-memory#manage-short-term-memory)를 참고하세요.

5. **에이전트를 만들어 실행하기**

    이제 모든 구성 요소로 에이전트를 조립해 실행합니다.

    에이전트를 만드는 프레임워크는 LangChain 에이전트와 딥 에이전트, 두 가지가 있습니다.
    둘 다 도구, 메모리 등을 세밀하게 제어할 수 있습니다.
    둘의 주된 차이는 딥 에이전트에는 계획, 파일 시스템 도구, 서브에이전트처럼 흔히 유용한 기능이 이미 내장되어 있다는 점입니다.

    최소한의 설정으로 최대한의 기능을 원하면 딥 에이전트를, 세밀한 제어가 필요하면 LangChain 에이전트를 선택하세요.

    이 단계에서 둘을 비교하려면 `deepagents` 패키지를 설치하세요.

    === "uv"

        ```bash
        uv add deepagents
        ```

    === "pip"

        ```bash
        pip install -U deepagents
        ```

    !!! warning

        이 예제는 위대한 개츠비의 전체 텍스트를 모델에 보내므로 응답에 1~2분이 걸릴 수 있습니다. 출력 예는 다음 단계에서 볼 수 있습니다.

    둘 다 실행해 보겠습니다.

    ```python title="src/research_agent.py"
    from langchain.agents import create_agent
    from deepagents import create_deep_agent

    agent = create_agent(
        model=model,
        tools=[fetch_text_from_url],
        system_prompt=SYSTEM_PROMPT,
        checkpointer=checkpointer,
    )

    deep_agent = create_deep_agent(
        model=model,
        tools=[fetch_text_from_url],
        system_prompt=SYSTEM_PROMPT,
        checkpointer=checkpointer,
    )

    content = f"""Project Gutenberg hosts a full plain-text copy of F. Scott Fitzgerald's The Great Gatsby.
    URL: https://www.gutenberg.org/files/64317/64317-0.txt

    Answer as much as you can:

    1) How many lines in the complete Gutenberg file contain the substring `Gatsby` (count lines, not occurrences within a line, each line ends with a line break).
    2) The 1-based line number of the first line in the file that contains `Daisy`.
    3) A two-sentence neutral synopsis.

    Do your best on (1) and (2). If at any point you realize you cannot **verify** an exact answer with
    your available tools and reasoning, do not fabricate numbers: use `null` for that field and spell out
    the limitation in `how_you_computed_counts`. If you encounter any errors please report what the error was and what the error message was."""

    print("Running create_agent...", flush=True)
    agent_result = agent.invoke(
        {"messages": [{"role": "user", "content": content}]},
        config={"configurable": {"thread_id": "great-gatsby-lc"}},
    )
    print("Running create_deep_agent...", flush=True)
    deep_agent_result = deep_agent.invoke(
        {"messages": [{"role": "user", "content": content}]},
        config={"configurable": {"thread_id": "great-gatsby-da"}},
    )
    print("\ncreate_agent:")
    print(agent_result["messages"][-1].content_blocks)
    print("\ncreate_deep_agent:")
    print(deep_agent_result["messages"][-1].content_blocks)
    ```

    단계를 조립하는 대신 한 번에 붙여 넣고 싶다면 아래의 완성된 스크립트를 사용하세요.

    ??? note "전체 예제 코드"

        ```python
        import urllib.error
        import urllib.request

        from langchain.agents import create_agent
        from deepagents import create_deep_agent
        from langchain.chat_models import init_chat_model
        from langchain.tools import tool
        from langgraph.checkpoint.memory import InMemorySaver

        SYSTEM_PROMPT = """You are a literary data assistant.

        ## Capabilities

        - `fetch_text_from_url`: loads document text from a URL into the conversation.
        Do not guess line counts or positions—ground them in tool results from the saved file."""

        @tool
        def fetch_text_from_url(url: str) -> str:
            """Fetch the document from a URL.
            """
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "Mozilla/5.0 (compatible; quickstart-research/1.0)"},
            )
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    raw = resp.read()
            except urllib.error.URLError as e:
                return f"Fetch failed: {e}"
            text = raw.decode("utf-8", errors="replace")
            return text

        model = init_chat_model(
            "gemini-3.1-pro-preview",
            model_provider="google-genai",
            temperature=0.5,
            timeout=600,
            max_tokens=25000,
            streaming=True,
        )

        checkpointer = InMemorySaver()

        agent = create_agent(
            model=model,
            tools=[fetch_text_from_url],
            system_prompt=SYSTEM_PROMPT,
            checkpointer=checkpointer,
        )

        deep_agent = create_deep_agent(
            model=model,
            tools=[fetch_text_from_url],
            system_prompt=SYSTEM_PROMPT,
            checkpointer=checkpointer,
        )

        content = f"""Project Gutenberg hosts a full plain-text copy of F. Scott Fitzgerald's The Great Gatsby.
        URL: https://www.gutenberg.org/files/64317/64317-0.txt

        Answer as much as you can:

        1) How many lines in the complete Gutenberg file contain the substring `Gatsby` (count lines, not occurrences within a line, each line ends with a line break).
        2) The 1-based line number of the first line in the file that contains `Daisy`.
        3) A two-sentence neutral synopsis.

        Do your best on (1) and (2). If at any point you realize you cannot **verify** an exact answer with
        your available tools and reasoning, do not fabricate numbers: use `null` for that field and spell out
        the limitation in `how_you_computed_counts`. If you encounter any errors please report what the error was and what the error message was."""

        print("Running create_agent...", flush=True)
        agent_result = agent.invoke(
            {"messages": [{"role": "user", "content": content}]},
            config={"configurable": {"thread_id": "great-gatsby-lc"}},
        )
        print("Running create_deep_agent...", flush=True)
        deep_agent_result = deep_agent.invoke(
            {"messages": [{"role": "user", "content": content}]},
            config={"configurable": {"thread_id": "great-gatsby-da"}},
        )
        print("\ncreate_agent:")
        print(agent_result["messages"][-1].content_blocks)
        print("\ncreate_deep_agent:")
        print(deep_agent_result["messages"][-1].content_blocks)
        ```

6. **결과 검토하기**

    결과는 모델과 실행에 따라 달라집니다.

    === "LangChain 에이전트"

        ````text
        **1) Number of lines containing `Gatsby`:** `null`

        **2) First line containing `Daisy`:** `null`

        **3) Synopsis:**
        The Great Gatsby follows the mysterious millionaire Jay Gatsby and his obsession with reuniting with his former lover, Daisy Buchanan, as narrated by his neighbor Nick Carraway. Set against the backdrop of the Roaring Twenties on Long Island, the novel explores themes of wealth, class, and the elusive nature of the American Dream.

        **how_you_computed_counts:**
        I successfully fetched the full text of the eBook using the `fetch_text_from_url` tool. However, because I do not have access to a code execution environment (like Python) or text-processing tools (like `grep`), I cannot deterministically split the text by line breaks, iterate through the thousands of lines, and verify the exact line numbers or match counts. LLMs cannot reliably perform exact line-counting or indexing over massive texts within their context window without external computational tools. As instructed, rather than fabricating or guessing a number, I have output `null` for the exact counts and positions.
        ````

    === "Deep Agents"

        ````text
        Based on the text fetched directly from the Gutenberg URL and analyzed using filesystem search tools, here are the answers to your questions:

        **1) Lines containing the substring `Gatsby`**
        **258** lines contain the exact substring `Gatsby`.

        **2) First line containing `Daisy`**
        Line **181** is the first line in the file that contains the exact substring `Daisy`.
        *(For context, the line reads: "Buchanans. Daisy was my second cousin once removed, and I’d known Tom")*

        **3) Two-sentence neutral synopsis**
        *The Great Gatsby* follows the mysterious millionaire Jay Gatsby and his obsessive pursuit to reunite with his former lover, Daisy Buchanan, in 1920s Long Island. The story is narrated by Nick Carraway, who observes the tragic consequences of Gatsby's relentless ambition and the shallow materialism of the era's wealthy elite.

        ***

        **How counts were computed:**
        When fetching the document from the URL, the file was too large for the standard output and was automatically saved to the local filesystem by the system (`/large_tool_results/x246ax2x`). I then used the `grep` tool to search the saved file for the exact literal substrings `Gatsby` and `Daisy`. The `grep` tool returned every matching line along with its 1-based line number. I manually counted the exact number of lines returned for `Gatsby` (which totaled 258) and identified the first line number returned for `Daisy` (which was 181). I also verified there were no uppercase variations (`GATSBY` or `DAISY`) that would have been missed. No errors were encountered during this process.
        ````

    두 탭의 출력을 보면 LangChain 에이전트가 답을 내놓았지만 추정치라는 것을 알 수 있습니다. 이 에이전트에는 질문에 답할 도구가 부족합니다. 프롬프트가 너무 길다는 오류가 발생할 수도 있습니다.

    반면 딥 에이전트는 다음을 할 수 있습니다.

    1. 내장 [`write_todos`](https://docs.langchain.com/oss/python/deepagents/overview#task-planning) 도구로 조사 작업을 나눠 **접근 방식을 계획합니다**.
    1. `fetch_text_from_url` 도구를 호출해 정보를 수집하면서 **파일을 불러옵니다**.
    1. 파일 시스템 도구([`grep`](https://docs.langchain.com/oss/python/deepagents/overview#virtual-filesystem-access)와 [`read_file`](https://docs.langchain.com/oss/python/deepagents/overview#virtual-filesystem-access))를 사용해 **컨텍스트를 관리합니다**.
    1. 복잡한 하위 작업을 전문 서브에이전트에 위임하기 위해 필요에 따라 **서브에이전트를 생성합니다**.

    LangChain 에이전트에서 비슷한 수준의 기능을 얻으려면 더 많은 기능을 구현해야 하지만, 그 과정에서 필요에 따라 사용자 지정할 수 있습니다.

## 에이전트 호출 추적하기

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만들어](https://docs.langchain.com/langsmith/create-an-agent) 두세요. [에이전트 주소 지정](https://docs.langchain.com/langsmith/log-traces-to-agent)을 사용해 식별자와 환경을 선택합니다. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](https://docs.langchain.com/langsmith/create-an-agent#use-an-environment-project)을 사용합니다.

LangChain으로 만드는 흥미로운 에이전트는 대부분 LLM을 여러 번 호출합니다. 에이전트가 복잡해질수록 에이전트 안에서 정확히 무슨 일이 일어나는지 살펴볼 수 있어야 합니다. 가장 좋은 방법은 [LangSmith](https://smith.langchain.com)를 사용하는 것입니다.

[LangSmith](https://smith.langchain.com) 계정에 가입하고 다음을 설정해 트레이스 기록을 시작하세요.

```shell
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="..."
```

설정한 뒤 스크립트를 다시 실행하고, 에이전트가 호출되는 동안 일어난 일을 [LangSmith](https://smith.langchain.com)에서 살펴보세요.

!!! tip

    LangSmith로 에이전트를 추적하는 방법을 자세히 알아보려면 [LangSmith 문서](https://docs.langchain.com/langsmith/trace-with-langchain)를 참고하세요.

    트레이스를 모니터링하고, 문제를 감지하고, 수정안을 제안하는 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)도 설정하기를 권장합니다.

## 다음 단계

이제 다음을 할 수 있는 에이전트가 생겼습니다.

- **컨텍스트를 이해**하고 대화를 기억합니다
- **도구를** 지능적으로 **사용**합니다
- 일관된 형식으로 **구조화된 응답을 제공**합니다
- 컨텍스트를 통해 **사용자별 정보를 처리**합니다
- 상호작용에 걸쳐 **대화 상태를 유지**합니다
- **계획하고, 조사하고, 종합**합니다(딥 에이전트만)

다음 문서로 계속 진행하세요.

- **LangChain 에이전트**: [메모리 추가와 관리](https://docs.langchain.com/oss/python/langgraph/add-memory#manage-short-term-memory), [프로덕션에 배포](https://docs.langchain.com/oss/python/langgraph/deploy)
- **Deep Agents**: [사용자 지정 옵션](https://docs.langchain.com/oss/python/deepagents/customization), [영속 메모리](https://docs.langchain.com/oss/python/deepagents/memory), [프로덕션에 배포](https://docs.langchain.com/oss/python/langgraph/deploy)
- **Studio 구조**: `src/agent` + `langgraph.json` 구조를 위한 [LangSmith Studio](studio.md)
