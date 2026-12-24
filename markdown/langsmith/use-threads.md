<!-- 원문: https://docs.langchain.com/langsmith/use-threads | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스레드 사용하기

이 안내에서는 *스레드*를 만들고, 보고, 살펴보는 방법을 보여 줍니다. 스레드는 [어시스턴트](assistants.md)와 함께 동작해 [배포된 그래프](deploy-overview.md)의 [상태 저장](https://docs.langchain.com/oss/python/langgraph/persistence) 실행을 가능하게 합니다.

## 스레드 이해하기

스레드는 여러 실행에 걸쳐 상태를 유지하는 지속적인 대화 컨테이너입니다. 스레드에서 실행을 수행할 때마다 그래프는 스레드의 현재 상태로 입력을 처리하고 새 정보로 그 상태를 업데이트합니다.

스레드는 실행 사이에 대화 기록과 맥락을 보존해 상태 저장 상호작용을 가능하게 합니다. 스레드가 없으면 각 실행은 상태를 저장하지 않으며 이전 상호작용을 기억하지 못합니다. 스레드는 다음과 같은 경우에 특히 유용합니다.

- 어시스턴트가 논의한 내용을 기억해야 하는 멀티턴 대화.
- 여러 단계에 걸쳐 맥락을 유지해야 하는 오래 걸리는 작업.
- 사용자마다 자신의 대화 기록이 있는 사용자별 상태 관리.

다이어그램은 스레드가 두 실행에 걸쳐 상태를 유지하는 방식을 보여 줍니다. 두 번째 실행은 첫 번째 실행의 메시지에 접근할 수 있으므로, 어시스턴트는 "What about tomorrow?"의 맥락이 첫 번째 실행의 날씨 질문을 가리킨다는 것을 이해할 수 있습니다.

```mermaid
sequenceDiagram
    participant User
    participant Thread
    participant Assistant
    participant Graph

    Note over Thread: Thread ID: abc-123<br/>Persistent conversation

    User->>Thread: Run 1: "What's the weather?"
    Thread->>Assistant: Use Assistant Config
    Assistant->>Graph: Execute with context
    Graph-->>Thread: Update State<br/>{messages: [user_msg, ai_response]}
    Thread-->>User: Response

    Note over Thread: State persisted ✓

    User->>Thread: Run 2: "What about tomorrow?"
    Note over Thread: Previous messages<br/>still in state
    Thread->>Assistant: Use Assistant Config
    Assistant->>Graph: Execute with full history
    Graph-->>Thread: Update State<br/>{messages: [...prev, new_msgs]}
    Thread-->>User: Response with context
```

- 스레드는 고유한 스레드 ID로 지속적인 대화를 유지합니다.
- 각 실행은 어시스턴트의 설정을 그래프 실행에 적용합니다.
- 상태는 각 실행 뒤에 업데이트되며 이후 실행을 위해 유지됩니다.
- 나중의 실행은 전체 대화 기록에 접근할 수 있습니다.

!!! note

    - **[어시스턴트](assistants.md)**는 그래프가 실행되는 방식에 대한 설정(모델, 프롬프트, 도구)을 정의합니다. 실행을 만들 때 기본 어시스턴트를 사용하려면 **그래프 ID**(예: `"agent"`)를, 특정 설정을 사용하려면 **어시스턴트 ID**(UUID)를 지정할 수 있습니다.
    - **스레드**는 상태와 대화 기록을 유지합니다.
    - **실행**은 어시스턴트와 스레드를 결합해 특정 설정과 상태로 그래프를 실행합니다.

!!! tip

    모범 사례: 스레드(대화)에서 실행을 추적할 때는 부모 실행과 자식 실행을 포함한 모든 실행에 `thread_id`를 설정하세요. 스레드 필터링, 토큰 집계, 스레드 수준 평가가 올바르게 동작하려면 필요합니다.

## 스레드 만들기

상태를 유지하며 그래프를 실행하려면 먼저 스레드를 만들어야 합니다.

=== "SDK"

    ### 빈 스레드

    새 스레드를 만들려면 다음 중 하나를 사용합니다.

    === "Python"

        ```python
        from langgraph_sdk import get_client

        # Initialize the client with your deployment URL
        client = get_client(url=<DEPLOYMENT_URL>)

        # Create an empty thread
        # This creates a new thread with no initial state
        thread = await client.threads.create()

        print(thread)
        ```

    === "cURL"

        ```bash
        curl --request POST \
            --url <DEPLOYMENT_URL>/threads \
            --header 'Content-Type: application/json' \
            --data '{}'
        ```

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/create) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/create) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/create-thread) 레퍼런스를 참고하세요.

    출력:

    ```json
    {
      "thread_id": "123e4567-e89b-12d3-a456-426614174000",
      "created_at": "2025-05-12T14:04:08.268Z",
      "updated_at": "2025-05-12T14:04:08.268Z",
      "metadata": {},
      "status": "idle",
      "values": {}
    }
    ```

    ### 스레드 복사하기

    또는 애플리케이션에 상태를 복사하려는 스레드가 이미 있다면 `copy` 메서드를 사용할 수 있습니다. 그러면 작업 시점의 원본 스레드와 이력이 동일한 독립적인 스레드가 만들어집니다.

    === "Python"

        ```python
        # Copy an existing thread
        # The new thread will have the same state as the original at the time of copying
        copied_thread = await client.threads.copy(thread["thread_id"])
        ```

    === "cURL"

        ```bash
        curl --request POST --url <DEPLOYMENT_URL>/threads/thread["thread_id"]/copy \
        --header 'Content-Type: application/json'
        ```

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/copy) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/copy) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/copy-thread) 레퍼런스를 참고하세요.

    ### 미리 채워진 상태

    `create` 메서드에 `supersteps` 리스트를 제공해 임의로 미리 정의한 상태로 스레드를 만들 수 있습니다. `supersteps`는 스레드의 초기 상태를 설정하는 일련의 상태 업데이트를 기술합니다. 다음과 같은 경우에 유용합니다.

    - 기존 대화 기록이 있는 스레드를 만들 때.
    - 다른 시스템에서 대화를 마이그레이션할 때.
    - 특정 초기 상태로 테스트 시나리오를 설정할 때.
    - 이전 세션의 대화를 재개할 때.

    체크포인트와 상태 관리에 대한 자세한 내용은 [LangGraph 영속성 문서](https://docs.langchain.com/oss/python/langgraph/persistence)를 참고하세요.

    === "Python"

        ```python
        from langgraph_sdk import get_client

        # Initialize the client
        client = get_client(url=<DEPLOYMENT_URL>)

        # Create a thread with pre-populated conversation history
        # The supersteps define a sequence of state updates that build up the initial state
        thread = await client.threads.create(
          graph_id="agent",  # Specify which graph this thread is for
          supersteps=[
            {
              updates: [
                {
                  values: {},
                  as_node: '__input__',  # Initial input node
                },
              ],
            },
            {
              updates: [
                {
                  values: {
                    messages: [
                      {
                        type: 'human',
                        content: 'hello',
                      },
                    ],
                  },
                  as_node: '__start__',  # User's first message
                },
              ],
            },
            {
              updates: [
                {
                  values: {
                    messages: [
                      {
                        content: 'Hello! How can I assist you today?',
                        type: 'ai',
                      },
                    ],
                  },
                  as_node: 'call_model',  # Assistant's response
                },
              ],
            },
          ])

        print(thread)
        ```

    === "cURL"

        ```bash
        curl --request POST \
            --url <DEPLOYMENT_URL>/threads \
            --header 'Content-Type: application/json' \
            --data '{"metadata":{"graph_id":"agent"},"supersteps":[{"updates":[{"values":{},"as_node":"__input__"}]},{"updates":[{"values":{"messages":[{"type":"human","content":"hello"}]},"as_node":"__start__"}]},{"updates":[{"values":{"messages":[{"content":"Hello\u0021 How can I assist you today?","type":"ai"}]},"as_node":"call_model"}]}]}'
        ```

    출력:

    ```json
    {
      "thread_id": "f15d70a1-27d4-4793-a897-de5609920b7d",
      "created_at": "2025-05-12T15:37:08.935038+00:00",
      "updated_at": "2025-05-12T15:37:08.935046+00:00",
      "metadata": {
        "graph_id": "agent"
      },
      "status": "idle",
      "config": {},
      "values": {
        "messages": [
          {
            "content": "hello",
            "additional_kwargs": {},
            "response_metadata": {},
            "type": "human",
            "name": null,
            "id": "8701f3be-959c-4b7c-852f-c2160699b4ab",
            "example": false
          },
          {
            "content": "Hello! How can I assist you today?",
            "additional_kwargs": {},
            "response_metadata": {},
            "type": "ai",
            "name": null,
            "id": "4d8ea561-7ca1-409a-99f7-6b67af3e1aa3",
            "example": false,
            "tool_calls": [],
            "invalid_tool_calls": [],
            "usage_metadata": null
          }
        ]
      }
    }
    ```

=== "UI"

    [LangSmith UI](https://smith.langchain.com)에서 직접 스레드를 만들 수도 있습니다.

    1. [배포](deploy-overview.md)로 이동합니다.
    2. **Threads** 탭을 선택합니다.
    3. **+ New thread**를 클릭합니다.
    4. 선택적으로 스레드의 메타데이터나 초기 상태를 제공합니다.
    5. **Create thread**를 클릭합니다.

    새로 만든 스레드는 스레드 테이블에 나타나며 바로 실행에 사용할 수 있습니다.

## 스레드 나열하기

=== "SDK"

    스레드를 나열하려면 `search` 메서드를 사용합니다. 이 메서드는 제공된 필터와 일치하는 애플리케이션의 스레드를 나열합니다.

    ### 스레드 상태로 필터링하기

    `status` 필드를 사용해 상태에 따라 스레드를 필터링합니다. 지원되는 값은 `idle`, `busy`, `interrupted`, `error`입니다. 예를 들어 `idle` 스레드를 보려면 다음과 같이 합니다.

    === "Python"

        ```python
        # Search for idle threads
        # The status filter accepts: idle, busy, interrupted, error
        print(await client.threads.search(status="idle", limit=1))
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/search \
        --header 'Content-Type: application/json' \
        --data '{"status": "idle", "limit": 1}'
        ```

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/search) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/search) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/search-threads) 레퍼런스를 참고하세요.

    출력:

    ```json
    [
      {
        "thread_id": "cacf79bb-4248-4d01-aabc-938dbd60ed2c",
        "created_at": "2024-08-14T17:36:38.921660+00:00",
        "updated_at": "2024-08-14T17:36:38.921660+00:00",
        "metadata": {
          "graph_id": "agent"
        },
        "status": "idle",
        "config": {
          "configurable": {}
        }
      }
    ]
    ```

    ### 메타데이터로 필터링하기

    `search` 메서드로 메타데이터를 기준으로 필터링할 수 있습니다. 특정 그래프, 사용자 또는 스레드에 추가한 사용자 지정 메타데이터와 연결된 스레드를 찾는 데 유용합니다.

    필터링할 수 있는 일반적인 메타데이터 필드는 다음과 같습니다.

    | 메타데이터 키 | 설명 |
    |---|---|
    | `graph_id` | 스레드가 속한 그래프(배포). |
    | `assistant_id` | 스레드에서 실행을 만드는 데 사용한 [어시스턴트](assistants.md). |
    | `langgraph_auth_user_id` | 스레드를 소유한 인증된 사용자([사용자 지정 인증](custom-auth.md)을 사용하면 자동으로 설정됨). |
    | `cron_id` | 스레드에서 실행을 만든 [cron 작업](cron-jobs.md). |

    스레드를 만들거나 업데이트할 때 붙인 사용자 지정 메타데이터로 필터링할 수도 있습니다.

    #### 그래프로 필터링하기

    === "Python"

        ```python
        print(await client.threads.search(metadata={"graph_id": "agent"}, limit=1))
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/search \
        --header 'Content-Type: application/json' \
        --data '{"metadata": {"graph_id": "agent"}, "limit": 1}'
        ```

    출력:

    ```json
    [
      {
        "thread_id": "cacf79bb-4248-4d01-aabc-938dbd60ed2c",
        "created_at": "2024-08-14T17:36:38.921660+00:00",
        "updated_at": "2024-08-14T17:36:38.921660+00:00",
        "metadata": {
          "graph_id": "agent"
        },
        "status": "idle",
        "config": {
          "configurable": {}
        }
      }
    ]
    ```

    #### 어시스턴트로 필터링하기

    === "Python"

        ```python
        print(await client.threads.search(
            metadata={"assistant_id": "fe096781-5601-53d2-b2f6-0d3403f7e9ca"},
            limit=1,
        ))
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/search \
        --header 'Content-Type: application/json' \
        --data '{"metadata": {"assistant_id": "fe096781-5601-53d2-b2f6-0d3403f7e9ca"}, "limit": 1}'
        ```

    #### cron 작업으로 필터링하기

    === "Python"

        ```python
        print(await client.threads.search(
            metadata={"cron_id": "8b98a268-e49a-4228-a0d3-1a354e3a54d0"},
            limit=10,
        ))
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/search \
        --header 'Content-Type: application/json' \
        --data '{"metadata": {"cron_id": "8b98a268-e49a-4228-a0d3-1a354e3a54d0"}, "limit": 10}'
        ```

    ### 정렬

    SDK는 `sort_by`와 `sort_order` 매개변수를 사용해 `thread_id`, `status`, `created_at`, `updated_at`으로 스레드를 정렬하는 것도 지원합니다.

=== "UI"

    [LangSmith UI](https://smith.langchain.com)에서 배포의 스레드를 보고 관리할 수도 있습니다.

    1. [배포](deploy-overview.md)로 이동합니다.
    2. **Threads** 탭을 선택합니다.

    그러면 배포의 모든 스레드가 담긴 테이블을 불러옵니다.

    **스레드 상태로 필터링:** 위쪽 막대에서 상태를 선택해 `idle`, `busy`, `interrupted`, `error`로 스레드를 필터링합니다.

    **스레드 정렬:** 열 머리글의 화살표 아이콘을 클릭해 해당 속성(`thread_id`, `status`, `created_at`, `updated_at`)으로 정렬합니다.

## 스레드 살펴보기

=== "SDK"

    ### 스레드 가져오기

    `thread_id`로 특정 스레드를 보려면 [`get`](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient#member-get-0) 메서드를 사용합니다.

    === "Python"

        ```python
        # Retrieve a specific thread by its ID
        # Returns the thread metadata including status, creation time, and metadata
        print((await client.threads.get(thread["thread_id"])))
        ```

    === "cURL"

        ```bash
        curl --request GET \
        --url <DEPLOYMENT_URL>/threads/thread["thread_id"] \
        --header 'Content-Type: application/json'
        ```

    출력:

    ```json
    {
      "thread_id": "cacf79bb-4248-4d01-aabc-938dbd60ed2c",
      "created_at": "2024-08-14T17:36:38.921660+00:00",
      "updated_at": "2024-08-14T17:36:38.921660+00:00",
      "metadata": {
        "graph_id": "agent"
      },
      "status": "idle",
      "config": {
        "configurable": {}
      }
    }
    ```

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient#member-get-0) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/get) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/get-thread) 레퍼런스를 참고하세요.

    ### 스레드 상태 살펴보기

    특정 스레드의 현재 상태를 보려면 [`get_state`](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/get_state) 메서드를 사용합니다. 현재 값, 다음에 실행할 노드, 체크포인트 정보를 반환합니다.

    === "Python"

        ```python
        # Get the current state of a thread
        # Returns values, next nodes, tasks, checkpoint info, and metadata
        print((await client.threads.get_state(thread["thread_id"])))
        ```

    === "cURL"

        ```bash
        curl --request GET \
        --url <DEPLOYMENT_URL>/threads/thread["thread_id"]/state \
        --header 'Content-Type: application/json'
        ```

    출력:

    ```json
    {
      "values": {
        "messages": [
          {
            "content": "hello",
            "additional_kwargs": {},
            "response_metadata": {},
            "type": "human",
            "name": null,
            "id": "8701f3be-959c-4b7c-852f-c2160699b4ab",
            "example": false
          },
          {
            "content": "Hello! How can I assist you today?",
            "additional_kwargs": {},
            "response_metadata": {},
            "type": "ai",
            "name": null,
            "id": "4d8ea561-7ca1-409a-99f7-6b67af3e1aa3",
            "example": false,
            "tool_calls": [],
            "invalid_tool_calls": [],
            "usage_metadata": null
          }
        ]
      },
      "next": [],
      "tasks": [],
      "metadata": {
        "thread_id": "f15d70a1-27d4-4793-a897-de5609920b7d",
        "checkpoint_id": "1f02f46f-7308-616c-8000-1b158a9a6955",
        "graph_id": "agent_with_quite_a_long_name",
        "source": "update",
        "step": 1,
        "writes": {
          "call_model": {
            "messages": [
              {
                "content": "Hello! How can I assist you today?",
                "type": "ai"
              }
            ]
          }
        },
        "parents": {}
      },
      "created_at": "2025-05-12T15:37:09.008055+00:00",
      "checkpoint": {
        "checkpoint_id": "1f02f46f-733f-6b58-8001-ea90dcabb1bd",
        "thread_id": "f15d70a1-27d4-4793-a897-de5609920b7d",
        "checkpoint_ns": ""
      },
      "parent_checkpoint": {
        "checkpoint_id": "1f02f46f-7308-616c-8000-1b158a9a6955",
        "thread_id": "f15d70a1-27d4-4793-a897-de5609920b7d",
        "checkpoint_ns": ""
      },
      "checkpoint_id": "1f02f46f-733f-6b58-8001-ea90dcabb1bd",
      "parent_checkpoint_id": "1f02f46f-7308-616c-8000-1b158a9a6955"
    }
    ```

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/get_state) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/getState) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/get-thread-state) 레퍼런스를 참고하세요.

    선택적으로, 특정 체크포인트에서의 스레드 상태를 보려면 체크포인트 ID를 전달합니다. 실행 이력의 특정 시점에서 스레드 상태를 살펴보는 데 유용합니다.

    먼저 스레드의 이력에서 체크포인트 ID를 가져옵니다.

    === "Python"

        ```python
        # Get the thread history to find checkpoint IDs
        history = await client.threads.get_history(thread_id=thread["thread_id"])
        checkpoint_id = history[0]["checkpoint_id"]  # Get the most recent checkpoint
        ```

    === "cURL"

        ```bash
        # Get the thread history to find checkpoint IDs
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/thread["thread_id"]/history \
        --header 'Content-Type: application/json' \
        --data '{"limit": 1}'
        ```

    그런 다음 체크포인트 ID를 사용해 그 시점의 상태를 가져옵니다.

    === "Python"

        ```python
        # Get thread state at a specific checkpoint
        # Useful for inspecting historical state or debugging
        thread_state = await client.threads.get_state(
          thread_id=thread["thread_id"],
          checkpoint_id=checkpoint_id
        )
        ```

    === "cURL"

        ```bash
        curl --request GET \
        --url <DEPLOYMENT_URL>/threads/thread["thread_id"]/state/<CHECKPOINT_ID> \
        --header 'Content-Type: application/json'
        ```

    ### 전체 스레드 이력 살펴보기

    스레드의 이력을 보려면 [`get_history`](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/get_history) 메서드를 사용합니다. 스레드가 거친 모든 상태의 리스트를 반환하므로 전체 실행 경로를 따라갈 수 있습니다.

    === "Python"

        ```python
        # Get the full history of a thread
        # Returns a list of all state snapshots from the thread's execution
        history = await client.threads.get_history(
          thread_id=thread["thread_id"],
          limit=10  # Optional: limit the number of states returned
        )

        for state in history:
            print(f"Checkpoint: {state['checkpoint_id']}")
            print(f"Step: {state['metadata']['step']}")
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/threads/thread["thread_id"]/history \
        --header 'Content-Type: application/json' \
        --data '{"limit": 10}'
        ```

    이 메서드는 다음과 같은 경우에 특히 유용합니다.

    - 상태가 어떻게 변했는지 확인해 실행 흐름을 디버깅할 때.
    - 그래프 실행의 결정 지점을 이해할 때.
    - 대화 기록과 상태 변경을 감사할 때.
    - 과거 상호작용을 재생하거나 분석할 때.

    자세한 내용은 [Python](https://reference.langchain.com/python/langgraph-sdk/_async/threads/ThreadsClient/get_history) 및 [JS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/ThreadsClient/getHistory) SDK 문서 또는 [REST API](https://docs.langchain.com/langsmith/agent-server-api/threads/get-thread-history) 레퍼런스를 참고하세요.

=== "UI"

    [LangSmith UI](https://smith.langchain.com)에서 스레드를 보고 살펴볼 수도 있습니다.

    1. [배포](deploy-overview.md)로 이동합니다.
    2. **Threads** 탭을 선택해 모든 스레드를 봅니다.
    3. 스레드를 클릭해 현재 상태를 살펴봅니다.

    전체 스레드 이력을 보고 자세히 디버깅하려면 **Open in Studio**를 클릭해 [Studio](studio.md)에서 스레드를 여세요. Studio는 스레드의 실행 이력, 상태 변경, 체크포인트 세부 정보를 탐색하는 시각적 인터페이스를 제공합니다.
