<!-- 원문: https://docs.langchain.com/langsmith/define-target-function | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가할 대상 함수를 정의하는 방법

평가를 실행하려면 세 가지 주요 요소가 필요합니다.

1. 테스트 입력과 기대 출력의 [데이터셋](evaluation-concepts.md#datasets).
2. 평가하려는 대상인 대상 함수.
3. 대상 함수의 출력에 점수를 매기는 [평가자](evaluation-concepts.md#evaluators).

이 안내는 애플리케이션의 어느 부분을 평가하는지에 따라 대상 함수를 정의하는 방법을 보여 줍니다. [데이터셋을 만드는 방법](manage-datasets-programmatically.md)과 [평가자를 정의하는 방법](code-evaluator-ui.md), 그리고 [평가 실행의 전체 예제](evaluate-llm-application.md)도 참고하세요.

## 대상 함수의 시그니처

코드에서 애플리케이션을 평가하려면 애플리케이션을 실행할 방법이 필요합니다. `evaluate()`([Python](https://reference.langchain.com/python/langsmith/client/Client/evaluate) / [JavaScript](https://reference.langchain.com/javascript/langsmith/evaluation/evaluate))를 사용할 때는 *대상 함수* 인수를 전달합니다. 이 함수는 데이터셋 [예제](evaluation-concepts.md#examples)의 입력을 받아 애플리케이션 출력을 딕셔너리로 반환합니다. 이 함수 안에서는 원하는 방식으로 애플리케이션을 호출할 수 있고, 출력 형식도 원하는 대로 만들 수 있습니다. 중요한 것은 정의한 평가자 함수가 대상 함수에서 반환하는 출력 형식과 함께 동작해야 한다는 점입니다.

```python
from langsmith import Client

# 'inputs' will come from your dataset.
def dummy_target(inputs: dict) -> dict:
    return {"foo": 1, "bar": "two"}

# 'inputs' will come from your dataset.
# 'outputs' will come from your target function.
def evaluator_one(inputs: dict, outputs: dict) -> bool:
    return outputs["foo"] == 2

def evaluator_two(inputs: dict, outputs: dict) -> bool:
    return len(outputs["bar"]) < 3

client = Client()
results = client.evaluate(
    dummy_target,  # <-- target function
    data="your-dataset-name",
    evaluators=[evaluator_one, evaluator_two],
    ...
)
```

!!! note

    `evaluate()`는 대상 함수를 자동으로 추적합니다. 즉 대상 함수 안에서 추적 가능한 코드를 실행하면 그것도 대상 트레이스의 하위 실행으로 추적됩니다.

## 예제: LLM 호출 하나

=== "Python"

    ```python
    from langsmith import wrappers
    from openai import OpenAI

    # Optionally wrap the OpenAI client to automatically
    # trace all model calls.
    oai_client = wrappers.wrap_openai(OpenAI())

    def target(inputs: dict) -> dict:
      # This assumes your dataset has inputs with a 'messages' key.
      # You can update to match your dataset schema.
      messages = inputs["messages"]
      response = oai_client.chat.completions.create(
          messages=messages,
          model="gpt-5.4-mini",
      )
      return {"answer": response.choices[0].message.content}
    ```

=== "Python (LangChain)"

    ```python
    from langchain.chat_models import init_chat_model

    model = init_chat_model("gpt-5.4-mini")

    def target(inputs: dict) -> dict:
      # This assumes your dataset has inputs with a `messages` key
      messages = inputs["messages"]
      response = model.invoke(messages)
      return {"answer": response.content}
    ```

## 예제: LLM이 아닌 구성 요소

=== "Python"

    ```python
    from langsmith import traceable

    # Optionally decorate with '@traceable' to trace all invocations of this function.
    @traceable
    def calculator_tool(operation: str, number1: float, number2: float) -> str:
      if operation == "add":
          return str(number1 + number2)
      elif operation == "subtract":
          return str(number1 - number2)
      elif operation == "multiply":
          return str(number1 * number2)
      elif operation == "divide":
          return str(number1 / number2)
      else:
          raise ValueError(f"Unrecognized operation: {operation}.")

    # This is the function you will evaluate.
    def target(inputs: dict) -> dict:
      # This assumes your dataset has inputs with `operation`, `num1`, and `num2` keys.
      operation = inputs["operation"]
      number1 = inputs["num1"]
      number2 = inputs["num2"]
      result = calculator_tool(operation, number1, number2)
      return {"result": result}
    ```

## 예제: 애플리케이션 또는 에이전트

=== "Python"

    ```python
    from my_agent import agent

          # This is the function you will evaluate.
    def target(inputs: dict) -> dict:
      # This assumes your dataset has inputs with a `messages` key
      messages = inputs["messages"]
      # Replace `invoke` with whatever you use to call your agent
      response = agent.invoke({"messages": messages})
      # This assumes your agent output is in the right format
      return response
    ```

!!! note

    데이터셋에 정의된 입력을 받고 평가자에서 사용할 출력 형식을 반환하는 LangGraph/LangChain 에이전트가 있다면, 그 객체를 대상으로 직접 전달할 수 있습니다.

    ```python
    from my_agent import agent
    from langsmith import Client
    client = Client()
    client.evaluate(agent, ...)
    ```
