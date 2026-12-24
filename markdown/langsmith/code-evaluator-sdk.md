<!-- 원문: https://docs.langchain.com/langsmith/code-evaluator-sdk | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코드 평가자를 정의하는 방법

코드 평가자는 데이터셋 예제와 그에 따른 애플리케이션 출력을 받아 하나 이상의 지표를 반환하는 함수입니다. 이 함수들은 [`evaluate()`](https://reference.langchain.com/python/langsmith/client/Client/evaluate)나 [`aevaluate()`](https://reference.langchain.com/python/langsmith/client/Client/aevaluate) 함수에 직접 전달할 수 있습니다.

!!! tip

    LangSmith UI에서 코드 평가자를 정의하려면 [코드 평가자를 정의하는 방법(UI)](code-evaluator-ui.md)을 참고하세요. 데이터셋 예제에 저장된 어서션으로 출력을 채점하려면 [어서션 사용하기](assertions.md)를 참고하세요.

## 기본 예제

=== "Python"

    ```python
    from langsmith import evaluate

    def correct(outputs: dict, reference_outputs: dict) -> bool:
        """Check if the answer exactly matches the expected answer."""
        return outputs["answer"] == reference_outputs["answer"]

    def dummy_app(inputs: dict) -> dict:
        return {"answer": "hmm i'm not sure", "reasoning": "i didn't understand the question"}

    results = evaluate(
        dummy_app,
        data="dataset_name",
        evaluators=[correct]
    )
    ```

## 평가자 인수

코드 평가자 함수의 인수 이름은 정해져 있습니다. 다음 인수 중 일부만 골라 받을 수 있습니다.

* `run: Run`: 주어진 예제에 대해 애플리케이션이 생성한 전체 [Run](run-data-format.md) 객체.
* `example: Example`: 예제 입력, 출력(있는 경우), 메타데이터(있는 경우)를 포함한 전체 데이터셋 [Example](example-data-format.md).
* `inputs: dict`: 데이터셋의 예제 하나에 해당하는 입력의 딕셔너리.
* `outputs: dict`: 주어진 `inputs`에 대해 애플리케이션이 생성한 출력의 딕셔너리.
* `reference_outputs/referenceOutputs: dict`: 예제와 연결된 참조 출력의 딕셔너리(있는 경우).

대부분의 경우 `inputs`, `outputs`, `reference_outputs`만 있으면 됩니다. `run`과 `example`은 애플리케이션의 실제 입력과 출력 외에 추가 트레이스 또는 예제 메타데이터가 필요할 때만 유용합니다.

JS/TS에서는 이 모든 값을 하나의 객체 인수로 전달해야 합니다.

## 평가자 출력

코드 평가자는 다음 타입 중 하나를 반환해야 합니다.

Python과 JS/TS

* `dict`: `{"score" | "value": ..., "key": ...}` 형태의 딕셔너리로 지표 유형(수치는 "score", 범주형은 "value")과 지표 이름을 사용자 지정할 수 있습니다. 예를 들어 정수를 범주형 지표로 기록하고 싶을 때 유용합니다.

Python 전용

* `int | float | bool`: 평균을 내거나 정렬할 수 있는 연속형 지표로 해석됩니다. 함수 이름이 지표 이름으로 사용됩니다.
* `str`: 범주형 지표로 해석됩니다. 함수 이름이 지표 이름으로 사용됩니다.
* `list[dict]`: 함수 하나로 여러 지표를 반환합니다.

## 추가 예제

`langsmith>=0.2.0`이 필요합니다.

=== "Python"

    ```python
    from langsmith import evaluate, wrappers
    from langsmith.schemas import Run, Example
    from openai import AsyncOpenAI
    # Assumes you've installed pydantic.
    from pydantic import BaseModel

    # We can still pass in Run and Example objects if we'd like
    def correct_old_signature(run: Run, example: Example) -> dict:
        """Check if the answer exactly matches the expected answer."""
        return {"key": "correct", "score": run.outputs["answer"] == example.outputs["answer"]}

    # Just evaluate actual outputs
    def concision(outputs: dict) -> int:
        """Score how concise the answer is. 1 is the most concise, 5 is the least concise."""
        return min(len(outputs["answer"]) // 1000, 4) + 1

    # Use an LLM-as-a-judge
    oai_client = wrappers.wrap_openai(AsyncOpenAI())

    async def valid_reasoning(inputs: dict, outputs: dict) -> bool:
        """Use an LLM to judge if the reasoning and the answer are consistent."""
        instructions = """
    Given the following question, answer, and reasoning, determine if the reasoning for the
    answer is logically valid and consistent with question and the answer."""

        class Response(BaseModel):
            reasoning_is_valid: bool

        msg = f"Question: {inputs['question']}\nAnswer: {outputs['answer']}\nReasoning: {outputs['reasoning']}"
        response = await oai_client.beta.chat.completions.parse(
            model="gpt-5.4-mini",
            messages=[{"role": "system", "content": instructions,}, {"role": "user", "content": msg}],
            response_format=Response
        )
        return response.choices[0].message.parsed.reasoning_is_valid

    def dummy_app(inputs: dict) -> dict:
        return {"answer": "hmm i'm not sure", "reasoning": "i didn't understand the question"}

    results = evaluate(
        dummy_app,
        data="dataset_name",
        evaluators=[correct_old_signature, concision, valid_reasoning]
    )
    ```

## 관련 문서

* [전체 실험 결과의 집계 평가하기](summary.md): 전체 실험에 대한 지표를 계산하는 요약 평가자를 정의합니다.
* [두 실험을 비교하는 평가 실행하기](evaluate-pairwise.md): 둘 이상의 실험을 서로 비교해 지표를 계산하는 쌍별 평가자를 정의합니다.
