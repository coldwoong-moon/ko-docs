<!-- 원문: https://docs.langchain.com/langsmith/fleet/code | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코드에서 Fleet 에이전트 사용하기

LangGraph SDK나 REST API로 Fleet 에이전트를 호출하거나, LangSmith Managed Agents 프로젝트 또는 독립 실행형 Python 프로젝트로 내보냅니다.

프로그래밍 방식으로 Fleet 에이전트를 사용하는 주요 방법은 두 가지입니다.

- **[코드에서 호출하기](#call-from-code)**: 아무것도 다운로드하지 않고 LangGraph SDK나 REST API로 에이전트를 원격으로 호출합니다.
- **[코드로 내보내기](#export-to-code)**: Python 또는 TypeScript LangSmith Managed Agents 프로젝트를 시작하거나, 독립 실행형 Python 프로젝트를 다운로드합니다.

Claude Code 같은 MCP 클라이언트에서 에이전트를 호출하거나 A2A를 통해 다른 에이전트에서 호출하려면 [MCP와 A2A로 Fleet 에이전트 호출하기](mcp-a2a-endpoints.md)를 참고하세요.

## 코드에서 호출하기

[LangGraph SDK](../reference.md)나 REST API를 사용하여 애플리케이션에서 LangSmith Fleet 에이전트를 호출할 수 있습니다. Fleet 에이전트는 [Agent Server](../agent-server.md)에서 실행되므로 다른 Agent Server와 동일한 API 메서드를 사용할 수 있습니다.

REST API를 사용하면 HTTP 요청을 지원하는 모든 언어나 플랫폼에서 에이전트를 호출할 수 있습니다.

### 사전 준비 사항

- Fleet 에이전트가 있는 LangSmith 계정
- 인증에 사용할 [개인 액세스 토큰(PAT)](../create-account-api-key.md)
- (SDK만 해당) 설치된 [LangGraph SDK](../reference.md):

=== "Python"

    ```bash
    pip install langgraph-sdk python-dotenv
    ```

### 인증

에이전트의 Fleet 배포에 인증하려면 LangGraph SDK 클라이언트를 인스턴스화할 때 `api_key` 인수로 LangSmith [개인 액세스 토큰(PAT)](../create-account-api-key.md)을 제공하거나, `X-API-Key` 헤더로 제공합니다. `X-API-Key`를 사용하는 경우 `X-Auth-Scheme` 헤더도 `langsmith-api-key`로 설정해야 합니다.

전달한 PAT가 에이전트 소유자에게 연결된 것이 아니면 요청이 `404 Not Found` 오류로 거부됩니다.

호출하려는 에이전트가 <abbr title="LangSmith 워크스페이스의 모든 구성원과 공유되는 에이전트. 비공개 에이전트는 만든 사람에게만 표시됩니다.">워크스페이스 에이전트</abbr>이고([자세히 알아보기](manage-agent-settings.md)) 소유자가 아닌 경우, UI에서 할 수 있는 것과 동일한 작업을 모두 수행할 수 있습니다(읽기 전용).

### 1. 에이전트 ID와 URL 가져오기

에이전트의 `agent_id`와 `api_url`을 가져오는 방법은 다음과 같습니다.

1. [LangSmith UI](https://smith.langchain.com)에서 에이전트를 엽니다.
1. 사이드바에서 **Advanced settings** 서랍을 펼칩니다.
1. **Developer**에서 **View code snippets**를 클릭하여 에이전트에 맞게 미리 채워진 값을 확인합니다.

아래 코드를 복사하고 `agent_id`와 `api_url`을 에이전트의 코드 스니펫에 있는 값으로 바꿉니다.

프로젝트 루트에 [개인 액세스 토큰](../create-account-api-key.md)을 담은 `.env` 파일을 만듭니다.

```bash title=".env"
LANGGRAPH_API_KEY=your-personal-access-token
```

### 2. 에이전트 구성 가져오기

에이전트의 구성을 가져와 연결을 확인합니다.

=== "Python"

    ```python
    import os
    from dotenv import load_dotenv
    from langgraph_sdk.client import get_client

    load_dotenv()

    agent_id = "your-agent-id"

    api_key = os.getenv("LANGGRAPH_API_KEY")
    api_url = "<AGENT-BUILDER-URL>.us.langgraph.app"

    client = get_client(
        url=api_url,
        api_key=api_key,
        headers={
            "X-Auth-Scheme": "langsmith-api-key",
        },
    )

    async def get_assistant(agent_id: str):
        agent = await client.assistants.get(agent_id)
        print(agent)

    if __name__ == "__main__":
        import asyncio
        asyncio.run(get_assistant(agent_id))
    ```

=== "cURL"

    ```bash
    curl --request GET \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/assistants/your-agent-id" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key'
    ```

!!! info

    LangSmith 계정에 연결된 [개인 액세스 토큰(PAT)](../create-account-api-key.md)을 사용하세요. 인증을 위해 `X-Auth-Scheme` 헤더를 `langsmith-api-key`로 설정합니다.

### 3. 에이전트 호출하기

아래 예제는 에이전트에 메시지를 보내고 응답을 받는 방법을 보여 줍니다. **상태 비저장** 실행(스레드와 대화 기록 없음)이나 **상태 저장** 실행(스레드를 사용하여 여러 턴에 걸쳐 대화 기록 유지)을 사용할 수 있습니다.

#### 상태 비저장 실행

상태 비저장 실행은 단일 요청을 보내고 전체 응답을 반환합니다. 대화 기록은 유지되지 않습니다. 에이전트를 호출하는 가장 간단한 방법입니다.

=== "Python"

    ```python
    import os
    from dotenv import load_dotenv
    from langgraph_sdk.client import get_client

    load_dotenv()

    agent_id = "your-agent-id"

    api_key = os.getenv("LANGGRAPH_API_KEY")
    api_url = "https://<AGENT-BUILDER-URL>.us.langgraph.app"

    client = get_client(
        url=api_url,
        api_key=api_key,
        headers={
            "X-Auth-Scheme": "langsmith-api-key",
        },
    )

    result = await client.runs.wait(
        None,
        agent_id,
        input={
            "messages": [
                {"role": "user", "content": "What can you help me with?"}
            ]
        },
    )
    print(result)
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/runs/wait" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key' \
        --data '{
            "assistant_id": "your-agent-id",
            "input": {
                "messages": [
                    {
                        "role": "user",
                        "content": "What can you help me with?"
                    }
                ]
            }
        }'
    ```

#### 상태 비저장 스트리밍 실행

전체 결과를 기다리지 않고 응답이 생성되는 대로 스트리밍하려면 스트리밍 엔드포인트를 사용합니다.

=== "Python"

    ```python
    async for chunk in client.runs.stream(
        None,
        agent_id,
        input={
            "messages": [
                {"role": "user", "content": "What can you help me with?"}
            ]
        },
        stream_mode="updates",
    ):
        if chunk.data and "run_id" not in chunk.data:
            print(chunk.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/runs/stream" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key' \
        --data '{
            "assistant_id": "your-agent-id",
            "input": {
                "messages": [
                    {
                        "role": "user",
                        "content": "What can you help me with?"
                    }
                ]
            },
            "stream_mode": [
                "updates"
            ]
        }'
    ```

#### 스레드를 사용하는 상태 저장 실행

여러 상호작용에 걸쳐 대화 기록을 유지하려면 먼저 스레드를 만든 다음 그 스레드에서 에이전트를 실행합니다. 같은 스레드의 이후 각 실행은 전체 메시지 기록에 접근할 수 있습니다.

=== "Python"

    ```python
    import os
    from dotenv import load_dotenv
    from langgraph_sdk.client import get_client

    load_dotenv()

    agent_id = "your-agent-id"

    api_key = os.getenv("LANGGRAPH_API_KEY")
    api_url = "<AGENT-BUILDER-URL>.us.langgraph.app"

    client = get_client(
        url=api_url,
        api_key=api_key,
        headers={
            "X-Auth-Scheme": "langsmith-api-key",
        },
    )

    thread = await client.threads.create()

    async for chunk in client.runs.stream(
        thread["thread_id"],
        agent_id,
        input={
            "messages": [
                {"role": "user", "content": "Hi, my name is Alice."}
            ]
        },
        stream_mode="updates",
    ):
        if chunk.data and "run_id" not in chunk.data:
            print(chunk.data)

    async for chunk in client.runs.stream(
        thread["thread_id"],
        agent_id,
        input={
            "messages": [
                {"role": "user", "content": "What is my name?"}
            ]
        },
        stream_mode="updates",
    ):
        if chunk.data and "run_id" not in chunk.data:
            print(chunk.data)
    ```

=== "cURL"

    먼저 스레드를 만듭니다.

    ```bash
    curl --request POST \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/threads" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key' \
        --data '{}'
    ```

    응답의 `thread_id`를 사용하여 스레드에 메시지를 보냅니다.

    ```bash
    curl --request POST \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/threads/<THREAD_ID>/runs/stream" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key' \
        --data '{
            "assistant_id": "your-agent-id",
            "input": {
                "messages": [
                    {
                        "role": "user",
                        "content": "Hi, my name is Alice."
                    }
                ]
            },
            "stream_mode": [
                "updates"
            ]
        }'
    ```

    같은 스레드에 후속 메시지를 보냅니다.

    ```bash
    curl --request POST \
        --url "<AGENT-BUILDER-URL>.us.langgraph.app/threads/<THREAD_ID>/runs/stream" \
        --header 'Content-Type: application/json' \
        --header 'X-Api-Key: your-personal-access-token' \
        --header 'X-Auth-Scheme: langsmith-api-key' \
        --data '{
            "assistant_id": "your-agent-id",
            "input": {
                "messages": [
                    {
                        "role": "user",
                        "content": "What is my name?"
                    }
                ]
            },
            "stream_mode": [
                "updates"
            ]
        }'
    ```

### REST API 레퍼런스

아래 표에는 주요 엔드포인트가 요약되어 있습니다. `<API_URL>`을 에이전트의 배포 URL로 바꾸세요.

| 작업 | 메서드 | 엔드포인트 |
|---|---|---|
| [에이전트 정보 가져오기](https://docs.langchain.com/langsmith/agent-server-api/assistants/get-assistant) | `GET` | `<API_URL>/assistants/<AGENT_ID>` |
| [스레드 만들기](https://docs.langchain.com/langsmith/agent-server-api/threads/create-thread) | `POST` | `<API_URL>/threads` |
| [실행(결과 대기)](https://docs.langchain.com/langsmith/agent-server-api/stateless-runs/create-run-wait-for-output) | `POST` | `<API_URL>/runs/wait` |
| [실행(스트리밍)](https://docs.langchain.com/langsmith/agent-server-api/stateless-runs/create-run-stream-output) | `POST` | `<API_URL>/runs/stream` |
| [스레드에서 실행(대기)](https://docs.langchain.com/langsmith/agent-server-api/thread-runs/create-run-wait-for-output) | `POST` | `<API_URL>/threads/<THREAD_ID>/runs/wait` |
| /langsmith/agent-server-api/thread-runs/create-run-stream-output | `POST` | `<API_URL>/threads/<THREAD_ID>/runs/stream` |

모든 엔드포인트에는 다음 헤더가 필요합니다.

- `Content-Type: application/json`
- `X-Api-Key:` [개인 액세스 토큰](../create-account-api-key.md)
- `X-Auth-Scheme: langsmith-api-key`

전체 API 명세는 [Agent Server API 레퍼런스](../server-api-ref.md)를 참고하세요.

### 호출자 헤더를 MCP 서버로 전달하기

헤더 전달은 도구를 호출할 때마다 실행 요청의 헤더를 에이전트의 사용자 지정 MCP 서버로 전달합니다. 최종 사용자의 ID나 다운스트림 토큰처럼 실행별 컨텍스트를 MCP 서버에 제공하는 데 사용합니다.

!!! note

    헤더 전달은 셀프 호스팅 LangSmith에서만 사용할 수 있습니다. 먼저 관리자가 이 기능을 [활성화](../enable-self-hosted-fleet.md#optional-forward-caller-headers-to-mcp-servers)해야 합니다.

헤더 전달은 Fleet API를 통해서만 작동하며, 앞의 예제에서 사용한 배포 URL로는 작동하지 않습니다. LangGraph SDK는 배포 URL을 호출하므로 대신 Fleet API를 직접 호출하세요. Fleet API 기본 URL은 `https://<your-langsmith-host>/api/v1/fleet`입니다. `config.basePath`를 설정했다면 `https://<your-langsmith-host>/<basePath>/api/v1/fleet`을 사용하세요.

헤더를 전달하려면 각 헤더 앞에 `X-Fleet-Forward-`를 붙여 실행을 시작하는 요청에 보냅니다.

```bash
curl --request POST \
    --url "https://<your-langsmith-host>/api/v1/fleet/threads/runs" \
    --header "Content-Type: application/json" \
    --header "X-Api-Key: $LANGSMITH_API_KEY" \
    --header "X-Tenant-Id: $LANGSMITH_WORKSPACE_ID" \
    --header "X-Fleet-Forward-User-Id: user@example.com" \
    --header "X-Fleet-Forward-Authorization: Bearer $DOWNSTREAM_TOKEN" \
    --data '{
        "agent_id": "your-agent-id",
        "input": {
            "messages": [
                { "role": "user", "content": "What can you help me with?" }
            ]
        }
    }'
```

`X-Tenant-Id`를 에이전트가 포함된 워크스페이스의 ID로 설정합니다.

MCP 서버는 접두사가 그대로 붙은 상태로 각 헤더를 받습니다. `X-User-Id`가 아니라 `X-Fleet-Forward-User-Id`를 읽으세요.

!!! warning

    LangSmith는 전달된 헤더 값을 검증하지 않습니다. 호출자가 값을 설정하므로 MCP 서버에서 이를 신원 증명으로 취급하지 마세요.

다음 Fleet API 엔드포인트가 헤더를 전달합니다. `<FLEET_API_URL>`을 Fleet API 기본 URL로 바꾸세요.

| 작업 | 메서드 | 엔드포인트 |
|---|---|---|
| 스레드를 만들고 실행 | `POST` | `<FLEET_API_URL>/threads/runs` |
| 기존 스레드에서 실행 | `POST` | `<FLEET_API_URL>/threads/<THREAD_ID>/runs` |
| 스레드에서 실행(결과 대기) | `POST` | `<FLEET_API_URL>/threads/<THREAD_ID>/runs/wait` |
| 스레드에서 실행(스트리밍) | `POST` | `<FLEET_API_URL>/threads/<THREAD_ID>/runs/stream` |

전달되는 헤더에는 다음 규칙이 적용됩니다.

- **대상**: Fleet은 헤더를 사용자 지정 MCP 서버로만 전달하며, 기본 제공 도구 서버로는 절대 전달하지 않습니다.
- **헤더 이름**: 일치 여부를 확인할 때 대소문자를 구분하지 않습니다. Fleet이 이름을 정규화하므로 `x-fleet-forward-user-id`는 `X-Fleet-Forward-User-Id`로 도착합니다.
- **충돌**: 사용자 지정 MCP 서버에 같은 이름의 헤더가 이미 구성되어 있으면 구성된 값이 우선합니다.
- **제한**: 전달되는 헤더가 10개를 초과하는 요청은 `400`을 반환합니다. `X-Fleet-Forward-` 뒤의 이름 접미사가 `A-Z`, `a-z`, `0-9`, `-`로 이루어진 1~40자가 아닌 경우에도 마찬가지입니다. 같은 헤더를 두 번 이상 보내거나, 값이 출력 가능한 ASCII가 아니거나 1,024바이트를 초과하는 경우에도 마찬가지입니다.

## 코드로 내보내기

Studio의 **Continue in code** 창에서 Python 또는 TypeScript [LangSmith Managed Agents](../managed-agents-overview.md) 프로젝트를 시작하려면 [Studio 에이전트 내보내기](../managed-agents-export-from-fleet.md)를 참고하세요. 이 워크플로는 `mda init --from`을 사용하며 기존 Fleet 에이전트를 변경하지 않습니다.

아래의 **Export to code** 워크플로를 사용하면 Fleet 에이전트를 자체 완결형 Python 프로젝트로 다운로드하여 로컬에서 실행할 수 있습니다. 다음과 같은 경우에 유용합니다.

- Fleet API를 호출하지 않고 자체 인프라에서 에이전트를 실행하려는 경우
- Fleet UI가 지원하는 범위를 넘어 에이전트를 확장하거나 사용자 지정하려는 경우(사용자 지정 도구, 미들웨어, 스킬 추가)
- 에이전트의 전체 구현을 살펴보거나 버전 관리하려는 경우
- 로컬 개발과 그래프 검사에 LangGraph Studio를 사용하려는 경우

[`fleet-deepagents-export`](https://pypi.org/project/fleet-deepagents-export/) 패키지([GitHub](https://github.com/langchain-ai/fleet-deepagents-export))는 내보낸 구성을 읽고 에이전트를 MCP 도구, 하위 에이전트, 스킬과 연결하는 작업을 처리합니다.

### 사전 준비 사항

- Python 3.11 이상
- 의존성 관리를 위한 [`uv`](https://docs.astral.sh/uv/getting-started/installation/)(권장)
- 내보낼 LangSmith Fleet 에이전트

### 1. 스타터 프로젝트 복사하기

[`examples/template-agent/`](https://github.com/langchain-ai/fleet-deepagents-export/tree/main/examples/template-agent)의 스타터 프로젝트에서 시작하는 것을 권장합니다. 저장소를 클론하고 스타터를 복사합니다.

```bash
git clone https://github.com/langchain-ai/fleet-deepagents-export.git
cp -R fleet-deepagents-export/examples/template-agent my-agent
cd my-agent
```

### 2. Fleet에서 에이전트 내보내기

[LangSmith UI](https://smith.langchain.com)에서 에이전트를 열고 `.zip` 파일로 내보냅니다.

![fleet-export-code](../../../langsmith/img/fleet-export-code.gif.webp)

그런 다음 내용물을 스타터 프로젝트의 `fleet/` 디렉터리에 넣습니다.

```bash
unzip path/to/my-export.zip -d fleet/
```

`fleet/` 디렉터리에는 에이전트에 필요한 모든 것이 들어 있습니다.

- `AGENTS.md`: 시스템 프롬프트
- `config.json`: 모델 구성과 워크스페이스 메타데이터
- `tools.json`: MCP 서버 연결
- `subagents/`(선택 사항): 하위 에이전트 정의
- `skills/`(선택 사항): 스킬 지침

### 3. 환경 구성하기

예제 env 파일을 복사하고 필수 값을 채웁니다.

```bash
cp .env.example .env
```

세 개의 `LANGSMITH_*_ID` 값은 `fleet/config.json`의 `metadata` 아래에 있습니다. 이 파일을 열어 `tenant_id`, `organization_id`, `ls_user_id`를 `.env`에 복사합니다.

```bash title=".env"
# Model provider — set the key for whichever provider your agent uses
ANTHROPIC_API_KEY=your-anthropic-api-key

# LangSmith credentials — copy IDs from fleet/config.json → metadata
LANGSMITH_API_KEY=your-langsmith-pat
LANGSMITH_TENANT_ID=your-tenant-id
LANGSMITH_ORGANIZATION_ID=your-organization-id
LANGSMITH_USER_ID=your-user-id       # required if your agent uses OAuth tools

# Built-in MCP tools (Gmail, Calendar, GitHub)
BUILTIN_MCP_URL=https://tools.langchain.com/mcp
```

### 4. 의존성 설치 및 실행하기

```bash
make setup    # installs dependencies via uv sync
```

그런 다음 에이전트와 상호작용할 방법을 선택합니다.

```bash
make dev    # LangGraph Studio — browser UI for chat and graph inspection
make run    # terminal REPL via cli.py — text-only chat
```

### 5. 에이전트 사용자 지정하기

스타터는 Fleet이 소유하는 파일과 사용자가 소유하며 자유롭게 편집할 수 있는 파일을 구분합니다.

| 파일 / 디렉터리 | 소유자 | 용도 |
|---|---|---|
| `fleet/` | Fleet | 내보낸 내용을 여기에 넣습니다. 업데이트하려면 다시 압축을 풉니다. 다른 것은 변경되지 않습니다. |
| `agent.py` | 사용자 | 그래프 연결. 모델을 재정의하려면 `model = components.pop("model")` 줄을 바꿉니다. |
| `custom_tools.py` | 사용자 | 코드로 정의한 도구를 추가합니다. 런타임에 Fleet MCP 도구와 병합됩니다. |
| `custom_middleware.py` | 사용자 | 로깅, 필터, 사전/사후 훅 등을 위한 `AgentMiddleware` 인스턴스를 추가합니다. |
| `custom_skills/` | 사용자 | `<skill-name>/SKILL.md` 파일을 넣습니다. `fleet/skills/` 위에 겹쳐 적용됩니다. |
| `cli.py` | 사용자 | 터미널 REPL. 자유롭게 편집할 수 있습니다. |

다음은 스타터의 전체 `agent.py`입니다.

```python
"""Standalone deepagent exported from LangSmith Fleet.

LangGraph Studio / dev server:  make dev
Terminal:                        make run  (see cli.py)

Extension points (edit these, not this file):
- ``custom_tools.py``      — add code-defined tools
- ``custom_middleware.py`` — wrap the agent loop with logging, filters, etc.
- ``custom_skills/``       — drop ``<skill-name>/SKILL.md`` files
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from dotenv import load_dotenv

load_dotenv()

from custom_middleware import custom_middleware
from custom_tools import custom_tools
from deepagents import create_deep_agent
from fleet_deepagents_export import StaticSkillsLoader, load_agent_components

PROJECT_DIR = Path(__file__).parent
FLEET_DIR = PROJECT_DIR / "fleet"
CUSTOM_SKILLS_DIR = PROJECT_DIR / "custom_skills"

# Read SKILL.md from disk once; middleware injects into state on first turn.
_SKILL_LOADER = StaticSkillsLoader(
    [
        (FLEET_DIR / "skills", "/skills/fleet"),
        (CUSTOM_SKILLS_DIR, "/skills/custom"),
    ]
)

async def graph(runtime: Any):
    """Build and return the agent graph."""
    components = await load_agent_components(FLEET_DIR)
    model = components.pop("model")  # from fleet/config.json; replace to override
    components["tools"] = list(components["tools"]) + list(custom_tools)

    if _SKILL_LOADER.files:
        components["skills"] = _SKILL_LOADER.skill_paths

    return create_deep_agent(
        model=model,
        middleware=[_SKILL_LOADER, *custom_middleware],
        **components,
    ).with_config({"recursion_limit": 1000})
```

### 다시 내보내기

Fleet에서 에이전트의 새 버전을 내보낼 때는 기존 내용을 지우고 다시 압축을 풀기만 하면 됩니다. 사용자 지정한 내용은 변경되지 않습니다.

```bash
rm -rf fleet && unzip path/to/my-new-export.zip -d fleet/
```

### 지원되는 모델 제공자

스타터에는 `langchain-anthropic`, `langchain-openai`, `langchain-google-genai`가 포함되어 있습니다. 다른 제공자(예: `bedrock`, `fireworks`)를 사용하려면 해당하는 `langchain-<provider>` 패키지를 `pyproject.toml`에 추가하세요.

### MCP 인증

시작할 때 각 도구의 `mcp_server_url`은 LangSmith의 MCP 서버 레지스트리를 기준으로 확인됩니다.

- **기본 제공 LangSmith 도구**(Gmail, Calendar, GitHub): `LANGSMITH_API_KEY`로 인증됩니다.
- **정적 자격 증명 서버**(`auth_type: "headers"`): 자격 증명을 레지스트리 레코드에서 가져옵니다. `mcp-servers:invoke` 권한이 필요합니다.
- **OAuth 서버**(`auth_type: "oauth"`): LangSmith의 OAuth 브로커에서 베어러 토큰을 가져옵니다. 아직 인가되지 않은 사용자별 서버가 있으면 처음 실행할 때 브라우저 창이 열립니다.
