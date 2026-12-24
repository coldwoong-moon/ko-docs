<!-- 원문: https://deepeval.com/integrations/models/amazon-bedrock | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Amazon Bedrock

`deepeval`은 모든 평가 지표에 Bedrock Runtime Converse API로 사용할 수 있는 Amazon Bedrock 모델을 지원합니다. 시작하려면 AWS 자격 증명을 설정해야 합니다.

<!-- -->

=== "Python"

    !!! note "Note"
        `AmazonBedrockModel`에는 `aiobotocore`와 `botocore`가 필요합니다. 없으면 `deepeval`이 설치하라고 안내합니다.

=== "TypeScript"

    !!! note "Note"
        `AmazonBedrockModel`에는 `@aws-sdk/client-bedrock-runtime`이 필요합니다. 없으면 `deepeval`이 설치하라고 안내합니다.

<!-- -->

### API 키 설정하기

`deepeval`의 LLM 기반 평가(LLM을 사용해 평가하는 지표)에 Amazon Bedrock을 사용하려면 CLI에서 `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`를 제공하세요.

```bash
export AWS_ACCESS_KEY_ID=<your-aws-access-key-id>
export AWS_SECRET_ACCESS_KEY=<your-aws-secret-access-key>

```

또는 노트북 환경(예: Jupyter 또는 Colab)에서 작업한다면 셀에서 키를 설정하세요.

```bash
%env AWS_ACCESS_KEY_ID=<your-aws-access-key-id>
%env AWS_SECRET_ACCESS_KEY=<your-aws-secret-access-key>
```

### 코드에서

<!-- -->

=== "Python"

    `deepeval` 지표에 Amazon Bedrock 모델을 사용하려면 `AmazonBedrockModel`을 정의하고 사용할 모델을 지정하세요.

    <!-- -->

    === "Python"

        ```python
        from deepeval.metrics import AnswerRelevancyMetric
        from deepeval.models import AmazonBedrockModel

        model = AmazonBedrockModel(
            model="anthropic.claude-sonnet-4-5-20250929-v1:0",
            region="us-east-1",
            generation_kwargs={"temperature": 0},
        )
        answer_relevancy = AnswerRelevancyMetric(model=model)
        ```

        `AmazonBedrockModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **7개**입니다.

        - [선택 사항] `model`: 호출할 Bedrock 모델 식별자(예: `anthropic.claude-sonnet-4-5-20250929-v1:0`)를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_BEDROCK_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `region`: Bedrock 엔드포인트를 호스팅하는 AWS 리전(예: `us-east-1`)을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_BEDROCK_REGION`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `aws_access_key_id`: AWS Access Key ID를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_ACCESS_KEY_ID`이며, 그것도 없으면 AWS 기본 자격 증명 체인으로 되돌아갑니다.
        - [선택 사항] `aws_secret_access_key`: AWS Secret Access Key를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_SECRET_ACCESS_KEY`이며, 그것도 없으면 AWS 기본 자격 증명 체인으로 되돌아갑니다.
        - [선택 사항] `cost_per_input_token`: 입력 토큰당 비용을 USD로 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `AWS_BEDROCK_COST_PER_INPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `cost_per_output_token`: 출력 토큰당 비용을 USD로 지정하는 부동소수점 수입니다. `deepeval`의 모델 비용 레지스트리에 있으면 기본값은 `AWS_BEDROCK_COST_PER_OUTPUT_TOKEN`이고, 없으면 `None`입니다.
        - [선택 사항] `generation_kwargs`: Bedrock에 `inferenceConfig`로 보내는 생성 매개변수의 딕셔너리입니다. 사용할 수 있는 키는 선택한 Bedrock 모델에 따라 다를 수 있습니다. [AWS Bedrock 추론 매개변수 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-parameters.html)를 참고하세요.

        매개변수는 초기화할 때 모델에 명시적으로 전달하거나 선택적 설정으로 구성할 수 있습니다. **필수** 매개변수는 런타임에 필요하지만, 생성자 인수로 명시적으로 제공하거나 `deepeval` 설정/환경 변수로 제공할 수 **있습니다**(생성자 인수가 우선). Bedrock 관련 환경 변수는 [환경 변수와 설정](../../docs/evaluation-flags-and-configs.md#model-settings-aws-amazon-bedrock)을 참고하세요.

        !!! tip "Tip"
            `temperature`, `topP`, `maxTokens` 같은 생성 매개변수는 `generation_kwargs`로 전달하세요(`inferenceConfig`로 전송됩니다).

            `AmazonBedrockModel(...)`에 전달한 추가 `**kwargs`는 내부의 Bedrock 클라이언트(aiobotocore/botocore)에 전달되며, 생성 매개변수로 취급되지 **않습니다**.

    === "ENV"

        `deepeval`에서 어떤 Amazon Bedrock 모델이든 직접 사용하려면 `env`에 `USE_AWS_BEDROCK_MODEL=1`을 설정하고 지표를 초기화할 때 원하는 모델의 이름을 전달하기만 하면 됩니다.

        ```python
        from deepeval.metrics import AnswerRelevancyMetric

        answer_relevancy = AnswerRelevancyMetric(
            model="anthropic.claude-sonnet-4-5-20250929-v1:0",
        )
        ```

        위에 표시된 대로 Amazon Bedrock 모델을 사용하려면 `AWS_ACCESS_KEY_ID`, `AWS_SESSION_TOKEN` 등 다른 필요한 변수도 설정해야 합니다.

    <!-- -->

=== "TypeScript"

    `deepeval` 지표에 Amazon Bedrock 모델을 사용하려면 `AmazonBedrockModel`을 정의하고 사용할 모델을 지정하세요.

    <!-- -->

    === "TypeScript"

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AmazonBedrockModel } from "deepeval/models";

        const model = new AmazonBedrockModel({
          model: "anthropic.claude-sonnet-4-5-20250929-v1:0",
          region: "us-east-1",
          temperature: 0,
        });
        const answerRelevancy = new AnswerRelevancyMetric({ model });
        ```

        `AmazonBedrockModel`을 만들 때 필수 매개변수는 **0개**, 선택적 매개변수는 **8개**입니다.

        - [선택 사항] `model`: 호출할 Bedrock 모델 식별자(예: `anthropic.claude-sonnet-4-5-20250929-v1:0`)를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_BEDROCK_MODEL_NAME`이며, 설정되어 있지 않으면 런타임에 오류를 발생시킵니다.
        - [선택 사항] `region`: Bedrock 엔드포인트를 호스팅하는 AWS 리전(예: `us-east-1`)을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_BEDROCK_REGION`, 그다음 `AWS_REGION`이며, 설정되어 있지 않으면 `us-east-1`로 되돌아갑니다.
        - [선택 사항] `awsAccessKeyId`: AWS Access Key ID를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_ACCESS_KEY_ID`이며, 그것도 없으면 AWS 기본 자격 증명 체인으로 되돌아갑니다.
        - [선택 사항] `awsSecretAccessKey`: AWS Secret Access Key를 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_SECRET_ACCESS_KEY`이며, 그것도 없으면 AWS 기본 자격 증명 체인으로 되돌아갑니다.
        - [선택 사항] `awsSessionToken`: 임시 자격 증명을 위한 AWS 세션 토큰을 지정하는 문자열입니다. 전달하지 않으면 기본값은 `AWS_SESSION_TOKEN`입니다.
        - [선택 사항] `temperature`: 모델 온도를 지정하는 숫자입니다. 기본값은 `0`입니다. 요청에서 완전히 생략하려면 `null`을 전달하세요. 이 매개변수를 거부하는 추론 모델에 필요합니다.
        - [선택 사항] `costPerInputToken`: 입력 토큰당 비용을 USD로 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.
        - [선택 사항] `costPerOutputToken`: 출력 토큰당 비용을 USD로 지정하는 숫자입니다. 기본값은 `deepeval`의 모델 비용 레지스트리에 있는 가격이며, 없으면 `null`입니다.

        그 밖에 전달하는 모든 키는 Bedrock에 `inferenceConfig`로 전송되므로, 생성 매개변수는 나머지와 나란히 넣으면 됩니다.

        ```typescript
        const model = new AmazonBedrockModel({
          model: "anthropic.claude-sonnet-4-5-20250929-v1:0",
          topP: 0.9,
          maxTokens: 512,
        });
        ```

        사용할 수 있는 키는 선택한 Bedrock 모델에 따라 다릅니다. [AWS Bedrock 추론 매개변수 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-parameters.html)를 참고하세요.

    === "ENV"

        모든 옵션은 환경 변수로 뒷받침되므로, `env`에 `AWS_BEDROCK_MODEL_NAME`, `AWS_BEDROCK_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`를 설정하고 인수 없이 모델을 만들 수 있습니다.

        ```typescript
        import { AnswerRelevancyMetric } from "deepeval/metrics";
        import { AmazonBedrockModel } from "deepeval/models";

        const answerRelevancy = new AnswerRelevancyMetric({
          model: new AmazonBedrockModel(),
        });
        ```

    <!-- -->

### 사용할 수 있는 Amazon Bedrock 모델

!!! note "Note"
    이 목록은 사용할 수 있는 모델 중 일부만 표시합니다. 전체 목록은 Amazon Bedrock의 공식 문서를 참고하세요.

아래는 자주 사용하는 Amazon Bedrock 파운데이션 모델의 목록입니다.

- `anthropic.claude-opus-4-20250514-v1:0`
- `anthropic.claude-opus-4-1-20250805-v1:0`
- `anthropic.claude-sonnet-4-20250514-v1:0`
- `anthropic.claude-sonnet-4-5-20250929-v1:0`
- `anthropic.claude-haiku-4-5-20251001-v1:0`
- `amazon.titan-text-express-v1`
- `amazon.titan-text-premier-v1:0`
- `amazon.nova-micro-v1:0`
- `amazon.nova-lite-v1:0`
- `amazon.nova-pro-v1:0`
- `amazon.nova-premier-v1:0`
- `meta.llama4-maverick-17b-instruct-v1:0`
- `meta.llama4-maverick-17b-instruct-128k-v1:0`
- `meta.llama4-scout-17b-instruct-v1:0`
- `meta.llama4-scout-17b-instruct-128k-v1:0`
- `mistral.mistral-large-2407-v1:0`
- `mistral.mistral-large-2411-v1:0`
- `mistral.pixtral-large-2411-v1:0`
- `mistral.pixtral-large-2502-v1:0`
- `mistral.pixtral-large-2511-v1:0`
- `openai.gpt-oss-20b-1:0`
- `openai.gpt-oss-120b-1:0`
