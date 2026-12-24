<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-agent-definition | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agent 정의하기

관리형 에이전트의 모델과 핵심 기능을 구성합니다.

에이전트 정의는 관리형 에이전트의 모델과 핵심 기능을 선택합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

에이전트 엔트리는 프로젝트 루트에 있습니다.

```text
my-agent/
  agent.py
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

에이전트를 정의하려면 `define_deep_agent`를 사용합니다.

=== "OpenAI"

    ```python
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-6.1-sol",
    )
    ```

=== "Anthropic"

    ```python
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="persistent-agent",
        model="anthropic:claude-sonnet-4-6",
    )
    ```

=== "Google Gemini"

    ```python
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="persistent-agent",
        model="google_genai:gemini-4-hydrogen",
    )
    ```

=== "Microsoft Foundry"

    ```python
    # Install the required dependency: uv add langchain-azure-ai
    import os

    from langchain_azure_ai.chat_models import AzureAIOpenAIApiChatModel
    from managed_deepagents import define_deep_agent

    model = AzureAIOpenAIApiChatModel(
        endpoint=os.environ["AZURE_AI_OPENAI_ENDPOINT"],
        credential=os.environ["AZURE_OPENAI_API_KEY"],
        model=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
    )

    agent = define_deep_agent(
        name="persistent-agent",
        model=model,
    )
    ```

시스템 프롬프트, 스킬, 메모리, 샌드박스, 신원, 채널, 스케줄은 에이전트 정의가 아니라 각각의 프로젝트 파일로 구성하세요. [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요. 실행마다 시스템 프롬프트, 스킬, MCP 서버, 메모리, 샌드박스를 선택하려면 [실행별 구성 선택하기](#select-configuration-per-run)를 참고하세요.

`define_deep_agent`는 에이전트를 컴파일하지 않습니다. 정의를 반환하며, 관리형 런타임이 배포 시점에 [create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)로 이를 컴파일합니다. 아래 매개변수는 [create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)의 매개변수에서 런타임이 소유하는 것을 뺀 것입니다. [Deep Agents와의 관계](managed-agents-overview.md#relationship-to-deep-agents)를 참고하세요.

## 매개변수

| 매개변수 | 하는 일 |
|---|---|
| `name=` | 필수. `"persistent-agent"`처럼 문자로 시작하고 문자, 숫자, 밑줄, 하이픈만 포함하는 정적 문자열을 전달합니다.<br /><br /> LangSmith Managed Agents는 이 이름을 에이전트의 그래프 ID와 기본 LangSmith 배포 이름으로 사용하며, 클라이언트는 배포를 호출할 때 이를 `assistant_id`로 전달합니다. 에이전트 정의를 바꾸지 않고 `mda deploy --name`으로 배포 이름을 재정의할 수 있습니다. |
| `model=` | 에이전트가 사용할 채팅 모델을 설정합니다. 가장 간단한 방법은 `provider:model` 문자열입니다. 모델이 로컬과 배포에서 모두 동작하도록 제공업체의 API 키를 `.env`에 추가하세요.<br /><br /> 코드에서 모델 매개변수를 구성해야 하면 대신 LangChain 채팅 모델 인스턴스를 전달합니다. 모델 옵션과 지원되는 제공업체는 [모델](https://docs.langchain.com/oss/python/deepagents/models)을 참고하세요.<br /><br /> LLM Gateway에 연결하려면 [LLM Gateway 사용하기](#use-llm-gateway)를 참고하세요. |
| `tools=` | 에이전트가 호출할 수 있는 도구를 추가합니다. 에이전트가 애플리케이션 로직이나 외부 서비스를 호출할 수 있도록 `tools` 리스트로 도구를 전달합니다.<br /><br /> 로컬 모듈에 도구를 정의하고, 에이전트 엔트리에 임포트하고, 정의에 추가하세요. [사용자 지정 도구](managed-agents-tools.md)를 참고하세요. 에이전트 엔트리에 임포트하지 않고 원격 MCP 서버의 도구를 추가하려면 [MCP 커넥터](managed-agents-mcp-connectors.md)를 사용하세요. |
| `middleware=` | 모델 호출, 도구 호출, 에이전트 수명 주기를 둘러싼 동작을 추가합니다. `middleware` 리스트로 미들웨어를 전달합니다. 미들웨어는 리스트 순서대로 실행됩니다. [사용자 지정 미들웨어](managed-agents-middleware.md)를 참고하세요. |
| `subagents=` | 위임된 태스크를 위한 전문 에이전트를 정의합니다. 에이전트가 전문적이거나 컨텍스트를 많이 쓰는 작업을 위임해야 할 때 서브에이전트 정의를 전달합니다. 각 서브에이전트는 자체 프롬프트, 모델, 도구를 가질 수 있습니다. 서브에이전트를 백그라운드에서 실행하는 방법을 포함해 [서브에이전트](managed-agents-subagents.md)를 참고하세요. |
| `permissions=` | 파일 시스템 도구의 경로 수준 접근을 제어합니다. 에이전트의 기본 제공 파일 시스템 도구가 읽거나 쓸 수 있는 경로를 제어하는 파일 시스템 권한 규칙을 전달합니다. 권한 규칙은 샌드박스 `execute` 도구를 비활성화하므로, 프로젝트가 [샌드박스](managed-agents-sandboxes.md)를 선언하면 지워집니다. [권한](https://docs.langchain.com/oss/python/deepagents/permissions)을 참고하세요. |
| `interrupt_on=` | 사람의 승인을 받기 위해 선택한 도구 호출 전에 일시 중지합니다. `interrupt_on`을 설정하면 선택한 도구 호출 전에 일시 중지해, 호출이 실행되기 전에 사람이 승인, 편집, 거부할 수 있습니다. [휴먼 인 더 루프](managed-agents-tools.md)를 참고하세요. |
| `response_format=` | 에이전트가 제약 없는 텍스트 응답 대신 스키마와 일치하는 데이터를 반환해야 할 때 설정합니다. [구조화된 출력](https://docs.langchain.com/oss/python/langchain/structured-output)을 참고하세요. |
| `routes=` | Deep Agents 백엔드를 경로 접두사에 마운트합니다. [자체 백엔드 마운트하기](#mount-your-own-backends)를 참고하세요. |

!!! warning

    배포된 에이전트의 이름은 바꿀 수 없습니다. 이름을 바꾸면 기존 스레드가 더 이상 로드되지 않습니다. 또한 `mda deploy --name`에 이전 이름을 전달하지 않으면 다음 배포가 빈 메모리를 가진 새 Agent Server를 만듭니다.

## 자체 백엔드 마운트하기

`routes`는 [`CompositeBackend`](https://docs.langchain.com/oss/python/deepagents/backends#compositebackend-router)의 라우트와 같은 방식으로 Deep Agents [백엔드](https://docs.langchain.com/oss/python/deepagents/backends)를 경로 접두사에 마운트합니다. 접두사 아래의 경로는 접두사를 뺀 채 그 백엔드로 갑니다. 다른 모든 경로는 관리형 백엔드에 남습니다.

!!! note

    `routes`에는 `managed-deepagents` 0.10.3 이상이 필요합니다.

```python title="agent.py"
from deepagents.backends import StoreBackend
from managed_deepagents import define_deep_agent

agent = define_deep_agent(
    name="persistent-agent",
    routes={
        "/documents/": StoreBackend(namespace=lambda _rt: ("documents",)),
    },
)
```

이 라우트를 사용하면 에이전트의 파일 도구가 `/documents/a.md`를 스토어 백엔드의 `/a.md`로 읽고 씁니다.

- 각 접두사는 `"/documents/"`처럼 `/`로 시작하고 끝나는 절대 디렉터리여야 합니다.
- 접두사는 LangSmith Managed Agents가 직접 마운트하는 경로인 `/instructions.md`, `/skills/`, `/memories/`와 겹칠 수 없습니다.
- 라우트는 파일 도구에만 적용됩니다. [샌드박스](managed-agents-sandboxes.md)의 셸 명령에는 보이지 않습니다.

## 실행별 구성 선택하기

실행마다 에이전트의 구성을 선택하려면 정의 대신 함수를 `agent`로 내보냅니다. 그러면 배포 하나가 여러 사용자, 태스크, 저장소에 맞춰질 수 있습니다. 이 함수는 그래프 팩토리로, LangGraph가 [런타임에 그래프를 다시 빌드](graph-rebuild.md)할 때 쓰는 것과 같은 패턴입니다. 런타임을 받아 정의를 반환합니다.

이 예제는 실행이 작업하는 저장소에 맞는 지침과 스킬을 선택합니다. 프로젝트에 `skills/python-service/`와 `skills/typescript-web/`가 있고 각각 [`SKILL.md`](managed-agents-skills.md)가 있다고 가정합니다.

```python title="agent.py"
from typing import TypedDict

from managed_deepagents import ManagedServerRuntime, define_deep_agent

class AppContext(TypedDict, total=False):
    repository: str

def agent(runtime: ManagedServerRuntime[AppContext]):
    execution = runtime.execution_runtime
    context = execution.context if execution is not None else None
    python_service = context is not None and context.get("repository") == "payments-service"
    return define_deep_agent(
        name="open-swe",
        model="openai:gpt-6.1-sol",
        instructions=(
            "Follow the payments service's API and reliability conventions."
            if python_service
            else "Follow the storefront's frontend and accessibility conventions."
        ),
        skills=["./skills/python-service" if python_service else "./skills/typescript-web"],
        context_schema=AppContext,
    )
```

팩토리는 동기 또는 비동기일 수 있습니다. 네이티브 LangGraph `ServerRuntime`을 확장한 `ManagedServerRuntime`을 받습니다. 실행 컨텍스트는 `execution_runtime.context`에서 읽으세요. 채널 실행에서는 `None`이며, Agent Server가 검사를 위해 에이전트를 로드할 때는 `execution_runtime`이 `None`입니다.

호출자는 실행의 `context`로 구성을 선택합니다.

```python
await client.runs.create(
    thread_id,
    "open-swe",
    input={"messages": [{"role": "user", "content": "Run the service test suite."}]},
    context={"repository": "payments-service"},
)
```

실행 컨텍스트는 애플리케이션 데이터이며 검증된 신원이 아닙니다. 인가는 [도구](managed-agents-tools.md)에서 런타임의 검증된 호출자를 기준으로 확인하세요.

### 관리형 리소스 선택하기

팩토리는 정적 에이전트가 프로젝트 파일에서 읽는 리소스도 선택할 수 있습니다. 필드를 생략하면 프로젝트의 구성을 유지합니다. 값을 제공하면 그 실행에서 구성을 대체합니다.

| 필드 | 생략 | 선택 | 제거 |
|---|---|---|---|
| `instructions` | `instructions.md`를 사용합니다. | 제공한 프롬프트를 사용합니다. | `""`는 작성된 지침을 제거합니다. |
| `skills` | 프로젝트의 모든 스킬을 노출합니다. | 선택한 스킬만 노출합니다. | `[]`는 스킬을 노출하지 않습니다. |
| `mcp` | `mcp` 선언을 사용합니다. | 선택한 MCP 정의만 사용합니다. | `[]`는 MCP 도구를 노출하지 않습니다. |
| `sandbox` | `sandbox` 선언을 사용합니다. | 제공한 샌드박스를 사용합니다. | `None`은 샌드박스를 비활성화합니다. |
| `memory` | `memory` 선언을 사용합니다. | 선택한 계층을 사용합니다. | `None`은 지속 메모리를 비활성화합니다. |
| `browser` | 루트의 `browser.py`를 사용합니다. | 제공한 브라우저 정의를 사용합니다. | `None`은 브라우저 도구를 비활성화합니다. |

!!! note

    브라우저 선언과 실행별 선택은 SDK 0.10에서 추가되었습니다. 팩토리가 브라우저를 선택하더라도 루트의 `browser.py`를 유지하세요. 범위, 재정의, 브라우저 도구 비활성화는 [실행별로 브라우저 선택하기](managed-agents-browser-use.md#choose-a-browser-per-run)를 참고하세요.

정적 정의는 이 필드들을 설정할 수 없습니다. 스킬 경로는 `skills/<name>`으로 끝나고 프로젝트의 스킬을 가리켜야 합니다. 팩토리는 생성된 스킬 정의도 반환할 수 있으며, 그 이름은 프로젝트의 스킬 이름과 중복되면 안 됩니다.

이 예제는 요청이 있을 때 문서 MCP 서버를 활성화하고, 한 저장소에 더 긴 샌드박스 타임아웃을 적용합니다. [`tools/mcp`](managed-agents-mcp-connectors.md)와 [`sandbox/`](managed-agents-sandboxes.md)에서 선언을 임포트합니다.

```python title="agent.py"
from typing import TypedDict

from managed_deepagents import ManagedServerRuntime, define_deep_agent, define_sandbox

from sandbox import sandbox
from tools.mcp import mcp

class AppContext(TypedDict, total=False):
    repository: str
    needs_docs: bool

def agent(runtime: ManagedServerRuntime[AppContext]):
    execution = runtime.execution_runtime
    context = execution.context if execution is not None else None
    python_service = context is not None and context.get("repository") == "payments-service"
    needs_docs = context is not None and context.get("needs_docs", False)
    return define_deep_agent(
        name="open-swe",
        model="openai:gpt-6.1-sol",
        mcp=[mcp] if needs_docs else [],
        sandbox=define_sandbox(default_timeout=600) if python_service else sandbox,
        context_schema=AppContext,
    )
```

메모리 선택은 그 실행에서 프로젝트의 메모리 선언을 재정의합니다. 사용자 메모리는 여전히 인증된 사람에 대해서만 마운트됩니다. [실행별로 계층 선택하기](managed-agents-memory.md#select-layers-for-each-run)를 참고하세요.

### 팩토리를 반복 가능하게 유지하기

LangSmith Managed Agents는 각 실행을 시작할 때, 그리고 실행이 재개되거나 재시도될 때 다시 팩토리를 호출합니다. Agent Server도 스키마와 상태를 읽기 위해 팩토리를 호출합니다. 다음 규칙을 따르세요.

- **부수 효과 없음**: 같은 컨텍스트에는 같은 정의를 반환합니다. 팩토리에서 레코드를 만들거나, 외부 API를 호출하거나, 공유 상태를 변경하지 마세요.
- **안정적인 인터럽트**: 실행을 중단시킬 수 있는 미들웨어를 모든 구성에 유지합니다. 실행이 재개될 때 인터럽트를 일으킨 미들웨어가 여전히 있어야 합니다.
- **인라인 이름**: `name`을 인라인 문자열로 설정합니다. `mda build`는 팩토리를 호출하지 않고 이를 읽어 그래프 ID와 기본 배포 이름으로 사용합니다.
- **모델 의존성**: 팩토리가 반환할 수 있는 모든 모델의 통합 패키지를 설치합니다. 빌드는 이를 감지하지 않습니다.

한 실행 안에서 모델 호출 사이의 동작을 바꾸려면 [사용자 지정 미들웨어](managed-agents-middleware.md)를 사용하세요.

### 컴파일된 그래프 캐싱하기

`cached_agent`는 팩토리가 컴파일한 그래프를 보관했다가 이후 매개변수가 같은 실행에서 재사용합니다. 이를 사용하지 않으면 팩토리가 실행마다 새 그래프를 컴파일하고, 각 실행은 컴파일을 기다립니다.

`keyed_by`는 그래프가 의존하는 매개변수를 JSON으로 직렬화할 수 있는 값으로 반환합니다. Managed Agents는 서로 다른 값마다 그래프를 하나씩 컴파일합니다. 팩토리는 이 매개변수만 받으므로, 자격 증명 같은 실행별 데이터는 도구나 미들웨어에서 읽으세요.

!!! note

    `cached_agent`에는 `managed-deepagents>=0.10.2`가 필요합니다.

```python title="agent.py"
from managed_deepagents import ManagedServerRuntime, cached_agent, define_deep_agent

PROMPTS = {"support": "Answer support questions.", "sales": "Answer sales questions."}

def agent_params(runtime: ManagedServerRuntime) -> dict:
    execution = runtime.execution_runtime
    context = (execution.context if execution is not None else None) or {}
    return {"mode": context.get("mode", "support")}

@cached_agent(keyed_by=agent_params)
def agent(params: dict):
    return define_deep_agent(
        name="assistant",
        model="openai:gpt-5.5",
        instructions=PROMPTS[params["mode"]],
    )
```

## LLM Gateway 사용하기

[LLM Gateway](llm-gateway.md)를 사용해 모델 호출에 속도 제한, 폴백, 기타 정책을 적용할 수 있습니다.

게이트웨이 모델 ID 앞에 `langsmith:`를 붙입니다.

```python
from managed_deepagents import define_deep_agent

agent = define_deep_agent(
    name="my-agent",
    model="langsmith:moonshotai/kimi-k3",
)
```

!!! note

    게이트웨이 모델 ID는 제공업체와 모델 사이에 슬래시를 사용합니다(`langsmith:provider/model-name`). 제공업체를 직접 호출하는 모델 문자열은 콜론을 사용합니다(`provider:model-name`).

게이트웨이는 모델 ID로 각 요청을 라우팅합니다. `moonshotai/kimi-k3`는 LangChain이 호스팅하는 모델이므로 제공업체 시크릿이 필요 없고 [Gateway Credits](llm-gateway-credits.md)를 사용합니다. `anthropic/claude-opus-5`처럼 워크스페이스에 구성된 제공업체로 시작하는 모델 ID는 그 [제공업체 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)을 사용하며 자체 제공업체 계정으로 청구됩니다.

자세한 내용은 [LLM Gateway](llm-gateway.md)를 참고하세요.

처음부터 Gateway를 사용하는 프로젝트를 스캐폴딩하려면 `--model`로 `langsmith:` 모델을 전달합니다.

```bash
mda init my-agent --model langsmith:moonshotai/kimi-k3
```
