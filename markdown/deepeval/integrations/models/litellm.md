<!-- 원문: https://deepeval.com/integrations/models/litellm | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LiteLLM

DeepEval에서는 CLI나 Python에서 직접 LiteLLM이 지원하는 모든 모델로 평가를 실행할 수 있습니다.

!!! note "Note"
    시작하기 전에 LiteLLM이 설치되어 있는지 확인하세요. DeepEval과 함께 자동으로 설치되지 않으므로 별도로 설치해야 합니다.

    ```bash
    pip install litellm
    ```

### 명령줄

CLI로 LiteLLM 모델을 구성하려면 다음 명령을 실행하세요. 모델 이름에 제공자를 지정해야 합니다.

```bash
# OpenAI
deepeval set-litellm --model=openai/gpt-3.5-turbo

# Anthropic
deepeval set-litellm --model=anthropic/claude-3-opus

# Google
deepeval set-litellm --model=google/gemini-pro
```

사용자 지정 API 기본 주소를 지정할 수도 있습니다.

```bash
deepeval set-litellm \
    --model=openai/gpt-3.5-turbo \
    --base-url="https://your-custom-endpoint.com"
```

!!! info "Info"
    위의 CLI 명령은 Python 코드에서 재정의하지 않는 한 LiteLLM을 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 LiteLLM 설정을 해제해야 합니다.

    ```bash
    deepeval unset-litellm
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### Python

Python에서 LiteLLM을 사용할 때는 항상 모델 이름에 제공자를 지정해야 합니다. DeepEval의 모델 모음에 있는 `LiteLLMModel`을 사용하는 방법은 다음과 같습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.models import LiteLLMModel
    from deepeval.metrics import AnswerRelevancyMetric

    model = LiteLLMModel(
        model="openai/gpt-3.5-turbo",  # Provider must be specified
        api_key="your-api-key",  # optional, can be set via environment variable
        base_url="your-api-base",  # optional, for custom endpoints
        temperature=0
    )

    answer_relevancy = AnswerRelevancyMetric(model=model)
    ```

    `LiteLLMModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

    - [선택 사항] `model`: 제공자와 모델 이름(예: `openai/gpt-3.5-turbo`, `anthropic/claude-3-opus`)을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LITELLM_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
    - [선택 사항] `api_key`: 모델의 API 키를 지정하는 문자열입니다. 전달하지 않으면 `deepeval`은 `LITELLM_API_KEY`, `LITELLM_PROXY_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY` 순서로 시도합니다. 아무것도 설정되어 있지 않으면 키를 설정하지 않은 채로 두며 내부의 LiteLLM/제공자 동작이 적용됩니다.
    - [선택 사항] `base_url`: 모델 API의 기본 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `LITELLM_API_BASE`, 그다음 `LITELLM_PROXY_API_BASE`입니다.
    - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 둘 다 설정되어 있지 않으면 온도를 보내지 않고 제공자의 기본값이 적용됩니다.
    - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `None`입니다. 설정하지 않으면 LiteLLM의 응답이 비용을 보고할 때 그 값을 사용하고, 그렇지 않으면 알 수 없음으로 보고합니다.
    - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `None`입니다. 설정하지 않으면 LiteLLM의 응답이 비용을 보고할 때 그 값을 사용하고, 그렇지 않으면 알 수 없음으로 보고합니다.
    - [선택 사항] `generation_kwargs`: LiteLLM의 `completion(...)` / `acompletion(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

    !!! tip "Tip"
        모델에 사용하려는 모든 `**kwargs`는 `generation_kwargs` 매개변수로 전달할 수 있습니다. 다만 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://docs.litellm.ai/docs/providers/custom_llm_server)에서 다시 확인하시기 바랍니다.

=== "ENV"

    `deepeval`에서 어떤 LiteLLM 모델이든 직접 사용하려면 `env`에 `USE_LITELLM=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

    ```python
    from deepeval.metrics import AnswerRelevancyMetric

    answer_relevancy = AnswerRelevancyMetric(
        model="openai/gpt-3.5-turbo",
    )
    ```

    위와 같이 LiteLLM 모델을 사용하려면 `LITELLM_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

<!-- -->

### 사용할 수 있는 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 지원되는 모델과 그 기능의 전체 목록은 [LiteLLM 문서](https://docs.litellm.ai/docs/providers)를 참고하세요.

아래는 자주 사용하는 모델의 목록입니다(항상 모델 앞에 제공자를 붙이세요).

#### OpenAI 모델

- `openai/gpt-3.5-turbo`
- `openai/gpt-4`
- `openai/gpt-4-turbo-preview`

#### Anthropic 모델

- `anthropic/claude-3-opus`
- `anthropic/claude-3-sonnet`
- `anthropic/claude-3-haiku`

#### Google 모델

- `google/gemini-pro`
- `google/gemini-ultra`

#### Mistral 모델

- `mistral/mistral-small`
- `mistral/mistral-medium`
- `mistral/mistral-large`

#### LM Studio 모델

- `lm-studio/Meta-Llama-3.1-8B-Instruct-GGUF`
- `lm-studio/Mistral-7B-Instruct-v0.2-GGUF`
- `lm-studio/Phi-2-GGUF`

#### Ollama 모델

- `ollama/llama2`
- `ollama/mistral`
- `ollama/codellama`
- `ollama/neural-chat`
- `ollama/starling-lm`

!!! note "Note"
    LM Studio를 사용할 때는 API 기본 URL을 지정해야 합니다. 기본적으로 LM Studio는 `http://localhost:1234/v1`에서 실행됩니다.

    Ollama를 사용할 때는 API 기본 URL을 지정해야 합니다. 기본적으로 Ollama는 `http://localhost:11434/v1`에서 실행됩니다.
