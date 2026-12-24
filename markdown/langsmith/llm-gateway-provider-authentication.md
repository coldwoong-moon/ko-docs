<!-- 원문: https://docs.langchain.com/langsmith/llm-gateway-provider-authentication | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 제공자 인증

LLM Gateway가 각 모델 제공자에 인증하는 방식을 선택하고, 제공자 키를 워크스페이스 시크릿으로 추가하고, 제공자 자격 증명 오류를 해결합니다.

!!! note

    LLM Gateway는 [베타](release-stages.md)입니다.

제공자 인증은 [LLM Gateway](llm-gateway.md)가 사용자를 대신하여 모델 제공자를 호출할 때 사용하는 자격 증명입니다. LangSmith가 이 자격 증명을 보유하므로 개발자와 에이전트에는 제공자 키의 사본이 전혀 필요하지 않습니다.

각 게이트웨이 요청은 두 계층의 인증을 거칩니다.

- 호출자는 LangSmith API 키로 [게이트웨이에 인증](llm-gateway-authentication.md)합니다.
- 그런 다음 게이트웨이는 이 페이지에서 설명하는 자격 증명 소스 중 하나로 제공자에 인증합니다.

## 자격 증명 소스 선택하기

각 요청은 다음 자격 증명 소스 중 하나를 사용합니다. 소스마다 청구 주체가 다릅니다.

| 소스 | 자격 증명 보유자 | 호출 비용 청구 주체 | 설정 |
| --- | --- | --- | --- |
| 자체 제공자 키 | LangSmith(워크스페이스 시크릿으로 보유) | 제공자(사용자의 계정에 청구) | [제공자 키 추가하기](#add-a-provider-key) |
| 워크로드 ID 페더레이션 | 없음. 제공자가 LangSmith가 서명한 토큰을 신뢰합니다 | 제공자(사용자의 계정에 청구) | [워크로드 ID 페더레이션 사용하기](#use-workload-identity-federation) |
| [모델 구성](llm-gateway-model-configurations.md)(`custom/<name>`) | LangSmith(구성에 지정된 시크릿으로 보유) | 제공자(사용자의 계정에 청구) | 구성을 만듭니다 |
| [Gateway Credits](llm-gateway-credits.md) | LangChain | LangSmith(사용자의 LangSmith 계정에 청구) | 제공자 자격 증명 없음 |
| [Claude 구독](llm-gateway-coding-agents.md#use-claude-subscription-oauth) | 각 요청과 함께 전송되는 사용자의 Claude Code 로그인 | Anthropic(사용자의 구독에 청구) | Claude Code 전용 |

게이트웨이는 요청을 보고 소스를 선택합니다.

- **모델 ID**: `anthropic/claude-opus-5` 같은 `<provider>/<model>` ID는 해당 제공자에 대한 워크로드 ID 또는 제공자 키를 사용합니다. `custom/<name>` ID는 구성의 시크릿을 사용합니다. `moonshotai/kimi-k3`처럼 [Gateway Credits](llm-gateway-credits.md#available-models)에 나열된 호스팅 모델 ID는 Gateway Credits를 사용합니다.
- **Claude 구독**: 요청에 Anthropic OAuth 토큰이 있으면 게이트웨이는 이를 Anthropic으로 전달하고 워크스페이스의 `ANTHROPIC_API_KEY`를 불러오지 않습니다.

## 제공자 키 추가하기

게이트웨이는 호출자의 API 키가 속한 워크스페이스의 시크릿에서 제공자 키를 읽습니다. 제공자를 호출하는 각 워크스페이스에는 해당 제공자 키의 자체 사본이 필요합니다. `<provider>/<model>` 호출의 경우 게이트웨이는 조직 제공자 키로 폴백하지 않습니다. 조직 시크릿은 [조직 범위 모델 구성](llm-gateway-model-configurations.md)과 [조직에 설정된 워크로드 ID](#use-workload-identity-federation)에만 적용됩니다.

제공자 키를 추가하려면 해당 워크스페이스의 [시크릿 관리 권한](workspace-secrets.md#required-permission)이 필요합니다. [워크스페이스 시크릿을 추가](workspace-secrets.md#add-a-secret)하고 **Provider**에서 제공자를 선택하면 시크릿 이름이 채워집니다.

게이트웨이는 다음 시크릿 이름을 읽습니다.

| 제공자 | 시크릿 이름 |
| --- | --- |
| Anthropic | `ANTHROPIC_API_KEY` 또는 [워크로드 ID](#use-workload-identity-federation) |
| AWS Bedrock | `AWS_IAM_ROLE_ARN`, 액세스 키, `AWS_BEARER_TOKEN_BEDROCK` 또는 워크로드 ID. [Amazon Bedrock 구성하기](#configure-amazon-bedrock)를 참고하세요. |
| Azure Foundry | `AZURE_FOUNDRY_API_KEY`와 `AZURE_FOUNDRY_RESOURCE_NAME`. Entra ID 또는 워크로드 ID는 [Azure Foundry 구성하기](#configure-azure-foundry)를 참고하세요. |
| Baseten | `BASETEN_API_KEY` |
| DeepSeek | `DEEPSEEK_API_KEY` |
| Fireworks | `FIREWORKS_API_KEY` |
| Gemini Enterprise Agent Platform | `GOOGLE_VERTEX_AI_WEB_CREDENTIALS` 또는 워크로드 ID. [Gemini Enterprise Agent Platform 구성하기](#configure-gemini-enterprise-agent-platform)를 참고하세요. |
| Google Gemini | `GOOGLE_API_KEY` |
| Groq | `GROQ_API_KEY` |
| Mistral | `MISTRAL_API_KEY` |
| OpenAI | `OPENAI_API_KEY` 또는 [워크로드 ID](#use-workload-identity-federation) |
| ScaleDown | `SCALEDOWN_API_KEY` |
| TypeSafe | `TYPESAFE_API_KEY` |
| xAI | `XAI_API_KEY` |

워크스페이스 자체나 조직에 어떤 제공자에 대한 제공자 키나 워크로드 ID가 없으면, Simulator는 해당 제공자의 모델을 **Needs key**로 표시하고 요청을 실행하기 전에 키를 요구합니다. 입력한 키는 현재 워크스페이스에 워크스페이스 시크릿으로 저장됩니다.

## 워크로드 ID 페더레이션 사용하기

워크로드 ID 페더레이션(workload identity federation)을 사용하면 LangSmith는 제공자 자격 증명을 저장하지 않습니다. 게이트웨이는 호출할 때마다 워크스페이스나 조직의 이름이 담긴 단기 토큰에 서명하고, 제공자에서 이를 단기 액세스 토큰으로 교환합니다. 제공자에서 LangSmith의 토큰에 대한 신뢰를 설정한 다음, 제공자가 제공하는 ID를 시크릿으로 저장합니다. 이 ID는 자격 증명이 아닙니다.

게이트웨이는 OpenAI, Anthropic, Azure Foundry, Amazon Bedrock, Gemini Enterprise Agent Platform에 대한 워크로드 ID를 지원합니다. 워크로드 ID 시크릿은 게이트웨이만 읽으므로, [Playground](playground-model-providers.md)와 평가자는 계속 제공자 키를 사용합니다.

### 신뢰 설정하기

1. LangSmith에서 제공자를 호출하는 워크스페이스의 [시크릿 페이지](workspace-secrets.md#open-the-secrets-page)를 열고 **+ Secret**을 클릭합니다. 조직의 모든 워크스페이스에 적용하려면 대신 조직의 시크릿 페이지를 사용합니다.
1. **Provider**에서 제공자를 선택한 다음 **Workload identity** 방법을 선택합니다. 양식에는 제공자가 LangSmith를 신뢰하는 데 필요한 값이 표시됩니다.

    - **Issuer**: 토큰에 서명하는 LangSmith URL입니다.
    - **Audience**: 제공자의 기본 대상(audience)입니다. Gemini Enterprise Agent Platform은 사용자가 만드는 워크로드 ID 제공자의 대상을 사용합니다.
    - **Subject**: 워크스페이스의 경우 `ws:<workspace-id>:gateway`, 조직의 경우 `org:<organization-id>:gateway`입니다.

1. 아래 표의 제공자별 설명에 따라 제공자에서 이 값으로 신뢰를 만듭니다. 다른 LangSmith 워크스페이스나 조직을 받아들이지 않도록 신뢰를 해당 주체(subject)로 제한합니다.
1. 제공자가 제공하는 ID를 입력하고 **Verify**를 클릭합니다. 게이트웨이는 이 ID로 토큰 교환을 실행하고 제공자가 이를 수락했는지 보고합니다. 확인을 통과하면 교환이 검증된 것이지 모델에 대한 접근이 검증된 것은 아닙니다. Azure Foundry의 경우 리소스 이름을 확인하지 않습니다. Gemini Enterprise Agent Platform의 경우 프로젝트나 위치를 확인하지 않습니다.
1. **Save**를 클릭합니다.

제공자마다 자체 신뢰가 필요하며 자체 ID를 반환합니다. 다음 표는 각 제공자에서 만들 항목과 ID를 담는 시크릿을 보여 줍니다.

| 제공자 | 제공자에서 만들 신뢰 | 시크릿 |
| --- | --- | --- |
| OpenAI | OpenAI 대시보드에서 발급자(issuer)에 대한 ID 제공자와 이를 신뢰하는 서비스 계정을 만듭니다. | `OPENAI_WIF_IDENTITY_PROVIDER_ID`, `OPENAI_WIF_SERVICE_ACCOUNT_ID` |
| Anthropic | Anthropic Console에서 발급자를 신뢰하는 페더레이션 규칙을 만듭니다. 이 규칙은 게이트웨이가 어떤 서비스 계정으로 동작할지 결정합니다. | `ANTHROPIC_WIF_ORGANIZATION_ID`(UUID), `ANTHROPIC_WIF_FEDERATION_RULE_ID`(`fdrl_...`). 선택적으로 `ANTHROPIC_WIF_SERVICE_ACCOUNT_ID`(`svac_...`)와 `ANTHROPIC_WIF_WORKSPACE_ID`(`wrkspc_...`). 후자는 규칙이 둘 이상의 Anthropic 워크스페이스에 적용될 때 필수입니다. |
| Azure Foundry | Microsoft Entra ID에서 앱 등록 또는 사용자 할당 관리 ID에 **Other issuer** 시나리오의 페더레이션 자격 증명을 만듭니다. [Entra ID 서비스 주체 사용하기](#use-an-entra-id-service-principal)에 설명된 역할을 할당합니다. | `AZURE_WIF_TENANT_ID`, `AZURE_WIF_CLIENT_ID`, `AZURE_WIF_RESOURCE_NAME`(기본값은 `AZURE_FOUNDRY_RESOURCE_NAME`) |
| Amazon Bedrock | AWS IAM에서 발급자와 대상에 대한 OpenID Connect 제공자를 만들고, 이를 신뢰하며 대상과 주체(`<issuer-host>:sub`)에 대한 조건이 있는 역할을 만듭니다. 역할에 [IAM 역할 사용하기](#use-an-iam-role)의 권한을 부여합니다. | `AWS_WIF_ROLE_ARN`. 선택적으로 `AWS_WIF_REGION`. |
| Gemini Enterprise Agent Platform | Google Cloud에서 발급자에 대한 OIDC 워크로드 ID 풀 제공자를 만들고, 기본 대상을 사용하며 `google.subject`를 `assertion.sub`에 매핑합니다. Gemini Enterprise Agent Platform을 호출할 수 있는 서비스 계정에 대한 Workload Identity User 역할을 해당 주체에만 부여합니다. | `VERTEX_WIF_PROVIDER`, `VERTEX_WIF_SERVICE_ACCOUNT`, `VERTEX_WIF_PROJECT`. 선택적으로 `VERTEX_WIF_LOCATION`. |

### 게이트웨이가 사용하는 자격 증명 이해하기

워크스페이스에 같은 제공자에 대한 워크로드 ID와 제공자 키가 모두 있으면 게이트웨이는 워크로드 ID를 사용합니다. 예를 들어 신뢰가 아직 없거나 설정이 불완전하여 토큰 교환이 실패하면, 게이트웨이는 해당 호출에 대신 키를 사용합니다. 교환이 성공한 다음 제공자가 요청을 거부하면, 게이트웨이는 제공자의 오류를 반환하고 키를 사용하지 않습니다. 따라서 제공자에 신뢰가 생기기 전에 ID를 저장해도 됩니다.

이 폴백 때문에 요청이 성공했다고 해서 워크로드 ID가 작동한다는 뜻은 아닙니다. 키가 요청을 처리했을 수도 있습니다. 키를 제거하기 전에 다음을 수행하세요.

- 워크로드 ID 시크릿에서 **Verify**를 클릭하고 교환이 통과하는지 확인합니다.
- 워크스페이스의 Playground나 평가자가 해당 제공자를 호출하면 키를 유지합니다. 이들은 워크로드 ID를 읽지 않습니다.

조직에 저장된 워크로드 ID는 해당 제공자에 대한 자체 자격 증명이 없는 각 워크스페이스에 적용됩니다. 워크스페이스 자체의 워크로드 ID나 제공자 키는 불완전하더라도 우선합니다. `AZURE_WIF_TENANT_ID`만 있는 경우처럼 제공자의 시크릿 중 일부만 보유한 워크스페이스는 해당 제공자에 대해 조직의 워크로드 ID를 사용하지 않습니다. 조직 워크로드 ID는 [BYOC](byoc.md) 데이터 플레인의 워크스페이스에는 적용되지 않습니다.

셀프 호스팅 LangSmith에서는 제공자가 발급자 URL에서 LangSmith의 서명 키를 가져오므로, 제공자가 해당 URL에 도달할 수 있어야 합니다. 양식에 발급자가 표시되지 않으면 해당 인스턴스는 워크로드 ID 토큰에 서명하지 않으며 워크로드 ID를 사용할 수 없습니다.

Azure Foundry와 Amazon Bedrock의 경우, 게이트웨이는 저장된 키가 같은 Foundry 리소스 또는 AWS 리전에 도달할 때만 워크로드 ID 대신 그 키를 사용합니다.

## Amazon Bedrock 구성하기

Amazon Bedrock은 [워크로드 ID 페더레이션](#use-workload-identity-federation)과 다른 세 가지 자격 증명 방법을 지원하며, 모두 제공자 양식에서 설정합니다.

| 방법 | 시크릿 | 참고 |
| --- | --- | --- |
| IAM 역할(권장) | `AWS_IAM_ROLE_ARN` | 게이트웨이가 역할을 맡아 단기 자격 증명을 사용하므로 LangSmith는 장기 AWS 시크릿을 저장하지 않습니다. LangSmith Cloud와 BYOC AWS 데이터 플레인에서 사용할 수 있습니다. |
| AWS 자격 증명 | `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`, 임시 자격 증명의 경우 `AWS_SESSION_TOKEN` 추가 | 두 키가 모두 필요합니다. 임시 자격 증명은 만료되면 작동하지 않습니다. |
| Bearer 토큰 | `AWS_BEARER_TOKEN_BEDROCK` | [Amazon Bedrock API 키](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)입니다. |

셀프 호스팅 LangSmith에서 워크스페이스에 Bedrock 시크릿이 없으면, 게이트웨이는 `agent-gateway` 서비스 계정의 IAM 역할 같은 자체 파드의 AWS 자격 증명도 사용할 수 있습니다. Helm 값의 `agentGateway.serviceAccount.annotations`에 역할 어노테이션을 설정하세요.

워크스페이스에 둘 이상의 방법에 대한 시크릿이 있으면 게이트웨이는 워크로드 ID, Bearer 토큰, IAM 역할, AWS 자격 증명, 그리고 셀프 호스팅에서는 파드의 자격 증명 순서로 가장 먼저 찾은 것을 사용합니다. 워크로드 ID 교환이 실패하면 게이트웨이는 저장된 다음 방법이 같은 AWS 리전을 호출할 때만 그 방법을 사용합니다. 파드의 자격 증명으로는 폴백하지 않습니다. 파드의 자격 증명에 의존하는 셀프 호스팅 인스턴스에서는 교환이 실패하면 호출도 실패합니다. 파드의 자격 증명으로 돌아가려면 `AWS_WIF_ROLE_ARN` 시크릿을 삭제하세요.

모든 방법은 선택 사항인 `AWS_BEDROCK_REGION`도 읽으며, 기본값은 `us-east-1`입니다. URL이 아니라 리전 이름만 설정하세요. 설정하지 않았고 모델 ID가 `eu.`로 시작하는 것과 같은 [교차 리전 추론 프로필](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)이면, 게이트웨이는 해당 프로필의 지역에 있는 리전을 사용합니다.

### IAM 역할 사용하기

!!! note

    IAM 역할 방법은 [셀프 호스팅 LangSmith](self-hosted.md)나 BYOC GCP 및 Azure 데이터 플레인에서는 사용할 수 없습니다. 셀프 호스팅에서는 대신 [Amazon Bedrock 구성하기](#configure-amazon-bedrock)에 설명된 대로 게이트웨이 파드에 자체 AWS 자격 증명을 제공하세요. BYOC GCP 및 Azure 데이터 플레인에서는 AWS 자격 증명이나 Bearer 토큰을 사용하세요. [BYOC](byoc.md) AWS 데이터 플레인에서는 역할에 `LangSmithBedrock=true` 태그와 다른 신뢰 정책이 필요합니다. [BYOC의 IAM 신뢰할 수 있는 엔터티](playground-model-providers.md#iam-trusted-entity-on-byoc)를 참고하세요.

LangSmith Cloud에서는 여기서 설정한 `AWS_IAM_ROLE_ARN` 시크릿을 [Playground 및 LLM-as-a-judge 평가자](playground-model-providers.md#iam-trusted-entity-recommended)와 공유합니다. 역할 하나로 세 가지를 모두 처리합니다. 아래 권한은 Playground와 평가자에도 적용됩니다.

게이트웨이가 IAM 역할을 맡을 수 있게 하려면 다음과 같이 합니다.

1. AWS에서 사용하는 Bedrock 모델을 호출할 권한이 있는 IAM 역할을 만듭니다. 게이트웨이는 단기 API 키로 Bedrock을 호출합니다. 따라서 역할에는 `bedrock:CallWithBearerToken`과 `bedrock-mantle:*`도 필요합니다.

    ```json
    {
      "Version": "2012-10-17",
      "Statement": [
        {
          "Effect": "Allow",
          "Action": [
            "bedrock:InvokeModel",
            "bedrock:InvokeModelWithResponseStream",
            "bedrock:CallWithBearerToken",
            "bedrock-mantle:*"
          ],
          "Resource": "*"
        }
      ]
    }
    ```

1. LangSmith에서 Bedrock을 호출하는 워크스페이스의 [시크릿 페이지](workspace-secrets.md#open-the-secrets-page)를 열고 **+ Secret**을 클릭합니다.
1. **Provider**에서 **Amazon Bedrock**을 선택한 다음 **IAM role** 방법을 선택합니다. 역할 ARN을 입력하고, 선택적으로 AWS 리전을 입력합니다.
1. 양식에 표시되는 예시 신뢰 정책을 복사하여 AWS의 역할에 추가합니다. LangSmith Cloud에서는 이 정책이 LangSmith의 AWS 계정이 역할을 맡을 수 있게 합니다. BYOC AWS 데이터 플레인에서는 대신 데이터 플레인의 역할이 해당 역할을 맡을 수 있게 합니다. 두 경우 모두 정책은 외부 ID로 워크스페이스 ID를 요구합니다.
1. **Save**를 클릭합니다.

역할이 더 많은 작업을 허용하더라도 게이트웨이는 각 세션을 Bedrock 작업으로 제한합니다. 세션은 한 시간 동안 지속되며 게이트웨이가 자동으로 갱신합니다. AWS CloudTrail에서 세션 이름은 `langsmith-gw-` 뒤에 워크스페이스 ID가 붙은 형태입니다.

### Bedrock 설정 확인하기

Bedrock 콘솔의 모델 ID를 사용하여 `bedrock/<model-id>` 모델 ID로 테스트 요청을 보내세요. 다음 오류는 자격 증명에 문제가 있음을 나타냅니다.

- **`bedrock credentials not found`와 함께 `400`**: 워크스페이스에 Bedrock 시크릿이 없습니다. 다른 제공자는 키가 없을 때 `424`를 반환하지만, Bedrock은 여기서 `400`을 반환합니다.
- **`incomplete AWS access-key credentials`와 함께 `400`**: `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY` 중 하나가 없습니다.
- **`STS denied AssumeRole for the configured Bedrock role`과 함께 `403`**: 역할의 신뢰 정책이 LangSmith를 허용하지 않거나 외부 ID가 워크스페이스 ID가 아닙니다. 셀프 호스팅 LangSmith에서는 신뢰 정책이 대신 파드 자체의 ID를 허용해야 합니다.

## Azure Foundry 구성하기

Azure Foundry는 API 키, Microsoft Entra ID 서비스 주체(service principal) 또는 [워크로드 ID 페더레이션](#use-workload-identity-federation)을 지원합니다. 서비스 주체 인증과 워크로드 ID를 사용하면 [로컬 인증을 비활성화](https://learn.microsoft.com/en-us/azure/ai-services/disable-local-auth)한 리소스를 사용할 수 있습니다.

API 키와 서비스 주체 방법에는 `AZURE_FOUNDRY_RESOURCE_NAME`이 필요합니다. 워크로드 ID는 `AZURE_WIF_RESOURCE_NAME`을 읽으며, 설정되지 않았으면 `AZURE_FOUNDRY_RESOURCE_NAME`을 사용합니다. 둘 중 어느 것이든 URL이나 배포 이름이 아니라 Azure 리소스 이름으로 설정하세요. 게이트웨이는 Azure 퍼블릭 클라우드의 `<resource-name>.openai.azure.com`으로 요청을 보냅니다.

API 키 인증의 경우 [제공자 키 추가하기](#add-a-provider-key)에 설명된 대로 Azure Foundry 제공자 양식을 통해 `AZURE_FOUNDRY_API_KEY`와 `AZURE_FOUNDRY_RESOURCE_NAME`을 추가하세요.

### Entra ID 서비스 주체 사용하기

API 키 대신 Entra ID 서비스 주체를 사용하려면 다음과 같이 합니다.

1. Foundry 리소스에 모델을 배포하거나 기존 배포를 사용합니다. 리소스 이름과 배포 이름을 기록합니다. 요청에서 배포 이름을 `model` 값으로 사용합니다.
1. Microsoft Entra ID에 [애플리케이션을 등록](https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app)하거나 기존 앱 등록을 사용합니다. 디렉터리(테넌트) ID와 애플리케이션(클라이언트) ID를 기록합니다.
1. 앱 등록에 [클라이언트 시크릿을 추가](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials)합니다. 시크릿의 ID가 아니라 값을 기록합니다.
1. Foundry 리소스 안의 프로젝트가 아니라 Foundry 리소스에서 `Foundry User` 역할(이전 이름은 `Azure AI User`)을 [앱의 서비스 주체에 할당](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry)합니다. 일반 `Owner`, `Contributor`, `Reader` 역할은 [모델 호출 권한을 부여](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry#permissions-for-each-built-in-role)하지 않습니다.
1. LangSmith에서 Azure 요청을 라우팅하는 워크스페이스의 [시크릿 페이지](workspace-secrets.md#open-the-secrets-page)를 열고 다음 각 항목을 사용자 지정 시크릿으로 추가합니다.

    | 시크릿 이름 | 값 |
    | --- | --- |
    | `AZURE_FOUNDRY_RESOURCE_NAME` | Azure 리소스 이름. |
    | `AZURE_TENANT_ID` | 디렉터리(테넌트) ID. |
    | `AZURE_CLIENT_ID` | 애플리케이션(클라이언트) ID. |
    | `AZURE_CLIENT_SECRET` | 클라이언트 시크릿 값. |

    제공자 선택기에서 **Custom**을 선택하여 각 시크릿의 이름과 값을 입력합니다. Azure Foundry 제공자 양식은 API 키와 워크로드 ID 방법을 제공하며 클라이언트 시크릿은 제공하지 않습니다.

1. 워크스페이스에 `AZURE_FOUNDRY_API_KEY`가 설정되어 있으면 제거합니다. 리소스가 API 키 인증을 비활성화한 경우에도 API 키가 서비스 주체 자격 증명보다 우선합니다.

Entra ID 시크릿 세 개가 모두 필요합니다. 게이트웨이는 Azure 액세스 토큰을 자동으로 받아 갱신합니다. 사용자는 Azure 자격 증명이 아니라 계속 자신의 LangSmith API 키로 게이트웨이에 인증합니다.

이 방법은 클라이언트 시크릿을 사용합니다. 클라이언트 시크릿은 만료되므로 Entra ID에서 시크릿을 교체할 때 `AZURE_CLIENT_SECRET`을 업데이트하세요. 시크릿을 저장하지 않으려면 대신 [워크로드 ID 페더레이션](#use-workload-identity-federation)을 사용하세요.

### 설정 확인하기

[게이트웨이 접근 권한을 부여](llm-gateway-authentication.md#grant-permission-to-call-the-gateway)한 후 LangSmith API 키로 게이트웨이를 통해 테스트 요청을 보내세요.

```bash
curl https://gateway.smith.langchain.com/azure/v1/chat/completions \
  --header "Authorization: Bearer $LANGSMITH_API_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "model": "<deployment-name>",
    "messages": [{"role": "user", "content": "Say hello"}]
  }'
```

`chat.completion` 응답이 오면 설정이 확인된 것입니다. 다른 Cloud 리전의 경우 호스트 이름을 [리전 게이트웨이](llm-gateway-how-it-works.md#use-a-regional-gateway)로 바꾸세요.

Azure가 `PermissionDenied`를 반환하면 `Foundry User` 역할이 프로젝트가 아니라 Foundry 리소스에 할당되었는지 확인하세요. 새 역할 할당이 적용되기까지 [최대 10분](https://learn.microsoft.com/en-us/azure/role-based-access-control/troubleshooting#symptom---role-assignment-changes-are-not-being-detected)이 걸릴 수 있습니다.

## Gemini Enterprise Agent Platform 구성하기

제공자 양식에 **Google Vertex AI**로 표시되는 Gemini Enterprise Agent Platform은 JSON 형식의 Google Cloud 서비스 계정 키 또는 [워크로드 ID 페더레이션](#use-workload-identity-federation)으로 인증합니다. 키를 사용하면 게이트웨이가 키를 단기 액세스 토큰으로 교환합니다. 게이트웨이는 Application Default Credentials나 다른 외부 계정 자격 증명 파일을 받지 않습니다. `type`이 `service_account`가 아닌 자격 증명 파일은 `400`을 반환합니다.

서비스 계정 키를 추가하려면 다음과 같이 합니다.

1. Google Cloud에서 사용하는 모델을 호출할 수 있는 서비스 계정의 [서비스 계정 키를 만듭니다](https://cloud.google.com/iam/docs/keys-create-delete).
1. LangSmith에서 제공자를 호출하는 워크스페이스의 [시크릿 페이지](workspace-secrets.md#open-the-secrets-page)를 열고 **+ Secret**을 클릭합니다.
1. **Provider**에서 **Google Vertex AI**를 선택합니다. 키의 JSON 내용을 값으로 붙여 넣고 **Save**를 클릭합니다.

양식은 키를 [Playground](managing-model-configurations.md)가 사용하는 것과 같은 시크릿인 `GOOGLE_VERTEX_AI_WEB_CREDENTIALS`로 저장합니다. 게이트웨이는 `VERTEX_SERVICE_ACCOUNT_JSON`도 읽으며, 둘 다 설정되어 있으면 이를 먼저 사용합니다.

게이트웨이는 선택 사항인 사용자 지정 시크릿 두 개를 읽습니다.

- **`VERTEX_PROJECT`**: 호출할 Google Cloud 프로젝트입니다. 기본값은 키의 `project_id`입니다.
- **`VERTEX_LOCATION`**: `global` 또는 `us-central1` 같은 Google Cloud 리전입니다. 기본값은 `global`입니다.

워크로드 ID를 사용하면 게이트웨이는 `VERTEX_WIF_PROJECT`의 프로젝트와 `VERTEX_WIF_LOCATION`의 위치를 호출합니다. 프로젝트에는 프로젝트 번호가 아니라 프로젝트 ID를 사용하며, 위치의 기본값은 `global`입니다.

셀프 호스팅 LangSmith에서 [GKE 워크로드 ID](self-host-gke-vertex-ai-workload-identity.md)는 게이트웨이에 적용되지 않습니다.

## 제공자 자격 증명 오류 해결하기

게이트웨이는 제공자 오류를 호출자에게 그대로 전달하므로, 대부분의 자격 증명 문제는 제공자 자체의 상태 코드와 오류 본문으로 나타납니다. [`X-LangSmith-Gateway-Metadata`](llm-gateway-api-formats.md#read-response-metadata) 응답 헤더로 둘을 구분할 수 있습니다. 제공자 오류의 경우 이 헤더에 `"outcome":"upstream_error"`와 `"upstream_error_source":"provider_response"`가 포함되고, `upstream_status_code`에 제공자의 상태가 담깁니다.

호출자의 워크스페이스가 도달할 수 있는 제공자를 확인하려면 [`GET /v1/models`](llm-gateway-api-formats.md#list-models)를 호출하세요. 이 호출은 워크스페이스가 제공자 키나 워크로드 ID로 도달할 수 있는 제공자에 대해서만 `<provider>/<model>` ID를 나열합니다.

| 상태 및 응답 | 원인 | 해결 방법 |
| --- | --- | --- |
| `Required workspace secret "<SECRET_NAME>" is missing.`과 함께 `424` | 호출자의 API 키가 속한 워크스페이스에 모델 ID에 있는 제공자의 키가 없습니다. | 해당 워크스페이스에 [제공자 키를 추가](#add-a-provider-key)하거나, 키가 있는 워크스페이스의 API 키를 사용하세요. |
| `incomplete <provider> workload identity configuration`과 함께 `424` | 워크스페이스나 조직에 제공자의 워크로드 ID 시크릿이 일부 있지만 필수 시크릿이 모두 있지는 않습니다. | [신뢰 설정하기](#set-up-the-trust)에 나열된 대로 오류에 표시된 누락된 시크릿을 추가하거나 제공자 키를 추가하세요. |
| OpenAI의 `Incorrect API key provided: sk-...` 같은 제공자의 API 키 오류 또는 `Incorrect API key provided.`와 함께 xAI가 보낸 `400` | LangSmith에 저장된 제공자 키가 유효하지 않거나 취소되었습니다. | 저장된 제공자 키를 교체하세요. |
| 클라이언트의 기본 URL이 게이트웨이로 설정된 상태에서 발생하는 Anthropic의 `invalid x-api-key` | 저장된 Anthropic 키가 유효하지 않거나 취소되었습니다. | 저장된 `ANTHROPIC_API_KEY`를 교체하세요. |

Amazon Bedrock과 Gemini Enterprise Agent Platform은 `424` 대신 누락된 자격 증명의 이름이 담긴 `400`을 반환합니다. [Bedrock 설정 확인하기](#verify-the-bedrock-setup)를 참고하세요.

`401`과 `403`처럼 호출자의 LangSmith API 키에서 발생하는 오류나 게이트웨이를 우회하는 클라이언트의 `invalid x-api-key`는 [인증 오류 해결하기](llm-gateway-authentication.md#fix-authentication-errors)를 참고하세요.

## 함께 보기

- [LLM Gateway에 인증하기](llm-gateway-authentication.md): 호출자가 사용할 LangSmith API 키를 선택하고 보냅니다.
- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 조직의 제공자 키, 권한, 정책을 설정합니다.
- [직접 모델 접근](llm-gateway-direct-model-access.md): 제공자별 게이트웨이 경로를 통해 제공자 API를 호출합니다.
- [셀프 호스팅 LLM Gateway](llm-gateway-self-hosted.md): 셀프 호스팅 LangSmith에서 게이트웨이를 활성화합니다.
