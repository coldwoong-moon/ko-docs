<!-- 원문: https://arize.com/docs/phoenix/evaluation/tutorials/run-evals-with-built-in-evals | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 내장 평가 템플릿으로 평가 실행하기

내장 평가 템플릿은 평가를 시작하는 가장 빠른 방법입니다. 심사 모델을 설정하고, 미리 만들어진 평가를 선택하고, 실제 데이터, 구체적으로는 Phoenix 트레이스에서 얻은 데이터에 실행합니다. 나중에 [심사 모델을 사용자 지정](customize-your-llm-endpoint.md)하고 [자체 평가 기준을 정의](customize-eval-template.md)할 수 있습니다.

목표는 추적된 애플리케이션 실행에서 출발해, 살펴보고 비교하고 Phoenix에 다시 기록할 수 있는 구조화된 품질 신호를 얻는 것입니다. 시작하기 전에 추적이 설정되어 있어야 합니다.

LLM-as-a-judge 평가는 기본적으로 세 가지를 결합합니다.

1. 심사 모델: 판단을 내리는 모델로, 언어 모델이나 결정 모델일 수 있습니다.

2. 프롬프트 템플릿 또는 루브릭: 그 판단을 내리는 데 사용하는 기준

3. 데이터: 평가 대상 예제

무엇을 평가할지 정의하고 실행할 데이터를 선택한 뒤의 다음 단계는 심사 모델을 설정하는 것입니다. 모델의 선택과 호출 설정은 기준이 해석되는 방식과 평가 결과의 일관성에 직접 영향을 줍니다.

심사 모델을 설정한 다음 Phoenix Evals로 내장 평가 템플릿을 실행합니다.

함께 제공되는 프로젝트에 실행할 수 있는 코드가 있습니다.

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/langchain-quickstart)**

    실행할 수 있는 예제가 있는 TypeScript 프로젝트

---

## 심사 모델 설정하기

평가에는 심사자 역할을 하는 모델, 즉 데이터에 루브릭을 적용하는 모델이 필요합니다. 그 심사자를 설정하는 것이 첫 번째 단계입니다. 심사자는 레이블과 설명을 반환하는 **언어 모델**(`LLM`)일 수도 있고, 설명 없이 레이블과 레이블별 확률을 반환하는 **결정 모델**(`DecisionModel`)일 수도 있습니다. Phoenix Evals는 특정 제공자에 종속되지 않습니다. 평가자를 작성하는 방식을 바꾸지 않고 지원되는 모든 모델 제공자를 사용해 평가를 실행할 수 있습니다.

Python과 TypeScript 평가 라이브러리 모두에서 심사 모델은 재사용 가능한 설정 객체로 표현됩니다. 이 객체는 제공자 이름, 모델 식별자, 자격 증명, SDK별 클라이언트 설정을 포함해 Phoenix가 모델 제공자에 연결하는 방식을 설명합니다.

호출 동작(temperature, 토큰 제한 또는 모델이 지원하는 기타 생성 제어)은 평가자에서 따로 설정합니다. 이렇게 분리하면 평가별로 동작을 조정하면서 여러 평가에서 같은 심사 모델을 재사용할 수 있습니다.

아래 예제는 특정 평가자와 독립적으로 심사 모델을 설정해 이러한 분리를 보여 줍니다. 각 탭에는 언어 모델과 결정 모델이라는 두 심사자 유형이 모두 있습니다.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel
    from phoenix.evals.llm import LLM

    # Language-model judge: returns a label with an explanation.
    llm = LLM(
        provider="openai",
        model="gpt-6-luna",
        client="openai",
    )

    # Decision-model judge: returns a label with per-label probabilities, no explanation.
    decision_model = DecisionModel(provider="openai", model="gpt-6-luna")
    ```

실제로 이는 제공자 설정을 한곳에 두면서 다른 평가에 영향을 주지 않고 한 평가에서 모델이 호출되는 방식을 조정할 수 있다는 뜻입니다. 지원되는 모든 제공자와 설정 옵션은 [LLM 설정하기](../how-to-evals/configuring-the-llm.md)를 참고하세요.

## Phoenix의 내장 평가 템플릿

Phoenix에는 관련성, 정확성, 충실도, 요약 품질, 유해성 같은 일반적인 평가 작업을 다루는 내장 평가 템플릿이 있습니다. 이 템플릿에는 미리 정의된 루브릭, 구조화된 출력, LLM-as-a-judge 워크플로에서 잘 동작하는 기본값이 담겨 있습니다.

모든 내장 템플릿은 [미리 만들어진 평가자](../pre-built-metrics.md)를 참고하세요.

내장 템플릿은 루브릭을 처음부터 설계하지 않고 신뢰할 수 있는 신호를 빠르게 얻고 싶을 때, 특히 반복 개선의 초기나 기준선을 세울 때 좋은 선택입니다.

아래 예제는 설정된 심사 모델과 함께 내장 Correctness 평가 템플릿을 사용하는 최소 구성을 보여 줍니다.

=== "Python"

    ```python
    from phoenix.evals.metrics import CorrectnessEvaluator

    correctness_eval = CorrectnessEvaluator(llm=llm)
    print(correctness_eval.describe())
    ```

평가자는 어느 심사자든 받습니다. 같은 평가를 결정 모델로 실행하려면 언어 모델 대신 `decision_model`(Python)이나 `decisionModel`(TypeScript)을 전달하세요. 결정 모델의 결과에는 설명 대신 레이블별 확률이 있습니다.

정의한 뒤에는 표 형식 데이터나 트레이스에서 얻은 예제에 내장 평가자를 실행하고 다른 평가와 마찬가지로 Phoenix에 다시 기록할 수 있습니다. 구조화된 출력을 반환하므로 실행 간에 결과를 비교하고 다른 평가와 결합할 수 있습니다.

## Phoenix 트레이스에 평가 실행하기

심사 모델과 평가자를 정의했으면 다음 단계는 실제 애플리케이션 데이터에 평가를 실행하는 것입니다. 일반적인 워크플로는 추적된 실행을 평가하고 결과를 Phoenix의 스팬에 다시 첨부하는 것입니다. 첨부한 뒤에는 UI에서 실패와 엣지 케이스를 살펴보고, 실행 간에 동작을 비교하고, 평가 결과를 데이터셋과 실험의 입력으로 사용할 수 있습니다.

**1. 트레이스 스팬 내보내기**

먼저 Phoenix 프로젝트에서 스팬을 표 형식 구조로 내보냅니다.

=== "Python"

    ```python
    from phoenix.client import Client

    client = Client()
    spans_df = client.spans.get_spans_dataframe(project_identifier="agno_travel_agent")
    agent_spans = spans_df[spans_df['span_kind'] == 'AGENT']
    agent_spans
    ```

각 행은 스팬을 나타내며 실행 중에 캡처된 식별자와 어트리뷰트를 포함합니다.

**2. 평가자 입력 준비하기**
다음으로 내보낸 스팬의 필드를 평가자가 기대하는 입력과 일치하도록 선택하거나 변환합니다. 여기에는 다음과 같은 중첩 어트리뷰트를 추출하는 작업이 포함되는 경우가 많습니다.

예: `attributes.input.value` 및 `attributes.output.value`

입력 매핑은 데이터가 트레이스에 저장되는 방식과 평가자가 기대하는 방식의 차이를 메우는 데 도움이 됩니다.

=== "Python"

    ```python
    from phoenix.evals import bind_evaluator

    bound_evaluator = bind_evaluator(
        evaluator=correctness_eval,
        input_mapping={
            "input": "attributes.input.value",
            "output": "attributes.output.value",
        }
    )
    ```

**3. 준비된 데이터에 평가 실행하기**

평가 데이터프레임이 준비되면 모든 표 형식 데이터에 사용하는 것과 같은 API로 평가를 일괄 실행할 수 있습니다.

=== "Python"

    ```python
    from phoenix.evals import async_evaluate_dataframe
    from phoenix.trace import suppress_tracing
    with suppress_tracing():
      results_df = await async_evaluate_dataframe(agent_spans, [bound_evaluator], concurrency=10)
    ```

**4. 결과를 Phoenix에 다시 기록하기**

마지막으로 평가 결과를 스팬 주석으로 Phoenix에 다시 기록합니다. Phoenix는 스팬 식별자를 사용해 평가 출력을 올바른 실행과 연결합니다.

=== "Python"

    ```python
    from phoenix.evals.utils import to_annotation_dataframe

    evaluations = to_annotation_dataframe(dataframe=results_df)
    Client().spans.log_span_annotations_dataframe(dataframe=evaluations)
    ```

기록된 뒤에는 평가 결과가 Phoenix UI에서 트레이스와 함께 표시되므로 실행 동작과 품질을 함께 분석할 수 있습니다.

---
추적된 데이터에 내장 평가를 실행했으니 이제 다음을 할 수 있습니다.

* 실패와 엣지 케이스 살펴보기

* 실행 간에 동작 비교하기

* 평가 결과를 데이터셋과 실험의 입력으로 사용하기

이로써 추적 → 평가 → 분석으로 이어지는 핵심 루프가 완성됩니다.

## 다음 단계

이제 Phoenix의 내장 평가 템플릿으로 평가를 실행하고 실제 애플리케이션 실행에 품질 신호를 첨부할 수 있습니다. 내장 템플릿은 미리 정의된 기준으로 동작을 측정하고 기준선을 세우는 빠른 방법을 제공합니다.

다음으로 평가 워크플로의 일부를 사용자 지정하세요.

- [LLM 엔드포인트 사용자 지정하기](customize-your-llm-endpoint.md): 심사 모델의 동작을 설정하고 다른 제공자나 엔드포인트에 연결합니다.
- [평가 템플릿 사용자 지정하기](customize-eval-template.md): 애플리케이션에 맞는 기준을 정의합니다.
