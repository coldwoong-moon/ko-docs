<!-- 원문: https://openai.github.io/openai-agents-python/ref/usage/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Usage`

<a id="agents.usage"></a>

### `RequestUsage` {#agents.usage.RequestUsage}

단일 API 요청의 사용량 세부 정보입니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L207-L224)

#### `input_tokens` {#agents.usage.RequestUsage.input_tokens}

`instance-attribute`

```python
input_tokens: int
```

이 개별 요청의 입력 토큰입니다.

#### `output_tokens` {#agents.usage.RequestUsage.output_tokens}

`instance-attribute`

```python
output_tokens: int
```

이 개별 요청의 출력 토큰입니다.

#### `total_tokens` {#agents.usage.RequestUsage.total_tokens}

`instance-attribute`

```python
total_tokens: int
```

이 개별 요청의 총 토큰(입력 + 출력)입니다.

#### `input_tokens_details` {#agents.usage.RequestUsage.input_tokens_details}

`instance-attribute`

```python
input_tokens_details: InputTokensDetails
```

이 개별 요청의 입력 토큰에 대한 세부 정보입니다.

#### `output_tokens_details` {#agents.usage.RequestUsage.output_tokens_details}

`instance-attribute`

```python
output_tokens_details: OutputTokensDetails
```

이 개별 요청의 출력 토큰에 대한 세부 정보입니다.

### `Usage` {#agents.usage.Usage}

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L252-L386)

#### `requests` {#agents.usage.Usage.requests}

`class-attribute` `instance-attribute`

```python
requests: int = 0
```

LLM API에 보낸 총 요청 수입니다.

#### `input_tokens` {#agents.usage.Usage.input_tokens}

`class-attribute` `instance-attribute`

```python
input_tokens: int = 0
```

모든 요청에 걸쳐 전송된 총 입력 토큰입니다.

#### `input_tokens_details` {#agents.usage.Usage.input_tokens_details}

`class-attribute` `instance-attribute`

```python
input_tokens_details: Annotated[InputTokensDetails, BeforeValidator(_normalize_input_tokens_details)] = field(default_factory=_make_input_tokens_details)
```

입력 토큰에 대한 세부 정보이며, responses API 사용량 세부 정보와 일치합니다.

#### `output_tokens` {#agents.usage.Usage.output_tokens}

`class-attribute` `instance-attribute`

```python
output_tokens: int = 0
```

모든 요청에 걸쳐 수신된 총 출력 토큰입니다.

#### `output_tokens_details` {#agents.usage.Usage.output_tokens_details}

`class-attribute` `instance-attribute`

```python
output_tokens_details: Annotated[OutputTokensDetails, BeforeValidator(_normalize_output_tokens_details)] = field(default_factory=lambda: OutputTokensDetails(reasoning_tokens=0))
```

출력 토큰에 대한 세부 정보이며, responses API 사용량 세부 정보와 일치합니다.

#### `total_tokens` {#agents.usage.Usage.total_tokens}

`class-attribute` `instance-attribute`

```python
total_tokens: int = 0
```

모든 요청에 걸쳐 송수신된 총 토큰입니다.

#### `request_usage_entries` {#agents.usage.Usage.request_usage_entries}

`class-attribute` `instance-attribute`

```python
request_usage_entries: list[RequestUsage] = field(default_factory=list)
```

요청별로 정확하게 비용을 계산하기 위한 RequestUsage 항목의 리스트입니다.

추가된 사용량이 새 요청을 나타내는 경우(즉, 토큰이 0이 아닌 경우) `add()`를 호출할 때마다 이 리스트에 항목이 자동으로 만들어집니다.

!!! example "Example"
    입력 토큰이 각각 100K, 150K, 80K인 API 호출을 3번 하는 실행의 경우, 집계된 `input_tokens`는 330K가 되지만 `request_usage_entries`는 [100K, 150K, 80K]라는 세부 내역을 유지합니다. 이는 상세한 비용 계산이나 컨텍스트 윈도 관리에 도움이 될 수 있습니다.

#### `add` {#agents.usage.Usage.add}

```python
add(other: Usage) -> None
```

모든 필드를 집계하여 다른 Usage 객체를 이 객체에 더합니다.

이 메서드는 request_usage_entries를 자동으로 유지합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `other` | `Usage` | 이 객체에 더할 Usage 객체입니다. | *필수* |

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L341-L386)

### `deserialize_usage` {#agents.usage.deserialize_usage}

```python
deserialize_usage(usage_data: Mapping[str, Any]) -> Usage
```

직렬화된 JSON 데이터에서 Usage 객체를 다시 만듭니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L168-L204)

### `serialize_usage` {#agents.usage.serialize_usage}

```python
serialize_usage(usage: Usage) -> dict[str, Any]
```

Usage 객체를 JSON에 적합한 딕셔너리로 직렬화합니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L514-L540)

### `model_usage_to_span_usage` {#agents.usage.model_usage_to_span_usage}

```python
model_usage_to_span_usage(usage: Usage) -> dict[str, Any]
```

추적 스팬 데이터를 위해 모델 호출별 전체 사용량을 직렬화합니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L543-L555)

### `total_usage_to_span_metadata` {#agents.usage.total_usage_to_span_metadata}

```python
total_usage_to_span_metadata(usage: Usage) -> dict[str, int]
```

추적 스팬 메타데이터를 위해 작업/실행의 집계 사용량을 직렬화합니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L558-L567)

### `turn_usage_to_span_data` {#agents.usage.turn_usage_to_span_data}

```python
turn_usage_to_span_data(usage: Usage) -> dict[str, int]
```

사용자 정의 턴 스팬 데이터를 위해 턴별 집계 사용량을 직렬화합니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L578-L585)

### `task_usage_to_span_data` {#agents.usage.task_usage_to_span_data}

```python
task_usage_to_span_data(usage: Usage) -> dict[str, int]
```

사용자 정의 작업 스팬 데이터를 위해 작업별 집계 사용량을 직렬화합니다.

소스 코드: [`agents/usage.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/usage.py#L588-L594)

