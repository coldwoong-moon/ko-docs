<!-- 원문: https://docs.langchain.com/langsmith/evaluate-chatbot-tutorial | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 챗봇 평가하기

이 안내에서는 챗봇에 대한 평가를 설정합니다. 평가를 사용하면 데이터 집합에 대해 애플리케이션이 얼마나 잘 동작하는지 측정할 수 있습니다. 이런 통찰을 빠르고 안정적으로 얻을 수 있으면 자신 있게 반복 개선할 수 있습니다.

이 튜토리얼에서 할 일을 간략히 정리하면 다음과 같습니다.

* *성능을 측정할 초기 골든 데이터셋 만들기*
* *성능 측정에 사용할 지표 정의하기*
* *몇 가지 프롬프트나 모델에 대해 평가 실행하기*
* *결과를 수동으로 비교하기*
* *시간에 따른 결과 추적하기*
* *CI/CD에서 실행할 자동화된 테스트 설정하기*

LangSmith가 지원하는 평가 워크플로에 대한 자세한 내용은 [방법 안내](evaluation.md)를 확인하거나 [evaluate](https://reference.langchain.com/python/langsmith/client/Client/evaluate)와 비동기 버전인 [aevaluate](https://reference.langchain.com/python/langsmith/client/Client/aevaluate)의 레퍼런스 문서를 참고하세요.

다룰 내용이 많으니 바로 시작하겠습니다!

## 설정

먼저 이 튜토리얼에 필요한 의존성을 설치합니다. 여기서는 OpenAI를 사용하지만 LangSmith는 어떤 모델과도 함께 사용할 수 있습니다.

=== "pip"

    ```bash
    pip install -U langsmith openai
    ```

=== "uv"

    ```bash
    uv add langsmith openai
    ```

그리고 LangSmith 추적을 활성화하는 환경 변수를 설정합니다.

```bash
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="<Your LangSmith API key>"
export OPENAI_API_KEY="<Your OpenAI API key>"
```

## 데이터셋 만들기

애플리케이션을 테스트하고 평가할 준비를 할 때 첫 단계는 평가할 데이터 포인트를 정의하는 것입니다. 여기서 고려할 측면이 몇 가지 있습니다.

* 각 데이터 포인트의 스키마는 어떠해야 하는가?
* 데이터 포인트를 몇 개나 모아야 하는가?
* 그 데이터 포인트를 어떻게 모아야 하는가?

**스키마:** 각 데이터 포인트는 최소한 애플리케이션의 입력으로 이루어져야 합니다. 가능하다면 예상 출력을 정의하는 것도 매우 유용합니다. 예상 출력은 제대로 동작하는 애플리케이션이 출력할 것으로 기대하는 내용을 나타냅니다. 완벽한 출력을 정의할 수 없는 경우도 많지만 괜찮습니다! 평가는 반복적인 과정입니다. 때로는 RAG에서 가져올 것으로 예상되는 문서나 에이전트가 거칠 것으로 예상되는 단계처럼 각 예제에 더 많은 정보를 정의하고 싶을 수도 있습니다. LangSmith 데이터셋은 매우 유연해 임의의 스키마를 정의할 수 있습니다.

**개수:** 몇 개를 모아야 하는지에 대한 엄격한 규칙은 없습니다. 중요한 것은 대비하고 싶은 엣지 케이스를 적절히 포괄하는 것입니다. 10~50개의 예제만으로도 큰 가치를 얻을 수 있습니다! 처음부터 많은 수를 모으려고 걱정하지 마세요. 시간이 지나면서 언제든지 추가할 수 있고, 또 그래야 합니다!

**수집 방법:** 아마 가장 까다로운 부분일 것입니다. 데이터셋을 모으기로 했다면 실제로 어떻게 해야 할까요? 새 프로젝트를 시작하는 대부분의 팀은 보통 처음 10~20개의 데이터 포인트를 손으로 모으는 것부터 시작합니다. 이런 데이터 포인트로 시작한 뒤 데이터셋은 일반적으로 *살아 있는* 구성물이 되어 시간이 지나면서 커집니다. 보통 실제 사용자가 애플리케이션을 어떻게 사용하는지 보고, 어떤 불편이 있는지 파악한 다음, 그중 몇몇 데이터 포인트를 이 집합으로 옮기면서 커집니다. 데이터를 합성해 생성하는 것처럼 데이터셋을 보강하는 데 사용할 수 있는 방법도 있습니다. 처음에는 그런 방법은 신경 쓰지 말고 \~10~20개의 예제에 손으로 레이블을 붙이는 것을 권장합니다.

데이터셋이 준비되면 LangSmith에 업로드하는 방법이 몇 가지 있습니다. 이 튜토리얼에서는 클라이언트를 사용하지만 UI로 업로드할 수도 있고, UI에서 직접 만들 수도 있습니다.

이 튜토리얼에서는 평가에 사용할 데이터 포인트 5개를 만듭니다. 질의응답 애플리케이션을 평가할 것입니다. 입력은 질문이고 출력은 답변입니다. 질의응답 애플리케이션이므로 예상 답변을 정의할 수 있습니다. 이 데이터셋을 만들고 LangSmith에 업로드하는 방법을 살펴보겠습니다!

```python
from langsmith import Client

client = Client()

# Define dataset: these are your test cases
dataset_name = "QA Example Dataset"
dataset = client.create_dataset(dataset_name)

client.create_examples(
    dataset_id=dataset.id,
    examples=[
        {
            "inputs": {"question": "What is LangChain?"},
            "outputs": {"answer": "A framework for building LLM applications"},
        },
        {
            "inputs": {"question": "What is LangSmith?"},
            "outputs": {"answer": "A platform for observing and evaluating LLM applications"},
        },
        {
            "inputs": {"question": "What is OpenAI?"},
            "outputs": {"answer": "A company that creates Large Language Models"},
        },
        {
            "inputs": {"question": "What is Google?"},
            "outputs": {"answer": "A technology company known for search"},
        },
        {
            "inputs": {"question": "What is Mistral?"},
            "outputs": {"answer": "A company that creates Large Language Models"},
        }
    ]
)
```

이제 LangSmith UI로 가서 `Datasets & Testing` 페이지에서 `QA Example Dataset`을 찾아 클릭하면 새 예제 다섯 개가 있는 것을 볼 수 있습니다.

![테스트 튜토리얼 데이터셋](../../langsmith/img/testing-tutorial-dataset.png.webp)

## 지표 정의하기

데이터셋을 만들었으니 이제 응답을 평가할 지표를 정의할 수 있습니다. 예상 답변이 있으므로 평가의 일부로 이와 비교할 수 있습니다. 하지만 애플리케이션이 **정확히** 그 답변을 출력하리라고 기대하는 것이 아니라 비슷한 답변을 기대합니다. 그래서 평가가 조금 더 까다로워집니다.

정확성을 평가하는 것 외에 답변이 짧고 간결한지도 확인해 보겠습니다. 이것은 조금 더 쉽습니다. 응답의 길이를 측정하는 간단한 Python 함수를 정의하면 됩니다.

이제 이 두 지표를 정의해 보겠습니다.

첫 번째 지표에는 LLM을 사용해 출력이 (예상 출력과 비교해) 올바른지 **판정**합니다. 이러한 **LLM-as-a-judge**는 간단한 함수로 측정하기에는 너무 복잡한 경우에 비교적 흔히 쓰입니다. 여기서 평가에 사용할 프롬프트와 LLM을 직접 정의할 수 있습니다.

```python
import openai
from langsmith import wrappers

openai_client = wrappers.wrap_openai(openai.OpenAI())

eval_instructions = "You are an expert professor specialized in grading students' answers to questions."

def correctness(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
    user_content = f"""You are grading the following question:
{inputs['question']}
Here is the real answer:
{reference_outputs['answer']}
You are grading the following predicted answer:
{outputs['response']}
Respond with CORRECT or INCORRECT:
Grade:"""
    response = openai_client.chat.completions.create(
        model="gpt-5.4-mini",
        temperature=0,
        messages=[
            {"role": "system", "content": eval_instructions},
            {"role": "user", "content": user_content},
        ],
    ).choices[0].message.content
    return response == "CORRECT"
```

응답 길이를 평가하는 것은 훨씬 쉽습니다! 실제 출력이 예상 결과 길이의 2배보다 짧은지 확인하는 간단한 함수를 정의하면 됩니다.

```python
def concision(outputs: dict, reference_outputs: dict) -> bool:
    return int(len(outputs["response"]) < 2 * len(reference_outputs["answer"]))
```

## 평가 실행하기

좋습니다! 그렇다면 평가는 어떻게 실행할까요? 데이터셋과 평가자가 있으니 이제 애플리케이션만 있으면 됩니다! 응답 방법에 대한 지침이 담긴 시스템 메시지를 두고 이를 LLM에 전달하는 간단한 애플리케이션을 만들겠습니다. OpenAI SDK를 직접 사용해 만듭니다.

```python
default_instructions = "Respond to the users question in a short, concise manner (one short sentence)."

def my_app(question: str, model: str = "gpt-5.4-mini", instructions: str = default_instructions) -> str:
    return openai_client.chat.completions.create(
        model=model,
        temperature=0,
        messages=[
            {"role": "system", "content": instructions},
            {"role": "user", "content": question},
        ],
    ).choices[0].message.content
```

이것을 LangSmith 평가로 실행하기 전에, 데이터셋의 입력 키를 호출하려는 함수에 매핑하고 함수의 출력을 기대하는 출력 키에 매핑하는 간단한 래퍼를 정의해야 합니다.

```python
def ls_target(inputs: str) -> dict:
    return {"response": my_app(inputs["question"])}
```

좋습니다! 이제 평가를 실행할 준비가 되었습니다. 실행해 보겠습니다!

```python
experiment_results = client.evaluate(
    ls_target, # Your AI system
    data=dataset_name, # The data to predict and grade over
    evaluators=[concision, correctness], # The evaluators to score the results
    experiment_prefix="openai-5.4-mini", # A prefix for your experiment names to easily identify them
)
```

그러면 URL이 출력됩니다. 클릭하면 평가 결과가 표시됩니다!

![테스트 튜토리얼 실행](../../langsmith/img/testing-tutorial-run.png.webp)

데이터셋 페이지로 돌아가 `Experiments` 탭을 선택하면 이제 실행 한 건의 요약을 볼 수 있습니다!

![테스트 튜토리얼 실행 한 건](../../langsmith/img/testing-tutorial-one-run.png.webp)

이제 다른 모델로 시도해 보겠습니다! `gpt-6.1-sol`을 사용해 봅니다.

```python
def ls_target_v2(inputs: str) -> dict:
    return {"response": my_app(inputs["question"], model="gpt-6.1-sol")}

experiment_results = client.evaluate(
    ls_target_v2,
    data=dataset_name,
    evaluators=[concision, correctness],
    experiment_prefix="openai-5.5",
)
```

그리고 이번에는 GPT-5.5를 사용하면서 답변이 짧아야 한다는 요구를 좀 더 엄격하게 하도록 프롬프트도 업데이트해 보겠습니다.

```python
instructions_v3 = "Respond to the users question in a short, concise manner (one short sentence). Do NOT use more than ten words."

def ls_target_v3(inputs: str) -> dict:
    response = my_app(
        inputs["question"],
        model="gpt-6.1-sol",
        instructions=instructions_v3
    )
    return {"response": response}

experiment_results = client.evaluate(
    ls_target_v3,
    data=dataset_name,
    evaluators=[concision, correctness],
    experiment_prefix="strict-openai-5.5",
)
```

데이터셋 페이지의 `Experiments` 탭으로 돌아가면 이제 세 번의 실행이 모두 표시됩니다!

![테스트 튜토리얼 실행 세 건](../../langsmith/img/testing-tutorial-three-runs.png.webp)

## 결과 비교하기

세 가지 실행을 평가했습니다. 그런데 결과는 어떻게 비교할 수 있을까요? 첫 번째 방법은 `Experiments` 탭에서 실행을 살펴보는 것입니다. 그러면 각 실행의 지표를 개괄적으로 볼 수 있습니다.

![테스트 튜토리얼 지표 비교](../../langsmith/img/testing-tutorial-compare-metrics.png.webp)

더 큰 모델이 회사가 어떤 곳인지 더 잘 알고 있고, 엄격한 프롬프트가 길이에 큰 도움이 되었다는 것을 알 수 있습니다. 하지만 더 자세히 살펴보고 싶다면 어떻게 할까요?

그러려면 비교하려는 모든 실행(여기서는 세 건 모두)을 선택해 비교 보기에서 열면 됩니다. 세 테스트가 모두 나란히 바로 표시됩니다. 일부 셀에는 색이 표시되는데, 이는 *특정 기준선*과 비교한 *특정 지표*의 회귀를 보여 줍니다. 기준선과 지표의 기본값은 자동으로 선택되지만 직접 변경할 수 있습니다. `Display` 컨트롤을 사용해 표시할 열과 지표를 선택할 수도 있습니다. 위쪽의 아이콘을 클릭하면 개선되거나 회귀한 실행만 보이도록 자동으로 필터링할 수도 있습니다.

![테스트 튜토리얼 실행 비교](../../langsmith/img/testing-tutorial-compare-runs.png.webp)

더 많은 정보를 보려면 행에 마우스를 올릴 때 나타나는 `Expand` 버튼을 선택해 더 자세한 정보가 담긴 사이드 패널을 열 수도 있습니다.

![테스트 튜토리얼 사이드 패널](../../langsmith/img/testing-tutorial-side-panel.png.webp)

## CI/CD에서 실행할 자동화된 테스트 설정하기

일회성으로 실행해 보았으니 이제 자동으로 실행되도록 설정할 수 있습니다. CI/CD에서 실행하는 pytest 파일에 포함하기만 하면 되므로 꽤 쉽습니다. 이때 결과를 기록하기만 할 수도 있고, 통과 여부를 결정하는 기준을 설정할 수도 있습니다. 예를 들어 생성된 응답 중 항상 최소 80%가 `length` 검사를 통과하도록 하려면 다음과 같은 테스트로 설정할 수 있습니다.

```python
def test_length_score() -> None:
    """Test that the length score is at least 80%."""
    experiment_results = client.evaluate(
        ls_target, # Your AI system
        data=dataset_name, # The data to predict and grade over
        evaluators=[concision, correctness], # The evaluators to score the results
    )
    scores = [
        result.score
        for row in experiment_results
        for result in row["evaluation_results"]["results"]
        if result.key == "concision"
    ]
    assert sum(scores) / len(scores) >= 0.8, "Aggregate score should be at least .8"
```

## 시간에 따른 결과 추적하기

이제 이 실험들이 자동으로 실행되므로 시간에 따른 결과를 추적하고 싶을 것입니다. 데이터셋 페이지의 전체 `Experiments` 탭에서 할 수 있습니다. 기본적으로 시간에 따른 평가 지표가 표시됩니다(빨간색으로 강조). 또한 코드의 브랜치와 쉽게 연결할 수 있도록 git 지표도 자동으로 추적합니다(노란색으로 강조).

![테스트 튜토리얼 시간에 따른 결과](../../langsmith/img/testing-tutorial-over-time.png.webp)

## 결론

이 튜토리얼은 여기까지입니다!

초기 테스트 세트를 만들고, 평가 지표를 정의하고, 실험을 실행하고, 수동으로 비교하고, CI/CD를 설정하고, 시간에 따른 결과를 추적하는 방법을 살펴보았습니다. 이를 통해 자신 있게 반복 개선할 수 있습니다.

이것은 시작일 뿐입니다. 앞서 말했듯이 평가는 계속되는 과정입니다. 예를 들어 평가하려는 데이터 포인트는 시간이 지나면서 계속 바뀔 가능성이 큽니다. 살펴볼 만한 평가자의 유형도 많습니다. 이에 대한 정보는 [방법 안내](evaluation.md)를 확인하세요.

또한 이런 "오프라인" 방식 외에도 데이터를 평가하는 다른 방법이 있습니다(예: 프로덕션 데이터를 평가할 수 있습니다). 온라인 평가에 대한 자세한 내용은 [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md)를 확인하세요.

## 참고 코드

??? note "클릭하면 하나로 합친 코드 스니펫을 볼 수 있습니다"

    ```python
    import openai
    from langsmith import Client, wrappers

    # Application code
    openai_client = wrappers.wrap_openai(openai.OpenAI())

    default_instructions = "Respond to the users question in a short, concise manner (one short sentence)."

    def my_app(question: str, model: str = "gpt-5.4-mini", instructions: str = default_instructions) -> str:
        return openai_client.chat.completions.create(
            model=model,
            temperature=0,
            messages=[
                {"role": "system", "content": instructions},
                {"role": "user", "content": question},
            ],
        ).choices[0].message.content

    client = Client()

    # Define dataset: these are your test cases
    dataset_name = "QA Example Dataset"
    dataset = client.create_dataset(dataset_name)

    client.create_examples(
        dataset_id=dataset.id,
        examples=[
            {
                "inputs": {"question": "What is LangChain?"},
                "outputs": {"answer": "A framework for building LLM applications"},
            },
            {
                "inputs": {"question": "What is LangSmith?"},
                "outputs": {"answer": "A platform for observing and evaluating LLM applications"},
            },
            {
                "inputs": {"question": "What is OpenAI?"},
                "outputs": {"answer": "A company that creates Large Language Models"},
            },
            {
                "inputs": {"question": "What is Google?"},
                "outputs": {"answer": "A technology company known for search"},
            },
            {
                "inputs": {"question": "What is Mistral?"},
                "outputs": {"answer": "A company that creates Large Language Models"},
            }
        ]
    )

    # Define evaluators
    eval_instructions = "You are an expert professor specialized in grading students' answers to questions."

    def correctness(inputs: dict, outputs: dict, reference_outputs: dict) -> bool:
        user_content = f"""You are grading the following question:
    {inputs['question']}
    Here is the real answer:
    {reference_outputs['answer']}
    You are grading the following predicted answer:
    {outputs['response']}
    Respond with CORRECT or INCORRECT:
    Grade:"""
        response = openai_client.chat.completions.create(
            model="gpt-5.4-mini",
            temperature=0,
            messages=[
                {"role": "system", "content": eval_instructions},
                {"role": "user", "content": user_content},
            ],
        ).choices[0].message.content
        return response == "CORRECT"

    def concision(outputs: dict, reference_outputs: dict) -> bool:
        return int(len(outputs["response"]) < 2 * len(reference_outputs["answer"]))

    # Run evaluations
    def ls_target(inputs: str) -> dict:
        return {"response": my_app(inputs["question"])}

    experiment_results_v1 = client.evaluate(
        ls_target, # Your AI system
        data=dataset_name, # The data to predict and grade over
        evaluators=[concision, correctness], # The evaluators to score the results
        experiment_prefix="openai-5.4-mini", # A prefix for your experiment names to easily identify them
    )

    def ls_target_v2(inputs: str) -> dict:
        return {"response": my_app(inputs["question"], model="gpt-6.1-sol")}

    experiment_results_v2 = client.evaluate(
        ls_target_v2,
        data=dataset_name,
        evaluators=[concision, correctness],
        experiment_prefix="openai-5.5",
    )

    instructions_v3 = "Respond to the users question in a short, concise manner (one short sentence). Do NOT use more than ten words."

    def ls_target_v3(inputs: str) -> dict:
        response = my_app(
            inputs["question"],
            model="gpt-6.1-sol",
            instructions=instructions_v3
        )
        return {"response": response}

    experiment_results_v3 = client.evaluate(
        ls_target_v3,
        data=dataset_name,
        evaluators=[concision, correctness],
        experiment_prefix="strict-openai-5.5",
    )
    ```
