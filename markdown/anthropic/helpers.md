<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/helpers.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메시지 도우미

## 스트리밍 응답

```python
async with client.messages.stream(
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": "Say hello there!",
        }
    ],
    model="claude-sonnet-5-6",
) as stream:
    async for text in stream.text_stream:
        print(text, end="", flush=True)
    print()
```

`client.messages.stream()`은 `MessageStreamManager`를 반환합니다. 이는 `MessageStream`을 내주는 컨텍스트 관리자이며, `MessageStream`은 순회할 수 있고, 이벤트를 내보내고, 메시지를 누적합니다.

또는 `client.messages.create(..., stream=True)`를 사용할 수도 있습니다. 이는 스트림에 있는 이벤트의 이터러블을 반환하며 메모리를 덜 사용합니다(특히 최종 메시지 객체를 대신 누적해 주지 않습니다).

컨텍스트 관리자를 빠져나오면 스트림이 취소되지만, `stream.close()`를 호출해 더 일찍 닫을 수도 있습니다.

스트리밍 도우미가 동작하는 예제는 [`examples/messages_stream.py`](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/examples/messages_stream.py)를 참고하세요.

!!! note "Note"
    동기 클라이언트도 `async/await`가 없다는 점만 빼면 같은 인터페이스를 가집니다.

### 렌즈

#### `.text_stream`

스트림의 텍스트 델타만 순회하는 이터레이터를 제공합니다.

```py
async for text in stream.text_stream:
    print(text, end="", flush=True)
print()
```

### 이벤트

여기에 나열한 이벤트는 SDK가 확장하는 이벤트 타입뿐입니다. API가 반환하는 이벤트의 전체 목록은 [이 문서](https://docs.anthropic.com/en/api/messages-streaming#event-types)를 참고하세요.

```py
from anthropic import AsyncAnthropic

client = AsyncAnthropic()

async with client.messages.stream(
    max_tokens=1024,
    messages=[
        {
            "role": "user",
            "content": "Say hello there!",
        }
    ],
    model="claude-sonnet-5-6",
) as stream:
    async for event in stream:
        if event.type == "text":
            print(event.text, end="", flush=True)
        elif event.type == 'content_block_stop':
            print('\n\ncontent block finished accumulating:', event.content_block)

    print()

# you can still get the accumulated final message outside of
# the context manager, as long as the entire stream was consumed
# inside of the context manager
accumulated = await stream.get_final_message()
print("accumulated message: ", accumulated.to_json())
```

#### `text`

이 이벤트는 API가 텍스트 `content_block_delta` 이벤트를 반환할 때마다 전달되며, 델타와 누적된 스냅샷을 포함합니다. 예를 들면 다음과 같습니다.

```py
if event.type == "text":
    event.text  # " there"
    event.snapshot  # "Hello, there"
```

#### `input_json`

이 이벤트는 API가 JSON `content_block_delta` 이벤트를 반환할 때마다 전달되며, 델타와 누적된 스냅샷을 포함합니다. 예를 들면 다음과 같습니다.

```py
if event.type == "input_json":
    event.partial_json  # ' there"'
    event.snapshot  # '{"message": "Hello, there"'
```

#### `message_stop`

이 이벤트는 전체 Message 객체가 누적되면 발생합니다.

```py
if event.type == "message_stop":
    event.message  # Message
```

#### `content_block_stop`

이 이벤트는 전체 ContentBlock 객체가 누적되면 발생합니다.

```py
if event.type == "content_block_stop":
    event.content_block  # ContentBlock
```

`resumption`과 `resumption-2026-10-08` 베타를 활성화하면 응답이 블록 중간에서 멈출 수 있습니다. `client.beta.messages.stream()`에서는 다음과 같습니다.

- 잘린 블록에 대해 `event.incomplete`는 `True`이고, `event.content_block`은 `incomplete_tool_use` 같은 `incomplete_*` 블록입니다. 메시지에서는 이 블록이 `content`가 아니라 `incomplete_content`에 있습니다.
- 턴을 재개하면 응답은 그 블록의 출력을 반복합니다. 반복된 출력의 이벤트는 `replayed`가 `True`로 설정되며, `.text_stream`은 이를 건너뜁니다.

### 메서드

#### `await .close()`

요청을 중단합니다.

#### `await .until_done()`

스트림을 끝까지 읽을 때까지 블로킹합니다.

#### `await .get_final_message()`

스트림을 끝까지 읽을 때까지 블로킹하고 누적된 `Message` 객체를 반환합니다.

#### `await .get_final_text()`

!!! note "Note"
    현재 API는 항상 내용 블록 1개만 반환합니다.

스트림을 끝까지 읽을 때까지 블로킹하고, 모든 `text` 내용 블록을 이어 붙여 반환합니다.

## 메시지 스레드

메시지 스레드(베타)는 대화를 서버에 보관하므로, 각 요청은 전체 기록 대신 새 메시지만 보냅니다. `client.beta.messages.thread(...)`는 `create()`가 받는 것을 그대로 받으며, 첫 턴 전까지는 아무것도 보내지 않습니다.

```py
thread = client.beta.messages.thread(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    system="You are a support agent for Acme.",
)

first = thread.send({"role": "user", "content": "My order #4821 hasn't arrived."})
second = thread.send({"role": "user", "content": "It's been two weeks."})
```

`thread.tool_runner()`는 이 스레드에서 [도구 루프](tools.md#tool-runner)를 실행합니다.

`resumption`과 `resumption-2026-10-08` 베타를 활성화하면 답변이 완료되기 전에 멈출 수 있습니다. 재개하려면 메시지 없이 `send()`를 호출하세요. `thread.tool_runner()`가 거기서 멈췄다면 대신 그것을 다시 호출하세요. `client.beta.messages.tool_runner()`에서 만든 러너는 자신의 스레드를 노출하지 않으므로 이 방법으로 재개할 수 없습니다.

전달한 객체는 복사되지 않으며, 객체를 편집하면 자동 재개를 포함한 이후 요청에 영향을 줄 수 있습니다. 따라서 사용자마다 별도의 스레드와 객체를 제공하세요.

도구 러너를 사용하거나 직접 재개할 가능성이 있다면 자격 증명과 MCP 서버를 호출별로 지정하지 말고 스레드나 러너에 설정하세요. `thread.tool_runner()`에서는 MCP 서버를 스레드에 설정하고, 호출할 때마다 요청 옵션을 다시 전달하세요. 도구 러너는 이전 호출의 인수 없이 도구 결과를 보냅니다. 호출이 실패하거나 스트림이 일찍 끝난 뒤, 또는 재개 토큰을 전달하거나 `resumption`을 비활성화할 때는 호출별 값을 다시 전달하세요.

`resumption`을 활성화하면, 답변이 일찍 멈춘 호출의 인수는 자격 증명을 포함해 재개할 때 이어집니다. 새 인수를 전달하거나 `thread.update()`로 교체한 경우는 예외입니다. 도구 러너에서도 `thread.update()`를 사용하세요. 값을 제자리에서 편집하거나 스레드 자체의 값을 전달하면 `set_messages_params()`가 이를 교체하지 않기 때문입니다. 멈춘 호출의 `fallback_credit_token`은 이어지지 않습니다. 새 `extra_headers`는 `Authorization`을 포함한 이전 헤더를 모두 대체합니다. API는 대부분의 요청 필드를 변경하는 재개를 거부합니다.

턴을 재개하는 도구 러너는 그 턴의 이전 도구 호출도 실행합니다. 이 호출들은 러너가 내주는 메시지에 들어 있지 않으며, `break` 이후에도 실행됩니다(같은 스레드의 이전 러너에서 루프를 일찍 빠져나올 때 그 러너의 `deferred_tool_calls`에 있던 호출은 예외입니다). 어떤 호출을 실행할지 직접 고르려면 대신 `send()`로 턴을 끝낸 다음 `thread.messages`에 있는 호출에 직접 응답하세요.

`send()`나 `stream()`이 실패했고 `thread.messages`가 호출 전보다 길다면 스레드가 메시지를 보관한 것입니다. 메시지를 다시 보내면 반복되므로, 메시지 없이 `send()`를 호출해 다시 시도하세요. 그렇지 않다면 같은 호출을 다시 하세요. 재시도는 전체 기록을 다시 보낼 수 있으므로, 열린 파일, 제너레이터, 바뀔 수 있는 경로가 아니라 문자열과 리스트를 전달하세요.

자동 재개가 실패하거나 그 스트림을 벗어난 뒤 다시 시도하면 호출이 처음부터 시작되므로, 출력 비용이 다시 청구되고 도구가 다시 실행될 수 있습니다. 스레드는 그 호출의 컨테이너를 유지하며, 그 호출이 스레드를 만들었다면 `system`과 `tools`도 유지합니다. 그 호출이 컨테이너를 시작했다면, 다시 시도하기 전에 `thread.update()`를 사용해 `container`를 `None`으로 설정하거나, 스킬이 있다면 `{"skills": [...]}`만으로 설정하세요. 스레드에 재개 토큰을 전달했는데 스레드가 메시지를 보관하지 않았다면 토큰을 다시 전달하세요.

[`examples/message_threads.py`](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/examples/message_threads.py)를 참고하세요.

## 턴 자동 재개하기

`BetaAutoResumeMiddleware`는 일찍 멈춘 턴을 마무리해, 한 번의 호출이 턴 전체를 반환하도록 합니다. 응답이 `max_tokens`, 서버 타임아웃, `pause_turn`에서 멈추면 미들웨어가 응답이 멈춘 곳에서 이어지는 요청을 하나 더 보냅니다.

```py
from anthropic import Anthropic, BetaAutoResumeMiddleware

client = Anthropic(middleware=[BetaAutoResumeMiddleware(max_resumes=3)])
```

- `max_resumes`는 한 턴을 재개하는 최대 횟수입니다. `should_resume`은 매번 재개 여부를 결정하는 함수이며, 비동기 클라이언트에서는 비동기일 수 있습니다. 둘 중 하나 또는 둘 다 전달하세요. 한도에 도달한 턴은 그 상태 그대로 반환됩니다.
- 한 호출에 다른 한도를 사용하려면 `client.with_middleware()`로 `BetaAutoResumeMiddleware`를 하나 더 추가하세요. 마지막에 추가한 것이 적용됩니다.
- 한 호출에서 이를 끄려면 `resumption={"type": "disabled"}`를 전달하세요.
- API는 작은 `max_tokens`, `stop_sequences`, 출력 형식, strict 도구가 있는 요청 대부분을 재개할 수 없습니다.
- `max_tokens`와 `timeout`은 턴 전체가 아니라 각 요청에 적용됩니다.
- `usage`는 턴의 합계입니다. 둘 이상의 모델이 턴을 처리했다면 `usage`는 마지막 모델만 다루고, `usage.iterations`는 모두를 다룹니다.
- 턴을 재개하는 요청이 실패하면 호출은 그 오류를 발생시킵니다.
- 블록이 잘렸는데 턴이 재개되지 않았다면 그 블록은 `content`가 아니라 `incomplete_content`에 있습니다.
- `parse()`나 `stream()`에서 답변이 여전히 잘려 있으면 `parsed_output`은 `None`입니다. 단, 그 앞에 완전한 텍스트 블록이 있었다면 예외입니다.
- [스레드](#message-threads)는 같은 한도 안에서 턴을 재개합니다.
- `middleware`나 `with_middleware()`에 직접 추가하세요. 다른 미들웨어로 감싸면 스레드가 재개되지 않고 도구 러너가 그 한도를 무시합니다.
- 직접 `thread`를 설정하는 요청, `count_tokens()`, 배치에는 적용되지 않습니다. 이 중 하나에 `resumption-2026-10-08` 베타가 필요하면 `betas`에 전달하세요.
- `BetaRefusalFallbackMiddleware`와 함께 사용할 수 없습니다. 거부를 처리하려면 사용 가능한 경우 `fallbacks` 요청 매개변수를 사용하세요. 턴이 재개되면 대체 모델은 더 이상 시도되지 않습니다. 자동 재개가 켜져 있으면 대체 모델이 텍스트를 이어서 쓰지 않고 처음부터 다시 시작하므로, `fallback` 블록 앞의 텍스트가 그 뒤에 반복될 수 있습니다. 두 번 표시되지 않게 하려면 그 블록이 도착했을 때 마지막 도구 결과 이후로 표시한 답변 텍스트를 지우고, 기록은 변경하지 않은 채 다시 보내세요. `text_stream`에는 이 블록이 포함되지 않으므로 대신 스트림의 이벤트를 읽으세요.

## MCP 도우미

이 SDK는 [Model Context Protocol(MCP)](https://modelcontextprotocol.io/) 서버와 통합하기 위한 도우미를 제공합니다. 이 도우미들은 MCP 타입을 Anthropic API 타입으로 변환해, MCP 도구, 프롬프트, 리소스를 다룰 때의 상용구 코드를 줄여 줍니다.

> **참고:** Claude API는 Claude가 원격 MCP 서버에 직접 연결할 수 있게 하는 [`mcp_servers` 매개변수](https://docs.anthropic.com/en/docs/agents-and-tools/mcp)도 지원합니다.
>
> - URL로 접근할 수 있는 원격 서버가 있고 도구 지원만 필요하면 `mcp_servers`를 사용하세요.
> - 로컬 MCP 서버, 프롬프트, 리소스가 필요하거나 MCP 연결을 더 세밀하게 제어해야 하면 MCP 도우미를 사용하세요.

> **필요 사항:** `pip install anthropic[mcp]`(Python 3.10 이상)

### tool_runner에서 MCP 도구 사용하기

```py
from anthropic import AsyncAnthropic
from anthropic.lib.tools.mcp import async_mcp_tool
from mcp import ClientSession
from mcp.client.stdio import stdio_client, StdioServerParameters

client = AsyncAnthropic()

async with stdio_client(StdioServerParameters(command="mcp-server")) as (read, write):
    async with ClientSession(read, write) as mcp_client:
        await mcp_client.initialize()

        tools_result = await mcp_client.list_tools()
        runner = client.beta.messages.tool_runner(
            model="claude-sonnet-5-6",
            max_tokens=1024,
            messages=[{"role": "user", "content": "Use the available tools"}],
            tools=[async_mcp_tool(t, mcp_client) for t in tools_result.tools],
        )
        async for message in runner:
            print(message)
```

!!! tip "Tip"
    동기 클라이언트를 사용한다면 `async_mcp_tool`을 `mcp_tool`로 바꾸세요.

### MCP 프롬프트 사용하기

```py
from anthropic.lib.tools.mcp import mcp_message

prompt = await mcp_client.get_prompt(name="my-prompt")
response = await client.beta.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    messages=[mcp_message(m) for m in prompt.messages],
)
```

### MCP 리소스를 내용으로 사용하기

```py
from anthropic.lib.tools.mcp import mcp_resource_to_content

resource = await mcp_client.read_resource(uri="file:///path/to/doc.txt")
response = await client.beta.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    messages=[{
        "role": "user",
        "content": [
            mcp_resource_to_content(resource),
            {"type": "text", "text": "Summarize this document"},
        ],
    }],
)
```

### MCP 리소스를 파일로 업로드하기

```py
from anthropic.lib.tools.mcp import mcp_resource_to_file

resource = await mcp_client.read_resource(uri="file:///path/to/data.json")
uploaded = await client.files.upload(file=mcp_resource_to_file(resource))
```

### 오류 처리

MCP 값을 Claude API가 지원하는 형식으로 변환할 수 없으면(예: 오디오 같은 지원되지 않는 내용 타입, 지원되지 않는 MIME 타입) 변환 함수에서 `UnsupportedMCPValueError`가 발생합니다.

# 자체 호스팅 환경 러너

자체 호스팅 환경을 대상으로 관리형 에이전트의 도구를 로컬에서 실행할 수 있도록 SDK는 세 가지 구성 요소를 제공합니다.

- `client.beta.environments.work.worker(...)`: 전체 작업자(`EnvironmentWorker`)입니다. 환경에서 작업을 폴링하고, 각 세션마다 작업 디렉터리와 스킬을 설정하고, 도구를 실행하고, 세션이 끝날 때까지 작업 항목을 유지합니다. `worker.handle_item(...)`은 이미 확보한 항목 하나에 대해 같은 일을 합니다. 비동기 전용입니다.
- `client.beta.sessions.events.tool_runner(...)`: 세션이 기다리는 각 호출에 맞는 도구를 실행하고, 결과를 게시하고, `DispatchedToolCall`을 내줍니다. 각 호출을 관찰하려면 이것을 직접 사용하세요. 비동기 전용입니다. 작업 항목의 하트비트는 보내지 않으며, 이는 작업자가 보냅니다.
- `client.beta.environments.work.poller(...)`: 폴링만 합니다. 작업 항목을 확보하고 하나씩 내줍니다. 비동기 전용입니다.

표준 `agent_toolset_20260401` 구현(`bash`, `read`, `write`, `edit`, `glob`, `grep`)과 작업 디렉터리/스킬용 `AgentToolContext`는 `anthropic.lib.tools.agent_toolset`에 있습니다.

고수준 작업자는 객체 하나입니다.

```python
import os
from anthropic import AsyncAnthropic
from anthropic.lib.tools import beta_async_tool
from anthropic.lib.tools.agent_toolset import beta_agent_toolset_20260401

client = AsyncAnthropic()


@beta_async_tool
async def deploy(target: str) -> str:
    ...


await client.beta.environments.work.worker(
    environment_id=os.environ["ANTHROPIC_ENVIRONMENT_ID"],
    environment_key=os.environ["ANTHROPIC_ENVIRONMENT_KEY"],
    workdir="/workspace",
    # A list, or a function of each session's `AgentToolContext`. Defaults to `beta_agent_toolset_20260401(env)`.
    tools=lambda env: [*beta_agent_toolset_20260401(env), deploy],
).run()  # loops until the task is cancelled
```

이미 확보한 작업 항목이 있다면(예: `ant beta:worker poll --on-work` 스크립트가 새 프로세스에 항목을 넘겨준 경우) `handle_item`을 호출하세요. 인수가 없으면 그 명령이 설정하는 `ANTHROPIC_WORK_ID`, `ANTHROPIC_ENVIRONMENT_ID`, `ANTHROPIC_SESSION_ID`, `ANTHROPIC_ENVIRONMENT_KEY`를 읽습니다.

```python
await client.beta.environments.work.worker(workdir="/workspace", tools=tools).handle_item()
```

객체를 직접 가지고 있다면 값을 명시적으로 전달하세요(예: 폴러를 직접 순회하는 경우. `handle_item`이 항목을 중지하므로 `auto_stop=False`를 사용합니다).

```python
await client.beta.environments.work.worker(workdir="/workspace", tools=tools).handle_item(
    work_id=work.id,
    environment_id=work.environment_id,
    session_id=work.data.id,
    environment_key=environment_key,
    work_secret=work.secret,
)
```

각 도구 호출을 관찰하거나 작업 디렉터리와 폴러를 직접 연결하려면 세션 도구 러너를 직접 사용하세요.

```python
from anthropic import AsyncAnthropic
from anthropic.lib.tools.agent_toolset import AgentToolContext, beta_agent_toolset_20260401

client = AsyncAnthropic()

async for work in client.beta.environments.work.poller(
    environment_id=..., environment_key=environment_key,
):
    if work.data.type != "session":
        continue
    # With `client` and `session`, `AgentToolContext` downloads the skills into `{workdir}/skills/`.
    session = await client.beta.sessions.retrieve(work.data.id)
    async with AgentToolContext(workdir="/workspace", client=client, session=session) as env:
        async for call in client.beta.sessions.events.tool_runner(
            work.data.id,
            tools=beta_agent_toolset_20260401(env),
            environment_key=environment_key,
        ):
            print(f"{call.name} -> {'error' if call.is_error else 'ok'}")
```

`beta_agent_toolset_20260401(env)`는 평범한 `list[BetaAsyncFunctionTool]`을 반환합니다. 직접 걸러 내거나 확장하세요.

```python
from anthropic.lib.tools import beta_async_tool
from anthropic.lib.tools.agent_toolset import beta_read_tool, beta_agent_toolset_20260401

tools = [*beta_agent_toolset_20260401(env), deploy]
tools = [t for t in beta_agent_toolset_20260401(env) if t.name != "bash"]
```

> **`bash`를 Messages 도구 러너에 전달하지 마세요.** `client.beta.messages.tool_runner(...)`는 도구의 `close`를 호출하지 않으므로 실행할 때마다 셸이 하나씩 누수됩니다. 세션 도구 러너나 작업자를 사용하거나, 위와 같이 `bash`를 제외하세요.

> **기본적으로 호출은 한 번에 하나씩 실행됩니다.** 서로 다른 세션 스레드의 호출을 동시에 실행하려면 `max_concurrent_calls`에 더 큰 값을 전달하세요(`None`이면 제한 없음). 그러면 도구를 동시에 호출해도 안전해야 합니다.

> **도구 작성하기.** 비동기 도구는 블로킹하지 않게 하세요. 블로킹 작업은 `anyio.to_thread.run_sync`로 실행하거나, `anyio.from_thread.run`으로 비동기 코드를 호출하는 동기 도구(`@beta_tool`)를 작성하세요. 인터럽트나 325초 한도가 호출을 취소할 수 있으므로, 비동기 도구가 정리를 위해 await하는 부분은 취소로부터 보호하세요.

`bash` 도구는 호스트에서 제한 없는 명령을 실행하므로, 컨테이너나 직접 제어하는 다른 격리 경계 안에서 작업자를 실행하세요. 파일 도구는 작업 디렉터리로 한정됩니다. `bash`는 러너의 `ANTHROPIC_*` 변수를 상속하지 않습니다. 환경을 설정하려면 `AgentToolContext(env=...)`를 전달하세요.

전체 예제는 [`examples/managed-agents-self-hosted-sandbox-worker.py`](https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/examples/managed-agents-self-hosted-sandbox-worker.py)를 참고하세요.
