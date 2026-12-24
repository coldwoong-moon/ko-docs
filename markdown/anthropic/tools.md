<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/tools.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 도우미

도구를 정의하려면 다음과 같이 아무 Python 함수에나 `@beta_tool` 데코레이터를 사용하면 됩니다.

```python
from anthropic import beta_tool

@beta_tool
def sum(left: int, right: int) -> str:
    """Adds two integers together.
    Args:
        left (int): The first integer to add.
        right (int): The second integer to add.
    Returns:
        int: The sum of left and right integers.
    """

    return str(left + right)
```

!!! tip "Tip"
    비동기 클라이언트를 사용한다면 `@beta_tool`을 `@beta_async_tool`로 바꾸고 함수를 `async def`로 정의하세요.

`@beta_tool` 데코레이터는 함수 인수와 독스트링을 조사해 주어진 함수의 JSON 스키마 표현을 추출합니다. 이 경우 다음과 같이 변환됩니다.

```json
{
  "name": "sum",
  "description": "Adds two integers together.",
  "input_schema": {
    "additionalProperties": false,
    "properties": {
      "left": {
        "description": "The first integer to add.",
        "title": "Left",
        "type": "integer"
      },
      "right": {
        "description": "The second integer to add.",
        "title": "Right",
        "type": "integer"
      }
    },
    "required": ["left", "right"],
    "type": "object"
  }
}
```

도구 호출을 직접 구현하려면 다음과 같이 API에 전달하면 됩니다.

```python
message = client.beta.messages.create(
    tools=[get_weather],
    # ...
    max_tokens=1024,
    model="claude-sonnet-5-6",
    messages=[{"role": "user", "content": "What is 2 + 2?"}],
)
```

또는 [도구 러너](#tool-runner)를 사용할 수 있습니다!

## 도구 러너

`@beta_tool()`로 정의한 도구를 자동으로 호출하는 `client.beta.messages.tool_runner()` 메서드를 제공합니다. 이 메서드는 `BetaToolRunner` 클래스를 반환하며, 이는 반복할 때마다 API 호출에서 얻은 새 `BetaMessage` 인스턴스를 내주는 이터레이터입니다. 반복은 각 메시지의 `stop_reason`에 따라 진행됩니다. `tool_use`이면 러너가 요청된 도구를 실행하고 결과를 돌려보냅니다. `pause_turn`이나 `compaction`이면 서버가 재개할 수 있도록 턴을 변경 없이 돌려보냅니다. 그 밖의 중지 이유이면 도구를 실행하지 않고 그 최종 메시지를 내준 뒤 멈춥니다. `resumption`(베타)을 활성화하면 `pause_turn`의 토큰을 보내고, 토큰이 없으면 `resumption`을 비활성화합니다. `resumption-2026-10-08` 베타에서는 `fallback` 블록 앞의 호출을 실행하지 않습니다. 클라이언트에 [`BetaAutoResumeMiddleware`](helpers.md#resuming-a-turn-automatically)가 있으면 미들웨어의 한도에 도달한 `pause_turn`에서도 멈춥니다.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    tools=[sum],
    messages=[{"role": "user", "content": "What is 9 + 10?"}],
)
for message in runner:
    rich.print(message)
```

루프를 일찍 빠져나와도 러너가 끝나지는 않습니다. `runner.until_done()`은 러너를 재개하고 최종 메시지를 반환합니다. 재개하지 않을 러너를 중지하려면 `runner.close()`(비동기 러너는 `await runner.close()`)를 호출하세요. 그러면 OpenTelemetry 스팬도 종료됩니다.

도구 러너는 기본적으로 대화를 [메시지 스레드](helpers.md#message-threads)에 보관합니다. 요청마다 전체 기록을 보내려면 `thread=False`를 전달하세요. `thread=False`로 러너를 만들지 않은 한 실행 중에는 `system`과 `tools`를 변경할 수 없습니다.

### 답변이 스트리밍되는 동안 도구 실행하기

기본적으로 러너는 답변에 대한 루프 본문이 끝난 뒤 그 답변의 도구를 실행합니다. `run_tools_eagerly=True`와 `stream=True`를 사용하면 모델이 호출을 다 작성하는 즉시 각 도구가 실행됩니다. 루프 본문이 끝날 때까지 호출을 보류하려면 호출이 보일 때 `runner.defer_tool_call()`에 전달하세요. 그 시점에는 아직 실행되지 않은 상태입니다. `runner.deferred_tool_calls`는 보류된 호출을 나열하므로 스트림이 끝난 뒤 읽으세요.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    tools=[list_files, delete_file],
    messages=[{"role": "user", "content": "Clean up the log files in /tmp/demo."}],
    stream=True,
    run_tools_eagerly=True,
)
for stream in runner:
    for event in stream:
        if event.type == "content_block_start" and event.content_block.type == "tool_use":
            if event.content_block.name == "delete_file":
                runner.defer_tool_call(event.content_block)

    held = runner.deferred_tool_calls
    if held and not confirm(held):
        break
```

여기서 `break`는 보류된 호출이 실행되지 않는다는 뜻입니다. 답변이 스트리밍되는 동안 실행된 호출은 되돌릴 수 없습니다. 그 뒤 답변이 잘리거나 기록을 교체하면 모델은 결과를 받지 못하고 같은 호출을 다시 요청할 수 있습니다. 따라서 두 번 실행해도 안전하지 않은 호출은 보류하세요. [`examples/tools_runner_deferred_streaming.py`](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/examples/tools_runner_deferred_streaming.py)를 참고하세요.

호출은 모델이 다음으로 넘어간 순서대로 한 번에 하나씩 실행되며, 하나가 실행되는 동안 스트림 읽기는 기다립니다. 대기 중인 호출이 있는 턴을 `resumption` 토큰이 이어서 진행하면 그 호출들은 보류되고, 루프 본문이 끝날 때까지 답변의 어떤 호출도 실행되지 않습니다. 그 뒤 이전 러너가 이미 실행했더라도 실행됩니다. 루프를 일찍 빠져나올 때 보류되어 있던 호출이 대신 오류 결과를 받는 것은 같은 스레드의 새 러너에서만입니다. `until_done()`이나 토큰을 전달받은 러너는 그 호출을 실행합니다. 답변이 `max_tokens`나 `server_timeout`에서 멈췄다면 `until_done()`은 호출의 보류만 해제하고, 스레드의 다음 러너가 실행합니다.

브라우저 동작이나 컴퓨터 동작 같은 도구 모음 호출도 답변이 스트리밍되는 동안 실행되며, 실행 전에 여전히 도구 모음의 `confirm`에 묻습니다. 도구 모음의 호출 하나가 보류되면, 답변에 있는 그 도구 모음의 이후 호출도 루프 본문이 끝날 때까지 함께 기다립니다. 하나가 실패하면 이후 호출은 아예 실행되지 않습니다.

### 대화 압축하기

`compact-2026-09-04` 베타를 사용하면 대화를 언제 압축할지 직접 결정합니다. `compaction` 매개변수가 있는 요청은 `compaction` 블록 하나를 반환하며, 이 블록이 자신이 요약한 메시지들을 대체합니다. 도구 러너에서는 `runner.compact_before_next_turn()`을 호출하면 러너가 이 일을 대신합니다.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    betas=["compact-2026-09-04"],
    tools=[search_docs],
    messages=[{"role": "user", "content": "Find every page that mentions rate limits."}],
)
for message in runner:
    if message.usage.input_tokens > 100_000:
        runner.compact_before_next_turn()
```

이 호출은 압축을 예약만 합니다. 도구 호출을 포함해 현재 턴이 끝나면 러너가 요약을 요청하고, 메시지 기록을 API가 반환한 압축 응답으로 대체한 뒤 계속 진행합니다. 현재 턴이 마지막이면 러너는 압축한 다음 멈춥니다. 반복을 시작하기 전에 호출하면 압축이 첫 번째 요청이 됩니다. 일시 중지된 턴(`pause_turn`)은 먼저 재개되어 마무리됩니다.

압축 응답은 다른 메시지와 마찬가지로 전달되며 `max_iterations`에는 포함되지 않습니다. 이 응답은 `stop_reason == "compaction"`이고, 요약은 `message.content[0].content`에 있으며, 최상위 `usage.input_tokens`와 `usage.output_tokens`는 0입니다. 압축에 든 비용은 `usage.iterations`에 있습니다. 그 메시지를 처리하는 동안 `compact_before_next_turn()`을 호출해도 아무 일도 일어나지 않으므로, 위와 같은 임계값이 두 번 압축을 일으키지 않습니다.

`compact_before_next_turn()`은 `messages.create()`의 `compaction` 매개변수와 같은 구성을 받습니다. 예를 들어 직접 작성한 요약 지침을 줄 수 있습니다.

```py
runner.compact_before_next_turn({"type": "summarize", "instructions": "Keep the page URLs found so far."})
```

알아 둘 점이 몇 가지 있습니다.

- 압축이 실행되기 전에 다시 호출하면 보류 중인 압축을 대체합니다.
- 러너가 베타를 대신 추가하지 않으므로 `betas=["compact-2026-09-04"]`를 전달하세요.
- `context_management`, `stop_sequences`, 도구를 강제하는 `tool_choice`(`any` 또는 `tool`), 출력 형식(`output_format` 또는 `output_config["format"]`, 각 `fallbacks`에 있는 것 포함)은 API가 `compaction`과 함께 받지 않으므로 압축 요청에서 제외되고 이후 다시 전송됩니다. `context_management`에 `compact_*` 편집이 있으면 `compact_before_next_turn()`에서 예외가 발생합니다.
- 압축 응답을 처리하는 동안에는 압축 응답이 곧 메시지를 대체하므로 `append_messages()`와 `set_messages_params()`로 `messages`를 교체하는 작업에서 예외가 발생합니다. 다른 매개변수는 여전히 변경할 수 있습니다.
- API가 요약을 반환하지 않으면 러너는 경고를 로그로 남기고 기록을 그대로 유지합니다.
- 결과를 보내지 않은 도구 호출이 있는 채 잘린 턴에서 실행이 끝나면(예: `stop_reason == "max_tokens"`) 보류 중인 압축은 경고와 함께 건너뜁니다. 재개 베타에서는 마지막 완전한 블록이 사고이거나 서버 도구의 호출 또는 결과인 턴도 마찬가지입니다. 실행이 `max_iterations`에서 멈추거나 `break`로 루프를 빠져나와도 건너뜁니다.
- `compaction` 매개변수 자체는 도구 러너에 설정할 수 없습니다. 루프의 모든 요청이 다시 압축하게 되기 때문입니다.

### 실행 중에 도구 추가하고 제거하기

대화 도중 `tools` 매개변수를 변경하면 지금까지 보낸 모든 내용에 대해 프롬프트 캐시를 놓치게 됩니다. `inline-tools-2026-09-15` 베타를 사용하면 도구 변경이 대신 메시지로 전송되며, `runner.add_tools()`와 `runner.remove_tools()`가 이를 처리해 줍니다. `tools`는 모든 요청에서 처음 전달한 그대로 전송됩니다.

```py
runner = client.beta.messages.tool_runner(
    max_tokens=1024,
    model="claude-sonnet-5-6",
    betas=["inline-tools-2026-09-15"],
    tools=[get_time],
    messages=[{"role": "user", "content": "Find a slot for a 30 minute call with Sam next week."}],
)
for message in runner:
    if calendar.just_connected():
        runner.add_tools(find_free_slots)
    if calendar.just_disconnected():
        runner.remove_tools(find_free_slots)  # or by name: "find_free_slots"
```

`add_tools()`는 `tool_runner(tools=...)`와 마찬가지로 함수 도구와 원시 도구 정의를 받습니다. 단, 실행 가능한 도구 모음, 러너가 이미 가진 도구 모음의 원시 정의, 러너의 도구 모음 중 하나와 이름이 같은 도구는 받지 않습니다. 어느 쪽이든 전체 정의가 모델로 전송됩니다.

- 함수 도구는 그 정의가 담긴 요청부터 호출할 수 있습니다. 같은 이름의 도구가 이미 있으면 새 함수가 즉시 대체합니다. 처리 중인 메시지에서 모델이 이미 한 호출은 새 함수를 실행합니다.
- 원시 정의는 API가 실행하는 `{"type": "web_search_20250305", "name": "web_search"}` 같은 서버 도구를 위한 것입니다. 도구 러너는 원시 정의를 실행하지 않습니다. 이에 대한 호출은 "not found" 오류 결과와 경고를 받으며, 러너는 같은 이름의 함수 도구 실행을 즉시 중단합니다.
- `mcp_toolset` 정의에는 `mcp_servers`에 해당 서버도 필요한데, `add_tools()`는 이를 변경하지 않습니다.

`remove_tools()`는 도구 자체나 그 이름을 받습니다.

- 도구는 즉시 실행이 중단됩니다. 처리 중인 메시지에서 모델이 이미 한 호출은 알 수 없는 도구에 대한 호출과 같은 "not found" 오류 결과를 받습니다. 되돌리려면 `add_tools()`에 다시 전달하세요.
- 서버 도구를 제거하면 모델에게만 알립니다.

알아 둘 점이 몇 가지 있습니다.

- 메시지를 처리하는 동안 한 변경은 변경한 순서대로 하나의 `role: "system"` 메시지로 묶여 그 턴의 도구 결과 바로 뒤에 전송됩니다. 반복을 시작하기 전에 한 변경은 초기 메시지 뒤에 이어집니다.
- 일시 중지된 턴(`pause_turn`) 뒤에는 그 턴을 받은 그대로 돌려보내고, 변경은 그다음 요청과 함께 전송됩니다.
- 실행이 끝날 때 아직 대기 중인 변경은 전송되지 않습니다.
- 러너가 베타를 대신 추가하지 않으므로 `betas=["inline-tools-2026-09-15"]`를 전달하세요.
- `set_messages_params()`로 `tools`를 변경하면 프롬프트 캐시를 놓치고, 러너가 실행할 새 함수 도구도 생기지 않습니다. 이 방법으로 추가하거나 `tools`에서 뺀 도구에 대한 호출은 "not found"로 응답되며, 정의로 되돌려 준 도구는 여전히 실행됩니다. `thread=False`로 러너를 만들지 않은 한 전송되는 정의는 실행 중에 변경할 수 없고 러너가 `AnthropicError`를 발생시키므로, `add_tools()`와 `remove_tools()`를 사용하세요.
- 한 도구에 대해서는 이 메서드들과 직접 추가하는 `tool_addition` / `tool_removal` 블록 중 하나만 사용하고, 둘을 함께 사용하지 마세요.
- 드물게 압축 응답이 요약한 메시지에서 도구를 추가하거나 제거했는데도 `tool_changes` 없이 돌아오면, 모델은 `tools`에 있는 도구로 되돌아가고 도구 러너는 이를 감지하지 못합니다. 변경을 복원해야 한다면 그 압축 이후 `add_tools()` / `remove_tools()`를 다시 호출하세요.
- 브라우저 도구 모음이나 컴퓨터 도구 모음 같은 실행 가능한 도구 모음은 이 방법으로 추가하거나 제거할 수 없습니다. 러너는 생성될 때 가진 도구 모음을 유지합니다.

## 브라우저 도구 모음

브라우저 도구 모음은 별도 안내서인 [browser-toolset.md](browser-toolset.md)에서 다룹니다. 실제 브라우저를 구동하기 위해 `BetaAbstractBrowserToolset20260801`(또는 비동기 버전)을 서브클래싱하는 방법, 옵션, 정책, 결과 타입, 안전하게 실행하는 방법을 설명합니다.

## 컴퓨터 도구 모음

컴퓨터 도구 모음은 별도 안내서인 [computer-toolset.md](computer-toolset.md)에서 다룹니다. 데스크톱을 구동하기 위해 `BetaAbstractComputerToolset20260801`(또는 비동기 버전)을 서브클래싱하는 방법, 옵션과 결과 타입, 좌표 변환, 이미지 크기 한도, 안전하게 실행하는 방법을 설명합니다.

## ToolError

도구의 오류를 모델에 보고하려면 `ToolError`를 발생시키세요. 일반 예외와 달리 `ToolError`는 내용 블록을 받으므로, 오류 응답에 이미지나 그 밖의 구조화된 내용을 포함할 수 있습니다.

```py
from anthropic import beta_tool
from anthropic.lib.tools import ToolError

@beta_tool
def take_screenshot(url: str) -> str:
    """Take a screenshot of a URL."""
    if not is_valid_url(url):
        raise ToolError(f"Invalid URL: {url}")
    result = capture(url)
    if result.error:
        # Include the error screenshot so the model can see what went wrong
        raise ToolError([
            {"type": "text", "text": f"Failed to load page: {result.error}"},
            {"type": "image", "source": {"type": "base64", "data": result.screenshot, "media_type": "image/png"}},
        ])
    return result.data
```

일반 예외가 발생하면 그 `repr()`이 텍스트 오류로 모델에 전송되고 로그로 남습니다. `ToolError`는 의도된 오류 응답을 나타내므로 로그로 남지 않습니다. 브라우저나 컴퓨터 도구 모음에서는 `ToolError`의 텍스트 블록만 전송됩니다.
