<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-agent-owned-interrupts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 소유 인터럽트로 Slack 사용자에게 입력 요청하기

LangSmith Managed Agents 도구에서 Slack 양식을 게시하고, 실행을 일시 중지하고, 사용자가 양식을 제출하면 재개합니다.

에이전트 소유 인터럽트는 직접 작성한 코드가 만드는 일시 중지입니다. 도구는 [Block Kit](https://api.slack.com/block-kit)으로 디자인한 Slack 메시지나 모달을 게시한 다음 `interrupt()`를 호출합니다. 사용자가 버튼을 누르거나 모달을 제출하면, LangSmith Managed Agents가 답을 `user_prompt_response` 채널 이벤트로 배포에 전달하고 그 답으로 일시 중지된 실행을 재개합니다. 자체 Slack 앱이나 웹훅을 만들지 않고도 승인, 선택, 양식 필드 모음 같은 구조화된 입력을 실행 도중에 사용자에게 요청할 수 있습니다.

이는 `interrupt_on`이 만드는 플랫폼 소유 인터럽트와 다릅니다. 플랫폼 소유 인터럽트는 도구 호출 전에 일시 중지하고, Slack이나 Studio가 승인 카드를 대신 렌더링합니다. 에이전트 소유 인터럽트에서는 블록, 양식 상태, 답이 도착한 뒤의 처리를 직접 소유합니다. 플랫폼은 답을 되돌려 전달하기만 합니다. 플랫폼 소유 인터럽트는 [휴먼 인 더 루프](managed-agents-tools.md)를 참고하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

!!! note

    에이전트 소유 인터럽트에는 `managed-deepagents>=0.8.0`과 배포된 에이전트의 [Slack 채널](managed-agents-channels-slack.md)이 필요합니다. 양식은 Slack에서만 렌더링됩니다. LangSmith Studio는 가공되지 않은 인터럽트 값을 표시합니다.

## 작동 방식

1. Slack 메시지에서 실행이 시작됩니다. 도구가 `runtime.thread.origin.channel`에서 대화를 읽고 배포의 봇 토큰을 사용해 같은 Slack 스레드에 Block Kit 메시지를 게시합니다.
2. 도구가 상관관계 ID를 담은 값으로 `interrupt()`를 호출합니다. 스레드는 체크포인트에서 대기합니다.
3. 사용자가 버튼을 누르거나 모달을 제출합니다. Slack이 상호작용을 LangSmith Managed Agents로 보내고, LangSmith Managed Agents가 이를 `user_prompt_response` 이벤트로 배포에 전달합니다.
4. SDK가 이벤트를 대기 중인 인터럽트와 대응시키고 실행을 재개합니다. `interrupt()`가 사용자의 응답을 반환하고 도구가 계속됩니다.

이렇게 일시 중지한 도구는 실행이 재개될 때 처음부터 다시 실행됩니다. 이는 표준 LangGraph 인터럽트 동작입니다. 게시가 한 번만 일어나도록 보호하세요. [양식을 게시하고 일시 중지하기](#post-a-form-and-pause)를 참고하세요.

## 양식을 게시하고 일시 중지하기

도구에는 세 가지가 필요합니다. 게시할 Slack 대화, 봇 토큰, 그리고 양식을 인터럽트에 연결하는 상관관계 ID입니다.

- **대화**: `runtime.thread.origin.channel.raw_event`는 실행을 시작한 Slack 이벤트입니다. `channel`, `ts`, 그리고 스레드 메시지의 경우 `thread_ts`를 담고 있습니다. 답이 같은 에이전트 스레드로 돌아오도록 그 스레드에 게시하세요.
- **봇 토큰**: `connections.get("mda/slack-bot-token", {"type": "agent"})`는 LangSmith Managed Agents가 배포를 위해 프로비저닝한 Slack 앱의 토큰을 가져옵니다. 이 슬러그는 예약되어 있으며 `mda connections create`로 만들 수 없습니다.
- **상관관계 ID**: 각 버튼의 `value`(JSON)와 `interrupt()`에 전달하는 값에서 `INTERRUPT_CORRELATION_KEY` 아래에 같은 문자열을 넣습니다.

기본 제공 Slack 채널의 `post`는 텍스트만 보내므로, Block Kit은 Slack Web API로 직접 게시하세요.

```python title="tools/approval.py"
import json
from langsmith import uuid7
import httpx
from langchain.tools import tool
from langgraph.types import interrupt
from managed_deepagents import (
    INTERRUPT_CORRELATION_KEY,
    ManagedDeepAgentRuntime,
    connections,
)

@tool(parse_docstring=True)
async def request_approval(amount: str, runtime: ManagedDeepAgentRuntime) -> str:
    """Ask the requester to approve or decline a spend.

    Args:
        amount: The spend to approve, such as "$1,200".
    """
    origin = runtime.thread.origin
    if origin is None or origin.channel.provider != "slack":
        return "Approval forms are available only in Slack."
    channel = origin.channel

    correlation_id = str(uuid7())
    # The tool runs again when the interrupt resumes. Post only in the run the Slack message started.
    if channel.event is not None and channel.event["type"] == "message":
        await post_approval_form(channel.raw_event, amount, correlation_id)

    response = interrupt({INTERRUPT_CORRELATION_KEY: correlation_id, "amount": amount})
    return f"The requester chose {response['action']} for {amount}."

async def post_approval_form(raw_event: dict, amount: str, correlation_id: str) -> None:
    bot_token = await connections.get("mda/slack-bot-token", {"type": "agent"})
    value = json.dumps({INTERRUPT_CORRELATION_KEY: correlation_id})
    blocks = [
        {
            "type": "section",
            "text": {"type": "mrkdwn", "text": f"Approve a spend of *{amount}*?"},
        },
        {
            "type": "actions",
            "elements": [
                {
                    "type": "button",
                    "action_id": "approve_spend",
                    "text": {"type": "plain_text", "text": "Approve"},
                    "value": value,
                },
                {
                    "type": "button",
                    "action_id": "decline_spend",
                    "text": {"type": "plain_text", "text": "Decline"},
                    "value": value,
                },
            ],
        },
    ]
    async with httpx.AsyncClient(timeout=30.0) as client:
        result = await client.post(
            "https://slack.com/api/chat.postMessage",
            headers={"Authorization": f"Bearer {bot_token}"},
            json={
                "channel": raw_event["channel"],
                "thread_ts": raw_event.get("thread_ts") or raw_event["ts"],
                "text": f"Approve a spend of {amount}?",
                "blocks": blocks,
            },
        )
        body = result.json()
        if not body.get("ok"):
            raise RuntimeError(f"Slack rejected the form: {body.get('error')}")
```

다른 [사용자 지정 도구](managed-agents-tools.md)와 마찬가지로 에이전트 정의에 도구를 등록합니다. 인터럽트는 관리형 체크포인터를 물려받으므로 추가 영속성 설정이 필요하지 않습니다.

메시지의 버튼에는 `mda_modal::`로 시작하는 것을 제외한 모든 `action_id`를 사용할 수 있습니다. 이 접두사는 대신 모달을 엽니다. [모달 열기](#open-a-modal)를 참고하세요.

## 응답 읽기

`interrupt()`는 정규화된 응답을 반환합니다. 모든 제공업체가 공유하는 필드만 들어 있습니다.

| 필드 | 타입 | 의미 |
| --- | --- | --- |
| `provider` | `"slack"` | 답을 전달한 채널 제공업체입니다. |
| `action` | `string` | 버튼의 `action_id` 또는 모달의 `callback_id`입니다. |
| `value` | JSON, 선택 | 버튼의 `value` 문자열 또는 모달의 `state.values` 객체입니다. 플랫폼은 내용을 해석하지 않습니다. |
| `correlation_id` | `string`, 선택 | 버튼의 `value`가 `mda_correlation_id` 키가 있는 JSON일 때 존재합니다. 모달 제출에는 절대 포함되지 않습니다. |

같은 응답을 실행 컨텍스트에서 `type`이 `user_prompt_response`로 설정된 `runtime.thread.origin.channel.event`로 사용할 수 있습니다. Slack의 원래 상호작용 페이로드는 `runtime.thread.origin.channel.raw_event`에 있습니다. 메시지 안에 입력이 있는 양식의 경우 사용자가 입력한 값은 블록 ID와 액션 ID를 키로 하여 `raw_event["state"]["values"]`에 있습니다.

LangSmith Managed Agents는 Slack 상호작용 페이로드의 첫 번째 액션만 읽으므로, 한 번 누르면 이벤트 하나여야 합니다.

## 응답이 인터럽트를 찾는 방식

Slack은 버튼이 어떤 인터럽트에 속하는지 모르므로, SDK가 스레드에서 대기 중인 인터럽트를 읽고 결정합니다.

| 대기 중인 인터럽트 | 응답의 `correlation_id` | 결과 |
| --- | --- | --- |
| 하나 | 없음 | 그 인터럽트를 재개합니다. |
| 하나 이상 | 있고 정확히 하나와 일치 | 일치하는 인터럽트를 재개합니다. |
| 여러 개 | 없음 | 아무것도 실행되지 않습니다. SDK가 모호함을 기록하고 이벤트를 확인 처리합니다. |
| 하나 이상 | 있지만 일치하는 것이 없거나 여러 개와 일치 | 아무것도 실행되지 않습니다. 턴을 시작하면 대기 중인 체크포인트가 버려지기 때문입니다. |
| 없음 | 무엇이든 | 새 메시지 없이 새 실행을 시작합니다. 응답은 `runtime.thread.origin.channel.event`에서만 접근할 수 있습니다. |

에이전트가 한 스레드에서 둘 이상의 인터럽트를 대기시킬 수 있다면 항상 상관관계 ID를 담으세요. 상관관계 ID가 없으면 정확히 하나의 인터럽트가 대기 중일 때만 스레드에 답할 수 있습니다.

## 모달 열기

모달은 메시지보다 공간이 넓고 Block Kit 입력 요소 전체를 지원합니다. Slack은 모달을 뷰라고 부릅니다. 뷰는 직접 작성하고, LangSmith Managed Agents가 엽니다.

Slack은 클릭마다 약 3초 뒤에 만료되는 일회용 `trigger_id`를 발급하며, 모달을 열 수 있는 유일한 권한이 이것입니다. 클릭을 배포로 전달하고 실행을 기다리면 이 시간을 놓치므로, Managed Agents는 클릭에 이미 들어 있는 내용으로 직접 뷰를 엽니다. 에이전트는 클릭에 대해 통보받지 않습니다.

모달을 열려면 `action_id`가 `mda_modal::`로 시작하고 `value`가 완전한 뷰의 JSON인 버튼을 게시합니다.

```json
{
  "type": "button",
  "action_id": "mda_modal::approve_spend",
  "text": { "type": "plain_text", "text": "Review" },
  "value": "{\"type\":\"modal\",\"title\":{\"type\":\"plain_text\",\"text\":\"Approve spend\"},\"submit\":{\"type\":\"plain_text\",\"text\":\"Submit\"},\"blocks\":[...]}"
}
```

사용자가 제출을 누르면 배포가 `user_prompt_response`를 받습니다. `action`은 뷰의 `callback_id`(버튼의 `action_id`와 같음)로, `value`는 뷰의 `state.values`로 설정됩니다. 그런 다음 모달이 닫힙니다.

뷰의 두 필드는 플랫폼에 속합니다.

- **`callback_id`**: 제출을 식별할 수 있도록 버튼의 `action_id`로 설정됩니다.
- **`private_metadata`**: 모달을 연 채널과 스레드를 암호화해 담습니다. 모달 제출에는 채널이나 스레드가 없으므로 이것이 대화로 돌아가는 유일한 경로입니다. 뷰가 이미 `private_metadata`를 설정했다면 모달이 열리지 않습니다.

다른 모든 필드는 작성한 그대로 Slack에 전달됩니다. Managed Agents는 뷰의 유효성을 검사하지 않으므로, Slack이 뷰를 거부하면 사용자에게는 아무것도 표시되지 않습니다.

모달 제출에는 `correlation_id`가 절대 포함되지 않습니다. 모달은 정확히 하나의 인터럽트가 대기 중일 때만 스레드에 답할 수 있습니다.

뷰 전체가 버튼의 `value` 안에 들어가야 하며, Slack은 이를 2000자로 제한합니다. 도구가 메시지를 게시할 때 Slack이 너무 큰 버튼을 거부하므로, 실패는 클릭할 때가 아니라 도구 호출에서 드러납니다.

## 일시 중지하지 않고 게시하기

도구는 `interrupt()`를 호출하는 대신 양식을 게시하고 실행이 끝나게 할 수 있습니다. 그러면 제출이 새 메시지 없이 새 실행을 시작하고, 코드는 `runtime.thread.origin.channel.event`에서 답을 읽습니다. 플랫폼은 답을 기다리는 프롬프트가 있었다는 사실을 추적하지 않으므로, 대기 중인 양식의 상태, 만료, 양식이 열려 있는 동안 도착한 채팅 메시지의 의미는 애플리케이션이 책임집니다.

사용자가 다음에 할 일이 프롬프트에 답하는 것이라고 예상되면 `interrupt()`를 사용하세요.

## 한도와 예약된 이름

플랫폼이 예약한 이름은 다음과 같습니다.

| 이름 | 위치 | 의미 |
| --- | --- | --- |
| `mda_modal::` 접두사 | 버튼 `action_id` | 클릭하면 모달이 열리고 에이전트에는 전달되지 않습니다. |
| `mda_correlation_id` | 버튼 `value` 안의 키 | 클릭을 대기 중인 인터럽트 하나와 대응시킵니다. `INTERRUPT_CORRELATION_KEY`로 내보냅니다. |
| `callback_id` | 앱이 정의한 뷰 | 버튼의 `action_id`로 설정됩니다. |
| `private_metadata` | 앱이 정의한 뷰 | 플랫폼이 설정합니다. 직접 제공하면 모달이 열리지 않습니다. |
| `mda/slack-bot-token` | 연결 슬러그 | 배포의 Slack 봇 토큰입니다. CLI로 만들거나 덮어쓸 수 없습니다. |

LangSmith Managed Agents가 뷰를 전달하기 전에 확인하지 않는 Slack 한도는 다음과 같습니다.

| 한도 | 값 |
| --- | --- |
| 버튼 `value` | 2000자 |
| 모달 제목 | 24자 |
| 뷰당 블록 | 100개 |
| `callback_id` | 255자 |

마지막 세 가지를 초과하면 사용자에게 아무것도 표시되지 않은 채 모달이 열리지 않습니다.

## 실패 유형 이해하기

- **모달이 열리지 않습니다.** 뷰 JSON의 형식이 잘못되었거나, Slack 한도를 초과했거나, `trigger_id`가 만료된 경우입니다. 버튼을 눌러도 Slack에서 눈에 보이는 일이 일어나지 않습니다. 실패는 플랫폼에 기록됩니다.
- **사용자가 모달을 닫습니다.** 인터럽트는 계속 대기합니다. 취소 경로도 만료도 없습니다.
- **사용자가 양식을 사용하지 않고 스레드에 답합니다.** 메시지는 인터럽트 상태를 참조하지 않는 일반 메시지 경로를 따릅니다. 새 메시지로 실행이 시작되고 대기 중인 체크포인트는 버려지지만, 카드의 버튼은 계속 활성 상태로 남습니다.
- **두 사람이 같은 버튼을 누릅니다.** 두 상호작용이 모두 전달됩니다. 첫 번째는 인터럽트를 재개하고 두 번째는 새 턴을 시작합니다. 중복은 제거되지 않습니다.
- **여러 인터럽트가 대기 중이고 응답에 상관관계 ID가 없습니다.** 아무것도 실행되지 않습니다. 모달 제출에는 상관관계 ID가 절대 포함되지 않으므로, 대기 중인 인터럽트가 두 개인 스레드에는 모달로 답할 수 없습니다.
- **제출은 `response_action`을 반환할 수 없습니다.** 필드별 유효성 검사 오류, 연쇄 모달, 모달의 제자리 업데이트가 없습니다.

## 함께 보기

- [휴먼 인 더 루프](managed-agents-tools.md): 플랫폼이 렌더링하는 승인 카드로 선택한 도구 호출 전에 일시 중지합니다.
- [Managed Agent를 Slack에 연결하기](managed-agents-channels-slack.md): 양식 응답을 전달하는 Slack 채널을 추가합니다.
- [연결 관리하기](managed-agents-connections.md): `connections.get(...)`이 에이전트 소유 자격 증명을 가져오는 방식.
- [사용자 지정 도구 추가하기](managed-agents-tools.md): 양식을 게시하는 도구를 등록합니다.
