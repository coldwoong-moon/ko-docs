<!-- 원문: https://docs.langchain.com/langsmith/configuration-cloud | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 어시스턴트 관리하기

이 페이지에서는 [어시스턴트](assistants.md)를 만들고, 구성하고, 관리하는 방법을 설명합니다. 어시스턴트를 사용하면 기반이 되는 그래프 코드를 바꾸지 않고도 모델 선택, 프롬프트, 도구 가용성 같은 구성을 통해 [배포된](deploy-overview.md) 그래프의 동작을 사용자 지정할 수 있습니다.

[SDK](https://reference.langchain.com/python/langsmith/deployment-sdk) 또는 LangSmith UI에서 작업할 수 있습니다.

## 어시스턴트 구성 이해하기

어시스턴트는 런타임에 그래프 동작을 사용자 지정하는 *컨텍스트*(context) 값을 저장합니다. 그래프 코드에서 컨텍스트 스키마를 정의한 다음, [`context` 매개변수](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.AssistantsClient.create)로 어시스턴트를 만들 때 구체적인 컨텍스트 값을 제공합니다.

컨텍스트에서 `model_name`을 읽는 `call_model` 노드의 예를 살펴보겠습니다.

=== "Python"

    ```python
    class ContextSchema(TypedDict):
        model_name: str

    builder = StateGraph(AgentState, context_schema=ContextSchema)

    def call_model(state, runtime: Runtime[ContextSchema]):
        messages = state["messages"]
        model = _get_model(runtime.context.get("model_name", "anthropic"))
        response = model.invoke(messages)
        return {"messages": [response]}
    ```

어시스턴트를 만들 때 이 구성 필드들의 구체적인 값을 제공합니다. 어시스턴트는 이 구성을 저장하고 그래프가 실행될 때마다 적용합니다.

[LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)의 구성에 대한 자세한 내용은 [런타임 컨텍스트 문서](https://docs.langchain.com/oss/python/langgraph/graph-api#runtime-context)를 참고하세요.

## 어시스턴트 만들기

=== "SDK"

    [`assistants.create`](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.AssistantsClient.create) 메서드를 사용해 새 어시스턴트를 만듭니다. 이 메서드에는 다음이 필요합니다.

    - **그래프 ID**: 이 어시스턴트가 사용할 배포된 그래프의 이름(예: `"agent"`).
    - **컨텍스트**: 그래프의 컨텍스트 스키마와 일치하는 구성 값.
    - **이름**: 어시스턴트를 설명하는 이름.

    다음 예제는 `model_name`이 `openai`로 설정된 어시스턴트를 만듭니다.

    === "Python"

        ```python
        from langgraph_sdk import get_client

        # Initialize the client with your deployment URL
        client = get_client(url=<DEPLOYMENT_URL>)

        # Create an assistant for the "agent" graph
        # The first parameter is the graph ID (also called graph name)
        openai_assistant = await client.assistants.create(
            "agent",  # Graph ID of the deployed graph
            context={"model_name": "openai"},
            name="Open AI Assistant"
        )

        print(openai_assistant)
        # Output includes the assistant_id (UUID) that uniquely identifies this assistant
        ```

    === "cURL"

        ```bash
        curl --request POST \
            --url <DEPLOYMENT_URL>/assistants \
            --header 'Content-Type: application/json' \
            --data '{"graph_id":"agent", "context":{"model_name":"openai"}, "name": "Open AI Assistant"}'
        ```

    **응답:**

    API는 다음이 담긴 어시스턴트 객체를 반환합니다.

    - `assistant_id`: 이 어시스턴트를 고유하게 식별하는 UUID
    - `graph_id`: 이 어시스턴트가 구성된 그래프
    - `context`: 제공한 구성 값
    - `name`, `metadata`, 타임스탬프, 기타 필드

    ```json
    {
      "assistant_id": "62e209ca-9154-432a-b9e9-2d75c7a9219b",
      "graph_id": "agent",
      "name": "Open AI Assistant",
      "context": {
        "model_name": "openai"
      },
      "metadata": {},
      "created_at": "2024-08-31T03:09:10.230718+00:00",
      "updated_at": "2024-08-31T03:09:10.230718+00:00"
    }
    ```

    `assistant_id`(`"62e209ca-9154-432a-b9e9-2d75c7a9219b"` 같은 UUID)는 이 어시스턴트 구성을 고유하게 식별합니다. 그래프를 실행할 때 이 ID를 사용해 어떤 구성을 적용할지 지정합니다.

    !!! note

        **그래프 ID와 어시스턴트 ID 비교**

        어시스턴트를 만들 때는 **그래프 ID**(`"agent"` 같은 그래프 이름)를 지정합니다. 그러면 **어시스턴트 ID**(`"62e209ca..."` 같은 UUID)가 반환됩니다. 그래프를 실행할 때는 둘 중 어느 것이든 사용할 수 있습니다.

        - **그래프 ID**(예: `"agent"`): 그 그래프의 기본 어시스턴트를 사용합니다.
        - **어시스턴트 ID**(UUID): 특정 어시스턴트 구성을 사용합니다.

        [어시스턴트 사용하기](#use-an-assistant)를 참고하세요.

=== "UI"

    LangSmith UI에서 어시스턴트를 만들 수 있습니다.

    1. 배포로 이동해 **Assistants** 탭을 선택합니다.
    1. **+ Assistant**를 클릭합니다.
    1. 열리는 양식에서 다음을 수행합니다.

        - 이 어시스턴트가 사용할 그래프를 선택합니다.
        - 이름과 설명을 입력합니다.
        - 그래프의 구성 스키마를 사용해 어시스턴트를 구성합니다.

    1. **Create assistant**를 클릭합니다.

    그러면 어시스턴트를 테스트할 수 있는 [Studio](studio.md)로 이동합니다. **Assistants** 탭으로 돌아가면 테이블에서 새로 만든 어시스턴트를 볼 수 있습니다.

## 어시스턴트 사용하기

=== "SDK"

    어시스턴트를 사용하려면 실행을 만들 때 `assistant_id`를 전달합니다. 아래 예제는 위에서 만든 어시스턴트를 사용합니다.

    === "Python"

        ```python
        # Create a thread for the conversation
        thread = await client.threads.create()

        # Prepare the input
        input = {"messages": [{"role": "user", "content": "who made you?"}]}

        # Run the graph using the assistant's configuration
        # Pass the assistant_id (UUID) as the second parameter
        async for event in client.runs.stream(
            thread["thread_id"],
            openai_assistant["assistant_id"],  # Assistant ID (UUID)
            input=input,
            stream_mode="updates",
        ):
            print(f"Receiving event of type: {event.event}")
            print(event.data)
            print("\n\n")
        ```

    === "cURL"

        ```bash
        # First, create a thread
        thread_id=$(curl --request POST \
            --url <DEPLOYMENT_URL>/threads \
            --header 'Content-Type: application/json' \
            --data '{}' | jq -r '.thread_id')

        # Run the graph with the assistant ID (UUID)
        curl --request POST \
            --url "<DEPLOYMENT_URL>/threads/${thread_id}/runs/stream" \
            --header 'Content-Type: application/json' \
            --data '{
                "assistant_id": "<ASSISTANT_ID>",
                "input": {
                    "messages": [
                        {
                            "role": "user",
                            "content": "who made you?"
                        }
                    ]
                },
                "stream_mode": ["updates"]
            }' | \
            sed 's/\r$//' | \
            awk '
            /^event:/ {
                if (data_content != "") {
                    print data_content "\n"
                }
                sub(/^event: /, "Receiving event of type: ", $0)
                printf "%s...\n", $0
                data_content = ""
            }
            /^data:/ {
                sub(/^data: /, "", $0)
                data_content = $0
            }
            END {
                if (data_content != "") {
                    print data_content "\n\n"
                }
            }
        '
        ```

    **응답:**

    그래프가 어시스턴트의 구성으로 실행되는 동안 스트림이 이벤트를 반환합니다.

    ```
    Receiving event of type: metadata
    {'run_id': '1ef6746e-5893-67b1-978a-0f1cd4060e16'}

    Receiving event of type: updates
    {'agent': {'messages': [{'content': 'I was created by OpenAI...', ...}]}}
    ```

    대신 기본 어시스턴트로 그래프를 실행하려면 어시스턴트 ID 자리에 그래프 ID(예: `"agent"`)를 전달합니다.

=== "UI"

    LangSmith UI에서 어시스턴트를 사용하려면 다음과 같이 합니다.

    1. 배포로 이동해 **Assistants** 탭을 선택합니다.
    1. 사용하려는 어시스턴트를 찾습니다.
    1. 그 어시스턴트의 **Studio**를 클릭합니다.

    그러면 선택한 어시스턴트로 [Studio](studio.md)가 열립니다. (**Graph** 또는 **Chat** 모드에서) 입력을 제출하면 어시스턴트의 구성이 실행에 적용됩니다.

## 어시스턴트의 새 버전 만들기

어시스턴트를 업데이트하면 새 버전이 만들어지고 활성 버전으로 설정됩니다. 이후 그 어시스턴트 ID를 사용하는 모든 실행은 새 구성을 사용합니다.

=== "SDK"

    [`assistants.update`](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.AssistantsClient.update) 메서드를 사용해 어시스턴트의 새 버전을 만듭니다.

    !!! warning

        **업데이트에는 전체 구성이 필요합니다**

        업데이트할 때는 **전체** 구성을 제공해야 합니다. 업데이트 엔드포인트는 새 버전을 처음부터 만들며 이전 버전과 병합하지 않습니다. 유지하려는 모든 구성 필드를 포함하세요.

    예를 들어 어시스턴트에 시스템 프롬프트를 추가하려면 다음과 같이 합니다.

    === "Python"

        ```python
        # Update the assistant with a new configuration
        # IMPORTANT: Include ALL configuration fields, not just the ones you're changing
        openai_assistant_v2 = await client.assistants.update(
            openai_assistant["assistant_id"],  # Assistant ID (UUID)
            context={
                  "model_name": "openai",  # Must include existing fields
                  "system_prompt": "You are a mindful assistant!",  # New field
            },
        )

        # This creates version 2 and sets it as the active version
        # Future runs using this assistant_id will use version 2
        ```

    === "cURL"

        ```bash
        curl --request PATCH \
        --url <DEPLOYMENT_URL>/assistants/<ASSISTANT_ID> \
        --header 'Content-Type: application/json' \
        --data '{
        "context": {"model_name": "openai", "system_prompt": "You are a mindful assistant!"}
        }'
        ```

=== "UI"

    Assistants 탭에서 새 버전을 만들려면 다음과 같이 합니다.

    1. 배포로 이동해 **Assistants** 탭을 선택합니다.
    1. 어시스턴트의 행을 클릭해 **Edit assistant** 창을 엽니다.
    1. 어시스턴트의 이름, 설명 또는 구성을 수정합니다.
    1. **Save**를 클릭합니다.

    Studio에서 새 버전을 만들려면 다음과 같이 합니다.

    1. 어시스턴트의 Studio를 엽니다.
    1. **Manage Assistants**를 클릭합니다.
    1. 어시스턴트의 구성을 편집합니다.
    1. **Save**를 클릭합니다.

## 이전 어시스턴트 버전 사용하기

어시스턴트의 이전 버전을 활성으로 설정할 수 있습니다. 그러면 이후 그 어시스턴트 ID를 사용하는 모든 실행은 그 버전의 구성을 사용합니다.

=== "SDK"

    `setLatest` 메서드를 사용해 활성 버전을 변경합니다.

    === "Python"

        ```python
        # Roll back to version 1 of the assistant
        await client.assistants.set_latest(
            openai_assistant['assistant_id'],  # Assistant ID (UUID)
            1  # Version number
        )

        # All future runs using this assistant_id will now use version 1
        ```

    === "cURL"

        ```bash
        curl --request POST \
        --url <DEPLOYMENT_URL>/assistants/<ASSISTANT_ID>/latest \
        --header 'Content-Type: application/json' \
        --data '{
        "version": 1
        }'
        ```

=== "UI"

    Studio에서 이전 버전을 활성으로 설정하려면 다음과 같이 합니다.

    1. 어시스턴트의 Studio를 엽니다.
    2. **Manage Assistants**를 클릭합니다.
    3. 어시스턴트를 찾아 사용할 버전을 선택합니다.
    4. 그 버전의 **Active** 스위치를 켭니다.

## 어시스턴트 삭제하기

어시스턴트를 삭제하면 어시스턴트와 그 모든 버전이 영구히 제거됩니다. 버전 하나만 삭제할 수는 없습니다. 버전 사용을 중단하려면 [다른 버전을 활성으로 설정](#use-a-previous-assistant-version)하세요.

어시스턴트의 크론 작업도 삭제되고 진행 중인 실행은 모두 중단됩니다. 배포는 계속 실행됩니다. 배포를 중지하려면 [배포를 삭제](manage-agent-server.md)하세요.

=== "SDK"

    `assistants.delete` 메서드를 사용해 UUID로 어시스턴트를 삭제합니다. 어시스턴트의 스레드도 삭제하려면 `delete_threads`(Python) 또는 `deleteThreads`(JavaScript)를 `true`로 설정합니다. 그러면 메타데이터의 `assistant_id`가 어시스턴트와 일치하는 모든 스레드가 그 스레드의 실행 및 체크포인트와 함께 삭제됩니다.

    === "Python"

        ```python
        await client.assistants.delete(
            openai_assistant["assistant_id"],  # Assistant ID (UUID)
            delete_threads=True,
        )
        ```

    === "cURL"

        ```bash
        curl --request DELETE \
            --url "<DEPLOYMENT_URL>/assistants/<ASSISTANT_ID>?delete_threads=true" \
            --header 'Content-Type: application/json'
        ```

    `delete_threads`의 기본값은 `false`입니다. 배포가 [사용자 지정 인가](auth.md)를 사용한다면 호출자가 접근할 권한이 있는 스레드만 삭제합니다.

=== "UI"

    Assistants 탭이나 Studio에서 어시스턴트를 삭제할 수 있습니다. UI에서 삭제하면 어시스턴트의 스레드는 유지됩니다. 스레드도 삭제하려면 `delete_threads`를 `true`로 설정해 SDK를 사용하세요. 배포가 각 그래프에 대해 만드는 기본 어시스턴트는 삭제할 수 없습니다.

    Assistants 탭에서 어시스턴트를 삭제하려면 다음과 같이 합니다.

    1. 배포로 이동해 **Assistants** 탭을 선택합니다.
    1. 삭제하려는 어시스턴트의 체크박스를 선택합니다. 한 번에 하나의 어시스턴트를 삭제할 수 있습니다.
    1. **Delete**를 클릭합니다.
    1. 확인 대화 상자에서 **Delete**를 클릭합니다.

    Studio에서 어시스턴트를 삭제하려면 다음과 같이 합니다.

    1. 어시스턴트의 Studio를 엽니다.
    1. **Manage Assistants**를 클릭합니다. 어시스턴트가 선택되어 있으면 버튼에 대신 그 어시스턴트의 이름이 표시됩니다.
    1. 삭제하려는 어시스턴트를 선택한 다음 **Delete Assistant**를 클릭합니다.
    1. 확인 대화 상자에서 **Delete**를 클릭합니다.
