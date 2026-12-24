<!-- 원문: https://openai.github.io/openai-agents-python/ref/extensions/tool_output_trimmer/ | OpenAI Agents SDK 0.29.0 | 라이선스: MIT | 번역 상태: 완료 -->

# `Tool Output Trimmer`

<a id="agents.extensions.tool_output_trimmer"></a>

이전 턴의 큰 도구 출력을 잘라내는 내장 call_model_input_filter입니다.

에이전트형 애플리케이션에는 큰 도구 출력(검색 결과, 코드 실행 출력, 오류 분석)이 쌓이는 경우가 많습니다. 이러한 출력은 상당한 토큰을 소비하지만 대화가 진행됨에 따라 관련성을 잃습니다. 이 모듈은 최근 턴은 완전한 충실도로 유지하면서 이전 턴의 부피가 큰 도구 출력을 정밀하게 잘라내는 구성 가능한 필터를 제공합니다.

사용법:

```python
from agents import RunConfig
from agents.extensions import ToolOutputTrimmer

config = RunConfig(
    call_model_input_filter=ToolOutputTrimmer(
        recent_turns=2,
        max_output_chars=500,
        preview_chars=200,
        trimmable_tools={"search", "execute_code"},
    ),
)
```

트리머는 슬라이딩 윈도 방식으로 동작합니다. 마지막 ``recent_turns``개의 사용자 메시지(와 그 이후의 모든 항목)는 절대 수정되지 않습니다. ``max_output_chars``를 초과하는(그리고 선택적으로 ``trimmable_tools``에 속하는) 이전 도구 출력은 간결한 미리보기로 대체됩니다.

### `ToolOutputTrimmer` {#agents.extensions.tool_output_trimmer.ToolOutputTrimmer}

`dataclass`

이전 대화 턴의 큰 도구 출력을 잘라내는 구성 가능한 필터입니다.

이 클래스는 ``CallModelInputFilter`` 프로토콜을 구현하며 ``RunConfig.call_model_input_filter``에 직접 전달할 수 있습니다. 각 모델 호출 직전에 실행되어 이전 턴의 큰 도구 출력을 간결한 미리보기로 대체함으로써, 무슨 일이 있었는지에 대한 컨텍스트를 잃지 않으면서 토큰 사용량을 줄입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `recent_turns` | `int` | 주변 항목이 절대 잘리지 않는 최근 사용자 메시지의 개수입니다. 기본값은 2입니다. | `2` |
| `max_output_chars` | `int` | 이 문자 수를 넘는 도구 출력은 잘라내기 대상입니다. 구조화된 출력은 Python 또는 JSON 표현의 오버헤드 없이 모델에 표시되는 문자열 페이로드로 계산하며, 그 대체물은 이 한도 안에 들어갑니다. 기본값은 500입니다. | `500` |
| `preview_chars` | `int` | 잘라낼 때 미리보기로 유지할 문자열 출력 또는 구조화된 출력의 텍스트 부분의 최대 문자 수입니다. ``max_output_chars``에 맞추기 위해 필요한 경우 구조화된 미리보기는 더 짧을 수 있습니다. 기본값은 200입니다. | `200` |
| `trimmable_tools` | `str \| Iterable[str] \| None` | 출력을 잘라낼 수 있는 도구 이름 또는 도구 이름의 집합이며 선택 사항입니다. 네임스페이스가 지정된 도구의 경우 단순 이름과 정규화된 ``namespace.name`` 항목을 모두 지원합니다. ``None``이면 모든 도구 출력이 잘라내기 대상이 됩니다. 기본값은 ``None``입니다. | `None` |

소스 코드: [`agents/extensions/tool_output_trimmer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/tool_output_trimmer.py#L87-L502)

<a id="agents.extensions.tool_output_trimmer.ToolOutputTrimmer.__call__"></a>

#### `__call__`

```python
__call__(data: CallModelData[Any]) -> ModelInputData
```

각 모델 호출 전에 호출되는 필터 콜백입니다.

이전 항목과 최근 항목의 경계를 찾은 다음 이전 턴의 큰 도구 출력을 잘라냅니다. 원래 항목을 변경하지 않으며, 필요한 경우 얕은 사본을 만듭니다.

소스 코드: [`agents/extensions/tool_output_trimmer.py`](https://github.com/openai/openai-agents-python/blob/v0.29.0/src/agents/extensions/tool_output_trimmer.py#L136-L202)

