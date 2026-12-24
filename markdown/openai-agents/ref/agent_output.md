<!-- 원문: https://openai.github.io/openai-agents-python/ref/agent_output/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Agent output`

<a id="agents.agent_output"></a>

### `AgentOutputSchemaBase` {#agents.agent_output.AgentOutputSchemaBase}

기반 클래스: `abc.ABC`

출력의 JSON 스키마를 담고, LLM이 생성한 JSON을 검증하고 출력 타입으로 파싱하는 객체입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L22-L57)

#### `is_plain_text` {#agents.agent_output.AgentOutputSchemaBase.is_plain_text}

`abstractmethod`

```python
is_plain_text() -> bool
```

출력 타입이 (JSON 객체가 아니라) 일반 텍스트인지 여부입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L27-L30)

#### `name` {#agents.agent_output.AgentOutputSchemaBase.name}

`abstractmethod`

```python
name() -> str
```

출력 타입의 이름입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L32-L35)

#### `json_schema` {#agents.agent_output.AgentOutputSchemaBase.json_schema}

`abstractmethod`

```python
json_schema() -> dict[str, Any]
```

출력의 JSON 스키마를 반환합니다. 출력 타입이 일반 텍스트가 아닌 경우에만 호출됩니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L37-L42)

#### `is_strict_json_schema` {#agents.agent_output.AgentOutputSchemaBase.is_strict_json_schema}

`abstractmethod`

```python
is_strict_json_schema() -> bool
```

JSON 스키마가 strict 모드인지 여부입니다. strict 모드는 JSON 스키마 기능을 제한하지만 유효한 JSON을 보장합니다. 자세한 내용은 다음을 참고하세요: https://platform.openai.com/docs/guides/structured-outputs#supported-schemas

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L44-L50)

#### `validate_json` {#agents.agent_output.AgentOutputSchemaBase.validate_json}

`abstractmethod`

```python
validate_json(json_str: str) -> Any
```

JSON 문자열을 출력 타입에 대해 검증합니다. 검증된 객체를 반환하거나, JSON이 유효하지 않으면 `ModelBehaviorError`를 발생시켜야 합니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L52-L57)

### `AgentOutputSchema` {#agents.agent_output.AgentOutputSchema}

`dataclass`

기반 클래스: `AgentOutputSchemaBase`

출력의 JSON 스키마를 담고, LLM이 생성한 JSON을 검증하고 출력 타입으로 파싱하는 객체입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L60-L216)

#### `output_type` {#agents.agent_output.AgentOutputSchema.output_type}

`instance-attribute`

```python
output_type: type[Any] = output_type
```

출력의 타입입니다.

<a id="agents.agent_output.AgentOutputSchema.__init__"></a>

#### `__init__`

```python
__init__(output_type: type[Any], strict_json_schema: bool = True)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `output_type` | `type[Any]` | 출력의 타입입니다. | *필수* |
| `strict_json_schema` | `bool` | JSON 스키마가 strict 모드인지 여부입니다. 올바른 JSON 입력이 나올 가능성을 높이므로 True로 설정할 것을 **강력히** 권장합니다. | `True` |

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L88-L144)

#### `is_plain_text` {#agents.agent_output.AgentOutputSchema.is_plain_text}

```python
is_plain_text() -> bool
```

출력 타입이 (JSON 객체가 아니라) 일반 텍스트인지 여부입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L146-L148)

#### `is_strict_json_schema` {#agents.agent_output.AgentOutputSchema.is_strict_json_schema}

```python
is_strict_json_schema() -> bool
```

JSON 스키마가 strict 모드인지 여부입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L150-L152)

#### `json_schema` {#agents.agent_output.AgentOutputSchema.json_schema}

```python
json_schema() -> dict[str, Any]
```

출력 타입의 JSON 스키마입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L154-L158)

#### `validate_json` {#agents.agent_output.AgentOutputSchema.validate_json}

```python
validate_json(json_str: str) -> Any
```

JSON 문자열을 출력 타입에 대해 검증합니다. 검증된 객체를 반환하거나, JSON이 유효하지 않으면 `ModelBehaviorError`를 발생시킵니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L160-L212)

#### `name` {#agents.agent_output.AgentOutputSchema.name}

```python
name() -> str
```

출력 타입의 이름입니다.

소스 코드: [`agents/agent_output.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/agent_output.py#L214-L216)

