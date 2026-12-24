<!-- 원문: https://docs.langchain.com/oss/python/langchain/errors/MESSAGE_COERCION_FAILURE | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# MESSAGE_COERCION_FAILURE

이 오류는 메시지 객체가 기대하는 형식을 따르지 않으면 발생합니다.

## 허용되는 메시지 형식

LangChain 모듈은 다음과 같이 정의된 `MessageLikeRepresentation`을 받습니다.

```python
from typing import Union

from langchain_core.prompts.chat import (
    BaseChatPromptTemplate,
    BaseMessage,
    BaseMessagePromptTemplate,
)

MessageLikeRepresentation = Union[
    Union[BaseMessagePromptTemplate, BaseMessage, BaseChatPromptTemplate],
    tuple[
        Union[str, type],
        Union[str, list[dict], list[object]],
    ],
    str,
]
```

여기에는 OpenAI 방식의 메시지 객체(`{ role: "user", content: "Hello world!" }`), 튜플, 일반 문자열([`HumanMessage`](https://reference.langchain.com/python/langchain-core/messages/human/HumanMessage) 객체로 변환됨)이 포함됩니다.

모듈이 이 형식에 해당하지 않는 값을 받으면 오류가 발생합니다.

```python
from langchain_anthropic import ChatAnthropic

uncoercible_message = {"role": "HumanMessage", "random_field": "random value"}

model = ChatAnthropic(model="claude-sonnet-4-6")

model.invoke([uncoercible_message])
```

```text
ValueError: Message dict must contain 'role' and 'content' keys, got {'role': 'HumanMessage', 'random_field': 'random value'}
```

## 문제 해결

이 오류를 해결하려면 다음과 같이 합니다.

1. **올바른 형식 확인하기**: 채팅 모델의 모든 입력은 LangChain 메시지 클래스나 지원되는 메시지 유사 형식의 배열이어야 합니다
2. 메시지에 의도하지 않은 문자열화나 변환이 일어나지 않는지 확인합니다
3. 오류의 스택 트레이스를 살펴보고, 메시지 객체가 모델에 전달되기 전에 살펴볼 수 있도록 로깅 문을 추가합니다
