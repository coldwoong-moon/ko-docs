<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/add-metadata/customize-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 어트리뷰트, 메타데이터, 사용자 추가하기

### 컨텍스트로 스팬 사용자 지정하기

자동 계측으로 만들어진 스팬을 사용자 지정하기 위해, Otel 컨텍스트를 사용해 코드 블록이 실행되는 동안 만들어진 스팬(하위 스팬 또는 그 코드 블록 아래의 스팬)의 어트리뷰트를 설정할 수 있습니다. [`openinference`](https://github.com/Arize-ai/openinference/tree/main) 패키지는 OTel 컨텍스트에 쓰고 읽는 편리한 도구를 제공합니다. Phoenix는 이 도우미를 `arize-phoenix-otel`(Python, >=0.16.0)과 `@arizeai/phoenix-otel`(TypeScript)에서 직접 다시 내보내므로, 같은 패키지에서 추적을 등록하고 컨텍스트 어트리뷰트를 관리할 수 있습니다. 이 방법의 장점은 OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)가 상위 트레이스 아래의 모든 스팬에 이러한 어트리뷰트를 전달(즉 상속)한다는 것입니다.

[다이어그램: using_session 안에서 만든 스팬은 그 세션 ID를 받습니다](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/context-attributes.html?theme=light&layout=wide&v=c8eff6dfe30711c5)

OpenInference 추적기는 스팬이 시작될 때 컨텍스트 어트리뷰트를 스팬으로 복사합니다. 블록이 열리기 전이나 닫힌 뒤에 시작한 스팬은 어트리뷰트를 받지 못합니다.

지원되는 컨텍스트 어트리뷰트는 다음과 같습니다.

* **세션 ID\*** 세션의 고유 식별자

* **사용자 ID\*** 사용자의 고유 식별자.

* **메타데이터** 스팬과 연결된 메타데이터.

* **태그\*** 스팬에 범주를 부여하는 태그 리스트.

* **프롬프트 템플릿**

    * **템플릿** Python f-string으로 프롬프트를 생성하는 데 사용합니다.

    * **버전** 프롬프트 템플릿의 버전.

    * **변수** 프롬프트 템플릿에 적용되는 키-값 쌍.

### Phoenix OTEL 설치하기

=== "Python"

    ```bash
    pip install arize-phoenix-otel
    ```

### 세션 지정하기

=== "Python"

    현재 OpenTelemetry 컨텍스트에 세션 ID를 추가하는 `using_session` 컨텍스트 관리자를 제공합니다. OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)는 이 컨텍스트를 읽고 OpenInference [시맨틱 컨벤션](https://github.com/Arize-ai/openinference/tree/main/python/openinference-semantic-conventions)에 따라 세션 ID를 스팬 어트리뷰트로 전달합니다. 입력인 세션 ID는 비어 있지 않은 문자열이어야 합니다.

    ```python
    from phoenix.otel import using_session

    with using_session(session_id="my-session-id"):
        # Calls within this block will generate spans with the attributes:
        # "session.id" = "my-session-id"
        ...
    ```

    데코레이터로도 사용할 수 있습니다.

    ```python
    @using_session(session_id="my-session-id")
    def call_fn(*args, **kwargs):
        # Calls within this function will generate spans with the attributes:
        # "session.id" = "my-session-id"
        ...
    ```

### 사용자 지정하기

=== "Python"

    현재 OpenTelemetry 컨텍스트에 사용자 ID를 추가하는 `using_user` 컨텍스트 관리자를 제공합니다. OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)는 이 컨텍스트를 읽고 OpenInference [시맨틱 컨벤션](https://github.com/Arize-ai/openinference/tree/main/python/openinference-semantic-conventions)에 따라 사용자 ID를 스팬 어트리뷰트로 전달합니다. 입력인 사용자 ID는 비어 있지 않은 문자열이어야 합니다.

    ```python
    from phoenix.otel import using_user
    with using_user("my-user-id"):
        # Calls within this block will generate spans with the attributes:
        # "user.id" = "my-user-id"
        ...
    ```

    데코레이터로도 사용할 수 있습니다.

    ```python
    @using_user("my-user-id")
    def call_fn(*args, **kwargs):
        # Calls within this function will generate spans with the attributes:
        # "user.id" = "my-user-id"
        ...
    ```

### 메타데이터 지정하기

=== "Python"

    현재 OpenTelemetry 컨텍스트에 메타데이터를 추가하는 `using_metadata` 컨텍스트 관리자를 제공합니다. OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)는 이 컨텍스트를 읽고 OpenInference [시맨틱 컨벤션](https://github.com/Arize-ai/openinference/tree/main/python/openinference-semantic-conventions)에 따라 메타데이터를 스팬 어트리뷰트로 전달합니다. 입력인 메타데이터는 문자열 키를 가진 딕셔너리여야 합니다. 이 딕셔너리는 OTEL 컨텍스트에 저장될 때 JSON으로 직렬화되며, 스팬 어트리뷰트로 전송될 때도 JSON 문자열로 유지됩니다.

    ```python
    from phoenix.otel import using_metadata
    metadata = {
        "key-1": value_1,
        "key-2": value_2,
        ...
    }
    with using_metadata(metadata):
        # Calls within this block will generate spans with the attributes:
        # "metadata" = "{\"key-1\": value_1, \"key-2\": value_2, ... }" # JSON serialized
        ...
    ```

    데코레이터로도 사용할 수 있습니다.

    ```python
    @using_metadata(metadata)
    def call_fn(*args, **kwargs):
        # Calls within this function will generate spans with the attributes:
        # "metadata" = "{\"key-1\": value_1, \"key-2\": value_2, ... }" # JSON serialized
        ...
    ```

### 태그 지정하기

=== "Python"

    현재 OpenTelemetry 컨텍스트에 태그를 추가하는 `using_tags` 컨텍스트 관리자를 제공합니다. OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)는 이 컨텍스트를 읽고 OpenInference [시맨틱 컨벤션](https://github.com/Arize-ai/openinference/tree/main/python/openinference-semantic-conventions)에 따라 태그를 스팬 어트리뷰트로 전달합니다. 입력인 태그 리스트는 문자열의 리스트여야 합니다.

    ```python
    from phoenix.otel import using_tags
    tags = ["tag_1", "tag_2", ...]
    with using_tags(tags):
        # Calls within this block will generate spans with the attributes:
        # "tag.tags" = "["tag_1","tag_2",...]"
        ...
    ```

    데코레이터로도 사용할 수 있습니다.

    ```python
    @using_tags(tags)
    def call_fn(*args, **kwargs):
        # Calls within this function will generate spans with the attributes:
        # "tag.tags" = "["tag_1","tag_2",...]"
        ...
    ```

### 어트리뷰트 사용자 지정하기

=== "Python"

    현재 OpenTelemetry 컨텍스트에 어트리뷰트를 추가하는 `using_attributes` 컨텍스트 관리자를 제공합니다. OpenInference 자동 [계측기](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation)는 이 컨텍스트를 읽고 OpenInference [시맨틱 컨벤션](https://github.com/Arize-ai/openinference/tree/main/python/openinference-semantic-conventions)에 따라 어트리뷰트 필드를 스팬 어트리뷰트로 전달합니다. 앞의 여러 컨텍스트 관리자를 함께 사용할 때 편리합니다.

    ```python
    from phoenix.otel import using_attributes
    tags = ["tag_1", "tag_2", ...]
    metadata = {
        "key-1": value_1,
        "key-2": value_2,
        ...
    }
    prompt_template = "Please describe the weather forecast for {city} on {date}"
    prompt_template_variables = {"city": "Johannesburg", "date":"July 11"}
    prompt_template_version = "v1.0"
    with using_attributes(
        session_id="my-session-id",
        user_id="my-user-id",
        metadata=metadata,
        tags=tags,
        prompt_template=prompt_template,
        prompt_template_version=prompt_template_version,
        prompt_template_variables=prompt_template_variables,
    ):
        # Calls within this block will generate spans with the attributes:
        # "session.id" = "my-session-id"
        # "user.id" = "my-user-id"
        # "metadata" = "{\"key-1\": value_1, \"key-2\": value_2, ... }" # JSON serialized
        # "tag.tags" = "["tag_1","tag_2",...]"
        # "llm.prompt_template.template" = "Please describe the weather forecast for {city} on {date}"
        # "llm.prompt_template.variables" = "{\"city\": \"Johannesburg\", \"date\": \"July 11\"}" # JSON serialized
        # "llm.prompt_template.version " = "v1.0"
        ...
    ```

    앞의 예제는 다음과 같이 하는 것과 같으므로, `using_attributes`는 더 복잡한 설정에 매우 편리한 도구입니다.

    ```python
    with (
        using_session("my-session-id"),
        using_user("my-user-id"),
        using_metadata(metadata),
        using_tags(tags),
        using_prompt_template(
            template=prompt_template,
            version=prompt_template_version,
            variables=prompt_template_variables,
        ),
    ):
        # Calls within this block will generate spans with the attributes:
        # "session.id" = "my-session-id"
        # "user.id" = "my-user-id"
        # "metadata" = "{\"key-1\": value_1, \"key-2\": value_2, ... }" # JSON serialized
        # "tag.tags" = "["tag_1","tag_2",...]"
        # "llm.prompt_template.template" = "Please describe the weather forecast for {city} on {date}"
        # "llm.prompt_template.variables" = "{\"city\": \"Johannesburg\", \"date\": \"July 11\"}" # JSON serialized
        # "llm.prompt_template.version " = "v1.0"
        ...
    ```

    데코레이터로도 사용할 수 있습니다.

    ```python
    @using_attributes(
        session_id="my-session-id",
        user_id="my-user-id",
        metadata=metadata,
        tags=tags,
        prompt_template=prompt_template,
        prompt_template_version=prompt_template_version,
        prompt_template_variables=prompt_template_variables,
    )
    def call_fn(*args, **kwargs):
        # Calls within this function will generate spans with the attributes:
        # "session.id" = "my-session-id"
        # "user.id" = "my-user-id"
        # "metadata" = "{\"key-1\": value_1, \"key-2\": value_2, ... }" # JSON serialized
        # "tag.tags" = "["tag_1","tag_2",...]"
        # "llm.prompt_template.template" = "Please describe the weather forecast for {city} on {date}"
        # "llm.prompt_template.variables" = "{\"city\": \"Johannesburg\", \"date\": \"July 11\"}" # JSON serialized
        # "llm.prompt_template.version " = "v1.0"
        ...
    ```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 각 스팬의 어트리뷰트를 봅니다.
- [트레이스 필터링하기](../filter-expressions.md): 설정한 메타데이터, 태그, 사용자 ID로 스팬을 찾습니다.
