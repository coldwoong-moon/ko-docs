<!-- 원문: https://docs.langchain.com/langsmith/upload-existing-experiments | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 외부에서 실행한 실험을 REST API로 업로드하는 방법

일부 사용자는 데이터셋 관리와 실험 실행은 LangSmith 외부에서 하되 결과는 LangSmith UI에서 보기를 원합니다. 이는 전용 엔드포인트를 통해 지원됩니다.

이 안내에서는 Python의 `requests` 라이브러리를 예로 들어 REST API로 평가를 업로드하는 방법을 보여 줍니다. 다만 같은 원칙이 어떤 언어에도 적용됩니다.

## 요청 본문 스키마

실험을 업로드하려면 실험과 데이터셋에 관한 상위 수준 정보와 함께, 실험에 속한 예제와 실행의 개별 데이터를 지정해야 합니다. `results`의 각 객체는 실험의 "행" 하나, 즉 데이터셋 예제 하나와 그에 연관된 실행 하나를 나타냅니다. `dataset_id`와 `dataset_name`은 외부 시스템에서의 데이터셋 식별자를 가리키며, 외부 실험을 하나의 데이터셋으로 묶는 데 사용된다는 점에 유의하세요. 이 값은 LangSmith의 기존 데이터셋을 가리켜서는 안 됩니다(그 데이터셋이 이 엔드포인트로 만들어진 경우는 제외).

다음 스키마를 사용해 `/datasets/upload-experiment` 엔드포인트에 실험을 업로드할 수 있습니다.

```json
{
  "experiment_name": "string (required)",
  "experiment_description": "string (optional)",
  "experiment_start_time": "datetime (required)",
  "experiment_end_time": "datetime (required)",
  "dataset_id": "uuid (optional - an external dataset id, used to group experiments together)",
  "dataset_name": "string (optional - must provide either dataset_id or dataset_name)",
  "dataset_description": "string (optional)",
  "experiment_metadata": { // Object (any shape - optional)
    "key": "value"
  },
  "summary_experiment_scores": [ // List of summary feedback objects (optional)
    {
      "key": "string (required)",
      "score": "number (optional)",
      "value": "string (optional)",
      "comment": "string (optional)",
      "feedback_source": { // Object (optional)
        "type": "string (required)"
      },
      "feedback_config": { // Object (optional)
        "type": "string enum: continuous, categorical, or freeform",
        "min": "number (optional)",
        "max": "number (optional)",
        "categories": [ // List of feedback category objects (optional)
          {
            "value": "number (required)",
            "label": "string (optional)"
          }
        ]
      },
      "created_at": "datetime (optional - defaults to now)",
      "modified_at": "datetime (optional - defaults to now)",
      "correction": "Object or string (optional)"
    }
  ],
  "results": [ // List of experiment row objects (required)
    {
      "row_id": "uuid (required)",
      "inputs": { // Object (required - any shape). This will
        "key": "val" // be the input to both the run and the dataset example.
      },
      "expected_outputs": { // Object (optional - any shape).
        "key": "val" // These will be the outputs of the dataset examples.
      },
      "actual_outputs": { // Object (optional - any shape).
        "key": "val" // These will be the outputs of the runs.
      },
      "evaluation_scores": [ // List of feedback objects for the run (optional)
        {
          "key": "string (required)",
          "score": "number (optional)",
          "value": "string (optional)",
          "comment": "string (optional)",
          "feedback_source": { // Object (optional)
            "type": "string (required)"
          },
          "feedback_config": { // Object (optional)
            "type": "string enum: continuous, categorical, or freeform",
            "min": "number (optional)",
            "max": "number (optional)",
            "categories": [ // List of feedback category objects (optional)
              {
                "value": "number (required)",
                "label": "string (optional)"
              }
            ]
          },
          "created_at": "datetime (optional - defaults to now)",
          "modified_at": "datetime (optional - defaults to now)",
          "correction": "Object or string (optional)"
        }
      ],
      "start_time": "datetime (required)", // The start/end times for the runs will be used to
      "end_time": "datetime (required)", // calculate latency. They must all fall between the
      "run_name": "string (optional)", // start and end times for the experiment.
      "error": "string (optional)",
      "run_metadata": { // Object (any shape - optional)
        "key": "value"
      }
    }
  ]
}
```

응답 JSON은 `experiment`와 `dataset` 키가 있는 dict이며, 각각 만들어진 실험과 데이터셋에 관한 관련 정보를 담은 객체입니다.

## 고려 사항

여러 호출에서 같은 dataset\_id나 dataset\_name을 제공하면 같은 데이터셋에 여러 실험을 업로드할 수 있습니다. 실험은 하나의 데이터셋 아래에 묶이며, [비교 보기를 사용해 실험 간 결과를 비교](compare-experiment-results.md)할 수 있습니다.

개별 행의 시작 시각과 종료 시각이 모두 실험의 시작 시각과 종료 시각 사이에 있는지 확인하세요.

dataset\_id나 dataset\_name 중 하나는 반드시 제공해야 합니다. ID만 제공했는데 데이터셋이 아직 없으면 이름이 자동으로 생성되고, 이름만 제공하면 그 반대입니다.

이 엔드포인트로 만들지 않은 데이터셋에는 실험을 업로드할 수 없습니다. 실험 업로드는 외부에서 관리하는 데이터셋에만 지원됩니다.

## 요청 예제

다음은 `/datasets/upload-experiment`를 간단히 호출하는 예제입니다. 설명을 위해 가장 중요한 필드만 사용한 기본 예제입니다.

```python
import os
import requests

body = {
    "experiment_name": "My external experiment",
    "experiment_description": "An experiment uploaded to LangSmith",
    "dataset_name": "my-external-dataset",
    "summary_experiment_scores": [
        {
            "key": "summary_accuracy",
            "score": 0.9,
            "comment": "Great job!"
        }
    ],
    "results": [
        {
            "row_id": "<<uuid>>",
            "inputs": {
                "input": "Hello, what is the weather in San Francisco today?"
            },
            "expected_outputs": {
                "output": "Sorry, I am unable to provide information about the current weather."
            },
            "actual_outputs": {
                "output": "The weather is partly cloudy with a high of 65."
            },
            "evaluation_scores": [
                {
                    "key": "hallucination",
                    "score": 1,
                    "comment": "The chatbot made up the weather instead of identifying that "
                               "they don't have enough info to answer the question. This is "
                               "a hallucination."
                }
            ],
            "start_time": "2024-08-03T00:12:39",
            "end_time": "2024-08-03T00:12:41",
            "run_name": "Chatbot"
        },
        {
            "row_id": "<<uuid>>",
            "inputs": {
                "input": "Hello, what is the square root of 49?"
            },
            "expected_outputs": {
                "output": "The square root of 49 is 7."
            },
            "actual_outputs": {
                "output": "7."
            },
            "evaluation_scores": [
                {
                    "key": "hallucination",
                    "score": 0,
                    "comment": "The chatbot correctly identified the answer. This is not a "
                               "hallucination."
                }
            ],
            "start_time": "2024-08-03T00:12:40",
            "end_time": "2024-08-03T00:12:42",
            "run_name": "Chatbot"
        }
    ],
    "experiment_start_time": "2024-08-03T00:12:38",
    "experiment_end_time": "2024-08-03T00:12:43"
}

resp = requests.post(
    "https://api.smith.langchain.com/api/v1/datasets/upload-experiment", # Update appropriately for self-hosted installations or regional SaaS
    json=body,
    headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]}
)

print(resp.json())
```

다음은 받은 응답입니다.

```json
{
  "dataset": {
    "name": "my-external-dataset",
    "description": null,
    "created_at": "2024-08-03T00:36:23.289730+00:00",
    "data_type": "kv",
    "inputs_schema_definition": null,
    "outputs_schema_definition": null,
    "externally_managed": true,
    "id": "<<uuid>>",
    "tenant_id": "<<uuid>>",
    "example_count": 0,
    "session_count": 0,
    "modified_at": "2024-08-03T00:36:23.289730+00:00",
    "last_session_start_time": null
  },
  "experiment": {
    "start_time": "2024-08-03T00:12:38",
    "end_time": "2024-08-03T00:12:43+00:00",
    "extra": null,
    "name": "My external experiment",
    "description": "An experiment uploaded to LangSmith",
    "default_dataset_id": null,
    "reference_dataset_id": "<<uuid>>",
    "trace_tier": "longlived",
    "id": "<<uuid>>",
    "run_count": null,
    "latency_p50": null,
    "latency_p99": null,
    "first_token_p50": null,
    "first_token_p99": null,
    "total_tokens": null,
    "prompt_tokens": null,
    "completion_tokens": null,
    "total_cost": null,
    "prompt_cost": null,
    "completion_cost": null,
    "tenant_id": "<<uuid>>",
    "last_run_start_time": null,
    "last_run_start_time_live": null,
    "feedback_stats": null,
    "session_feedback_stats": null,
    "run_facets": null,
    "error_rate": null,
    "streaming_rate": null,
    "test_run_number": 1
  }
}
```

실험 결과의 지연 시간과 피드백 통계가 null인 것은 실행이 아직 저장될 시간이 없었기 때문이며, 저장에는 몇 초가 걸릴 수 있습니다. 실험 ID를 저장해 두었다가 몇 초 뒤에 다시 쿼리하면 모든 통계를 볼 수 있습니다(다만 요청 본문에서 토큰/비용 정보를 요구하지 않으므로 이 값은 계속 null입니다).

## UI에서 실험 보기

이제 UI에 로그인해 새로 만든 데이터셋을 클릭하세요! 실험이 하나 표시됩니다. ![업로드된 실험 테이블](../../langsmith/img/uploaded-dataset.png.webp)

예제가 업로드되어 있습니다. ![업로드된 예제](../../langsmith/img/uploaded-dataset-examples.png.webp)

실험을 클릭하면 비교 보기로 이동합니다. ![업로드된 실험의 비교 보기](../../langsmith/img/uploaded-experiment.png.webp)

데이터셋에 실험을 더 업로드하면 비교 보기에서 결과를 비교하고 회귀를 쉽게 파악할 수 있습니다.
