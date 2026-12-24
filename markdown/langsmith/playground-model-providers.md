<!-- 원문: https://docs.langchain.com/langsmith/playground-model-providers | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델 제공자

LangSmith 플레이그라운드와 LLM-as-a-judge 평가자에 사용할 모델 제공자를 구성합니다.

[플레이그라운드](prompt-engineering-concepts.md#playground)는 다양한 모델 제공자를 지원합니다. 제공자를 선택하고, 원하는 설정을 구성하고, 이 구성을 저장해 여러 프롬프트에서 재사용할 수 있습니다.

!!! note

    플레이그라운드 요청을 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway)를 통해 보내려면 제공자로 **LangSmith Gateway**를 선택하세요. 이 페이지의 제공자들은 워크스페이스 비밀을 사용해 모델 제공자를 직접 호출하므로, 게이트웨이 정책과 [폴백 체인](https://docs.langchain.com/langsmith/llm-gateway-fallbacks#set-fallbacks-for-a-prompt)이 적용되지 않습니다.

이 페이지에서 사용할 수 있는 제공자와 구성 옵션의 목록을 확인하세요.

- [Amazon Bedrock](#amazon-bedrock)
- [Anthropic](#anthropic)
- [Azure OpenAI](#azure-openai)
- [Databricks](#databricks)
- [DeepSeek](#deepseek)
- [Fireworks](#fireworks)
- [Google Gemini](#google-gemini)
- [Gemini Enterprise Agent Platform](#gemini-enterprise-agent-platform)
- [Groq](#groq)
- [Mistral AI](#mistral-ai)
- [OpenAI](#openai)
- [OpenAI 호환 엔드포인트](#openai-compatible-endpoint)
- [XAI](#xai)

모델 구성을 만들고 관리하는 자세한 방법은 [프롬프트 설정 구성하기](managing-model-configurations.md) 페이지를 참고하세요.

## Amazon Bedrock

이 모델을 사용하기 전에 AWS 자격 증명, [IAM 역할](https://docs.aws.amazon.com/bedrock/latest/userguide/security-iam.html) 또는 [Amazon Bedrock API 키](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html)가 있는지 확인하세요.

### 인증

Amazon Bedrock은 세 가지 인증 방법을 지원합니다. 오래 유지되는 AWS 접근 키를 LangSmith와 공유하지 않아도 되므로 **IAM 신뢰 엔터티가 권장되는 방법입니다**.

#### IAM 신뢰 엔터티(권장)

!!! note

    **[셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted) 또는 GCP나 Azure의 [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 사용할 수 없습니다.** 대신 접근 키나 Bedrock API 키를 사용하세요. BYOC AWS 데이터 플레인에서는 아래 단계 대신 [BYOC의 IAM 신뢰 엔터티](#iam-trusted-entity-on-byoc)를 따르세요.

IAM 신뢰 엔터티 인증에서는 AWS 계정에 IAM 역할을 만들고 LangSmith가 그 역할을 맡도록 허용합니다. LangSmith에는 접근 키가 저장되지 않습니다. 대신 LangSmith는 요청마다 [AWS STS](https://docs.aws.amazon.com/STS/latest/APIReference/welcome.html)를 사용해 역할을 맡습니다.

여기서 설정한 `AWS_IAM_ROLE_ARN` 비밀은 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-an-iam-role)에서도 읽습니다. 역할 하나로 플레이그라운드, LLM-as-a-judge 평가자, 게이트웨이 요청을 모두 처리합니다. 게이트웨이에서도 이 역할을 사용한다면 [게이트웨이의 권한](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-an-iam-role)을 역할에 추가하세요.

설정하려면 다음과 같이 합니다.

1. AWS 계정에 Bedrock 모델을 호출할 권한이 있는 IAM 역할을 만듭니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "bedrock:InvokeModelWithResponseStream"
      ],
      "Resource": "*"
    }
  ]
}
```

2. LangSmith 워크스페이스 ID를 외부 ID로 사용해, LangSmith의 AWS 계정(`808407022534`)이 역할을 맡도록 허용하는 신뢰 정책을 추가합니다. 워크스페이스 ID가 채워진 이 정책을 Bedrock 제공자의 비밀 구성에서 복사할 수 있습니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::808407022534:root"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<your-langsmith-workspace-id>"
        }
      }
    }
  ]
}
```

!!! tip

    워크스페이스 ID는 [LangSmith 워크스페이스 설정](https://smith.langchain.com/settings)에서 찾을 수 있습니다.

3. LangSmith 플레이그라운드에서 **Key** 아이콘을 클릭해 Bedrock 제공자의 비밀 구성을 엽니다(IAM Trusted Entity 옵션은 모델 구성 드롭다운 자체에는 없습니다). 그런 다음 **IAM Trusted Entity** 섹션을 펼치고 만든 역할의 ARN을 입력합니다.

    ![IAM Trusted Entity 섹션이 있는 Bedrock 비밀과 API 키 구성](../../langsmith/img/bedrock-secrets-config.png.webp)

신뢰 정책에 대한 자세한 내용은 [AWS 문서](https://aws.amazon.com/blogs/security/how-to-use-trust-policies-with-iam-roles/)를 참고하세요.

#### BYOC의 IAM 신뢰 엔터티

[BYOC](https://docs.langchain.com/langsmith/byoc) AWS 데이터 플레인에서는 데이터 플레인의 AWS 계정에 있는 두 역할이 사용자의 역할을 맡습니다. LangSmith의 AWS 계정은 맡지 않습니다. 플레이그라운드 역할은 플레이그라운드와 LLM-as-a-judge 평가자에 사용됩니다. 데이터 플레인의 워크로드 역할은 [LLM Gateway](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-an-iam-role)에 사용됩니다. 둘 다 `LangSmithBedrock=true` 태그가 있는 역할만, 그리고 외부 ID가 있을 때만 맡을 수 있습니다.

데이터 플레인이 [자체 IAM 사용](https://docs.langchain.com/langsmith/byoc-byoiam-aws) 방식이라면 [`byoiam` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byoiam)의 버전 `v0.17.67` 이상으로 만드세요. 이전 버전으로 만든 데이터 플레인이라면 모듈을 `v0.17.67` 이상으로 업그레이드하고 다시 적용하세요. 그런 다음 [LangSmith 지원팀](https://support.langchain.com)에 문의해 데이터 플레인의 IAM 신뢰 엔터티 인증을 켜 달라고 요청하세요.

설정하려면 다음과 같이 합니다.

1. [IAM 신뢰 엔터티(권장)](#iam-trusted-entity-recommended)의 권한 정책으로 IAM 역할을 만듭니다. LLM Gateway에서도 이 역할을 사용한다면 [게이트웨이의 권한](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#use-an-iam-role)도 추가합니다.
2. 역할에 값이 `true`인 `LangSmithBedrock` 태그를 추가합니다.
3. LangSmith 워크스페이스 ID를 외부 ID로 사용해, 두 역할이 모두 이 역할을 맡도록 허용하는 신뢰 정책을 추가합니다. 두 역할은 세션에 태그를 붙이므로, 정책은 `sts:ExternalId` 조건이 없는 별도의 문(statement)에서 `sts:TagSession`도 허용해야 합니다. 그 문이 없으면 AWS가 역할 맡기를 거부합니다. 두 역할의 ARN과 워크스페이스 ID가 채워진 이 정책을 Bedrock 제공자의 비밀 구성에서 복사할 수 있습니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": ["<playground-role-arn>", "<gateway-role-arn>"]
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<your-langsmith-workspace-id>"
        }
      }
    },
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": ["<playground-role-arn>", "<gateway-role-arn>"]
      },
      "Action": "sts:TagSession"
    }
  ]
}
```

4. 플레이그라운드에서 [IAM 신뢰 엔터티(권장)](#iam-trusted-entity-recommended)의 3단계에 설명된 대로 Bedrock 제공자의 **IAM Trusted Entity** 섹션에 역할 ARN을 입력합니다.

#### 접근 키

또는 AWS 접근 키(`AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`)로 인증할 수 있습니다. 플레이그라운드의 Bedrock 제공자 구성에 입력하세요. 이 방법은 설정하기는 더 간단하지만 오래 유지되는 자격 증명을 저장해야 하므로 보안성이 떨어집니다.

#### Bedrock API 키

Bedrock API 키는 AWS 자격 증명 대신 bearer 토큰으로 요청을 인증합니다. Bedrock API 키를 구성하려면 다음과 같이 합니다.

1. Amazon Bedrock 콘솔에서 [API 키를 생성합니다](https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html).
2. LangSmith에서 [워크스페이스 비밀 페이지를 열고](https://docs.langchain.com/langsmith/workspace-secrets#open-the-secrets-page) **+ Secret**을 클릭합니다.
3. **Provider**에서 **Amazon Bedrock**을 선택합니다.
4. **Authentication**에서 **Bearer token**을 선택합니다.
5. API 키를 `AWS_BEARER_TOKEN_BEDROCK`으로 입력합니다.
6. (선택) `AWS_BEDROCK_REGION`을 설정합니다. 기본값은 `us-east-1`입니다.
7. **Save**를 클릭합니다.

### 사용할 수 있는 모델

AWS Bedrock은 여러 제공자의 파운데이션 모델에 대한 접근을 제공합니다.

- **Anthropic:** Claude 모델.
- **Amazon:** Titan 모델.
- **Cohere:** Command 모델.
- **Meta:** Llama 모델.
- **기타:** 리전에 따라 추가 제공자를 사용할 수 있습니다.

현재 사용할 수 있는 모델 목록은 [AWS Bedrock 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/models-supported.html)를 참고하세요.

### 구성 매개변수

매개변수는 기반 모델 제공자에 따라 다릅니다.

#### Anthropic 모델

Anthropic 구성을 사용합니다(아래 [Anthropic](#anthropic) 절 참고).

#### Amazon Titan

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 1.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |

#### AWS 전용 설정

- **Region:** 모델 배포에 사용할 AWS 리전.

### 도구 호출

기반 모델에 따라 다릅니다.

- **Anthropic 모델:** `auto`, `any`.
- **Cohere 모델:** `auto`.

## Anthropic

이 모델을 사용하기 전에 [Anthropic API 키](https://console.anthropic.com/settings/keys)가 있는지 확인하세요.

### 사용할 수 있는 모델

Anthropic은 Claude 세대 전반에 걸쳐 세 가지 등급의 모델을 제공합니다.

- **Opus:** 가장 높은 지능과 능력.
- **Sonnet:** 성능과 비용의 균형.
- **Haiku:** 빠르고 비용 효율적.

최근 Claude 모델은 추론 과정을 보여 주는 확장 사고 기능을 지원합니다.

현재 사용할 수 있는 모델 목록은 [Anthropic 문서](https://docs.anthropic.com/claude/docs/models-overview)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 기본값 | 설명 |
|-----------|-------|---------|-------------|
| **Temperature** | 0.0 - 1.0 | 선택 | 무작위성 제어(모델 기본값을 사용하려면 선택 해제) |
| **Max Output Tokens** | 1+ | 1024 | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 선택 | 핵 샘플링(모델 기본값을 사용하려면 선택 해제) |
| **Top K** | 1+ | 선택 | 상위 K개 토큰으로 제한(모델 기본값을 사용하려면 선택 해제) |

!!! note

    Temperature, Top P, Top K는 선택 사항입니다. 선택을 해제하면 Claude가 내부 기본값을 사용합니다.

#### 확장 사고

지원되는 Claude 모델에서 사용할 수 있습니다. OpenAI의 o 시리즈처럼 모델이 응답하기 전에 추론을 보여 주도록 합니다.

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Enable Extended Thinking** | 토글 | 사고 과정 표시/숨기기 |
| **Budget Tokens** | 1+ | 사고에 사용할 최대 토큰 수(기본값: 1024) |

활성화하면 응답에 다음이 포함됩니다.

1. 모델의 추론이 담긴 "thinking" 섹션.
1. 최종 응답.

#### 고급 옵션

- **Base URL:** 사용자 지정 배포를 위해 API 엔드포인트를 재정의합니다.

### 도구 호출

- **지원되는 도구 선택:** `auto`, `any`(도구가 하나 이상 필요).
- **병렬 실행:** 아니요(순차 실행만).

## Azure OpenAI

이 모델을 사용하기 전에 [Azure OpenAI 리소스와 모델 배포](https://learn.microsoft.com/en-us/azure/ai-services/openai/quickstart)를 만드세요.

### 인증

#### API 키

Azure OpenAI 제공자 구성에 엔드포인트, 배포 이름, API 버전, API 키를 입력합니다.

#### 셀프 호스팅 LangSmith의 AKS 워크로드 아이덴티티

!!! note

    Azure OpenAI 워크로드 아이덴티티를 사용하려면 Azure Kubernetes Service(AKS)에서 실행되는 셀프 호스팅 LangSmith `0.16.58` 이상이 필요합니다.

[AKS 워크로드 아이덴티티](https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview)를 사용하면 API 키를 저장하지 않고 인증할 수 있습니다.

1. AKS 클러스터에서 OIDC 발급자와 워크로드 아이덴티티를 활성화합니다.
2. 사용자 할당 관리 ID를 만들거나 선택합니다.
3. 관리 ID에 [페더레이션 ID 자격 증명](https://learn.microsoft.com/en-us/azure/aks/workload-identity-deploy-cluster#create-the-federated-identity-credential)을 추가합니다. AKS OIDC 발급자와 대상(audience) `api://AzureADTokenExchange`를 사용합니다. 주체(subject)는 `system:serviceaccount:<namespace>:<playground-service-account-name>`으로 설정합니다.
4. 관리 ID에 최소 권한인 `Cognitive Services OpenAI User` 역할을 할당합니다. 역할의 범위를 Azure OpenAI 리소스로 지정합니다. [Azure OpenAI 역할 기반 접근 제어](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/role-based-access-control)를 참고하세요.
5. LangSmith Helm 구성에 다음 값을 추가합니다.

```yaml title="Helm"
playground:
  serviceAccount:
    annotations:
      azure.workload.identity/client-id: "<managed-identity-client-id>"
  deployment:
    labels:
      azure.workload.identity/use: "true"
```

Azure OpenAI 제공자 구성에 엔드포인트, 배포 이름, API 버전을 입력합니다. API 키는 비워 둡니다.

명시적인 API 키나 토큰 제공자가 없으면 LangSmith는 자동으로 플레이그라운드 워크로드 아이덴티티를 사용합니다. 플레이그라운드 호출과 평가자 배치 호출에 사용할 단기 토큰을 얻습니다. 명시적인 자격 증명은 워크로드 아이덴티티보다 우선합니다.

워크로드 아이덴티티 토큰은 포트 `443`의 HTTPS Azure AI와 Azure OpenAI 엔드포인트로 제한됩니다. 각 구성은 지원되는 Azure 클라우드인 퍼블릭, 미국 정부, 중국 중 하나를 사용해야 합니다. LangSmith는 유효하지 않은 엔드포인트와 Azure 클라우드를 섞은 구성을 거부합니다.

AKS 배포에 대한 더 폭넓은 안내는 [Azure에서 LangSmith 셀프 호스팅하기](https://docs.langchain.com/langsmith/azure-self-hosted)를 참고하세요.

### 사용할 수 있는 모델

Azure OpenAI는 OpenAI와 같은 모델 제품군을 제공합니다.

- **GPT 시리즈:** 범용 채팅 모델.
- **o 시리즈:** 추론에 중점을 둔 모델.
- **레거시 모델:** GPT-3.5와 GPT-4 변형.

모델 사용 가능 여부는 Azure 리전에 따라 다르며, 사용하기 전에 배포해야 합니다.

현재 사용할 수 있는 모델 목록은 [Azure OpenAI 문서](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/models)를 참고하세요.

### 구성 매개변수

#### 표준 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 무작위성을 제어합니다. 낮을수록 집중적이고, 높을수록 창의적입니다. |
| **Max Output Tokens** | 1+ | 응답의 최대 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 임계값. temperature의 대안입니다. |
| **Presence Penalty** | -2.0 - 2.0 | 새로운 주제에 페널티를 주거나(양수) 유도함(음수) |
| **Frequency Penalty** | -2.0 - 2.0 | 반복에 페널티를 주거나(양수) 허용함(음수) |
| **Seed** | 정수 | 재현 가능한 출력용 |

#### 고급 매개변수

플레이그라운드는 Azure OpenAI에 대해 **Reasoning Effort**를 표시하지 않습니다.

사용할 수 있는 옵션은 다음과 같습니다.

- **JSON Mode:** 유효한 JSON 응답을 강제합니다.
- **Parallel Tool Calls:** 여러 도구를 동시에 실행합니다.

#### Azure 전용 기능

- **배포 관리:** 모델을 사용하기 전에 배포해야 합니다.
- **리전별 가용성:** 데이터 상주를 위해 Azure 리전을 선택합니다.
- **콘텐츠 필터링:** 내장된 콘텐츠 조정과 안전 기능.
- **관리 ID:** Azure AD 인증 지원.
- **프라이빗 엔드포인트:** 안전한 접근을 위한 VNet 통합.

### 도구 호출

- **지원되는 도구 선택:** `auto`, `required`, `none` 또는 특정 도구 이름.
- **병렬 실행:** 예.

## Databricks

이 모델을 사용하기 전에 Databricks 워크스페이스와 [접근 토큰](https://docs.databricks.com/aws/en/dev-tools/auth/pat)이 있는지 확인하세요.

### 사용할 수 있는 모델

Databricks는 Claude, GPT, Gemini, Llama를 포함한 파운데이션 모델을 제공합니다.

현재 사용할 수 있는 모델 목록은 [Databricks의 모델 문서](https://docs.databricks.com/aws/en/machine-learning/foundation-model-apis/supported-models)를 참고하세요.

### 구성 매개변수

| 매개변수 | 값 | 설명 |
|-----------|-------|-------------|
| **Databricks workspace URL** | HTTPS URL | API 경로를 뺀 워크스페이스 루트 URL. |
| **Databricks API route** | 아래 옵션 참고 | 엔드포인트를 쿼리하는 데 사용하는 API. |
| **Max Output Tokens** | 1+ | 최대 응답 길이(토큰 수). |
| **Stop Sequences** | 문자열 목록 | 모델이 생성을 멈추는 시퀀스. |
| **Timeout** | 초 | 요청 타임아웃. |
| **Max Retries** | 정수 | 실패한 요청의 최대 재시도 횟수. |

엔드포인트에 맞는 API 경로를 선택합니다.

- **Model Serving endpoints**: Databricks Model Serving 엔드포인트를 쿼리합니다.
- **AI Gateway (MLflow API)**: MLflow API를 통해 AI Gateway를 쿼리합니다.
- **AI Gateway (native OpenAI API)**: 네이티브 OpenAI 호환 API를 통해 AI Gateway를 쿼리합니다.

## DeepSeek

이 모델을 사용하기 전에 [DeepSeek API 키](https://platform.deepseek.com/api_keys)가 있는지 확인하세요.

### 사용할 수 있는 모델

DeepSeek은 범용 모델, 추론에 최적화된 모델(R 시리즈), 코딩에 특화된 모델을 제공합니다.

현재 사용할 수 있는 모델 목록은 [DeepSeek 문서](https://platform.deepseek.com/api-docs/)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |
| **Presence Penalty** | -2.0 - 2.0 |  |
| **Frequency Penalty** | -2.0 - 2.0 |  |

## Fireworks

이 모델을 사용하기 전에 [Fireworks API 키](https://fireworks.ai/api-keys)가 있는지 확인하세요.

### 사용할 수 있는 모델

Fireworks는 널리 쓰이는 오픈 소스 모델과 파인튜닝된 변형에 대한 고속 추론을 제공합니다. 다음이 포함됩니다.

- **Llama:** 다양한 크기의 Meta Llama 모델.
- **Mixtral:** Mistral의 전문가 혼합(mixture-of-experts) 모델.
- **Qwen:** Alibaba의 다국어 모델.
- **DeepSeek:** DeepSeek 모델.
- **기타 오픈 모델:** Gemma, Phi 등.

현재 사용할 수 있는 모델 목록은 [Fireworks의 모델 문서](https://docs.fireworks.ai/models)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |

### 도구 호출

- **지원되는 도구 선택:** `auto`, `required`, `none`.
- **병렬 실행:** 예.

## Google Gemini

이 모델을 사용하기 전에 [Google AI API 키](https://aistudio.google.com/app/apikey)가 있는지 확인하세요.

### 사용할 수 있는 모델

Google은 서로 다른 사용 사례에 최적화된 여러 등급(Ultra, Pro, Flash)의 Gemini 모델을 제공합니다.

현재 사용할 수 있는 모델 목록은 [Google의 Gemini 문서](https://ai.google.dev/models/gemini)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Output Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |
| **Top K** | 1+ | Top-k 샘플링 |

### 도구 호출

- **지원되는 도구 선택:** `auto`, `any`, `none`.
- **병렬 실행:** 아니요.

## Gemini Enterprise Agent Platform

이 모델을 사용하기 전에 [Gemini Enterprise Agent Platform API가 활성화된](https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/start/client-libraries) [Google Cloud 프로젝트](https://cloud.google.com/resource-manager/docs/creating-managing-projects)가 있는지 확인하세요.

### 인증

#### 서비스 계정 JSON 키

LangSmith에 서비스 계정 JSON 키를 저장해 인증할 수 있습니다. 이 JSON 파일에는 Gemini Enterprise Agent Platform에 접근할 수 있는 서비스 계정의 자격 증명이 들어 있습니다.

**1단계: 서비스 계정 만들기**

1. [Google Cloud Console > IAM & Admin > Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts)로 이동합니다.
2. 프로젝트를 선택하고 **Create Service Account**를 클릭합니다.
3. 이름을 지정하고(예: `langsmith-vertex-ai`) **Create and Continue**를 클릭합니다.
4. **Vertex AI User**(`roles/aiplatform.user`) 역할을 할당하고 **Done**을 클릭합니다.

**2단계: JSON 키 내려받기**

1. 방금 만든 서비스 계정을 클릭합니다.
2. **Keys** 탭으로 이동해 **Add Key > Create new key**를 클릭합니다.
3. **JSON**을 선택하고 **Create**를 클릭합니다. `.json` 파일이 컴퓨터에 내려받아집니다.

내려받은 파일은 다음과 같습니다.

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "key-id",
  "private_key": "-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n",
  "client_email": "langsmith-vertex-ai@your-project-id.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token"
}
```

**3단계: LangSmith 플레이그라운드에서 구성하기**

LangSmith 플레이그라운드에서 Gemini Enterprise Agent Platform 제공자 구성을 열고, 내려받은 JSON 키 파일의 **전체 내용**을 **Service Account JSON** 필드에 붙여 넣습니다.

!!! warning

    서비스 계정 JSON 키는 비밀번호처럼 다루세요. 공유하거나 소스 관리에 커밋하지 마세요. 키가 유출되었다면 [Google Cloud Console](https://console.cloud.google.com/iam-admin/serviceaccounts)에서 즉시 취소하고 새로 만드세요.

#### 셀프 호스팅 LangSmith의 GKE 워크로드 아이덴티티

GKE에서 실행되는 셀프 호스팅 LangSmith는 JSON 키 대신 Workload Identity Federation과 Application Default Credentials(ADC)를 사용할 수 있습니다. 키가 필요 없는 이 방법은 플레이그라운드, [Engine 채팅](https://docs.langchain.com/langsmith/ask-engine)(Helm에서는 `polly`), Insights, Fleet을 지원합니다. 각 워크로드 아이덴티티를 구성하려면 [GKE 워크로드 아이덴티티로 Vertex AI 인증하기](https://docs.langchain.com/langsmith/self-host-gke-vertex-ai-workload-identity)를 참고하세요.

### 사용할 수 있는 모델

Google은 서로 다른 사용 사례에 최적화된 여러 등급(Ultra, Pro, Flash)의 Gemini 모델과 함께, Gemini Enterprise Agent Platform을 통해 사용할 수 있는 다른 모델도 제공합니다.

현재 사용할 수 있는 모델 목록은 [Gemini Enterprise Agent Platform 문서](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/google-models)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Output Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |
| **Top K** | 1+ | Top-k 샘플링 |

#### 고급 옵션

- **Region Selection:** 특정 Google Cloud 리전에 배포합니다.
- **Safety Settings:** 콘텐츠 필터링 임계값을 구성합니다.

### 도구 호출

- **지원되는 도구 선택:** `auto`, `any`, `none`.
- **병렬 실행:** 아니요.

## Groq

이 모델을 사용하기 전에 [Groq API 키](https://console.groq.com/keys)가 있는지 확인하세요.

### 사용할 수 있는 모델

Groq는 Llama, Mixtral, Gemma 변형을 포함한 널리 쓰이는 오픈 소스 모델에 대한 고속 추론을 제공합니다.

현재 사용할 수 있는 모델 목록은 [Groq의 모델 문서](https://console.groq.com/docs/models)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |

### 도구 호출

- **지원되는 도구 선택:** `auto`, `required`, `none`.
- **병렬 실행:** 예.

## Mistral AI

이 모델을 사용하기 전에 [Mistral AI API 키](https://console.mistral.ai/api-keys/)가 있는지 확인하세요.

### 사용할 수 있는 모델

Mistral은 서로 다른 성능과 비용 요구 사항에 최적화된 여러 등급(Large, Medium, Small)의 모델을 제공합니다.

현재 사용할 수 있는 모델 목록은 [Mistral 문서](https://docs.mistral.ai/getting-started/models/)를 참고하세요.

### 구성 매개변수

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 1.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |

### 도구 호출

- **지원되는 도구 선택:** `auto`, `any`, `none`.
- **병렬 실행:** 아니요.

## OpenAI

이 모델을 사용하기 전에 [OpenAI API 키](https://platform.openai.com/api-keys) 또는 [Azure OpenAI 자격 증명](https://learn.microsoft.com/en-us/azure/ai-services/openai/quickstart)이 있는지 확인하세요.

### 사용할 수 있는 모델

OpenAI는 능력과 가격대가 서로 다른 여러 모델 제품군을 제공합니다.

- **GPT 시리즈:** 다양한 크기/능력 등급의 범용 채팅 모델.
- **o 시리즈:** 복잡한 문제 해결에 최적화된, 추론에 중점을 둔 모델.
- **레거시 모델:** 이전 GPT-3.5와 GPT-4 변형.

현재 사용할 수 있는 모델 목록은 [OpenAI 문서](https://platform.openai.com/docs/models)를 참고하세요.

### 구성 매개변수

표준:

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 무작위성을 제어합니다. 낮을수록 집중적이고, 높을수록 창의적입니다. |
| **Max Output Tokens** | 1+ | 응답의 최대 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 임계값. temperature의 대안입니다. |
| **Presence Penalty** | -2.0 - 2.0 | 새로운 주제에 페널티를 주거나(양수) 유도함(음수) |
| **Frequency Penalty** | -2.0 - 2.0 | 반복에 페널티를 주거나(양수) 허용함(음수) |
| **Seed** | 정수 | 재현 가능한 출력용 |

고급:

**Reasoning Effort**: 추론에 최적화된 모델(o 시리즈와 최신 GPT 모델)에서 사용할 수 있습니다.

응답하기 전 추론의 깊이를 제어합니다. 높을수록 복잡한 작업의 품질이 좋아지고 지연 시간이 길어집니다.

| 값 | 설명 |
|-------|-------------|
| `none` | 추론을 비활성화(표준 채팅 동작) |
| `minimal` | 최소한의 추론 |
| `low` | 가벼운 추론 |
| `medium` | 보통 수준의 추론(기본값) |
| `high` | 깊은 추론 |
| `xhigh` | 매우 깊은 추론(모델이 지원하는 경우) |

!!! note

    reasoning_effort가 활성화되면(`none`이 아니면) temperature, top_p, 페널티는 자동으로 비활성화됩니다.

**Service Tier**: 최신 모델에서 사용할 수 있습니다.

요청의 우선순위와 처리 할당을 제어합니다.

| 값 | 설명 |
|-------|-------------|
| `auto` | 부하에 따라 시스템이 결정(기본값) |
| `default` | 표준 처리 대기열 |
| `flex` | 비용이 낮고 지연 시간이 가변적(모델이 지원하는 경우) |
| `priority` | 우선순위가 높은 대기열, 짧은 지연 시간, 높은 비용 |

**기타 매개변수:**

- **JSON Mode:** 유효한 JSON 응답을 강제합니다.
- **Responses API:** 향상된 스트리밍(기본값: 활성화).
- **Parallel Tool Calls:** 여러 도구를 동시에 실행합니다.

### 도구 호출

- **지원되는 도구 선택:** `auto`, `required`, `none` 또는 특정 도구 이름
- **병렬 실행:** 예

## OpenAI 호환 엔드포인트

인증은 엔드포인트마다 다릅니다. 일반적인 옵션은 다음과 같습니다.

- **API 키**: [워크스페이스 비밀](https://docs.langchain.com/langsmith/workspace-secrets)로 저장되고 `Authorization: Bearer <key>`로 전달됩니다.
- **없음**: 인증이 없는 로컬 엔드포인트용입니다(예: `localhost`의 Ollama).
- **OAuth2 `client_credentials`**: 모델 구성에 저장됩니다. LangSmith는 요청 시점에 단기 bearer를 발급받고 만료되기 전에 갱신합니다. [OAuth 클라이언트 자격 증명](https://docs.langchain.com/langsmith/model-configurations#oauth-client-credentials)을 참고하세요.

### 구성

**필수:**

- **Base URL:** 엔드포인트 URL(예: `https://your-endpoint.com/v1`).
- **Model Name:** 모델 식별자.

다음을 포함해 OpenAI 호환 API 형식을 구현하는 모든 프레임워크나 서비스에서 동작합니다.

- 셀프 호스팅 오픈 소스 추론 서버
- 모델 라우팅 프록시
- 사용자 지정 모델 엔드포인트

### 구성 매개변수

모든 OpenAI 호환 매개변수:

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |
| **Frequency Penalty** | -2.0 - 2.0 | 반복을 줄임 |
| **Presence Penalty** | -2.0 - 2.0 | 새로운 주제를 유도 |

**고급:**

- **JSON Mode:** 엔드포인트가 지원하는 경우.
- **Streaming:** 엔드포인트가 지원하는 경우.
- **Function Calling:** 엔드포인트가 OpenAI 형식을 구현하는 경우.

### 도구 호출

- **지원되는 도구 선택:** `auto`, `required`, `none`(엔드포인트가 지원하는 경우).
- **병렬 실행:** 예(엔드포인트가 지원하는 경우).

### 엔드포인트 예제

**로컬 Ollama:**

```
Base URL: http://localhost:11434/v1
Model: llama3.1
```

**vLLM 서버:**

```
Base URL: https://your-server.com/v1
Model: mistral-7b-instruct
```

**LiteLLM 프록시:**

```
Base URL: https://litellm.example.com
Model: gpt-4 (routes to configured backend)
```

## XAI

이 모델을 사용하기 전에 [xAI API 키](https://console.x.ai/)가 있는지 확인하세요.

### 사용할 수 있는 모델

xAI는 서로 다른 사용 사례를 위한 여러 크기의 Grok 모델을 제공합니다.

현재 사용할 수 있는 모델 목록은 [xAI 문서](https://docs.x.ai/docs)를 참고하세요.

### 구성 매개변수

표준 OpenAI 호환 매개변수:

| 매개변수 | 범위 | 설명 |
|-----------|-------|-------------|
| **Temperature** | 0.0 - 2.0 | 응답의 무작위성 |
| **Max Tokens** | 1+ | 최대 응답 길이 |
| **Top P** | 0.0 - 1.0 | 핵 샘플링 |
| **Presence Penalty** | 0 - 2.0 | 추론 모델에서는 숨겨짐 |
| **Frequency Penalty** | 0 - 2.0 | 추론 모델에서는 숨겨짐 |

### 도구 호출

- **지원되는 도구 선택:** OpenAI 호환.
- **병렬 실행:** 예(지원되는 경우).

## 모든 제공자의 공통 구성

### 추가 매개변수

모든 제공자는 UI에 노출되지 않은 **추가 매개변수용 JSON 편집기**를 지원합니다.

```json
{
  "logprobs": true,
  "top_logprobs": 5,
  "custom_parameter": "value"
}
```

**사용 사례:**

- 제공자별 베타 기능
- 아직 UI에 없는 고급 매개변수
- 추적용 사용자 지정 메타데이터

**제한:** 이미 UI에 있는 매개변수는 재정의할 수 없습니다(예: 위에서 temperature가 설정되어 있으면 여기서 설정할 수 없음).

### 요청 속도 제한

**초당 요청 수(RPS)** - 데이터셋에 대해 실행할 때 모든 제공자에서 사용할 수 있습니다.

- **범위:** 0 - 500 RPS
- **목적:** API 요청 속도 제한 준수, 비용 관리
- **기본값:** 제공자마다 다름

실험이나 평가를 실행할 때 요청 속도 제한에 걸리지 않도록 이 값을 설정하세요.

## 다음 단계

- **[프롬프트 설정 구성하기](managing-model-configurations.md)**

    플레이그라운드에서 모델 구성을 만들고 관리하는 방법을 알아봅니다.

- **[프롬프트 만들기](create-a-prompt.md)**

    선택한 모델 제공자로 프롬프트를 만들기 시작합니다.
