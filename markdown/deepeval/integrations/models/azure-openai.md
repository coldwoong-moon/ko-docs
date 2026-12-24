<!-- 원문: https://deepeval.com/integrations/models/azure-openai | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Azure OpenAI

`deepeval`을 사용하면 사용할 수 있는 모든 LLM 기반 지표에 Azure OpenAI 모델을 직접 통합할 수 있습니다. 명령줄이나 Python 코드에서 모델을 쉽게 구성할 수 있습니다.

### 명령줄

모든 지표에 Azure OpenAI를 사용하도록 deepeval 환경을 구성하려면 터미널에서 다음 명령을 실행하세요.

```bash
deepeval set-azure-openai \
    --base-url=<endpoint> \ # e.g. https://example-resource.azure.openai.com/
    --model-name=<model_name> \ # e.g. gpt-4.1
    --deployment-name=<deployment_name> \  # e.g. Test Deployment
    --api-version=<api_version> \ # e.g. 2025-01-01-preview
```

!!! info "Info"
    위의 CLI 명령은 코드에서 재정의하지 않는 한 Azure OpenAI를 모든 지표의 기본 제공자로 설정합니다. 다른 기본 모델 제공자를 사용하려면 먼저 Azure OpenAI를 해제해야 합니다.

    ```bash
    deepeval unset-azure-openai
    ```

!!! tip "설정 영구 저장"
    선택적 `--save` 플래그로 CLI 설정을 영구 저장할 수 있습니다.
    [플래그와 구성 -> CLI 설정 영구 저장](../../docs/evaluation-flags-and-configs.md#persisting-cli-settings-with---save)을 참고하세요.

### 코드에서

또는 `deepeval` 모델 모음의 `AzureOpenAIModel`을 사용해 코드에서 모델을 직접 지정할 수 있습니다.

!!! tip "Tip"
    이 방식은 특정 지표에 별도의 모델을 사용해야 할 때 이상적입니다.

<!-- -->

=== "Python"

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import AzureOpenAIModel

        model = AzureOpenAIModel(
            model="gpt-4.1",
            deployment_name="Test Deployment",
            api_key="Your Azure OpenAI API Key",
            api_version="2025-01-01-preview",
            base_url="https://example-resource.azure.openai.com/",
            temperature=0
        )

        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `AzureOpenAIModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **9개**입니다.

        - [선택 사항] `model`: 사용할 Azure OpenAI 모델의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_key`: Azure OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_OPENAI_API_KEY`이며, `azure_ad_token`과 `azure_ad_token_provider`도 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `azure_ad_token`: Azure Ad Token을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_OPENAI_AD_TOKEN`이며, `api_key`와 `azure_ad_token_provider`도 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `azure_ad_token_provider`: 자격 증명에 사용할 수 있는 `AsyncAzureADTokenProvider` 또는 `AzureADTokenProvider` 콜백입니다[(사용 예시 참고)](https://github.com/openai/openai-python/blob/main/examples/azure_ad.py#L20). `api_key`와 `azure_ad_token`도 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `base_url`: Azure OpenAI 엔드포인트 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_OPENAI_ENDPOINT`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 부동소수점 수입니다. 전달하지 않으면 기본값은 `TEMPERATURE`이며, 설정되어 있지 않으면 `0.0`으로 되돌아갑니다.
        - [선택 사항] `cost_per_input_token`: 제공된 모델의 입력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `OPENAI_COST_PER_INPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 제공된 모델의 출력 토큰당 비용을 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `OPENAI_COST_PER_OUTPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `deployment_name`: Azure OpenAI 배포의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_DEPLOYMENT_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `api_version`: 배포에서 사용하는 OpenAI API 버전을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_VERSION`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `generation_kwargs`: Azure OpenAI의 `chat.completions.create(...)`와 `beta.chat.completions.parse(...)` 호출에 전달하는 추가 생성 매개변수의 딕셔너리입니다.

        매개변수는 초기화할 때 모델에 명시적으로 전달하거나 선택적 설정으로 구성할 수 있습니다. **필수** 매개변수는 런타임에 필요하지만, 생성자 인수로 명시적으로 제공하거나 `deepeval` 설정/환경 변수로 제공할 수 **있습니다**(생성자 인수가 우선). Azure OpenAI 관련 환경 변수는 [환경 변수와 설정](../../docs/evaluation-flags-and-configs.md#model-settings-azure-openai)을 참고하세요.

    === "ENV"

        `deepeval`에서 어떤 Azure OpenAI 모델이든 직접 사용하려면 `env`에 `USE_AZURE_OPENAI=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="gpt-4.1",
        )
        ```

        위와 같이 Azure OpenAI 모델을 사용하려면 `AZURE_OPENAI_API_KEY` 같은 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AzureOpenAIModel } from "deepeval/models";

        const model = new AzureOpenAIModel({
          model: "gpt-4.1",
          deployment: "Test Deployment",
          apiKey: "Your Azure OpenAI API Key",
          apiVersion: "2025-01-01-preview",
          endpoint: "https://example-resource.azure.openai.com/",
          temperature: 0,
        });

        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `AzureOpenAIModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

        - [선택 사항] `model`: 배포가 제공하는 Azure OpenAI 모델의 이름을 지정하는 문자열입니다. `deepeval`의 모델 레지스트리에서 가격과 기능을 조회하는 데 사용하며, `deployment`를 전달하지 않으면 배포 이름으로 사용합니다.
        - [선택 사항] `deployment`: 요청을 라우팅하는 데 사용하는 Azure OpenAI 배포의 이름을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `model`, `AZURE_DEPLOYMENT_NAME`, `AZURE_MODEL_NAME` 순서로 정해지며, 설정되어 있지 않으면 오류를 발생시킵니다.
        - [선택 사항] `endpoint`: Azure OpenAI 엔드포인트 URL을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_OPENAI_ENDPOINT`이며, 설정되어 있지 않으면 오류를 발생시킵니다.
        - [선택 사항] `apiKey`: Azure OpenAI API 키를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AZURE_OPENAI_API_KEY`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `apiVersion`: 배포에서 사용하는 OpenAI API 버전을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `OPENAI_API_VERSION`입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `costPerInputToken`: 제공된 모델의 입력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 제공된 모델의 출력 토큰당 비용을 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 Azure OpenAI의 `chat.completions.create(...)` 호출에 그대로 전달되므로, `deepeval`이 이름을 지정하지 않은 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new AzureOpenAIModel({
          model: "gpt-4.1",
          top_p: 0.9,
          seed: 42,
        });
        ```

    === "ENV"

        `deepeval`은 임포트할 때 `.env.local`, `.env` 순서로 자동 로드하므로 Azure OpenAI 구성을 코드 밖에 완전히 둘 수 있습니다.

        ```bash
        # .env.local
        AZURE_OPENAI_ENDPOINT=https://example-resource.azure.openai.com/
        AZURE_OPENAI_API_KEY=<your-azure-openai-api-key>
        AZURE_DEPLOYMENT_NAME=Test Deployment
        AZURE_MODEL_NAME=gpt-4.1
        OPENAI_API_VERSION=2025-01-01-preview
        ```

        그런 다음 인수 없이 모델을 만들어 아무 지표에나 전달하세요.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AzureOpenAIModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new AzureOpenAIModel(),
        });
        ```

    <!-- -->

!!! tip "Tip"
    추가 생성 매개변수를 전달하기 전에, 모델과 모델 제공자가 지원하는 매개변수를 [공식 문서](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/reference#request-body)에서 다시 확인하는 것을 권장합니다.

### 사용할 수 있는 Azure OpenAI 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Azure OpenAI의 공식 문서를 참고하세요.

아래는 자주 사용하는 Azure OpenAI 모델의 목록입니다.

- `gpt-4.1`
- `gpt-4.5-preview`
- `gpt-4o`
- `gpt-4o-mini`
- `gpt-4`
- `gpt-4-32k`
- `gpt-35-turbo`
- `gpt-35-turbo-16k`
- `gpt-35-turbo-instruct`
- `o1`
- `o1-mini`
- `o1-preview`
- `o3-mini`
