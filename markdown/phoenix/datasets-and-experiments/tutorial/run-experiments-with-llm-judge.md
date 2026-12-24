<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/tutorial/run-experiments-with-llm-judge | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 심사자로서의 LLM으로 실험 실행하기

주관적인 품질 평가를 위한 심사자로서의 LLM 평가자를 사용해 AI 애플리케이션을 체계적으로 평가하는 실험을 정의하고 실행하는 방법을 배웁니다.

- **[전체 TypeScript 튜토리얼을 보며 따라 하기](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/experiments-quickstart)**

    처음부터 끝까지 다루는 TypeScript 튜토리얼

다음으로 심사자로서의 LLM을 사용해 구체적이고 주관적인 기준으로 에이전트 출력에 점수를 매기는 반복 가능한 실험을 실행합니다. 이러한 평가는 정답이 없거나 품질에 대한 기대를 프롬프트로 명확하게 정의할 수 있는 경우에 잘 맞습니다.

## 심사자로서의 LLM 평가자

**심사자로서의 LLM 평가자**는 LLM을 사용해 출력 품질을 평가합니다. 관련성, 유용성, 추론 품질, 실행 가능성을 평가할 때처럼 정확성을 규칙으로 표현하기 어려울 때 특히 유용합니다.

이 평가자는 직접 정의한 기준을 사용하므로 참조 출력이 있거나 없는 데이터셋 모두에 적합합니다.

## 전체 에이전트 성능을 위한 심사자로서의 LLM 평가자

이 실험은 심사자로서의 LLM 평가자를 사용해 지원 에이전트의 전체 성능을 평가합니다. 이를 통해 코드 기반 평가자로는 측정하기 어려운 실행 가능성과 유용성 같은 주관적 품질을 평가할 수 있습니다.

### 태스크 함수 정의하기

태스크 함수는 Phoenix가 데이터셋의 각 예제에 대해 호출하는 함수입니다. 데이터셋의 입력(이 경우 `query` 필드)을 받아 평가할 출력을 반환합니다.

이 예제에서 태스크 함수는 데이터셋 입력에서 쿼리를 추출하고, 도구 호출과 추론을 포함한 전체 지원 에이전트를 실행하고, 에이전트의 응답을 반환합니다.

=== "Python"

    ```python
    def my_support_agent_task(input):
        """
        Task function that will be run on each row of the dataset.
        """
        query = input.get("query")

        # Call the agent with the query
        response = support_agent.run(query)
        return response.content
    ```

### 심사자로서의 LLM 평가자 정의하기

에이전트의 응답이 실행 가능하고 유용한지 평가하는 심사자로서의 LLM 평가자를 만듭니다. 평가자는 좋은 응답의 기준을 정의하는 프롬프트 템플릿을 사용합니다.

=== "Python"

    ```python
    # Define LLM Judge Evaluator checking for Actionable Responses
    from phoenix.evals import ClassificationEvaluator, LLM
    from phoenix.client.resources.experiments.types import EvaluationResult

    # Define Prompt Template
    support_response_actionability_judge = """
    You are evaluating a customer support agent's response.

    Determine whether the response is ACTIONABLE and helps resolve the user's issue.

    Mark the response as CORRECT if it:
    - Directly addresses the user's specific question
    - Provides concrete steps, guidance, or information
    - Clearly routes the user toward a solution

    Mark the response as INCORRECT if it:
    - Is generic, vague, or non-specific
    - Avoids answering the question
    - Provides no clear next steps
    - Deflects with phrases like "contact support" without guidance

    User Query:
    {input.query}

    Agent Response:
    {output}

    Return only one label: "correct" or "incorrect".
    """

    # Create Evaluator
    actionability_judge = ClassificationEvaluator(
        name="actionability-judge",
        prompt_template=support_response_actionability_judge,
        llm=LLM(model="gpt-5", provider="openai"),
        choices={"correct": 1.0, "incorrect": 0.0},
    )

    def call_actionability_judge(input, output):
        """
        Runs the actionability judge and returns its result.
        Phoenix names the annotation after this function: call_actionability_judge.
        """
        results = actionability_judge.evaluate({
            "input": input,
            "output": output
        })
        result = results[0]
        return EvaluationResult(
            score=result.score,
            label=result.label,
            explanation=result.explanation
        )
    ```

### 실험 실행하기

데이터셋에 실험을 실행합니다.

=== "Python"

    ```python
    from phoenix.client.experiments import run_experiment

    experiment = run_experiment(
        dataset=dataset,
        task=my_support_agent_task,
        evaluators=[call_actionability_judge],
        experiment_name="support agent",
        experiment_description="Initial support agent evaluation using actionability judge to measure how actionable and helpful the agent's responses are",
    )
    ```

Phoenix는 각 결과를 평가자 이름의 주석으로 저장합니다. Python에서 평가자는 `call_actionability_judge` 함수이므로 주석은 `call_actionability_judge`입니다. TypeScript에서 주석은 `actionability-judge`입니다.

Phoenix UI에서 실험을 클릭해 결과를 살펴볼 수 있습니다.

- **전체 에이전트 트레이스**를 사용하면 모든 실행을 자세히 살펴보며 정확한 입력, 에이전트의 추론, 도구 호출, 응답을 볼 수 있습니다. 에이전트의 동작을 이해하고 예제의 점수가 낮을 때 디버깅하는 데 유용합니다.
- **예제별 점수와 레이블**은 LLM 심사자가 어떤 입력을 높거나 낮게 평가했는지 보여 주므로 패턴을 찾고 개선할 곳의 우선순위를 정할 수 있습니다.
- **평가자 설명**은 심사자가 각 점수를 *왜* 매겼는지 알려 주므로 구체적인 실패 유형을 고칠 수 있습니다.
- 실행 전반의 **집계 메트릭**을 사용하면 시간에 따라 실험을 비교하고 품질이 개선되는지 추적할 수 있습니다.

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/datasets-and-experiments/tutorial/llm-judge-experiment.mp4)

*심사자로서의 LLM 평가자로 실험 실행하기*

# 다음 단계

심사자로서의 LLM 평가자로 실험을 실행하는 방법을 배웠으므로, 정답이 있을 때는 코드 기반 평가자를 사용할 수도 있습니다.

- **[코드 평가로 실험 실행하기](run-experiments-with-code-evals.md)**

    코드 평가 실험

- **[워크플로에서 실험으로 반복 개선하기](iteration-workflow-experiments.md)**

    반복 워크플로 개요
