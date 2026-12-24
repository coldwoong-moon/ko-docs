<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/src/openai/lib/responses_websocket/README.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Responses 웹소켓 세션

`ResponsesWebSocketSession`과 `AsyncResponsesWebSocketSession`은 기존 `client.responses.connect()` 연결에 라우팅되는 레인(lane)과 최종 응답 수집 기능을 추가합니다. 기존 연결 API와 그 기본값은 바뀌지 않습니다. 웹소켓을 사용하려면 `openai[realtime]` extra를 설치하세요.

```python
from openai import AsyncOpenAI
from openai.lib.responses_websocket import (
    AsyncResponsesWebSocketSession,
    ResponsesWebSocketLimits,
)

# Choose budgets for your application's expected responses.
limits = ResponsesWebSocketLimits(
    max_lanes=8,  # Includes the default lane and closed reservations until reconnect.
    max_events_per_lane=128,
    max_events=512,
    max_bytes_per_lane=16 * 1024 * 1024,
    max_bytes=32 * 1024 * 1024,
    max_response_bytes=None,  # Default: no cumulative response accumulation cap.
)


async def run():
    async with AsyncOpenAI() as client:
        async with client.responses.connect(websocket_connection_options={"max_size": None}) as connection:
            async with AsyncResponsesWebSocketSession(connection, limits=limits) as session:
                lane = session.lane("conversation")
                await lane.send(
                    {
                        "type": "response.create",
                        "model": "gpt-6-luna",
                        "input": "Say hello.",
                    }
                )
                response = await lane.get_final_response()
                return response
```

세션은 연결의 읽기 측과 수명을 소유합니다. 세션의 단일 읽기 주체는 연결의 원시 수신, 이벤트 파싱, 복구 메서드를 사용합니다. 세션이 활성 상태인 동안에는 연결의 `recv`, 이터레이터, `dispatch_events`를 호출하는 대신 레인을 통해 수신하세요. 연결로 직접 보내면 레인 소유권을 우회할 수 있으므로, 이 도우미를 사용할 때는 레인을 통해 보내세요. 세션을 닫으면 연결도 닫힙니다.

이름이 지정된 각 레인은 보내기 전에 등록하세요. `response.create`의 경우 `lane.send`가 `stream_id`를 추가하고, 충돌하는 라우팅 메타데이터를 거부합니다. 스티어링 명령은 원래 필드를 유지하며 `previous_response_id`를 통해 라우팅됩니다. 레인 ID는 `previous_response_id`와 독립적이며, 후자는 이어서 진행할 때 명시적으로 제공할 수 있습니다. 해당 레인에서 다음 create를 보내기 전에 한 응답의 종료 이벤트를 소비하세요. 서로 다른 레인은 동시에 실행될 수 있습니다. 레인마다 하나의 소비자를 사용하세요. 기본 레인(`session.default`)은 알 수 없는 이벤트와 연결 수준 오류를 포함해, 등록된 라우팅 ID가 없는 이벤트를 받습니다. 이름이 지정된 레인을 사용할 때는 이런 이벤트와 오류가 읽히지 않은 채 남지 않도록 기본 레인을 관찰하세요.

`lane.recv()`는 타입이 지정된 이벤트와 알 수 없는 필드를 보존합니다. `get_final_response()`는 남은 이벤트를 소비하고, `failed`와 `incomplete` 결과를 포함한 최종 `Response`를 반환합니다. 종료 이벤트에서 출력이 생략되면 확정된 출력 항목이 기존 Responses 누적기를 통해 그 자리를 채웁니다. 텍스트 델타는 `recv`로 계속 받을 수 있습니다. 최종 응답 수집에는 SSE 전용 항목 설정 이벤트가 필요하지 않습니다. 도구는 자동으로 실행되지 않습니다. 중첩된 프로토콜 오류는 `ResponsesWebSocketError`를 발생시키며, 이 예외의 `event`가 원래 이벤트입니다. 예외 메시지에는 요청 데이터나 응답 데이터가 포함되지 않습니다.

`get_final_response()`를 반복해서 호출하면 캐시된 결과를 반환합니다. 다만 읽기 주체가 해당 레인에서 더 새로운 `response.created`를 관찰했다면 다음 응답을 소비합니다. 이 메서드는 앞으로 생길지 모르는 후속 응답을 기다리지 않습니다. 스티어링을 조율할 때 이 경계를 관찰하려면 `recv()`를 사용하세요. 스티어링이 수락되었다는 것만으로는 후속 응답이 시작되었다고 증명할 수 없습니다.

증분 텍스트, 거부, 도구 입력의 스냅샷이 필요하면 이미 받고 있는 이벤트를 전달받는 별도의 도우미를 선택적으로 사용하세요.

```python
from openai.lib.responses_websocket import ResponsesWebSocketAccumulator

accumulator = ResponsesWebSocketAccumulator()
expected_stream_id = "conversation"  # Same ID passed to session.lane(); None for session.default.
while True:
    event = await lane.recv()  # Use lane.recv(timeout=...) in a sync session.
    # Original event fields, including unknown variants/fields, remain available.
    # Inspect events in memory before filtering. Never log raw events: they can
    # contain customer data, tool arguments, credentials, or error details.
    if getattr(event, "stream_id", None) != expected_stream_id:
        continue
    accumulator.add_event(event)
    event_type = event.type
    if event.type == "response.output_text.delta":
        pass  # Update the application's UI with event.delta (provisional).
    elif event.type == "response.output_item.done":
        pass  # Replace the provisional item at event.output_index with event.item.
    elif isinstance(event_type, str) and event_type in {"response.completed", "response.failed", "response.incomplete"}:
        snapshot = accumulator.snapshot()  # One full projection of all items.
        response = accumulator.get_final_response()
        break
accumulator.reset()  # Does not close the lane or connection.
```

레인마다 하나의 도우미를 사용하고 다음 턴 전에 재설정하세요. 기본 레인은 등록되지 않았거나 분리된 레인의 원시 이벤트도 받습니다. 걸러 내기 전에 이 이벤트들을 관찰한 다음, 수집 중인 응답만 전달하세요. 연결에서 직접 소비할 때도 같은 확인이 필요합니다.

스냅샷은 불변이며, 선택된 텍스트, 함수 인수, 사용자 지정 도구 입력을 출력/내용 인덱스와 항목 ID별로 묶어 담고 있습니다. 스냅샷은 도구를 실행하지 않습니다. done 이벤트는 임시 필드를 대체합니다. 전체 항목 교체는 이전 필드를 버립니다. 비어 있지 않은 항목 ID가 바뀌면 해당 인덱스에서 새로 시작합니다. 응답이 출력 리스트를 제공하면 명시적인 빈 리스트를 포함해 투영된 항목들을 재정의합니다. 출력이 생략되거나 null이면 도우미가 이전에 투영한 내용만 유지합니다.

선택된 텍스트와 도구 입력 이외의 필드가 필요하면 `detailed_snapshot()`이 별도의 변경 가능한 뷰를 반환합니다. 여기에는 `stream_id`, `response_id`, `terminal_type`, `response`, `output`이 들어 있습니다. `response`는 마지막으로 관찰한 수명 주기 응답 메타데이터(`output` 제외)이며, 받은 것이 없으면 `None`입니다. 여기에는 `response.queued`와 `response.in_progress` 갱신이 포함됩니다. `output`은 `{"output_index": index, "item": metadata, "content": rows}`의 리스트입니다. 각 내용 행은 `{"content_index": index, "part": observed_fields}`입니다. 파트의 `annotations`가 리스트로 존재하면 `{"annotation_index": index, "annotation": observed_fields}` 행을 사용합니다. 인덱스는 듬성듬성할 수 있으며, 리스트에서의 위치는 API 인덱스가 아닙니다. 투영된 내용이 없는 메시지의 경우 행의 `content`는 실제로 받은 내용에 따라 생략되거나, null이거나, 비어 있습니다.

예를 들어 위와 같이 항목이나 종료 이벤트를 수집한 뒤에는 다음과 같이 합니다.

```python
details = accumulator.detailed_snapshot()
for output in details["output"]:
    for content in output.get("content") or []:
        part = content["part"]
        # Fields exist only if received: a WS delta may have no part/item type.
        text = part.get("text")
        citations = part.get("annotations")
        token_scores = part.get("logprobs")
```

로그 확률은 텍스트 델타와 함께 누적되며, `output_text.done.logprobs`가 제공되면 비어 있거나 null인 값을 포함해 누적된 값을 대체합니다. 내용, 항목, 수명 주기의 교체는 해당하는 어노테이션과 그 밖의 메타데이터도 대체합니다. 텍스트만 있는 done 이벤트는 인용을 지우지 않습니다. 거부 델타는 상세 스냅샷의 `part["refusal"]`을 확장하고, `response.refusal.done`은 그 임시 값을 대체합니다. 거부는 `snapshot().output_text`가 되지 않습니다. 그 밖의 도구/MCP 필드와 알 수 없는 항목/파트 필드는 관찰된 그대로 유지되며, 설정되지 않은 값과 null은 구분됩니다. 알 수 없는 독립 이벤트는 여전히 변경 없이 통과되고 누적되지 않습니다. 어노테이션 이벤트는 누적기의 레인에서 일치하는 알려진 항목을 보강합니다. 일치하는 항목이나 텍스트보다 먼저 받은 어노테이션은 원래 이벤트에서 계속 사용할 수 있으며, 턴을 시작하거나 교체하지 않습니다. 부분 필드나 알 수 없는 타입은 임시 값이지, 검증된 응답이나 성공한 도구 결과를 지어낸 것이 아닙니다. 반환된 뷰를 변경해도 누적기, 이벤트, 이전 스냅샷은 바뀌지 않습니다. 원래의 `snapshot()`은 계속 불변이며 해시할 수 있습니다.

상세 뷰는 추론 요약과 텍스트, 셸 명령과 출력, 인터프리터 코드, 그리고 검색, 이미지, MCP 호출의 상태 갱신도 추적합니다. 추론 텍스트는 간결한 스냅샷의 `output_text`와 분리되어 유지됩니다. 전체 항목과 파트의 교체는 다른 파트의 진행 상황을 버리지 않으면서 임시 필드를 재정의합니다. 추론의 `item.content`와 인덱스가 붙은 내용 행은 관찰된 같은 텍스트를 보여 줍니다.

셸 출력 행에는 `{"command_index": index, "data": observed_fields}` 항목의 리스트인 `shell_output`도 들어 있습니다. 명령은 순서와 다르게 출력을 만들어 낼 수 있습니다. 인덱스가 붙은 이 행들은 앞선 명령이 출력을 내기 전이라도 나중 명령을 유지합니다. 델타는 관찰된 stdout/stderr를 추가합니다. done 이벤트는 빈 배열을 포함해 해당 명령의 데이터를 `{"output": [all_received_contents]}`로 대체합니다. 행은 각 내용의 순서, 결과, 메타데이터를 보존합니다. `item.output`은 받은 항목 전체 배열을 유지합니다. 이 배열은 명령의 경계를 식별하지 않으므로, 도우미는 명령의 진행 상황이 배열에 어떻게 맞아 들어가는지 추측하지 않습니다. 텍스트 델타는 결과, 종료 코드, 누락된 stdout/stderr를 지어내지 않습니다. 전체 항목과 종료 이벤트의 교체는 임시 명령 정보를 지웁니다. 일치하는 셸 호출이 명령 개수의 한도를 제공하며, 이것이 없으면 한도는 알 수 없는 상태로 남습니다. 큐와 응답의 한도는 바뀌지 않습니다. 도우미는 듬성듬성한 와이어 인덱스까지 빠진 자리를 할당하지 않습니다.

`snapshot()`은 현재 투영 전체를 구체화하고 유지된 조각들을 이어 붙입니다. `detailed_snapshot()`도 전체 투영을 구체화하고 복사합니다. 둘 다 비용이 누적된 출력에 비례하므로, 델타나 완료된 항목마다 요청하면 점점 커지는 앞부분을 반복해서 다시 만들게 됩니다. 진행 상황에는 `response.output_item.done`의 최종 항목 자체를 포함해 원래 이벤트를 사용하세요. 전체 스냅샷은 종료 시점이나 사용자가 명시적으로 요구할 때 읽으세요. 델타마다 표시하는 진행 상황은 임시적입니다. done 이벤트가 앞선 텍스트를 줄이거나 바로잡을 수 있습니다. UI는 받은 항목으로 `event.output_index`의 항목을 대체하고, 전체 투영에는 종료 시점의 스냅샷을 사용할 수 있습니다.

도우미의 `get_final_response()`는 completed, failed, incomplete일 때 원래의 누락/null/빈 출력을 포함해 서버에서 받은 응답 그대로의 사본을 반환합니다. 그 응답을 투영으로 대신하는 일은 없습니다. 유효한 종료 이벤트 전에는 예외가 발생하며, 프로토콜 오류는 원래 이벤트를 유지합니다. 호출자가 이벤트를 전달하는 이 도우미는 소켓, 읽기 주체, 타이머를 소유하지 않으며, 세션이 없을 때 연결의 이벤트를 관찰할 수도 있습니다.

비동기 `recv`나 `get_final_response`의 대기는 일반적인 asyncio 취소로 취소하세요. 취소해도 큐에 있는 이벤트와 누적된 상태는 나중의 대기에 사용할 수 있도록 남으며, 레인이나 연결은 닫히지 않습니다. 동기 대기는 `timeout=`을 받으며, 마찬가지로 타임아웃 시 데이터를 보존합니다. `lane.close()`는 소켓을 닫지 않고 해당 레인을 명시적으로 분리하며, 큐에 있는 이벤트와 상태를 버립니다. 분리된 이름 지정 레인의 이후 이벤트는 원시 상태로 살펴볼 수 있도록 기본 레인으로 갑니다. 이 이벤트들은 기본 레인의 누적된 응답이나 진행 중 상태를 바꾸지 않습니다. 기본 레인을 닫으면 달리 받을 곳이 없는 이런 이벤트를 받지 않겠다는 뜻입니다. 기본 레인과 사용하지 않거나 닫힌 레인을 포함해 등록된 모든 ID는 물리적 소켓이 다시 연결될 때까지 `max_lanes`에 대해 예약된 상태로 남습니다. 종료 응답과 오류는 ID를 해제하지 않습니다. 수락된 스티어링이 종료 이벤트 이후에 후속 응답을 시작할 수 있기 때문입니다. 순차적인 응답에는 같은 레인 핸들을 계속 열어 두세요. 재연결은 닫힌 예약을 해제하며, 열린 레인은 새 소켓에 등록된 상태로 남습니다. 레인을 다시 만들어야 한다면 재연결하기 전에 닫으세요. 재연결이 닫힌 기본 레인을 해제한 뒤에는 `session.lane()`(또는 `session.lane(None)`)이 새 기본 레인을 등록하고 `session.default`를 갱신합니다.

한도는 선택적으로 사용하는 이 세션에만 적용됩니다. 이벤트 큐는 레인별로, 그리고 세션 전체에 걸쳐 제한됩니다. 기본적으로 오버플로가 생기면 순서가 있는 이벤트가 조용히 버려지지 않도록 `ResponsesWebSocketBufferError`를 보고하고 소유한 연결을 닫습니다. 큐의 바이트 수는 Python 객체 오버헤드나 전송 계층의 디코딩 메모리가 아니라 파싱 전에 받은 메시지 바이트를 측정합니다. 응답 누적은 기본적으로 제한이 없습니다. `max_response_bytes`를 생략하거나 `None`으로 설정하세요. 양의 정수를 지정하면 누적기에 전달되는 호환 이벤트의 누적 바이트에 예산이 적용됩니다. 이를 초과하면 해당 응답의 수집이 비활성화되지만, 원시 이벤트와 다른 레인은 계속 사용할 수 있습니다. 큐와 레인의 한도에는 여전히 양의 정수가 필요합니다.

다른 레인이 뒤처지더라도 정상 레인을 계속 사용하려면 세션 생성자에 `isolate_lane_overflow=True`를 전달하세요. 기본값은 `False`입니다. 오버플로가 발생한 레인은 큐에 있던 이벤트와 응답 수집을 잃으며, 그 레인의 읽기와 최종 응답 수집은 모두 처음 발생한 동일한 `ResponsesWebSocketBufferError`를 발생시킵니다. 실패한 ID의 이후 이벤트는 버려지고, 예약은 재연결할 때까지 유지됩니다. 레인을 직접 분리하는 동작과 등록되지 않은 스트림을 살펴보는 동작은 기존 기본 레인 동작을 유지합니다.

큐 전체에 압박이 있을 때 세션은 들어오는 이벤트를 제외하고, 압박을 받는 단위(바이트가 먼저, 그다음 이벤트 수)에서 가장 큰 기존 백로그를 실패 처리합니다. 동률이면 등록 순서로 정합니다. 개별 이벤트가 지나치게 크면 해당 레인이 실패합니다. 이 정책에서는 기본 레인도 실패할 수 있습니다. 그러면 API 오류와 제어 이벤트를 포함한 이후의 기본 이벤트를 사용할 수 없지만, 등록된 이름 지정 레인은 계속 사용할 수 있습니다. 물리적 연결 실패와 명시적인 세션 닫기는 여전히 세션을 끝냅니다. 이전 기본 레인이 실패했다면 재연결한 뒤 `session.lane()`으로 새 기본 레인을 명시적으로 등록하세요.

정상적으로 큰 출력이 나올 수 있다는 점을 고려해 예산을 정하세요. 이는 애플리케이션의 예산이지 프로토콜의 한도가 아닙니다. 예제에서는 큰 이벤트가 세션에 도달할 수 있도록 `websocket_connection_options={"max_size": None}`으로 전송 계층의 별도 1 MiB 메시지 한도를 비활성화합니다. 전송 계층의 한도를 설정한다면 예상되는 가장 큰 개별 이벤트에 맞춰 따로 정하세요. 세션 예산을 늘려도 그 한도는 늘어나지 않습니다.

연결의 기존 선택적 재연결 정책도 계속 적용됩니다. 재연결해도 서버 측 응답 상태는 복원되지 않습니다. 재연결 중에는 응답을 시작하기 전에 레인 전송이 거부되므로, 복구를 기다린 뒤 애플리케이션 상태를 복원하세요. 레인 전송은 전달 여부가 불확실한 쓰기를 재생용 큐에 넣지 않습니다. 이 실패는 애플리케이션에서 명시적으로 처리하세요. 전달이 불확실한 요청은 종료 이벤트가 도착하거나 레인을 분리할 때까지 진행 중 상태로 남습니다. 복구 과정에서 그 상태를 잃으면 새 ID를 사용하거나, 레인을 닫고 재연결한 뒤 다시 만들고 나서 애플리케이션 상태를 명시적으로 복원하세요. 기존의 저수준 연결 전송은 기존 의미를 유지합니다.

## 이어서 진행하기와 서비스 상태

[웹소켓 모드 안내서](https://developers.openai.com/api/docs/guides/websocket-mode)가 서버 계약을 정의합니다. 새로운 턴마다 `response.create`를 보내며, HTTP 전용 필드인 `stream`과 `background`는 생략하세요.

- **워밍업:** `openai.types.responses.responses_client_event`의 `ResponseCreate` 이벤트를 기존의 추가 필드 지원을 이용해 `generate=False`로 생성하세요. `lane.send()`로 보내고 `lane.get_final_response()`로 종료 응답을 수집하세요(비동기 코드에서는 둘 다 await합니다). 새 입력으로 나중에 create할 때 그 응답의 ID를 `previous_response_id`로 사용하세요. 워밍업은 모델 출력을 생성하지 않고 상태를 준비합니다.
- **도구:** 응답이 완료된 뒤 애플리케이션의 도구를 실행하고, 원래 `call_id`가 있는 `function_call_output`, 완료된 응답의 ID, 새 입력 항목만 보내세요. [도구 턴 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/responses/websocket.py)를 참고하세요.
- **포크:** 원본 응답의 ID를 다른 레인으로 보내세요. `store=False` 또는 ZDR에서는 원본 레인을 진행하기 전에 포크 레인의 `response.in_progress`를 기다리세요. 이 장벽을 관찰하려면 `recv()`로 레인 이벤트를 소비하고, 기다리는 동안 오류와 조기 종료를 처리하세요.
- **자동 압축:** 압축을 위해 `context_management`를 구성했다면 최신 응답 ID와 새 입력 항목만 사용해 계속 진행하세요.
- **독립 압축:** `client.responses.compact(...)`는 이어서 진행할 응답 ID가 아니라 압축된 입력 창을 반환합니다. 그 `output` 전체를 새 웹소켓 체인의 입력으로 보내고, `previous_response_id`는 생략하거나 null로 지정하세요. 압축된 출력에서 항목을 솎아 내지 마세요.

서버는 최근 응답 상태를 연결별 로컬 캐시에 보관합니다. `store=True`이면 오래된 응답을 영구 저장된 상태에서 불러올 수 있습니다. `store=False` 또는 ZDR에서는 캐시되지 않은 ID가 `previous_response_not_found`를 일으킵니다. 같은 레인에서 이어서 진행하다가 4xx 또는 5xx가 반환되면 참조한 캐시된 부모가 제거됩니다. 다른 레인으로의 포크에서 오류가 발생하면 원본 레인을 위해 공유 부모가 보존됩니다. 캐시 미스 이후 같은 부모로 무작정 재시도하지 마세요. 필요하면 화면에 표시된 텍스트만이 아니라 도구 항목과 추론 항목까지 포함해, 유지하고 있던 전체 입력 및 출력 기록을 새 체인으로 복원하세요. 재생을 위해 추론 모델의 출력을 유지할 때는 `reasoning.encrypted_content`를 요청하세요.

Responses 결과를 파싱했다면 재생할 수 있도록 그 `output` 객체를 유지하세요. SDK는 파싱된 텍스트와 도구 인수를 살펴볼 수 있게 유지하면서, 이 타입 지정 객체가 요청에 사용될 때는 API 필드만 보냅니다. 일반 입력 딕셔너리는 계속 사용자가 관리하며 제공한 그대로 전송됩니다.

## 레인, 한도, 연결 수명

이름이 지정된 스트림 ID는 ASCII 문자, 숫자, 밑줄, 하이픈, 마침표 1~256자로 이루어집니다. 도우미는 ID를 예약하기 전에 정확히 이 문자열을 검증합니다. 다른 타입과 빈 문자열은 유효하지 않습니다. 기본 레인에는 ID를 생략하세요. 열린 레인을 재사용한다고 해서 대화 기록이 선택되는 것은 아니므로 `previous_response_id`를 명시적으로 제공하세요. 서버는 각 레인의 요청을 겹치지 않게 FIFO로 실행하며, 서로 다른 레인의 이벤트를 섞어 보낼 수 있습니다. 이름 지정 레인의 종료 이벤트와 요청 오류에는 ID가 그대로 담기지만, 기본 레인의 이벤트에는 생략됩니다.

서비스는 활성 응답을 16개까지 허용하고 추가 create는 큐에 넣습니다. 연결마다 서로 다른 이름 ID를 32개까지 받으며, 기본 레인은 세지 않습니다. 이는 도우미의 애플리케이션 예산과는 별개입니다. 로컬 레인을 분리해도 서버의 고유 ID 수는 재설정되지 않습니다.

연결은 최대 60분 동안 유지됩니다. 완료된 턴의 경계에서 교체하도록 계획하세요. 재연결하면 모든 레인의 연결별 로컬 캐시를 잃습니다. 가능하면 영구 저장된 ID를 사용하거나 전체 컨텍스트를 명시적으로 복원하세요. `previous_response_not_found`, `invalid_stream_id`, `websocket_stream_limit_reached`, `websocket_connection_limit_reached`는 원래 오류 이벤트를 통해 처리하세요. 각 이름 지정 레인뿐 아니라 연결 범위의 오류를 위해 기본 레인도 관찰하세요.

스티어링은 별도의 명령입니다. `stream_id` 없이 `type`, `previous_response_id`, `input`만 보내세요. 수락된 스티어링은 아직 확정된 것이 아니며, 후속 응답의 `response.created`가 확정 지점입니다. `response.steer.pending`이 도구 출력이나 승인을 요구하면 `required_input`의 빈 항목을 채우고, 부모의 레인에서 그 부모 ID로 create를 한 번 보내세요. 도구를 다시 실행하거나 이미 수락된 스티어링 입력을 다시 보내지 말고 저장된 결과를 재사용하세요.

동기 형식은 `examples/responses_websocket.py`를 참고하세요.
