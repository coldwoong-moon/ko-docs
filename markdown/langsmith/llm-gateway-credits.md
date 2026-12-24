<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-credits | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Gateway Credits

Gateway Credits를 사용하면 제공자 키 없이 LangSmith 인증만으로 모델에 접근할 수 있습니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

**Gateway Credits**를 사용하면 제공자 계정이나 키를 설정하지 않고 표준 LLM Gateway API를 통해 LangChain이 호스팅하는 모델을 호출할 수 있습니다. [LangSmith API 키](create-account-api-key.md)만으로 인증하며, [제공자 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)은 필요하지 않습니다.

게이트웨이는 모델 ID에 따라 각 요청을 라우팅합니다. `moonshotai/kimi-k3` 같은 호스팅 모델 슬러그는 Gateway Credits를 사용합니다. 반면 `anthropic/claude-opus-5`처럼 구성된 자체 키(bring-your-own-key) 제공자로 시작하는 모델 ID는 해당 제공자의 시크릿을 사용합니다.

!!! info

    Gateway Credits는 Enterprise를 제외한 [유료 플랜](https://www.langchain.com/pricing)에서 사용할 수 있습니다.

## 사용 가능한 모델

요청 본문에서 ID로 호스팅 모델을 선택합니다. 모델 ID는 대소문자를 구분하지 않습니다.

| 모델 ID | 설명 |
| --- | --- |
| `moonshotai/kimi-k2.6` | Moonshot AI의 Kimi K2.6. Fireworks Inference로 구동됩니다. |
| `moonshotai/kimi-k3` | Moonshot AI의 Kimi K3. Fireworks Inference로 구동됩니다. |

!!! tip

    구성된 자체 키 제공자와 호스팅 모델을 포함하여 워크스페이스에서 사용할 수 있는 모든 모델을 나열하려면 [`GET /v1/models`](llm-gateway-api-formats.md#list-models)를 호출하세요. 반환된 모델 ID를 프롬프트 요청의 `model` 필드에 표시된 그대로 사용하세요.

## 호출하기

호스팅 모델은 자체 키 모델과 같은 표준 [API 형식](llm-gateway-api-formats.md)을 사용합니다. OpenAI 호환 클라이언트가 `https://gateway.smith.langchain.com/v1`을 가리키도록 하고, 워크스페이스 범위의 LangSmith API 키로 인증하고, `model`을 호스팅 모델 ID로 설정하세요. 키 유형, 권한, 각 클라이언트가 보내는 헤더는 [LLM Gateway에 인증하기](llm-gateway-authentication.md)를 참고하세요.

=== "cURL"

    ```bash
    curl https://gateway.smith.langchain.com/v1/chat/completions \
        -H "Authorization: Bearer $LANGSMITH_API_KEY" \
        -H "Content-Type: application/json" \
        -d '{"model":"moonshotai/kimi-k3","messages":[{"role":"user","content":"ping"}]}'
    ```

=== "OpenAI SDK"

    ```python
    import os

    from openai import OpenAI

    client = OpenAI(
        base_url="https://gateway.smith.langchain.com/v1",
        api_key=os.environ["LANGSMITH_API_KEY"],
    )
    response = client.chat.completions.create(
        model="moonshotai/kimi-k3",
        messages=[{"role": "user", "content": "ping"}],
    )
    print(response.choices[0].message.content)
    ```

=== "LangChain"

    ```python
    import os

    from langchain.chat_models import init_chat_model

    model = init_chat_model(
        model="moonshotai/kimi-k3",
        model_provider="openai",
        base_url="https://gateway.smith.langchain.com/v1",
        api_key=os.environ["LANGSMITH_API_KEY"],
    )
    print(model.invoke("ping").content)
    ```

이 예시는 LangSmith Cloud의 미국 게이트웨이를 호출합니다. 다른 리전은 [리전 게이트웨이 사용하기](llm-gateway-how-it-works.md#use-a-regional-gateway)를 참고하세요.

## 가격

Gateway Credits는 **LangChain Standard Units(LSU)** 단위로 표시되며, 각 호출은 토큰 사용량에 따라 LSU를 소비합니다. 플랜 세부 정보와 현재 요율은 [가격 페이지](https://www.langchain.com/pricing)를 참고하세요.

호스팅 모델 호출의 지출을 제한하려면 [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies)에서 **Model provider**를 **All**로 설정하세요. [제공자별 한도](https://docs.langchain.com/langsmith/llm-gateway-spend-policies#provider-specific-limits)는 Gateway Credits 사용량을 집계하지 않습니다. 예를 들어 특정 API 키를 모든 제공자에 걸쳐 월 $200로 제한하거나, 호스팅 모델 호출을 포함하는 워크스페이스 전체 일일 한도를 설정할 수 있습니다.

## 추적

모든 게이트웨이 트래픽과 마찬가지로 호스팅 모델 호출도 LangSmith에 추적됩니다. 트레이스가 저장되는 위치와 접근을 제어하는 방법은 [LLM Gateway 트레이스 보기](llm-gateway-traces.md)를 참고하세요.

## 다음 단계

- [첫 LLM Gateway 요청 보내기](llm-gateway-first-request.md): 게이트웨이를 거치는 첫 호출을 수행합니다.
- [API 형식](llm-gateway-api-formats.md): Chat Completions, Messages 또는 Responses를 통해 모델을 호출합니다.
- [지출 정책](https://docs.langchain.com/langsmith/llm-gateway-spend-policies): Gateway Credit 사용량에 비용 한도를 추가합니다.
- [직접 모델 접근](https://docs.langchain.com/langsmith/llm-gateway-direct-model-access): 제공자 네이티브 API와 모델 ID를 사용합니다.
