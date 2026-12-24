<!-- 원문: https://docs.langchain.com/oss/python/langchain/structured-output | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 구조화된 출력

구조화된 출력을 사용하면 에이전트가 구체적이고 예측 가능한 형식으로 데이터를 반환할 수 있습니다. 자연어 응답을 파싱하는 대신 애플리케이션이 바로 사용할 수 있는 JSON 객체, [Pydantic 모델](https://docs.pydantic.dev/latest/concepts/models/#basic-model-usage), 데이터클래스 형태의 구조화된 데이터를 얻습니다.

!!! tip

    이 페이지에서는 `create_agent`를 사용하는 에이전트의 구조화된 출력을 다룹니다. (에이전트 바깥에서) 모델에 직접 구조화된 출력을 사용하려면 [모델 - 구조화된 출력](models.md#structured-output)을 참고하세요.

LangChain의 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)는 구조화된 출력을 자동으로 처리합니다. 사용자가 원하는 구조화된 출력 스키마를 설정하면, 모델이 구조화된 데이터를 생성할 때 이를 포착하고 검증해 에이전트 상태의 `'structured_response'` 키로 반환합니다.

```python
def create_agent(
    ...
    response_format: Union[
        ToolStrategy[StructuredResponseT],
        ProviderStrategy[StructuredResponseT],
        type[StructuredResponseT],
        None,
    ]
)
```

## 응답 형식

`response_format`을 사용해 에이전트가 구조화된 데이터를 반환하는 방식을 제어합니다.

- **`ToolStrategy[StructuredResponseT]`**: 구조화된 출력에 도구 호출을 사용합니다
- **`ProviderStrategy[StructuredResponseT]`**: 제공자 고유의 구조화된 출력을 사용합니다
- **`type[StructuredResponseT]`**: 스키마 타입. 모델 역량에 따라 가장 좋은 전략을 자동으로 선택합니다
- **`None`**: 구조화된 출력을 명시적으로 요청하지 않음

스키마 타입을 직접 제공하면 LangChain은 다음과 같이 자동으로 선택합니다.

- 선택한 모델과 제공자가 네이티브 구조화된 출력을 지원하면 `ProviderStrategy`(예: [OpenAI](https://docs.langchain.com/oss/python/integrations/providers/openai), [Anthropic (Claude)](https://docs.langchain.com/oss/python/integrations/providers/anthropic), [xAI (Grok)](https://docs.langchain.com/oss/python/integrations/providers/xai)).
- 그 밖의 모든 모델은 `ToolStrategy`.

!!! warning

    JSON Schema 딕셔너리는 명시적 전략(`ProviderStrategy` 또는 `ToolStrategy`)으로 감싸야 합니다. `response_format`에 직접 전달하면 자동으로 감지되지 않습니다.

!!! note

    네이티브 구조화된 출력 기능의 지원 여부는 모델의 [프로필 데이터](models.md#model-profiles)에서 동적으로 읽습니다. 데이터가 없으면 다른 조건을 사용하거나 직접 지정하세요.

    ```python
    custom_profile = {
        "structured_output": True,
        # ...
    }
    model = init_chat_model("...", profile=custom_profile)
    ```

    도구를 지정하면 모델이 도구와 구조화된 출력의 동시 사용을 지원해야 합니다.

구조화된 응답은 에이전트 최종 상태의 `structured_response` 키로 반환됩니다.

스트리밍 실행에서 검증된 응답을 읽으려면 [구조화된 출력 스트리밍하기](streaming.md#stream-structured-output)를 참고하세요.

## 제공자 전략

일부 모델 제공자는 API를 통해 구조화된 출력을 네이티브로 지원합니다(예: OpenAI, xAI (Grok), Gemini, Anthropic (Claude)). 사용할 수 있다면 가장 신뢰할 수 있는 방법입니다.

이 전략을 사용하려면 `ProviderStrategy`를 설정합니다.

```python
class ProviderStrategy(Generic[SchemaT]):
    schema: type[SchemaT]
    strict: bool | None = None
```

!!! info

    `strict` 매개변수에는 `langchain>=1.2`가 필요합니다.

- `schema`(필수)

    구조화된 출력 형식을 정의하는 스키마. 다음을 지원합니다.

    - **Pydantic 모델**: 필드 검증이 있는 `BaseModel` 서브클래스. 검증된 Pydantic 인스턴스를 반환합니다.
    - **데이터클래스**: 타입 어노테이션이 있는 Python 데이터클래스. dict를 반환합니다.
    - **TypedDict**: 타입이 지정된 딕셔너리 클래스. dict를 반환합니다.
    - **JSON Schema**: JSON 스키마 명세를 담은 딕셔너리. 최상위에 `title`과 `description` 키가 있어야 합니다. dict를 반환합니다.

- `strict`

    엄격한 스키마 준수를 활성화하는 선택적 불리언 매개변수. 일부 제공자(예: [OpenAI](https://docs.langchain.com/oss/python/integrations/chat/openai), [xAI](https://docs.langchain.com/oss/python/integrations/chat/xai))가 지원합니다. 기본값은 `None`(비활성화)입니다.

스키마 타입을 [`create_agent.response_format`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)에 직접 전달하고 모델이 네이티브 구조화된 출력을 지원하면 LangChain은 자동으로 `ProviderStrategy`를 사용합니다.

=== "Pydantic 모델"

    ```python
    from pydantic import BaseModel, Field
    from langchain.agents import create_agent

    class ContactInfo(BaseModel):
        """Contact information for a person."""
        name: str = Field(description="The name of the person")
        email: str = Field(description="The email address of the person")
        phone: str = Field(description="The phone number of the person")

    agent = create_agent(
        model="gpt-6.1-sol",
        response_format=ContactInfo  # Auto-selects ProviderStrategy
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Extract contact info from: John Doe, john@example.com, (555) 123-4567"}]
    })

    print(result["structured_response"])
    # ContactInfo(name='John Doe', email='john@example.com', phone='(555) 123-4567')
    ```

=== "Dataclass"

    ```python
    from dataclasses import dataclass
    from langchain.agents import create_agent

    @dataclass
    class ContactInfo:
        """Contact information for a person."""
        name: str # The name of the person
        email: str # The email address of the person
        phone: str # The phone number of the person

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ContactInfo  # Auto-selects ProviderStrategy
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Extract contact info from: John Doe, john@example.com, (555) 123-4567"}]
    })

    result["structured_response"]
    # {'name': 'John Doe', 'email': 'john@example.com', 'phone': '(555) 123-4567'}
    ```

=== "TypedDict"

    ```python
    from typing_extensions import TypedDict
    from langchain.agents import create_agent

    class ContactInfo(TypedDict):
        """Contact information for a person."""
        name: str # The name of the person
        email: str # The email address of the person
        phone: str # The phone number of the person

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ContactInfo  # Auto-selects ProviderStrategy
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Extract contact info from: John Doe, john@example.com, (555) 123-4567"}]
    })

    result["structured_response"]
    # {'name': 'John Doe', 'email': 'john@example.com', 'phone': '(555) 123-4567'}
    ```

=== "JSON Schema"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ProviderStrategy

    contact_info_schema = {
        "title": "ContactInfo",
        "type": "object",
        "description": "Contact information for a person.",
        "properties": {
            "name": {"type": "string", "description": "The name of the person"},
            "email": {"type": "string", "description": "The email address of the person"},
            "phone": {"type": "string", "description": "The phone number of the person"}
        },
        "required": ["name", "email", "phone"]
    }

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ProviderStrategy(contact_info_schema)
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Extract contact info from: John Doe, john@example.com, (555) 123-4567"}]
    })

    result["structured_response"]
    # {'name': 'John Doe', 'email': 'john@example.com', 'phone': '(555) 123-4567'}
    ```

제공자 네이티브 구조화된 출력은 모델 제공자가 스키마를 강제하므로 신뢰성이 높고 검증이 엄격합니다. 사용할 수 있으면 사용하세요.

!!! note

    선택한 모델에 대해 제공자가 구조화된 출력을 네이티브로 지원한다면, `response_format=ProviderStrategy(ProductReview)` 대신 `response_format=ProductReview`라고 써도 기능적으로 같습니다.

    어느 쪽이든 구조화된 출력을 지원하지 않으면 에이전트는 도구 호출 전략으로 대체합니다.

## 도구 호출 전략

네이티브 구조화된 출력을 지원하지 않는 모델에서는 LangChain이 도구 호출을 사용해 같은 결과를 얻습니다. 도구 호출을 지원하는 모든 모델(대부분의 최신 모델)에서 작동합니다.

이 전략을 사용하려면 `ToolStrategy`를 설정합니다.

```python
class ToolStrategy(Generic[SchemaT]):
    schema: type[SchemaT]
    tool_message_content: str | None
    handle_errors: Union[
        bool,
        str,
        type[Exception],
        tuple[type[Exception], ...],
        Callable[[Exception], str],
    ]
```

- `schema`(필수)

    구조화된 출력 형식을 정의하는 스키마. 다음을 지원합니다.

    - **Pydantic 모델**: 필드 검증이 있는 `BaseModel` 서브클래스. 검증된 Pydantic 인스턴스를 반환합니다.
    - **데이터클래스**: 타입 어노테이션이 있는 Python 데이터클래스. dict를 반환합니다.
    - **TypedDict**: 타입이 지정된 딕셔너리 클래스. dict를 반환합니다.
    - **JSON Schema**: JSON 스키마 명세를 담은 딕셔너리. 최상위에 `title`과 `description` 키가 있어야 합니다. dict를 반환합니다.
    - **유니언 타입**: 여러 스키마 선택지. 모델이 컨텍스트에 따라 가장 알맞은 스키마를 선택합니다.

- `tool_message_content`

    구조화된 출력이 생성될 때 반환되는 도구 메시지의 사용자 지정 콘텐츠.
    제공하지 않으면 기본적으로 구조화된 응답 데이터를 보여 주는 메시지를 사용합니다.

- `handle_errors`

    구조화된 출력의 검증 실패를 처리하는 오류 처리 전략. 기본값은 `True`입니다.

    - **`True`**: 모든 오류를 잡고 기본 오류 템플릿을 사용합니다
    - **`str`**: 모든 오류를 잡고 이 사용자 지정 메시지를 사용합니다
    - **`type[Exception]`**: 이 예외 타입만 잡고 기본 메시지를 사용합니다
    - **`tuple[type[Exception], ...]`**: 이 예외 타입들만 잡고 기본 메시지를 사용합니다
    - **`Callable[[Exception], str]`**: 오류 메시지를 반환하는 사용자 지정 함수
    - **`False`**: 재시도하지 않고 예외를 전파합니다

=== "Pydantic 모델"

    ```python
    from pydantic import BaseModel, Field
    from typing import Literal
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy

    class ProductReview(BaseModel):
        """Analysis of a product review."""
        rating: int | None = Field(description="The rating of the product", ge=1, le=5)
        sentiment: Literal["positive", "negative"] = Field(description="The sentiment of the review")
        key_points: list[str] = Field(description="The key points of the review. Lowercase, 1-3 words each.")

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(ProductReview)
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Analyze this review: 'Great product: 5 out of 5 stars. Fast shipping, but expensive'"}]
    })
    result["structured_response"]
    # ProductReview(rating=5, sentiment='positive', key_points=['fast shipping', 'expensive'])
    ```

=== "Dataclass"

    ```python
    from dataclasses import dataclass
    from typing import Literal
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy

    @dataclass
    class ProductReview:
        """Analysis of a product review."""
        rating: int | None  # The rating of the product (1-5)
        sentiment: Literal["positive", "negative"]  # The sentiment of the review
        key_points: list[str]  # The key points of the review

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(ProductReview)
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Analyze this review: 'Great product: 5 out of 5 stars. Fast shipping, but expensive'"}]
    })
    result["structured_response"]
    # ProductReview(rating=5, sentiment='positive', key_points=['fast shipping', 'expensive'])
    ```

=== "TypedDict"

    ```python
    from typing import Literal
    from typing_extensions import TypedDict
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy

    class ProductReview(TypedDict):
        """Analysis of a product review."""
        rating: int | None  # The rating of the product (1-5)
        sentiment: Literal["positive", "negative"]  # The sentiment of the review
        key_points: list[str]  # The key points of the review

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(ProductReview)
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Analyze this review: 'Great product: 5 out of 5 stars. Fast shipping, but expensive'"}]
    })
    result["structured_response"]
    # {'rating': 5, 'sentiment': 'positive', 'key_points': ['fast shipping', 'expensive']}
    ```

=== "JSON Schema"

    ```python
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy

    product_review_schema = {
        "title": "ProductReview",
        "type": "object",
        "description": "Analysis of a product review.",
        "properties": {
            "rating": {
                "type": ["integer", "null"],
                "description": "The rating of the product (1-5)",
                "minimum": 1,
                "maximum": 5
            },
            "sentiment": {
                "type": "string",
                "enum": ["positive", "negative"],
                "description": "The sentiment of the review"
            },
            "key_points": {
                "type": "array",
                "items": {"type": "string"},
                "description": "The key points of the review"
            }
        },
        "required": ["sentiment", "key_points"]
    }

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(product_review_schema)
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Analyze this review: 'Great product: 5 out of 5 stars. Fast shipping, but expensive'"}]
    })
    result["structured_response"]
    # {'rating': 5, 'sentiment': 'positive', 'key_points': ['fast shipping', 'expensive']}
    ```

=== "유니언 타입"

    ```python
    from pydantic import BaseModel, Field
    from typing import Literal, Union
    from langchain.agents import create_agent
    from langchain.agents.structured_output import ToolStrategy

    class ProductReview(BaseModel):
        """Analysis of a product review."""
        rating: int | None = Field(description="The rating of the product", ge=1, le=5)
        sentiment: Literal["positive", "negative"] = Field(description="The sentiment of the review")
        key_points: list[str] = Field(description="The key points of the review. Lowercase, 1-3 words each.")

    class CustomerComplaint(BaseModel):
        """A customer complaint about a product or service."""
        issue_type: Literal["product", "service", "shipping", "billing"] = Field(description="The type of issue")
        severity: Literal["low", "medium", "high"] = Field(description="The severity of the complaint")
        description: str = Field(description="Brief description of the complaint")

    agent = create_agent(
        model="gpt-6.1-sol",
        tools=[],
        response_format=ToolStrategy(Union[ProductReview, CustomerComplaint])
    )

    result = agent.invoke({
        "messages": [{"role": "user", "content": "Analyze this review: 'Great product: 5 out of 5 stars. Fast shipping, but expensive'"}]
    })
    result["structured_response"]
    # ProductReview(rating=5, sentiment='positive', key_points=['fast shipping', 'expensive'])
    ```

### 사용자 지정 도구 메시지 콘텐츠

`tool_message_content` 매개변수를 사용하면 구조화된 출력이 생성될 때 대화 이력에 나타나는 메시지를 사용자 지정할 수 있습니다.

```python
from pydantic import BaseModel, Field
from typing import Literal
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy

class MeetingAction(BaseModel):
    """Action items extracted from a meeting transcript."""
    task: str = Field(description="The specific task to be completed")
    assignee: str = Field(description="Person responsible for the task")
    priority: Literal["low", "medium", "high"] = Field(description="Priority level")

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    response_format=ToolStrategy(
        schema=MeetingAction,
        tool_message_content="Action item captured and added to meeting notes!"
    )
)

agent.invoke({
    "messages": [{"role": "user", "content": "From our meeting: Sarah needs to update the project timeline as soon as possible"}]
})
```

```
================================ Human Message =================================

From our meeting: Sarah needs to update the project timeline as soon as possible
================================== Ai Message ==================================
Tool Calls:
  MeetingAction (call_1)
 Call ID: call_1
  Args:
    task: Update the project timeline
    assignee: Sarah
    priority: high
================================= Tool Message =================================
Name: MeetingAction

Action item captured and added to meeting notes!
```

`tool_message_content`가 없으면 최종 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)는 다음과 같습니다.

```
================================= Tool Message =================================
Name: MeetingAction

Returning structured response: {'task': 'update the project timeline', 'assignee': 'Sarah', 'priority': 'high'}
```

### 오류 처리

모델은 도구 호출로 구조화된 출력을 생성할 때 실수할 수 있습니다. LangChain은 이런 오류를 자동으로 처리하는 지능적인 재시도 메커니즘을 제공합니다.

#### 여러 구조화된 출력 오류

모델이 구조화된 출력 도구를 잘못해서 여러 개 호출하면, 에이전트는 [`ToolMessage`](https://reference.langchain.com/python/langchain-core/messages/tool/ToolMessage)로 오류 피드백을 제공하고 모델에 재시도를 요청합니다.

```python
from pydantic import BaseModel, Field
from typing import Union
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy

class ContactInfo(BaseModel):
    name: str = Field(description="Person's name")
    email: str = Field(description="Email address")

class EventDetails(BaseModel):
    event_name: str = Field(description="Name of the event")
    date: str = Field(description="Event date")

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    response_format=ToolStrategy(Union[ContactInfo, EventDetails])  # Default: handle_errors=True
)

agent.invoke({
    "messages": [{"role": "user", "content": "Extract info: John Doe (john@email.com) is organizing Tech Conference on March 15th"}]
})
```

```
================================ Human Message =================================

Extract info: John Doe (john@email.com) is organizing Tech Conference on March 15th
None
================================== Ai Message ==================================
Tool Calls:
  ContactInfo (call_1)
 Call ID: call_1
  Args:
    name: John Doe
    email: john@email.com
  EventDetails (call_2)
 Call ID: call_2
  Args:
    event_name: Tech Conference
    date: March 15th
================================= Tool Message =================================
Name: ContactInfo

Error: Model incorrectly returned multiple structured responses (ContactInfo, EventDetails) when only one is expected.
 Please fix your mistakes.
================================= Tool Message =================================
Name: EventDetails

Error: Model incorrectly returned multiple structured responses (ContactInfo, EventDetails) when only one is expected.
 Please fix your mistakes.
================================== Ai Message ==================================
Tool Calls:
  ContactInfo (call_3)
 Call ID: call_3
  Args:
    name: John Doe
    email: john@email.com
================================= Tool Message =================================
Name: ContactInfo

Returning structured response: {'name': 'John Doe', 'email': 'john@email.com'}
```

#### 스키마 검증 오류

구조화된 출력이 예상 스키마와 일치하지 않으면 에이전트가 구체적인 오류 피드백을 제공합니다.

```python
from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy

class ProductRating(BaseModel):
    rating: int | None = Field(description="Rating from 1-5", ge=1, le=5)
    comment: str = Field(description="Review comment")

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    response_format=ToolStrategy(ProductRating),  # Default: handle_errors=True
    system_prompt="You are a helpful assistant that parses product reviews. Do not make any field or value up."
)

agent.invoke({
    "messages": [{"role": "user", "content": "Parse this: Amazing product, 10/10!"}]
})
```

```
================================ Human Message =================================

Parse this: Amazing product, 10/10!
================================== Ai Message ==================================
Tool Calls:
  ProductRating (call_1)
 Call ID: call_1
  Args:
    rating: 10
    comment: Amazing product
================================= Tool Message =================================
Name: ProductRating

Error: Failed to parse structured output for tool 'ProductRating': 1 validation error for ProductRating.rating
  Input should be less than or equal to 5 [type=less_than_equal, input_value=10, input_type=int].
 Please fix your mistakes.
================================== Ai Message ==================================
Tool Calls:
  ProductRating (call_2)
 Call ID: call_2
  Args:
    rating: 5
    comment: Amazing product
================================= Tool Message =================================
Name: ProductRating

Returning structured response: {'rating': 5, 'comment': 'Amazing product'}
```

#### 오류 처리 전략

`handle_errors` 매개변수를 사용해 오류 처리 방식을 사용자 지정할 수 있습니다.

**사용자 지정 오류 메시지:**

```python
ToolStrategy(
    schema=ProductRating,
    handle_errors="Please provide a valid rating between 1-5 and include a comment."
)
```

`handle_errors`가 문자열이면 에이전트는 *항상* 고정된 도구 메시지로 모델에 재시도를 요청합니다.

```
================================= Tool Message =================================
Name: ProductRating

Please provide a valid rating between 1-5 and include a comment.
```

**특정 예외만 처리하기:**

```python
ToolStrategy(
    schema=ProductRating,
    handle_errors=ValueError  # Only retry on ValueError, raise others
)
```

`handle_errors`가 예외 타입이면, 발생한 예외가 지정된 타입일 때만 에이전트가 (기본 오류 메시지를 사용해) 재시도합니다. 그 밖의 모든 경우에는 예외가 발생합니다.

**여러 예외 타입 처리하기:**

```python
ToolStrategy(
    schema=ProductRating,
    handle_errors=(ValueError, TypeError)  # Retry on ValueError and TypeError
)
```

`handle_errors`가 예외의 튜플이면, 발생한 예외가 지정된 타입 중 하나일 때만 에이전트가 (기본 오류 메시지를 사용해) 재시도합니다. 그 밖의 모든 경우에는 예외가 발생합니다.

**사용자 지정 오류 처리 함수:**

```python

from langchain.agents.structured_output import StructuredOutputValidationError
from langchain.agents.structured_output import MultipleStructuredOutputsError

def custom_error_handler(error: Exception) -> str:
    if isinstance(error, StructuredOutputValidationError):
        return "There was an issue with the format. Try again."
    elif isinstance(error, MultipleStructuredOutputsError):
        return "Multiple structured outputs were returned. Pick the most relevant one."
    else:
        return f"Error: {str(error)}"

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[],
    response_format=ToolStrategy(
                        schema=Union[ContactInfo, EventDetails],
                        handle_errors=custom_error_handler
                    )  # Default: handle_errors=True
)

result = agent.invoke({
    "messages": [{"role": "user", "content": "Extract info: John Doe (john@email.com) is organizing Tech Conference on March 15th"}]
})

for msg in result['messages']:
    # If message is actually a ToolMessage object (not a dict), check its class name
    if type(msg).__name__ == "ToolMessage":
        print(msg.content)
    # If message is a dictionary or you want a fallback
    elif isinstance(msg, dict) and msg.get('tool_call_id'):
        print(msg['content'])

```

`StructuredOutputValidationError`가 발생하면 다음과 같습니다.

```
================================= Tool Message =================================
Name: ToolStrategy

There was an issue with the format. Try again.
```

`MultipleStructuredOutputsError`가 발생하면 다음과 같습니다.

```
================================= Tool Message =================================
Name: ToolStrategy

Multiple structured outputs were returned. Pick the most relevant one.
```

그 밖의 오류가 발생하면 다음과 같습니다.

```
================================= Tool Message =================================
Name: ToolStrategy

Error: <error message>
```

**오류 처리 없음:**

```python
response_format = ToolStrategy(
    schema=ProductRating,
    handle_errors=False  # All errors raised
)
```

#### 모델 거부

모델이 거부하면 구조화된 출력을 반환하지 않습니다. `ProviderStrategy`에서는 에이전트가 `StructuredOutputValidationError`를 발생시킵니다. `ToolStrategy`에서는 에이전트가 `structured_response` 없이 끝납니다. 어느 전략에서든 [`ModelRefusalError`](https://reference.langchain.com/python/langchain-core/exceptions/ModelRefusalError)를 발생시키려면 [`ModelRefusalMiddleware`](https://reference.langchain.com/python/langchain/agents/middleware/model_refusal/ModelRefusalMiddleware)를 추가하세요.

```python
from langchain.agents import create_agent
from langchain.agents.middleware import ModelRefusalMiddleware

agent = create_agent(
    model="claude-sonnet-5-5",
    response_format=ProductRating,
    middleware=[ModelRefusalMiddleware()],
)
```

`ModelRefusalMiddleware`에는 `langchain>=1.4.9`가 필요합니다. 대응 방법은 [거부 처리하기](middleware/built-in.md#handle-a-refusal)를 참고하세요.

## 체인에서 파싱 오류 처리하기

`handle_errors` 재시도를 포함한 위 전략들은 [`create_agent`](https://reference.langchain.com/python/langchain/agents/factory/create_agent)로 만든 에이전트에 적용됩니다. 파이프 연산자로 구성한 체인(예: `prompt | model | parser`)에는 출력 파싱 실패에 대한 내장 재시도 메커니즘이 없습니다. 체인에서 형식이 잘못된 모델 출력을 처리하려면 다음 접근법 중 하나를 사용하세요.

- **모델 수준의 구조화된 출력**: [`with_structured_output`](https://reference.langchain.com/python/langchain-core/language_models/chat_models/BaseChatModel/with_structured_output)으로 모델에 스키마를 바인딩합니다. 제공자가 네이티브 구조화된 출력을 지원하면 스키마를 강제해 대부분의 파싱 실패를 막습니다. [모델 - 구조화된 출력](models.md#structured-output)을 참고하세요. 모델이 지원하면 이 접근법을 사용하세요.
- **모델로 잘못된 형식의 출력 고치기**: [`langchain-classic`](https://pypi.org/project/langchain-classic)의 `OutputFixingParser`로 출력 파서를 감쌉니다. 파싱에 실패하면 래퍼가 형식이 잘못된 출력, 파서의 형식 지시, 오류 메시지를 모델에 보내고 수정된 응답을 파싱합니다.

!!! note

    `OutputFixingParser`에는 `langchain-classic` 패키지가 필요합니다. v1 이전에는 `langchain.output_parsers.OutputFixingParser`로 사용할 수 있었습니다.

```python
from langchain.chat_models import init_chat_model
from langchain_classic.output_parsers import OutputFixingParser
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

class ProductReview(BaseModel):
    """Analysis of a product review."""

    rating: int = Field(description="The rating of the product (1-5)", ge=1, le=5)
    sentiment: str = Field(description="The sentiment of the review")

model = init_chat_model("gpt-5.4")

base_parser = PydanticOutputParser(pydantic_object=ProductReview)
fixing_parser = OutputFixingParser.from_llm(
    parser=base_parser,
    llm=model,
    max_retries=3,
)

prompt = ChatPromptTemplate.from_messages([
    ("system", "Analyze the product review.\n{format_instructions}"),
    ("user", "{review}"),
]).partial(format_instructions=base_parser.get_format_instructions())

chain = prompt | model | fixing_parser

result = chain.invoke({"review": "Great product, 5 stars! Fast shipping, but expensive."})
# ProductReview(rating=5, sentiment='positive')
```

감싼 파서는 처음 파싱이 실패할 때만 수정 모델을 호출하므로, 형식이 올바른 출력에는 추가 모델 호출이 발생하지 않습니다. `max_retries`는 원래의 `OutputParserException`이 발생하기 전까지 수정을 시도하는 횟수를 제어합니다. 동기(`invoke`)와 비동기(`ainvoke`) 실행을 모두 지원합니다.

`OutputFixingParser`는 형식이 잘못된 완성 결과, 파서의 형식 지시, 오류를 보냅니다. 원래 프롬프트는 포함하지 않습니다. 출력을 고치는 데 원래 프롬프트의 컨텍스트가 필요하면 `langchain-classic`의 `RetryOutputParser`를 대신 사용하세요. 이 파서는 `parse`가 아니라 `parse_with_prompt(completion, prompt_value)` 메서드로 호출하므로 체인의 마지막 단계로 직접 파이프할 수 없습니다.
