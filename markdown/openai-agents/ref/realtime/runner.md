<!-- 원문: https://openai.github.io/openai-agents-python/ref/realtime/runner/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `RealtimeRunner`

<a id="agents.realtime.runner.RealtimeRunner"></a>

`RealtimeRunner`는 실시간 에이전트를 위한 `Runner`에 해당합니다. 기반 모델 계층과의 지속 연결을 유지하여 여러 턴을 자동으로 처리합니다.

세션은 로컬 기록 사본을 관리하고, 도구를 실행하고, 가드레일을 실행하며, 에이전트 간의 핸드오프를 원활하게 합니다.

이 코드는 서버에서 실행되므로 기본적으로 WebSocket을 사용합니다. 선택적으로 `RealtimeModel` 인터페이스를 구현하여 자체 사용자 정의 모델 계층을 만들 수 있습니다.

소스 코드: [`agents/realtime/runner.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/runner.py#L18-L79)

<a id="agents.realtime.runner.RealtimeRunner.__init__"></a>

### `__init__`

```python
__init__(
    starting_agent: RealtimeAgent,
    *,
    model: RealtimeModel | None = None,
    config: RealtimeRunConfig | None = None,
)
```

실시간 러너를 초기화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `starting_agent` | `RealtimeAgent` | 세션을 시작할 에이전트입니다. | *필수* |
| `model` | `RealtimeModel \| None` | 사용할 모델입니다. 제공하지 않으면 기본 OpenAI 실시간 모델을 사용합니다. | `None` |
| `config` | `RealtimeRunConfig \| None` | 전체 실행에 사용할 재정의 매개변수입니다. | `None` |

소스 코드: [`agents/realtime/runner.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/runner.py#L30-L46)

### `run` {#agents.realtime.runner.RealtimeRunner.run}

`async`

```python
run(
    *,
    context: TContext | None = None,
    model_config: RealtimeModelConfig | None = None,
) -> RealtimeSession
```

실시간 세션을 시작하고 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `context` | `TContext \| None` | 세션에 사용할 컨텍스트입니다. | `None` |
| `model_config` | `RealtimeModelConfig \| None` | 이 세션의 모델에 사용할 재정의 매개변수입니다. | `None` |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `RealtimeSession` | `RealtimeSession` | 실시간 모델과 양방향으로 통신할 수 있는 세션 객체입니다. |

!!! example "Example"
    ```python
    runner = RealtimeRunner(agent)
    async with await runner.run() as session:
        await session.send_message("Hello")
        async for event in session:
            print(event)
    ```

소스 코드: [`agents/realtime/runner.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/realtime/runner.py#L48-L79)

