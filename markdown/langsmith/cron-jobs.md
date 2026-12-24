<!-- 원문: https://docs.langchain.com/langsmith/cron-jobs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# cron 작업 사용하기

어시스턴트를 일정에 따라 실행하는 것이 유용한 상황이 많이 있습니다.

예를 들어 매일 실행되어 그날의 뉴스를 요약한 이메일을 보내는
어시스턴트를 만든다고 해 보겠습니다. cron 작업을 사용해 매일 오후 8시에 어시스턴트를 실행할 수 있습니다.

LangSmith Agent Server는 사용자가 정의한 일정에 따라 실행되는 cron 작업을 지원합니다. 사용자는 일정, 어시스턴트, 입력을 지정합니다. 그러면 서버는 지정된 일정에 다음을 수행합니다.

* 지정된 어시스턴트로 새 스레드를 만듭니다
* 지정된 입력을 그 스레드로 보냅니다

매번 같은 입력을 스레드로 보낸다는 점에 유의하세요.

LangSmith Agent Server API는 cron 작업을 만들고 관리하는 여러 엔드포인트를 제공합니다. 자세한 내용은 [API 레퍼런스](https://docs.langchain.com/langsmith/server-api-ref)를 참고하세요.

때로는 사용자 상호작용이 아니라 일정에 따라 그래프를 실행하고 싶을 수 있습니다. 예를 들어 그래프가 팀의 할 일을 정리한 주간 이메일을 작성해 보내게 하려는 경우입니다. LangSmith Agent Server에서는 `Crons` 클라이언트를 사용해 직접 스크립트를 작성하지 않고도 이를 할 수 있습니다. 그래프 작업을 예약하려면 [cron 표현식](https://crontab.cronhub.io/)을 전달해 그래프를 언제 실행할지 클라이언트에 알려야 합니다. `Cron` 작업은 백그라운드에서 실행되며 그래프의 일반 호출을 방해하지 않습니다.

!!! note

    모든 cron 일정은 **UTC**로 해석됩니다. 일정을 지정할 때 원하는 실행 시각을 UTC로 변환하세요.

## 설정

먼저 SDK 클라이언트, 어시스턴트, 스레드를 설정합니다.

=== "Python"

    ```python
    from langgraph_sdk import get_client

    client = get_client(url=<DEPLOYMENT_URL>)
    # Using the graph deployed with the name "agent"
    assistant_id = "agent"
    # create thread
    thread = await client.threads.create()
    print(thread)
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url <DEPLOYMENT_URL>/assistants/search \
        --header 'Content-Type: application/json' \
        --data '{
            "limit": 10,
            "offset": 0
        }' | jq -c 'map(select(.config == null or .config == {})) | .[0].graph_id' && \
    curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
    ```

출력:

```
{
'thread_id': '9dde5490-2b67-47c8-aa14-4bfec88af217',
'created_at': '2024-08-30T23:07:38.242730+00:00',
'updated_at': '2024-08-30T23:07:38.242730+00:00',
'metadata': {},
'status': 'idle',
'config': {},
'values': None
}
```

## 스레드의 cron 작업

특정 스레드와 연결된 cron 작업을 만들려면 다음과 같이 작성합니다.

=== "Python"

    ```python
    # This schedules a job to run at 15:27 (3:27PM) UTC every day
    cron_job = await client.crons.create_for_thread(
        thread["thread_id"],
        assistant_id,
        schedule="27 15 * * *",
        input={"messages": [{"role": "user", "content": "What time is it?"}]},
    )
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/crons \
        --header 'Content-Type: application/json' \
        --data '{
            "assistant_id": <ASSISTANT_ID>,
        }'
    ```

더 이상 필요하지 않은 `Cron` 작업을 삭제하는 것은 **매우** 중요합니다. 그러지 않으면 원하지 않는 LLM API 요금이 쌓일 수 있습니다! 다음 코드로 `Cron` 작업을 삭제할 수 있습니다.

=== "Python"

    ```python
    await client.crons.delete(cron_job["cron_id"])
    ```

=== "cURL"

    ```bash
    curl --request DELETE \
        --url <DEPLOYMENT_URL>/runs/crons/<CRON_ID>
    ```

## 상태 비저장 cron 작업

다음 코드를 사용해 상태 비저장 cron 작업을 만들 수도 있습니다. 상태 비저장 cron 작업은 실행할 때마다 새 스레드를 만듭니다.

=== "Python"

    ```python
    # This schedules a job to run at 15:27 (3:27PM) UTC every day
    cron_job_stateless = await client.crons.create(
        assistant_id,
        schedule="27 15 * * *",
        input={"messages": [{"role": "user", "content": "What time is it?"}]},
    )
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url <DEPLOYMENT_URL>/runs/crons \
        --header 'Content-Type: application/json' \
        --data '{
            "assistant_id": <ASSISTANT_ID>,
        }'
    ```

다시 말하지만, 작업이 끝나면 삭제하는 것을 잊지 마세요!

=== "Python"

    ```python
    await client.crons.delete(cron_job_stateless["cron_id"])
    ```

=== "cURL"

    ```bash
    curl --request DELETE \
        --url <DEPLOYMENT_URL>/runs/crons/<CRON_ID>
    ```

## 상태 비저장 cron의 스레드 정리

!!! note

    이 기능에는 LangGraph API 버전 **0.5.18** 이상과 Python SDK **0.3.2** 이상 또는 JavaScript SDK **1.4.0** 이상이 필요합니다.

상태 비저장 cron이 트리거될 때마다 새 스레드가 만들어집니다. `on_run_completed` 매개변수를 사용해 실행이 완료된 뒤 그 스레드를 어떻게 처리할지 제어합니다.

- **`"delete"`**(기본값): 실행이 완료되면 스레드를 자동으로 삭제합니다.
- **`"keep"`**: 나중에 조회할 수 있도록 스레드를 보존합니다. 이 스레드를 정리하는 것은 사용자의 책임입니다. 권장 방법은 [애플리케이션에 TTL을 추가하는 방법](configure-ttl.md)을 참고하세요.

### 예제: 나중에 조회하도록 스레드 유지하기

=== "Python"

    ```python
    # Create a stateless cron that keeps threads after execution.
    # Configure checkpointer.ttl in langgraph.json to auto-delete old threads.
    # See: https://docs.langchain.com/langsmith/configure-ttl
    cron_job = await client.crons.create(
        assistant_id,
        schedule="27 15 * * *",
        input={"messages": [{"role": "user", "content": "Daily report"}]},
        on_run_completed="keep"
    )

    # You can later retrieve the runs and their results
    runs = await client.runs.search(
        metadata={"cron_id": cron_job["cron_id"]}
    )
    ```

=== "cURL"

    ```bash
    # Create a stateless cron that keeps threads after execution.
    # Configure checkpointer.ttl in langgraph.json to auto-delete old threads.
    # See: https://docs.langchain.com/langsmith/configure-ttl
    curl --request POST \
        --url <DEPLOYMENT_URL>/runs/crons \
        --header 'Content-Type: application/json' \
        --data '{
            "assistant_id": "<ASSISTANT_ID>",
            "schedule": "27 15 * * *",
            "input": {"messages": [{"role": "user", "content": "Daily report"}]},
            "on_run_completed": "keep"
        }'
    ```
