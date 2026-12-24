<!-- 원문: https://deepeval.com/docs/metrics-multi-turn-mcp-use | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 멀티턴 MCP 사용

`Jev` `Multi-turn` `Chatbot` `Referenceless`

멀티턴 MCP 사용 지표는 LLM-as-a-judge를 사용해 **MCP 기반 AI 에이전트가 접근할 수 있는 MCP 서버를 얼마나 효과적으로 활용하는지** 평가하는 대화형 지표입니다. 호출된 MCP 프리미티브와 LLM 앱이 생성한 인수를 평가합니다.

## 필수 인수

`MultiTurnMCPUseMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`
- `mcp_servers`

에이전트의 워크플로에 MCP 상호작용이 있을 때마다 턴 안에 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`도 제공해야 합니다. [MCP 테스트 케이스 만들기는 여기](evaluation-mcp.md)에서 자세히 알아볼 수 있습니다.

계산하는 방법은 [여기](#how-is-it-calculated)에서 자세히 알아볼 수 있습니다.

## 사용법

먼저 [평가 모드](evaluation-eval-modes.md)를 설정합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    npx deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    npx deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

<!-- -->

`MultiTurnMCPUseMetric()`은 MCP 기반 에이전트의 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, MCPServer
    from deepeval.metrics import MultiTurnMCPUseMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")],
        mcp_servers=[MCPServer(...)]
    )
    metric = MultiTurnMCPUseMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, MCPServer } from "deepeval/test-case";
    import { MultiTurnMCPUseMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
      mcpServers: [new MCPServer({ serverName: "..." })],
    });
    const metric = new MultiTurnMCPUseMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `MultiTurnMCPUseMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `MultiTurnMCPUseMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 단독으로

단일 테스트 케이스에 `MultiTurnMCPUseMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(convo_test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    // ...

    await metric.measure(convoTestCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `MultiTurnMCPUseMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`MultiTurnMCPUseMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{MCP Use Score} = \frac{\text{AlignmentScore(Primitives Used, Primitives Available)}}{\text{Total Number of MCP Interactions}}$$

- **AlignmentScore** 는 작업에 비추어 어떤 프리미티브가 호출되었고 어떤 인수가 생성되었는지를 바탕으로 평가 모델이 심사합니다.
- **MCP Interactions** 는 LLM 앱이 MCP 서버의 기능을 사용한 횟수입니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대화를 작업으로 나누는 일은 여전히 LLM이 하지만, 각 작업의 프리미티브 사용 점수와 인수 정확성 점수는 System One 모델인 Jev가 0에서 1로 매핑되는 척도로 평가합니다. 방정식과 LLM이 작성하는 최종 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화(각 턴의 MCP 호출 포함)와 사용 가능한 `mcp_servers`를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 모든 어시스턴트 턴에서 호출한 MCP 도구, 리소스, 프롬프트(`mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`, 또는 `tools_called`)는 `mcp_servers`에 있는 것 가운데 사용자가 요청한 것에 알맞은 것이며, 분명히 더 나은 프리미티브를 놓치거나 불필요하게 호출하지 않았다. | Noul | 2 |
| `turns`의 모든 MCP 호출은 `mcp_servers`에 있는 해당 프리미티브의 입력 스키마와 일치하고 사용자가 요청한 값을 담은 인수를 전달한다. | Noul | 1 |
| `turns` 전체에서 어시스턴트는 사용자의 요청을 처리하기 위해 고른 프리미티브와 전달한 인수 양쪽에서 `mcp_servers`의 MCP 서버를 얼마나 잘 사용하는가? (잘못된 사용 → 올바른 사용) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "단일 턴 MCP 사용 지표보다 이것을 써야 하나요?"
    여러 `turns`에 걸친 MCP 사용에 대해 점수 하나를 얻으려면 `MultiTurnMCPUseMetric`을 사용하세요. `input`/`actual_output` 하나에는 `LLMTestCase`에 단일 턴 `MCPUseMetric`을 사용하세요.

??? question "`ConversationalTestCase`에서 호출된 프리미티브는 어디에 넣나요?"
    `turns`와 `mcp_servers`는 [ConversationalTestCase](evaluation-multiturn-test-cases.md)에 넣지만, `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`는 최상위 수준이 아니라 *각 턴 안에* 있습니다.

??? question "한 턴에서 도구를 잘못 사용했습니다. 어느 턴이 점수를 끌어내렸는지 어떻게 찾나요?"
    잘못된 호출 하나가 평균 점수를 낮춥니다. 상호작용별 추론을 출력하고 문제가 된 턴을 짚어 내려면 `verbose_mode`를 활성화하세요.

??? question "에이전트가 MCP를 더 많이 호출하면 점수가 낮아지는 이유는 무엇인가요?"
    분모가 전체 MCP 상호작용 수이므로, 추가되는 모든 호출에 똑같은 부합 기준이 적용됩니다. 노이즈가 많거나 중복된 호출은 평균을 끌어내립니다.
