<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/helpers.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 구조화된 출력 파싱 도우미

OpenAI API는 `response_format` 요청 매개변수로 모델에서 JSON을 추출하는 기능을 지원합니다. API에 대한 자세한 내용은 [이 안내서](https://platform.openai.com/docs/guides/structured-outputs)를 참고하세요.

SDK는 `client.chat.completions.create()`를 감싼 `client.chat.completions.parse()` 메서드를 제공합니다. 이 메서드는 Python 고유 타입과 더 풍부하게 통합되며, 표준 `ChatCompletion` 클래스의 서브클래스인 `ParsedChatCompletion` 객체를 반환합니다.

## Pydantic 모델로 응답 내용 자동 파싱하기

`.parse()` 메서드에 pydantic 모델을 전달하면 SDK가 모델을 자동으로 JSON 스키마로 변환해 API로 보내고, 응답 내용을 지정한 모델로 다시 파싱합니다.

```py
from typing import List
from pydantic import BaseModel
from openai import OpenAI


class Step(BaseModel):
    explanation: str
    output: str


class MathResponse(BaseModel):
    steps: List[Step]
    final_answer: str


client = OpenAI()
completion = client.chat.completions.parse(
    model="gpt-6.2-sol",
    messages=[
        {"role": "system", "content": "You are a helpful math tutor."},
        {"role": "user", "content": "solve 8x + 31 = 2"},
    ],
    response_format=MathResponse,
)

message = completion.choices[0].message
if message.parsed:
    print(message.parsed.steps)
    print("answer: ", message.parsed.final_answer)
else:
    print(message.refusal)
```

## Responses API 출력 파싱하기

Responses API 출력을 Pydantic 모델로 파싱하려면 `client.responses.parse(..., text_format=YourModel)`을 사용하세요. 같은 파싱 규칙이 `client.responses.stream(..., text_format=YourModel)`과 각각의 비동기 버전에도 적용됩니다.

- `phase="final_answer"`인 메시지는 파싱됩니다. phase가 없거나 null인 메시지는 기존 동작을 유지하며 역시 파싱됩니다.
- commentary와 그 밖의 명시적 phase는 텍스트가 우연히 스키마와 일치하더라도 원래 텍스트와 메타데이터를 유지하고 `parsed=None`이 됩니다.
- `output_parsed`는 첫 번째 파싱 결과를 반환하며, 결과가 없으면 `None`을 반환합니다. 거부가 있더라도 commentary가 대체 답변으로 사용되지는 않습니다.
- 파싱 대상 메시지에 유효하지 않은 JSON이나 스키마에 맞지 않는 텍스트가 있으면 여전히 유효성 검사 오류가 발생합니다. 누락된 phase를 텍스트나 모델 이름으로 추론하지 않습니다.

`output_text`는 계속해서 commentary를 포함한 모든 출력 텍스트를 이어 붙입니다. 구조화된 결과에는 `output_parsed`를 사용하고, 메시지를 재생할 때는 phase가 보존되도록 `output`을 유지하세요.

대화 도중 출력 스키마가 바뀌면 `client.responses.parse()`에 `parse_as`를 전달해 로컬 출력 타입을 선택하세요. 예를 들어 이전 턴에서 `DetailedAnswer`로 전환했다면 다음과 같이 이어서 호출합니다.

```py
response = client.responses.parse(
    model=model,
    previous_response_id=previous.id,
    input="Explain the evidence.",
    parse_as=DetailedAnswer,
)
```

SDK는 답변을 `DetailedAnswer`로 파싱합니다. 요청은 이전 턴의 출력 형식을 상속합니다. `text_format=ShortAnswer`도 함께 전달하면 요청은 해당 클래스의 스키마를 최상위 형식으로 보냅니다. 이전 턴에서 형식을 재설정했다면 `parse_as=None`을 전달해 파싱하지 않은 텍스트를 읽으세요. 형식 갱신을 `input`에 직접 전달할 수도 있습니다. 예를 들어 `detailed_format`이라는 JSON 스키마 형식이 있다면 다음과 같습니다.

```py
response = client.responses.parse(
    model=model,
    input=[
        {"type": "configuration_update", "text": {"format": detailed_format}},
        {"role": "user", "content": "Explain the evidence."},
    ],
    parse_as=DetailedAnswer,
)
```

일반 텍스트로 되돌리려면 갱신의 format으로 `{"type": "text"}`를 보내세요. 추론만 바꾸는 갱신은 활성 형식을 유지합니다. 조회한 구성 항목에는 입력에서 제공한 경우 `item.text.format`이 포함됩니다.

## 함수 도구 호출 자동 파싱하기

`.parse()` 메서드는 다음의 경우 `function` 도구 호출도 자동으로 파싱합니다.

- `openai.pydantic_function_tool()` 도우미 메서드를 사용하는 경우
- 도구 스키마에 `"strict": True`를 표시한 경우

예를 들면 다음과 같습니다.

```py
from enum import Enum
from typing import List, Union
from pydantic import BaseModel
import openai


class Table(str, Enum):
    orders = "orders"
    customers = "customers"
    products = "products"


class Column(str, Enum):
    id = "id"
    status = "status"
    expected_delivery_date = "expected_delivery_date"
    delivered_at = "delivered_at"
    shipped_at = "shipped_at"
    ordered_at = "ordered_at"
    canceled_at = "canceled_at"


class Operator(str, Enum):
    eq = "="
    gt = ">"
    lt = "<"
    le = "<="
    ge = ">="
    ne = "!="


class OrderBy(str, Enum):
    asc = "asc"
    desc = "desc"


class DynamicValue(BaseModel):
    column_name: str


class Condition(BaseModel):
    column: str
    operator: Operator
    value: Union[str, int, DynamicValue]


class Query(BaseModel):
    table_name: Table
    columns: List[Column]
    conditions: List[Condition]
    order_by: OrderBy


client = openai.OpenAI()
completion = client.chat.completions.parse(
    model="gpt-6-luna",
    reasoning_effort="none",
    messages=[
        {
            "role": "system",
            "content": "You are a helpful assistant. The current date is August 6, 2024. You help users query for the data they are looking for by calling the query function.",
        },
        {
            "role": "user",
            "content": "look up all my orders in may of last year that were fulfilled but not delivered on time",
        },
    ],
    tools=[
        openai.pydantic_function_tool(Query),
    ],
    tool_choice="required",
)

tool_call = (completion.choices[0].message.tool_calls or [])[0]
print(tool_call.function)
assert isinstance(tool_call.function.parsed_arguments, Query)
print(tool_call.function.parsed_arguments.table_name)
```

### `.create()`와의 차이점

`chat.completions.parse()` 메서드는 `chat.completions.create()`에는 없는 몇 가지 추가 사용 제한이 있습니다.

- 완성이 `length` 또는 `content_filter`로 설정된 `finish_reason`으로 끝나면 `LengthFinishReasonError` / `ContentFilterFinishReasonError` 오류가 발생합니다.
- strict 함수 도구만 전달할 수 있습니다. 예: `{'type': 'function', 'function': {..., 'strict': True}}`

# 스트리밍 도우미

Responses API는 [스트리밍 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/responses/streaming.py)를 참고하세요. Chat Completions는 아래의 [스트리밍 도우미](#chat-completions-api)를 참고하세요.

## Chat Completions API

SDK는 `.chat.completions.create(stream=True)` 스트림을 감싼 `.chat.completions.stream()` 메서드를 제공합니다. 이 메서드는 더 세분화된 이벤트 API와 각 델타의 자동 누적 기능을 제공합니다.

앞에서 설명한 모든 [파싱 도우미](#structured-outputs-parsing-helpers)도 지원합니다.

`.create(stream=True)`와 달리 `.stream()` 메서드는 응답이 실수로 누수되는 것을 막기 위해 컨텍스트 관리자 안에서 사용해야 합니다.

```py
from openai import AsyncOpenAI

client = AsyncOpenAI()

async with client.chat.completions.stream(
    model="gpt-6.2-sol",
    messages=[...],
) as stream:
    async for event in stream:
        if event.type == "content.delta":
            print(event.delta, flush=True, end="")
```

컨텍스트 관리자에 들어가면 `ChatCompletionStream` / `AsyncChatCompletionStream` 인스턴스가 반환됩니다. 이 인스턴스는 `.create(stream=True)`와 마찬가지로 동기 클라이언트에서는 이터레이터이고 비동기 클라이언트에서는 비동기 이터레이터입니다. 이터레이터가 내보내는 이벤트의 전체 목록은 [아래](#chat-completions-events)에 정리되어 있습니다.

컨텍스트 관리자를 빠져나오면 응답은 닫히지만, `stream` 인스턴스는 컨텍스트 관리자 밖에서도 계속 사용할 수 있습니다.

### Chat Completions 이벤트

이 이벤트들을 사용하면 채팅 완성 생성의 진행 상황을 추적하고, 부분 결과에 접근하고, 스트림의 여러 측면을 따로 처리할 수 있습니다.

다음은 받을 수 있는 이벤트 타입의 목록입니다.

#### ChunkEvent

API에서 받은 모든 청크마다 발생합니다.

- `type`: `"chunk"`
- `chunk`: API에서 받은 원시 `ChatCompletionChunk` 객체
- `snapshot`: 채팅 완성의 현재 누적 상태

#### ContentDeltaEvent

새로운 내용을 담은 모든 청크마다 발생합니다.

- `type`: `"content.delta"`
- `delta`: 이 청크에서 받은 새 내용 문자열
- `snapshot`: 지금까지 누적된 내용
- `parsed`: 부분적으로 파싱된 내용(해당하는 경우)

#### ContentDoneEvent

내용 생성이 완료되면 발생합니다. 선택지가 여러 개이면 여러 번 발생할 수 있습니다.

- `type`: `"content.done"`
- `content`: 생성된 전체 내용
- `parsed`: 완전히 파싱된 내용(해당하는 경우)

#### RefusalDeltaEvent

청크에 내용 거부의 일부가 들어 있으면 발생합니다.

- `type`: `"refusal.delta"`
- `delta`: 이 청크에서 받은 새 거부 내용 문자열
- `snapshot`: 지금까지 누적된 거부 내용 문자열

#### RefusalDoneEvent

거부 내용이 완료되면 발생합니다.

- `type`: `"refusal.done"`
- `refusal`: 전체 거부 내용

#### FunctionToolCallArgumentsDeltaEvent

청크에 함수 도구 호출 인수의 일부가 들어 있으면 발생합니다.

- `type`: `"tool_calls.function.arguments.delta"`
- `name`: 호출되는 함수의 이름
- `index`: 도구 호출의 인덱스
- `arguments`: 누적된 인수의 원시 JSON 문자열
- `parsed_arguments`: 부분적으로 파싱된 인수 객체
- `arguments_delta`: 이 청크에서 받은 새 JSON 문자열 조각

#### FunctionToolCallArgumentsDoneEvent

함수 도구 호출의 인수가 완료되면 발생합니다.

- `type`: `"tool_calls.function.arguments.done"`
- `name`: 호출되는 함수의 이름
- `index`: 도구 호출의 인덱스
- `arguments`: 인수의 전체 원시 JSON 문자열
- `parsed_arguments`: 완전히 파싱된 인수 객체. `openai.pydantic_function_tool()`을 사용했다면 지정한 모델의 인스턴스입니다.

#### LogprobsContentDeltaEvent

청크에 새 내용의 [로그 확률](https://cookbook.openai.com/examples/using_logprobs)이 들어 있으면 발생합니다.

- `type`: `"logprobs.content.delta"`
- `content`: 이 청크에서 받은 새 로그 확률의 리스트
- `snapshot`: 지금까지 누적된 로그 확률의 리스트

#### LogprobsContentDoneEvent

내용의 모든 [로그 확률](https://cookbook.openai.com/examples/using_logprobs)을 받으면 발생합니다.

- `type`: `"logprobs.content.done"`
- `content`: 내용에 대한 토큰 로그 확률의 전체 리스트

#### LogprobsRefusalDeltaEvent

청크에 새 거부 [로그 확률](https://cookbook.openai.com/examples/using_logprobs)이 들어 있으면 발생합니다.

- `type`: `"logprobs.refusal.delta"`
- `refusal`: 이 청크에서 받은 새 로그 확률의 리스트
- `snapshot`: 지금까지 누적된 로그 확률의 리스트

#### LogprobsRefusalDoneEvent

거부의 모든 [로그 확률](https://cookbook.openai.com/examples/using_logprobs)을 받으면 발생합니다.

- `type`: `"logprobs.refusal.done"`
- `refusal`: 거부에 대한 토큰 로그 확률의 전체 리스트

### Chat Completions 스트림 메서드

편의를 위해 스트림 클래스에 몇 가지 도우미 메서드가 추가로 제공됩니다.

**`.get_final_completion()`**

누적된 `ParsedChatCompletion` 객체를 반환합니다.

```py
async with client.chat.completions.stream(...) as stream:
    ...

completion = await stream.get_final_completion()
print(completion.choices[0].message)
```

**`.until_done()`**

스트림이 완료될 때까지 기다리려면 `.until_done()` 메서드를 사용하면 됩니다.

```py
async with client.chat.completions.stream(...) as stream:
    await stream.until_done()
    # stream is now finished
```

## Assistant 스트리밍 API

Assistants API는 2026년 8월 26일에 종료되었습니다. 스레드와 실행(run)에서 Responses와 Conversations로 옮기려면 [Assistants 마이그레이션 안내](https://developers.openai.com/api/docs/assistants/migration)를 따르세요. [스트리밍 예제](https://github.com/openai/openai-python/blob/v3.76.1/examples/responses/streaming.py)는 최종 결과를 사용하기 전에 오류와 불완전한 응답을 처리하는 방법을 보여 줍니다.

# 폴링 도우미

벡터 저장소에 파일을 추가하는 작업은 비동기로 이루어집니다. 다음 메서드들은 처리가 종료 상태에 도달할 때까지 폴링합니다. 벡터 저장소를 사용하기 전에 반환된 상태를 확인하고, 배치의 경우 실패한 파일 수도 확인하세요.

- `client.vector_stores.files.upload_and_poll()`
- `client.vector_stores.files.create_and_poll()`
- `client.vector_stores.file_batches.create_and_poll()`
- `client.vector_stores.file_batches.upload_and_poll()`

확인 간격을 설정하려면 `poll_interval_ms`를 사용하세요.

# 베타 Agents 세션 접근 프로그램

명시적 선택을 읽으려면 `session_cyber_access_program`을 사용하세요. 세션이 모델 기본값을 사용하면 `None`을 반환합니다. 서버가 `access_programs`를 보내면 원래 응답 딕셔너리도 계속 사용할 수 있습니다.

```python
from openai.lib.beta.agents import session_cyber_access_program

session = client.beta.agents.sessions.retrieve(SESSION_ID)
program = session_cyber_access_program(session)
```

프로그램을 선택하려면 `sessions.create()`나 `sessions.update()`에 `access_programs={"cyber": "standard"}`를 전달하세요. 업데이트할 때 현재 선택을 유지하려면 `access_programs`를 생략하세요. 모델 기본값으로 되돌리려면 `None` 또는 `{"cyber": None}`을 전달하세요.

# 베타 Agents 턴 결과

스트리밍 세션 생성과 단일 턴 세션 도우미는 모두 최종 답변을 수집할 수 있습니다. `get_final_result()`를 직접 호출하거나, 진행 상황을 표시하려면 순회하기 전에 `with_result_collection()`을 활성화하세요. 등록된 도구 핸들러는 두 스트림이 소진되는 동안 실행됩니다.

```python
with client.beta.agents.sessions.create(
    agent={"model": MODEL},
    environment={"type": "none"},
    input="Explain this policy.",
    stream=True,
) as stream:
    result = stream.get_final_result()

print(result.output_text)

with client.beta.agents.sessions.stream(
    result.session_id,
    input="Give me an example.",
    tool_handlers=handlers,
).with_result_collection() as stream:
    for event in stream:
        show_progress(event)
    followup = stream.get_final_result()

print(followup.output_text)
```

`AsyncOpenAI`에서는 생성을 await하고, `async with` / `async for`를 사용하고, `get_final_result()`를 await하세요. 결과는 `output_text`, `turn`, 최종 `messages`, `session_id`, `turn_id`를 제공합니다. 완전하고 성공적인 답변을 확정할 수 없으면 수집 과정에서 `AgentTurnResultError`가 발생합니다.

## 지연 로딩되는 타입 지정 Responses 도구

`responses.parse()`와 `responses.stream()` 모두에서 Pydantic 인수 파싱을 유지하는 평면적인 Responses 정의를 만들려면 `openai.pydantic_responses_function_tool()`을 사용하세요. 호스팅된 도구 검색과 함께 지연 로딩을 활성화합니다.

```python
tool = openai.pydantic_responses_function_tool(LookupItem, defer_loading=True)
response = client.responses.parse(
    model=MODEL,
    input="Find catalog item A123.",
    tools=[{"type": "tool_search"}, tool],
)
for item in response.output:
    if item.type == "function_call":
        arguments = item.parsed_arguments  # LookupItem
```

기존 `pydantic_function_tool()`은 Chat Completions와 그 Responses 호환 경로에서 계속 사용할 수 있습니다. 도구 검색 구성은 API가 검증합니다.

## 타입 지정 베타 Agents 도구

어노테이션이 지정된 함수나 바인딩된 메서드를 한 번 바인딩한 다음, 그 정의와 로컬 핸들러를 재사용하세요.

```py
from openai.lib.beta.agents import function_tool


@function_tool(name="lookup_item", description="Look up a catalog item.")
def lookup(item_id: str) -> dict[str, str]:
    return {"item_id": item_id, "name": "Notebook"}


with client.beta.agents.sessions.create(
    agent={"model": MODEL, "tools": [lookup.definition]},
    environment={"type": "none"},
    input="Find catalog item A123.",
    stream=True,
    tool_handlers={lookup.name: lookup},
) as stream:
    print(stream.get_final_result().output_text)
```

이미 Pydantic 인수 모델이 있다면 명시적 바인딩을 사용하세요.

```py
from pydantic import BaseModel
from openai.lib.beta.agents import pydantic_function_tool


class LookupArguments(BaseModel):
    item_id: str


lookup = pydantic_function_tool(
    LookupArguments,
    name="lookup_item",
    handler=catalog.lookup,
)
# catalog.lookup receives a validated LookupArguments instance.
```

콜백은 해당 호출 이벤트가 전달된 뒤에 실행됩니다. `AsyncOpenAI`에서는 비동기 콜백도 사용할 수 있습니다. 같은 `tool_handlers` 매핑을 후속 턴의 `sessions.stream()`에도 사용할 수 있습니다. 생성에는 `stream=True`가 필요합니다. 기존 딕셔너리 핸들러도 계속 동작합니다.

호스팅된 도구 검색의 경우 Agents 데코레이터, `pydantic_function_tool()`, 또는 `FunctionTool` 생성자에 `defer_loading=True`를 설정하세요. 같은 핸들러를 평소처럼 등록합니다.

```python
@function_tool(defer_loading=True)
def lookup_item(item_id: str) -> str:
    """Look up a catalog item."""
    return catalog.lookup(item_id)


tools = [{"type": "tool_search"}, lookup_item.definition]
handlers = {lookup_item.name: lookup_item}
```

### 로컬 도구 실패 관찰하기

인수 검증, 핸들러 실행, 출력 직렬화의 실패를 로그로 남기거나 모니터링하려면 `on_tool_error`를 사용하세요. 콜백은 `openai.lib.beta.agents`의 `AgentToolError`를 받으며, 그 원래 예외는 로컬에만 남습니다. 모델은 여전히 일반적인 도구 실패를 받고, SDK는 자동으로 로그를 남기지 않습니다. 예외 메시지와 트레이스백에는 민감한 데이터가 들어 있을 수 있으므로 로그로 남기기 전에 애플리케이션의 비식별화 정책을 적용하세요.

```python
def report_tool_error(failure):
    logger.error(
        "Tool %s failed during %s (call %s)",
        failure.tool_name,
        failure.stage,
        failure.call_id,
    )


with client.beta.agents.sessions.stream(
    SESSION_ID,
    input="Find catalog item A123.",
    tool_handlers=handlers,
    on_tool_error=report_tool_error,
) as stream:
    stream.until_done()
```

`AsyncOpenAI`는 비동기 관찰자도 받습니다. 원래 도구 실패를 계속 제출할 수 있도록 일반적인 관찰자 예외는 무시되지만, 취소는 억제되지 않습니다. 제출 오류는 이 콜백을 호출하지 않고 정상적으로 전파됩니다.

### 타입 지정 Agents 출력(베타)

Pydantic 모델(또는 Pydantic v2 dataclass)을 전달하면 Agents 출력 스키마를 생성하고 완료된 답변을 파싱합니다. 스키마는 Responses와 같은 정규화를 사용합니다. 어떤 스키마 기능을 지원하는지는 API가 검증합니다.

```python
from pydantic import BaseModel


class Report(BaseModel):
    summary: str
    findings: list[str]


with client.beta.agents.sessions.create(
    agent={"model": MODEL},
    environment={"type": "none"},
    input="Summarize the findings.",
    stream=True,
    output_type=Report,
) as stream:
    result = stream.get_final_result()
print(result.output_parsed)
```

이미 해당 스키마로 구성된 세션에는 `sessions.stream(session_id, input="Update the report.", output_type=Report)`를 사용하세요. 이는 로컬 파서만 선택하며 세션의 스키마를 변경하지 않습니다. `output_parsed`는 파싱된 첫 번째 최종 텍스트 파트를 제공하며, 모든 최종 텍스트 파트가 검증됩니다. `result.parse(Report)`는 기존 원시 결과를 파싱합니다. 검증에 실패하면 `AgentOutputParseError.result`가 완료된 원시 답변을 유지합니다. `AsyncOpenAI`에서는 생성과 결과 getter를 await하고 `async with`를 사용하세요.

### 파일을 준비하고 턴 아티팩트 다운로드하기

```python
from pathlib import Path

prepared = client.beta.agents.environments.files.prepare(
    {
        "/workspace/source.pdf": Path("source.pdf"),
    }
)
session = client.beta.agents.sessions.create(
    agent={"model": MODEL},
    environment={"type": "openai_hosted", "files": prepared.files},
)
with client.beta.agents.sessions.stream(
    session.id, input="Read source.pdf and write /workspace/outputs/report.md."
) as stream:
    result = stream.get_final_result()

artifacts = client.beta.agents.sessions.artifacts.for_result(result)

# Read in memory, or stream to an application-owned local path.
report_bytes = artifacts.content("/workspace/outputs/report.md").content
artifact = artifacts.download("/workspace/outputs/report.md", to=Path("downloaded-report.md"))
```

선택한 디렉터리의 스냅샷에는 `prepare_directory("docs", destination="/workspace/docs", include=["**/*.md"])`를 사용하고, 기존 환경에 파일을 준비하려면 `files.upload(environment_id, file=Path(...), path="/workspace/source.pdf")`를 사용하세요. 디렉터리 선택은 읽을 수 없는 디렉터리를 건너뛰는 것을 포함해 `Path.glob`의 의미를 따릅니다. 업로드한 파일은 계속 호출자의 소유입니다. 삭제할 준비가 되면 일반 Files API에서 `prepared.uploaded_file_ids`를 사용하세요. 준비 오류는 `error.prepared`를 통해 일부만 완료된 업로드를 제공합니다. 여러 업로드로 이루어진 배치는 하나의 명시적 `Idempotency-Key`를 공유할 수 없습니다.

로컬 경로와 디렉터리 업로드는 애플리케이션이 소유한 정적 파일과 안정적인 디렉터리를 위한 것입니다. 신뢰할 수 없는 경로 선택이나 적대적인 로컬 파일 시스템 쓰기 작업을 샌드박스로 격리하지는 않습니다. `AsyncOpenAI`에서는 준비, 스테이징, 아티팩트 다운로드를 await하세요.
