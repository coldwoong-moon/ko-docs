<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-subagents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브에이전트

관리형 에이전트에서 인라인 또는 백그라운드로 실행되는 서브에이전트에 작업을 위임합니다.

관리형 에이전트에 서브에이전트를 두면 주제 조사, 변경 사항 검토, 또는 에이전트가 사용자와 계속 대화하는 동안 비동기 서브에이전트로 오래 걸리는 작업을 백그라운드에서 실행하는 것처럼 전문적이거나 컨텍스트를 많이 쓰는 작업을 위임할 수 있습니다. 각 서브에이전트에는 자체 프롬프트와 컨텍스트 윈도가 있습니다. 자체 모델과 도구도 사용할 수 있습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

서브에이전트에는 두 가지 유형이 있습니다.

| 유형 | 에이전트가 사용하는 방식 | 용도 |
| --- | --- | --- |
| 서브에이전트 | `task`로 호출하고 답을 기다립니다 | 계속하기 전에 에이전트가 결과를 필요로 하는 집중된 작업 |
| 비동기 서브에이전트 | `start_async_task`로 시작하고 계속 작업합니다. 서브에이전트가 끝나면 보고합니다 | 에이전트가 기다릴 필요 없는 오래 걸리거나 병렬인 작업 |

서브에이전트는 에이전트의 그래프 안에서 실행됩니다. LangSmith Managed Agents는 각 비동기 서브에이전트를 같은 배포 안의 자체 그래프로 빌드합니다. 두 종류 모두 에이전트의 [샌드박스](managed-agents-sandboxes.md)에서 작업합니다. 오픈 소스 Deep Agents SDK에서 서브에이전트가 동작하는 방식은 [서브에이전트](https://docs.langchain.com/oss/python/deepagents/subagents)와 [비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents)를 참고하세요.

!!! note

    비동기 서브에이전트에는 `managed-deepagents>=0.10.0`이 필요합니다.

## general-purpose 서브에이전트

[에이전트 정의](managed-agents-agent-definition.md)에서 `subagents`를 생략해도 모든 에이전트는 기본 제공 `general-purpose` 서브에이전트를 갖습니다. 에이전트는 전문 서브에이전트를 미리 선언하지 않고도 [태스크를 병렬로 펼치기](#fan-out-tasks-in-parallel)를 포함해 런타임에 독립적인 태스크를 위임할 수 있습니다.

사용자 지정 서브에이전트와 달리 `general-purpose`는 모델과 도구뿐 아니라 에이전트의 스킬도 자동으로 상속합니다. 다른 서브에이전트와 마찬가지로 에이전트의 대화나 [지침](managed-agents-instructions.md)이 아니라 자체 프롬프트와 컨텍스트 윈도로 실행됩니다. 필요한 모든 컨텍스트, 제약, 예상 출력을 각 태스크의 `description`에 포함하세요.

태스크에 다른 모델, 제한된 도구 집합, 재사용할 수 있는 시스템 프롬프트가 필요하면 사용자 지정 서브에이전트를 선언하세요. 사용자 지정 옵션은 [general-purpose 서브에이전트](https://docs.langchain.com/oss/python/deepagents/subagents#the-general-purpose-subagent)를 참고하세요.

## 사용자 지정 서브에이전트 선언하기

에이전트 정의의 `subagents`에 서브에이전트 정의를 추가합니다. 각각 `name`과 `description`이 필요하며, 에이전트는 설명을 사용해 언제 위임할지 결정합니다. 서브에이전트를 비동기로 만들려면 정의에 `async`를 추가하세요.

=== "Subagent"

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-6.1-sol",
        subagents=[
            {
                "name": "reviewer",
                "description": "Reviews a draft for accuracy and clarity.",
                "system_prompt": "Review the draft and list concrete fixes.",
            },
        ],
    )
    ```

=== "Async subagent"

    ```python title="agent.py"
    from managed_deepagents import define_deep_agent

    agent = define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-6.1-sol",
        subagents=[
            {
                "name": "researcher",
                "description": "Researches a topic in the background.",
                "system_prompt": "Research the topic and report your findings.",
                "async": True,
            },
        ],
    )
    ```

## 서브에이전트

에이전트는 `task` 도구로 서브에이전트를 실행하고 답을 기다립니다. 서브에이전트는 에이전트의 그래프 안에서 실행되고 에이전트의 [샌드박스](managed-agents-sandboxes.md)에서 작업합니다.

### 서브에이전트가 상속하는 것

서브에이전트는 에이전트의 구성에서 시작해 자신의 정의가 설정한 항목을 대체합니다.

| 설정 | 동작 |
| --- | --- |
| `model`, `tools`, `permissions`, `interrupt_on` | 서브에이전트가 직접 설정하지 않으면 에이전트의 설정을 사용합니다 |
| `system_prompt` | 에이전트의 [지침](managed-agents-instructions.md)이 아니라 서브에이전트의 프롬프트만 사용합니다 |
| `skills` | 서브에이전트가 나열한 스킬만 로드합니다. 에이전트의 스킬을 로드하려면 `"/skills/"`를 나열하세요 |
| `middleware`, `response_format` | 서브에이전트 자신의 것만 사용합니다 |
| 메모리 | 로드되지 않습니다 |

포크 모드의 서브에이전트는 에이전트 대화의 사본으로 시작하며 에이전트의 지침, 미들웨어, 스킬, 메모리도 사용합니다. [시작 모드 선택하기](https://docs.langchain.com/oss/python/deepagents/async-subagents#choose-a-launch-mode)를 참고하세요.

### 태스크를 병렬로 펼치기

작업을 병렬로 펼치기 위해 에이전트는 한 턴에 여러 `task` 호출을 보냅니다. 이는 기본 제공 `general-purpose` 서브에이전트나 선언한 모든 사용자 지정 서브에이전트에서 동작합니다. 각 호출은 `subagent_type`과 고유한 `description`을 설정하고 자체 컨텍스트 윈도에서 실행됩니다. 에이전트는 다음 턴 전에 모든 결과를 받아 하나의 답으로 결합합니다. 태스크가 백그라운드에서 실행되는 동안 계속 작업하려면 에이전트는 대신 여러 `start_async_task` 호출을 보냅니다. [비동기 서브에이전트](#async-subagents)를 참고하세요.

```mermaid
flowchart LR
    A["Agent (one turn)"] -->|"task: project-a"| S1["general-purpose"]
    A -->|"task: project-b"| S2["general-purpose"]
    S1 -->|"findings"| R["Agent combines results"]
    S2 -->|"findings"| R

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33

    class A trigger
    class S1,S2 process
    class R output
```

예를 들어 여러 프로젝트의 로그를 병렬로 조사하려면 `instructions.md`에 안내를 추가합니다.

```markdown title="instructions.md"
When investigating multiple independent projects, delegate one task per project
to the general-purpose subagent in the same turn. Include the project, time
range, symptoms to look for, and expected output in each task description.
Wait for all results, then compare the findings and cite sources.
```

### MCP 서버 선택하기

서브에이전트에 `mcp`를 설정해 어떤 [MCP 서버](managed-agents-mcp-connectors.md) 정의가 도구를 제공할지 선택합니다. `mcp`는 서브에이전트의 다른 도구에 영향을 주지 않습니다.

!!! note

    서브에이전트의 MCP 선택에는 `managed-deepagents>=0.10.2`가 필요합니다.

| `mcp` 값 | 서브에이전트 | 비동기 서브에이전트 |
| --- | --- | --- |
| 생략 | 에이전트의 도구를 상속합니다 | 에이전트의 MCP 서버를 상속합니다 |
| 정의 리스트 | 이 정의들의 MCP 도구만 유지합니다. 에이전트도 이들을 로드해야 합니다. | 이 정의들만 로드합니다 |
| `[]` 또는 `None` | MCP 도구 없음 | MCP 도구 없음 |

비동기 서브에이전트는 선택한 서버에만 연결하고 그 서버의 자격 증명만 요청합니다.

에이전트에 `mcp`를 설정할 수 있는 것은 [그래프 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)뿐입니다.

```python title="agent.py"
from managed_deepagents import ManagedServerRuntime, connections, define_deep_agent, define_mcp

knowledge = define_mcp(
    servers={
        "langchainDocs": {"transport": "http", "url": "https://docs.langchain.com/mcp"},
        "notion": {
            "transport": "http",
            "url": "https://mcp.notion.com/mcp",
            "connection": connections.get("engineering-notion", {"type": "user"}),
        },
    },
)

planning = define_mcp(
    servers={
        "linear": {
            "transport": "http",
            "url": "https://mcp.linear.app/mcp",
            "connection": connections.get("engineering-linear", {"type": "user"}),
        },
    },
)

def agent(runtime: ManagedServerRuntime):
    return define_deep_agent(
        name="persistent-agent",
        model="openai:gpt-5.5",
        mcp=[knowledge, planning],
        subagents=[
            {
                "name": "researcher",
                "description": "Answers questions from the docs and the team wiki.",
                "system_prompt": "Search the docs and Notion, and cite the pages you use.",
                "mcp": [knowledge],
            },
            {
                "name": "planner",
                "description": "Turns findings into Linear issues.",
                "system_prompt": "Create one Linear issue for each follow-up.",
                "mcp": [planning],
            },
        ],
    )
```

## 비동기 서브에이전트

비동기 서브에이전트는 부모 에이전트가 계속 작업하는 동안 자체 스레드에서 실행되고, 끝나거나 일시 중지하면 자동으로 보고합니다. 전체 수명 주기, [도구](https://docs.langchain.com/oss/python/deepagents/async-subagents#use-the-async-subagent-tools), [옵션](https://docs.langchain.com/oss/python/deepagents/async-subagents#configure-async-subagents)은 [비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents)를 참고하세요.

LangSmith Managed Agents는 각 비동기 서브에이전트를 같은 배포 안의 자체 그래프(예: `persistent-agent--researcher`)로 빌드합니다. CLI가 코드를 실행하지 않고 빌드 시점에 찾아내므로, 각각을 정적인 `name`과 `async` 값으로 `subagents`에(또는 정의를 직접 반환하는 [그래프 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)에) 직접 선언하세요. `mda dev`나 배포로 제공되는 에이전트에는 비동기 `general-purpose` 서브에이전트와 비동기 태스크 도구도 자동으로 제공됩니다.

`async` 서브에이전트에 `graph_id`, `url`, `headers`, `runnable`을 설정하지 마세요. 그래프는 Managed Agents가 직접 연결합니다. `update_strategy`, `notify_parent`, `webhook`, `mode`는 Deep Agents로 그대로 전달됩니다. 다른 배포의 에이전트를 [원격 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents#http-transport-remote)로 호출하려면 `async`를 생략하고 `graph_id`(Managed Agent의 경우 `name`)와 `url`을 전달하세요.

- **상속**: 동기 서브에이전트와 같은 [상속 규칙](#what-a-subagent-inherits)을 따릅니다. `fork` 모드에서는 대화를 복사하지만 자체 프롬프트, 도구, 미들웨어를 유지합니다.
- **샌드박스와 트레이스**: 별도의 스레드에서 같은 사용자로 실행되며, 에이전트의 샌드박스를 공유하고 LangSmith에서 에이전트의 트레이스 아래에 중첩됩니다. [비공개 스레드](managed-agents-identity.md)를 사용하면 사용자마다 별도의 샌드박스를 받습니다.
- **채널과 승인**: 결과는 부모 에이전트로 돌아가며, 부모 에이전트가 [채널](managed-agents-channels.md) 스레드에 무엇을 답할지 결정합니다. Slack에서는 [승인 인터럽트](managed-agents-tools.md)가 스레드 안에 나타납니다. 다른 채널에서는 Studio나 API로 서브에이전트의 스레드를 재개하세요([인터럽트에 응답하기](managed-agents-tools.md#respond-to-an-interrupt) 참고).
- **평가**: `mda eval`은 비동기 서브에이전트를 선언한 에이전트를 위해 로컬 Agent Server를 시작합니다(`managed-deepagents>=0.10.2`와 그에 맞는 `mda` CLI 필요). 비동기 서브에이전트를 선언하지 않은 평가 대상 에이전트는 비동기 `general-purpose` 서브에이전트나 비동기 태스크 도구를 받지 않습니다.

## 함께 보기

- [서브에이전트](https://docs.langchain.com/oss/python/deepagents/subagents)
- [비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents)
- [에이전트 정의](managed-agents-agent-definition.md)
- [샌드박스](managed-agents-sandboxes.md)
- [채널](managed-agents-channels.md)
