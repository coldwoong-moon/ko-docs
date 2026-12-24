<!-- 원문: https://docs.langchain.com/langsmith/dataset-transformations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터셋 변환

LangSmith에서는 데이터셋 스키마의 필드에 변환을 연결할 수 있습니다. 변환은 UI, API, 실행 규칙 중 어디에서 온 데이터든 데이터셋에 추가되기 전에 적용됩니다.

[LangSmith의 미리 만들어진 JSON 스키마 타입](dataset-json-types.md)과 함께 사용하면 데이터를 데이터셋에 저장하기 전에 쉽게 전처리할 수 있습니다.

## 변환 유형

| 변환 유형          | 대상 타입 | 기능 |
| ---------------------------- | --- | --- |
| `remove_system_messages`     | `Array[Message]` | 메시지 리스트를 필터링해 시스템 메시지를 제거합니다. |
| `convert_to_openai_message` | Message `Array[Message]` | langchain의 [`convert_to_openai_messages`](https://reference.langchain.com/python/langchain-core/utils)를 사용해 들어오는 데이터를 LangChain의 내부 직렬화 형식에서 OpenAI의 표준 메시지 형식으로 변환합니다. 대상 필드가 필수로 표시되어 있고 진입 시 일치하는 메시지를 찾지 못하면, 잘 알려진 여러 LangSmith 추적 형식(예: 추적된 LangChain [`BaseChatModel`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel) 실행이나 [LangSmith OpenAI 래퍼](annotate-code.md#use-traceable-traceable)에서 추적된 실행)에서 메시지(또는 메시지 리스트)를 추출하려고 시도하고, 메시지가 들어 있던 원래 키를 제거합니다. |
| `convert_to_openai_tool`    | `Array[Tool]` 입력 딕셔너리의 최상위 필드에서만 사용할 수 있습니다. | langchain의 [`convert_to_openai_tool`](https://reference.langchain.com/python/langchain-core/utils/function_calling/convert_to_openai_tool)을 사용해 들어오는 데이터를 OpenAI 표준 도구 형식으로 변환합니다. 실행의 호출 매개변수에 도구 정의가 있거나 지정한 키에서 도구를 찾을 수 없는 경우, 호출 매개변수에서 도구 정의를 추출합니다. LangChain 채팅 모델은 도구 정의를 입력이 아니라 실행의 `extra.invocation_params` 필드에 추적하므로 이 기능이 유용합니다. |
| `remove_extra_fields`        | `Object` | 이 대상 객체의 스키마에 정의되지 않은 필드를 모두 제거합니다. |

## 미리 만들어진 채팅 모델 스키마

변환의 주요 사용 사례는 프로덕션 트레이스를 모델 제공자 간에 표준화할 수 있는 형식으로 데이터셋에 쉽게 수집해, 이후 평가나 퓨샷 프롬프팅 등에 사용하는 것입니다.

최종 사용자가 변환을 쉽게 설정할 수 있도록 LangSmith는 다음을 수행하는 미리 정의된 스키마를 제공합니다.

* 수집된 실행에서 메시지를 추출해 OpenAI 표준 형식으로 변환합니다. 이렇게 하면 모든 LangChain ChatModel 및 대부분의 모델 제공자 SDK와 호환되어 이후 평가와 실험에 사용할 수 있습니다.
* LLM이 사용한 도구를 추출해 예제의 입력에 추가합니다. 이는 이후 평가에서 재현성을 위해 사용됩니다.

!!! note

    시스템 프롬프트를 반복해서 개선하려는 사용자는 Chat Model 스키마를 사용할 때 입력 메시지에 Remove System Messages 변환도 추가하는 경우가 많습니다. 이 변환은 시스템 프롬프트가 데이터셋에 저장되지 않게 합니다.

### 호환성

LLM 실행 수집 스키마는 LangChain [`BaseChatModel`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel) 실행이나 [LangSmith OpenAI 래퍼](annotate-code.md#use-traceable-traceable)에서 추적된 실행의 데이터를 수집하도록 만들어졌습니다.

추적 중인 LLM 실행이 호환되지 않으면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의해 주세요. 지원 범위를 넓힐 수 있습니다.

다른 종류의 실행(예: 메시지 기록이 있는 LangGraph 상태 표현)에 변환을 적용하려면 스키마를 직접 정의하고 관련 변환을 수동으로 추가하세요.

### 활성화

에이전트 환경이나 주석 대기열에서 LLM 실행 유형의 실행을 데이터셋에 추가하면 LangSmith가 기본적으로 Chat Model 스키마를 적용합니다.

새 데이터셋에서 활성화하는 방법은 [데이터셋 관리 방법 안내](manage-datasets-in-application.md)를 참고하세요.

### 명세

미리 만들어진 스키마의 전체 API 명세는 아래 절을 참고하세요.

#### 입력 스키마

```json
{
  "type": "object",
  "properties": {
    "messages": {
      "type": "array",
      "items": {
        "$ref": "https://api.smith.langchain.com/public/schemas/v1/message.json"
      }
    },
    "tools": {
      "type": "array",
      "items": {
        "$ref": "https://api.smith.langchain.com/public/schemas/v1/tooldef.json"
      }
    }
  },
  "required": ["messages"]
}
```

#### 출력 스키마

```json
{
  "type": "object",
  "properties": {
    "message": {
      "$ref": "https://api.smith.langchain.com/public/schemas/v1/message.json"
    }
  },
  "required": ["message"]
}
```

#### 변환

변환은 다음과 같습니다.

```json
[
  {
    "path": ["inputs"],
    "transformation_type": "remove_extra_fields"
  },
  {
    "path": ["inputs", "messages"],
    "transformation_type": "convert_to_openai_message"
  },
  {
    "path": ["inputs", "tools"],
    "transformation_type": "convert_to_openai_tool"
  },
  {
    "path": ["outputs"],
    "transformation_type": "remove_extra_fields"
  },
  {
    "path": ["outputs", "message"],
    "transformation_type": "convert_to_openai_message"
  }
]
```
