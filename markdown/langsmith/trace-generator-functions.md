<!-- 원문: https://docs.langchain.com/langsmith/trace-generator-functions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 제너레이터 함수 추적하기

대부분의 LLM 애플리케이션에서는 사용자가 첫 토큰을 볼 때까지 걸리는 시간을 최소화하기 위해 출력을 스트리밍하려고 합니다.

LangSmith의 추적 기능은 `generator` 함수를 통한 스트리밍 출력을 기본적으로 지원합니다. 다음은 예제입니다.

=== "Python"

    ```python
    from langsmith import traceable
    @traceable
    def my_generator():
      for chunk in ["Hello", "World", "!"]:
          yield chunk
    # Stream to the user
    for output in my_generator():
      print(output)
    # It also works with async functions
    import asyncio
    @traceable
    async def my_async_generator():
      for chunk in ["Hello", "World", "!"]:
          yield chunk
    # Stream to the user
    async def main():
      async for output in my_async_generator():
          print(output)
    asyncio.run(main())
    ```

## 결과 집계하기[ ](#aggregate-results "Direct link to aggregate results")

기본적으로 추적되는 함수의 `outputs`는 LangSmith에서 하나의 배열로 집계됩니다. 저장 방식을 사용자 지정하려면(예: 출력을 하나의 문자열로 이어 붙이기) `aggregate` 옵션(Python에서는 `reduce_fn`)을 사용할 수 있습니다. 스트리밍된 LLM 출력을 집계할 때 특히 유용합니다.

!!! note

    출력 집계는 출력의 추적 표현에**만** 영향을 줍니다. 함수가 반환하는 값은 바뀌지 않습니다.

=== "Python"

    ```python
    from langsmith import traceable
    def concatenate_strings(outputs: list):
      return "".join(outputs)
    @traceable(reduce_fn=concatenate_strings)
    def my_generator():
      for chunk in ["Hello", "World", "!"]:
          yield chunk
    # Stream to the user
    for output in my_generator():
      print(output)
    # It also works with async functions
    import asyncio
    @traceable(reduce_fn=concatenate_strings)
    async def my_async_generator():
      for chunk in ["Hello", "World", "!"]:
          yield chunk
    # Stream to the user
    async def main():
      async for output in my_async_generator():
          print(output)
    asyncio.run(main())
    ```
