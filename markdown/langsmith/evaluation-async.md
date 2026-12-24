<!-- 원문: https://docs.langchain.com/langsmith/evaluation-async | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가를 비동기로 실행하는 방법

!!! info

    [평가](evaluation-concepts.md#evaluation-lifecycle) | [평가자](evaluation-concepts.md#evaluators) | [데이터셋](evaluation-concepts.md#datasets) | [실험](evaluation-concepts.md#experiment)

SDK의 [aevaluate()](https://reference.langchain.com/python/langsmith/evaluation/_arunner/aevaluate)를 사용해 평가를 비동기로 실행할 수 있습니다. 이 함수는 [evaluate()](https://reference.langchain.com/python/langsmith/evaluation/_runner/evaluate)와 같은 인수를 모두 받지만 애플리케이션 함수가 비동기여야 합니다. 자세한 내용은 [`evaluate()` 함수 사용 방법](evaluate-llm-application.md)을 참고하세요.

!!! info

    이 안내는 Python SDK를 사용할 때만 해당합니다. JS/TS에서는 `evaluate()` 함수가 이미 비동기입니다. 자세한 내용은 [LLM 애플리케이션 평가하기](evaluate-llm-application.md)를 참고하세요.

## `aevaluate()` 사용하기

* Python

`langsmith>=0.3.13`이 필요합니다.

```python
from langsmith import wrappers, Client
from openai import AsyncOpenAI

# Optionally wrap the OpenAI client to trace all model calls.
oai_client = wrappers.wrap_openai(AsyncOpenAI())

# Optionally add the 'traceable' decorator to trace the inputs/outputs of this function.
@traceable
async def researcher_app(inputs: dict) -> str:
    instructions = """You are an excellent researcher. Given a high-level research idea, \
list 5 concrete questions that should be investigated to determine if the idea is worth pursuing."""

    response = await oai_client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[
            {"role": "system", "content": instructions},
            {"role": "user", "content": inputs["idea"]},
        ],
    )
    return response.choices[0].message.content

# Evaluator functions can be sync or async
def concise(inputs: dict, outputs: dict) -> bool:
    return len(outputs["output"]) < 3 * len(inputs["idea"])

ls_client = Client()
ideas = [
    "universal basic income",
    "nuclear fusion",
    "hyperloop",
    "nuclear powered rockets",
]
dataset = ls_client.create_dataset("research ideas")
ls_client.create_examples(
    dataset_name=dataset.name,
    examples=[{"inputs": {"idea": i}} for i in ideas],
)

# Can equivalently use the 'aevaluate' function directly:
# from langsmith import aevaluate
# await aevaluate(...)
results = await ls_client.aevaluate(
    researcher_app,
    data=dataset,
    evaluators=[concise],
    # Optional, add concurrency.
    max_concurrency=2,  # Optional, add concurrency.
    experiment_prefix="gpt-5.4-mini-baseline"  # Optional, random by default.
)
```

## 관련 문서

* [평가 실행하기(동기)](evaluate-llm-application.md)
* [모델 속도 제한 처리하기](handle-model-rate-limiting.md)
