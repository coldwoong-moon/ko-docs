<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/advanced/masking-span-attributes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스팬 어트리뷰트 마스킹하기

상황에 따라 추적의 관측 가능성 수준을 수정해야 할 수 있습니다. 예를 들어 보안상의 이유로 민감한 정보가 기록되지 않게 하거나, 페이로드 크기를 줄이기 위해 기록되는 base64 인코딩 이미지의 크기를 제한할 수 있습니다.

OpenInference 명세는 관측 가능성 요구 사항에 맞게 설정할 수 있는 환경 변수 집합을 정의합니다. 또한 OpenInference 자동 계측기는 추적 설정을 받으므로, 원한다면 환경 변수를 설정하지 않고 코드에서 이 값을 설정할 수 있습니다

사용할 수 있는 설정은 다음과 같습니다.

| 환경 변수 이름 | 효과 | 타입 | 기본값 |
| :------------------------------------------------ | :------------------------------------------------------------ | :---- | :------- |
| OPENINFERENCE\_HIDE\_INPUTS | 입력 값, 모든 입력 메시지, 임베딩 입력 텍스트를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_OUTPUTS | 출력 값과 모든 출력 메시지를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_INPUT\_MESSAGES | 모든 입력 메시지와 임베딩 입력 텍스트를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_OUTPUT\_MESSAGES | 모든 출력 메시지를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_INPUT\_IMAGES | 입력 메시지의 이미지를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_INPUT\_TEXT | 입력 메시지와 입력 임베딩의 텍스트를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_OUTPUT\_TEXT | 출력 메시지의 텍스트를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_EMBEDDING\_VECTORS | 반환된 임베딩 벡터를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_LLM\_INVOCATION\_PARAMETERS | LLM 호출 매개변수를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_LLM\_PROMPTS | LLM 프롬프트 스팬 어트리뷰트를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_LLM\_TOOLS | LLM에 알린 도구 정의(`llm.tools.*`)를 숨깁니다 | bool | False |
| OPENINFERENCE\_HIDE\_RETRIEVAL\_DOCUMENTS | 검색된 문서의 콘텐츠와 메타데이터(`retrieval.documents.*`)를 숨깁니다 | bool | False |
| OPENINFERENCE\_BASE64\_IMAGE\_MAX\_LENGTH | 이미지의 base64 인코딩 문자 수를 제한합니다 | int | 32,000 |

참고: `OPENINFERENCE_HIDE_INPUT_MESSAGES`와 `OPENINFERENCE_HIDE_LLM_PROMPTS`의 동작과 마찬가지로, `OPENINFERENCE_HIDE_LLM_TOOLS`도 `OPENINFERENCE_HIDE_INPUTS`가 활성화되면 함께 적용됩니다.

참고: `OPENINFERENCE_HIDE_RETRIEVAL_DOCUMENTS`도 `OPENINFERENCE_HIDE_OUTPUTS`가 활성화되면 함께 적용됩니다. `openinference-instrumentation` 0.1.71 이상이 필요하며 Python 계측기에서만 사용할 수 있습니다.

다음 중 하나의 방법으로 설정할 수 있습니다.

* 위에 명시된 대로 환경 변수를 설정합니다

* 아래와 같이 코드에서 설정을 정의합니다

* 아무것도 하지 않고 기본값으로 폴백합니다

* 세 가지를 조합해 사용합니다. 우선순위는 다음과 같습니다.

    * 코드의 `TraceConfig`에 설정된 값

    * 환경 변수

    * 기본값

다음은 OpenAI Python 및 JavaScript 계측기를 사용해 코드에서 이 값을 설정하는 예제이지만, 이 설정은 모든 자동 계측기에 적용됩니다.

=== "Python"

    ```python
    from openinference.instrumentation import TraceConfig
    config = TraceConfig(
        hide_inputs=...,
        hide_outputs=...,
        hide_input_messages=...,
        hide_output_messages=...,
        hide_input_images=...,
        hide_input_text=...,
        hide_output_text=...,
        hide_embedding_vectors=...,
        hide_llm_invocation_parameters=...,
        hide_llm_prompts=...,
        hide_llm_tools=...,
        hide_retrieval_documents=...,
        base64_image_max_length=...,
    )

    from openinference.instrumentation.openai import OpenAIInstrumentor
    OpenAIInstrumentor().instrument(
        tracer_provider=tracer_provider,
        config=config,
    )
    ```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
