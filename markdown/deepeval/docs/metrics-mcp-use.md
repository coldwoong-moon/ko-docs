<!-- 원문: https://deepeval.com/docs/metrics-mcp-use | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MCP 사용

`Jev` `Single-turn` `Referenceless`

MCP 사용은 **MCP 기반 AI 에이전트가 접근할 수 있는 MCP 서버를 얼마나 효과적으로 활용하는지** 평가하는 데 사용하는 지표입니다. LLM-as-a-judge를 사용해 호출된 MCP 프리미티브와 LLM 앱이 생성한 인수를 평가합니다.

## 필수 인수

`MCPUseMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `mcp_servers`

평가가 이루어지려면 사용한 경우 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`도 제공해야 합니다. [계산 방법](#how-is-it-calculated)을 알아보려면 여기를 클릭하세요.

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

`MCPUseMetric`은 MCP 매개변수가 있는 단일 턴 `LLMTestCase` 케이스에 사용할 수 있습니다. [MCP 단일 턴 테스트 케이스를 만드는 방법](evaluation-mcp.md#single-turn)을 보려면 여기를 클릭하세요.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import LLMTestCase, MCPServer
    from deepeval.metrics import MCPUseMetric
    from deepeval import evaluate

    test_case = LLMTestCase(
        input="...", # Your input here
        actual_output="...", # Your LLM app's final output here
        mcp_servers=[MCPServer(...)] # Your MCP server's data
        # MCP primitives used (if any)
    )

    metric = MCPUseMetric()

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate([test_case], [metric])
    ```

=== "TypeScript"

    ```typescript
    import { LLMTestCase, MCPServer } from "deepeval/test-case";
    import { MCPUseMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const testCase = new LLMTestCase({
      input: "...", // Your input here
      actualOutput: "...", // Your LLM app's final output here
      mcpServers: [new MCPServer({ serverName: "..." })], // Your MCP server's data
      // MCP primitives used (if any)
    });

    const metric = new MCPUseMetric();

    // To run metric as a standalone
    // await metric.measure(testCase);
    // console.log(metric.score, metric.reason);

    await evaluate([testCase], [metric]);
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

단일 테스트 케이스에 `MCPUseMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

    await metric.measure(testCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `MCPUseMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`MCPUseMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{MCP Use Score} = \text{AlignmentScore(Primitives Used, Primitives Available)}$$

**AlignmentScore** 는 사용자의 입력에 비추어 어떤 프리미티브가 호출되었고 어떤 인수가 생성되었는지를 바탕으로 평가 모델이 심사합니다.

!!! info "Info"
    `MCPUseMetric`은 올바른 도구가 올바른 매개변수로 호출되었는지 평가합니다. 즉, 위의 선택적 매개변수가 모두 제공되지 않으면 `MCPUseMetric`은 사용 가능한 프리미티브 중 하나를 호출하는 편이 더 나았을지 평가합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 System One 모델인 Jev가 프리미티브 사용 점수와 인수 정확성 점수를 0에서 1로 매핑되는 4단계 척도로 평가하며, 각 점수의 이유로 Jev의 점수와 신뢰도를 나타내는 짧은 문장이 제공됩니다. 방정식은 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. `input`, `actual_output`, 이루어진 MCP 호출, 사용 가능한 `mcp_servers`를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| 에이전트가 호출한 MCP 도구, 리소스, 프롬프트(`mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`, 또는 `tools_called`)는 `mcp_servers`에 있는 것 가운데 `input`이 요청하는 것에 알맞은 것이며, 분명히 더 나은 프리미티브를 놓치거나 불필요하게 호출하지 않았다. | Noul | 2 |
| 에이전트가 한 모든 MCP 호출은 `mcp_servers`에 있는 해당 프리미티브의 입력 스키마와 일치하고 `input`이 요구하는 값을 담은 인수를 전달한다. | Noul | 1 |
| 전반적으로 에이전트는 `input`을 다루기 위해 고른 프리미티브와 전달한 인수 양쪽에서 `mcp_servers`의 MCP 서버를 얼마나 잘 사용하는가? (잘못된 사용 → 올바른 사용) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "멀티턴 MCP 사용 대신 MCP 사용을 언제 사용해야 하나요?"
    단일 턴 [LLMTestCase](evaluation-test-cases.md)(`input`/`actual_output` 하나)에는 `MCPUseMetric`을 사용하세요. 대화 전반의 MCP 사용에는 `ConversationalTestCase`에 `MultiTurnMCPUseMetric`을 사용하세요.

??? question "지표가 실제로 실행되려면 어떤 MCP 데이터를 채워야 하나요?"
    `input`, `actual_output`, `mcp_servers`(사용 가능한 프리미티브)와 함께 호출된 프리미티브인 `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`입니다. [MCP 단일 턴 테스트 케이스 만들기](evaluation-mcp.md#single-turn)를 참고하세요.

??? question "에이전트가 잘못된 도구나 리소스를 골랐습니다. 어떻게 디버깅하나요?"
    `AlignmentScore`가 낮으면 최적이 아닌 프리미티브이거나 인수가 잘못된 것입니다. 더 나은 선택에 대한 심사자의 근거를 보려면 `verbose_mode`를 활성화하거나 `metric.reason`을 읽으세요.

??? question "호출된 프리미티브를 전혀 전달하지 않으면 어떻게 되나요?"
    `mcp_tools_called`, `mcp_resources_called`, `mcp_prompts_called`가 없으면 `MCPUseMetric`은 *사용 가능한* 프리미티브를 호출하는 것이 도움이 되었을지, 즉 MCP를 아예 사용하지 않기로 한 결정을 심사합니다.
