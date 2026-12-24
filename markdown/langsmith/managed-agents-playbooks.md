<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-playbooks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 채택할 수 있는 플레이북 만들기

공유 스킬을 사용자별 기본 설정, 상태, 스케줄을 갖춘, 채택할 수 있는 반복 워크플로로 바꿉니다.

팀은 아침 브리핑, 주간 계획, 릴리스 감시 목록 같은 반복 작업을 에이전트 하나가 모두를 위해 실행하기를 원할 때가 많습니다. 배포 스케줄 하나를 하드코딩하면 모든 사람이 같은 주기와 필터를 따라야 합니다. 각자 처음부터 프롬프트를 작성하게 하면 워크플로의 개선이 나머지 팀원에게 전해지지 않습니다.

플레이북은 공유되는 워크플로 로직과 개인 구성을 분리합니다. 반복할 수 있는 작업을 공유 [스킬](managed-agents-skills.md)로 한 번 정의하면, 누구나 필요할 때 실행하거나 자신의 스케줄과 시간대로 채택할 수 있습니다. 스킬을 업데이트하고 다시 배포하면 채택한 모든 사람이 기본 설정이나 상태를 잃지 않고 다음 실행 때 개선 사항을 받습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 작동 방식

채택된 각 플레이북은 세 가지 책임을 분리합니다.

| 구성 요소 | 위치 | 용도 |
| --- | --- | --- |
| **플레이북 스킬** | `skills/<name>/SKILL.md`(공유 코드) | 작업의 실행 방식과 기본 주기를 정의합니다. 배포할 때 업데이트됩니다. |
| **설정 파일** | `/memories/user/playbooks/<slug>.md`([사용자 메모리](managed-agents-memory.md)) | 한 사람의 재정의(`preferences`)와 실행 사이에 이어지는 데이터(`state`)를 저장합니다. |
| **개인 스케줄** | 사용자 소유 [런타임 스케줄](managed-agents-schedules.md#create-schedules-at-runtime) | 그 사람을 위해 플레이북이 실행되는 시점을 `metadata` 태그와 함께 저장합니다. |

아래 예제는 **Watchlist** 플레이북을 만듭니다. 사람이 에이전트에게 주제, 저장소, 릴리스 피드를 지켜봐 달라고 요청하면, 에이전트는 마지막 확인 이후 바뀐 것만 보고하고 새로운 것이 없으면 침묵합니다.

## 플레이북 스킬과 수명 주기 스킬 작성하기

먼저 구체적인 플레이북을 정의합니다. 설명이 `Playbook:`으로 시작하는 스킬은 요청 즉시 실행하거나 스케줄로 채택할 수 있습니다.

```markdown title="skills/watchlist/SKILL.md"
---
name: watchlist
description: "Playbook: watch a topic, repo, or release feed and report only what changed or needs the person."
---

# Watchlist

Follow the `playbooks` skill to adopt, change, or stop this on a schedule.
Each watch uses its own slug (`watchlist-<slug>`) and settings file.

- **Default schedule**: `0 9,15 * * 1-5` (twice per weekday).
- **Preferences**: `question` (what to watch), `sources` (URLs or searches),
  and `needs_them` (what is worth reporting).
- **State**: `last_pass` (ISO timestamp of the last completed check).

## Each run

1. Check `sources` for updates since `last_pass`.
2. Report only items matching `needs_them`, each with a source link.
3. Update `last_pass` after checking all sources. Do not advance past an
   unreadable source without noting the gap.
4. Send a short DM with what changed, or reply exactly `[quiet]` if nothing is new.
```

에이전트가 플레이북을 채택하고, 편집하고, 중지하고, 실행하는 방식을 정의하는 두 번째 스킬을 추가합니다.

```markdown title="skills/playbooks/SKILL.md"
---
name: playbooks
description: "How playbooks (skills whose description starts with \"Playbook:\") are adopted on a schedule, changed, stopped, and run with personal settings."
---

# Playbooks

Only adopt, change, or stop playbooks in a DM where `/memories/user/` is
mounted. Running a playbook once on request needs no settings file or schedule.

## Settings file

Store one file per adoption at `/memories/user/playbooks/<slug>.md` with YAML
frontmatter holding `playbook`, `preferences`, and `state`. Keep only personal
overrides and working state here; never copy the skill's steps or defaults.
The schedule is the single record of timing: inspect it with `list_schedules`
rather than copying schedule IDs or crons into memory.

## Lifecycle

- **Adopt** (after explicit confirmation): Write `/memories/user/playbooks/<slug>.md`,
  call `schedule_playbook` with the skill's default cron (or the person's
  choice), their IANA timezone, and the task `"Run the <playbook> playbook with
  /memories/user/playbooks/<slug>.md."` Record adoption under `## Playbooks` in
  `/memories/user/AGENTS.md`.
- **Change**: Edit `preferences` in the settings file. To change timing, cancel
  the schedule and create a new one.
- **Stop**: Cancel the schedule and mark it stopped in `AGENTS.md`. Keep the
  settings file so the person can resume later.
- **Run**: Read the playbook's skill and the settings file, apply `preferences`,
  perform the work, and update `state`.
```

`instructions.md`에서 에이전트에게 두 스킬을 안내합니다.

```markdown title="instructions.md"
# Playbook agent

Skills whose description starts with `Playbook:` are repeatable workflows.
Run one immediately when asked. When someone wants a playbook on a schedule,
or wants to change or stop one, follow the `playbooks` skill in their DM.
On a scheduled run with nothing new to report, reply exactly `[quiet]`.
```

## 스케줄 도구 추가하기

플레이북 슬러그로 태그한 사용자 소유 스케줄을 만들고 나열하고 취소하는 [사용자 지정 도구](managed-agents-tools.md)를 추가합니다. `key`를 전달하면 각 플레이북 채택이 멱등적이 되고, `metadata`를 사용하면 `list_schedules`가 각 플레이북 스케줄에 레이블을 붙일 수 있으며, 비공개 여부 확인은 공유 채널에서 개인 스케줄을 호출하지 못하게 막습니다.

!!! note

    키가 있는 스케줄과 `SlackChannelAddress`에는 `managed-deepagents` 버전 0.11 이상과 그에 맞는 `mda` CLI가 필요합니다.

```python title="tools/playbooks.py"
import re

from langchain.tools import tool
from managed_deepagents import (
    ManagedDeepAgentRuntime,
    ScheduleExistsError,
    ScheduleNotFoundError,
    SlackChannelAddress,
)

USER = {"type": "user"}
_SLUG = re.compile(r"[a-z0-9][a-z0-9-]*")

def _is_private(runtime: ManagedDeepAgentRuntime) -> bool:
    """Allow direct conversations and one-on-one Slack DMs; block shared channels."""
    origin = runtime.thread.origin
    if origin is None:
        return True
    address = origin.channel.address
    return isinstance(address, SlackChannelAddress) and address.conversation_id.startswith("D")

@tool
async def schedule_playbook(
    playbook: str,
    task: str,
    cron: str,
    runtime: ManagedDeepAgentRuntime,
    tz: str = "UTC",
) -> str:
    """Schedule an adopted playbook for the current person on a 5-field cron."""
    if not _is_private(runtime):
        return "Adopt playbooks in a private conversation or direct message."
    if not _SLUG.fullmatch(playbook):
        return "Use a lowercase playbook slug such as watchlist-releases."
    try:
        item = await runtime.schedules.create(
            owner=USER,
            cron=cron,
            timezone=tz,
            new_thread=True,
            prompt=task,
            key=f"playbook:{playbook}",
            metadata={"kind": "playbook", "playbook": playbook},
        )
    except ScheduleExistsError:
        return f"Playbook {playbook} is already scheduled. Cancel it first to change timing."
    return f"Scheduled playbook {playbook} ({item['id']})."

@tool
async def list_schedules(runtime: ManagedDeepAgentRuntime) -> str:
    """List the current person's schedules."""
    if not _is_private(runtime):
        return "Personal schedules are private; ask in a private conversation or direct message."
    page = await runtime.schedules.list(owner=USER, limit=100)
    lines = []
    for item in page["items"]:
        metadata = item.get("metadata") or {}
        tag = (
            f" [playbook {metadata.get('playbook')}]"
            if metadata.get("kind") == "playbook"
            else ""
        )
        when = item.get("cron") or item.get("at")
        lines.append(f"{item['id']} {when}{tag}: {item.get('prompt', '')}")
    return "\n".join(lines) or "No schedules."

@tool
async def cancel_schedule(
    schedule_id: str, runtime: ManagedDeepAgentRuntime
) -> str:
    """Cancel one of the current person's schedules."""
    try:
        await runtime.schedules.delete(schedule_id, owner=USER)
    except ScheduleNotFoundError:
        return f"No schedule {schedule_id} of yours."
    return f"Cancelled {schedule_id}."
```

## Slack, 사용자 메모리, 에이전트 팩토리 구성하기

작업 중 상태를 끈 [Slack 채널](managed-agents-channels-slack.md#add-a-slack-channel)을 활성화하고(그래야 `[quiet]` 실행이 조용히 유지됩니다) 프로젝트 루트에 사용자 메모리를 선언합니다.

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(
    name="Playbook Agent",
    status=False,
)
```

```python title="memory.py"
from managed_deepagents import MemoryLayer, define_memory

memory = define_memory(user=MemoryLayer())
```

예약된 실행은 실시간 채널 이벤트를 담고 있지 않으므로 기본 메모리 접근 규칙이 사용자 메모리를 거부합니다. [에이전트 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)를 사용해 비공개 대화와 그 예약된 실행(채널 출처가 없는 직접 대화, 또는 [채널 주소](managed-agents-runtime.md#channel)로 확인한 일대일 Slack DM)에 사용자 메모리를 마운트하세요.

모델 제공업체 패키지를 설치합니다(팩토리 정의는 제공업체 패키지를 자동으로 설치하지 않습니다).

```bash
uv add langchain-openai
```

```python title="agent.py"
from managed_deepagents import (
    ManagedServerRuntime,
    MemoryLayer,
    SlackChannelAddress,
    define_deep_agent,
    define_memory,
)

from tools.playbooks import cancel_schedule, list_schedules, schedule_playbook

def is_private(runtime: ManagedServerRuntime) -> bool:
    if runtime.thread is None:
        return False
    origin = runtime.thread.origin
    if origin is None:
        return True
    address = origin.channel.address
    return isinstance(address, SlackChannelAddress) and address.conversation_id.startswith("D")

def agent(runtime: ManagedServerRuntime):
    extra = (
        {"memory": define_memory(user=MemoryLayer())}
        if is_private(runtime)
        else {}
    )
    return define_deep_agent(
        name="playbook-agent",
        model="openai:gpt-6.1-sol",
        tools=[
            {"type": "web_search"},
            schedule_playbook,
            list_schedules,
            cancel_schedule,
        ],
        **extra,
    )
```

## 사용해 보기

[에이전트를 배포](managed-agents-deploy.md)하고 Slack 다이렉트 메시지로 "Watch LangChain releases for breaking changes twice a weekday in Pacific time."이라고 보냅니다. 에이전트가 `/memories/user/playbooks/watchlist-langchain-releases.md`를 만들고 `[playbook watchlist-langchain-releases]` 태그가 붙은 사용자 소유 크론을 예약하는지 확인하세요. `skills/watchlist/SKILL.md`를 편집하고 다시 배포한 다음, 다음 실행이 저장된 기본 설정과 `last_pass` 상태를 유지하면서 업데이트된 절차를 사용하는지 확인하세요.

## 패턴 확장하기

- 설명이 `Playbook:`으로 시작하는 공유 플레이북(예: `skills/morning-brief/SKILL.md` 또는 `skills/weekly-planner/SKILL.md`)을 더 추가합니다.
- 플레이북이 내부 도구를 살펴볼 수 있도록 Calendar, Gmail, GitHub, Linear 같은 [MCP 서버](managed-agents-mcp-connectors.md)를 연결합니다.
- 다중 사용자 어시스턴트 하나에서 플레이북을 [목표](managed-agents-goal-oriented.md) 및 [드리밍](managed-agents-dreaming.md)과 결합합니다. 목표는 매시간 하트비트 하나를 공유하고, 채택된 플레이북은 자체 스케줄을 유지합니다.

## 함께 보기

- [스킬](managed-agents-skills.md): 필요할 때 로드되는 공유 절차를 작성합니다.
- [메모리](managed-agents-memory.md): 사용자별 지속 메모리를 구성합니다.
- [스케줄](managed-agents-schedules.md): 키가 있는 사용자 소유 런타임 스케줄을 만듭니다.
