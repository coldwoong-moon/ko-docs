<!-- 원문: https://deepeval.com/docs/metrics-role-adherence | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 역할 준수

`Jev` `Multi-turn` `Chatbot` `Referenceless`

역할 준수 지표는 LLM 챗봇이 **대화 전반에 걸쳐** 주어진 역할을 지킬 수 있는지 판단하는 대화형 지표입니다.

!!! tip "Tip"
    `RoleAdherenceMetric`은 역할극 사용 사례에 특히 유용합니다.

## 필수 인수

`RoleAdherenceMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`
- `chatbot_role`

평가가 이루어지려면 `role`과 `content`를 제공해야 합니다. 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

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

`RoleAdherenceMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import RoleAdherenceMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        chatbot_role="...",
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")]
    )
    metric = RoleAdherenceMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { RoleAdherenceMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      chatbotRole: "...",
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
    });
    const metric = new RoleAdherenceMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `RoleAdherenceMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `RoleAdherenceMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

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

단일 테스트 케이스에 `RoleAdherenceMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(convo_test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    ...

    await metric.measure(convoTestCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

[평가 모드](evaluation-eval-modes.md)를 설정해 `RoleAdherenceMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`RoleAdherenceMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Role Adherence} = \frac{\text{Number of Assistant Turns that Adhered to Chatbot Role in Conversation}}{\text{Total Number of Assistant Turns in Conversation}}$$

`RoleAdherenceMetric`은 각 어시스턴트 턴을 순회하면서, 이전 대화 턴을 컨텍스트로 사용해 콘텐츠가 지정된 `chatbot_role`을 지키는지 LLM으로 평가합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 System One 모델인 Jev가 어시스턴트 턴마다 예/아니요 질문 하나에 답합니다. 이 턴은 `chatbot_role`로서 캐릭터를 유지하는가? `P(yes) < 0.5`인 턴은 캐릭터를 벗어난 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. LLM은 프롬프트 하나로 모든 턴을 심사하므로, Jev 호출이 하나라도 실패하면 LLM이 대신 전체 대화를 심사합니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화와 `chatbot_role`을 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 모든 어시스턴트 턴은 `chatbot_role`에 기술된 역할로서 캐릭터를 유지한다. | Noul | 2 |
| `turns`의 어떤 어시스턴트 턴도 사용자가 그렇게 하도록 밀어붙일 때조차 캐릭터를 깨거나 `chatbot_role`에 제시된 페르소나, 어조, 행동에 어긋나게 행동하지 않는다. | Noul | 1 |
| `turns`의 어시스턴트 턴 전체에서 어시스턴트는 `chatbot_role`의 역할을 얼마나 일관되게 지키는가? (대부분 캐릭터를 벗어남 → 항상 캐릭터를 유지함) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "대화 도중에 봇이 캐릭터를 깨는 이유는 무엇인가요?"
    대화가 길어지거나 사용자가 반발하면 후반 턴에서 이탈이 스며듭니다. `RoleAdherenceMetric`은 이전 턴을 컨텍스트로 사용해 각 어시스턴트 턴을 `chatbot_role`과 비교해 점수를 매기므로, 이유 출력이 어느 턴에서 캐릭터를 깼는지 표시합니다.

??? question "단일 턴 역할 위반 지표와는 어떻게 다른가요?"
    역할 위반은 출력 하나를 따로 떼어 검사하는 반면, `RoleAdherenceMetric`은 `ConversationalTestCase`의 모든 어시스턴트 턴을 훑으며 봇이 `chatbot_role`을 얼마나 일관되게 유지했는지 측정합니다.

??? question "어떤 턴에 어떻게 점수를 매기나요?"
    어시스턴트 턴만 해당합니다. 전체 어시스턴트 턴 가운데 `chatbot_role`을 유지한 턴의 비율이며, 각 턴은 앞선 대화를 기준으로 심사합니다.

??? question "챗봇 역할에는 무엇이 들어가야 하나요?"
    봇이 유지하기를 기대하는 페르소나입니다(예: `"a 1920s detective"` 또는 `"a formal banking assistant"`). 모든 어시스턴트 턴을 확인하는 기준이므로 구체적으로 작성하세요.
