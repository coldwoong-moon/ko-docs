<!-- 원문: https://openai.github.io/openai-agents-python/ref/repl/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `repl`

<a id="agents.repl"></a>

### `run_demo_loop` {#agents.repl.run_demo_loop}

`async`

```python
run_demo_loop(
    agent: Agent[Any],
    *,
    stream: bool = True,
    context: TContext | None = None,
    max_turns: int | None = DEFAULT_MAX_TURNS,
) -> None
```

주어진 에이전트로 간단한 REPL 루프를 실행합니다.

이 유틸리티를 사용하면 명령줄에서 에이전트를 빠르게 수동으로 테스트하고 디버깅할 수 있습니다. 대화 상태는 턴 사이에 유지됩니다. 도구에 승인이 필요하면 ``y`` 또는 ``yes``를 입력하여 해당 호출을 승인하세요. 루프를 중지하려면 두 프롬프트 중 어디서든 ``exit`` 또는 ``quit``을 입력하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `agent` | `Agent[Any]` | 실행할 시작 에이전트입니다. | *필수* |
| `stream` | `bool` | 에이전트 출력을 스트리밍할지 여부입니다. | `True` |
| `context` | `TContext \| None` | 러너에 전달할 추가 컨텍스트 정보입니다. | `None` |
| `max_turns` | `int \| None` | 러너가 반복할 최대 턴 수입니다. 턴 제한을 비활성화하려면 ``None``을 전달하세요. | `DEFAULT_MAX_TURNS` |

소스 코드: [`agents/repl.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/repl.py#L54-L128)

