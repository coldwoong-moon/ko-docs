<!-- 원문: https://docs.langchain.com/langsmith/mask-inputs-outputs | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스에 민감한 데이터가 기록되지 않게 하기

LangSmith 트레이스를 사용할 때 개인정보를 보호하고 보안 요구 사항을 준수하려면 민감한 정보가 기록되지 않도록 해야 할 수 있습니다. LangSmith는 데이터가 백엔드로 전송되기 전에 보호하는 여러 방법을 제공합니다.

- 환경 변수나 [Client](https://reference.langchain.com/python/langsmith/client/Client) 설정으로 [입력과 출력 완전히 숨기기](#hide-inputs-and-outputs).
- [메타데이터를 숨겨](#hide-metadata) 실행 메타데이터를 제거하거나 변환하기.
- 정규식 패턴이나 익명화 라이브러리로 [규칙 기반 마스킹을 적용](#rule-based-masking-of-inputs-and-outputs)해 민감한 정보를 선택적으로 가리기.
- API 키, 토큰, 자격 증명을 위한 바로 사용할 수 있는 정규식 패턴이 있는 SDK 익명화기로 [트레이스에서 비밀 값 가리기](redact-secrets.md).
- 함수 수준 사용자 지정으로 [개별 함수의 입력과 출력 처리하기](#processing-inputs-and-outputs-for-a-single-function).
- 고급 PII 탐지를 위해 Microsoft Presidio, Amazon Comprehend 같은 [서드파티 익명화 도구 사용하기](#examples).
- [실행 작업을 일괄 처리](#batch-processing-for-high-throughput-masking)해 비용이 큰 마스킹 로직을 여러 실행에 한꺼번에 적용하고 실행당 오버헤드 줄이기. LangSmith는 백그라운드 스레드에서 실행을 처리하므로 애플리케이션을 차단하지 않습니다.
- `tracing_context`로 [요청별로 입력과 출력을 가려](conditional-tracing.md#conditionally-redact-inputs-and-outputs) 다른 트레이스는 그대로 두고 특정 호출(예: 테넌트나 기능 플래그 기준)의 데이터만 마스킹하기.

!!! note

    규정 준수나 개인정보 보호 요구 사항 때문에 특정 작업을 아예 추적하면 안 된다면(예: 데이터를 보존하지 않는 정책이 있는 고객), 데이터를 마스킹하는 대신 [조건부 추적](conditional-tracing.md)을 사용해 특정 요청의 추적을 선택적으로 끄는 것을 고려하세요.

!!! tip

    [`langchain-agent-tracing`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-tracing) 스킬은 코딩 에이전트가 트레이스에 민감한 데이터를 남기지 않도록 도와줍니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 입력과 출력 숨기기

트레이스의 입력과 출력을 완전히 숨기려면 애플리케이션을 실행할 때 다음 환경 변수를 설정합니다.

```bash
LANGSMITH_HIDE_INPUTS=true
LANGSMITH_HIDE_OUTPUTS=true
```

이 설정은 LangSmith SDK(Python과 TypeScript)와 LangChain 모두에서 동작합니다.

특정 [Client](https://reference.langchain.com/python/langsmith/client/Client) 인스턴스에 대해 이 동작을 사용자 지정하고 재정의할 수도 있습니다. [Client](https://reference.langchain.com/python/langsmith/client/Client) 객체에 `hide_inputs`와 `hide_outputs` 매개변수(TypeScript에서는 `hideInputs`와 `hideOutputs`)를 설정하면 됩니다.

다음 예제는 `hide_inputs`와 `hide_outputs` 모두에 대해 빈 객체를 반환하지만, 필요에 맞게 사용자 지정할 수 있습니다.

=== "Python"

    ```python
    import openai
    from langsmith import Client
    from langsmith.wrappers import wrap_openai

    openai_client = wrap_openai(openai.Client())
    langsmith_client = Client(
        hide_inputs=lambda inputs: {}, hide_outputs=lambda outputs: {}
    )

    # The trace produced will have its metadata present, but the inputs will be hidden
    openai_client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Hello!"},
        ],
        langsmith_extra={"client": langsmith_client},
    )

    # The trace produced will not have hidden inputs and outputs
    openai_client.chat.completions.create(
        model="gpt-5.4-mini",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Hello!"},
        ],
    )
    ```

## 메타데이터 숨기기

`hide_metadata` 매개변수를 사용하면 LangSmith Python SDK로 추적할 때 실행 메타데이터를 숨기거나 변환할지 제어할 수 있습니다. 메타데이터는 실행을 만들 때 `extra` 매개변수로 전달됩니다(예: `extra={"metadata": {...}}`). `hide_metadata`는 민감한 정보를 제거하거나, 개인정보 보호 요구 사항을 준수하거나, LangSmith로 보내는 데이터 양을 줄일 때 유용합니다. 메타데이터 숨기기는 두 가지 방법으로 설정할 수 있습니다.

- SDK 사용:

    ```python
    from langsmith import Client

    client = Client(hide_metadata=True)
    ```

- 환경 변수 사용:

    ```bash
    export LANGSMITH_HIDE_METADATA=true
    ```

`hide_metadata` 매개변수는 세 가지 종류의 값을 받습니다.

- `True`: 모든 메타데이터를 완전히 제거합니다(빈 딕셔너리를 전송).
- `False` 또는 `None`: 메타데이터를 그대로 유지합니다(기본 동작).
- `Callable`: 메타데이터 딕셔너리를 변환하는 사용자 지정 함수입니다.

이 매개변수를 설정하면 `@traceable` 데코레이터나 LangChain 통합으로 만든 실행을 포함해 [Client](https://reference.langchain.com/python/langsmith/client/Client)가 만들거나 업데이트하는 모든 실행의 `extra` 매개변수 안 `metadata` 필드에 영향을 줍니다.

### 모든 메타데이터 숨기기

LangSmith로 보내는 실행에서 모든 메타데이터를 완전히 제거하려면 `hide_metadata=True`를 설정합니다.

```python
from langsmith import Client

# Hide all metadata completely
client = Client(hide_metadata=True)

# Now when you create runs, metadata will be empty
client.create_run(
    "my_run",
    inputs={"question": "What is 2+2?"},
    run_type="llm",
    extra={"metadata": {"user_id": "123", "session": "abc"}}
)
# The metadata sent to LangSmith will be {} instead of the provided metadata
```

### 사용자 지정 변환

콜러블 함수를 사용하면 메타데이터를 LangSmith로 보내기 전에 선택적으로 필터링하거나, 가리거나, 수정할 수 있습니다.

```python
# Remove sensitive keys
def hide_sensitive_metadata(metadata: dict) -> dict:
    return {k: v for k, v in metadata.items() if not k.startswith("_private")}

client = Client(hide_metadata=hide_sensitive_metadata)

# Redact specific values
def redact_emails(metadata: dict) -> dict:
    import re
    result = {}
    for k, v in metadata.items():
        if isinstance(v, str) and "@" in v:
            result[k] = "[REDACTED_EMAIL]"
        else:
            result[k] = v
    return result

client = Client(hide_metadata=redact_emails)

# Add transformation marker
def add_marker(metadata: dict) -> dict:
    return {**metadata, "transformed": True}

client = Client(hide_metadata=add_marker)
```

## 입력과 출력의 규칙 기반 마스킹

!!! info

    이 기능은 다음 LangSmith SDK 버전에서 사용할 수 있습니다.

    * Python: 0.1.81 이상
    * TypeScript: 0.1.33 이상

입력과 출력의 특정 데이터를 마스킹하려면 `create_anonymizer` / `createAnonymizer` 함수를 사용하고, 새로 만든 익명화기를 [Client](https://reference.langchain.com/python/langsmith/client/Client)를 인스턴스화할 때 전달합니다. 익명화기는 정규식 패턴과 대체 값의 리스트로 만들거나, 문자열 값을 받아 반환하는 함수로 만들 수 있습니다.

!!! tip

    API 키, 토큰 및 기타 자격 증명을 가리려면 [트레이스에서 비밀 값 가리기](redact-secrets.md)에서 바로 사용할 수 있는 정규식 패턴과 레시피를 참고하세요.

`LANGSMITH_HIDE_INPUTS = true`이면 입력에 대해 익명화기를 건너뜁니다. `LANGSMITH_HIDE_OUTPUTS = true`이면 출력에도 똑같이 적용됩니다.

하지만 입력이나 출력이 [Client](https://reference.langchain.com/python/langsmith/client/Client)로 전송될 예정이라면 `anonymizer` 메서드가 `hide_inputs`와 `hide_outputs`에 있는 함수보다 우선합니다. 기본적으로 `create_anonymizer`는 최대 10단계의 중첩까지만 살펴보며, `max_depth` 매개변수로 설정할 수 있습니다.

=== "Python"

    ```python
    from langsmith.anonymizer import create_anonymizer
    from langsmith import Client, traceable
    import re

    # create anonymizer from list of regex patterns and replacement values
    anonymizer = create_anonymizer([
        { "pattern": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}", "replace": "<email-address>" },
        { "pattern": r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}", "replace": "<UUID>" }
    ])

    # or create anonymizer from a function
    email_pattern = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}")
    uuid_pattern = re.compile(r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}")
    anonymizer = create_anonymizer(
        lambda text: email_pattern.sub("<email-address>", uuid_pattern.sub("<UUID>", text))
    )

    client = Client(anonymizer=anonymizer)

    @traceable(client=client)
    def main(inputs: dict) -> dict:
        ...
    ```

익명화기는 처리하기 전에 페이로드를 JSON으로 직렬화하므로, 복잡한 정규식이나 큰 페이로드에서 익명화기를 사용하면 성능이 떨어질 수 있다는 점에 유의하세요.

!!! note

    `anonymizer` API의 성능 개선이 로드맵에 있습니다! 성능 문제가 발생하면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

![입력과 출력 숨기기](../../langsmith/img/hide-inputs-outputs.png.webp)

이전 버전의 LangSmith SDK에서는 `hide_inputs`와 `hide_outputs` 매개변수를 사용해 같은 효과를 얻을 수 있습니다. 이 매개변수를 사용하면 입력과 출력을 더 효율적으로 처리할 수도 있습니다.

=== "Python"

    ```python
    import re
    from langsmith import Client, traceable

    # Define the regex patterns for email addresses and UUIDs
    EMAIL_REGEX = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}"
    UUID_REGEX = r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"

    def replace_sensitive_data(data, depth=10):
        if depth == 0:
            return data
        if isinstance(data, dict):
            return {k: replace_sensitive_data(v, depth-1) for k, v in data.items()}
        elif isinstance(data, list):
            return [replace_sensitive_data(item, depth-1) for item in data]
        elif isinstance(data, str):
            data = re.sub(EMAIL_REGEX, "<email-address>", data)
            data = re.sub(UUID_REGEX, "<UUID>", data)
            return data
        else:
            return data

    client = Client(
        hide_inputs=lambda inputs: replace_sensitive_data(inputs),
        hide_outputs=lambda outputs: replace_sensitive_data(outputs)
    )

    inputs = {"role": "user", "content": "Hello! My email is user@example.com and my ID is 123e4567-e89b-12d3-a456-426614174000."}
    outputs = {"role": "assistant", "content": "Hi! I've noted your email as user@example.com and your ID as 123e4567-e89b-12d3-a456-426614174000."}

    @traceable(client=client)
    def child(inputs: dict) -> dict:
        return outputs

    @traceable(client=client)
    def parent(inputs: dict) -> dict:
        child_outputs = child(inputs)
        return child_outputs

    parent(inputs)
    ```

## 단일 함수의 입력과 출력 처리하기

!!! info

    `process_outputs` 매개변수는 Python용 LangSmith SDK 0.1.98 이상에서 사용할 수 있습니다.

[Client](https://reference.langchain.com/python/langsmith/client/Client) 수준의 입력 및 출력 처리 외에도, LangSmith는 `@traceable` 데코레이터의 `process_inputs`와 `process_outputs` 매개변수로 함수 수준 처리를 제공합니다.

이 매개변수는 특정 함수의 입력과 출력이 LangSmith에 기록되기 전에 변환하는 함수를 받습니다. 페이로드 크기를 줄이거나, 민감한 정보를 제거하거나, 특정 함수에서 객체가 LangSmith에 직렬화되고 표현되는 방식을 사용자 지정할 때 유용합니다.

다음은 `process_inputs`와 `process_outputs`를 사용하는 예입니다.

```python
from langsmith import traceable

def process_inputs(inputs: dict) -> dict:
    # inputs is a dictionary where keys are argument names and values are the provided arguments
    # Return a new dictionary with processed inputs
    return {
        "processed_key": inputs.get("my_cool_key", "default"),
        "length": len(inputs.get("my_cool_key", ""))
    }

def process_outputs(output: Any) -> dict:
    # output is the direct return value of the function
    # Transform the output into a dictionary
    # In this case, "output" will be an integer
    return {"processed_output": str(output)}

@traceable(process_inputs=process_inputs, process_outputs=process_outputs)
def my_function(my_cool_key: str) -> int:
    # Function implementation
    return len(my_cool_key)

result = my_function("example")
```

이 예제에서 `process_inputs`는 처리된 입력 데이터로 새 딕셔너리를 만들고, `process_outputs`는 LangSmith에 기록하기 전에 출력을 특정 형식으로 변환합니다.

!!! warning

    처리 함수에서 원본 객체를 변경하지 않는 것이 좋습니다. 대신 처리된 데이터로 새 객체를 만들어 반환하세요.

비동기 함수에서도 사용법은 비슷합니다.

```python
@traceable(process_inputs=process_inputs, process_outputs=process_outputs)
async def async_function(key: str) -> int:
    # Async implementation
    return len(key)
```

둘 다 정의되어 있으면 이 함수 수준 처리기가 [Client](https://reference.langchain.com/python/langsmith/client/Client) 수준 처리기(`hide_inputs`와 `hide_outputs`)보다 우선합니다.

## 예제

규칙 기반 마스킹을 다양한 익명화 도구와 결합해 입력과 출력에서 민감한 정보를 제거할 수 있습니다. 다음 예제에서는 정규식, Microsoft Presidio, Amazon Comprehend를 다룹니다.

### 정규식

!!! info

    아래 구현은 완전하지 않으며 일부 형식이나 예외적인 경우를 놓칠 수 있습니다. 프로덕션에서 사용하기 전에 모든 구현을 철저히 테스트하세요.

정규식을 사용해 입력과 출력을 LangSmith로 보내기 전에 마스킹할 수 있습니다. 아래 구현은 이메일 주소, 전화번호, 전체 이름, 신용카드 번호, SSN을 마스킹합니다.

```python
import re
import openai
from langsmith import Client
from langsmith.wrappers import wrap_openai

# Define regex patterns for various PII
SSN_PATTERN = re.compile(r'\b\d{3}-\d{2}-\d{4}\b')
CREDIT_CARD_PATTERN = re.compile(r'\b(?:\d[ -]*?){13,16}\b')
EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
PHONE_PATTERN = re.compile(r'\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b')
FULL_NAME_PATTERN = re.compile(r'\b([A-Z][a-z]*\s[A-Z][a-z]*)\b')

def regex_anonymize(text):
    """
    Anonymize sensitive information in the text using regex patterns.
    Args:
        text (str): The input text to be anonymized.
    Returns:
        str: The anonymized text.
    """
    # Replace sensitive information with placeholders
    text = SSN_PATTERN.sub('[REDACTED SSN]', text)
    text = CREDIT_CARD_PATTERN.sub('[REDACTED CREDIT CARD]', text)
    text = EMAIL_PATTERN.sub('[REDACTED EMAIL]', text)
    text = PHONE_PATTERN.sub('[REDACTED PHONE]', text)
    text = FULL_NAME_PATTERN.sub('[REDACTED NAME]', text)
    return text

def recursive_anonymize(data, depth=10):
    """
    Recursively traverse the data structure and anonymize sensitive information.
    Args:
        data (any): The input data to be anonymized.
        depth (int): The current recursion depth to prevent excessive recursion.
    Returns:
        any: The anonymized data.
    """
    if depth == 0:
        return data
    if isinstance(data, dict):
        anonymized_dict = {}
        for k, v in data.items():
            anonymized_value = recursive_anonymize(v, depth - 1)
            anonymized_dict[k] = anonymized_value
        return anonymized_dict
    elif isinstance(data, list):
        anonymized_list = []
        for item in data:
            anonymized_item = recursive_anonymize(item, depth - 1)
            anonymized_list.append(anonymized_item)
        return anonymized_list
    elif isinstance(data, str):
        anonymized_data = regex_anonymize(data)
        return anonymized_data
    else:
        return data

openai_client = wrap_openai(openai.Client())

# Initialize the LangSmith Client with the anonymization functions
langsmith_client = Client(
    hide_inputs=recursive_anonymize, hide_outputs=recursive_anonymize
)

# The trace produced will have its metadata present, but the inputs and outputs will be anonymized
response_with_anonymization = openai_client.chat.completions.create(
    model="gpt-5.4-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "My name is John Doe, my SSN is 123-45-6789, my credit card number is 4111 1111 1111 1111, my email is john.doe@example.com, and my phone number is (123) 456-7890."},
    ],
    langsmith_extra={"client": langsmith_client},
)

# The trace produced will not have anonymized inputs and outputs
response_without_anonymization = openai_client.chat.completions.create(
    model="gpt-5.4-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "My name is John Doe, my SSN is 123-45-6789, my credit card number is 4111 1111 1111 1111, my email is john.doe@example.com, and my phone number is (123) 456-7890."},
    ],
)
```

익명화된 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화된 실행](../../langsmith/img/regex-anonymized.png.webp)

익명화되지 않은 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화되지 않은 실행](../../langsmith/img/regex-not-anonymized.png.webp)

### Microsoft Presidio

!!! info

    아래 구현은 사용자와 LLM이 주고받는 메시지의 민감한 정보를 익명화하는 일반적인 예입니다. 완전하지 않으며 모든 경우를 고려하지는 않습니다. 프로덕션에서 사용하기 전에 모든 구현을 철저히 테스트하세요.

Microsoft Presidio는 데이터 보호 및 비식별화 SDK입니다. 아래 구현은 Presidio를 사용해 입력과 출력을 LangSmith로 보내기 전에 익명화합니다. 최신 정보는 Presidio의 [공식 문서](https://microsoft.github.io/presidio/)를 참고하세요.

Presidio와 spaCy 모델을 사용하려면 다음을 설치합니다.

=== "pip"

    ```bash
    pip install presidio-analyzer
    pip install presidio-anonymizer
    python -m spacy download en_core_web_lg
    ```

=== "uv"

    ```bash
    uv add presidio-analyzer
    uv add presidio-anonymizer
    python -m spacy download en_core_web_lg
    ```

OpenAI도 설치합니다.

=== "pip"

    ```bash
    pip install openai
    ```

=== "uv"

    ```bash
    uv add openai
    ```

```python
import openai
from langsmith import Client
from langsmith.wrappers import wrap_openai
from presidio_anonymizer import AnonymizerEngine
from presidio_analyzer import AnalyzerEngine

anonymizer = AnonymizerEngine()
analyzer = AnalyzerEngine()

def presidio_anonymize(data):
    """
    Anonymize sensitive information sent by the user or returned by the model.
    Args:
        data (any): The data to be anonymized.
    Returns:
        any: The anonymized data.
    """
    message_list = (
        data.get('messages') or [data.get('choices', [{}])[0].get('message')]
    )
    if not message_list or not all(isinstance(msg, dict) and msg for msg in message_list):
        return data

    for message in message_list:
        content = message.get('content', '')
        if not content.strip():
            print("Empty content detected. Skipping anonymization.")
            continue

        results = analyzer.analyze(
            text=content,
            entities=["PERSON", "PHONE_NUMBER", "EMAIL_ADDRESS", "US_SSN"],
            language='en'
        )
        anonymized_result = anonymizer.anonymize(
            text=content,
            analyzer_results=results
        )
        message['content'] = anonymized_result.text

    return data

openai_client = wrap_openai(openai.Client())

# initialize the langsmith Client with the anonymization functions
langsmith_client = Client(
  hide_inputs=presidio_anonymize, hide_outputs=presidio_anonymize
)

# The trace produced will have its metadata present, but the inputs and outputs will be anonymized
response_with_anonymization = openai_client.chat.completions.create(
  model="gpt-5.4-mini",
  messages=[
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "My name is Slim Shady, call me at 313-666-7440 or email me at real.slim.shady@gmail.com"},
  ],
  langsmith_extra={"client": langsmith_client},
)

# The trace produced will not have anonymized inputs and outputs
response_without_anonymization = openai_client.chat.completions.create(
  model="gpt-5.4-mini",
  messages=[
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "My name is Slim Shady, call me at 313-666-7440 or email me at real.slim.shady@gmail.com"},
  ],
)
```

익명화된 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화된 실행](../../langsmith/img/presidio-anonymized.png.webp)

익명화되지 않은 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화되지 않은 실행](../../langsmith/img/presidio-not-anonymized.png.webp)

### Amazon Comprehend

!!! info

    아래 구현은 Amazon Comprehend로 민감한 정보를 익명화하는 일반적인 예입니다. 완전하지 않으며 모든 실행 형태나 콘텐츠 타입을 고려하지는 않습니다. 프로덕션에서 사용하기 전에 모든 구현을 철저히 테스트하세요.

Comprehend는 개인 식별 정보를 탐지할 수 있는 자연어 처리 서비스입니다. 아래 구현은 Comprehend의 [`DetectPiiEntities`](https://docs.aws.amazon.com/comprehend/latest/APIReference/API_DetectPiiEntities.html) API를 사용해 입력과 출력을 LangSmith로 보내기 전에 익명화합니다.

!!! warning

    Amazon Comprehend는 일괄 처리용 PII 엔드포인트를 제공하지 **않습니다**. `detect_pii_entities`는 호출마다 문서 하나를 처리하고, `batch_detect_entities`는 일반 엔터티(사람, 장소, 조직)를 탐지하며 PII 전용 API가 아닙니다. 많은 문서를 처리하려면 `detect_pii_entities`를 반복문에서 호출하거나(아래 참고), S3의 문서에 비동기 [`start_pii_entities_detection_job`](https://docs.aws.amazon.com/comprehend/latest/APIReference/API_StartPiiEntitiesDetectionJob.html)을 사용하세요.

Comprehend를 사용하려면 [boto3](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/quickstart.html)를 설치합니다.

=== "pip"

    ```bash
    pip install boto3
    ```

=== "uv"

    ```bash
    uv add boto3
    ```

OpenAI도 설치합니다.

=== "pip"

    ```bash
    pip install openai
    ```

=== "uv"

    ```bash
    uv add openai
    ```

AWS에서 자격 증명을 설정하고 AWS CLI로 인증해야 합니다. [AWS Comprehend 설정 안내](https://docs.aws.amazon.com/comprehend/latest/dg/setting-up.html)를 따르세요.

아래 예제는 입력/출력 페이로드 전체를 재귀적으로 순회하며 모든 문자열을 Comprehend로 처리합니다. (`data["messages"]`나 `data["choices"][0]["message"]`만 검사하는 대신) 페이로드를 순회하면 채팅 완성 형태의 실행뿐 아니라 모든 형태의 스팬에서 PII를 제거할 수 있습니다.

```python
import openai
import boto3
from langsmith import Client
from langsmith.wrappers import wrap_openai

comprehend = boto3.client("comprehend", region_name="us-east-1")

# Skip strings shorter than this — Comprehend rarely finds PII in them
# and skipping reduces API calls significantly.
MIN_LENGTH_FOR_DETECTION = 3
# Comprehend's per-call text limit is 100 KB of UTF-8.
MAX_BYTES_PER_CALL = 100_000

def redact_pii_entities(text: str, entities: list) -> str:
    """Replace each detected entity with `[TYPE]`, working back-to-front to preserve offsets."""
    for entity in sorted(entities, key=lambda e: e["BeginOffset"], reverse=True):
        begin, end = entity["BeginOffset"], entity["EndOffset"]
        text = text[:begin] + f"[{entity['Type']}]" + text[end:]
    return text

def detect_and_redact(text: str) -> str:
    """Detect PII in `text` with Comprehend and return the redacted version."""
    if not text or len(text) < MIN_LENGTH_FOR_DETECTION:
        return text
    if len(text.encode("utf-8")) > MAX_BYTES_PER_CALL:
        # Skip oversized strings — chunk them yourself if you need to redact them.
        return text
    try:
        response = comprehend.detect_pii_entities(Text=text, LanguageCode="en")
    except Exception as e:
        print(f"Comprehend error: {e}")
        return text
    entities = response.get("Entities", [])
    return redact_pii_entities(text, entities) if entities else text

def comprehend_anonymize(data, depth: int = 10):
    """
    Recursively walk a payload and redact PII in every string we find.
    This works on arbitrary run shapes — chat messages, tool inputs/outputs,
    retrieval results, custom run types, etc.
    """
    if depth == 0:
        return data
    if isinstance(data, dict):
        return {k: comprehend_anonymize(v, depth - 1) for k, v in data.items()}
    if isinstance(data, list):
        return [comprehend_anonymize(item, depth - 1) for item in data]
    if isinstance(data, str):
        return detect_and_redact(data)
    return data

openai_client = wrap_openai(openai.Client())

# initialize the langsmith Client with the anonymization functions
langsmith_client = Client(
    hide_inputs=comprehend_anonymize, hide_outputs=comprehend_anonymize
)

# The trace produced will have its metadata present, but the inputs and outputs will be anonymized
response_with_anonymization = openai_client.chat.completions.create(
    model="gpt-5.4-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "My name is Slim Shady, call me at 313-666-7440 or email me at real.slim.shady@gmail.com"},
    ],
    langsmith_extra={"client": langsmith_client},
)

# The trace produced will not have anonymized inputs and outputs
response_without_anonymization = openai_client.chat.completions.create(
    model="gpt-5.4-mini",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "My name is Slim Shady, call me at 313-666-7440 or email me at real.slim.shady@gmail.com"},
    ],
)
```

!!! note

    `comprehend_anonymize`는 만나는 문자열마다 Comprehend API를 한 번씩 호출하므로, 처리량이 많은 트레이스에서는 속도 제한에 걸릴 수 있습니다. 처리량을 높이려면 [아래의 일괄 처리 방법](#batch-processing-for-high-throughput-masking)을 사용하거나, [`contains_pii_entities`](https://docs.aws.amazon.com/comprehend/latest/APIReference/API_ContainsPiiEntities.html)로 미리 걸러 PII가 있을 때만 `detect_pii_entities`를 호출하세요.

익명화된 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화된 실행](../../langsmith/img/aws-comprehend-anonymized.png.webp)

익명화되지 않은 실행은 LangSmith에서 다음과 같이 보입니다. ![익명화되지 않은 실행](../../langsmith/img/aws-comprehend-not-anonymized.png.webp)

#### Comprehend와 함께 `create_anonymizer` 사용하기

LangSmith의 내장 [`create_anonymizer`](#rule-based-masking-of-inputs-and-outputs) 도우미(재귀 순회를 이미 처리하고 `langchain` 에이전트 미들웨어와 깔끔하게 통합됨)를 선호한다면, 순회 코드를 직접 작성하는 대신 Comprehend 기반 콜러블을 전달할 수 있습니다.

```python
from langsmith import Client
from langsmith.anonymizer import create_anonymizer

def comprehend_replacer(value: str, path: list) -> str:
    return detect_and_redact(value)

client = Client(anonymizer=create_anonymizer(comprehend_replacer))
```

이 방법은 위의 `comprehend_anonymize`와 같은 가림 동작을 더 적은 상용구 코드로 제공하며, 스택의 다른 곳에서도 `create_anonymizer`를 사용할 때 권장하는 방법입니다.

### 처리량이 많은 마스킹을 위한 일괄 처리

!!! info

    [`process_buffered_run_ops`](https://reference.langchain.com/python/langsmith/client/Client)는 [Python SDK에서만](https://docs.langchain.com/langsmith/smith-python-sdk) 사용할 수 있습니다.

이 페이지의 앞선 방법은 각 실행을 개별적으로 처리합니다. Presidio나 Amazon Comprehend 예제처럼 마스킹 로직에 속도 제한이 있는 API나 모델 추론이 포함되면, 실행을 하나씩 처리하는 것이 병목이 될 수 있습니다. [`process_buffered_run_ops`](https://reference.langchain.com/python/langsmith/client/Client)를 사용하면 원시 실행 딕셔너리 묶음이 직렬화되어 API로 전송되기 전에 가로챌 수 있으므로, 여러 실행에 비용을 한꺼번에 분산할 수 있습니다. LangSmith는 백그라운드 스레드에서 이 실행을 처리하므로 애플리케이션을 차단하지 않습니다.

LangSmith는 실행을 메모리 버퍼에 보관하다가 다음 중 하나에 해당하면 묶음으로 플러시합니다.

- 실행 작업이 `run_ops_buffer_size`개 쌓였을 때
- 마지막 실행이 추가된 뒤 `run_ops_buffer_timeout_ms`밀리초가 지났을 때(기본값: 5000ms)

함수는 묶음을 원시 실행 딕셔너리의 리스트로 받으며, **길이와 순서가 같고** **실행 ID가 바뀌지 않은** 리스트를 반환해야 합니다. 어느 제약이든 어기면 `ValueError`가 발생합니다.

!!! note

    `run_ops_buffer_size`는 고유한 실행 수가 아니라 개별 실행 *작업* 수를 셉니다. 추적되는 호출 하나는 보통 두 개의 작업을 만듭니다. 생성(실행이 시작될 때)과 업데이트(출력과 함께 끝날 때)입니다. 이에 맞게 버퍼 크기를 설정하세요. 예를 들어 `run_ops_buffer_size=1000`은 추적되는 호출 약 500개를 버퍼링합니다. 이 때문에 같은 실행 ID가 하나의 묶음에 두 번 나타날 수 있습니다. 한 번은 입력과 함께, 한 번은 출력과 함께 나타납니다.

!!! warning

    버퍼는 크기 제한에 도달하거나 타임아웃이 지났을 때만 자동으로 플러시됩니다. 버퍼에 있는 실행이 버려지지 않도록 프로그램이 종료되기 전에 항상 `client.flush()`를 호출하세요.

묶음의 각 실행 딕셔너리는 생성 작업(`inputs`가 있으며 실행이 시작될 때 전송)이거나 업데이트 작업(`outputs`가 있으며 끝날 때 전송)입니다. 추적되는 단일 호출에 대한 일반적인 쌍은 다음과 같습니다.

```json
# Create op — sent when the run starts
{
    "id": "018f1b2c-...",
    "name": "my_llm_call",
    "run_type": "llm",
    "inputs": {"messages": [{"role": "user", "content": "My name is Jane Smith..."}]},
    "start_time": "2024-01-01T00:00:00.000Z",
    "trace_id": "018f1b2c-...",
    "dotted_order": "20240101T000000000000Z018f1b2c-...",
    "extra": {"metadata": {}, "runtime": {...}},
    "session_name": "default",
}

# Update op — sent when the run ends (same id, adds outputs)
{
    "id": "018f1b2c-...",
    "outputs": {"choices": [{"message": {"role": "assistant", "content": "Hello Jane..."}}]},
    "end_time": "2024-01-01T00:00:01.000Z",
    "trace_id": "018f1b2c-...",
    "dotted_order": "20240101T000000000000Z018f1b2c-...",
}
```

!!! warning

    Amazon Comprehend에는 일괄 처리용 PII 엔드포인트가 **없습니다**. `batch_detect_entities`는 PII가 아니라 일반 엔터티(사람, 장소, 조직)를 탐지하며, `detect_pii_entities`를 그대로 대체할 수 없습니다. 아래의 일괄 처리 최적화는 여러 실행에서 동일한 문자열의 중복을 제거하고 실행당 버퍼링 오버헤드를 분산하는 데서 나오며, 단일 대량 API 호출에서 나오는 것이 아닙니다. 진정한 대량 PII 탐지가 필요하면 추적 경로 밖에서 S3의 문서에 비동기 [`start_pii_entities_detection_job`](https://docs.aws.amazon.com/comprehend/latest/APIReference/API_StartPiiEntitiesDetectionJob.html)을 실행하세요.

다음 예제는 버퍼 전체에서 모든 문자열을 수집하고 중복을 제거한 다음, 고유한 문자열마다 Comprehend의 [`detect_pii_entities`](https://docs.aws.amazon.com/comprehend/latest/APIReference/API_DetectPiiEntities.html) 엔드포인트를 한 번씩 호출합니다. 공통 프롬프트, 시스템 메시지, 도구 입력이 반복되는 트래픽에서는 실행별 방법에 비해 Comprehend 호출 수를 크게 줄일 수 있습니다. 이 예제는 전체 페이로드를 재귀적으로 순회하므로 채팅 메시지, 도구 입력/출력, 검색기 스팬 등 어떤 실행 형태에서도 동작합니다.

```python
import boto3
from langsmith import Client, traceable

comprehend = boto3.client("comprehend", region_name="us-east-1")

MIN_LENGTH_FOR_DETECTION = 3
MAX_BYTES_PER_CALL = 100_000

def redact_entities(text: str, entities: list) -> str:
    for entity in sorted(entities, key=lambda e: e["BeginOffset"], reverse=True):
        placeholder = f"[{entity['Type']}]"
        text = text[:entity["BeginOffset"]] + placeholder + text[entity["EndOffset"]:]
    return text

def detect_and_redact(text: str) -> str:
    if len(text) < MIN_LENGTH_FOR_DETECTION:
        return text
    if len(text.encode("utf-8")) > MAX_BYTES_PER_CALL:
        return text
    try:
        response = comprehend.detect_pii_entities(Text=text, LanguageCode="en")
    except Exception as e:
        print(f"Comprehend error: {e}")
        return text
    entities = response.get("Entities", [])
    return redact_entities(text, entities) if entities else text

def _redact_in_place(data, cache: dict, depth: int = 10):
    """Recursively redact every string in `data`, using `cache` to dedupe API calls."""
    if depth == 0:
        return data
    if isinstance(data, dict):
        return {k: _redact_in_place(v, cache, depth - 1) for k, v in data.items()}
    if isinstance(data, list):
        return [_redact_in_place(item, cache, depth - 1) for item in data]
    if isinstance(data, str):
        if data not in cache:
            cache[data] = detect_and_redact(data)
        return cache[data]
    return data

def comprehend_anonymize_batch(runs: list[dict]) -> list[dict]:
    # One shared cache per buffer flush. Identical strings (e.g. the same
    # system prompt repeated across runs) only hit Comprehend once.
    # Note: the same run ID may appear twice — once as a create (with inputs)
    # and once as an update (with outputs).
    cache: dict[str, str] = {}
    for run in runs:
        for field in ("inputs", "outputs"):
            data = run.get(field)
            if isinstance(data, (dict, list)):
                run[field] = _redact_in_place(data, cache)
    return runs

client = Client(
    process_buffered_run_ops=comprehend_anonymize_batch,
    run_ops_buffer_size=1000,        # ~500 traced calls (2 ops each: create + update)
    run_ops_buffer_timeout_ms=3000,  # or after 3 seconds, whichever comes first
)

@traceable(client=client)
def my_llm_call(messages: list) -> dict:
    # ... your LLM call ...
    pass

try:
    my_llm_call([{"role": "user", "content": "My name is Jane Smith, call me at 555-867-5309"}])
finally:
    client.flush()  # always flush before exit
```

[`process_buffered_run_ops`](https://reference.langchain.com/python/langsmith/client/Client)와 `run_ops_buffer_size`는 항상 함께 설정해야 합니다. 하나만 제공하면 `ValueError`가 발생합니다.
