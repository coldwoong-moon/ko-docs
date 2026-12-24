<!-- 원문: https://docs.langchain.com/langsmith/observability-quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 추적 빠른 시작

몇 분 만에 에이전트에 LangSmith 추적을 추가합니다.

LangSmith는 [*트레이스*](observability-concepts.md#traces)를 수집해 에이전트를 처음부터 끝까지 들여다볼 수 있게 해 줍니다. 트레이스는 전달된 입력부터 반환된 최종 출력까지, 요청 하나에서 실행된 모든 단계의 완전한 기록입니다.

이 빠른 시작에서는 AI 어시스턴트에 추적을 추가하고 결과를 LangSmith에서 확인합니다.

트레이스는 워크스페이스 안의 [에이전트와 그 환경 중 하나](agent-registry.md)에 속합니다. 이 빠른 시작에서는 LangSmith에서 에이전트를 만든 다음, 그 식별자와 환경으로 트레이스를 보내도록 코드를 설정합니다.

!!! tip

    [LangChain](https://docs.langchain.com/oss/python/langchain/overview)이나 [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)로 개발한다면 환경 변수 하나로 LangSmith 추적을 켤 수 있습니다. [LangChain으로 추적하기](trace-with-langchain.md) 또는 [LangGraph로 추적하기](trace-with-langgraph.md)를 참고하세요.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](create-account-api-key.md) 안내를 따릅니다.
- **모델 제공자 API 키**: [OpenAI 대시보드](https://platform.openai.com/account/api-keys), [Claude Console](https://platform.claude.com/settings/keys), 또는 Gemini용 [Google AI Studio](https://aistudio.google.com/apikey)에서 발급합니다.

각 단계의 탭에서 사용할 제공자를 고르세요. LangSmith Java SDK는 OpenAI 클라이언트만 감싸므로 Anthropic과 Gemini 예제는 Python과 TypeScript로만 제공됩니다.

!!! tip

    **AI 코딩 어시스턴트를 사용하나요?** [LangSmith 스킬](skills.md)을 설치하면 에이전트가 애플리케이션에 LangSmith 추적을 추가할 수 있습니다.

    ??? note "LangChain 스킬 설치하기"

        내 코딩 에이전트에 LangChain Skills를 설치해서 LangChain, LangGraph, Deep Agents, LangSmith 추적 및 평가 작업을 더 잘 수행하도록 해 줘.

        내가 어떤 코딩 에이전트를 쓰는지 감지한 다음 https://github.com/langchain-ai/langchain-skills 에서 설치해 줘.

        플러그인을 우선해 줘. 플러그인에는 스킬과 함께 LangChain 문서 및 API 레퍼런스 MCP 서버가 들어 있어.

        - Claude Code: `claude plugin install langchain-skills --marketplace langchain-ai/langchain-skills`를 실행해. Claude Code v2.1.292 이전 버전에서는 세션 안에서 `/plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `/plugin install langchain-skills@langchain-skills`를 실행해.
        - Codex: `codex plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `codex plugin add langchain-skills@langchain-skills`를 실행해.
        - Deep Agents Code: `dcode plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `dcode plugin install langchain-skills@langchain-skills`를 실행해.

        Agent Skills를 지원하는 다른 에이전트라면 스킬만 설치해 줘.

        ```bash
        npx skills add langchain-ai/langchain-skills --skill '*' --yes
        ```

        내가 전역 설치를 요청하면 `--global`을 추가해. 사용이 중단된 `langsmith-skills` 저장소의 스킬이 이미 있다면, 먼저 저장소 README의 마이그레이션 단계를 따라 제거해.

        다른 스킬 패키지 이름이나 설치 URL을 지어내지 마. 설치한 뒤에는 새 에이전트 세션을 시작하라고 알려 주고, 스킬을 사용할 수 있는지 확인해 줘.

## 1. 환경 설정하기

1. 에이전트 코드용 디렉터리를 만들고, 의존성을 설치하고, 필요한 환경 변수를 설정합니다.

    === "OpenAI"

        === "Python"

            ```bash
            mkdir ls-quickstart && cd ls-quickstart
            python -m venv .venv && source .venv/bin/activate
            pip install -U langsmith openai
            ```

    === "Anthropic"

        === "Python"

            ```bash
            mkdir ls-quickstart && cd ls-quickstart
            python -m venv .venv && source .venv/bin/activate
            pip install -U langsmith anthropic
            ```

    === "Gemini"

        === "Python"

            ```bash
            mkdir ls-quickstart && cd ls-quickstart
            python -m venv .venv && source .venv/bin/activate
            pip install -U langsmith google-genai
            ```

1. 셸에서 환경 변수를 내보냅니다.

    === "OpenAI"

        ```bash
        export LANGSMITH_TRACING=true
        export LANGSMITH_API_KEY="<your-langsmith-api-key>"
        export OPENAI_API_KEY="<your-openai-api-key>"
        ```

    === "Anthropic"

        ```bash
        export LANGSMITH_TRACING=true
        export LANGSMITH_API_KEY="<your-langsmith-api-key>"
        export ANTHROPIC_API_KEY="<your-anthropic-api-key>"
        ```

    === "Gemini"

        ```bash
        export LANGSMITH_TRACING=true
        export LANGSMITH_API_KEY="<your-langsmith-api-key>"
        export GEMINI_API_KEY="<your-gemini-api-key>"
        ```

    트레이스를 보내기 전에 LangSmith에서 [에이전트를 만드세요](create-an-agent.md#name-an-agent-traced-from-outside-langsmith). 에이전트를 만들려면 `projects:create` 권한이 필요합니다.

    1. **All agents**를 선택한 상태에서 **+ Agent**를 누르거나, [에이전트 전환기](https://docs.langchain.com/langsmith/navigate-agents)의 검색 상자 옆에 있는 **+** 버튼을 눌러 새 에이전트 메뉴를 엽니다.
    1. **Connect** > **Connect an existing agent**를 선택합니다.
    1. **Connect an agent** 대화 상자에서 **Agent name**과 **Agent ID**를 입력합니다.
    1. **Agent ID**를 복사하고 환경을 `local`, `development`, `staging`, `production` 중에서 고릅니다.
    1. 에이전트를 실행하기 전에 [에이전트 주소 지정](log-traces-to-agent.md)을 설정합니다.

        ```bash
        export LANGSMITH_AGENT_ID="<your-agent-id>"
        export LANGSMITH_AGENT_ENVIRONMENT="local"
        ```

    에이전트는 트레이스마다가 아니라 한 번만 만듭니다. 그런 다음 코드가 실행되는 환경에서 `LANGSMITH_PROJECT`, `LANGCHAIN_PROJECT`, `LANGCHAIN_SESSION`을 제거하세요. 에이전트 주소 지정과 충돌하기 때문입니다. SDK나 API로 에이전트를 만들려면 [프로그램으로 에이전트 만들기](create-an-agent.md#create-an-agent-programmatically)를 참고하세요.

    !!! note

        계정이 US(기본값)가 아닌 다른 리전에 있다면 `LANGSMITH_ENDPOINT`도 해당 리전의 API URL로 설정하세요. 설정하지 않으면 API 키가 인식되지 않아 요청 인증에 실패합니다.

        | LangSmith 리전 | URL |
        | --- | --- |
        | GCP US | `https://api.smith.langchain.com` |
        | GCP EU | `https://eu.api.smith.langchain.com` |
        | GCP APAC | `https://apac.api.smith.langchain.com` |
        | AWS US | `https://aws.api.smith.langchain.com` |
        | Azure US | `https://azure.api.smith.langchain.com` |

        예를 들어 EU 계정은 `export LANGSMITH_ENDPOINT="https://eu.api.smith.langchain.com"`을 사용합니다.

    다른 제공자는 [`@traceable` 데코레이터](annotate-code.md#use-traceable-traceable)를 사용해 호출을 수동으로 추적하세요.

## 2. 앱 만들기

다음 앱은 두 가지 LangSmith 도구로 추적을 추가합니다.

- **제공자 래퍼**: [OpenAI](trace-openai.md), [Anthropic](trace-anthropic.md) 또는 [Gemini](trace-with-google-gemini.md) 클라이언트를 감싸 모든 LLM 호출이 중첩된 스팬으로 자동 기록되게 합니다. Gemini 래퍼는 [베타](https://docs.langchain.com/langsmith/release-stages)입니다.
- **traceable 래퍼**: 함수를 감싸 입력, 출력, 중첩된 스팬이 LangSmith에서 하나의 트레이스로 나타나게 합니다. Python에서는 `@traceable`, TypeScript와 Kotlin에서는 `traceable`, Java에서는 `Tracing.traceFunction`을 사용합니다.

`assistant` 함수는 도구(`get_context`)를 호출해 관련 컨텍스트를 가져온 다음 그 컨텍스트를 모델에 전달합니다. 두 함수 모두에 traceable 래퍼를 사용하면 전체 파이프라인이 하나의 트레이스에 담기고, 도구 호출과 LLM 호출이 중첩된 스팬으로 기록됩니다.

다음 코드로 `app.py`, `index.ts`, `App.java` 또는 `App.kt` 파일을 만듭니다.

=== "OpenAI"

    === "Python"

        ```python
        from openai import OpenAI
        from langsmith.wrappers import wrap_openai
        from langsmith import traceable

        client = wrap_openai(OpenAI())  # log every OpenAI call automatically

        @traceable(run_type="tool")  # trace this as a tool span
        def get_context(question: str) -> str:
            # In a real app, this would query a knowledge base or vector store
            return "LangSmith traces are stored for 14 days on the Developer plan."

        @traceable  # capture the full pipeline as a single trace
        def assistant(question: str) -> str:
            context = get_context(question)
            response = client.chat.completions.create(
                model="gpt-6-luna",
                messages=[
                    {
                        "role": "system",
                        "content": f"Answer using the context below.\n\nContext: {context}",
                    },
                    {"role": "user", "content": question},
                ],
            )
            return response.choices[0].message.content

        if __name__ == "__main__":
            print(assistant("How long are LangSmith traces stored?"))
        ```

=== "Anthropic"

    === "Python"

        ```python
        from anthropic import Anthropic
        from langsmith.wrappers import wrap_anthropic
        from langsmith import traceable

        client = wrap_anthropic(Anthropic())  # log every Anthropic call automatically

        @traceable(run_type="tool")  # trace this as a tool span
        def get_context(question: str) -> str:
            # In a real app, this would query a knowledge base or vector store
            return "LangSmith traces are stored for 14 days on the Developer plan."

        @traceable  # capture the full pipeline as a single trace
        def assistant(question: str) -> str:
            context = get_context(question)
            response = client.messages.create(
                model="claude-sonnet-5-5",
                max_tokens=1024,
                system=f"Answer using the context below.\n\nContext: {context}",
                messages=[{"role": "user", "content": question}],
            )
            return "".join(block.text for block in response.content if block.type == "text")

        if __name__ == "__main__":
            print(assistant("How long are LangSmith traces stored?"))
        ```

=== "Gemini"

    === "Python"

        ```python
        from google import genai
        from langsmith.wrappers import wrap_gemini
        from langsmith import traceable

        client = wrap_gemini(genai.Client())  # log every Gemini call automatically

        @traceable(run_type="tool")  # trace this as a tool span
        def get_context(question: str) -> str:
            # In a real app, this would query a knowledge base or vector store
            return "LangSmith traces are stored for 14 days on the Developer plan."

        @traceable  # capture the full pipeline as a single trace
        def assistant(question: str) -> str:
            context = get_context(question)
            response = client.models.generate_content(
                model="gemini-4-hydrogen",
                contents=question,
                config={"system_instruction": f"Answer using the context below.\n\nContext: {context}"},
            )
            return response.text

        if __name__ == "__main__":
            print(assistant("How long are LangSmith traces stored?"))
        ```

## 3. 앱 실행하기

=== "Python"

    ```bash
    python app.py
    ```

## 4. 트레이스 보기

[LangSmith UI](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 뒤, 설정할 때 지정한 환경을 선택합니다. 자세한 내용은 [에이전트 탐색하기](https://docs.langchain.com/langsmith/navigate-agents)를 참고하세요.

`assistant` 행을 클릭해 트레이스를 엽니다. **Trajectory** 탭은 모델에 전송된 그대로의 대화를 보여 줍니다. **Details** 탭을 선택하면 `assistant` 함수와 그 안에 중첩된 `get_context` 도구 호출, 모델 호출을 포함한 전체 실행 트리를 볼 수 있습니다.

![바깥쪽 에이전트 스팬과 중첩된 LLM 호출 스팬이 있는 트레이스를 보여 주는 LangSmith UI.](../../langsmith/img/trace-quickstart-app.png.webp)

바깥쪽 스팬은 `assistant` 함수의 입력과 출력을 담습니다. 중첩된 **get_context** 스팬(TypeScript에서는 **getContext**)은 도구 호출을 기록하고, 모델 스팬(**ChatOpenAI**, **ChatAnthropic** 또는 **ChatGoogleGenerativeAI**)은 모델에 보낸 정확한 프롬프트와 반환된 응답을 기록합니다.

!!! tip

    [LangSmith CLI](langsmith-cli.md)를 사용해 터미널에서도 트레이스를 살펴볼 수 있습니다.

## 다음 단계

- [추적 통합](integrations.md): LangChain, LangGraph, Anthropic 및 기타 제공자.
- [에이전트 추적하기](observability-llm-tutorial.md): 프로토타입부터 프로덕션까지 전체 수명 주기를 다루는 튜토리얼.
- [트레이스 필터링하기](filter-traces.md): 에이전트 환경의 트레이스 검색하기.
- [에이전트에 트레이스 기록하기](log-traces-to-agent.md): 코드나 환경 변수로 에이전트와 환경 설정하기.
- [Agent Registry](agent-registry.md): 워크스페이스가 에이전트와 환경을 구성하는 방법.

!!! info

    트레이스를 기록한 뒤에는 [Engine](https://docs.langchain.com/langsmith/ask-engine)에 분석을 요청해 에이전트 성능에 대한 AI 기반 인사이트를 얻으세요.
