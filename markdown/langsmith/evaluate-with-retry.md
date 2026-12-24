<!-- 원문: https://docs.langchain.com/langsmith/evaluate-with-retry | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험에서 실패한 실행 재시도하기(Python 전용)

대규모 [데이터셋](evaluation-concepts.md#datasets)에서 [평가](evaluation-concepts.md#evaluation-lifecycle)를 실행하면 속도 제한, 네트워크 문제, 기타 일시적인 오류 때문에 일부 예제에서 실패가 발생할 수 있습니다. 전체 평가를 다시 실행하는 대신 [실험](evaluation-concepts.md#experiment)에서 실패한 예제만 찾아 재시도할 수 있습니다.

이 안내에서는 평가 워크플로에 재시도 로직을 넣고 실패한 예제만 재시도하는 방법을 보여 줍니다. `error_handling='ignore'` 매개변수를 사용하면 오류가 난 실행의 기록을 건너뛸 수 있고, 그런 다음 Python에서 성공하지 못한 예제를 자동으로 찾아 다시 실행할 수 있습니다.

## 1단계. 초기 평가 실행하기

오류가 난 실행이 기록되지 않도록 오류를 무시하고 초기 평가를 실행합니다.

```python
from langsmith import Client

client = Client()

# Run initial evaluation, ignoring errors
# error_handling='ignore' prevents errored runs from being logged
results = await client.aevaluate(
    target,
    data="dataset",
    evaluators=[your_evaluators],
    error_handling='ignore'
)
```

## 2단계. 실패한 예제를 재시도하고 같은 실험에 기록하기

성공하지 못한 예제를 모두 가져옵니다.

```python
# Identify unsuccessful examples
experiment = client.read_project(project_name=results.experiment_name)
successful_example_ids = {
    run.reference_example_id
    async for run in client.runs.query(
        project_ids=[str(experiment.id)],
        min_start_time=experiment.start_time,
        is_root=True,
        has_error=False,
        selects=["REFERENCE_EXAMPLE_ID"],
    )
}
unsuccessful_examples = [
    e for e in client.list_examples(dataset_name="dataset") if str(e.id) not in successful_example_ids
]
```

다음으로 실패한 모든 예제를 다시 실행하고 같은 실험에 기록합니다.

```python
# Retry only the failed examples, log
results_retry = await client.aevaluate(
    target,
    unsuccessful_examples,
    evaluators=[your_evaluators],
    experiment=results.experiment_name,
    error_handling='ignore'
)
```

## 관련 주제

* [평가 실행하기](evaluate-llm-application.md)
* [비동기로 평가 실행하기](evaluation-async.md)
* [모델 속도 제한 처리하기](handle-model-rate-limiting.md)
* [실험 설정](experiment-configuration.md)
* [기존 실험 평가하기](evaluate-existing-experiment.md)
