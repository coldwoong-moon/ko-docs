<!-- 원문: https://docs.langchain.com/langsmith/engine-self-hosted-model-providers | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅과 BYOC의 Engine용 모델 제공자 구성하기

셀프 호스팅 LangSmith나 BYOC에서 LangSmith Engine이 사용할 모델 제공자를 선택하고, 자격 증명이나 클라우드 ID로 인증하고, 모델 트래픽을 사설 네트워크에 유지합니다.

!!! info

    셀프 호스팅 LangSmith에서 자체 모델 제공자로 Engine을 실행하려면 LangSmith Helm 차트 `0.17.0` 이상이 필요합니다. 이전 차트 버전은 [LangSmith Intelligence](engine-self-hosted.md#langsmith-intelligence)에서만 Engine을 실행합니다.

셀프 호스팅 LangSmith에서는 Organization Admin이 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)이 모델 호출을 실행할 위치를 LangSmith Intelligence(LSI), 자체 모델 제공자, 또는 둘 다로 선택합니다. 자체 제공자에서 Engine을 실행하면 프롬프트와 응답이 해당 제공자와의 계약에 따라 처리됩니다. 이 페이지는 제공자를 선택하고, 제공자에 인증하고, 사설 네트워크로 제공자나 LSI에 연결하는 방법을 다룹니다. 두 옵션의 비교는 [Engine이 모델을 실행하는 방식 선택하기](engine-self-hosted.md#choose-how-engine-runs-its-models)를 참고하세요. 먼저 [Engine 설치하기](engine-self-hosted.md#install-engine)를 완료하세요.

!!! info

    [BYOC](https://docs.langchain.com/langsmith/engine-byoc)에서 Engine은 자체 모델 제공자에서만 추론을 실행합니다. LangChain이 구성해 둔 경우 Amazon Bedrock은 데이터 플레인의 클라우드 ID를 사용할 수 있습니다. [클라우드 ID](#use-cloud-identity-for-your-model-providers)와 [비공개 연결](#connect-privately) 섹션은 셀프 호스팅 LangSmith에만 적용됩니다.

## 자체 모델 제공자 사용하기

Engine은 클러스터에서 제공자를 직접 호출합니다. 프롬프트와 응답은 해당 제공자와의 계약에 따라 제공자에게만 전송됩니다. LangChain은 이를 받지 않습니다.

Engine의 샌드박스 사용량은 Engine의 LSU 청구에 포함됩니다. Engine이 이슈를 진단하고, 수정을 생성하고, 평가자를 작성하는 데 사용하는 샌드박스에는 추가 샌드박스 제품 요금이 발생하지 않습니다.

Engine은 Anthropic, OpenAI, Amazon Bedrock, Google Vertex AI, Azure AI Foundry를 지원하며, [자체 모델 게이트웨이](#use-a-model-gateway)를 통해 Claude와 GPT를 호출할 수도 있습니다. 선택한 제공자의 여러 모델을 혼합해 사용하므로, 최상의 결과를 얻으려면 접근할 수 있는 모든 제공자의 자격 증명을 추가하세요.

제공자 계정에서 Anthropic의 Claude 모델과 OpenAI의 GPT 모델 중 제공자가 제공하는 모델에 대한 접근을 활성화하세요. Azure에서는 Azure AI Foundry 리소스를 사용하세요. Engine이 사용하는 모델에 연결할 수 있는지 확인하려면 [**Test connection**](#configure-model-providers-for-engine-on-self-hosted-and-byoc)을 실행하세요.

## 모델 제공자 선택하기

**Settings** > **Engine**을 열고 **Engine Model Providers**를 찾으세요. BYOC에서는 먼저 데이터 플레인을 선택하세요. BYOC 제공자를 편집하려면 조직에 `organization:manage-model-secrets` 권한이, 선택한 워크스페이스에 `issues:read` 권한이 필요합니다. 제공자 설정은 선택한 데이터 플레인의 모든 워크스페이스에 적용됩니다.

셀프 호스팅 LangSmith에서는 Organization Admin이 자체 제공자, LangSmith Intelligence, 또는 둘 다를 선택할 수 있습니다. LangSmith Intelligence는 설치의 `engine.intelligenceBaseUrl`이 Engine의 모델을 제공하는 경우에만 나타납니다. 선택하면 자체 제공자보다 우선합니다. 추론을 자체 제공자에서만 실행하려면 꺼 두세요.

Engine은 활성화한 제공자에서 모델을 선택합니다. 각 제공자가 어떤 모델을 제공하는지에 따라 제공자 계정에서 Claude 5.5급 모델이나 GPT 5.6급 모델에 대한 접근을 활성화하세요. 모델 요구 사항은 Helm 차트 버전이 아니라 `images.engineInsightsAgentImage.tag`의 Engine 이미지 태그를 따릅니다. [**Test connection**](#configure-model-providers-for-engine-on-self-hosted-and-byoc)을 실행해 필요한 모델을 파악하고 설치된 Engine 이미지에서 접근할 수 있는지 확인하세요.

자체 제공자를 사용하려면 다음과 같이 하세요.

1. **자격 증명 추가하기**

    제공자가 구성된 클라우드 ID를 사용하지 않는다면 제공자 옆의 **Add credentials**를 클릭하고 다음을 입력하세요.

    === "Anthropic"

        Anthropic API 키.

    === "Amazon Bedrock"

        AWS 액세스 키 ID와 시크릿 액세스 키(선택적으로 세션 토큰 포함), 또는 Bedrock API 키(bearer 토큰). 선택적으로 AWS 리전.

        Engine은 Bedrock Mantle API를 사용합니다. 대신 Bedrock Runtime을 사용하려면 [Bedrock Runtime 사용하기](#use-bedrock-runtime)를 참고하세요.

        선택한 AWS 계정과 리전에서 필요한 모델에 대한 접근을 활성화하세요. 호출하는 ID에 Mantle 추론과 모델 구독 권한을 부여하세요. 필요한 작업은 [AmazonBedrockMantleInferenceAccess](https://docs.aws.amazon.com/aws-managed-policy/latest/reference/AmazonBedrockMantleInferenceAccess.html)를 참고하세요.

        저장된 리전이 없으면 워크로드 ID를 사용할 때를 포함해 Engine은 `us-east-1`을 사용합니다. 클러스터나 데이터 플레인의 리전을 상속하지 않습니다.

        셀프 호스팅 LangSmith에서 대신 파드의 ID를 사용하려면 [모델 제공자에 클라우드 ID 사용하기](#use-cloud-identity-for-your-model-providers)를 참고하세요.

    === "Google Vertex AI"

        JSON 형식의 서비스 계정 키. Engine은 JSON의 `project_id`를 추론 프로젝트로 사용하고 `global` 위치를 호출합니다.

        해당 프로젝트의 [Model Garden](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/use-partner-models)에서 필요한 모델을 활성화하세요. 같은 프로젝트에서 서비스 계정에 `roles/aiplatform.user`를 부여하세요.

        대신 Engine 파드의 클라우드 ID를 사용하려면 [모델 제공자에 클라우드 ID 사용하기](#use-cloud-identity-for-your-model-providers)를 참고하세요.

    === "Azure AI Foundry"

        설치된 Engine 이미지에 필요한 모델에 대해 리소스 리전에 접근 권한과 할당량이 있는지 확인하세요. Azure를 구성하려면 다음과 같이 하세요.

        1. 같은 Azure AI Foundry 리소스에 필요한 모델 배포를 만듭니다. 배포 이름은 모델 이름(모델 ID)과 정확히 일치해야 합니다. Engine은 Claude를 기본 모델로, GPT를 대체 모델로 사용합니다. 두 모델 계열 모두 사용자 지정 배포 별칭은 지원되지 않습니다.

            [Claude 배포 안내](https://platform.claude.com/docs/en/build-with-claude/claude-in-microsoft-foundry)를 따르고 [Azure OpenAI 모델 사용 가능 여부](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/responses)를 확인하세요. 첫 Claude 배포를 만들 때 Azure Marketplace 약관에 동의하세요.

        1. API 키와 리소스 이름(전체 URL이 아님)을 입력합니다. API 키 대신 Engine 파드의 클라우드 ID를 사용하려면 [모델 제공자에 클라우드 ID 사용하기](#use-cloud-identity-for-your-model-providers)를 참고하세요.
        1. [**Test connection**](#configure-model-providers-for-engine-on-self-hosted-and-byoc)을 실행하고, 추가 제공자를 선택하는 경우를 포함해 Claude와 GPT 요청이 모두 성공하는지 확인합니다. 저장한 뒤 [Engine 분석을 시작](engine-self-hosted.md#verify-the-installation)해 전체 설정을 확인합니다.

    === "OpenAI"

        OpenAI API 키와, 선택적으로 OpenAI 조직 ID.

    자격 증명이 모두 입력된 제공자는 구성된 것으로 표시됩니다. 나중에 변경하려면 제공자 옆의 키 아이콘을 클릭하세요.

2. **제공자 테스트하기**

    **Test connection**을 클릭하세요. Engine은 저장된 자격 증명이나 구성된 클라우드 ID로 해당 제공자에서 사용하는 각 모델에 작은 요청을 보냅니다. 각 요청의 성공 여부와 실패한 경우 그 이유를 보여 줍니다.

3. **제공자 켜기**

    **Test connection**을 통과한 제공자를 하나 이상 켜세요. 선택 변경 사항은 자동으로 저장됩니다.

Engine 실행이 실패하면 다음을 확인하세요.

- **선택된 제공자 없음:** 제공자를 하나 이상 선택할 때까지 Engine은 실행을 시작하지 않습니다.
- **자격 증명 거부됨:** **Test connection**이 어떤 제공자가 거부했는지 알려 줍니다. 자격 증명을 업데이트하고 다시 테스트하세요.
- **모델을 사용할 수 없음:** 제공자 계정에서 모델을 활성화한 다음 다시 테스트하세요.

## Bedrock Runtime 사용하기

Engine이 Mantle 대신 Amazon Bedrock Runtime을 호출하게 하려면 두 Engine 워크로드에 환경 변수 두 개를 설정하세요.

```yaml
engineInsightsAgent:
  apiServer:
    deployment:
      extraEnv:
        - name: ENGINE_BEDROCK_API
          value: "runtime"
        - name: ENGINE_BEDROCK_INFERENCE_PROFILE
          value: "<system-inference-profile-id>"
  queue:
    deployment:
      extraEnv:
        - name: ENGINE_BEDROCK_API
          value: "runtime"
        - name: ENGINE_BEDROCK_INFERENCE_PROFILE
          value: "<system-inference-profile-id>"
```

`ENGINE_BEDROCK_INFERENCE_PROFILE`을 `us.anthropic.<model-id>` 같은 Engine의 Claude 모델용 시스템 추론 프로필 ID로 설정하세요. 지원되는 접두사는 `us.`, `eu.`, `apac.`, `global.`입니다. 프로필 ARN과 애플리케이션 추론 프로필은 지원되지 않습니다.

호출하는 ID에 해당 프로필에 대한 Bedrock Runtime 접근 권한을 부여하세요. 그런 다음 Helm 값을 적용하고, 두 배포를 다시 시작하고, [**Test connection**](#configure-model-providers-for-engine-on-self-hosted-and-byoc)을 실행하세요. Engine 업그레이드로 Claude 모델이 변경되면 프로필 ID를 업데이트하세요.

BYOC에서는 이 변경을 위해 LangChain에 문의하세요.

## 모델 제공자에 클라우드 ID 사용하기

Amazon Bedrock, Google Vertex AI, Azure AI Foundry는 LangSmith에 저장된 자격 증명 대신 Engine 파드의 클라우드 ID로 인증할 수 있습니다. 해당 제공자를 `engine.workloadIdentityProviders`에 나열하세요. 공유 Engine 및 Insights 배포의 API 서버와 큐 모두에 ID를 구성하세요.

=== "Amazon EKS"

    서비스 계정용 IAM 역할(IRSA)을 구성하세요. 두 Engine 워크로드의 네임스페이스와 서비스 계정을 신뢰하도록 하고, Engine이 사용하는 Bedrock 모델에 대한 접근 권한을 역할에 부여하세요.

    ```yaml
    engine:
      workloadIdentityProviders:
        - bedrock

    engineInsightsAgent:
      apiServer:
        serviceAccount:
          annotations:
            eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<engine-model-access-role>"
      queue:
        serviceAccount:
          annotations:
            eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<engine-model-access-role>"
    ```

=== "Google GKE"

    클러스터와 Engine을 실행하는 노드 풀에서 GKE용 워크로드 ID 제휴를 활성화하세요. 각 Engine Kubernetes 서비스 계정에 Google 서비스 계정에 대한 `roles/iam.workloadIdentityUser`를 부여하세요. 각 구성원을 `serviceAccount:<cluster-project-id>.svc.id.goog[<namespace>/<kubernetes-service-account>]`로 바인딩하세요.

    모델을 호스팅하는 프로젝트에서 Google 서비스 계정에 `roles/aiplatform.user` 같은 Vertex AI 추론 권한을 부여하세요. 해당 프로젝트에서 필요한 모델을 활성화하세요.

    ```yaml
    engine:
      workloadIdentityProviders:
        - vertex

    engineInsightsAgent:
      apiServer:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<service-account>@<project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"
      queue:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<service-account>@<project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"
    ```

    Engine은 애플리케이션 기본 자격 증명(ADC)을 사용해 ID와 프로젝트를 확인합니다. 두 워크로드에서 `GOOGLE_CLOUD_PROJECT`를 의도한 Vertex AI 프로젝트로 설정하세요. Engine은 현재 `global` Vertex AI 위치를 사용하므로 필요한 모델을 그 위치에서 사용할 수 있어야 합니다.

=== "Azure AKS"

    AKS OIDC 발급자와 Microsoft Entra 워크로드 ID를 활성화하세요. 관리 ID에 각 Engine Kubernetes 서비스 계정의 페더레이션 ID 자격 증명을 만드세요. 각각에 클러스터의 OIDC 발급자, 대상(audience) `api://AzureADTokenExchange`, 주체(subject) `system:serviceaccount:<namespace>:<kubernetes-service-account>`를 사용하세요.

    Engine의 모델을 호스팅하는 Azure AI Foundry 리소스를 범위로 ID에 Cognitive Services User 역할을 부여하세요. Azure OpenAI 역할만으로는 Claude 모델에 접근할 수 없습니다.

    ```yaml
    engine:
      workloadIdentityProviders:
        - azure

    engineInsightsAgent:
      apiServer:
        serviceAccount:
          annotations:
            azure.workload.identity/client-id: "<managed-identity-client-id>"
        deployment:
          labels:
            azure.workload.identity/use: "true"
      queue:
        serviceAccount:
          annotations:
            azure.workload.identity/client-id: "<managed-identity-client-id>"
        deployment:
          labels:
            azure.workload.identity/use: "true"
    ```

    두 워크로드 모두 서비스 계정 어노테이션과 파드 레이블이 필요합니다. **Settings** > **Engine**의 **Engine Model Providers** 섹션에 Foundry 리소스 이름을 저장하세요.

!!! warning

    `engine.workloadIdentityProviders`에 나열된 제공자는 저장된 자격 증명이 없어도 구성된 것으로 간주되므로 모든 Organization Admin이 선택할 수 있습니다. ID의 범위를 Engine이 사용하는 모델로 한정하세요.

저장된 자격 증명은 클라우드 ID보다 우선합니다. 제공자를 전환할 때는 저장된 자격 증명을 제거하기 전에 클라우드 ID 구성을 적용하세요. 그런 다음 **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 해당 제공자의 저장된 API 키나 서비스 계정 JSON만 제거하세요. Bedrock에서는 저장된 액세스 키, 시크릿 액세스 키, 세션 토큰도 제거하세요. Azure AI Foundry 리소스 이름과 Bedrock 리전 설정은 유지한 다음 [제공자를 다시 테스트](#configure-model-providers-for-engine-on-self-hosted-and-byoc)하세요.

## 모델 게이트웨이 사용하기

조직이 자체 LLM 게이트웨이를 통해 모델 트래픽을 라우팅한다면, Engine은 제공자를 직접 호출하는 대신 게이트웨이를 통해 Claude와 GPT 호출을 보낼 수 있습니다. 게이트웨이는 **Settings** > **Engine**의 **Engine Model Providers** 섹션에 **Model gateway**로 나타납니다.

!!! info

    모델 게이트웨이 지원에는 LangSmith Helm 차트 `0.17.31` 이상이 필요합니다.

게이트웨이는 LangSmith를 설치하는 사람이 UI가 아니라 Helm 값에서 구성합니다. 게이트웨이 URL은 사설 주소인 경우가 많으므로, 조직 설정으로 제공하면 모든 Organization Admin이 Engine을 내부 서비스로 향하게 할 수 있기 때문입니다. AWS의 [BYOC](https://docs.langchain.com/langsmith/engine-byoc) 데이터 플레인에서는 LangChain이 게이트웨이를 구성합니다. [BYOC에서 게이트웨이 사용하기](#use-a-gateway-on-byoc)를 참고하세요.

### 게이트웨이 요구 사항

게이트웨이는 다음을 충족해야 합니다.

- **Claude용 Anthropic Messages API, GPT용 OpenAI Responses API, 또는 둘 다를 제공합니다.** Engine은 두 모델 계열 중 어느 쪽에서도 실행됩니다. 최상의 결과를 얻으려면 둘 다 제공하세요.
- **`anthropic-beta` 헤더와 요청 본문을 변경하지 않고 전달합니다.** Engine의 Claude 요청은 베타 기능을 사용하며, 헤더가 없으면 Anthropic이 요청을 거부할 수 있습니다.
- **모든 응답에 토큰 사용량을 반환합니다.** 응답에 사용량이 없으면 Engine은 해당 호출을 실패로 처리합니다.
- **Engine이 요청하는 제공자 모델 ID를 받아들입니다.** 게이트웨이가 이를 자체 배포에 매핑한다면 응답의 모델을 같은 모델 계열로 유지하세요.
- **기본 URL을 게이트웨이의 최종 주소로 설정합니다.** Engine은 리디렉션을 따르지 않으므로, 예를 들어 `http`에서 `https`로 리디렉션하는 기본 URL을 사용하면 모든 호출이 실패합니다.

Engine은 모델 요청만 보냅니다. API 키 인증을 사용하면 조직, 워크스페이스, 프로젝트 식별자를 게이트웨이로 보내지 않습니다.

### 게이트웨이 구성하기

1. **게이트웨이가 제공하는 API 선언하기**

    게이트웨이가 어떤 API를 제공하는지 LangSmith에 알려 주세요. LangSmith는 이 값이 설정된 경우에만 **Model gateway**를 표시합니다.

    ```yaml
    commonEnv:
      - name: ENGINE_GATEWAY_APIS
        value: '["anthropic","openai"]'
    ```

    게이트웨이가 제공하는 API만 나열하세요: `anthropic`, `openai`, 또는 둘 다.

2. **Engine이 게이트웨이를 가리키게 하기**

    두 Engine 워크로드에 게이트웨이의 기본 URL을 설정하세요. Engine은 각 URL에 API 경로를 붙입니다.

    - `ENGINE_GATEWAY_ANTHROPIC_BASE_URL`: Anthropic SDK 클라이언트가 기본 URL로 사용할 URL. Engine은 `<base URL>/v1/messages`를 호출합니다.
    - `ENGINE_GATEWAY_OPENAI_BASE_URL`: OpenAI SDK 클라이언트가 사용할 URL. 보통 `/v1`로 끝납니다. Engine은 `<base URL>/responses`를 호출합니다.

    `ENGINE_GATEWAY_APIS`에 나열한 API의 URL만 설정하세요. URL은 HTTPS를 사용해야 합니다. 사설 인증 기관을 신뢰하려면 [TLS용 내부 CA 마운트하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요. 클러스터 내부의 일반 HTTP 주소를 사용하려면 `ENGINE_GATEWAY_ALLOW_INSECURE_HTTP`도 `"true"`로 설정하세요.

3. **인증 구성하기**

    Engine이 게이트웨이에 인증하는 방식을 선택하세요.

    === "API key"

        게이트웨이 키를 Kubernetes 시크릿에 저장하고 두 Engine 워크로드에 마운트하세요. `ENGINE_GATEWAY_API_KEY_FILE`을 마운트된 파일의 경로로 설정하세요.

        ```yaml
        engineInsightsAgent:
          apiServer:
            deployment:
              extraEnv:
                - name: ENGINE_GATEWAY_ANTHROPIC_BASE_URL
                  value: "https://<gateway-host>/anthropic"
                - name: ENGINE_GATEWAY_OPENAI_BASE_URL
                  value: "https://<gateway-host>/openai/v1"
                - name: ENGINE_GATEWAY_API_KEY_FILE
                  value: "/etc/engine-gateway/api-key"
              volumes:
                - name: engine-gateway
                  secret:
                    secretName: engine-model-gateway
              volumeMounts:
                - name: engine-gateway
                  mountPath: /etc/engine-gateway
                  readOnly: true
          queue:
            deployment:
              # The same extraEnv, volumes, and volumeMounts as apiServer.
        ```

        기본적으로 Engine은 키를 `Authorization: Bearer <key>`로 보냅니다. 게이트웨이가 다른 헤더의 키를 요구한다면 `ENGINE_GATEWAY_AUTH_HEADER`를 `x-api-key` 같은 해당 헤더 이름으로 설정하세요. 그러면 Engine은 키를 그 헤더의 값으로 보냅니다.

        추가 헤더를 보내려면 헤더마다 파일 하나씩 있는 디렉터리를 마운트하고 `ENGINE_GATEWAY_HEADERS_DIR`을 그 경로로 설정하세요. 각 파일의 이름이 헤더 이름이고 내용이 값입니다. Engine은 `host`, `content-length`, `content-type`, `transfer-encoding`, `connection`과 `x-langsmith-`로 시작하는 헤더를 예약합니다.

        Engine은 각 실행을 시작할 때 키와 헤더 파일을 읽으므로 Engine을 다시 시작하지 않고 교체할 수 있습니다.

    === "LLM auth proxy"

        게이트웨이가 [LLM 인증 프록시](https://docs.langchain.com/langsmith/llm-auth-proxy-self-hosted) 뒤에 있다면 Engine은 정적 키 대신 단기 LangSmith 토큰으로 인증할 수 있습니다. [LLM 인증 프록시 사용하기](#use-the-llm-auth-proxy)를 참고하세요.

    새 환경 변수를 반영하도록 Helm 값을 적용하고 두 Engine 워크로드를 다시 시작하세요.

4. **게이트웨이 테스트하고 선택하기**

    **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 **Model gateway** 옆의 **Test connection**을 클릭하세요. Engine은 구성한 각 API에 대해 게이트웨이로 작은 요청을 보내고 각각의 성공 여부를 표시합니다. 게이트웨이가 요청을 거부하면 결과에 게이트웨이의 오류 메시지가 포함됩니다. 그런 다음 **Model gateway**를 선택하고 저장하세요.

### LLM 인증 프록시 사용하기

LLM 인증 프록시를 사용하면 Engine은 게이트웨이 키를 보유하지 않습니다. 프록시가 LangSmith가 서명한 토큰을 검증하고, 프록시 구성이 게이트웨이의 자격 증명을 추가합니다.

각 실행마다 Engine은 LangSmith 설치에 토큰을 요청하고 모든 모델 호출의 `X-LangSmith-LLM-Auth` 헤더로 보냅니다. 토큰은 5분 동안 유효하며, Engine은 현재 토큰이 만료되기 전에 새 토큰을 요청합니다. **Test connection**도 같은 흐름을 사용합니다.

설정하려면 다음과 같이 하세요.

1. [LLM 인증 프록시 설정하기](https://docs.langchain.com/langsmith/llm-auth-proxy-self-hosted)의 1~4단계를 완료합니다. JWT 서명과 발급자를 구성하고, 조직에서 프록시를 활성화하고, JWT 대상을 설정하고, 게이트웨이를 업스트림으로 하여 인증 프록시 차트를 설치합니다.
1. 두 Engine 워크로드에서 `ENGINE_GATEWAY_AUTH`를 `llm_auth_proxy`로 설정하고, 기본 URL이 게이트웨이 대신 인증 프록시 서비스를 가리키게 합니다. `ENGINE_GATEWAY_API_KEY_FILE`은 설정하지 마세요. 둘 다 설정되어 있으면 Engine 실행이 실패합니다.

    프록시는 각 요청의 경로를 차트의 `authProxy.upstream` URL에 붙이므로, 각 API가 게이트웨이에서 갖는 경로를 유지하세요. 예를 들어 `authProxy.upstream`이 `https://gateway.example.com`으로 설정되어 있고 게이트웨이가 `https://gateway.example.com/anthropic`에서 Anthropic API를 제공한다면, `ENGINE_GATEWAY_ANTHROPIC_BASE_URL`을 프록시 주소 뒤에 `/anthropic`을 붙인 값으로 설정하세요. 차트는 서비스 이름을 `<release>-auth-proxy`로 지정하며 기본적으로 포트 `10000`에서 수신합니다(`authProxy.service.port`).

    ```yaml
    engineInsightsAgent:
      apiServer:
        deployment:
          extraEnv:
            - name: ENGINE_GATEWAY_AUTH
              value: "llm_auth_proxy"
            - name: ENGINE_GATEWAY_ANTHROPIC_BASE_URL
              value: "http://<auth-proxy-service>.<namespace>.svc.cluster.local:10000/anthropic"
            - name: ENGINE_GATEWAY_OPENAI_BASE_URL
              value: "http://<auth-proxy-service>.<namespace>.svc.cluster.local:10000/openai/v1"
            - name: ENGINE_GATEWAY_ALLOW_INSECURE_HTTP
              value: "true"
      queue:
        deployment:
          # The same extraEnv as apiServer.
    ```

    `ENGINE_GATEWAY_ALLOW_INSECURE_HTTP`는 Engine이 클러스터 내부에서 일반 HTTP로 인증 프록시에 연결하는 경우에만 필요합니다.

1. 조직의 **Allowed URLs** 설정이 **Custom**이면 인증 프록시의 호스트 이름을 목록에 추가합니다.

Engine은 로그인한 사용자가 아니라 일정에 따라 실행됩니다. 토큰은 조직과 워크스페이스를 식별하며 `actor_type`은 `api_key:service`로 설정되고, IdP 토큰은 포함되지 않습니다. `ext_authz` 또는 `ext_proc` 서비스가 사용자의 IdP 토큰을 게이트웨이 자격 증명으로 교환한다면, 예를 들어 워크스페이스를 게이트웨이 자격 증명에 매핑하는 방식으로 Engine의 요청을 별도로 처리하세요.

Engine이 조직에서 LLM 인증 프록시가 활성화되어 있지 않다고 보고하거나 조직에 JWT 대상이 없다고 보고하면 [LangSmith에서 조직 설정 구성하기](https://docs.langchain.com/langsmith/llm-auth-proxy-self-hosted#3-configure-organization-settings-in-langsmith)를 완료하세요.

### BYOC에서 게이트웨이 사용하기

AWS의 [BYOC](https://docs.langchain.com/langsmith/engine-byoc) 데이터 플레인에서는 LangChain이 게이트웨이를 구성하므로 Helm 값을 편집하지 않습니다. Azure나 Google Cloud의 BYOC 데이터 플레인에서는 아직 모델 게이트웨이를 사용할 수 없습니다.

1. 게이트웨이가 [게이트웨이 요구 사항](#gateway-requirements)을 충족하고 데이터 플레인에서 연결할 수 있는지 확인합니다.
1. Engine이 게이트웨이에 인증하는 방식을 선택합니다.

    - **API 키**: 데이터 플레인을 호스팅하는 AWS 계정과 리전의 AWS Secrets Manager에 게이트웨이 키를 저장합니다. 데이터 플레인은 해당 접두사가 있는 시크릿만 읽을 수 있으므로 시크릿 이름은 `langsmith/`로 시작해야 합니다. 키를 일반 문자열이나 JSON 시크릿의 필드로 저장합니다. 시크릿은 기본 `aws/secretsmanager` 키로 암호화합니다. 대신 자체 KMS 키를 사용한다면 키 정책에서 어떤 역할을 허용해야 하는지 LangChain에 문의하세요.
    - **LLM 인증 프록시**: 데이터 플레인이 연결할 수 있는 곳에 [LLM 인증 프록시](https://docs.langchain.com/langsmith/llm-auth-proxy-self-hosted)를 설치하고 조직 설정을 완료합니다. 프록시의 `jwksUri`를 `https://<data-plane-host>/api/.well-known/jwks.json`으로 설정합니다. 데이터 플레인은 Engine이 보내는 토큰을 자체 키로 서명하며, 이 URL이 그 키를 게시합니다.

1. 다음 정보와 함께 LangChain에 문의합니다.

    - 게이트웨이가 제공하는 API: Anthropic, OpenAI, 또는 둘 다.
    - [게이트웨이 구성하기](#configure-the-gateway)에서 설명하는 각 API의 기본 URL. LLM 인증 프록시를 사용한다면 대신 프록시의 URL을 제공하세요.
    - 인증 방법. API 키를 사용한다면 시크릿의 ARN, 시크릿이 JSON인 경우 키가 담긴 JSON 필드, 게이트웨이가 `Authorization: Bearer <key>`를 요구하지 않는 경우 헤더 이름을 포함하세요.

1. LangChain이 변경을 확인하면 **Settings** > **Engine**의 **Engine Model Providers** 섹션에서 [게이트웨이를 테스트하고 선택](#configure-the-gateway)합니다.

예를 들어 시크릿이 삭제되었거나 KMS 키가 LangSmith를 허용하지 않아 키를 읽을 수 없으면 게이트웨이의 **Test connection**이 실패합니다. Engine의 다른 제공자와 나머지 LangSmith는 계속 동작합니다.

## 비공개로 연결하기

Engine은 공용 이그레스로 동작합니다. 트래픽을 사설 네트워크에 유지하려면 AWS PrivateLink로 LangSmith Intelligence에 연결하거나, 클라우드의 비공개 엔드포인트를 통해 자체 모델 제공자에 연결하세요.

### AWS PrivateLink로 연결하기

LangSmith Intelligence 게이트웨이 `beacon.aws.langchain.com`은 LangChain AWS 환경의 Amazon Bedrock으로 요청을 라우팅합니다.

PrivateLink를 구성하기 전에 Helm과 이그레스 구성을 포함해 [Engine 설치하기](engine-self-hosted.md#install-engine)를 완료하세요.

[AWS PrivateLink](https://docs.aws.amazon.com/vpc/latest/privatelink/)는 트래픽을 공용 인터넷에 노출하지 않고 VPC에서 LSI로 Engine 트래픽을 라우팅합니다. LSI 엔드포인트 서비스는 `us-east-2`에서 호스팅되며, AWS는 다른 리전의 VPC에서도 접근할 수 있게 합니다.

시작하기 전에 AWS 계정 ID, VPC ID, 프라이빗 서브넷 ID, 인터페이스 엔드포인트용 보안 그룹을 준비하세요. 해당 엔드포인트 보안 그룹은 Engine을 실행하는 노드나 워크로드에 연결된 보안 그룹, 또는 이를 포함하는 가장 작은 사설 CIDR에서만 포트 443의 인바운드 TCP 트래픽을 허용하도록 구성하세요. `0.0.0.0/0`은 허용하지 마세요.

VPC를 LSI에 연결하려면 다음과 같이 하세요.

1. **접근 요청하기**

    AWS 계정 ID와 함께 계정 담당자나 [sales@langchain.dev](mailto:sales@langchain.dev)에 문의하세요. LangChain이 엔드포인트 서비스의 허용된 주체 목록에 계정을 추가합니다.

2. **인터페이스 VPC 엔드포인트 만들기**

    VPC가 있는 리전에 맞게 AWS 프로바이더를 구성하세요. VPC가 다른 리전에 있는 경우에도 `service_region`은 `us-east-2`로 유지하세요. 가용 영역마다 프라이빗 서브넷을 하나씩 선택하세요.

    !!! note

        `service_region` 인수에는 HashiCorp AWS 프로바이더 `5.82.0` 이상이 필요합니다.

    ```hcl
    resource "aws_vpc_endpoint" "langsmith_intelligence" {
      vpc_id              = var.vpc_id
      service_name        = "com.amazonaws.vpce.us-east-2.vpce-svc-054f37092752bff6b"
      service_region      = "us-east-2"
      vpc_endpoint_type   = "Interface"
      subnet_ids          = var.private_subnet_ids
      security_group_ids  = [var.security_group_id]
      private_dns_enabled = false
    }
    ```

3. **LangChain의 연결 수락 기다리기**

    LangChain이 연결을 수락하면 엔드포인트 상태가 `pendingAcceptance`에서 `available`로 바뀝니다. 연결을 테스트하기 전에 변경이 전파되도록 몇 분 기다리세요.

4. **LSI 호스트 이름을 엔드포인트로 라우팅하기**

    VPC에서 DNS 확인과 DNS 호스트 이름을 활성화하세요. 그런 다음 VPC 안에서 `beacon.aws.langchain.com`이 VPC 엔드포인트로 확인되도록 Route 53 프라이빗 호스팅 영역과 별칭 레코드를 만드세요. TLS 인증서 검증에 성공하도록 이 호스트 이름을 변경하지 마세요. 프라이빗 호스팅 영역은 엔드포인트를 사용할 수 없을 때 공용 DNS로 대체되는 것도 방지합니다.

    ```hcl
    resource "aws_route53_zone" "langsmith_intelligence" {
      name = "beacon.aws.langchain.com"

      vpc {
        vpc_id = var.vpc_id
      }
    }

    resource "aws_route53_record" "langsmith_intelligence" {
      zone_id = aws_route53_zone.langsmith_intelligence.zone_id
      name    = "beacon.aws.langchain.com"
      type    = "A"

      alias {
        name                   = aws_vpc_endpoint.langsmith_intelligence.dns_entry[0].dns_name
        zone_id                = aws_vpc_endpoint.langsmith_intelligence.dns_entry[0].hosted_zone_id
        evaluate_target_health = true
      }
    }
    ```

    워크로드가 Amazon 제공 리졸버 대신 회사 DNS 리졸버를 사용한다면 Route 53 Resolver로의 조건부 전달을 구성하거나, 엔드포인트 DNS 이름을 가리키는 `beacon.aws.langchain.com`에 대한 동등한 사설 DNS 재정의를 만드세요.

5. **비공개 연결 확인하기**

    Engine을 실행하는 노드나 컨테이너에서 게이트웨이 호스트 이름을 확인하세요.

    ```bash
    getent ahostsv4 beacon.aws.langchain.com
    ```

    결과에 엔드포인트 네트워크 인터페이스에 할당된 사설 IP 주소가 포함되어 있는지 확인하세요. 그런 다음 분석을 시작해 성공적으로 완료되는지 확인하세요. 분석이 완료되지 않으면 Engine 설치와 이그레스 구성을 검토하세요.

### 제공자에 비공개로 연결하기

Engine은 `standalone-insights` 파드에서 각 제공자의 표준 API 호스트 이름을 호출합니다. 이 트래픽이 공용 인터넷을 거치지 않게 하려면, 같은 호스트 이름이 네트워크 안에서 사설 주소로 확인되도록 클라우드에서 제공자로의 비공개 연결을 설정하세요.

| **제공자** | **Engine이 호출하는 호스트 이름** | **비공개 연결** |
| --- | --- | --- |
| Amazon Bedrock(Mantle) | `bedrock-mantle.<region>.api.aws` | 프라이빗 DNS를 활성화하거나 해당 호스트 이름의 Route 53 프라이빗 호스팅 영역을 사용하는 `com.amazonaws.<region>.bedrock-mantle`용 인터페이스 VPC 엔드포인트 |
| Amazon Bedrock(Runtime) | `bedrock-runtime.<region>.amazonaws.com` | 프라이빗 DNS를 활성화한 `com.amazonaws.<region>.bedrock-runtime`용 인터페이스 VPC 엔드포인트 |
| Google Vertex AI | `<region>-aiplatform.googleapis.com`, 글로벌 리전은 `aiplatform.googleapis.com` | `googleapis.com`에 사설 DNS를 사용하는 Google API용 Private Service Connect |
| Azure AI Foundry | `<resource>.openai.azure.com` 및 `<resource>.services.ai.azure.com` | 사설 DNS 영역을 갖춘 Foundry 리소스의 프라이빗 엔드포인트 |
| Anthropic, OpenAI | `api.anthropic.com`, `api.openai.com` | 사용할 수 없습니다. [모델 게이트웨이](#use-a-model-gateway)로 라우팅하지 않는 한 이 제공자에는 공용 이그레스가 필요합니다. |

Engine은 이러한 제공자에 사용자 지정 엔드포인트 URL을 허용하지 않으므로 비공개 연결은 DNS를 통해 동작합니다. 즉, Engine 파드에서 표준 호스트 이름이 사설 엔드포인트로 확인되어야 합니다. 직접 선택한 주소로 모델 트래픽을 보내려면 [모델 게이트웨이](#use-a-model-gateway)를 사용하세요.

Engine이 [클라우드 ID](#use-cloud-identity-for-your-model-providers)로 인증한다면 파드가 클라우드의 토큰 서비스에도 연결할 수 있어야 합니다. 예를 들어 AWS에서는 AWS STS용 인터페이스 VPC 엔드포인트가 필요합니다.

저장된 Vertex AI 서비스 계정 JSON을 사용한다면 추론용 `aiplatform.googleapis.com`과 함께 토큰 교환용 `oauth2.googleapis.com`으로의 HTTPS도 허용하세요.

LangSmith Intelligence로의 사용량 보고는 별도의 연결입니다. AWS에서 `https://beacon.aws.langchain.com/intelligence`는 사용량을 기록하고 [AWS PrivateLink](#connect-with-aws-privatelink)를 지원하므로, 설치는 공용 이그레스 없이 Bedrock에서 Engine을 실행하고 사용량을 보고할 수 있습니다. 기본값인 `https://beacon.langchain.com/intelligence`에는 공용 이그레스가 필요합니다.

## 함께 보기

- [셀프 호스팅의 Engine](engine-self-hosted.md): Engine을 설치하고 모델 실행 방식을 선택합니다.
- [Engine 보안](https://docs.langchain.com/langsmith/engine-security#model-subprocessors): 모델 하위 처리자 제어.
- [이그레스 구성하기](self-host-egress.md): 셀프 호스팅 LangSmith의 기타 아웃바운드 트래픽.
