<!-- 원문: https://deepeval.com/docs/conversation-simulator-model-callback | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 콜백

`model_callback`은 시뮬레이터와 LLM 애플리케이션을 잇는 다리입니다. 시뮬레이션된 사용자 입력을 받아 챗봇의 어시스턴트 턴을 반환합니다.

!!! note "Note"
    텍스트 챗봇이 아니라 **음성 에이전트**를 시뮬레이션하나요? [음성 모드](conversation-simulator-voice-mode.md)에서는 `voice_config`가 `model_callback`을 대체합니다. 시뮬레이터는 Python 콜백이 아니라 실시간 오디오 연결로 에이전트와 이야기하며, 둘 다 제공하면 오류가 발생합니다.

`model_callback`을 정의할 때 `input` 인수만 필수이지만, `deepeval`이 이름으로 전달하는 선택적 인수를 정의할 수도 있습니다.

```python title="main.py"
from deepeval.test_case import Turn

async def model_callback(input: str) -> Turn:
    response = await your_llm_app(input)
    return Turn(role="assistant", content=response)
```

## 지원하는 인수

- `input`: 시뮬레이션된 최신 사용자 메시지입니다.
- [선택 사항] `turns`: 시뮬레이션에서 이 시점까지 쌓인 `Turn`의 리스트이며, 시뮬레이션된 최신 사용자 메시지를 포함합니다.
- [선택 사항] `thread_id`: 각 대화의 고유 식별자입니다.

`turns`는 콜백이 실행되는 순간에 사용할 수 있는 대화 기록을 담지만, 일부 애플리케이션은 여러 턴에 걸쳐 추가 상태를 유지해야 합니다. 예를 들면 외부 API를 호출하거나 사용자별 데이터를 추적하는 경우입니다. 이런 경우에는 `thread_id`를 활용하면 됩니다.

## 일반적인 사용 사례

### 상태 비저장 API

일부 챗봇 API는 대화 상태를 내부에서 관리하거나 이전 턴이 필요하지 않습니다. 이런 구성에서는 `input`만 사용하세요.

```python
from deepeval.test_case import Turn

async def model_callback(input: str) -> Turn:
    response = await chatbot.chat(input)
    return Turn(role="assistant", content=response)
```

### 메시지 기록

애플리케이션이 요청마다 메시지 기록을 필요로 한다면, `turns`를 사용해 현재 사용자 메시지까지의 시뮬레이션된 대화 내용을 전달하세요.

```python
from typing import List
from deepeval.test_case import Turn

async def model_callback(input: str, turns: List[Turn]) -> Turn:
    messages = [{"role": turn.role, "content": turn.content} for turn in turns]
    response = await chatbot.chat(messages=messages)
    return Turn(role="assistant", content=response)
```

### 백엔드 세션

대화 내용 바깥에 저장되는 백엔드 메모리, 도구 상태, 장바구니, API 세션 데이터의 경우, `thread_id`를 사용해 각 시뮬레이션이 올바른 세션에 연결된 상태를 유지하게 하세요.

```python title="main.py"
from typing import List
from deepeval.test_case import Turn

async def model_callback(input: str, turns: List[Turn], thread_id: str) -> Turn:
    res = await your_llm_app(input=input, turns=turns, thread_id=thread_id)
    return Turn(role="assistant", content=res)
```

## 자주 묻는 질문

??? question "`model_callback`은 무엇을 반환해야 하나요?"
    어시스턴트 `Turn`, 즉 `Turn(role="assistant", content=response)`입니다. `ConversationSimulator`는 시뮬레이션된 사용자 `input`을 전달하고, 반환된 어시스턴트 턴을 대화의 다음 메시지로 기록합니다.

??? question "챗봇이 백엔드에 상태를 유지합니다. 시뮬레이션이 운영 환경과 같은 경로를 따르게 하려면 어떻게 하나요?"
    콜백에 `thread_id` 인수를 추가하고 이를 앱에 전달해, 시뮬레이션된 각 대화가 자체 백엔드 세션, 장바구니, 도구 상태에 대응하게 하세요. 앱이 요청마다 전체 메시지 기록을 필요로 한다면 대신(또는 함께) `turns`를 사용하세요.

??? question "사용하지 않더라도 `turns`와 `thread_id`를 선언해야 하나요?"
    아니요. `input`만 필수입니다. `turns`와 `thread_id`는 선택 사항이며, `deepeval`은 콜백이 선언한 경우에만 이름으로 전달합니다. 상태 비저장 API는 `input`만 받아도 됩니다.

??? question "콜백을 실제 챗봇에 어떻게 연결하나요?"
    콜백 안에서 자체 앱을 호출하고(예: `await your_llm_app(input)`), 그 응답을 `Turn(role="assistant", content=response)`로 감싸세요. 앱에 대화 기록이나 세션 상태가 필요하면 `turns`나 `thread_id`를 앱으로 전달하세요.
