<!-- 원문: https://docs.langchain.com/langsmith/fetch-perf-metrics-experiment | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험의 성능 지표 가져오기

!!! note

    에이전트 환경과 실험은 세션이라는 동일한 기반 데이터 구조에 실행을 저장합니다. 이 페이지의 API는 둘 다에 "session"과 "project"를 사용합니다.

Python 또는 TypeScript SDK의 `evaluate`로 실험을 실행하면 `read_project`/`readProject` 메서드로 실험의 성능 지표를 가져올 수 있습니다.

실험 세부 정보 페이로드에는 다음 값이 포함됩니다.

```json
{
  "start_time": "2024-06-06T01:02:51.299960",
  "end_time": "2024-06-06T01:03:04.557530+00:00",
  "extra": {
    "metadata": {
      "git": {
        "tags": null,
        "dirty": true,
        "branch": "ankush/agent-eval",
        "commit": "...",
        "repo_name": "...",
        "remote_url": "...",
        "author_name": "Ankush Gola",
        "commit_time": "...",
        "author_email": "..."
      },
      "revision_id": null,
      "dataset_splits": ["base"],
      "dataset_version": "2024-06-05T04:57:01.535578+00:00",
      "num_repetitions": 3
    }
  },
  "name": "SQL Database Agent-ae9ad229",
  "description": null,
  "default_dataset_id": null,
  "reference_dataset_id": "...",
  "id": "...",
  "run_count": 9,
  "latency_p50": 7.896,
  "latency_p99": 13.09332,
  "first_token_p50": null,
  "first_token_p99": null,
  "total_tokens": 35573,
  "prompt_tokens": 32711,
  "completion_tokens": 2862,
  "total_cost": 0.206485,
  "prompt_cost": 0.163555,
  "completion_cost": 0.04293,
  "tenant_id": "...",
  "last_run_start_time": "2024-06-06T01:02:51.366397",
  "last_run_start_time_live": null,
  "feedback_stats": {
    "cot contextual accuracy": {
      "n": 9,
      "avg": 0.6666666666666666,
      "values": {
        "CORRECT": 6,
        "INCORRECT": 3
      }
    }
  },
  "session_feedback_stats": {},
  "run_facets": [],
  "error_rate": 0,
  "streaming_rate": 0,
  "test_run_number": 11
}
```

여기에서 다음과 같은 성능 지표를 추출할 수 있습니다.

* `latency_p50`: 초 단위의 50번째 백분위수 지연 시간.
* `latency_p99`: 초 단위의 99번째 백분위수 지연 시간.
* `total_tokens`: 사용한 총 토큰 수.
* `prompt_tokens`: 사용한 프롬프트 토큰 수.
* `completion_tokens`: 사용한 완성 토큰 수.
* `total_cost`: 실험의 총비용.
* `prompt_cost`: 프롬프트 토큰의 비용.
* `completion_cost`: 완성 토큰의 비용.
* `feedback_stats`: 실험의 피드백 통계.
* `error_rate`: 실험의 오류율.
* `first_token_p50`: 첫 번째 토큰을 생성하는 시간의 50번째 백분위수 지연 시간(스트리밍을 사용하는 경우).
* `first_token_p99`: 첫 번째 토큰을 생성하는 시간의 99번째 백분위수 지연 시간(스트리밍을 사용하는 경우).

다음은 Python과 TypeScript SDK로 실험의 성능 지표를 가져오는 예제입니다.

먼저 사전 준비로 간단한 데이터셋을 만듭니다. 여기서는 Python으로만 보여 주지만 TypeScript에서도 똑같이 할 수 있습니다. 자세한 내용은 평가에 대한 [방법 안내](evaluate-llm-application.md)를 참고하세요.

```python
from langsmith import Client

client = Client()

# Create a dataset
dataset_name = "HelloDataset"
dataset = client.create_dataset(dataset_name=dataset_name)

examples = [
    {
        "inputs": {"input": "Harrison"},
        "outputs": {"expected": "Hello Harrison"},
    },
    {
        "inputs": {"input": "Ankush"},
        "outputs": {"expected": "Hello Ankush"},
    },
]

client.create_examples(dataset_id=dataset.id, examples=examples)
```

다음으로 실험을 만들고, `evaluate`의 결과에서 실험 이름을 가져온 다음, 실험의 성능 지표를 가져옵니다.

=== "Python"

    ```python
    from langsmith.schemas import Example, Run
    dataset_name = "HelloDataset"

    def foo_label(root_run: Run, example: Example) -> dict:
        return {"score": 1, "key": "foo"}

    from langsmith import evaluate

    results = evaluate(
        lambda inputs: "Hello " + inputs["input"],
        data=dataset_name,
        evaluators=[foo_label],
        experiment_prefix="Hello",
    )

    resp = client.read_project(project_name=results.experiment_name, include_stats=True)
    print(resp.model_dump_json(indent=2))
    ```
