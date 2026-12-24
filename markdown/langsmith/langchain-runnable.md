<!-- 원문: https://docs.langchain.com/langsmith/langchain-runnable | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Runnable 평가하기

!!! info

    * `langchain`: [Python](https://docs.langchain.com/oss/python/langchain/overview) 및 [JS/TS](https://docs.langchain.com/oss/javascript/langchain/overview)
    * Runnable: [Python](https://reference.langchain.com/python/langchain_core/runnables/) 및 [JS/TS](https://reference.langchain.com/javascript/classes/_langchain_core.runnables.Runnable.html)

`langchain` [`Runnable`](https://reference.langchain.com/python/langchain_core/runnables/) 객체(채팅 모델, 리트리버, 체인 등)는 `evaluate()` / `aevaluate()`에 직접 전달할 수 있습니다.

## 설정

평가할 간단한 체인을 정의해 보겠습니다. 먼저 필요한 패키지를 모두 설치합니다.

=== "Python"

    ```bash
    pip install -U langsmith langchain[openai]
    ```

이제 체인을 정의합니다.

=== "Python"

    ```python
    from langchain.chat_models import init_chat_model
    from langchain_core.output_parsers import StrOutputParser
    from langchain_core.prompts import ChatPromptTemplate

    instructions = (
        "Please review the user query below and determine if it contains any form "
        "of toxic behavior, such as insults, threats, or highly negative comments. "
        "Respond with 'Toxic' if it does, and 'Not toxic' if it doesn't."
    )

    prompt = ChatPromptTemplate(
        [("system", instructions), ("user", "{text}")],
    )

    model = init_chat_model("gpt-6.1-sol")
    chain = prompt | model | StrOutputParser()
    ```

## 평가하기

체인을 평가하려면 `evaluate()` / `aevaluate()` 메서드에 직접 전달하면 됩니다. 체인의 입력 변수는 예제 입력의 키와 일치해야 합니다. 이 경우 예제 입력은 `{"text": "..."}` 형식이어야 합니다.

=== "Python"

    ```python
    import asyncio
    from langsmith import Client, aevaluate

    client = Client()

    # Clone a dataset of texts with toxicity labels.
    # Each example input has a "text" key and each output has a "label" key.
    dataset = client.clone_public_dataset(
        "https://smith.langchain.com/public/3d6831e6-1680-4c88-94df-618c8e01fc55/d"
    )

    def correct(outputs: dict, reference_outputs: dict) -> bool:
        # Since our chain outputs a string not a dict, this string
        # gets stored under the default "output" key in the outputs dict:
        actual = outputs["output"]
        expected = reference_outputs["label"]
        return actual == expected

    async def main():
        results = await aevaluate(
            chain,
            data=dataset,
            evaluators=[correct],
            experiment_prefix="gpt-6.1-sol, baseline",
            metadata={"models": "openai:gpt-6.1-sol"},  # optional, used to populate model/prompt/tool columns in UI
        )
        print(results)

    asyncio.run(main())
    ```

각 출력에 대해 runnable이 적절하게 추적됩니다.

![Runnable 평가](../../langsmith/img/runnable-eval.png.webp)

## 관련 문서

* [`langgraph` 그래프 평가하기](evaluate-on-intermediate-steps.md)
