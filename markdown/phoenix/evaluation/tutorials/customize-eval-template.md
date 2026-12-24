<!-- 원문: https://arize.com/docs/phoenix/evaluation/tutorials/customize-eval-template | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가 템플릿 사용자 지정하기

내장 평가 템플릿은 많은 일반적인 평가 패턴을 다루지만 애플리케이션별 요구 사항을 모두 담을 수는 없습니다. 평가가 도메인 지식, 작업 제약, 제품에 대한 기대에 따라 달라질 때 사용자 지정 평가자를 정의하면 이러한 기준을 명시할 수 있습니다.

Phoenix에서 평가 템플릿을 사용자 지정하려면 심사자 프롬프트를 다듬고, 심사자가 보는 내용을 제어하고, 실행 전반에서 일관되고 실행 가능한 출력을 정의합니다.

함께 제공되는 프로젝트에 실행할 수 있는 코드가 있습니다.

- **[TypeScript 튜토리얼](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/langchain-quickstart)**

    실행할 수 있는 예제가 있는 TypeScript 프로젝트

---

## 사용자 지정 평가자의 동작 방식

사용자 지정 평가자는 심사 모델이 특정 결정을 내리도록 안내하는 프롬프트 템플릿으로 정의됩니다. 가장 효과적인 템플릿은 심사자가 정보를 읽고 추론하는 순서를 그대로 따릅니다.

**심사자의 역할과 작업을 정의하는 것으로 시작합니다.**

프롬프트는 개방형 질문을 하기보다 루브릭처럼 동작해야 합니다. 무엇을 평가하는지, 심사자가 어떤 기준을 적용해야 하는지 명확하게 밝혀야 합니다. 명시적인 지시는 판단을 재현하기 쉽게 만들고, 모호한 표현은 일관되지 않은 결과로 이어집니다.

**다음으로 평가할 데이터를 제시합니다.**

대부분의 경우 출력을 만든 입력과 출력 자체가 포함됩니다. 일부 평가에는 검색된 문서나 참조 자료 같은 추가 컨텍스트가 필요하지만 필요할 때만 포함해야 합니다. 데이터의 각 부분에 명확한 레이블을 붙이고 일관된 형식을 사용하면 모호함을 줄이는 데 도움이 됩니다. 많은 템플릿은 경계를 명확히 하기 위해 구분된 섹션(예: BEGIN DATA / END DATA)을 사용합니다.

**마지막으로 허용되는 출력을 제한합니다.**

대부분의 사용자 지정 평가자는 예제마다 레이블 하나를 반환하는 분류 형태의 출력을 사용합니다. correct / incorrect나 relevant / irrelevant 같은 레이블은 실행 간에 비교하기 쉽고 Phoenix의 기록 및 분석 도구와 깔끔하게 통합됩니다. 다른 출력 형식도 가능하지만 일반적으로 범주형 레이블이 가장 안정적이고 해석하기 쉬운 출발점입니다.

## 사용자 지정 평가자 정의하기

아래 예제는 여행 계획 에이전트에 맞게 조정한 내장 정확성 평가의 사용자 지정 버전입니다. 일반적인 템플릿과 비교하면 이 버전은 필수 정보, 예산의 명확성, 현지 맥락에 대한 애플리케이션별 기대를 담고 있습니다.

이러한 기준을 명시하면 결과로 얻는 평가 신호가 더 많은 정보를 담게 되고, 구체적인 개선 영역을 찾는 데 더 유용해집니다.

=== "Python"

    ```python
    CUSTOM_CORRECTNESS_TEMPLATE = """You are an expert evaluator judging whether a travel planner agent's response is correct. The agent is a friendly travel planner that must combine multiple tools to create a trip plan with: (1) essential info, (2) budget breakdown, and (3) local flavor/experiences.

    CORRECT - The response:
    - Accurately addresses the user's destination, duration, and stated interests
    - Includes essential travel info (e.g., weather, best time to visit, key attractions, etiquette) for the destination
    - Includes a budget or cost breakdown appropriate to the destination and trip duration
    - Includes local experiences, cultural highlights, or authentic recommendations matching the user's interests
    - Is factually accurate, logically consistent, and helpful for planning the trip
    - Uses precise, travel-appropriate terminology

    INCORRECT - The response contains any of:
    - Factual errors about the destination, costs, or local info
    - Missing essential info when the user asked for a full trip plan
    - Missing or irrelevant budget information for the given destination/duration
    - Missing or generic local experiences that do not match the user's interests
    - Wrong destination, duration, or interests addressed
    - Contradictions, misleading statements, or unhelpful/off-topic content

    [BEGIN DATA]
    ************
    [User Input]:
    {{input}}

    ************
    [Travel Plan]:
    {{output}}
    ************
    [END DATA]

    Focus on factual accuracy and completeness of the trip plan (essentials, budget, local flavor). Is the output correct or incorrect?"""
    ```

## 사용자 지정 평가자 만들기

템플릿을 정의한 뒤에는 지원되는 모든 심사 모델을 사용해 사용자 지정 평가자를 만들 수 있습니다. 이 예제는 내장된 기본 OpenAI LLM 모델을 사용하지만 어떤 심사 모델이든 사용할 수 있습니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator
    from phoenix.evals.llm import LLM

    llm = LLM(
        provider="openai",
        model="gpt-6-luna",
        client="openai",
    )

    custom_correctness_evaluator = ClassificationEvaluator(
        name = "custom_correctness",
        llm = llm,
        prompt_template=CUSTOM_CORRECTNESS_TEMPLATE,
        choices={"correct": 1, "incorrect": 0}
    )
    ```

## 추적된 데이터에 평가자 실행하기

정의한 뒤에는 개별 예제에 대해서나 트레이스에서 얻은 데이터에 대해 일괄로, 내장 템플릿과 같은 방식으로 사용자 지정 평가자를 실행할 수 있습니다.

**1. 트레이스 스팬 내보내기**

먼저 Phoenix 프로젝트에서 스팬을 내보냅니다.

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
        evaluator=custom_correctness_eval,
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

## 모범 사례

사용자 지정 평가자는 표현에 민감합니다. 작은 변경도 평가 동작에 큰 영향을 줄 수 있으므로 프롬프트는 신중하게 작성하고 초점을 유지해야 합니다.

심사자가 무엇을 평가하고 무엇을 무시해야 하는지 명시하세요. 정확성이 특정 사실, 제약, 가정에 달려 있으면 템플릿에 직접 포함하세요.

대부분의 작업에서 범주형 판단이 숫자 점수보다 신뢰할 수 있습니다. 숫자 평점은 척도와 상대적 크기에 대한 추론을 요구하므로 추가적인 변동을 일으키는 경우가 많습니다. 숫자 출력을 사용한다면 각 값에 명확하고 모호하지 않은 정의가 있어야 합니다.

## 다음 단계

이제 애플리케이션이 성공을 정의하는 방식을 반영한 사용자 지정 평가 템플릿으로 내장 평가를 넘어설 수 있습니다.

더 많은 평가 패턴과 API는 [SDK 평가자](../how-to-evals.md)를 참고하세요.
