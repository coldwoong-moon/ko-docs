<!-- 원문: https://deepeval.com/docs/metrics-mcp-task-completion | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 작업 완료

`Jev` `Multi-turn` `Chatbot` `Referenceless`

MCP 작업 완료 지표는 LLM-as-a-judge를 사용해 **MCP 기반 AI 에이전트가 작업을 얼마나 효과적으로 완수하는지** 평가하는 대화형 지표입니다. 작업 완료는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

## 필수 인수

`MCPTaskCompletionMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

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

`MCPTaskCompletionMetric()`은 MCP 기반 에이전트의 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, MCPServer
    from deepeval.metrics import MCPTaskCompletionMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")],
        mcp_servers=[MCPServer(...)]
    )
    metric = MCPTaskCompletionMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, MCPServer } from "deepeval/test-case";
    import { MCPTaskCompletionMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
      mcpServers: [new MCPServer({ serverName: "..." })],
    });
    const metric = new MCPTaskCompletionMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `MCPTaskCompletionMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `MCPTaskCompletionMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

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

단일 테스트 케이스에 `MCPTaskCompletionMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `MCPTaskCompletionMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`MCPTaskCompletionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{MCP Task Completeness} = \frac{\text{Number of Tasks Satisfied in Each Interaction}}{\text{Total Number of Interactions}}$$

`MCPTaskCompletionMetric`은 턴을 개별 단위 상호작용으로 변환하고, 각 상호작용을 순회하며 LLM을 사용해 에이전트가 그 상호작용에서 사용자가 준 작업을 마쳤는지 평가합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대화를 작업으로 나누는 일은 여전히 LLM이 하지만, 각 작업의 완료 점수는 System One 모델인 Jev가 0에서 1로 매핑되는 4단계 척도로 평가합니다. 방정식과 LLM이 작성하는 최종 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화(각 턴의 MCP 호출 포함)를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 사용자 메시지가 요청하는 모든 작업은 사용자가 어시스턴트의 답변에서 보기에 어시스턴트가 완료한다(도구 호출과 그 결과는 어시스턴트가 전달하지 않는 한 사용자에게 보이지 않는다). | Noul | 2 |
| `turns`에서 어시스턴트가 했거나 찾았다고 사용자에게 말하는 모든 것은 `turns`의 MCP 호출과 결과로 뒷받침되며, 얻은 적 없는 결과를 주장하지 않는다. | Noul | 1 |
| `turns` 전체에서 사용자가 보기에 어시스턴트는 사용자가 요청하는 작업을 얼마나 완전하고 정확하게 완료하는가? (완료되지 않음 → 완전히 완료됨) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "MCP 사용과 MCP 작업 완료: 사용 품질인가요, 목표 완료인가요?"
    `MCPTaskCompletionMetric`은 *결과*(에이전트가 작업을 완수했는가)의 점수를 매기고, `MultiTurnMCPUseMetric`은 *과정*(프리미티브와 인수 선택)의 점수를 매깁니다. 에이전트가 도구를 완벽하게 사용하고도 실패할 수 있으므로 둘은 상호 보완적입니다.

??? question "멀티턴 대화를 어떻게 완료 점수로 바꾸나요?"
    `turns`를 단위 상호작용으로 나누고 LLM을 사용해 각각을 심사합니다. 점수 = 충족된 작업 / 전체 상호작용입니다.

??? question "작업이 완료되지 않은 것으로 표시된 이유를 점수가 설명해 주나요?"
    네. `metric.reason`을 출력하는, 스스로 설명하는 LLM-Eval입니다. 어느 상호작용이 실패했는지 보려면 `include_reason`을 `True`(기본값)로 유지하세요.

??? question "MCP에서 작업 완료를 심사하려면 무엇을 제공해야 하나요?"
    `turns`와 `mcp_servers`가 있는 [ConversationalTestCase](evaluation-multiturn-test-cases.md)와 함께, 관련 턴 안에 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`를 제공해야 합니다.
