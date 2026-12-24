<!-- 원문: https://docs.langchain.com/langsmith/cost-tracking | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 비용 추적

대규모로 에이전트를 구축하면 추적하기 어려운, 무시할 수 없는 사용량 기반 비용이 발생합니다. LangSmith는 주요 제공자의 LLM 토큰 사용량과 비용을 자동으로 기록하며, 추가 구성 요소에 대한 사용자 지정 비용 데이터를 제출할 수도 있습니다.

이를 통해 전체 에이전트의 비용을 하나의 통합된 보기로 확인할 수 있어 지출을 쉽게 모니터링하고, 이해하고, 디버깅할 수 있습니다.

!!! note

    평가자 실행의 LLM 비용에 상한을 두려면 [평가자 지출 추적 및 제한하기](evaluator-spend.md)를 참고하세요. 평가자 지출 추적과 한도는 [모델 가격](#create-a-new-or-modify-an-existing-model-price-entry)에 설정된 모델별 가격을 사용합니다.

!!! tip

    [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 통해 LLM 호출을 라우팅하면 게이트웨이가 비용을 기록하고 지출을 제한할 수도 있습니다.

## LangSmith UI에서 비용 보기

[LangSmith UI](https://smith.langchain.com)에서는 개별 트레이스의 세부 내역, 에이전트 환경 통계의 집계 지표, 대시보드의 세 가지 방법으로 사용량과 지출을 살펴볼 수 있습니다.

### 토큰과 비용 세부 내역

UI는 토큰 사용량과 비용을 세 범주로 나눕니다.

- **입력**: 모델에 보낸 프롬프트의 토큰. 하위 유형에는 캐시 읽기, 텍스트 토큰, 이미지 토큰 등이 있습니다.
- **출력**: 모델이 응답으로 생성한 토큰. 하위 유형에는 추론 토큰, 텍스트 토큰, 이미지 토큰 등이 있습니다.
- **기타**: 도구 호출, 검색 단계, 사용자 지정 실행의 비용.

UI의 비용 구역에 마우스를 올리면 자세한 내역을 볼 수 있습니다. 가능한 경우 각 구역은 하위 유형별로 더 세분됩니다.

![비용 툴팁](../../langsmith/img/cost-tooltip-light.png.webp)

이러한 내역은 LangSmith UI 전반에서 살펴볼 수 있습니다.

#### 트레이스 트리에서

트레이스 트리는 단일 트레이스의 토큰 사용량과 비용을 가장 자세히 보여 줍니다. 전체 트레이스의 총 사용량, 각 상위 실행의 집계 값, 각 하위 실행의 토큰 및 비용 내역을 표시합니다.

[에이전트 환경](agent-environments.md)에서 실행을 열면 트레이스 트리를 볼 수 있습니다.

!!! note

    스레드 전체의 비용을 추적할 때는 모든 하위 실행에 스레드 메타데이터(`session_id` 또는 `thread_id`)가 포함되어 있는지 확인하세요. 하위 실행에 스레드 메타데이터가 없으면 그 실행의 토큰 수와 비용은 스레드 수준 집계에 포함되지 않습니다. 스레드 메타데이터 설정에 대한 자세한 내용은 [스레드 설정하기](threads.md)를 참고하세요.

#### 에이전트 환경 통계에서

에이전트 환경의 **Tracing** 페이지에 있는 통계 패널은 그 환경의 모든 트레이스에 대한 총 토큰 사용량과 비용을 보여 줍니다.

#### 대시보드에서

대시보드는 시간에 따른 비용과 토큰 사용량 추세를 살펴보는 데 도움이 됩니다. 에이전트 환경의 [미리 만들어진 대시보드](dashboards.md#prebuilt-dashboards)는 총 비용과 입력 및 출력 토큰별 비용 내역을 보여 줍니다.

[사용자 지정 대시보드](dashboards.md#custom-dashboards)에서 사용자 지정 비용 추적 차트를 설정할 수도 있습니다.

## 비용 추적하기

비용은 두 가지 방법으로 추적할 수 있습니다.

1. **자동**: LLM 호출의 토큰 수와 모델 가격에서 도출합니다.
2. **수동**: LLM이 아닌 유형을 포함한 모든 실행에 직접 지정합니다.

| 방법 | 실행 유형: LLM | 실행 유형: 기타 |
|--------|---------------|-----------------|
| **자동** | <ul><li>[LangChain](https://docs.langchain.com/oss/python/langchain/overview)으로 LLM 호출하기</li><li>`@traceable`로 OpenAI, Anthropic 또는 OpenAI 호환 형식을 따르는 모델의 LLM 호출 추적하기</li><li> [OpenAI](trace-openai.md) 또는 [Anthropic](trace-anthropic.md)용 LangSmith 래퍼 사용하기</li><li>다른 모델 제공자는 [토큰 및 비용 정보 안내](log-llm-trace.md#provide-token-and-cost-information) 읽기</li></ul> | 해당 없음. |
| **수동** | LLM 호출 비용이 비선형인 경우(예: 사용자 지정 비용 함수를 따르는 경우) | 도구 호출, 검색 단계 등 모든 실행 유형의 비용 보내기 |

### LLM 호출: 토큰 수에 따라 자동으로 비용 추적하기

토큰 사용량에서 비용을 자동으로 계산하려면 **토큰 수**, **모델과 제공자**, **모델 가격**을 제공해야 합니다.

!!! note

    [LangChain](https://docs.langchain.com/oss/python/langchain/overview)으로 LLM을 호출하거나, OpenAI 또는 Anthropic(또는 OpenAI 호환 모델)에 `@traceable`을 사용하거나, [OpenAI](trace-openai.md) 또는 [Anthropic](trace-anthropic.md)용 LangSmith 래퍼를 사용한다면 이 절을 건너뛰세요.

1. 토큰 수를 보냅니다. 많은 모델이 응답의 일부로 토큰 수를 포함합니다. 이 정보를 추출해 다음 방법 중 하나로 실행에 포함해야 합니다.

    - 실행의 메타데이터에 `usage_metadata` 필드를 설정합니다. 이 방법의 장점은 추적되는 함수의 런타임 출력을 바꿀 필요가 없다는 것입니다.

        === "Python"

            ```python
            from langsmith import traceable, get_current_run_tree

            inputs = [
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "I'd like to book a table for two."},
            ]

            @traceable(
                run_type="llm",
                metadata={"ls_provider": "my_provider", "ls_model_name": "my_model"}
            )
            def chat_model(messages: list):
                # Imagine this is the real model output format your application expects
                assistant_message = {
                    "role": "assistant",
                    "content": "Sure, what time would you like to book the table for?"
                }

                # Token usage you compute or receive from the provider
                token_usage = {
                    "input_tokens": 27,
                    "output_tokens": 13,
                    "total_tokens": 40,
                    "input_token_details": {"cache_read": 10}
                }

                # Attach token usage to the LangSmith run
                run = get_current_run_tree()
                run.set(usage_metadata=token_usage)

                return assistant_message

            chat_model(inputs)
            ```

        Java와 Kotlin 예제는 전용 실행기(executor)를 사용합니다. 실행기를 종료하고 종료 완료를 기다리면 프로세스가 끝나기 전에 백그라운드 트레이스 제출이 완료됩니다.

    - 추적되는 함수의 출력에 `usage_metadata` 필드를 반환합니다. 추적되는 함수가 반환하는 객체 안에 `usage_metadata` 키를 직접 포함하세요. LangSmith가 출력에서 이를 추출합니다.

        === "Python"

            ```python
            from langsmith import traceable

            inputs = [
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "I'd like to book a table for two."},
            ]
            output = {
                "choices": [
                    {
                        "message": {
                            "role": "assistant",
                            "content": "Sure, what time would you like to book the table for?"
                        }
                    }
                ],
                "usage_metadata": {
                    "input_tokens": 27,
                    "output_tokens": 13,
                    "total_tokens": 40,
                    "input_token_details": {"cache_read": 10}
                },
            }

            @traceable(
                run_type="llm",
                metadata={"ls_provider": "my_provider", "ls_model_name": "my_model"}
            )
            def chat_model(messages: list):
                return output

            chat_model(inputs)
            ```

    어느 경우든 사용량 메타데이터에는 LangSmith가 인식하는 다음 필드의 부분집합이 있어야 합니다.

    ??? note "사용량 메타데이터 스키마와 비용 계산"

        LangSmith는 `usage_metadata` 딕셔너리의 다음 필드를 인식합니다. 전체 [Python 타입](https://github.com/langchain-ai/langsmith-sdk/blob/e705fbd362be69dd70229f94bc09651ef8056a61/python/langsmith/schemas.py#L1196-L1227)이나 [TypeScript 인터페이스](https://github.com/langchain-ai/langsmith-sdk/blob/e705fbd362be69dd70229f94bc09651ef8056a61/js/src/schemas.ts#L637-L689)를 직접 볼 수 있습니다.

        - `input_tokens` (`number`)

            모델 입력에 사용된 토큰 수. 모든 입력 토큰 유형의 합계입니다.

        - `output_tokens` (`number`)

            모델 응답에 사용된 토큰 수. 모든 출력 토큰 유형의 합계입니다.

        - `total_tokens` (`number`)

            입력과 출력에 사용된 토큰 수. 선택 사항이며 추론할 수 있습니다. input_tokens + output_tokens의 합계입니다.

        - `input_token_details` (`object`)

            입력 토큰 유형별 내역. 키는 토큰 유형 문자열이고 값은 개수입니다. 예: `{"cache_read": 5}`.

            알려진 필드는 `audio`, `text`, `image`, `cache_read`, `cache_creation`, `cache_read_over_200k`(Gemini), `ephemeral_5m_input_tokens`, `ephemeral_1h_input_tokens`(Anthropic 임시 캐싱 등급)입니다. 모델이나 제공자에 따라 추가 필드가 있을 수 있습니다.

            !!! warning

                **LangChain Python은 OpenAI priority 및 flex 등급의 캐시 필드 이름을 바꿉니다.** `ChatOpenAI`나 LangSmith OpenAI 래퍼가 `"priority"` 또는 `"flex"` 서비스 등급의 `usage_metadata`를 만들 때 캐시 읽기 키 앞에 등급 이름을 붙입니다. `cache_read`는 `priority_cache_read` 또는 `flex_cache_read`가 됩니다. `ChatOpenAI`는 `cache_creation`도 `priority_cache_creation` 또는 `flex_cache_creation`으로 바꿉니다. LangSmith OpenAI 래퍼는 캐시 읽기만 보고합니다. 둘 다 추론 토큰 앞에도 접두사를 붙여 `priority_reasoning` 또는 `flex_reasoning`으로 만들고, 캐시되지 않고 추론도 아닌 나머지 토큰에 대해 `priority` 또는 `flex` 키를 추가합니다. OpenAI의 API와 Anthropic SDK는 등급 간에 캐시 토큰 필드 이름을 일관되게 유지하고 등급을 따로 보고합니다. 표준 키만 찾는 `usage_metadata` 소비자는 등급 배수가 이미 적용되었더라도 flex와 priority 토큰을 캐시되지 않았거나 가격이 없는 것으로 취급합니다. `cache_read`나 `reasoning`에만 가격을 매긴 사용자 지정 LangSmith 모델 가격 항목도 여기에 포함됩니다. 내장된 LangSmith OpenAI 가격에는 등급 접두사가 붙은 키가 이미 포함되어 있습니다. 사용하는 등급에 맞는 필드 이름을 읽거나 그 이름에 가격을 매기세요.

                | 서비스 등급 | 캐시 읽기 필드 | 캐시 생성 필드(`ChatOpenAI`만 해당) |
                |---|---|---|
                | Standard(기본값) | `cache_read` | `cache_creation` |
                | Priority | `priority_cache_read` | `priority_cache_creation` |
                | Flex | `flex_cache_read` | `flex_cache_creation` |

        - `output_token_details` (`object`)

            출력 토큰 유형별 내역. 키는 토큰 유형 문자열이고 값은 개수입니다. 예: `{"reasoning": 5}`.

            알려진 필드는 `audio`, `text`, `image`, `reasoning`입니다. 모델이나 제공자에 따라 추가 필드가 있을 수 있습니다.

        - `input_cost` (`number`)

            입력 토큰의 비용.

        - `output_cost` (`number`)

            출력 토큰의 비용.

        - `total_cost` (`number`)

            토큰의 비용. 선택 사항이며 추론할 수 있습니다. input_cost + output_cost의 합계입니다.

        - `input_cost_details` (`object`)

            입력 비용의 세부 정보. 키는 토큰 유형 문자열이고 값은 비용 금액입니다.

        - `output_cost_details` (`object`)

            출력 비용의 세부 정보. 키는 토큰 유형 문자열이고 값은 비용 금액입니다.

        **비용 계산**

        실행의 비용은 가장 구체적인 토큰 유형부터 가장 덜 구체적인 유형까지 탐욕적으로 계산합니다. 입력 토큰 100만 개당 \$2, 세부 가격으로 `cache_read` 입력 토큰 100만 개당 \$1, 출력 토큰 100만 개당 \$3로 가격을 설정했다고 가정해 보겠습니다. 다음 사용량 메타데이터를 업로드했다면

        ```python
        {
        "input_tokens": 20,
        "input_token_details": {"cache_read": 5},
        "output_tokens": 10,
        "total_tokens": 30,
        }
        ```

        토큰 비용은 다음과 같이 계산됩니다.

        ```python
        # Notice that LangSmith computes the cache_read cost and then for any
        # remaining input_tokens, the default input price is applied.
        input_cost = 5 * 1e-6 + (20 - 5) * 2e-6  # 3.5e-5
        output_cost = 10 * 3e-6  # 3e-5
        total_cost = input_cost + output_cost  # 6.5e-5
        ```

2. 모델 이름을 지정합니다. 사용자 지정 모델을 사용할 때 토큰 수를 비용과 연결하려면 [실행의 메타데이터](add-metadata-tags.md)에 다음 필드를 지정해야 합니다. 이 메타데이터 필드를 제공하면 트레이스를 보거나 필터링할 때 모델을 식별하는 데도 도움이 됩니다.

    - `ls_provider`: 모델의 제공자. 예: “openai”, “anthropic”
    - `ls_model_name`: 모델의 이름. 예: “gpt-5.4-mini”, “claude-opus-4-8”

3. 모델 가격을 설정합니다. LangSmith는 [모델 가격표](https://smith.langchain.com/settings/workspaces/models)를 사용해 모델 이름을 토큰당 가격에 매핑하고 토큰 수에서 비용을 계산합니다.

    !!! note

        가격표에는 대부분의 OpenAI, Anthropic, Gemini 모델의 가격 정보가 포함되어 있습니다. 새 모델 가격 항목을 만들거나, 사용자 지정 가격이 있다면 기본 모델의 가격을 덮어쓸 수 있습니다. 온라인 라이선스를 사용하는 셀프 호스팅 인스턴스는 업데이트된 기본값을 매시간 가져옵니다. 자세한 내용은 [모델 가격 동기화](https://docs.langchain.com/langsmith/self-host-egress#model-price-sync)를 참고하세요.

    토큰 유형(예: 멀티모달 또는 캐시된 토큰)마다 가격이 다른 모델은 각 토큰 유형의 가격 내역을 지정할 수 있습니다. **Input price**와 **Output price** 항목 옆의 **...**에 마우스를 올리면 토큰 유형별 가격 내역이 표시됩니다.

    !!! note

        LangSmith는 모델 가격표의 업데이트를 **이미** 기록된 트레이스의 비용에 반영하지 않습니다. 모델 가격 변경의 백필은 지원되지 않습니다.

#### 새 모델 가격 항목을 만들거나 기존 항목 수정하기

기본 모델 가격을 수정하려면 기본 항목과 모델, 제공자, 일치 패턴이 같은 새 항목을 만드세요.

모델 가격표에 새 항목을 만들려면 오른쪽 위의 **+ Model** 버튼을 클릭하세요.

여기에서 다음 필드를 지정할 수 있습니다.

- **Model Name**: 사람이 읽기 쉬운 모델 이름.
- **Input Price**: 모델의 입력 토큰 100만 개당 비용. 프롬프트의 토큰 수에 이 값을 곱해 프롬프트 비용을 계산합니다.
- **Input Price Breakdown**(선택 사항): `cache_read`, `video`, `audio` 같은 입력 토큰 유형별 가격 내역.
- **Output Price**: 모델의 출력 토큰 100만 개당 비용. 완성의 토큰 수에 이 값을 곱해 완성 비용을 계산합니다.
- **Output Price Breakdown**(선택 사항): `reasoning`, `image` 같은 출력 토큰 유형별 가격 내역.
- **Model Activation Date**(선택 사항): 가격이 적용되는 시작 날짜. 이 날짜 이후의 실행에만 이 모델 가격이 적용됩니다.
- **Match Pattern**: 모델 이름과 일치시킬 정규식 패턴. 실행 메타데이터의 `ls_model_name` 값과 일치시키는 데 사용합니다.
- **Provider**(선택 사항): 모델의 제공자. 지정하면 실행 메타데이터의 `ls_provider`와 일치시킵니다.

모델 가격표를 설정한 뒤에는 LangSmith가 LLM 호출에서 제공된 토큰 수에 따라 트레이스의 토큰 기반 비용을 자동으로 계산하고 집계합니다.

### LLM 호출: 비용을 직접 보내기

Gemini 2.5 Pro Preview와 Gemini 2.5 Pro는 계단식 비용 함수를 사용하며 LangSmith는 이를 기본적으로 지원합니다. 가격이 비선형인 다른 모델은 다음 코드와 같이 클라이언트 측에서 비용을 계산해 `usage_metadata`로 보내세요.

=== "Python"

    ```python
    from langsmith import traceable, get_current_run_tree

    inputs = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "I'd like to book a table for two."},
    ]

    @traceable(
        run_type="llm",
        metadata={"ls_provider": "my_provider", "ls_model_name": "my_model"}
    )
    def chat_model(messages: list):
        llm_output = {
            "choices": [
                {
                    "message": {
                        "role": "assistant",
                        "content": "Sure, what time would you like to book the table for?"
                    }
                }
            ],
            "usage_metadata": {
                # Specify cost (in dollars) for the inputs and outputs
                "input_cost": 1.1e-6,
                "input_cost_details": {"cache_read": 2.3e-7},
                "output_cost": 5.0e-6,
            },
        }
        run = get_current_run_tree()
        run.set(usage_metadata=llm_output["usage_metadata"])
        return llm_output["choices"][0]["message"]

    chat_model(inputs)
    ```

### 기타 실행: 비용 보내기

도구 호출처럼 LLM이 아닌 실행의 비용 정보도 보낼 수 있습니다. 실행의 `usage_metadata`에 있는 `total_cost` 필드에 비용을 지정하세요.

=== "Python"

    ```python
    from langsmith import traceable, get_current_run_tree

    # Example tool: get_weather
    @traceable(run_type="tool", name="get_weather")
    def get_weather(city: str):
        # Your tool logic goes here
        result = {
            "temperature_f": 68,
            "condition": "sunny",
            "city": city,
        }

        # Cost for this tool call (computed however you like)
        tool_cost = 0.0015

        # Attach usage metadata to the LangSmith run
        run = get_current_run_tree()
        run.set(usage_metadata={"total_cost": tool_cost})

        # Return only the actual tool result (no usage info)
        return result

    tool_response = get_weather("San Francisco")
    ```

또는 추적되는 함수의 반환값에 `usage_metadata`를 직접 포함하세요.

=== "Python"

    ```python
    from langsmith import traceable

    # Example tool: get_weather
    @traceable(run_type="tool", name="get_weather")
    def get_weather(city: str):
        # Your tool logic goes here
        result = {
            "temperature_f": 68,
            "condition": "sunny",
            "city": city,
        }

        # Attach tool call costs here
        return {
            **result,
            "usage_metadata": {
                "total_cost": 0.0015,   # <-- cost for this tool call
            },
        }

    tool_response = get_weather("San Francisco")
    ```
