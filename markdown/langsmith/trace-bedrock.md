<!-- 원문: https://docs.langchain.com/langsmith/trace-bedrock | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Amazon Bedrock으로 추적하기

이 안내에서는 네이티브 AWS SDK를 사용해 [Amazon Bedrock](https://aws.amazon.com/bedrock) 모델 호출을 LangSmith로 추적하는 방법을 보여 줍니다. LangSmith는 [LangChain의 Bedrock 통합](https://docs.langchain.com/oss/python/integrations/providers/aws)과도 매끄럽게 동작합니다. 두 방식 모두 다음에 대한 인사이트를 제공합니다.

- 요청 및 응답 페이로드
- 토큰 사용량과 비용
- 지연 시간과 성능 지표
- 필터링과 분석을 위한 사용자 지정 태그와 메타데이터
- 다단계 체인과 에이전트 워크플로

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 설치

=== "pip"

    ```bash
    pip install boto3 langsmith
    ```

이 통합은 네이티브 AWS SDK를 LangSmith의 추적 기능과 함께 사용합니다. Python에서는 [`boto3`](https://pypi.org/project/boto3/)(Python용 AWS SDK)와 [`langsmith`](https://pypi.org/project/langsmith/)를 함께 사용해 트레이스를 수집합니다. JavaScript/TypeScript에서는 [`@aws-sdk/client-bedrock-runtime`](https://www.npmjs.com/package/@aws-sdk/client-bedrock-runtime)을 [`langsmith`](https://www.npmjs.com/package/langsmith) 패키지와 함께 사용합니다. 두 구현 모두 파운데이션 모델과 상호작용하는 통합 인터페이스를 제공하는 [Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)를 사용합니다.

## 설정

LangSmith 추적을 활성화하려면 [LangSmith API 키](create-account-api-key.md), 에이전트 식별자, 환경을 설정합니다. Bedrock에 인증하기 위한 AWS 자격 증명도 설정해야 합니다.

### LangSmith 설정

에이전트로 트레이스를 보내려면 Python에서는 `langsmith>=0.14.9`, TypeScript에서는 `langsmith@>=0.11.0`이 필요합니다.

```bash
export LANGSMITH_API_KEY=<your_langsmith_api_key>
export LANGSMITH_AGENT_ID="<your-agent-id>"
export LANGSMITH_AGENT_ENVIRONMENT="local"
export LANGSMITH_TRACING=true
```

LangSmith API 키는 [smith.langchain.com](https://smith.langchain.com)에서 **Settings** > **API Keys**로 이동해 발급받을 수 있습니다. 에이전트 식별자와 환경은 트레이스가 나타나는 위치를 선택합니다.

### AWS 자격 증명

Bedrock에 인증하기 위한 AWS 자격 증명을 설정합니다. Bedrock 접근이 활성화된 AWS 계정이 필요합니다. [AWS 설정 안내](https://docs.aws.amazon.com/bedrock/latest/userguide/setting-up.html)에 따라 자격 증명을 만들고 [모델 접근을 활성화](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html)하세요.

```bash
export AWS_ACCESS_KEY_ID=<your_aws_access_key_id>
export AWS_SECRET_ACCESS_KEY=<your_aws_secret_key>
export AWS_SESSION_TOKEN=<your_session_token> # only if using temporary credentials
export AWS_DEFAULT_REGION=<your_bedrock_region> # e.g., us-east-1 or us-west-2
```

## 추적 설정하기

환경 변수를 설정하고 나면 LangSmith의 `@traceable` 데코레이터(Python)나 `traceable` 함수(TypeScript)로 호출 함수를 감싸 Bedrock 모델 호출을 추적할 수 있습니다.

다음 예제는 LangSmith 추적과 함께 Bedrock Converse API를 사용하는 방법을 보여 줍니다. Converse API는 AWS가 권장하는 파운데이션 모델용 통합 인터페이스로, 여러 모델 제공자에 걸쳐 일관된 요청 및 응답 처리를 제공합니다. 사용자 지정 태그와 메타데이터로 트레이스를 보강할 수 있습니다. 태그는 트레이스를 분류하는 데 도움이 되고(예: 환경, 기능, 테스트 유형별), 메타데이터를 사용하면 자세한 컨텍스트를 위한 임의의 키-값 쌍을 첨부할 수 있습니다.

=== "Python"

    ```python
    import boto3
    from langsmith import traceable

    # Initialize Bedrock runtime client (ensure AWS creds and region are set)
    bedrock = boto3.client("bedrock-runtime", region_name="us-east-1")
    model_id = "anthropic.claude-haiku-4-5-20251001-v1:0"  # Example Bedrock model ID

    # Decorate the model invocation function to auto-capture a trace with tags/metadata
    @traceable(tags=["aws-bedrock", "langsmith", "integration-test"],
               metadata={"env": "dev", "model_provider": "bedrock", "model_id": "claude-haiku-4-5"})
    def generate_text(prompt: str) -> str:
        # Prepare a single-turn conversation input for the Converse API
        messages = [
            {"role": "user", "content": [{"text": prompt}]}
        ]
        # Invoke the Bedrock model using the unified Converse API
        response = bedrock.converse(
            modelId=model_id,
            messages=messages,
            inferenceConfig={"maxTokens": 512, "temperature": 0.5, "topP": 0.9}
        )
        # Extract the model's reply text from the response
        output_text = response["output"]["message"]["content"][0]["text"]
        return output_text

    # Call the traced function with a prompt
    result = generate_text("How can I trace AWS Bedrock model outputs to LangSmith for debugging?")
    print(result)
    ```

=== "Python"

    - `boto3.client("bedrock-runtime")`은 Bedrock Runtime 클라이언트를 만듭니다.
    - `converse` 메서드는 지정한 모델에 채팅 프롬프트(메시지 리스트)를 보내고 구조화된 응답을 반환합니다.
    - `generate_text` 함수는 `@traceable`로 데코레이트되어 각 호출을 LangSmith에 트레이스로 기록합니다(함수 이름을 기본 트레이스 이름으로 사용).
    - 사용자 지정 태그(`aws-bedrock`, `langsmith`, `integration-test`)와 메타데이터(환경, 모델 정보)가 데코레이터에 전달되어 LangSmith UI에서 필터링할 수 있도록 트레이스 레코드에 첨부됩니다.
    - (`LANGSMITH_TRACING=true`와 API 키를 설정하고) 이 코드를 실행하면 LangSmith가 입력 프롬프트, 모델 출력, 토큰 사용량, 지연 시간을 자동으로 수집합니다.

## LangSmith에서 트레이스 보기

코드를 실행한 뒤 [smith.langchain.com](https://smith.langchain.com)에서 에이전트와 환경을 선택하고 **Tracing**을 열어 트레이스를 확인합니다. 각 트레이스에는 다음이 포함됩니다.

- **요청 세부 정보**: 입력 메시지, 모델 매개변수, 설정
- **응답 세부 정보**: 모델 출력, 토큰 사용량, 응답 메타데이터
- **성능 지표**: 지연 시간, 초당 토큰 수, 비용 추정치
- **사용자 지정 메타데이터**: `@traceable` 데코레이터에 제공한 태그와 메타데이터

태그(예: `aws-bedrock` 또는 `integration-test`)로 트레이스를 필터링하거나, 메타데이터 필드로 검색하거나, 특정 트레이스를 자세히 살펴보며 문제를 디버깅할 수 있습니다.

## 다음 단계

- 평가, 데이터셋, 피드백을 포함한 [LangSmith 기능](observability.md) 더 알아보기
- 도구 호출, 스트리밍, 프롬프트 캐싱 같은 [Bedrock 모델 기능](https://docs.aws.amazon.com/bedrock/latest/userguide/models-features.html) 살펴보기
- 확장 사고와 인용 같은 고급 기능은 [LangChain Bedrock 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock) 살펴보기
