<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-watch-mode | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Slack 감시 에이전트 만들기

스레드나 채널을 따라가고, 기본적으로는 조용히 있으며, 스레드 범위의 확인 작업을 관리하는 Slack 에이전트를 만듭니다.

팀 Slack 채널에서 답글마다 `@mention`을 요구하면 사람들이 진행 중인 논의로 에이전트를 계속 다시 불러와야 하고, 모든 메시지에 답하면 소음이 생깁니다. 감시 모드를 사용하면 [Slack에 연결된 에이전트](managed-agents-channels-slack.md)가 스레드나 채널의 모든 메시지를 듣다가 보탤 만한 유용한 내용이 있을 때만 답하고, 그렇지 않으면 침묵합니다.

감시 모드를 스레드 범위의 확인 작업과 함께 사용하면 에이전트가 나중에 후속 조치(예: 롤아웃 15분 뒤 배포 확인)를 할 수 있고, 스레드에 있는 누구나 대기 중인 확인 작업을 나열하거나 취소할 수 있습니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

![Slack 채널 #ops-deploys의 모형. Watch Agent가 가벼운 잡담에는 침묵하고, 배포 메시지 뒤에 15분 후 확인 작업을 조용히 예약하고, 스레드에 지연 시간 확인 답글을 게시하는 모습.](../../langsmith/img/managed-agents-watch-mode-light.png.webp)

## Slack 채널 구성하기

[Slack 채널](managed-agents-channels-slack.md#add-a-slack-channel)이 있는 프로젝트에서 시작해 선언을 업데이트합니다.

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(
    name="Watch Agent",
    trigger_mode="thread",
    reactions=False,
    status=False,
)
```

`"thread"` 모드에서는 멘션 한 번으로 채널 스레드에 참여하고, 그 뒤로 해당 스레드의 모든 답글이 실행을 시작합니다. 에이전트가 채널에서 멘션되지 않은 모든 최상위 메시지를 읽어야 한다면 대신 `"all"`을 사용하세요. 이때 모든 메시지가 실행을 시작하고 사용량이 발생한다는 점에 유의하세요. 반응과 작업 중 상태를 끄면 에이전트가 답하지 않기로 했을 때 눈에 띄지 않습니다.

## 지침 작성하기

`instructions.md`에 다음을 추가합니다.

```markdown title="instructions.md"
# Slack watch agent

In a channel, join a thread when mentioned and read every later reply. Answer
direct questions and mentions. For other replies, respond only when you can add
something useful. Otherwise, respond with exactly [quiet].
```

응답이 정확히 `[quiet]`이면 아무것도 게시하지 않습니다.

[에이전트를 배포](managed-agents-deploy.md)하고 채널에 초대합니다. 스레드에서 에이전트를 멘션하고, 답이 필요 없는 후속 메시지를 보낸 다음, 요청을 받거나 도움을 줄 수 있을 때까지 침묵하는지 확인하세요.

## 스레드 확인 작업 관리하기

!!! note

    스레드로 필터링한 스케줄 목록에는 `managed-deepagents` 버전 0.11 이상과 그에 맞는 `mda` CLI가 필요합니다.

현재 스레드에서 일회성 [확인 작업](managed-agents-schedules.md#create-schedules-at-runtime)을 예약하고 나열하고 취소하는 [사용자 지정 도구](managed-agents-tools.md)를 추가합니다. 공유 채널의 확인 작업은 에이전트가 소유하므로(`{"type": "agent"}`) 해당 스레드의 참여자라면 누구나 살펴보거나 취소할 수 있습니다. `list`에 `thread_id`를 전달해 서버 측에서 현재 스레드로 필터링하고, 취소하기 전에 스레드 ID를 확인하세요.

```python title="tools/watch.py"
from datetime import datetime, timedelta, timezone

from langchain.tools import tool
from managed_deepagents import ManagedDeepAgentRuntime, ScheduleNotFoundError

AGENT = {"type": "agent"}

@tool
async def schedule_check_in(
    prompt: str, minutes: int, runtime: ManagedDeepAgentRuntime
) -> str:
    """Schedule one check-in in the current conversation, 2 to 1440 minutes from now."""
    origin = runtime.thread.origin
    if origin is None or origin.channel.provider != "slack":
        return "A Slack conversation is required to schedule a check-in."
    if not 2 <= minutes <= 1440:
        return "Choose a delay between 2 and 1440 minutes."
    item = await runtime.schedules.create(
        owner=AGENT,
        at=datetime.now(timezone.utc) + timedelta(minutes=minutes),
        new_thread=False,
        prompt=prompt,
    )
    return f"Scheduled check-in {item['id']}."

@tool
async def list_check_ins(runtime: ManagedDeepAgentRuntime) -> str:
    """List pending check-ins for the current thread."""
    page = await runtime.schedules.list(
        owner=AGENT,
        thread_id=runtime.thread.id,
        limit=100,
    )
    lines = [
        f"{item['id']} at {item.get('at')}: {item.get('prompt', '')}"
        for item in page["items"]
    ]
    return "\n".join(lines) or "No pending check-ins in this thread."

@tool
async def cancel_check_in(
    schedule_id: str, runtime: ManagedDeepAgentRuntime
) -> str:
    """Cancel a pending check-in in the current thread."""
    try:
        found = await runtime.schedules.get(schedule_id, owner=AGENT)
    except ScheduleNotFoundError:
        return f"No check-in {schedule_id} in this thread."
    if found["thread"].get("id") != runtime.thread.id:
        return f"No check-in {schedule_id} in this thread."
    await runtime.schedules.delete(schedule_id, owner=AGENT)
    return f"Cancelled check-in {schedule_id}."
```

도구를 등록합니다.

```python title="agent.py"
from managed_deepagents import define_deep_agent

from tools.watch import cancel_check_in, list_check_ins, schedule_check_in

agent = define_deep_agent(
    name="watch-agent",
    model="openai:gpt-6.1-sol",
    tools=[schedule_check_in, list_check_ins, cancel_check_in],
)
```

`instructions.md`에 다음을 추가합니다.

```markdown title="instructions.md"
When work is ongoing and a later check could help, call schedule_check_in.
Use list_check_ins and cancel_check_in when someone asks what is pending or
when the issue resolves early. When a check-in runs, reply only if there is
something new; otherwise respond with exactly [quiet].
```

예를 들어 누군가 수정 사항이 롤아웃되고 있다고 말하면 에이전트가 15분 뒤의 확인 작업을 예약할 수 있습니다. 확인 작업은 에이전트로서 실행되며 그 스레드에 이미 전달된 메시지를 볼 수 있습니다.

## 패턴 확장하기

- 지연 시간을 늘리지 않고 맥락에 맞는 이모지를 고르려면 `channels.slack(...)`의 `reactions`에 콜백을 전달합니다. [실행을 시작한 메시지에 반응하기](managed-agents-channels-slack.md#react-to-the-message-that-starts-a-run)를 참고하세요.
- `"all"` 모드에서 실행이 시작되기 전에 메시지를 필터링하려면 `channels.slack(...)`의 `on_event` `"message"` 핸들러에서 `None`을 반환합니다.
- 개인적인 후속 조치가 비공개로 유지되도록 일대일 다이렉트 메시지에서는 `owner={"type": "user"}`를 전달합니다([채널 런타임](managed-agents-runtime.md#channel)의 `SlackChannelAddress`로 확인).

## 함께 보기

- [Slack](managed-agents-channels-slack.md): Slack 트리거 모드, 반응, 모양을 구성합니다.
- [스케줄](managed-agents-schedules.md): 런타임 스케줄을 만들고 필터링합니다.
- [지침](managed-agents-instructions.md): 에이전트의 동작을 구성합니다.
