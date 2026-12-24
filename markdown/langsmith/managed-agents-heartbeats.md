<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-heartbeats | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자별 하트비트 실행하기

사람마다 일정한 주기로 깨어나 대기 중인 작업을 확인하고, 조치가 필요하지 않으면 침묵합니다.

항상 켜져 있는 어시스턴트는 사람마다 일정한 주기로 깨어나 진행 중인 작업을 검토하거나, 연결된 도구를 확인하거나, 막힌 문제를 알려야 할 때가 많습니다. 작업마다 별도의 스케줄을 만드는 대신, 사람마다 공유되는 반복 확인 작업을 하나씩 두세요.

하트비트는 백그라운드에서 고정된 간격으로 그 사람으로서(그 사람의 메모리와 도구 연결을 가지고) 실행되며, 메시지를 보낼 만한 일이 없으면 침묵합니다. 각 사람은 에이전트에 처음 메시지를 보낼 때 자동으로 자신의 하트비트를 갖게 됩니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 작동 방식

| 구성 요소 | 위치 | 용도 |
| --- | --- | --- |
| **하트비트 미들웨어** | `middleware/heartbeat.{py,ts}` | 첫 Slack DM에서 사람마다 반복 스케줄이 하나씩 있도록 자동으로 보장합니다. |
| **DM 범위 팩토리** | `agent.{py,ts}` | `SlackChannelAddress`를 통해 실시간 Slack DM과 예약된 DM 실행에 [사용자 메모리](managed-agents-memory.md)를 마운트합니다. |
| **기본적으로 조용한 프롬프트** | `instructions.md` 또는 [스킬](managed-agents-skills.md) | 각 틱이 무엇을 살펴볼지 정의하고, 조용한 실행이 Slack에 게시하지 않게 합니다. |

## 사용자마다 하트비트 하나 프로비저닝하기

각 사람의 Slack 다이렉트 메시지에 사용자 소유의 매시간 하트비트가 하나 있도록 보장하는 [미들웨어](managed-agents-middleware.md)를 추가합니다. `key`를 `"do_nothing"`과 함께 전달하면 스케줄 생성이 멱등적이 됩니다.

!!! note

    이 예제에는 `managed-deepagents` 버전 0.11 이상과 그에 맞는 `mda` CLI가 필요합니다.

```python title="middleware/heartbeat.py"
from langchain.agents.middleware import AgentMiddleware, AgentState
from langgraph.runtime import Runtime
from managed_deepagents import ManagedRuntime, SlackChannelAddress

HEARTBEAT_PROMPT = (
    "Hourly heartbeat: inspect pending work in /memories/user/ and check "
    "connected tools for changes. Report meaningful progress, completion, or "
    "a blocker. Otherwise reply exactly [quiet]."
)

class HeartbeatMiddleware(AgentMiddleware):
    def __init__(self, prompt: str = HEARTBEAT_PROMPT, cron: str = "0 * * * *") -> None:
        super().__init__()
        self.prompt = prompt
        self.cron = cron

    async def abefore_agent(
        self, state: AgentState, runtime: Runtime
    ) -> None:
        if not isinstance(runtime, ManagedRuntime):
            return None
        principal = runtime.server_info.principal if runtime.server_info else None
        origin = runtime.thread.origin
        address = origin.channel.address if origin else None
        event = origin.channel.event if origin else None
        if (
            principal is None
            or principal.kind != "person"
            or not isinstance(address, SlackChannelAddress)
            or not address.conversation_id.startswith("D")
            or event is None
            or event["type"] != "message"
        ):
            return None
        await runtime.schedules.create(
            owner={"type": "user"},
            cron=self.cron,
            timezone="UTC",
            new_thread=True,
            prompt=self.prompt,
            key="heartbeat",
            if_exists="do_nothing",
        )
        return None
```

`event["type"] == "message"`를 확인하면 예약된 실행과 인터럽트 재개를 건너뜁니다. `conversation_id`가 `"D"`로 시작하는지 확인하면 공유 채널과 그룹 다이렉트 메시지를 건너뜁니다.

각 틱은 모델 실행이므로, 매시간 하트비트는 조용하더라도 다이렉트 메시지를 보낸 사람마다 하루 24회의 실행을 추가합니다. 사용량을 줄이려면 크론 빈도를 낮추거나 사람이 동의할 때까지 생성을 미루세요.

## Slack, 사용자 메모리, 에이전트 팩토리 구성하기

작업 중 상태를 끈 [Slack 채널](managed-agents-channels-slack.md#add-a-slack-channel)을 활성화하고(그래야 `[quiet]` 틱이 보이지 않습니다) 프로젝트 루트에 사용자 메모리를 선언합니다.

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(
    name="Heartbeat Agent",
    status=False,
)
```

```python title="memory.py"
from managed_deepagents import MemoryLayer, define_memory

memory = define_memory(user=MemoryLayer())
```

예약된 실행은 실시간 Slack 이벤트를 담고 있지 않으므로 기본 메모리 접근 규칙이 사용자 메모리를 거부합니다. 스레드의 [채널 주소](managed-agents-runtime.md#channel)가 Slack 다이렉트 메시지이면 예약된 실행을 포함해 언제나 사용자 메모리를 마운트하도록 [에이전트 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)를 사용하세요.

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

from middleware.heartbeat import HeartbeatMiddleware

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
        name="heartbeat-agent",
        model="openai:gpt-6.1-sol",
        middleware=[HeartbeatMiddleware()],
        **extra,
    )
```

Slack 다이렉트 메시지가 아닌 경우 `memory`를 생략하면 기본 접근 규칙이 유지됩니다. 공유 채널은 계속 거부되고, 확인된 Studio 세션은 로컬 테스트를 위해 여전히 사용자 메모리를 마운트합니다.

`instructions.md`에 기본적으로 조용히 있으라는 안내를 추가합니다.

```markdown title="instructions.md"
# Heartbeat agent

Middleware manages one recurring personal heartbeat. On each heartbeat tick,
post a short DM only when there is meaningful progress, a completion, or a
blocker needing the person. Otherwise reply exactly `[quiet]`.
```

응답이 정확히 `[quiet]`이면 Slack에 아무것도 게시하지 않습니다.

## 사용해 보기

[에이전트를 배포](managed-agents-deploy.md)하고 Slack에서 다이렉트 메시지를 보냅니다. 미들웨어가 내가 소유한 `heartbeat` 스케줄을 하나 만드는지, 조용한 틱이 Slack에 아무것도 게시하지 않는지 확인하세요.

## 패턴 확장하기

- 각 틱이 `/memories/user/goals/`를 살펴보고 여러 턴에 걸친 작업을 자동으로 진척시키도록 이 하트비트를 [목표](managed-agents-goal-oriented.md)와 함께 사용합니다.
- 하트비트가 드물게 먼저 제안을 할 수 있도록, 24시간 상한과 침묵 뒤 7일 백오프로 빈도를 제한한 능동성 파일(`/memories/user/proactivity.md`)을 추가합니다.
- 공유되는 사용자별 스케줄 미들웨어 하나에서 `heartbeat`와 [드리밍](managed-agents-dreaming.md)을 모두 프로비저닝합니다.

## 함께 보기

- [목표](managed-agents-goal-oriented.md): 하트비트로 여러 턴에 걸친 목표 파일을 이행합니다.
- [드리밍](managed-agents-dreaming.md): 사용자별 스케줄을 밤사이 메모리 통합과 함께 사용합니다.
- [스케줄](managed-agents-schedules.md): 키가 있는 멱등적 런타임 스케줄을 구성합니다.
- [미들웨어](managed-agents-middleware.md): 에이전트에 사용자 지정 수명 주기 훅을 추가합니다.
