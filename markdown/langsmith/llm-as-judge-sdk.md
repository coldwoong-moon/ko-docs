<!-- 원문: https://docs.langchain.com/langsmith/llm-as-judge-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM-as-a-judge 평가자를 정의하는 방법

LLM 애플리케이션은 하나의 정답이 없는 대화형 텍스트를 생성하는 경우가 많아 평가하기 어려울 수 있습니다.

이 안내는 [LangSmith SDK](https://reference.langchain.com/python/langsmith/observability/sdk)를 사용해 [오프라인 평가](evaluation-concepts.md#offline-evaluations)용 [LLM-as-a-judge 평가자](evaluation-concepts.md#llm-as-judge)를 정의하는 방법을 보여 줍니다.

!!! tip

    빠르게 시작하려면 바로 사용할 수 있는 LLM-as-a-judge 평가자를 제공하는 [openevals](openevals.md)를 사용하세요.

!!! note

    SDK는 [결정 모델 평가자](decision-model-evaluator.md)를 지원하지 않습니다. 이 평가자는 Jev 같은 결정 모델을 심사자로 사용합니다. 만들려면 UI를 사용하세요.

## 직접 LLM-as-a-judge 평가자 만들기

평가자 로직을 완전히 제어하려면 직접 LLM-as-a-judge 평가자를 만들고 LangSmith SDK([Python](https://reference.langchain.com/python/langsmith) / [TypeScript](https://reference.langchain.com/javascript/langsmith))로 실행하세요.

`langsmith>=0.2.0`이 필요합니다.

LLM-as-a-judge 평가자는 세 가지 핵심 요소로 구성됩니다.

1. **평가자 함수**: 예제 입력과 애플리케이션 출력을 받아 LLM으로 품질에 점수를 매기는 함수. 불리언, 숫자, 문자열 또는 점수 정보를 담은 딕셔너리를 반환해야 합니다.
1. **대상 함수**: 평가 대상인 애플리케이션 로직(관측을 위해 [`@traceable`](https://reference.langchain.com/python/langsmith/run_helpers/traceable)로 감쌉니다).
1. **데이터셋과 평가**: 테스트 예제의 데이터셋과, 각 예제에서 대상 함수를 실행하고 평가자를 적용하는 `evaluate()` 함수.

### 예제

```python
from langsmith import evaluate, traceable, wrappers, Client
from openai import OpenAI
from pydantic import BaseModel

# Wrap the OpenAI client to automatically trace all LLM calls
oai_client = wrappers.wrap_openai(OpenAI())

# 1. Define your evaluator function
# This function receives the inputs and outputs from each test example
def valid_reasoning(inputs: dict, outputs: dict) -> bool:
    """Use an LLM to judge if the reasoning and the answer are consistent."""
    # Define the evaluation criteria
    instructions = """
Given the following question, answer, and reasoning, determine if the reasoning
for the answer is logically valid and consistent with the question and the answer."""

    # Use structured output to get a boolean score
    class Response(BaseModel):
        reasoning_is_valid: bool

    # Construct the prompt with the actual inputs and outputs
    msg = f"Question: {inputs['question']}\nAnswer: {outputs['answer']}\nReasoning: {outputs['reasoning']}"

    # Call the LLM to judge the output
    response = oai_client.beta.chat.completions.parse(
        model="gpt-6.1-sol",
        messages=[{"role": "system", "content": instructions}, {"role": "user", "content": msg}],
        response_format=Response
    )

    # Return the boolean score
    return response.choices[0].message.parsed.reasoning_is_valid

# 2. Define your target function (the application being evaluated)
# The @traceable decorator logs traces to LangSmith for debugging
@traceable
def dummy_app(inputs: dict) -> dict:
    return {"answer": "hmm i'm not sure", "reasoning": "i didn't understand the question"}

# 3. Create a dataset with test examples
ls_client = Client()
dataset = ls_client.create_dataset("big questions")
examples = [
    {"inputs": {"question": "how will the universe end"}},
    {"inputs": {"question": "are we alone"}},
]
ls_client.create_examples(dataset_id=dataset.id, examples=examples)

# 4. Run the evaluation
# This runs dummy_app on each example and applies the valid_reasoning evaluator
results = evaluate(
    dummy_app,              # Your application function
    data=dataset,           # Dataset to evaluate on
    evaluators=[valid_reasoning]  # List of evaluator functions
)
```

## 참조 출력 사용하기

데이터셋 예제에 참조 출력(기대하는 답)이 있으면 평가자 함수의 매개변수로 `reference_outputs`를 받을 수 있습니다. LangSmith는 이 매개변수를 선언한 모든 평가자에 예제의 참조 출력을 자동으로 제공합니다.

=== "Python"

    ```python
    from langsmith import evaluate, traceable, wrappers, Client
    from openai import OpenAI
    from pydantic import BaseModel

    # Wrap the OpenAI client to automatically trace all LLM calls
    oai_client = wrappers.wrap_openai(OpenAI())

    # Define an evaluator that checks the answer against a reference answer
    def matches_expected(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
        """Use an LLM to judge if the actual answer matches the expected answer."""
        instructions = """
    Given a question, an expected answer, and an actual answer, determine if the
    actual answer is semantically equivalent to the expected answer."""

        class Response(BaseModel):
            answers_match: bool

        msg = (
            f"Question: {inputs['question']}\n"
            f"Expected answer: {reference_outputs['answer']}\n"
            f"Actual answer: {outputs['answer']}"
        )

        response = oai_client.beta.chat.completions.parse(
            model="gpt-6.1-sol",
            messages=[{"role": "system", "content": instructions}, {"role": "user", "content": msg}],
            response_format=Response,
        )

        return response.choices[0].message.parsed.answers_match

    @traceable
    def my_app(inputs: dict) -> dict:
        # Your application logic here
        return {"answer": "Paris"}

    # Create a dataset with reference outputs (expected answers)
    ls_client = Client()
    dataset = ls_client.create_dataset("geography-qa")
    examples = [
        {
            "inputs": {"question": "What is the capital of France?"},
            "outputs": {"answer": "Paris"},
        },
        {
            "inputs": {"question": "What is the capital of Germany?"},
            "outputs": {"answer": "Berlin"},
        },
    ]
    ls_client.create_examples(dataset_id=dataset.id, examples=examples)

    results = evaluate(
        my_app,
        data=dataset,
        evaluators=[matches_expected]
    )
    ```

사용자 지정 평가자를 작성하는 방법은 [코드 평가자를 정의하는 방법(SDK)](code-evaluator-sdk.md)을 참고하세요.
