<!-- 원문: https://openai.github.io/openai-agents-python/ref/prompts/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Prompts`

<a id="agents.prompts"></a>

### `DynamicPromptFunction` {#agents.prompts.DynamicPromptFunction}

`module-attribute`

```python
DynamicPromptFunction = Callable[[GenerateDynamicPromptData], MaybeAwaitable[Prompt]]
```

프롬프트를 동적으로 생성하는 함수입니다.

### `Prompt` {#agents.prompts.Prompt}

기반 클래스: `TypedDict`

저장된 프롬프트 참조입니다. OpenAI의 Responses API는 더 이상 이러한 참조를 받지 않습니다.

소스 코드: [`agents/prompts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/prompts.py#L24-L34)

#### `id` {#agents.prompts.Prompt.id}

`instance-attribute`

```python
id: str
```

프롬프트의 고유 ID입니다.

#### `version` {#agents.prompts.Prompt.version}

`instance-attribute`

```python
version: NotRequired[str]
```

프롬프트의 선택적 버전입니다.

#### `variables` {#agents.prompts.Prompt.variables}

`instance-attribute`

```python
variables: NotRequired[dict[str, ResponsesPromptVariables]]
```

프롬프트에 치환해 넣을 선택적 변수입니다.

### `GenerateDynamicPromptData` {#agents.prompts.GenerateDynamicPromptData}

`dataclass`

프롬프트를 동적으로 생성할 수 있게 하는 함수의 입력입니다.

소스 코드: [`agents/prompts.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/prompts.py#L37-L45)

#### `context` {#agents.prompts.GenerateDynamicPromptData.context}

`instance-attribute`

```python
context: RunContextWrapper[Any]
```

실행 컨텍스트입니다.

#### `agent` {#agents.prompts.GenerateDynamicPromptData.agent}

`instance-attribute`

```python
agent: Agent[Any]
```

프롬프트를 생성하는 대상 에이전트입니다.

