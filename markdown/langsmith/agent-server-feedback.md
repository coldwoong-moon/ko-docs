<!-- 원문: https://docs.langchain.com/langsmith/agent-server-feedback | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 실행에 대한 사용자 피드백을 수집하는 방법

이 튜토리얼에서는 [Agent Server](agent-server.md) 실행에 대한 사용자 피드백을 수집하고 이를 LangSmith의 [트레이스](observability-concepts.md#traces)에 자동으로 연결하는 방법을 설명합니다. 실행을 만들 때 요청 본문의 `feedback_keys` 필드에 키를 포함하세요. 응답은 키마다 미리 서명된 URL을 반환하며, 클라이언트는 이 URL로 Agent Server 실행에 대한 사용자 피드백을 수집할 수 있습니다.

LangSmith는 피드백을 사용해 에이전트 구현을 지속적으로 개선합니다. LangSmith에서 피드백이 작동하는 방식은 [LangSmith 피드백](observability-concepts.md#feedback)을 참고하세요.

## 작동 방식

1. 실행을 만들고 요청 본문에 `feedback_keys`를 포함합니다. 예를 들어 `POST /threads/{thread_id}/runs/stream`을 호출할 때 요청 본문의 `feedback_keys`를 다음과 같이 설정합니다.

    ```
    ["user_liked", "user_disliked"]
    ```

2. 응답의 `feedback` 객체에는 키마다 미리 서명된 URL이 들어 있습니다. 예를 들어 `feedback` 객체는 다음과 같습니다.

    ```
    {
        "user_liked": "https://api.smith.langchain.com/api/v1/feedback/tokens/ef19fedf-dcac-4cbb-a59c-00661efd6425",
        "user_disliked": "https://api.smith.langchain.com/api/v1/feedback/tokens/e952734e-c0a0-417b-a04d-fc2209691ed5"
    }
    ```

3. 반환된 URL을 요청해(예: `POST /api/v1/feedback/tokens/{token_id}`) 피드백 키를 Agent Server 실행에서 생성된 트레이스에 연결합니다. 자세한 내용은 [LangSmith API 레퍼런스](smith-api-ref.md)를 참고하세요.
4. LangSmith가 제출된 피드백을 선택한 피드백 키(예: `user_liked` 또는 `user_disliked`)로 실행에 연결합니다.

## `feedback_keys`로 스트리밍 실행 API 호출하기

실행을 만들고 응답에서 `feedback` 객체를 파싱합니다.

=== "Python SDK"

    ```python
    from langgraph_sdk import get_client

    client = get_client(url="<DEPLOYMENT_URL>", api_key="<API_KEY>")

    thread = await client.threads.create()
    thread_id = thread["thread_id"]

    feedback_urls = {}

    async for event in client.runs.stream(
        thread_id,
        "agent",
        input={
            "messages": [
                {"role": "user", "content": "Tell me a joke about databases."}
            ]
        },
        stream_mode="updates",
        feedback_keys=["user_liked", "user_disliked"],
    ):
        if event.event == "feedback":
            # Example: {"user_liked": ".../feedback/tokens/<id>", "user_disliked": "..."}
            feedback_urls = event.data
            print("Feedback URLs:", feedback_urls)
        elif event.event == "updates":
            print(event.data)
    ```

=== "cURL"

    ```bash
    curl --request POST \
      --url "<DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream" \
      --header "Content-Type: application/json" \
      --header "x-api-key: <API_KEY>" \
      --data '{
        "assistant_id": "agent",
        "input": {
          "messages": [
            {
              "role": "user",
              "content": "Tell me a joke about databases."
            }
          ]
        },
        "stream_mode": "updates",
        "feedback_keys": ["user_liked", "user_disliked"]
      }'
    ```

## 스트리밍된 `feedback` 이벤트 처리하기

스트림은 다음과 같은 `feedback` 이벤트를 내보냅니다.

```text
event: feedback
data: {"user_liked":"https://api.smith.langchain.com/api/v1/feedback/tokens/ef19fedf-dcac-4cbb-a59c-00661efd6425", "user_disliked": "https://api.smith.langchain.com/api/v1/feedback/tokens/e952734e-c0a0-417b-a04d-fc2209691ed5"}
```

`data`의 각 키는 `feedback_keys`에 전달한 값 중 하나와 일치합니다. 각 값은 클라이언트가 해당 실행에 대한 피드백을 제출할 때 호출할 수 있는 생성된 URL입니다.

## 생성된 URL로 피드백 제출하기

사용자가 피드백 옵션을 선택하면 해당 URL에 `POST`를 보냅니다. `GET`도 지원됩니다. 자세한 내용은 [LangSmith API 레퍼런스](smith-api-ref.md)를 참고하세요.

예를 들어 사용자가 싫어요 버튼을 클릭하면 `user_disliked` URL을 호출합니다.

=== "POST"

    ```bash
    curl --request POST \
      --url "https://api.smith.langchain.com/api/v1/feedback/tokens/e952734e-c0a0-417b-a04d-fc2209691ed5" \
      --header "Content-Type: application/json" \
      --data '{
        "score": 1,
        "value": 0,
        "comment": "I didn't like this joke because it didn't make me laugh.",
        "correction": {},
        "metadata": {}
      }'
    ```

=== "GET"

    `metadata`는 `GET`에서 지원되지 않습니다.

    ```bash
    curl --request GET \
      --url "https://api.smith.langchain.com/api/v1/feedback/tokens/e952734e-c0a0-417b-a04d-fc2209691ed5?score=1&value=0&comment=I%20didn%27t%20like%20this%20joke%20because%20it%20didn%27t%20make%20me%20laugh.&correction=%7B%7D"
    ```

이 요청이 성공하면 LangSmith가 `user_disliked` 키로 트레이스에 피드백을 기록합니다.

## 피드백 데이터 모델 최적화하기

`user_liked`와 `user_disliked` 키는 `user_score` 같은 단일 키로 모델링할 수도 있습니다.

예를 들면 다음과 같습니다.

- `user_liked`에는 `key="user_score"`와 `score=1`을 사용합니다.
- `user_disliked`에는 `key="user_score"`와 `score=-1`을 사용합니다.

이렇게 하면 모든 사용자 선호 신호가 하나의 피드백 키로 묶이므로 분석이 간단해질 수 있습니다.

피드백 데이터 모델은 유연하며 사용 사례에 맞게 설계해야 합니다. 예를 들어 어떤 애플리케이션은 불리언 방식의 개별 키(`user_liked`, `user_disliked`)를 선호하고, 다른 애플리케이션은 단일 숫자 점수(`user_score`)나 여러 피드백 키를 사용하는 더 풍부한 루브릭을 선호할 수 있습니다.

## 클라이언트 UI에서 프로덕션화하기

프로덕션용 솔루션은 생성된 피드백 URL을 수동으로 호출하는 대신 프런트엔드를 통해 노출합니다.

개략적인 구현 예시는 다음과 같습니다.

1. 백엔드나 프런트엔드에서 실행을 만듭니다.
2. `feedback` 객체를 받아 반환된 URL을 저장합니다.
3. 좋아요/싫어요 버튼과 피드백 양식 같은 피드백 컨트롤을 렌더링합니다.
4. 피드백이 제출되면 사용자의 피드백 의도에 따라 피드백 URL에 `POST` 또는 `GET`을 보냅니다.
5. 필요하면 제출한 뒤 피드백 컨트롤을 비활성화하고 사용자에게 확인 메시지를 표시합니다.
