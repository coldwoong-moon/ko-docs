<!-- 원문: https://docs.langchain.com/langsmith/local | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가를 로컬에서 실행하는 방법(Python 전용)

결과를 LangSmith에 업로드하지 않고 로컬에서 평가를 실행하는 것이 유용할 때가 있습니다. 예를 들어 프롬프트를 빠르게 반복 개선하면서 몇 가지 예제로 간단히 테스트하거나, 대상 함수와 평가자 함수가 올바르게 정의되었는지 확인하는 중이라면 이러한 평가를 기록하고 싶지 않을 수 있습니다.

LangSmith Python SDK를 사용하고 `evaluate()` / `aevaluate()`에 `upload_results=False`를 전달하면 됩니다.

그러면 애플리케이션과 평가자가 평소와 똑같이 실행되고 같은 출력을 반환하지만 LangSmith에는 아무것도 기록되지 않습니다. 실험 결과뿐 아니라 애플리케이션과 평가자의 트레이스도 기록되지 않습니다.

!!! note

    결과를 LangSmith에 업로드하면서 스크립트에서도 처리해야 한다면(품질 게이트, 사용자 지정 집계 등) [로컬에서 실험 결과 읽기](read-local-experiment-results.md)를 참고하세요.

## 예제

예제를 살펴보겠습니다.

`langsmith>=0.2.0`이 필요합니다. 예제는 `pandas`도 사용합니다.

```python
from langsmith import Client

# 1. Create and/or select your dataset
ls_client = Client()
dataset = ls_client.clone_public_dataset(
    "https://smith.langchain.com/public/a63525f9-bdf2-4512-83e3-077dc9417f96/d"
)

# 2. Define an evaluator
def is_concise(outputs: dict, reference_outputs: dict) -> bool:
    return len(outputs["answer"]) < (3 * len(reference_outputs["answer"]))

# 3. Define the interface to your app
def chatbot(inputs: dict) -> dict:
    return {"answer": inputs["question"] + " is a good question. I don't know the answer."}

# 4. Run an evaluation
experiment = ls_client.evaluate(
    chatbot,
    data=dataset,
    evaluators=[is_concise],
    experiment_prefix="my-first-experiment",
    # 'upload_results' is the relevant arg.
    upload_results=False
)

# 5. Analyze results locally
results = list(experiment)

# Check if 'is_concise' returned False.
failed = [r for r in results if not r["evaluation_results"]["results"][0].score]

# Explore the failed inputs and outputs.
for r in failed:
    print(r["example"].inputs)
    print(r["run"].outputs)

# Explore the results as a Pandas DataFrame.
# Must have 'pandas' installed.
df = experiment.to_pandas()
df[["inputs.question", "outputs.answer", "reference.answer", "feedback.is_concise"]]
```

```python
{'question': 'What is the largest mammal?'}
{'answer': "What is the largest mammal? is a good question. I don't know the answer."}
{'question': 'What do mammals and birds have in common?'}
{'answer': "What do mammals and birds have in common? is a good question. I don't know the answer."}
```

|   | inputs.question                           | outputs.answer                                                                         | reference.answer           | feedback.is\_concise |
| - | ----------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------- | -------------------- |
| 0 | What is the largest mammal?               | What is the largest mammal? is a good question. I don't know the answer.               | The blue whale             | False                |
| 1 | What do mammals and birds have in common? | What do mammals and birds have in common? is a good question. I don't know the answer. | They are both warm-blooded | False                |
