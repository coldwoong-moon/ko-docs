<!-- 원문: https://docs.langchain.com/langsmith/log-llm-trace | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM 호출 기록하기

[LangChain](https://docs.langchain.com/oss/python/langchain/overview)이나 LangSmith의 [지원되는 통합](integrations.md) 밖에서 LLM을 직접 호출한다면, LangSmith가 토큰 수를 표시하고 비용을 계산하고 올바른 제공자와 모델로 [플레이그라운드](prompt-engineering-concepts.md#playground)에서 [실행](observability-concepts.md#runs)을 열 수 있도록 특정 메타데이터를 제공해야 합니다.

완전하게 동작하는 LLM 트레이스에는 네 가지 요건이 있습니다.

| 요건 | 할 일 | 가능해지는 기능 |
|---|---|---|
| 1. [`run_type="llm"`](run-data-format.md#run-types) 설정 | `@traceable`에 `run_type="llm"` 전달 | LLM 전용 표시, 토큰/비용 표시 |
| 2. 입력/출력 형식 맞추기 | OpenAI, Anthropic 또는 LangChain 메시지 형식 사용 | 구조화된 메시지 표시, 플레이그라운드 지원 |
| 3. `ls_provider`와 `ls_model_name` 설정 | 둘 다 `metadata`로 전달 | 비용 추적, 플레이그라운드 모델 선택 |
| 4. 토큰 수 제공 | 실행에 `usage_metadata` 설정 | 토큰 수와 비용 계산 |

!!! note

    LangChain OSS, [OpenAI 래퍼](trace-openai.md) 또는 [Anthropic 래퍼](trace-anthropic.md)를 사용한다면 이러한 세부 사항은 자동으로 처리됩니다.

    이 페이지의 예제는 `traceable` 데코레이터/래퍼(Python과 JS/TS에 권장하는 방법)를 사용합니다. [RunTree](annotate-code.md#use-the-runtree-api)나 [API](smith-api-ref.md)를 직접 사용하는 경우에도 같은 요건이 적용됩니다.

## 메시지 형식

사용자 지정 모델이나 사용자 지정 입력/출력 형식을 추적할 때는 LangChain 형식, OpenAI completions 형식, Anthropic messages 형식 중 하나를 따라야 합니다. 자세한 내용은 [OpenAI Chat Completions](https://platform.openai.com/docs/api-reference/chat/create) 또는 [Anthropic Messages](https://platform.claude.com/docs/en/api/messages) 문서를 참고하세요. LangChain 형식은 다음과 같습니다.

??? note "LangChain 형식"

    - `messages` (`array`, 필수)

        대화 내용을 담은 메시지의 리스트.

        - `role` (`string`, 필수)

            메시지 유형을 식별합니다. 다음 중 하나: <code>system</code> | <code>reasoning</code> | <code>user</code> | <code>assistant</code> | <code>tool</code>

        - `content` (`array`, 필수)

            메시지의 내용. 타입이 지정된 딕셔너리의 리스트.

            ??? note "내용 옵션"

                - `type` (`string`, 필수)

                    다음 중 하나: <code>text</code> | <code>image</code> | <code>file</code> | <code>audio</code> | <code>video</code> | <code>tool_call</code> | <code>server_tool_call</code> | <code>server_tool_result</code>.

                ??? note "text"

                    - `type` (`literal('text')`, 필수)

                    - `text` (`string`, 필수)

                        텍스트 내용.

                    - `annotations` (`object[]`)

                        텍스트에 대한 어노테이션의 리스트

                    - `extras` (`object`)

                        제공자별 추가 데이터.

                ??? note "reasoning"

                    - `type` (`literal('reasoning')`, 필수)

                    - `text` (`string`, 필수)

                        텍스트 내용.

                    - `extras` (`object`)

                        제공자별 추가 데이터.

                ??? note "image"

                    - `type` (`literal('image')`, 필수)

                    - `url` (`string`)

                        이미지 위치를 가리키는 URL.

                    - `base64` (`string`, 필수)

                        Base64로 인코딩된 이미지 데이터.

                    - `id` (`string`)

                        외부에 저장된 이미지의 참조 ID(예: 제공자의 파일 시스템이나 버킷).

                    - `mime_type` (`string`)

                        이미지 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#image)(예: `image/jpeg`, `image/png`).

                ??? note "file(예: PDF)"

                    - `type` (`literal('file')`, 필수)

                    - `url` (`string`)

                        파일을 가리키는 URL.

                    - `base64` (`string`, 필수)

                        Base64로 인코딩된 파일 데이터.

                    - `id` (`string`)

                        외부에 저장된 파일의 참조 ID(예: 제공자의 파일 시스템이나 버킷).

                    - `mime_type` (`string`)

                        파일 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#image)(예: `application/pdf`).

                ??? note "audio"

                    - `type` (`literal('audio')`, 필수)

                    - `url` (`string`)

                        오디오 파일을 가리키는 URL.

                    - `base64` (`string`, 필수)

                        Base64로 인코딩된 오디오 데이터.

                    - `id` (`string`)

                        외부에 저장된 오디오 파일의 참조 ID(예: 제공자의 파일 시스템이나 버킷).

                    - `mime_type` (`string`)

                        오디오 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#image)(예: `audio/mpeg`, `audio/wav`).

                ??? note "video"

                    - `type` (`literal('video')`, 필수)

                    - `url` (`string`)

                        비디오 파일을 가리키는 URL.

                    - `base64` (`string`, 필수)

                        Base64로 인코딩된 비디오 데이터.

                    - `id` (`string`)

                        외부에 저장된 비디오 파일의 참조 ID(예: 제공자의 파일 시스템이나 버킷).

                    - `mime_type` (`string`)

                        비디오 [MIME 타입](https://www.iana.org/assignments/media-types/media-types.xhtml#image)(예: `video/mp4`, `video/webm`).

                ??? note "tool_call"

                    - `type` (`literal('tool_call')`, 필수)

                    - `name` (`string`)

                    - `args` (`object`, 필수)

                        도구에 전달할 인수.

                    - `id` (`string`)

                        이 도구 호출의 고유 식별자.

                ??? note "server_tool_call"

                    - `type` (`literal('server_tool_call')`, 필수)

                    - `id` (`string`, 필수)

                        이 도구 호출의 고유 식별자.

                    - `name` (`string`, 필수)

                        호출할 도구의 이름.

                    - `args` (`object`, 필수)

                        도구에 전달할 인수.

                ??? note "server_tool_result"

                    - `type` (`literal('server_tool_result')`, 필수)

                    - `tool_call_id` (`string`, 필수)

                        대응하는 서버 도구 호출의 식별자.

                    - `id` (`string`)

                        이 도구 호출의 고유 식별자.

                    - `status` (`string`, 필수)

                        서버 측 도구의 실행 상태. 다음 중 하나: <code>success</code> | <code>error</code>.

                    - `output`

                        실행된 도구의 출력.

        - `tool_call_id` (`string`)

            앞선 <code>assistant</code> 메시지의 <code>tool_calls[i]</code> 항목의 <code>id</code>와 일치해야 합니다. <code>role</code>이 <code>tool</code>일 때만 유효합니다.

        - `usage_metadata` (`object`)

            이 필드를 사용해 모델의 출력과 함께 토큰 수나 비용을 보냅니다. 자세한 내용은 [토큰과 비용 정보 제공하기](#provide-token-and-cost-information)를 참고하세요.

=== "Text and reasoning"

    ```python
    inputs = {
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "text",
              "text": "Hi, can you tell me the capital of France?"
            }
          ]
        }
      ]
    }

    outputs = {
      "messages": [
        {
          "role": "assistant",
          "content": [
            {
              "type": "text",
              "text": "The capital of France is Paris."
            },
            {
              "type": "reasoning",
              "text": "The user is asking about..."
            }
          ]
        }
      ]
    }

    ```

=== "Tool calls"

    ```python
    input = {
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "text",
              "text": "What's the weather in San Francisco?"
            }
          ]
        }
      ]
    }

    outputs = {
      "messages": [
        {
          "role": "assistant",
          "content": [{"type": "tool_call", "name": "get_weather", "args": {"city": "San Francisco"}, "id": "call_1"}],
        },
        {
          "role": "tool",
          "tool_call_id": "call_1",
          "content": [
            {
              "type": "text",
              "text": "{\"temperature\": \"18°C\", \"condition\": \"Sunny\"}"
            }
          ]
        },
        {
          "role": "assistant",
          "content": [
            {
              "type": "text",
              "text": "The weather in San Francisco is 18°C and sunny."
            }
          ]
        }
      ]
    }
    ```

=== "Multimodal"

    ```python
    inputs = {
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "text",
              "text": "What breed is this dog?"
            },
            {
              "type": "image",
              "url": "https://fastly.picsum.photos/id/237/200/300.jpg?hmac=TmmQSbShHz9CdQm0NkEjx1Dyh_Y984R9LpNrpvH2D_U",
              # alternative to a url, you can provide a base64 encoded image
              # "base64": "<base64 encoded image>",
              "mime_type": "image/jpeg",
            }
          ]
        }
      ]
    }

    outputs = {
      "messages": [
        {
          "role": "assistant",
          "content": [
            {
              "type": "text",
              "text": "This looks like a Black Labrador."
            }
          ]
        }
      ]
    }
    ```

=== "Server-side tool calls"

    ```python
    input = {
      "messages": [
        {
          "role": "user",
          "content": [
            {
              "type": "text",
              "text": "What is the price of AAPL?"
            }
          ]
        }
      ]
    }

    output = {
      "messages": [
        {
          "role": "assistant",
          "content": [
            {
              "type": "server_tool_call",
              "name": "web_search",
              "args": {
                "query": "price of AAPL",
                "type": "search"
              },
              "id": "call_1"
            },
            {
              "type": "server_tool_result",
              "tool_call_id": "call_1",
              "status": "success"
            },
            {
              "type": "text",
              "text": "The price of AAPL is $150.00"
            }
          ]
        }
      ]
    }
    ```

## 사용자 지정 I/O 형식을 LangSmith 호환 형식으로 변환하기

사용자 지정 입력 또는 출력 형식을 사용한다면 [`@traceable` 데코레이터](https://reference.langchain.com/python/langsmith/run_helpers/traceable)(Python)나 [`traceable` 함수](https://reference.langchain.com/javascript/langsmith/traceable/traceable)(TS)의 `process_inputs`/`processInputs`와 `process_outputs`/`processOutputs` 함수로 LangSmith 호환 형식으로 변환할 수 있습니다.

`process_inputs`/`processInputs`와 `process_outputs`/`processOutputs`는 특정 트레이스의 입력과 출력이 LangSmith에 기록되기 전에 변환하는 함수를 받습니다. 이 함수들은 트레이스의 입력과 출력에 접근할 수 있으며, 처리된 데이터를 담은 새 딕셔너리를 반환할 수 있습니다.

다음은 `process_inputs`와 `process_outputs`를 사용해 사용자 지정 I/O 형식을 LangSmith 호환 형식으로 변환하는 기본 예제입니다.

```python
class OriginalInputs(BaseModel):
    """Your app's custom request shape"""

class OriginalOutputs(BaseModel):
    """Your app's custom response shape."""

class LangSmithInputs(BaseModel):
    """The input format LangSmith expects."""

class LangSmithOutputs(BaseModel):
    """The output format LangSmith expects."""

def process_inputs(inputs: dict) -> dict:
    """Dict -> OriginalInputs -> LangSmithInputs -> dict"""

def process_outputs(output: Any) -> dict:
    """OriginalOutputs -> LangSmithOutputs -> dict"""

@traceable(run_type="llm", process_inputs=process_inputs, process_outputs=process_outputs)
def chat_model(inputs: dict) -> dict:
    """
    Your app's model call. Keeps your custom I/O shape.
    The decorators call process_* to log LangSmith-compatible format.
    """

```

## 트레이스에서 사용자 지정 모델 식별하기

사용자 지정 모델을 사용할 때는 트레이스를 보거나 [필터링](filter-traces.md)할 때 모델을 식별할 수 있도록 다음 `metadata` 필드도 제공하는 것이 좋습니다.

- `ls_provider`: 모델의 제공자. 예: `"openai"`, `"anthropic"`.
- `ls_model_name`: 모델의 이름. 예: `"gpt-5.4-mini"`, `"claude-opus-4-8"`.

=== "Python"

    ```python
    from langsmith import traceable

    inputs = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "I'd like to book a table for two."},
    ]
    output = {
        "choices": [
            {
                "message": {
                    "role": "assistant",
                    "content": "Sure, what time would you like to book the table for?"
                }
            }
        ]
    }

    @traceable(
        run_type="llm",
        metadata={"ls_provider": "my_provider", "ls_model_name": "my_model"}
    )
    def chat_model(messages: list):
        return output

    chat_model(inputs)
    ```

사용자 지정 스트리밍 `chat_model`을 구현한다면 출력을 스트리밍하지 않는 버전과 같은 형식으로 "축약(reduce)"할 수 있습니다. 이 기능은 Python에서만 지원됩니다.

```python
def _reduce_chunks(chunks: list):
    all_text = "".join([chunk["choices"][0]["message"]["content"] for chunk in chunks])
    return {"choices": [{"message": {"content": all_text, "role": "assistant"}}]}

@traceable(
    run_type="llm",
    reduce_fn=_reduce_chunks,
    metadata={"ls_provider": "my_provider", "ls_model_name": "my_model"}
)
def my_streaming_chat_model(messages: list):
    for chunk in ["Hello, " + messages[1]["content"]]:
        yield {
            "choices": [
                {
                    "message": {
                        "content": chunk,
                        "role": "assistant",
                    }
                }
            ]
        }

list(
    my_streaming_chat_model(
        [
            {"role": "system", "content": "You are a helpful assistant. Please greet the user."},
            {"role": "user", "content": "assistant"},
        ],
    )
)
```

!!! note

    LangSmith가 사용자 지정 LLM 트레이스의 모델을 식별하고 비용을 계산하려면 `metadata`에 `ls_model_name`을 설정해야 합니다. 설정하지 않아도 토큰 수는 기록될 수 있지만 비용은 추정되지 않습니다.

`metadata` 필드 사용 방법은 [메타데이터와 태그 추가하기](add-metadata-tags.md) 안내를 참고하세요. 사용자 지정 에이전트 실행이 Trajectory 보기에 표시되는 방식을 바꾸려면 [Trajectory 보기 사용자 지정하기](view-traces.md#customize-the-trajectory-view)를 참고하세요.

## 토큰과 비용 정보 제공하기

토큰 수가 있으면 비용을 계산할 수 있으며, LangSmith는 [LangSmith UI](https://smith.langchain.com)에서 각 에이전트 환경의 **Tracing** 페이지에 비용을 표시합니다. 제공하는 방법은 두 가지입니다.

- **실행 트리에 `usage_metadata` 설정하기**: [`@traceable`](annotate-code.md#use-traceable-traceable) 함수 안에서 [`get_current_run_tree()` / `getCurrentRunTree()`](access-current-span.md)를 호출하고 `usage_metadata` 필드를 설정합니다. 함수의 반환값은 바뀌지 않습니다.
- **출력에 `usage_metadata` 반환하기**: 함수가 반환하는 딕셔너리에 최상위 키로 `usage_metadata`를 포함합니다.

### 지원되는 `usage_metadata` 필드

| 필드 | 타입 | 설명 |
|---|---|---|
| `input_tokens` | `int` | 전체 입력/프롬프트 토큰 |
| `output_tokens` | `int` | 전체 출력/완성 토큰 |
| `total_tokens` | `int` | 입력 + 출력의 합(선택 사항, 추론 가능) |
| `input_token_details` | `object` | 세부 내역: `cache_read`, `cache_creation`, `cache_read_over_200k`, `ephemeral_5m_input_tokens`, `ephemeral_1h_input_tokens`, `audio`, `text`, `image` |
| `output_token_details` | `object` | 세부 내역: `reasoning`, `audio`, `text`, `image` |

비용을 직접 보내려면(비선형 요금의 경우) `input_cost`, `output_cost`, `total_cost` 필드도 포함할 수 있습니다. 모델 요금 설정과 UI에서 비용 보기에 대한 자세한 내용은 [비용 추적](cost-tracking.md) 페이지를 참고하세요.

## 첫 토큰까지의 시간

`traceable`이나 SDK 래퍼 중 하나를 사용한다면 LangSmith가 스트리밍 LLM 실행의 첫 토큰까지의 시간(time-to-first-token)을 자동으로 채웁니다. 하지만 [`RunTree` API](annotate-code.md#use-the-runtree-api)를 직접 사용한다면, 첫 토큰까지의 시간을 올바르게 채우기 위해 실행 트리에 `new_token` 이벤트를 추가해야 합니다.

다음은 예제입니다.

=== "Python"

    ```python
    from langsmith.run_trees import RunTree
    run_tree = RunTree(
        name="CustomChatModel",
        run_type="llm",
        inputs={ ... }
    )
    run_tree.post()
    llm_stream = ...
    first_token = None
    for token in llm_stream:
        if first_token is None:
          first_token = token
          run_tree.add_event({
            "name": "new_token"
          })
    run_tree.end(outputs={ ... })
    run_tree.patch()
    ```

## 관련 문서

- [사용자 지정 계측](annotate-code.md): 핵심 `@traceable` 및 `RunTree` 패턴.
- [추적되는 함수 안에서 현재 실행(스팬)에 접근하기](access-current-span.md): 런타임에 `get_current_run_tree()`로 `usage_metadata`와 기타 필드 설정하기.
- [OpenAI 애플리케이션 추적하기](trace-openai.md): OpenAI 래퍼를 사용할 때의 자동 토큰 및 비용 추적.
- [Anthropic 애플리케이션 추적하기](trace-anthropic.md): Anthropic 래퍼를 사용할 때의 자동 토큰 및 비용 추적.
- [통합 개요](integrations.md): LangSmith 지원이 내장된 제공자와 프레임워크의 전체 목록.
