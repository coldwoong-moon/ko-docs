<!-- 원문: https://docs.langchain.com/langsmith/openevals | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# openevals 패키지로 평가 실행하기

LangSmith에서 오픈 소스 openevals 및 agentevals 패키지를 사용해 평가를 실행합니다.

LangSmith는 오픈 소스 `openevals` 패키지와 통합되어, 평가의 출발점으로 사용할 수 있는 평가 유틸리티와 프롬프트 모음을 제공합니다.

!!! note

    이 사용 안내에서는 한 가지 평가자 유형(LLM-as-a-judge)을 설정하고 실행하는 방법을 보여 줍니다. 사용 예제가 있는 평가 유틸리티와 프롬프트의 전체 목록은 [openevals](https://github.com/langchain-ai/openevals)와 [agentevals](https://github.com/langchain-ai/agentevals) 저장소를 참고하세요.

## 설정

LLM-as-a-judge 평가자를 사용하려면 `openevals` 패키지를 설치해야 합니다.

=== "Python"

    ```bash
    pip install -U openevals
    ```

OpenAI API 키도 환경 변수로 설정해야 하지만 다른 제공자를 선택할 수도 있습니다.

```bash
export OPENAI_API_KEY="your_openai_api_key"
```

평가를 실행하기 위해 Python에서는 LangSmith의 [pytest](pytest.md) 통합을, TypeScript에서는 [Vitest/Jest](vitest-jest.md)를 사용합니다. `openevals`는 [`evaluate`](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate) 메서드와도 매끄럽게 통합됩니다. 설정 방법은 [해당 안내](pytest.md)를 참고하세요.

## 평가자 실행하기

일반적인 흐름은 간단합니다. `openevals`에서 평가자나 팩토리 함수를 임포트한 다음, 테스트 파일에서 입력, 출력, 참조 출력으로 실행합니다. LangSmith는 평가자의 결과를 피드백으로 자동 기록합니다.

모든 평가자가 각 매개변수를 필요로 하지는 않는다는 점에 유의하세요(예를 들어 정확한 일치 평가자는 출력과 참조 출력만 필요합니다). 또한 LLM-as-a-judge 프롬프트에 추가 변수가 필요하다면 kwargs로 전달해 프롬프트에 채워 넣을 수 있습니다.

테스트 파일을 다음과 같이 설정합니다.

=== "Python"

    ```python
    import pytest
    from langsmith import testing as t
    from openevals.llm import create_llm_as_judge
    from openevals.prompts import CORRECTNESS_PROMPT

    correctness_evaluator = create_llm_as_judge(
        prompt=CORRECTNESS_PROMPT,
        feedback_key="correctness",
        model="openai:gpt-5.4-mini",
    )

    # Mock standin for your application
    def my_llm_app(inputs: dict) -> str:
        return "Doodads have increased in price by 10% in the past year."

    @pytest.mark.langsmith
    def test_correctness():
        inputs = "How much has the price of doodads changed in the past year?"
        reference_outputs = "The price of doodads has decreased by 50% in the past year."
        outputs = my_llm_app(inputs)

        t.log_inputs({"question": inputs})
        t.log_outputs({"answer": outputs})
        t.log_reference_outputs({"answer": reference_outputs})

        correctness_evaluator(
            inputs=inputs,
            outputs=outputs,
            reference_outputs=reference_outputs
        )
    ```

`feedback_key`/`feedbackKey` 매개변수는 실험에서 피드백의 이름으로 사용됩니다.

터미널에서 평가를 실행하면 다음과 비슷한 결과가 나옵니다.

![미리 만들어진 평가자의 터미널 결과](../../langsmith/img/prebuilt-eval-result.png.webp)

LangSmith에 데이터셋을 이미 만들었다면 평가자를 `evaluate` 메서드에 직접 전달할 수도 있습니다. Python을 사용한다면 `langsmith>=0.3.11`이 필요합니다.

=== "Python"

    ```python
    from langsmith import Client
    from openevals.llm import create_llm_as_judge
    from openevals.prompts import CONCISENESS_PROMPT

    client = Client()
    conciseness_evaluator = create_llm_as_judge(
        prompt=CONCISENESS_PROMPT,
        feedback_key="conciseness",
        model="openai:gpt-5.4-mini",
    )

    experiment_results = client.evaluate(
        # This is a dummy target function, replace with your actual LLM-based system
        lambda inputs: "What color is the sky?",
        data="Sample dataset",
        evaluators=[
            conciseness_evaluator
        ]
    )
    ```

사용할 수 있는 평가 유틸리티와 프롬프트의 전체 목록은 [openevals](https://github.com/langchain-ai/openevals)와 [agentevals](https://github.com/langchain-ai/agentevals) 저장소를 참고하세요.
