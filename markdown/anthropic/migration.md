<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/MIGRATION.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마이그레이션 안내

SDK 버전 2로 업그레이드하려면 Claude API 문서의 [마이그레이션 안내](https://platform.claude.com/docs/en/api/migration-2026-10-21#python)를 따르세요.

이 파일의 나머지 부분은 그 이전의 `0.x`에서 v1로의 업그레이드를 다룹니다.

# v1로 마이그레이션하기

- [업그레이드](#upgrading)
- [환경 요구 사항](#environment-requirements)
- [SDK는 `httpx2`를 기반으로 합니다](#the-sdk-is-built-on-httpx2)
- [`.with_raw_response`가 새 응답 클래스를 반환합니다](#with_raw_response-returns-the-new-response-classes)
- [제거됨: 레거시 Text Completions API](#removed-the-legacy-text-completions-api)
- [제거됨: 사용 중단된 요청 매개변수](#removed-deprecated-request-parameters)
- [제거됨: 사용 중단된 타입 별칭과 내보내기](#removed-deprecated-type-aliases-and-exports)
- [제거됨: 사용 중단된 도우미 인수와 동작](#removed-deprecated-helper-arguments-and-behaviour)
- [헤더 이름은 대소문자를 구분하지 않고 일치시킵니다](#header-names-are-matched-case-insensitively)
- [bytes 헤더 값은 더 이상 동작하지 않습니다](#bytes-header-values-no-longer-work)
- [Bedrock: 이제 리전이 필수입니다](#bedrock-a-region-is-now-required)
- [Bedrock: 알 수 없는 스트리밍 이벤트를 건너뜁니다](#bedrock-unknown-streaming-events-are-skipped)
- [빠른 참조](#quick-reference)

## 업그레이드

```sh
pip install --upgrade "anthropic>=1,<2"
```

Claude Code를 사용한다면 이 안내서의 나머지를 처리하는 가장 빠른 방법은 Claude Code가 편집하도록 맡기는 것입니다. 프로젝트에서 `/claude-api upgrade python`을 실행하고 diff를 검토하세요.

타입 검사기(`pyright` / `mypy`)는 업그레이드 후 아래 내용 거의 전부를 오류로 표시하므로, 평소에 실행하지 않더라도 좋은 체크리스트가 됩니다.

## 환경 요구 사항

지원하는 최소 Python 버전이 3.9에서 3.10으로 올라갔습니다.

환경의 다른 부분은 바꿀 필요가 없습니다. 특히 Pydantic v1과 v2는 모두 계속 지원됩니다.

## SDK는 `httpx2`를 기반으로 합니다

SDK의 HTTP 계층이 더 이상 활발히 유지 관리되지 않는 `httpx`에서, Pydantic 팀이 유지 관리하는 API 호환 포크인 [`httpx2`](https://github.com/pydantic/httpx2)로 옮겨졌습니다.

`httpx2`는 같은 클래스와 같은 동작을 가지고 보안 수정이 포함된, `httpx`를 그대로 이어받은 대체품입니다. 이 변경은 SDK에 `httpx` 객체를 **넘기거나** SDK에서 **돌려받은** 객체를 살펴보는 코드에만 영향을 줍니다.

일반 값(`timeout=30.0`, `max_retries=3`, …)만 전달한다면 _아마_ 할 일이 없을 것입니다. 예외는 코드가 아니라 `httpx` 자체에 연결되는 도구, 즉 추적/APM 계측과 HTTP 모킹 라이브러리입니다. 이들은 계속 동작하지만 `httpx2`를 가리키도록 바꿀 때까지 SDK의 요청을 아무 경고 없이 보지 못하게 됩니다. 아래의 [추적, 계측, 모킹 라이브러리](#tracing-instrumentation-and-mocking-libraries)를 참고하세요.

### 사용자 지정 HTTP 클라이언트, 전송 계층, 타임아웃, 한도

`httpx`로 생성해 클라이언트에 전달하던 것은 이제 모두 `httpx2`에서 가져와야 합니다. 가장 간단한 수정 방법은 임포트에 별칭을 지정하는 것입니다. SDK가 자체적으로 다시 내보내는 이름(`anthropic.Timeout`, `anthropic.DefaultHttpxClient`, `anthropic.DefaultAsyncHttpxClient`, `anthropic.DefaultAioHttpClient`)은 이미 `httpx2`를 가리키며 변경 없이 계속 동작합니다.

```python
# Before
import httpx
from anthropic import Anthropic, DefaultHttpxClient

client = Anthropic(
    timeout=httpx.Timeout(60.0, connect=5.0),
    http_client=DefaultHttpxClient(
        proxy="http://my.proxy.example",
        transport=httpx.HTTPTransport(local_address="0.0.0.0"),
    ),
)

# After
import httpx2 as httpx  # or `import httpx2` and rename the references
from anthropic import Anthropic, DefaultHttpxClient

client = Anthropic(
    timeout=httpx.Timeout(60.0, connect=5.0),
    http_client=DefaultHttpxClient(
        proxy="http://my.proxy.example",
        transport=httpx.HTTPTransport(local_address="0.0.0.0"),
    ),
)
```

이전 패키지의 `httpx.Client` / `httpx.AsyncClient`를 `http_client=`로 전달하면 생성 시점에 `TypeError`가 발생하므로, 이 문제가 조용히 지나가는 일은 없습니다.

임포트를 편집하고 싶지 않거나, 애플리케이션의 다른 코드가 여전히 `httpx`를 임포트하면서 클라이언트, 전송 계층, 예외 타입을 SDK와 공유해야 한다면, 대신 시작할 때 `httpx2.alias_httpx()`를 한 번 호출하세요. 그러면 프로세스 전체에서 `import httpx`(및 `import httpcore`)가 `httpx2`(및 `httpcore2`)로 연결됩니다. 무엇이든 `httpx`를 임포트하기 전에 실행해야 하며(그렇지 않으면 `RuntimeError`가 발생합니다), 애플리케이션을 위한 기능입니다. 라이브러리가 사용자를 대신해 호출해서는 안 됩니다.

```python
# the very first lines of your entry point
import httpx2

httpx2.alias_httpx()

import httpx  # this is now the httpx2 module

assert httpx.Client is httpx2.Client
```

### 응답 객체와 오류 객체

SDK가 반환하는 객체는 이제 `httpx2` 타입입니다. `APIStatusError.response`, `APIConnectionError.request`, 원시 응답의 `response.http_response` / `.headers` / `.url`, 그리고 사용자 지정 `http_client` 이벤트 훅이 받는 `response=` 인수가 여기에 해당합니다. 어트리뷰트는 이전과 완전히 같습니다. `httpx.Response` / `httpx.Request` / `httpx.Headers`를 지정하는 `isinstance` 검사와 타입 어노테이션만 `httpx2`로 바꾸면 됩니다.

```python
# Before
def log_failure(err: anthropic.APIStatusError) -> None:
    response: httpx.Response = err.response
    print(response.status_code, response.headers.get("request-id"))


# After
def log_failure(err: anthropic.APIStatusError) -> None:
    response: httpx2.Response = err.response
    print(response.status_code, response.headers.get("request-id"))
```

### `aiohttp` 지원

`pip install anthropic[aiohttp]`와 `http_client=DefaultAioHttpClient()`는 이전과 같이 동작합니다. 다만 `httpx_aiohttp` 패키지가 이제 SDK 안에 포함되므로 `aiohttp` extra는 더 이상 이를 설치하지 않습니다.

### 추적, 계측, 모킹 라이브러리

`httpx`를 패치해 HTTP 트래픽을 관찰하거나 대체하는 라이브러리(예: OpenTelemetry의 `HTTPXClientInstrumentor`, Sentry의 `httpx` 통합, [`respx`](https://lundberg.github.io/respx/), `pytest-httpx`, `vcrpy`)는 SDK가 더 이상 사용하지 않는 `httpx` 패키지를 패치합니다. 이 라이브러리들은 조용히 실패할 수 있어 실패 지점을 찾기 어렵습니다. 다른 어떤 것이든 `httpx`를 임포트하기 전에 `httpx2.alias_httpx()`를 실행하면 한꺼번에 해결할 수 있습니다.

애플리케이션에서는 위와 같이 진입점의 맨 위에서 호출하세요. pytest에서는 `respx` / `pytest-httpx`와 테스트 모듈이 임포트되기 전에 이를 실행하는 가장 간섭이 적은 방법이 조기 플러그인입니다.

```python
# tests/_alias_httpx.py
import httpx2

httpx2.alias_httpx()  # makes `import httpx` / `import httpcore` resolve to httpx2 / httpcore2
```

```toml
# pyproject.toml
[tool.pytest.ini_options]
addopts = "-p tests._alias_httpx"
pythonpath = ["."]
```

### 이전 `httpx` 재내보내기 제거

최상위의 `anthropic.Transport`와 `anthropic.ProxiesTypes` 내보내기는 사용되지 않는 `httpx` 타입의 별칭이었으며 제거되었습니다. `httpx2.BaseTransport`, `httpx2.AsyncBaseTransport`, `httpx2.Proxy`(또는 프록시 URL 문자열)를 직접 사용하세요.

## `.with_raw_response`가 새 응답 클래스를 반환합니다

`.with_raw_response`는 동기 클라이언트와 비동기 클라이언트 모두에서 `LegacyAPIResponse` 클래스를 반환했습니다. 이제는 `.with_streaming_response`가 이미 사용하던 것과 같은 `APIResponse` / `AsyncAPIResponse` 클래스를 반환합니다. 두 가지가 바뀝니다.

**비동기 클라이언트에서 응답 읽기가 이제 비동기입니다.** `AsyncAPIResponse`에서 `parse()`, `read()`, `text()`, `json()`은 코루틴입니다.

```python
# Before
response = await client.messages.with_raw_response.create(...)
print(response.headers["request-id"])
message = response.parse()

# After
response = await client.messages.with_raw_response.create(...)
print(response.headers["request-id"])  # metadata is still plain attribute access
message = await response.parse()
```

**`.text`와 `.content`가 메서드가 되었습니다.** 이는 동기 클라이언트에도 적용됩니다. 새 클래스는 `json()`과 `iter_bytes()` / `iter_text()` / `iter_lines()` 이터레이터도 직접 제공합니다. 이전에는 이를 위해 하부의 `response.http_response`를 사용해야 했습니다.

| `LegacyAPIResponse` (이전)                                                                      | `APIResponse` (동기, 이후)                                | `AsyncAPIResponse` (비동기, 이후)             |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------- |
| `response.parse()`                                                                                | `response.parse()`                                         | `await response.parse()`                      |
| `response.text`                                                                                   | `response.text()`                                          | `await response.text()`                       |
| `response.content`                                                                                | `response.read()`                                          | `await response.read()`                       |
| — (다음만 가능: `response.http_response.json()`)                                                          | `response.json()`                                          | `await response.json()`                       |
| — (다음만 가능: `response.http_response.iter_bytes()` …)                                                  | `response.iter_bytes()` / `.iter_text()` / `.iter_lines()` | `async for chunk in response.iter_bytes():` … |
| `.headers`, `.status_code`, `.url`, `.request_id`, `.retries_taken`, `.http_response`, `.elapsed` | 변경 없음                                                  | 변경 없음                                     |

## 제거됨: 레거시 Text Completions API

`client.completions.create()`(`/v1/complete` 엔드포인트), 그 타입(`Completion`, `CompletionCreateParams`), 그리고 `anthropic.HUMAN_PROMPT` / `anthropic.AI_PROMPT` 프롬프트 상수가 제거되었습니다. 현재 모든 모델은 2023년부터 권장 인터페이스였던 Messages API를 통해 제공됩니다. 아직 레거시 엔드포인트를 호출하는 코드가 있다면 [Messages API 사용하기](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)를 참고하세요.

## 제거됨: 사용 중단된 요청 매개변수

이 매개변수들은 API에서 사용 중단되었으며 생성된 메서드에서 더 이상 받지 않습니다(전달하면 `TypeError`가 발생하고 타입 검사기가 표시합니다). `messages.batches.create()`의 요청별 `params`에서도 제거되었는데, 여기서는 타입 검사기가 키를 표시하지만 SDK는 런타임에 여전히 이를 전달합니다.

| 메서드 | 제거된 매개변수 | 대신 사용할 것 |
| --- | --- | --- |
| `messages.create()`, `messages.stream()`, `messages.parse()`와 이에 대응하는 `beta.messages` 메서드, `beta.messages.tool_runner()`, `messages.batches.create()`의 요청별 `params` | `temperature`, `top_p`, `top_k` | 제거하세요. 현재 모델은 이 샘플링 매개변수를 사용하지 않습니다. 아직 사용하는 이전 모델에는 `extra_body`로 전달하세요(아래 참고). |
| `beta.messages.create()`, `beta.messages.count_tokens()`, 배치 요청 매개변수 | `output_format` | `output_config={"format": {...}}`. [구조화된 출력](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)을 참고하세요. `parse()` / `stream()` / `count_tokens()` / `tool_runner()` **도우미**의 `output_format=MyModel` 인수는 여전히 타입을 받습니다. 이 도우미들도 더 이상 거기에 스키마 딕셔너리를 받지 않습니다. |

```python
# Before
client.beta.messages.create(
    ...,
    temperature=0.2,
    output_format={"type": "json_schema", "schema": Order.model_json_schema()},
)

# After
client.beta.messages.create(
    ...,
    output_config={"format": {"type": "json_schema", "schema": Order.model_json_schema()}},
)
# or let the helper build the schema and parse the result:
client.beta.messages.parse(..., output_format=Order)
```

샘플링 매개변수는 메서드 시그니처에서만 없어졌을 뿐 API에서 없어진 것은 아닙니다. 이 변경 이전의 모델은 여전히 이를 따릅니다. 그런 모델에 고정되어 있고 샘플링 설정이 정말 필요하다면, 요청 JSON에 그대로 병합되는 `extra_body`로 전달하세요(`messages.batches.create()`에서는 요청의 `params` 딕셔너리에 키를 바로 넣으세요).

```python
# Before
client.messages.create(..., model="claude-sonnet-4-6", temperature=0.2)

# After
client.messages.create(..., model="claude-sonnet-4-6", extra_body={"temperature": 0.2})
```

`messages.parse()` / `stream()` / `count_tokens()`와 `beta.messages.parse()` / `stream()` / `tool_runner()`의 `output_format=` 인수는 이제 **타입**만 받습니다. `messages.stream()`, `messages.count_tokens()`, `beta.messages.stream()`은 이전에 원시 스키마 딕셔너리도 받아 `output_config.format`으로 전달했지만, 이제 이 형식은 `TypeError`를 발생시킵니다. 스키마 딕셔너리는 `output_config`로 전달하고 `output_format=`은 클래스에만 사용하세요. 이제 클래스 형식만 받으므로, `beta.messages.parse()` / `stream()` / `tool_runner()`가 클래스 형식에 대해 내보내던 `DeprecationWarning`은 없어졌습니다.

```python
# Before
client.messages.count_tokens(..., output_format={"type": "json_schema", "schema": {...}})
client.messages.count_tokens(..., output_format=Order)

# After
client.messages.count_tokens(..., output_config={"format": {"type": "json_schema", "schema": {...}}})
client.messages.count_tokens(..., output_format=Order)  # unchanged
```

## 제거됨: 사용 중단된 타입 별칭과 내보내기

| 제거됨 | 대체 |
| --- | --- |
| `anthropic.types.beta.BetaBase64PDFBlockParam` | `anthropic.types.beta.BetaRequestDocumentBlockParam` |
| `anthropic.Transport`, `anthropic.ProxiesTypes`(및 `anthropic._types.AsyncTransport` / `ProxiesDict`) | `httpx2.BaseTransport`, `httpx2.Proxy`(`httpx2.AsyncBaseTransport`) |
| `anthropic.HUMAN_PROMPT`, `anthropic.AI_PROMPT` | 없음. [Text Completions 절](#removed-the-legacy-text-completions-api)을 참고하세요. |
| `anthropic.lib.tools.agent_toolset.READ_MAX_BYTES` | `anthropic.lib.tools.agent_toolset.DEFAULT_MAX_FILE_BYTES` |

## 제거됨: 사용 중단된 도우미 인수와 동작

### `messages.parse(stream=True)`

`parse()`는 항상 비스트리밍 요청을 수행합니다. `stream` 인수는 동작한 적이 없으며 `messages.parse()` / `beta.messages.parse()`에서 제거되었습니다. 같은 구조화된 출력 타입을 지원하는 스트리밍 도우미를 사용하세요.

```python
# Before (which would crash)
client.messages.parse(..., output_format=Order, stream=True)

# After
with client.messages.stream(..., output_format=Order) as stream:
    for event in stream:
        ...
    order = stream.get_final_message().parsed_output
```

### `tool_runner(compaction_control=...)`

도구 러너의 클라이언트 측 압축(`compaction_control=` 인수와 `CompactionControl` 딕셔너리)이 제거되고 서버 측 압축으로 대체되었습니다. 서버 측 압축은 클라이언트가 추가로 왕복하지 않고 API 안에서 대화를 요약합니다.

```python
# Before
runner = client.beta.messages.tool_runner(
    ...,
    compaction_control={"enabled": True, "context_token_threshold": 100_000},
)

# After
runner = client.beta.messages.tool_runner(
    ...,
    betas=["compact-2026-01-12"],
    context_management={
        "edits": [
            {"type": "compact_20260112", "trigger": {"type": "input_tokens", "value": 100_000}}
        ]
    },
)
```

트리거 임계값은 50,000토큰 이상이어야 합니다. 다른 옵션(`pause_after_compaction`, 사용자 지정 `instructions`)은 [압축](https://platform.claude.com/docs/en/build-with-claude/compaction)을 참고하세요.

### `client.get/post/put/patch/delete`의 `body=`에 원시 바이트 전달

저수준 요청 메서드는 사용 중단 경고와 함께 `body=`에 `bytes`를 받았습니다. 이제 `body=`는 항상 JSON으로 직렬화되며, 원시 페이로드는 `content=`로 전달합니다(스트리밍 업로드를 위한 이터레이터도 받습니다).

```python
# Before
client.post("/v1/example", body=b"raw payload", cast_to=httpx.Response)

# After
client.post("/v1/example", content=b"raw payload", cast_to=httpx2.Response)
```

### 메시지 스트림에 대한 `isinstance(stream, anthropic.Stream)`

`MessageStream` / `AsyncMessageStream`(`client.messages.stream()`이 내주는 것)은 여러 릴리스 전부터 `Stream` / `AsyncStream`을 상속하지 않습니다. 호환용 심이 `DeprecationWarning`과 함께 `isinstance()` 검사를 계속 통과시켜 왔습니다. 이 심이 없어졌으므로 이제 그런 검사는 `False`를 반환합니다. 대신 구체적인 클래스를 확인하세요.

```python
# Before
from anthropic import Stream

if isinstance(obj, Stream):
    ...

# After
from anthropic.lib.streaming import MessageStream

if isinstance(obj, MessageStream):
    ...  # or `Stream` if you really mean a raw `create(stream=True)` stream
```

## 헤더 이름은 대소문자를 구분하지 않고 일치시킵니다

HTTP 헤더 이름은 대소문자를 구분하지 않으며, 이제 SDK도 헤더를 병합하는 모든 곳에서 그렇게 처리합니다. `default_headers`, `extra_headers`, `with_options(default_headers=...)`, `ANTHROPIC_CUSTOM_HEADERS` 환경 변수의 항목은 SDK가 직접 설정하는 헤더를 포함해 대소문자와 관계없이 이름이 같은 헤더와 함께 전송되는 대신 그 헤더를 대체합니다. `omit`도 같은 방식으로 헤더를 제거합니다.

```python
from anthropic import Anthropic, omit

client = Anthropic(default_headers={"USER-AGENT": "my-app/1.0"})
client.messages.create(..., extra_headers={"X-Stainless-Timeout": omit})

# Before: sent `User-Agent: Anthropic/Python ...` and `USER-AGENT: my-app/1.0`, and still sent `x-stainless-timeout`
# After:  sends `USER-AGENT: my-app/1.0` and no `x-stainless-timeout` header
```

한 이름의 두 가지 대소문자 표기가 헤더 두 줄을 만드는 동작에 의존했다면, 대신 쉼표로 이어 붙인 값 하나를 보내세요.

## `bytes` 헤더 값은 더 이상 동작하지 않습니다

이전에는 타입 어노테이션이 허용하지 않더라도 `bytes`를 헤더 값으로 전달할 수 있었지만, 이제는 오류가 발생합니다.

```python
# Before (worked despite the type error)
client.messages.create(..., extra_headers={"X-Signature": signature_bytes})

# After
client.messages.create(..., extra_headers={"X-Signature": signature_bytes.decode()})
```

## Bedrock: 이제 리전이 필수입니다

`AnthropicBedrock` / `AsyncAnthropicBedrock`은 AWS 리전을 찾을 수 없으면 경고를 로그로 남기고 조용히 `us-east-1`을 대신 사용했습니다. 이제는 대신 생성 시점에 `ValueError`가 발생합니다.

리전은 다음 순서로 확인합니다.

- `aws_region=` 인수
- `AWS_REGION` / `AWS_DEFAULT_REGION` 환경 변수
- 지정한 `aws_profile`에 대한 boto3 세션의 구성(이전에는 리전을 조회할 때 profile 인수가 무시되었습니다).

```python
# Before — implicitly us-east-1 if nothing was configured
client = AnthropicBedrock()

# After
client = AnthropicBedrock(aws_region="us-east-1")  # or export AWS_REGION / configure your profile
```

## Bedrock: 알 수 없는 스트리밍 이벤트를 건너뜁니다

이전에는 Bedrock API가 반환하는 모든 스트리밍 이벤트를 SDK가 내주었지만, 이제는 알 수 없는 이벤트를 건너뜁니다.

알려진 영향은 `amazon-bedrock-invocationMetrics` 이벤트뿐입니다.

이 이벤트를 사용하고 있었다면 이슈를 열어 알려 주세요.

## 빠른 참조

| 현재 상황 | 할 일 |
| --- | --- |
| Python 3.9 | Python 3.10 이상으로 업그레이드 |
| SDK에 전달하거나 SDK에서 받은 `import httpx` 객체 | `import httpx2 as httpx`(또는 이름 변경), 어노테이션은 `httpx.X` → `httpx2.X` |
| `respx` / `pytest-httpx` / `vcrpy`, 또는 OpenTelemetry / Sentry `httpx` 계측 | 무엇이든 `httpx`를 임포트하기 전에 `httpx2.alias_httpx()` 실행 |
| 요구 사항에 있는 `httpx_aiohttp` | 삭제. `anthropic[aiohttp]`로 충분함 |
| `await client.….with_raw_response.…()` 뒤의 `.parse()` / `.text` / `.content` | `await response.parse()` / `await response.text()` / `await response.read()` |
| 동기 `.with_raw_response` 뒤의 `.text` / `.content` | `response.text()` / `response.read()` |
| `client.completions.create()`, `HUMAN_PROMPT`, `AI_PROMPT` | `client.messages.create()`로 이전 |
| 메시지 메서드의 `temperature=` / `top_p=` / `top_k=` | 제거. 이전 모델에 아직 필요하면 `extra_body={"temperature": ...}` 사용 |
| 메시지 메서드나 도우미의 `output_format={...}`(스키마 딕셔너리) | `output_config={"format": {...}}`. 도우미는 클래스에 대해 `output_format=Model`을 유지 |
| `BetaBase64PDFBlockParam` | `BetaRequestDocumentBlockParam` |
| `anthropic.Transport` / `ProxiesTypes`(또는 `anthropic._types.AsyncTransport`) | `httpx2.BaseTransport` / `Proxy` / `AsyncBaseTransport` |
| `messages.parse(stream=True)` | `messages.stream(...)` |
| `tool_runner(compaction_control=...)` | 서버 측 `context_management` 압축 |
| `client.post(..., body=b"...")` | `content=b"..."` |
| 메시지 스트림을 의도한 `isinstance(x, Stream)` | `isinstance(x, MessageStream)` |
| `default_headers` / `extra_headers`에 걸쳐 한 헤더 이름의 두 가지 대소문자 표기 | 이제 나중 것이 앞의 것을 대체함. 둘 다 필요하면 값을 직접 이어 붙이기 |
| `bytes` 헤더 값 | `.decode()` 사용. 헤더 값은 `str`이어야 함 |
| 리전을 구성하지 않은 `AnthropicBedrock()` | `aws_region=`을 전달하거나 `AWS_REGION` 설정 |
| `agent_toolset.READ_MAX_BYTES` | `DEFAULT_MAX_FILE_BYTES` |
