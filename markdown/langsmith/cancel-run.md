<!-- 원문: https://docs.langchain.com/langsmith/cancel-run | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 실행을 취소하는 방법

API로 단일 실행이나 여러 실행을 취소하고, 중단과 롤백 동작 중에서 선택합니다.

이 안내는 [LangSmith Agent Server API](https://docs.langchain.com/langsmith/server-api-ref)로 에이전트의 실행을 취소하는 방법을 다룹니다. ID로 단일 실행을 취소하거나, 스레드나 상태로 여러 실행을 취소할 수 있습니다. 취소는 오래 걸리거나 멈춘 실행을 중지할 때, 또는 사용자가 요청을 포기했을 때 유용합니다.

## 설정

클라이언트와 스레드를 만듭니다.

=== "Python"

    ```python
    from langgraph_sdk import get_client

    client = get_client(url=<DEPLOYMENT_URL>)
    assistant_id = "agent"
    thread = await client.threads.create()
    ```

=== "cURL"

    ```bash
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads \
      --header 'Content-Type: application/json' \
      --data '{}'
    ```

## 단일 실행 취소하기

다음 예제는 실행을 만들고, 여러 옵션으로 취소하고, 실행을 출력해 각 경우의 결과를 보여 줍니다. `pending` 또는 `running` 상태의 실행을 취소할 수 있습니다. `pending`이나 `running` 상태가 아닌 실행을 취소하려고 하면 오류가 발생합니다.

### 중단으로 취소하기(기본값)

**interrupt**는 실행을 수행하는 워커를 중지하고 실행을 `interrupted`로 표시합니다. 아무것도 삭제되지 않습니다.

- 실행 레코드가 (`interrupted` 상태로) 남습니다. 레코드를 가져와 입력/출력을 살펴보고 실행 이력을 볼 수 있습니다.
- 그 실행의 모든 체크포인트가 저장된 상태로 남습니다. 마지막으로 완료된 단계의 스레드 상태가 보존됩니다.
- 나중에 체크포인트에서 재개하거나(예: [시간 여행](human-in-the-loop-time-travel.md) 사용) 부분 상태를 살펴볼 수 있습니다.

실행을 중지하되 디버깅, 감사, 체크포인트에서의 재개를 위해 유지하려면 **interrupt**를 사용하세요.

=== "Python"

    ```python
    run = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
    )
    await client.runs.cancel(thread["thread_id"], run["run_id"])

    run_after = await client.runs.get(thread["thread_id"], run["run_id"], wait=True)
    print(run_after["status"])   # "interrupted"
    ```

=== "cURL"

    ```bash
    # Create a run (use the run_id and thread_id from the response)
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Summarize the docs"}]}}'

    # Cancel with default action (interrupt)
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/cancel?wait=true

    # Get the run to see status "interrupted" and that the run still exists
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>
    ```

### 롤백으로 취소하기

**rollback**은 실행을 중지한 다음 실행과 그 체크포인트를 저장소에서 제거합니다.

- 실행 레코드가 삭제됩니다. 실행이 그 스레드의 실행 목록이나 이력에 더 이상 나타나지 않습니다.
- 그 실행이 만든 모든 체크포인트가 삭제됩니다. 스레드의 상태는 (실행이 수행된 적이 없는 것처럼) 실행이 시작되기 전으로 되돌아갑니다.
- 롤백한 뒤에는 실행을 재개하거나 살펴볼 수 없습니다.

실행과 그 영향을 완전히 폐기하려면(예: 사용자가 요청을 포기했고 부분 작업을 유지할 필요가 없는 경우) **rollback**을 사용하세요.

=== "Python"

    ```python
    run = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
    )
    await client.runs.cancel(thread["thread_id"], run["run_id"], action="rollback", wait=True)

    # Throws an error because the run is deleted
    try:
        await client.runs.get(thread["thread_id"], run["run_id"])
    except Exception:
        print("Run was correctly deleted")
    ```

=== "cURL"

    ```bash
    # Create a run, then cancel with rollback
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Summarize the docs"}]}}'

    curl --request POST \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/cancel?action=rollback"

    # Throws an error because the run is deleted
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>
    ```

### 대기하며 취소하기

기본적으로 취소 요청은 취소가 요청된 뒤 반환되고 실행은 비동기로 취소됩니다. `wait=True`를 사용하면 실행이 완전히 취소될 때까지 취소 요청이 대기합니다. 취소된 뒤 실행의 최종 상태(예: 어떤 체크포인트가 만들어졌는지, 최종 출력이 무엇이었는지)를 알고 싶을 때 유용합니다.

=== "Python"

    ```python
    run = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
    )
    # Cancel the run asynchronously
    await client.runs.cancel(thread["thread_id"], run["run_id"])
    # Get the status of the run
    run_after = await client.runs.get(thread["thread_id"], run["run_id"])
    print(run_after["status"])  # "pending" or "running"

    # Wait for the run to be properly cancelled
    await client.runs.join(thread["thread_id"], run["run_id"])
    run_after = await client.runs.get(thread["thread_id"], run["run_id"])
    print(run_after["status"])  # "interrupted"
    ```

=== "cURL"

    ```bash
    # Create a run
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Summarize the docs"}]}}'

    # Cancel the run asynchronously
    curl --request POST \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/cancel"

    # Get the status of the run, should be "pending" or "running" until cancellation completes, then "interrupted"
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>
    ```

## 여러 실행 취소하기

한 번의 요청으로 여러 실행을 취소하려면 일괄 취소 엔드포인트를 사용합니다. interrupt와 rollback 동작이 모두 지원됩니다.

### 스레드 ID와 실행 ID로 취소하기

ID를 전달해 특정 실행을 취소합니다.

=== "Python"

    ```python
    run1 = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "First request"}]},
    )
    run2 = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Second request"}]},
        multitask_strategy="enqueue",
    )

    await client.runs.cancel_many(
        thread_id=thread["thread_id"],
        run_ids=[run1["run_id"], run2["run_id"]]
    )

    # Wait for the runs to be cancelled
    await client.runs.join(thread["thread_id"], run2["run_id"])
    runs_after = await client.runs.list(thread["thread_id"])
    for run in runs_after:
        if run["run_id"] in (run1["run_id"], run2["run_id"]):
            print(run["run_id"], run["status"])  # "interrupted"
    ```

=== "cURL"

    ```bash
    # Create two runs (capture run_id from each response)
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "First request"}]}}'

    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Second request"}]}}'

    # Cancel both by run IDs
    curl --request POST \
      --url "<DEPLOYMENT_URL>/runs/cancel?action=interrupt" \
      --header 'Content-Type: application/json' \
      --data '{"thread_id": "<THREAD_ID>", "run_ids": ["<RUN_ID_1>", "<RUN_ID_2>"]}'

    # List runs to confirm
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs
    ```

### 상태로 취소하기

배포의 모든 스레드에서 상태가 일치하는 모든 실행을 취소합니다. 유효한 상태 옵션은 `pending`, `running`, `all`입니다.

=== "Python"

    ```python
    run1 = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "First request"}]},
    )
    thread2 = await client.threads.create()
    run2 = await client.runs.create(
        thread2["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Second request"}]},
    )

    await client.runs.cancel_many(
        status="running",
    )

    # Wait for the runs to be cancelled
    await client.runs.join(thread2["thread_id"], run2["run_id"])
    run_after = await client.runs.get(thread["thread_id"], run1["run_id"])
    print(run_after["status"])  # running run is now "interrupted"
    run_after2 = await client.runs.get(thread2["thread_id"], run2["run_id"])
    print(run_after2["status"])  # runs are cancelled across all threads
    ```

=== "cURL"

    ```bash
    # Create a run
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "First request"}]}}'

    # Create a second thread
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads \
      --header 'Content-Type: application/json' \
      --data '{}'

    # Create a run in the second thread
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID_2>/runs \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Second request"}]}}'

    # Cancel all running runs
    curl --request POST \
      --url "<DEPLOYMENT_URL>/runs/cancel?action=interrupt" \
      --header 'Content-Type: application/json' \
      --data '{"status": "running"}'

    # Get the status of the runs to confirm
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID_1>
    curl --request GET \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID_2>/runs/<RUN_ID_2>
    ```

## 연결이 끊기면 취소하기

스트리밍으로 실행을 시작하거나 실행을 기다릴 때 `on_disconnect="cancel"`을 설정하면 클라이언트의 연결이 끊겼을 때 실행이 취소됩니다. 사용자가 앱을 닫거나 연결이 끊겼을 때 실행이 진행 중인 상태로 남지 않게 됩니다.

=== "Python"

    ```python
    # With runs.wait: run is cancelled if the client disconnects
    result = await client.runs.wait(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
        on_disconnect="cancel",
    )

    # With runs.stream: run is cancelled if the client disconnects
    async for chunk in client.runs.stream(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
        on_disconnect="cancel",
    ):
        print(chunk)

    # With runs.join: wait for an existing run; cancel if client disconnects
    run = await client.runs.create(
        thread["thread_id"],
        assistant_id,
        input={"messages": [{"role": "user", "content": "Long task"}]},
    )
    await client.runs.join(
        thread["thread_id"],
        run["run_id"],
        on_disconnect="cancel",
    )

    # With runs.join_stream: join an existing run and stream; cancel if client disconnects
    async for chunk in client.runs.join_stream(
        thread["thread_id"],
        run["run_id"],
        on_disconnect="cancel",
    ):
        print(chunk)
    ```

=== "cURL"

    ```bash
    # runs.wait: create run and wait for output; cancel if client disconnects
    curl --request POST \
      --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/wait \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Long task"}]}, "on_disconnect": "cancel"}'

    # Create and stream a run; cancel if client disconnects
    curl --request POST \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream?on_disconnect=cancel" \
      --header 'Content-Type: application/json' \
      --data '{"assistant_id": "agent", "input": {"messages": [{"role": "user", "content": "Long task"}]}}'

    # runs.join: wait on an existing run; cancel if client disconnects
    curl --request GET \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/join?cancel_on_disconnect=cancel"

    # runs.join_stream: join an existing run and stream; cancel if client disconnects
    curl --request GET \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/<RUN_ID>/stream?cancel_on_disconnect=cancel"
    ```

## 일반적인 시나리오

- **휴먼 인 더 루프와 인터럽트**: 에이전트는 사람의 입력을 위해 [인터럽트](add-human-in-the-loop.md)에서 일시 중지할 수 있습니다. 실행을 취소하면 실행이 중지되며, 이는 실행이 일시 중지되고 새 입력으로 재개할 수 있는 인터럽트와 다릅니다.
- **시간 여행**: `interrupt` 동작으로 취소한 뒤에도 실행과 체크포인트를 계속 사용할 수 있습니다. [체크포인트에서 재개](human-in-the-loop-time-travel.md)(시간 여행)해 실행을 다시 재생하거나 분기할 수 있습니다.
- **더블 텍스팅**: 실행이 진행 중일 때 사용자가 새 입력을 보내면, [멀티태스크 전략](double-texting.md)(enqueue, reject, interrupt, rollback)이 기존 실행을 중단할지 롤백할지, 새 실행을 어떻게 처리할지 결정합니다. 애플리케이션에서 실행을 명시적으로 취소하려면 이 페이지에서 설명하는 취소 API를 사용하세요.
- **Studio**: [Studio](use-studio.md)에서는 실행 UI의 **Cancel** 버튼을 사용해 현재 실행을 취소합니다.
