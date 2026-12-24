<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-swarm | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스웜으로 작업 조율하기

기본 제공 general-purpose 비동기 서브에이전트, 전문 작업자, 대화 포크로 병렬 작업을 펼칩니다.

여러 부분으로 된 조사, 리서치 요청, 복잡한 작업을 스레드 하나에서 실행하면 느리고, 컨텍스트 윈도 하나가 가공되지 않은 세부 사항과 막다른 시도로 가득 찹니다. 스웜은 독립적인 작업 흐름을 병렬 [비동기 서브에이전트](managed-agents-subagents.md#async-subagents)에 위임합니다. 각 작업자는 자신의 컨텍스트 윈도에서 실행되고, 리드 에이전트는 계속 사용자와 대화합니다.

배포된 모든 에이전트에는 리드의 모델, 도구, 스킬을 상속하는 `general-purpose` 비동기 서브에이전트가 기본으로 들어 있습니다. 서브에이전트를 전혀 설정하지 않고도 동적으로 병렬 작업을 펼칠 수 있으며, 전담 역할, 새로운 시각의 검토자, 대화의 포크 사본이 필요하면 사용자 지정 비동기 서브에이전트를 추가하면 됩니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 기본 제공 general-purpose 서브에이전트로 시작하기

`mda dev`나 배포로 제공되는 모든 에이전트에는 비동기 [`general-purpose`](https://docs.langchain.com/oss/python/deepagents/subagents#the-general-purpose-subagent) 서브에이전트가 자동으로 포함됩니다. 병렬 스웜을 실행하기 위해 `subagents`를 선언할 필요가 없습니다.

!!! note

    이 Python 예제에는 `managed-deepagents>=0.10.4`와 그에 맞는 `mda` CLI가 필요합니다.

```python title="agent.py"
from managed_deepagents import define_deep_agent

agent = define_deep_agent(
    name="swarm-agent",
    model="openai:gpt-6.1-sol",
)
```

`general-purpose`는 리드의 모델, 도구, MCP 서버, 스킬을 상속합니다. 요청에 따라 수나 형태가 달라지는 독립적인 작업이라면 무엇이든 적합합니다. 예를 들어 영향을 받은 서비스마다, 가설마다, 저장소마다, 미해결 질문마다 작업자를 하나씩 둘 수 있습니다.

요청이 독립적인 작업 흐름으로 나뉠 때마다 `general-purpose`에 능동적으로 위임하도록 `instructions.md`에서 리드에게 지시하세요.

```markdown title="instructions.md"
# Parallel delegation

Whenever a request splits into independent workstreams (such as multiple
questions, repositories, services, or research angles), launch parallel
`general-purpose` tasks in the same turn with `start_async_task` so you can
keep talking while they run. Use `task` instead when you need every result
before replying.

Each `general-purpose` task starts in a clean context window and does not see
this conversation. Include the scope, relevant facts, constraints, and expected
output in every description. When tasks report back, synthesize their findings
into one clear answer.
```

각 태스크는 자체 스레드에서 실행되고, 리드의 샌드박스를 공유하며, 끝나면 자동으로 리드에 알립니다.

## 전문 서브에이전트와 포크된 비동기 서브에이전트 추가하기

재사용할 수 있는 프롬프트, 새로운 시각의 점검, 전체 대화 기록이 필요하면 `general-purpose`와 함께 사용자 지정 비동기 서브에이전트를 추가하세요. 흔히 쓰는 구분은 리드 계획자, 병렬 작업자, 독립적인 판정자입니다(Cursor의 [Scaling long-running autonomous coding](https://cursor.com/blog/scaling-agents) 참고).

| 역할 | 서브에이전트 | 모드 | 책임 |
| --- | --- | --- | --- |
| **계획자(리드)** | 리드 에이전트 | 메인 스레드 | 범위를 책임지고, 작업을 겹치지 않는 태스크로 나누고, 결과를 종합합니다 |
| **작업자** | 기본 제공 `general-purpose` 또는 `worker` | 격리 | 다른 작업자와 조율하지 않고 범위가 정해진 태스크를 병렬로 실행합니다 |
| **판정자** | `judge` | 격리 | 완성된 출력을 새로운 시각으로 평가하고 주기를 한 번 더 돌려야 하는지 결정합니다 |
| **포크** | `clone` | `mode: "fork"` | 지금까지의 전체 대화 기록에 의존하는 백그라운드 작업을 실행합니다 |

```python title="agent.py"
from managed_deepagents import define_deep_agent

agent = define_deep_agent(
    name="swarm-agent",
    model="openai:gpt-6.1-sol",
    subagents=[
        {
            "name": "worker",
            "description": "Executes one bounded, self-contained task in depth.",
            "system_prompt": "Complete the assigned task thoroughly. Verify claims against primary sources and cite evidence.",
            "async": True,
        },
        {
            "name": "judge",
            "description": "Evaluates a draft, root-cause report, or completed cycle with fresh eyes.",
            "system_prompt": "Check whether the work meets its goal. List gaps, unsupported claims, or whether another cycle is needed.",
            "async": True,
        },
        {
            "name": "clone",
            "description": "A copy of the lead that starts with this conversation.",
            "system_prompt": "Continue the requested work using the conversation context.",
            "async": True,
            "mode": "fork",
        },
    ],
)
```

리드가 겹치지 않는 태스크를 계획하고 마치기 전에 새로운 시각의 판정 주기를 실행하도록 `instructions.md`를 업데이트합니다.

```markdown title="instructions.md"
# Planner and workers

Break large or multi-part requests into non-overlapping tasks and launch
parallel `worker` or `general-purpose` tasks in the same turn with
`start_async_task`. Include all required context, scope, and expected output
in each description.

Use `clone` when background work depends heavily on what has already been said
in this conversation. After workers finish, pass the combined output to `judge`
with fresh eyes to verify completion or identify what needs another cycle.
```

## 사용해 보기

`mda dev`로 에이전트를 실행하거나 [배포하세요](managed-agents-deploy.md). 여러 서비스에 걸친 장애 조사나 여러 저장소 비교처럼 여러 부분으로 된 요청을 보냅니다. 리드가 한 턴에 병렬 비동기 태스크를 펼치고, 태스크가 실행되는 동안 계속 응답하며, 태스크가 보고하면 그 결과를 종합하는지 확인하세요.

## 패턴 확장하기

- 작업자가 실시간 로그, 커밋, 이슈를 가져올 수 있도록 읽기 전용 [도구](managed-agents-tools.md)나 [MCP 서버](managed-agents-mcp-connectors.md)를 추가합니다. 자격 증명을 제한하려면 서브에이전트별로 `mcp`의 범위를 한정하세요.
- 팀원이 스레드에서 조사를 시작하고 백그라운드 태스크가 실행되는 동안 계속 대화할 수 있도록 [Slack 채널](managed-agents-channels-slack.md)을 추가합니다.
- 리드와 `judge`에는 더 강력한 모델을 유지하면서, 양이 많은 `worker` 태스크에는 더 빠르거나 저렴한 `model`을 지정합니다.

## 함께 보기

- [서브에이전트](managed-agents-subagents.md): 위임, `mode: "fork"`, 서브에이전트별 MCP 서버를 구성합니다.
- [비동기 서브에이전트](https://docs.langchain.com/oss/python/deepagents/async-subagents): 백그라운드 태스크의 수명 주기를 관리합니다.
