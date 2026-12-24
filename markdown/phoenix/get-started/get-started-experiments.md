<!-- 원문: https://arize.com/docs/phoenix/get-started/get-started-experiments | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험 실행하기

실험은 데이터셋에 대해 에이전트를 실행하고 각 출력을 평가하므로, 프롬프트나 모델을 비교하고 회귀를 잡아낼 수 있습니다. 실험은 세 부분으로 이루어집니다.

- **데이터셋**: 입력과 예상 출력이 있는 테스트 케이스.
- **태스크**: 새 프롬프트처럼 테스트하려는 변경 사항.
- **평가자**: 각 출력을 평가하는 코드 또는 LLM 심사자.

아래 예제는 [추적 설정하기](get-started-tracing.md)의 지원 에이전트를 고객 질문 세 개로 테스트합니다. 첫 번째 실행은 에이전트의 프롬프트를 사용하며, 모델이 상점의 정책을 모르기 때문에 점수가 0에 가깝습니다. 두 번째 실행은 정책을 추가하며 점수가 1에 가깝습니다. OpenAI API 키가 필요합니다.

## 두 실험 실행하기

코드를 직접 작성하거나 코딩 에이전트가 작성하고 실행하게 하세요.

=== "Manual"

    === "Python"

        ```bash
        pip install arize-phoenix-client arize-phoenix-evals openai
        export OPENAI_API_KEY=<your-api-key>
        export PHOENIX_ENDPOINT=http://localhost:6006
        ```

        `evaluate.py`로 저장하고 `python evaluate.py`를 실행하세요.

        ```python
        from openai import OpenAI
        from phoenix.client import Client
        from phoenix.evals import LLM, bind_evaluator, create_classifier

        phoenix = Client()  # reads PHOENIX_ENDPOINT, default http://localhost:6006
        openai = OpenAI()

        dataset = phoenix.datasets.create_dataset(
            name="support-agent-policy-questions",
            examples=[
                {
                    "input": {"question": "How do I return a jacket that doesn't fit?"},
                    "output": {
                        "expected_answer": "Start a return within 30 days of delivery; the jacket must be unworn with the tags attached. The return label costs $5.95, deducted from the refund."
                    },
                },
                {
                    "input": {
                        "question": "I was charged twice for order #51877. Can you refund the second charge?"
                    },
                    "output": {
                        "expected_answer": "The second charge is a temporary card authorization, not a charge. It drops off within 3 business days, so no refund is needed."
                    },
                },
                {
                    "input": {"question": "Do you ship to Canada, and will I pay customs fees?"},
                    "output": {
                        "expected_answer": "Yes. Shipping to Canada is a flat $12, and duties and taxes are collected at checkout, so nothing is due on delivery."
                    },
                },
            ],
        )

        judge = create_classifier(
            name="correctness",
            llm=LLM(provider="openai", model="gpt-5-mini"),
            prompt_template="""Compare the provided answer to the reference answer.
        Label true if it states the same policy: same time limits, fees, and conditions, in any wording.
        Label false if it contradicts the reference, hedges, or leaves out a fee, limit, or condition.

        Reference answer: {{reference}}
        Provided answer: {{output}}""",
            choices={"true": 1.0, "false": 0.0},
        )

        # The expected output is {"expected_answer": ...}; hand the judge just the answer.
        correctness = bind_evaluator(
            evaluator=judge, input_mapping={"reference": "reference.expected_answer"}
        )

        def run(system_prompt, name):
            def task(input):
                response = openai.chat.completions.create(
                    model="gpt-5-mini",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": input["question"]},
                    ],
                )
                return response.choices[0].message.content

            return phoenix.experiments.run_experiment(
                dataset=dataset, task=task, evaluators=[correctness], experiment_name=name
            )

        BASELINE = "You are a customer support agent for an online store. Answer the customer's question."
        WITH_POLICY = f"""{BASELINE}

        Store policy:
        - Returns: within 30 days of delivery, unworn with tags attached. The return label costs $5.95, deducted from the refund.
        - A second charge for the same order is a temporary card authorization. It drops off within 3 business days; no refund is needed.
        - Shipping to Canada: a flat $12. Duties and taxes are collected at checkout, so nothing is due on delivery."""

        run(BASELINE, "baseline")
        run(WITH_POLICY, "with-policy")
        ```

=== "With your coding agent"

    코딩 에이전트에는 [Phoenix에 대한 접근 권한](../integrations/developer-tools/coding-agents.md)과 셸의 `OPENAI_API_KEY`가 필요합니다. 다음 프롬프트를 전달하세요.

    ```text
    Follow https://arize.com/docs/phoenix/get-started/get-started-experiments. Create its dataset, run the baseline and with-policy experiments, and compare their scores.
    ```

    에이전트가 데이터셋을 만들고, 두 실험을 모두 실행하고, 각 실행의 점수를 보고합니다.

## 실행 비교하기

`support-agent-policy-questions` 데이터셋을 열고 **Experiments** 탭을 선택합니다. `baseline`을 연 다음 **comparisons** 아래에서 `with-policy`를 추가합니다. 같은 데이터셋과 심사자에서 점수가 더 높다면 변경이 도움이 된 것입니다. correctness 레이블에 마우스를 올리면 심사자의 설명을 읽을 수 있습니다. 전체 과정은 [결과와 에이전트 단계 비교하기](https://arize.com/docs/phoenix/learn/compare-experiments)를 참고하세요.

## 다음 단계

- [코딩 에이전트 연결하기](../integrations/developer-tools/coding-agents.md): 코딩 에이전트에 트레이스, 데이터셋, 실험을 제공합니다.
- [프롬프트](../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전 관리하고, 테스트하고, 개선합니다.
- [실험](../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고, 변형을 비교하고, 시간에 따른 품질을 추적합니다.
- [빠른 시작 코드](https://github.com/Arize-ai/phoenix/tree/main/examples/docs): 바로 실행할 수 있는 전체 빠른 시작 코드입니다.
