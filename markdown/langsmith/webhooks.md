<!-- 원문: https://docs.langchain.com/langsmith/webhooks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 규칙의 웹훅 알림 설정하기

LangSmith에서 자동화 규칙이 새 실행이나 스레드와 일치할 때 POST 요청을 받도록 웹훅 알림을 설정합니다.

!!! note

    이 페이지에서는 자동화 규칙이 실행이나 스레드와 일치할 때 트리거되는 POST 알림인 **LangSmith 자동화 웹훅**을 다룹니다. **LangGraph API 웹훅**(실행을 만들거나 스트리밍할 때 전달하는 콜백 매개변수)을 찾고 있다면 [웹훅 사용하기](use-webhooks.md)를 참고하세요.

자동화 동작에 웹훅 URL을 추가하면, 정의한 규칙이 새 실행이나 스레드와 일치할 때마다 LangSmith가 웹훅 엔드포인트로 POST 요청을 보냅니다.

![웹훅](../../langsmith/img/webhook.png.webp)

## 웹훅 페이로드

LangSmith가 웹훅 엔드포인트로 보내는 페이로드에는 다음이 들어 있습니다.

- `"rule_id"`: 이 페이로드를 보낸 자동화의 ID입니다.
- `"start_time"`과 `"end_time"`: LangSmith가 일치하는 항목을 찾은 시간 경계입니다.
- `"runs"`: 실행의 배열이며 각 실행은 딕셔너리입니다. 각 실행에 대한 정보가 더 필요하면 엔드포인트에서 SDK를 사용해 API로 가져오세요. 각 실행 딕셔너리에는 다음이 포함됩니다.

    - `"feedback_stats"`: 그 실행의 피드백 통계가 담긴 딕셔너리입니다. 이 필드의 예는 다음 코드 블록에 있습니다.

- `"threads"`: 스레드의 배열이며, 규칙의 [항목 유형](rules.md#set-the-item-type-to-runs-or-threads)이 **Threads**일 때 `"runs"` 대신 전송됩니다. 페이로드에는 두 배열 중 하나만 들어 있으며 둘 다 들어 있는 경우는 없습니다. 자세한 내용은 [스레드 규칙 페이로드 읽기](#read-a-thread-rule-payload)를 참고하세요.

```json
"feedback_stats": {
    "about_langchain": {
        "n": 1,
        "avg": 0.0,
        "show_feedback_arrow": true,
        "values": {}
    },
    "category": {
        "n": 0,
        "avg": null,
        "show_feedback_arrow": true,
        "values": {
            "CONCEPTUAL": 1
        }
    },
    "user_score": {
        "n": 2,
        "avg": 0.0,
        "show_feedback_arrow": false,
        "values": {}
    },
    "vagueness": {
        "n": 1,
        "avg": 0.0,
        "show_feedback_arrow": true,
        "values": {}
    }
}
```

!!! note

    **S3 URL에서 가져오기**

    실행이 얼마나 최근 것인지에 따라 `inputs_s3_urls`와 `outputs_s3_urls` 필드에 데이터 자체 대신 실제 데이터의 S3 URL이 들어 있을 수 있습니다.

    `inputs`와 `outputs`는 각각 `inputs_s3_urls`와 `outputs_s3_urls`에 제공된 `ROOT.presigned_url`로 가져올 수 있습니다.

다음은 LangSmith가 웹훅 엔드포인트로 보내는 전체 페이로드의 예입니다.

```json
{
  "rule_id": "d75d7417-0c57-4655-88fe-1db3cda3a47a",
  "start_time": "2024-04-05T01:28:54.734491+00:00",
  "end_time": "2024-04-05T01:28:56.492563+00:00",
  "runs": [
    {
      "status": "success",
      "is_root": true,
      "trace_id": "6ab80f10-d79c-4fa2-b441-922ed6feb630",
      "dotted_order": "20230505T051324571809Z6ab80f10-d79c-4fa2-b441-922ed6feb630",
      "run_type": "tool",
      "modified_at": "2024-04-05T01:28:54.145062",
      "tenant_id": "2ebda79f-2946-4491-a9ad-d642f49e0815",
      "end_time": "2024-04-05T01:28:54.085649",
      "name": "Search",
      "start_time": "2024-04-05T01:28:54.085646",
      "id": "6ab80f10-d79c-4fa2-b441-922ed6feb630",
      "session_id": "6a3be6a2-9a8c-4fc8-b4c6-a8983b286cc5",
      "parent_run_ids": [],
      "child_run_ids": null,
      "direct_child_run_ids": null,
      "total_tokens": 0,
      "completion_tokens": 0,
      "prompt_tokens": 0,
      "total_cost": null,
      "completion_cost": null,
      "prompt_cost": null,
      "first_token_time": null,
      "app_path": "/o/2ebda79f-2946-4491-a9ad-d642f49e0815/projects/p/6a3be6a2-9a8c-4fc8-b4c6-a8983b286cc5/r/6ab80f10-d79c-4fa2-b441-922ed6feb630?trace_id=6ab80f10-d79c-4fa2-b441-922ed6feb630&start_time=2023-05-05T05:13:24.571809",
      "in_dataset": false,
      "last_queued_at": null,
      "inputs": null,
      "inputs_s3_urls": null,
      "outputs": null,
      "outputs_s3_urls": null,
      "extra": null,
      "events": null,
      "feedback_stats": null,
      "serialized": null,
      "share_token": null
    }
  ]
}
```

### 묶음 페이로드 처리하기

페이로드는 일치 항목 하나가 아니라 폴링 구간을 포괄합니다. LangSmith는 항목마다 POST를 하나씩 보내는 대신, `"start_time"`과 `"end_time"` 사이에 규칙과 일치한 모든 항목을 모아 하나의 POST로 전달합니다.

첫 번째 요소만 읽지 말고 배열을 순회하도록 엔드포인트를 작성하세요. 스레드 규칙은 실행마다 최대 500개의 스레드를 전달합니다.

### 스레드 규칙 페이로드 읽기

[항목 유형](rules.md#set-the-item-type-to-runs-or-threads)이 **Threads**인 규칙은 최상위 `"runs"` 배열을 `"threads"` 배열로 대체합니다. 그 배열의 각 항목에는 다음이 들어 있습니다.

- `"thread_id"`: 유휴 상태가 되어 규칙과 일치한 스레드의 ID입니다.
- `"session_id"`: 스레드가 속한 [에이전트 환경](agent-environments.md)의 `tracer_session_id`이며, 환경 자체의 `id`가 아닙니다.
- `"runs"`: 스레드의 루트 실행 배열로, 트레이스마다 하나씩 있으며 각각 추적된 입력과 출력이 들어 있습니다. 도구 및 모델 호출 같은 자식 실행은 포함되지 않습니다. 이 실행 딕셔너리에는 `"feedback_stats"`도 없으며, 이 필드는 `"runs"` 페이로드의 실행에만 있습니다.

다음 예는 축약된 것으로, 루트 실행이 하나인 스레드 하나를 보여 줍니다.

```json
{
  "rule_id": "7f3e9c21-5b48-4a6d-8e12-9f0a1b2c3d4e",
  "start_time": "2026-08-14T09:00:00.000000+00:00",
  "end_time": "2026-08-14T09:01:00.000000+00:00",
  "threads": [
    {
      "thread_id": "019a1b2c-3d4e-7f80-9a1b-2c3d4e5f6071",
      "session_id": "2a9d6e4b-1c37-4f58-b0e9-6d5c4a3b2f10",
      "runs": [
        {
          "trace_id": "019a1b2c-3d4e-7f80-9a1b-2c3d4e5f6072",
          "start_time": "2026-08-14T08:57:12.412000",
          "inputs": {
            "messages": [
              {
                "type": "human",
                "id": "019a1b2c-3d4e-7f80-9a1b-2c3d4e5f6073",
                "content": "How do I group traces into a thread?",
                "additional_kwargs": {},
                "response_metadata": {}
              }
            ]
          }
        }
      ]
    }
  ]
}
```

## 보안

웹훅 URL에 비밀 쿼리 문자열 매개변수를 추가하고 들어오는 모든 요청에서 확인하세요. 이렇게 하면 누군가 웹훅 URL을 알아내더라도 그 호출을 실제 웹훅 알림과 구별할 수 있습니다.

예는 다음과 같습니다

```
https://api.example.com/langsmith_webhook?secret=38ee77617c3a489ab6e871fbeb2ec87d
```

### 웹훅 사용자 지정 HTTP 헤더

웹훅과 함께 특정 헤더를 보내려면 URL별로 설정할 수 있습니다. 설정하려면 URL 필드 옆의 `Headers` 옵션을 클릭하고 헤더를 추가하세요.

!!! note

    헤더는 암호화된 형식으로 저장됩니다.

![웹훅 헤더](../../langsmith/img/webhook-headers.png.webp)

### 웹훅 전달

웹훅 엔드포인트로 이벤트를 전달할 때 LangSmith는 다음 지침을 따릅니다.

- LangSmith가 엔드포인트에 연결하지 못하면 전달 실패로 처리하기 전에 전송 연결을 최대 2번 재시도합니다.
- 엔드포인트가 응답하는 데 5초보다 오래 걸리면 LangSmith는 전달 실패로 처리하고 재시도하지 않습니다.
- 엔드포인트가 5초 안에 5xx 상태 코드를 반환하면 LangSmith는 지수 백오프로 최대 2번 재시도합니다.
- 엔드포인트가 4xx 상태 코드를 반환하면 LangSmith는 전달 실패로 처리하고 재시도하지 않습니다.
- 엔드포인트가 본문에 반환하는 내용은 모두 무시됩니다.

## 웹훅이 실행되기 전에 평가가 완료되도록 하기

기본적으로 자동화 규칙은 서로 독립적인 일정으로 실행됩니다. 같은 에이전트 환경의 웹훅 규칙과 온라인 평가자 규칙이 같은 실행을 서로 다른 시점에 가져갈 수 있으므로, 평가자가 실행을 채점하기 전에 웹훅이 실행될 수 있습니다.

권장하는 해결책은 웹훅 규칙에 *피드백 필터*를 추가하는 것입니다. 그러면 실행이 언제 평가되었는지와 관계없이, 예상되는 점수가 이미 있을 때만 LangSmith가 그 실행을 웹훅으로 보냅니다.

예를 들어 `answer_usefulness` 점수를 만드는 온라인 평가자와, 그 점수가 있어야만 실행되어야 하는 웹훅 규칙이 있다고 합시다.

1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. **Automations** 탭에서 웹훅 규칙을 엽니다.
1. 피드백 키를 요구하도록 규칙의 필터를 편집합니다. 검색 표시줄에 다음을 입력합니다.

    ```text
    feedback.answer_usefulness:*
    ```

    규칙 양식에 레거시 필터 작성기가 표시되면 다음을 사용합니다.

    ```text
    eq(feedback_key, "answer_usefulness")
    ```

1. 규칙을 저장합니다.

이제 웹훅 규칙은 아직 `answer_usefulness` 점수가 없는 실행을 건너뜁니다. 평가자 규칙이 실행되어 점수를 첨부하면, 웹훅 규칙의 다음 폴링 주기에 그 실행을 가져와 엔드포인트로 보냅니다.

!!! tip

    점수의 존재 여부뿐 아니라 점수 값 자체로도 필터링할 수 있습니다. 예를 들어 유용성 점수가 낮은 실행만 엔드포인트로 보내려면 다음과 같이 합니다.

    ```text
    and(eq(feedback_key, "answer_usefulness"), lt(feedback_score, 0.5))
    ```

    검색 표시줄에서 같은 의미의 쿼리는 `feedback.answer_usefulness.score:<0.5`입니다.

    전체 필터 구문은 필터 작성기의 경우 [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를, 검색 표시줄의 경우 [피드백으로 필터링하기](filter-traces.md#filter-on-feedback)를 참고하세요.

!!! note

    단일 자동화 규칙 안에서 동작은 주석 대기열 → 데이터셋 → 웹훅 → 평가의 고정된 순서로 실행됩니다. 즉, 웹훅과 평가자가 **같은** 규칙에 설정되어 있으면 그 규칙의 실행에서 웹훅은 항상 평가가 완료되기 전에 실행됩니다. 웹훅이 평가 점수를 받게 하려면 웹훅과 평가자를 **별도의 규칙**으로 유지하고 예제에서 설명한 대로 웹훅 규칙에 피드백 필터를 사용하세요.

## Modal 사용 예

### 설정

설정 방법의 예로 이 안내에서는 [Modal](https://modal.com/)을 사용합니다. Modal은 추론과 파인튜닝을 위한 자동 확장 GPU, 코드 에이전트를 위한 안전한 컨테이너화, 서버리스 Python 웹 엔드포인트를 제공합니다. 이 안내에서는 웹 엔드포인트에 집중합니다.

먼저 Modal 계정을 만듭니다. 그런 다음 로컬에 Modal SDK를 설치합니다.

=== "pip"

    ```bash
    pip install modal
    ```

=== "uv"

    ```bash
    uv add modal
    ```

계정 설정을 마치려면 다음 명령을 실행합니다.

```shell
modal setup
```

안내에 따라 계정 설정을 마치세요.

### 비밀 값

다음으로 Modal에 몇 가지 비밀 값을 설정해야 합니다.

먼저 LangSmith가 비밀 값을 전달해 Modal에 인증해야 합니다.
가장 쉬운 방법은 쿼리 매개변수로 비밀 값을 전달하는 것입니다.
이 비밀 값을 검증하려면 *Modal*에 검증용 비밀 값을 추가하세요.
[Modal 시크릿을 만들어](https://modal.com/docs/guide/secrets) 추가할 수 있습니다.
시크릿의 이름을 `ls-webhook`으로 지정하고 `LS_WEBHOOK`이라는 이름의 환경 변수를 설정하세요.

LangSmith 시크릿도 설정할 수 있습니다. 다행히 이를 위한 통합 템플릿이 이미 있습니다!

![LangSmith Modal 템플릿](../../langsmith/img/modal-langsmith-secret.png.webp)

### 서비스

그런 다음 엔드포인트로 사용할 Python 파일을 만들 수 있습니다.
다음 코드 블록에 예가 있으며, 주석으로 무슨 일이 일어나는지 설명합니다.

```python
from fastapi import HTTPException, status, Request, Query
from modal import Secret, Stub, web_endpoint, Image

stub = Stub("auth-example", image=Image.debian_slim().pip_install("langsmith"))

@stub.function(
    secrets=[Secret.from_name("ls-webhook"), Secret.from_name("my-langsmith-secret")]
)
# We want this to be a `POST` endpoint since we will post data here
@web_endpoint(method="POST")
# We set up a `secret` query parameter
def f(data: dict, secret: str = Query(...)):
    # You can import dependencies you don't have locally inside Modal functions
    from langsmith import Client

    # First, we validate the secret key we pass
    import os

    if secret != os.environ["LS_WEBHOOK"]:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect bearer token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # This is where we put the logic for what should happen inside this webhook
    ls_client = Client()
    runs = data["runs"]
    ids = [r["id"] for r in runs]
    feedback = list(ls_client.list_feedback(run_ids=ids))
    for r, f in zip(runs, feedback):
        try:
            ls_client.create_example(
                inputs=r["inputs"],
                outputs={"output": f.correction},
                dataset_name="classifier-github-issues",
            )
        except Exception:
            raise ValueError(f"{r} and {f}")
    # Function body
    return "success!"
```

`modal deploy ...`로 배포합니다([Modal 배포 관리하기](https://modal.com/docs/guide/managing-deployments) 참고).

이제 다음과 같은 결과가 표시됩니다.

```
✓ Created objects.
├── 🔨 Created mount /Users/harrisonchase/workplace/langsmith-docs/example-webhook.py
├── 🔨 Created mount PythonPackage:langsmith
└── 🔨 Created f => https://hwchase17--auth-example-f.modal.run
✓ App deployed! 🎉

View Deployment: https://modal.com/apps/hwchase17/auth-example
```

함수 URL `https://hwchase17--auth-example-f.modal.run`에 주목하세요.
참고: 이것은 최종 배포 URL이 아니므로 실수로 사용하지 않도록 주의하세요.

### 연결하기

앞에서 만든 함수 URL을 웹훅으로 추가합니다.
비밀 키도 쿼리 매개변수로 전달해야 한다는 점을 기억하세요.
모두 합치면 다음과 같은 형태가 됩니다.

```
https://hwchase17--auth-example-f-dev.modal.run?secret={SECRET}
```

`{SECRET}`을 Modal 서비스에 접근하기 위해 만든 비밀 키로 바꾸세요.
