<!-- 원문: https://docs.langchain.com/langsmith/threads | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스레드 설정하기

많은 LLM 애플리케이션은 사용자와 LLM 애플리케이션이 여러 턴의 대화를 나누는 챗봇 형태의 인터페이스를 가집니다. 이러한 대화를 추적하려면 LangSmith의 [*스레드*](observability-concepts.md#threads)를 사용하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 대화 턴을 스레드로 묶도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 트레이스를 스레드로 묶기

트레이스를 스레드로 묶으려면 값이 그 스레드의 고유 식별자인 특별한 `metadata` 키를 전달해야 합니다. 키 이름은 다음 중 하나여야 합니다.

- `session_id`
- `thread_id`

값은 어떤 문자열이든 될 수 있지만 **UUID v7** 스레드 ID를 사용하는 것이 좋습니다.

[LangSmith SDK](reference.md)는 `uuid7` 도우미를 내보냅니다(Python v0.4.43+, JS v0.3.80+).

- **Python**: `from langsmith import uuid7`
- **JS/TS**: `import { uuid7 } from 'langsmith'`

방법은 [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)를 참고하세요.

!!! warning

    **중요:** 전체 스레드에서 필터링과 토큰 집계가 올바르게 동작하려면 트레이스 안의 하위 실행을 포함한 **모든 실행**에 스레드 메타데이터(`session_id` 또는 `thread_id`)를 설정해야 합니다.

    하위 실행에 thread_id 메타데이터가 없으면 다음 작업에서 제외됩니다.

    - 스레드별로 실행을 필터링할 때.
    - 스레드의 토큰 사용량을 계산할 때.
    - 스레드 전체의 비용을 집계할 때.

    하위 실행을 만들 때(예: 중첩된 함수에 `@traceable`을 사용하거나 하위 스팬을 만들 때) 모든 하위 실행에 스레드 메타데이터를 전파해야 합니다.

### 예제

이 예제는 오래 이어지는 채팅을 유지하기 위해 구조화된 메시지 형식으로 대화 기록을 기록하고 가져오는 방법을 보여 줍니다.

예제는 `THREAD_ID`를 설정하고 `metadata`를 통해 추적 래퍼에 전달해, 그 세션의 모든 실행을 LangSmith의 같은 스레드로 연결합니다. 대화 기록은 턴 사이에 로컬에 저장됩니다. 프로덕션에서는 파일 기반 또는 메모리 저장소를 데이터베이스나 캐시로 바꾸세요. `get_chat_history` 플래그는 파이프라인이 기존 스레드를 이어 갈지 새 스레드를 시작할지 제어합니다.

=== "Python"

    ```python
    import os
    import json
    from dotenv import load_dotenv

    # Load environment variables from .env file
    load_dotenv()

    import openai
    from langsmith import traceable, Client, uuid7
    from langsmith.wrappers import wrap_openai

    # Initialize clients
    langsmith_client = Client()
    client = wrap_openai(openai.Client())

    # Configuration
    THREAD_ID = str(uuid7())

    # Using a local directory to store thread history. For production use, use a persistent storage solution.
    THREADS_DIR = os.path.join(os.path.dirname(__file__), "threads")

    # gets a history of all LLM calls in the thread to construct conversation history
    def get_thread_history(thread_id: str) -> list:
        path = os.path.join(THREADS_DIR, f"{thread_id}.json")
        if not os.path.exists(path):
            return []
        with open(path, "r") as f:
            return json.load(f)

    def save_thread_history(thread_id: str, messages: list):
        os.makedirs(THREADS_DIR, exist_ok=True)
        with open(os.path.join(THREADS_DIR, f"{thread_id}.json"), "w") as f:
            json.dump(messages, f, indent=2, default=str)

    @traceable(name="Chat Bot", metadata={"thread_id": THREAD_ID})
    def chat_pipeline(messages: list, get_chat_history: bool = False):
        # Whether to continue an existing thread or start a new one
        if get_chat_history:
            history_messages = get_thread_history(THREAD_ID)
            # Get existing conversation history and append new messages
            all_messages = history_messages + messages
        else:
            all_messages = messages

        # Invoke the model
        chat_completion = client.chat.completions.create(
            model="gpt-5.4-mini", messages=all_messages
        )

        response_message = chat_completion.choices[0].message
        print("Response from model:", response_message)

        full_conversation = all_messages + [{"role": response_message.role, "content": response_message.content}]
        save_thread_history(THREAD_ID, full_conversation)

        return {"messages": full_conversation}

    # Format message
    messages = [
        {
            "content": "Hi, my name is Sally",
            "role": "user"
        }
    ]

    # Call the chat pipeline
    result = chat_pipeline(messages, get_chat_history=False)
    ```

Java와 Kotlin 예제는 전용 실행기(executor)를 사용합니다. 실행기를 종료하고 종료 완료를 기다리면 프로세스가 끝나기 전에 백그라운드 트레이스 제출이 완료됩니다.

대화를 이어 가려면 다음과 같이 호출합니다. `get_chat_history=True` / `get_chat_history: true` / `getChatHistory = true`를 전달하면 멈춘 지점부터 대화를 계속할 수 있습니다. 즉 LLM이 최신 메시지에만 응답하는 대신 전체 메시지 기록을 받아 그에 응답합니다.

=== "Python"

    ```python
    # Format message
    messages = [
        {
            "content": "What is my name",
            "role": "user"
        }
    ]

    # Call the chat pipeline
    result = chat_pipeline(messages, get_chat_history=True)
    ```

대화를 계속 이어 갑니다. 과거 메시지가 포함되므로 LLM이 대화를 기억합니다.

=== "Python"

    ```python
    # Continue the conversation.
    messages = [
        {
            "content": "What was the first message I sent you?",
            "role": "user"
        }
    ]

    chat_pipeline(messages, get_chat_history=True)
    ```

## 스레드 보기

[UI](https://smith.langchain.com)의 [프로젝트 세부 정보](https://smith.langchain.com/tracing) 페이지에서 **Threads** 탭을 클릭하면 스레드를 볼 수 있습니다. 테이블에는 각 스레드의 첫 입력, 마지막 출력, 시작 시각, 턴 수, 지연 시간(P50/P99), 토큰 사용량, 비용, 피드백 점수가 표시됩니다.

오른쪽 패널에는 스레드와 트레이스 수, 총 토큰 사용량과 중앙값, 오류율, P50/P99 지연 시간 등 프로젝트의 집계 통계가 표시됩니다.

!!! info

    스레드 보기에서 [Engine](https://docs.langchain.com/langsmith/ask-engine)에 사용자 감정 분석, 불편 사항 파악, 에이전트가 사용자의 요청을 해결했는지 확인 등을 요청하세요.

그런 다음 특정 스레드를 클릭할 수 있습니다. 스레드는 세 가지 방식으로 볼 수 있습니다.

- **Trajectory** 보기: 대화 계층. 각 턴을 사용자와 어시스턴트 메시지, 도구 호출, 하위 에이전트 활동을 보여 주는 채팅 형식의 스레드로 훑어봅니다.
- **Turns** 보기: 턴별 요약. 각 턴을 입력과 출력을 보여 주는 카드로 봅니다. 펼치기/접기와 사용자 지정 가능한 입력/출력 필드를 지원합니다.
- **Details** 보기: 디버깅 계층. 특정 실행으로 들어가 입력, 출력, 메타데이터, 타이밍, 오류, 하위 실행을 살펴봅니다. 주변 스레드 맥락이 계속 보이므로 실행이 전체 대화에서 어디에 해당하는지 알 수 있습니다.

페이지 위쪽의 버튼이나 키보드 단축키 `T`(Trajectory)와 `D`(Details)로 보기를 전환합니다. 스레드 사이드 패널은 기본적으로 Details 보기로 열립니다. 오른쪽 패널에는 턴 수, 처음과 마지막 시작 시각, P50/P99 지연 시간, 입력 및 출력 토큰별 비용 내역 등 스레드의 통계가 표시됩니다. 각 보기에 대한 자세한 설명은 [트레이스 보기](view-traces.md)를 참고하세요.

### 피드백 보기

피드백 점수는 프로젝트의 **Threads** 탭에 있는 스레드 테이블의 **Feedback** 열에서 볼 수 있습니다.

스레드 안에서 Trajectory 보기를 열고 턴의 메타데이터 행에 있는 **LLM call** 링크를 클릭하면 해당 실행의 Details 보기로 이동하며, 거기에서 실행의 피드백을 검토할 수 있습니다. [스레드 수준 피드백](online-evaluations-multi-turn.md)도 그곳에서 볼 수 있습니다.

### 스레드 수준 필터 저장하기

!!! note

    스레드 필터는 모든 실행을 살펴보고, 실행이 하나라도 필터와 일치하면 그 스레드를 표시합니다.

프로젝트의 **Threads** 탭에서 [자주 사용하는 필터를 저장](filter-traces.md#save-a-filter)할 수 있습니다.

## 관련 문서

- [관측 개념](observability-concepts.md#threads): 스레드에 대한 배경 설명과 실행 및 트레이스와의 관계.
- [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md): `thread_id`와 기타 메타데이터 키를 전달하는 방법.
- [트레이스 필터링하기](filter-traces.md): 추적 UI에서 스레드 메타데이터로 필터링하기.
- [사용자 추적하기](users.md): `user_id`로 각 트레이스의 최종 사용자 기록하기.
- [멀티턴 온라인 평가자 설정하기](online-evaluations-multi-turn.md): 개별 실행이 아니라 스레드 평가하기.
- [SDK로 사용자 피드백 기록하기](attach-user-feedback.md): 스레드 안의 실행에 피드백 붙이기.
- [UI에서 데이터셋 만들고 관리하기](manage-datasets-in-application.md#manually-from-an-agent-environment): 데이터셋에 스레드 추가하기.
