<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-schedules | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 스케줄 추가하기

정적 선언이나 런타임 도구로 LangSmith Managed Agents를 스케줄에 따라 실행해, 에이전트가 사용자 메시지 없이도 동작하게 합니다.

스케줄을 사용하면 관리형 에이전트가 새 사용자 메시지 없이 실행될 수 있습니다. `schedules/`에 고정된 스케줄을 선언하거나, 사용자가 요청할 때 에이전트가 작업을 예약할 수 있도록 [기본 제공 스케줄 도구](#add-built-in-schedule-tools)를 추가하세요.

프로젝트를 배포하면 `mda deploy`는 배포가 라이브 상태가 된 뒤 `schedules/`의 각 선언을 LangSmith 크론으로 프로비저닝합니다.

흔한 패턴은 다음과 같습니다.

- **메모리 갱신**: 매일 또는 매일 밤 실행되는 크론이 [지속 메모리](managed-agents-memory.md)를 검토하고 압축된 학습 내용을 저장합니다. 실행들이 기록을 공유해야 하면 [지속 스레드](#choose-thread-behavior)를 사용하세요.
- **능동적 요약**: 고정된 스케줄이 에이전트에게 마감일, 진행 중인 스레드, 목표를 향한 진행 상황을 알리도록 요청합니다. [스케줄 추가하기](#add-a-schedule)를 참고하세요.
- **똑똑한 분류**: 자주 실행되는 크론이 Slack이나 이메일 같은 스트림을 확인하고 중요한 일이 있을 때만 알립니다. [채널](managed-agents-channels.md) 및 [Slack 전달](#deliver-results-to-slack)과 함께 사용하세요.
- **후속 조치와 알림**: 사용자가 요청하면 런타임 도구가 일회성 또는 반복 스케줄을 만듭니다. [런타임에 스케줄 만들기](#create-schedules-at-runtime)를 참고하세요.
- **오케스트레이션 확인 작업**: 백그라운드 작업이나 서브에이전트가 끝난 뒤 일회성 스케줄이 에이전트를 깨웁니다. [일회성 스케줄 만들기](#create-a-one-time-schedule)를 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 프로젝트 구조

스케줄 선언은 프로젝트 수준의 `schedules/` 디렉터리에 파일당 스케줄 하나씩 둡니다.

```text
my-agent/
  agent.py
  schedules/
    daily_digest.py
```

## 스케줄 추가하기

파일 이름이 관리형 스케줄 이름이 됩니다.

스케줄 모듈은 `schedule`이라는 이름의 선언을 정의해야 합니다.

```python title="schedules/daily_digest.py"
from managed_deepagents import define_schedule

schedule = define_schedule(
    cron="0 8 * * 1-5",
    timezone="America/Los_Angeles",
    prompt="Write the daily digest.",
)
```

## 스케줄 입력 구성하기

각 스케줄은 다음 중 정확히 하나를 정의해야 합니다.

- `prompt`: 자연어 프롬프트. 크론이 실행될 때 LangSmith Managed Agents가 이를 사용자 메시지로 변환합니다.
- `input`: 구조화된 LangGraph 입력 객체. 단일 프롬프트 대신 사용자 지정 그래프 입력을 전달해야 할 때 사용하세요.

```python title="schedules/nightly_sweep.py"
from managed_deepagents import define_schedule

schedule = define_schedule(
    cron="30 2 * * *",
    input={
        "messages": [
            {"role": "user", "content": "Sweep stale tickets and summarize changes."}
        ]
    },
)
```

`cron`은 분, 시, 일, 월, 요일로 된 표준 5필드 크론 표현식이어야 합니다. `timezone`을 생략하면 LangSmith 크론은 UTC를 사용합니다.

## 스레드 동작 선택하기

스케줄은 기본적으로 임시 스레드를 사용합니다. LangSmith Managed Agents는 실행마다 새 스레드를 만들고, 실행이 완료되면 LangSmith에 그 임시 스레드를 삭제하도록 요청합니다.

예약된 실행들이 하나의 스레드 기록을 공유해야 하면 지속 스레드를 사용하세요. `id`를 생략하면 `mda deploy`가 에이전트 이름과 스케줄 이름을 키로 하는 스레드를 스케줄용으로 만듭니다. 스케줄 파일의 이름을 바꾸면 새 스레드가 시작됩니다. 특정 스레드를 사용하려면 `id`를 UUID로 설정하세요. `mda deploy`는 스레드가 없으면 만들고, 다른 호출자가 소유한 스레드는 거부합니다.

!!! note

    `id`를 생략하려면 `managed-deepagents>=0.10.2`가 필요합니다. 이전 버전에는 기존 스레드의 UUID가 필요합니다.

### 지속 스케줄 선언하기

!!! note

    다음 예제에는 [지속 메모리](managed-agents-memory.md)가 필요합니다.

```python title="schedules/nightly_memory.py"
from managed_deepagents import define_schedule

schedule = define_schedule(
    cron="0 3 * * *",
    prompt="Review the current project memory and list follow-up tasks.",
    thread={"mode": "persistent"},
)
```

## Slack으로 결과 전달하기

구성된 [Slack 채널](managed-agents-channels-slack.md)로 최종 응답을 게시하려면 `deliver_to`를 설정합니다.

예약된 실행에는 시작된 스레드가 없으므로 Slack 채널 ID를 사용하세요.

!!! note

    스케줄 전달에는 `managed-deepagents>=0.4.0`이 필요합니다.

```python title="schedules/monday_greeting.py"
from managed_deepagents import define_schedule

schedule = define_schedule(
    cron="0 9 * * 1",
    prompt="Write a short Monday greeting.",
    deliver_to={
        "channel": "slack",
        "to": {
            "type": "provider_conversation",
            "conversation_id": "C0123456789",
        },
    },
)
```

Slack 봇이 대상에 접근할 수 있어야 합니다.

## 정적 선언 사용하기

스케줄 선언은 컴파일 시점에 추출됩니다. 스케줄 구성을 정적으로 직렬화할 수 있게 유지하세요.

- 리터럴, 리스트, 딕셔너리, 최상위 리터럴 상수에 대한 참조를 사용합니다.
- 환경 변수를 읽거나, 함수를 호출하거나, `**kwargs`를 사용하거나, 스케줄 값을 동적으로 계산하지 마세요.

- 동적 동작은 대신 에이전트, 도구, 미들웨어, 런타임 컨텍스트에 넣으세요.

## 로컬에서 스케줄 테스트하기

`mda dev`는 `schedules/`의 각 스케줄에 대해 로컬 서버에 크론 작업을 만들므로, 스케줄이 배포에서와 같이 로컬에서도 실행됩니다. `schedules/`가 바뀌면 `mda dev`는 크론 작업을 삭제하고 다시 만듭니다. 반복 작업을 하는 동안 스케줄이 실행되지 않게 하려면 `--no-schedules`를 전달하세요.

!!! note

    로컬 스케줄에는 `managed-deepagents>=0.9.3`이 필요합니다. 이전 버전은 시작할 때 스케줄을 나열하지만 실행하지는 않습니다.

## 스케줄 배포하기

[`mda dev`](managed-agents-cli.md#develop-locally)로 프로젝트를 로컬에서 테스트한 다음 [`mda deploy`](managed-agents-deploy.md)로 배포합니다. LangSmith에서 배포 트레이스를 열어 모델 호출, 도구 호출, 오류, 지연 시간을 살펴보세요.

배포가 `DEPLOYED`에 도달하면 `mda deploy`는 이전 `schedules/` 선언이 만든 크론 작업을 삭제하고 현재 선언에 대한 크론 작업을 만듭니다. 로컬 스케줄 파일을 제거하고 다시 배포하면 해당 관리형 크론이 제거됩니다. 런타임에 만든 스케줄은 영향을 받지 않습니다.

!!! warning

    `--no-wait`로 배포하면 CLI가 원격 빌드를 트리거하고 배포가 `DEPLOYED`에 도달하기 전에 종료되므로, 그 호출에서는 스케줄을 조정하지 않습니다. 스케줄을 추가, 변경, 제거할 때는 `--no-wait` 없이 `mda deploy`를 실행하세요.

## 런타임에 스케줄 만들기

!!! note

    런타임 스케줄에는 `managed-deepagents` 0.9.0 이상이 필요합니다.

`schedules/`의 선언은 배포할 때 고정됩니다. `runtime.schedules`는 에이전트가 실행되는 동안 스케줄을 만들므로, 에이전트가 대화에 응해 반복 작업이나 일회성 작업을 설정할 수 있습니다. 도구와 [미들웨어](managed-agents-middleware.md)가 받는 런타임에서 사용할 수 있으며, 현재 실행의 호출자를 대신해 동작합니다. 각 스케줄은 현재 사용자나 에이전트에 속합니다.

개인 알림과 반복 작업에는 기본 제공 도구를 사용하세요. 에이전트 소유 스케줄이나 기본 제공 도구가 노출하지 않는 옵션이 필요하면 `runtime.schedules`를 호출하는 사용자 지정 도구를 작성하세요.

Slack 대화 같은 [채널](managed-agents-channels.md) 실행 중에 도구가 스케줄을 만들면 스케줄은 그 채널을 물려받습니다. 각 실행은 최종 답을 그 채널에 게시합니다. 새 스레드는 새 Slack 메시지를 게시하고, 현재 스레드는 기존 Slack 스레드에 답합니다.

`new_thread`가 스케줄이 둘 중 무엇을 사용할지 결정합니다.

### 기본 제공 스케줄 도구 추가하기

기본 제공 스케줄 도구를 사용하면 에이전트가 사용자 지정 코드 없이 개인 알림과 반복 작업을 만들고 관리할 수 있습니다.

!!! note

    기본 제공 스케줄 도구에는 `managed-deepagents` 버전 0.11.6 이상이 필요합니다.

이 도구들은 현재 실행의 [검증된 사람](managed-agents-identity.md)이 소유한 스케줄에만 동작합니다. 에이전트 소유 스케줄은 관리할 수 없습니다. 연결되지 않은 계정의 Slack 실행처럼 검증된 사람이 없는 실행에서는 이 도구들을 사용할 수 없습니다.

에이전트 정의의 `tools` 리스트에 도구를 추가합니다.

```python title="agent.py"
from managed_deepagents import define_deep_agent, schedule_tools

agent = define_deep_agent(name="assistant", tools=[*schedule_tools()])
```

일부만 노출하려면 `create_schedule`, `list_schedules`, `update_schedule`, `delete_schedule` 도구를 개별적으로 임포트하세요.

모델은 두 언어에서 같은 도구 이름을 봅니다.

| 도구 | 동작 |
| --- | --- |
| `create_schedule` | `task`와 함께 `in_minutes`, `at`, `cron` 중 정확히 하나를 받습니다. 일회성 실행은 현재 스레드를 이어 갑니다. 반복 실행은 매번 새 스레드를 시작하고, Slack에서는 원래 대화에 새 메시지를 게시합니다. |
| `list_schedules` | 인수를 받지 않습니다. 채널 실행에서는 현재 스레드나 그에 대응하는 채널 대상으로 전달되는 호출자의 스케줄만 나열합니다. |
| `update_schedule` | `schedule_id`를 받아 작업이나 시점을 변경하거나, `paused`를 `true`로 설정해 일시 중지하고 `false`로 설정해 재개합니다. 업데이트해도 전달 대상은 바뀌지 않습니다. |
| `delete_schedule` | 주어진 `schedule_id`의 스케줄을 삭제합니다. |

`in_minutes`에는 양의 정수를, `at`에는 UTC 오프셋이나 `Z`가 있는 ISO 8601 타임스탬프를 사용합니다. `cron`에는 5필드 표현식을 사용하고, 선택적으로 `timezone`을 IANA 시간대로 설정합니다. 생략하면 시간대의 기본값은 UTC입니다.

### 반복 스케줄 만들기

`remind_me`는 에이전트가 대화 중인 사람을 위해 반복 알림을 설정할 수 있게 합니다. 에이전트는 실행할 프롬프트와 실행 빈도를 나타내는 크론 표현식으로 이를 호출합니다. 크론이 실행될 때마다 그 프롬프트를 사용자 메시지로 하는 새 실행이 시작됩니다. 예약된 각 실행이 무엇을 할지는 에이전트가 결정합니다.

```python title="tools/schedules.py"
from langchain.tools import tool
from managed_deepagents import ManagedDeepAgentRuntime

@tool
async def remind_me(
    prompt: str, cron: str, runtime: ManagedDeepAgentRuntime, timezone: str = "UTC"
) -> str:
    """Run a prompt for the current user on a cron schedule."""
    item = await runtime.schedules.create(
        owner={"type": "user"},
        cron=cron,
        timezone=timezone,
        prompt=prompt,
    )
    return f"Created schedule {item['id']}."
```

Slack에서 평일마다 스탠드업 알림을 보내 달라는 요청을 받으면 에이전트는 `remind_me`를 호출합니다. 직접 작성한 프롬프트와 크론 `0 9 * * 1-5`를 전달합니다. `cron` 스케줄은 기본적으로 새 스레드를 사용하므로, 평일의 각 실행은 답을 그 Slack 대화에 새 메시지로 게시합니다.

### 일회성 스케줄 만들기

한 번만 실행되는 작업에는 `cron` 대신 `at`을 전달합니다. `follow_up_later`는 배포가 끝난 뒤 확인하는 것처럼 에이전트가 한 번의 후속 조치를 설정할 수 있게 합니다.

```python title="tools/follow_up.py"
from datetime import datetime, timedelta, timezone

from langchain.tools import tool
from managed_deepagents import ManagedDeepAgentRuntime

@tool
async def follow_up_later(prompt: str, hours: int, runtime: ManagedDeepAgentRuntime) -> str:
    """Run a prompt once, a number of hours from now."""
    item = await runtime.schedules.create(
        owner={"type": "user"},
        at=datetime.now(timezone.utc) + timedelta(hours=hours),
        prompt=prompt,
    )
    return f"Scheduled a one-time follow-up: {item['id']}."
```

일회성 스케줄은 기본적으로 현재 스레드를 사용하므로, 그 실행은 스케줄을 만든 대화를 이어 가고 같은 Slack 스레드에 답합니다.

### 생성 옵션

- `owner` (`object`, 필수)

    `{ type: "user" }`는 현재 실행의 인증된 사람을 선택하며, 스케줄은 그 사람으로 실행됩니다. 선택 사항인 `id`는 그 사람과 일치해야 합니다. `{ type: "agent" }`는 에이전트가 소유하는 스케줄을 선택하며, 에이전트의 서비스 신원으로 실행됩니다.

- `cron` (`string`)

    반복 스케줄을 위한 5필드 크론 표현식입니다. `cron`과 `at` 중 정확히 하나를 지정하세요.

- `at` (`datetime | str`)

    시간대가 있는 `datetime` 또는 `Z`나 UTC 오프셋으로 끝나는 ISO 8601 타임스탬프입니다. 스케줄은 한 번 실행됩니다. 런타임은 이를 다음 분 단위로 올림합니다. 최소 1분 뒤, 최대 365일 뒤여야 합니다.

- `timezone` (`string`, 기본값: `UTC`)

    `America/Los_Angeles` 같은 `cron`용 IANA 시간대입니다. `at`과 함께 전달하지 마세요.

- `prompt` (`string`)

    각 실행이 사용자 메시지로 받는 프롬프트입니다. `prompt`와 `input` 중 정확히 하나를 지정하세요.

- `input` (`object | object[]`)

    각 실행을 위한 구조화된 LangGraph 입력입니다.

- `new_thread` (`bool`)

    `True`는 각 실행을 새 스레드에서 시작합니다. `False`는 현재 스레드를 이어 갑니다. 기본값은 `cron`에서는 `True`, `at`에서는 `False`입니다.

- `paused` (`boolean`, 기본값: `false`)

    스케줄을 실행하지 않고 만듭니다.

- `metadata` (`object`)

    자체 용도로 쓰는 JSON 메타데이터입니다. `mda_`로 시작하는 키는 예약되어 있습니다.

- `key` (`string`)

    여러 스레드에 걸쳐 에이전트와 소유자별로 스케줄을 하나로 식별하는, 선택 사항인 안정적인 키입니다. 같은 키로 반복해서 만들면 `if_exists`가 `"do_nothing"`이 아닌 한 `ScheduleExistsError`가 발생합니다. `managed-deepagents` 버전 0.11 이상이 필요합니다.

- `if_exists` (`"raise" | "do_nothing"`, 기본값: `"raise"`)

    같은 `key`의 스케줄이 이미 있을 때의 동작입니다. `key`가 필요합니다. `"do_nothing"`을 사용하면 두 호출이 같은 스레드를 대상으로 하거나 둘 다 새 스레드를 시작할 때 기존 스케줄을 변경 없이 반환하고, 그렇지 않으면 `ScheduleExistsError`가 발생합니다. `managed-deepagents` 버전 0.11 이상이 필요합니다.

### 스케줄 관리하기

`runtime.schedules`의 `list`, `get`, `update`, `delete`가 스케줄 수명의 나머지를 다룹니다. 에이전트가 만든 스케줄을 직접 관리해야 하면 이들을 도구로 노출하세요. `list`와 `delete`가 있는 에이전트는 "내 알림이 뭐가 있지?"에 답하고 요청이 있으면 취소할 수 있습니다. 사람이 나중에 다시 원한다면 스케줄을 삭제하지 말고 `update`로 일시 중지하세요.

```python
owner = {"type": "user"}

page = await runtime.schedules.list(owner=owner, limit=20)
item = await runtime.schedules.get(page["items"][0]["id"], owner=owner)
await runtime.schedules.update(item["id"], {"paused": True}, owner=owner)
await runtime.schedules.delete(item["id"], owner=owner)
```

`update`는 `cron`, `at`, `timezone`, `prompt`, `input`, `paused`, `metadata`를 받습니다. 채널과 스레드 선택은 생성할 때 고정됩니다. `list`는 `include_expired=True`를 전달하지 않으면 만료된 일회성 스케줄을 숨기고, `thread_id`를 전달하면 서버 측에서 한 스레드로 필터링합니다(`managed-deepagents` 버전 0.11 이상 필요). 소유자가 에이전트이면 `list`와 `get`은 코드에서 변경하는 `schedules/`의 스케줄도 반환합니다.

### 스케줄 한도

각 소유자는 에이전트당 런타임 스케줄을 최대 20개까지 가질 수 있습니다. 일시 중지된 스케줄도 포함됩니다. 만료된 일회성 스케줄과 `schedules/`의 스케줄은 포함되지 않습니다. 한도를 넘는 생성이나 업데이트는 `Schedule limit reached`로 실패합니다.

한도를 변경하려면 배포 환경에 다음 변수를 설정합니다.

| 변수 | 한도 대상 |
| --- | --- |
| `MDA_MAX_AGENT_SCHEDULES` | 에이전트가 소유한 스케줄 |
| `MDA_MAX_USER_SCHEDULES` | 각 사용자가 소유한 스케줄 |

!!! note

    스케줄 한도에는 `managed-deepagents>=0.9.3`이 필요합니다.

## 스케줄 문제 해결하기

- `must export a named schedule declaration`: `schedules/`의 각 파일에 최상위 `schedule`을 정의하세요.

- `must define exactly one of prompt or input`: `prompt`나 `input` 중 하나만 추가하고 둘 다 넣지 마세요.
- `cron must be a standard 5-field expression`: 초 기반 크론 구문이 아니라 크론 필드 다섯 개를 사용하세요.
- `schedule is not static`: 계산된 값을 리터럴이나 최상위 리터럴 상수로 바꾸세요.
- `failed to create cron for schedule`: LangSmith에서 배포 URL을 열고 배포된 Agent Server가 정상인지 확인하세요.
- `schedule '<name>' persistent thread id must be a UUID`: 지속 스케줄이 UUID가 아닌 스레드 ID를 선언했습니다. 이전 버전에서는 Agent Server가 `Invalid thread ID: must be a UUID (HTTP 422)`를 보고합니다. UUID로 바꾸거나 `id`를 생략하세요. [스레드 동작 선택하기](#choose-thread-behavior)를 참고하세요.
- `Schedule limit reached`: 소유자가 런타임 스케줄 한도에 도달했습니다. 스케줄을 삭제하거나 한도를 올리세요. [스케줄 한도](#schedule-limits)를 참고하세요.

- **로컬 개발 중에 스케줄이 실행되지 않음**: `mda dev`에 `--no-schedules`를 전달하지 않았는지 확인하세요. [로컬에서 스케줄 테스트하기](#test-schedules-locally)를 참고하세요.

## 다음 단계

- **[에이전트 배포하기](managed-agents-deploy.md)**

    스케줄 변경 사항을 배포하고 조정합니다.

- **[Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent)**

    매시간 하트비트 스케줄과 밤사이 드리밍을 갖춘 완전한 프로젝트입니다.

- **[CLI 레퍼런스](managed-agents-cli.md)**

    `mda deploy` 플래그와 문제 해결을 찾아봅니다.
