<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-goal-oriented | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 시간을 두고 목표를 향해 작업하기

여러 턴에 걸친 목표를 사용자 메모리에 저장하고, 공유되는 사용자별 하트비트로 끝까지 이행하게 합니다.

계약서 서명 받기, 풀 리퀘스트 검토 기다리기, 회의 시간 조율하기처럼 한 턴에 끝날 수 없는 요청이 있습니다. Claude Code의 `/goal`이나 Muse Goals처럼, 목표 지향 에이전트는 시간이 지나는 동안 결과를 추적하고 무언가 바뀌거나 입력이 필요할 때만 사람에게 메시지를 보냅니다.

에이전트 정의에 목표를 하드코딩하지 않습니다. 대신 후속 조치가 필요한 결과를 사람이 요청할 때마다 에이전트가 [사용자 메모리](managed-agents-memory.md)에 마크다운 파일을 만들고 업데이트하며, 반복되는 [하트비트](managed-agents-heartbeats.md)가 진행을 강제합니다. 활성 목표 전체가 사용자별 하트비트 하나를 공유하면 [스케줄 한도](managed-agents-schedules.md#schedule-limits)에 걸리지 않고 목표 상태를 한 디렉터리에 유지할 수 있습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 작동 방식

| 구성 요소 | 위치 | 용도 |
| --- | --- | --- |
| **목표 파일** | `/memories/user/goals/<slug>.md` | 런타임에 에이전트가 동적으로 만들고 업데이트합니다. 각 목표의 상태, 원하는 결과, 현재 상태, 다음 단계, 선택 사항인 `next_check`를 저장합니다. |
| **목표 스킬** | `skills/goals/SKILL.md` | 목표 스키마, 하트비트 확인 절차, 기본적으로 조용한 응답, 승인 규칙을 정의합니다. |
| **이행 루프** | [하트비트](managed-agents-heartbeats.md) | 사람마다 공유되는 매시간 하트비트 하나가 에이전트를 깨워 활성 목표 파일을 살펴보고 진척시키게 합니다. |

## 목표 스킬과 지침 추가하기

목표 파일 스키마와 확인 루프를 [스킬](managed-agents-skills.md)에 넣으면, 목표를 작업할 때나 하트비트 중에만 규칙이 로드됩니다.

```markdown title="skills/goals/SKILL.md"
---
name: goals
description: "Track multi-turn outcomes in /memories/user/goals/ and advance them during hourly heartbeats."
---

# Goals

A goal has a concrete finish line, such as getting a meeting booked, getting a
review approved, or waiting for a release. For recurring work without an end
state (such as a weekly summary), use a dedicated schedule or playbook instead.

## Records

When a person asks for an outcome that needs follow-through, create one file per
goal at `/memories/user/goals/<slug>.md` with frontmatter fields `status`
(`active`, `paused`, `completed`, `abandoned`), `created`, `updated`, and
optional `next_check` (ISO 8601 timestamp with UTC offset). Include sections for
`Desired outcome`, `Context`, `Current state`, `Next step`, and
`Last heartbeat`. Keep a short pointer to this directory in
`/memories/user/AGENTS.md` rather than duplicating the list.

## Each heartbeat

1. List `/memories/user/goals/`. If empty or missing, reply `[quiet]`.
2. Read `active` goals whose `next_check` is absent or in the past. Skip
   `paused`, `completed`, and `abandoned` goals.
3. Verify current state with your tools. Do not assume progress.
4. Advance work only within existing authorization. Ask before sending
   messages, booking, or taking irreversible actions, even if the goal file
   mentions them.
5. Update `Current state`, `Next step`, `Last heartbeat`, and `updated`. Mark
   verified outcomes `completed` and revise `next_check` when waiting.
6. Send a short DM for meaningful progress, completion, or a blocker. Do not
   repeat a question already waiting on the person. Otherwise reply `[quiet]`.
```

`instructions.md`는 짧고 직접적으로 유지합니다.

```markdown title="instructions.md"
# Goal agent

Finish every request in the current turn when possible. For an outcome that
needs follow-through, follow the `goals` skill and record it in
`/memories/user/goals/<slug>.md`. In a shared channel, personal memory is
unavailable: ask the person to continue in a DM to track a goal.

A recurring heartbeat checks active goals automatically. Never create a polling
schedule per goal. Pause or complete a goal in its file instead of cancelling
the heartbeat. On a heartbeat with nothing to report, reply exactly `[quiet]`.
```

## 하트비트로 목표 이행하기

[하트비트](managed-agents-heartbeats.md) 패턴(`channels/slack`, `memory`, `middleware/heartbeat`)을 사용해 사람마다 반복 스케줄로 에이전트를 깨웁니다. 목표 중심의 프롬프트를 하트비트 미들웨어에 전달하고 도구와 함께 에이전트 팩토리를 연결합니다.

!!! note

    이 예제에는 `managed-deepagents` 버전 0.11 이상과 그에 맞는 `mda` CLI가 필요합니다.

```python title="agent.py"
from managed_deepagents import (
    ManagedServerRuntime,
    MemoryLayer,
    SlackChannelAddress,
    define_deep_agent,
    define_memory,
)

from middleware.heartbeat import HeartbeatMiddleware

GOALS_HEARTBEAT_PROMPT = (
    "Hourly heartbeat: follow the goals skill. Check active goals in "
    "/memories/user/goals/, advance work within existing approvals, and update "
    "each file. Report meaningful progress, completion, or a blocker. "
    "Otherwise reply exactly [quiet]."
)

def is_slack_dm(runtime: ManagedServerRuntime) -> bool:
    origin = runtime.thread.origin if runtime.thread else None
    address = origin.channel.address if origin else None
    return isinstance(address, SlackChannelAddress) and address.conversation_id.startswith("D")

def agent(runtime: ManagedServerRuntime):
    extra = (
        {"memory": define_memory(user=MemoryLayer())}
        if is_slack_dm(runtime)
        else {}
    )
    return define_deep_agent(
        name="goal-agent",
        model="openai:gpt-6.1-sol",
        tools=[{"type": "web_search"}],
        middleware=[HeartbeatMiddleware(prompt=GOALS_HEARTBEAT_PROMPT)],
        **extra,
    )
```

전체 `middleware/heartbeat`, `channels/slack`, `memory` 설정과 매시간 틱의 사용량 고려 사항은 [하트비트](managed-agents-heartbeats.md)를 참고하세요.

## 사용해 보기

[에이전트를 배포](managed-agents-deploy.md)하고 Slack에서 "Tell me when LangChain publishes its next release." 같은 다이렉트 메시지를 보내세요. 에이전트는 즉시 확인하고, 릴리스가 아직 나오지 않았으면 `/memories/user/goals/` 아래에 목표 파일을 저장하고, 매시간 하트비트를 프로비저닝합니다. 조용한 시간에는 하트비트가 `Last heartbeat`를 업데이트하고 아무것도 게시하지 않습니다. 릴리스가 나오면 목표를 `completed`로 표시하고 다이렉트 메시지를 보냅니다.

## 패턴 확장하기

- 하트비트가 실시간 상태를 살펴보고 다음 단계의 초안을 작성할 수 있도록 GitHub, Linear, 캘린더 같은 [MCP 서버](managed-agents-mcp-connectors.md)를 연결합니다.
- 유휴 실행을 줄이려면 [하트비트](managed-agents-heartbeats.md) 주기를 조정하거나, 첫 목표 파일이 작성될 때까지 하트비트 생성을 미룹니다.
- 끝나는 지점이 없는 반복 워크플로에는 목표를 [플레이북](managed-agents-playbooks.md)과 함께 사용합니다.

## 함께 보기

- [하트비트](managed-agents-heartbeats.md): 멱등적인 사용자별 이행 루프를 프로비저닝합니다.
- [메모리](managed-agents-memory.md): 사용자 메모리와 실행별 접근을 구성합니다.
- [스킬](managed-agents-skills.md): 반복할 수 있는 절차를 `instructions.md` 밖에 패키징합니다.
- [감시 모드](managed-agents-watch-mode.md): 공유 Slack 스레드에서 일회성 확인 작업을 예약합니다.
