<!-- 원문: https://docs.langchain.com/langsmith/self-host-gke-vertex-ai-workload-identity | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# GKE 워크로드 ID로 Vertex AI 인증하기

GKE에서 실행되는 셀프 호스팅 LangSmith의 플레이그라운드, Engine chat, Insights, Fleet에 키 없는 Vertex AI 인증을 구성합니다.

GKE Workload Identity Federation을 사용하면 다음 셀프 호스팅 LangSmith 서비스가 수명이 긴 서비스 계정 키 없이 Vertex AI를 호출할 수 있습니다.

- [플레이그라운드](prompt-engineering-concepts.md#playground)
- [Engine chat](https://docs.langchain.com/langsmith/ask-engine)(Helm에서는 `polly`)
- [Insights](insights.md)
- [Fleet](https://docs.langchain.com/langsmith/fleet/index)

각 워크로드는 자체 Kubernetes 서비스 계정(KSA)을 사용해 Application Default Credentials(ADC)로 Google 서비스 계정(GSA)을 가장(impersonate)합니다.

!!! note

    Engine chat과 Insights의 키 없는 인증에는 Helm 차트 버전 0.17.0 이상과 LangSmith 애플리케이션 버전 0.17.29 이상이 필요합니다. Fleet에는 Helm 차트 버전 0.18.0 이상과 LangSmith 애플리케이션 버전 0.18.2026112100 이상이 필요합니다.

키 없는 인증을 구성하려면 다음과 같이 하세요.

1. **GKE Workload Identity Federation을 활성화합니다.** 클러스터와 LangSmith를 실행하는 노드 풀에서 활성화하세요. [GKE용 Workload Identity Federation](https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity)을 참고하세요.
1. **GSA에 Vertex AI 접근 권한을 부여합니다.** 이러한 모델 호출에 사용할 GSA를 만들거나 선택하세요. 모델을 호스팅하는 프로젝트에서 `roles/aiplatform.user`만 부여하세요.

    ```bash
    gcloud projects add-iam-policy-binding "<vertex-project-id>" \
      --member="serviceAccount:<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com" \
      --role="roles/aiplatform.user"
    ```

1. **각 KSA가 GSA를 가장하도록 허용합니다.** 호출하는 각 KSA에 GSA에 대한 `roles/iam.workloadIdentityUser`를 부여하세요. 일곱 개의 KSA 자리표시자를 Helm 릴리스가 렌더링한 이름으로 바꾸세요.

    ```bash
    for ksa in \
      "<playground-ksa>" \
      "<polly-api-ksa>" \
      "<polly-queue-ksa>" \
      "<insights-api-ksa>" \
      "<insights-queue-ksa>" \
      "<fleet-api-ksa>" \
      "<fleet-queue-ksa>"; do
      gcloud iam service-accounts add-iam-policy-binding \
        "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com" \
        --role="roles/iam.workloadIdentityUser" \
        --member="serviceAccount:<cluster-project-id>.svc.id.goog[<namespace>/${ksa}]"
    done
    ```

    이 특정 KSA 주체만 바인딩하세요. 워크로드가 서로 다른 네임스페이스를 사용하면 각 KSA의 네임스페이스로 명령을 따로 실행하세요.

1. **모든 KSA에 어노테이션을 추가합니다.** Helm 값으로 GSA 어노테이션을 추가하세요. Engine chat, Insights, Fleet은 각각 API 서버와 큐를 별도의 KSA로 실행합니다. 서비스마다 두 KSA 모두에 어노테이션을 추가하고, 앞 단계에서 각각 바인딩하세요.

    ```yaml title="Helm"
    # Playground
    playground:
      deployment:
        extraEnv:
          - name: GOOGLE_CLOUD_PROJECT
            value: "<vertex-project-id>"
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"

    # Engine chat
    polly:
      apiServer:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"
      queue:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"

    # Insights
    engineInsightsAgent:
      apiServer:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: CLIO_VERTEX_AI_ADC_ENABLED
              value: "true"
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"
      queue:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: CLIO_VERTEX_AI_ADC_ENABLED
              value: "true"
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"

    # Fleet
    fleet:
      apiServer:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: FLEET_VERTEX_AI_ADC_ENABLED
              value: "true"
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"
      queue:
        serviceAccount:
          annotations:
            iam.gke.io/gcp-service-account: "<gsa-name>@<gsa-project-id>.iam.gserviceaccount.com"
        deployment:
          extraEnv:
            - name: FLEET_VERTEX_AI_ADC_ENABLED
              value: "true"
            - name: GOOGLE_CLOUD_PROJECT
              value: "<vertex-project-id>"

    # Lets the Fleet model picker list Vertex AI models without a stored key
    platformBackend:
      deployment:
        extraEnv:
          - name: FLEET_VERTEX_AI_ADC_ENABLED
            value: "true"
    ```

    Fleet API 서버, Fleet 큐, 플랫폼 백엔드에 `FLEET_VERTEX_AI_ADC_ENABLED`를 설정하세요. 이 설정이 Fleet 모델에 두는 제한은 [Fleet 모델 제한 사항](#fleet-model-restrictions)을 참고하세요.

1. **명시적 자격 증명 대신 ADC를 사용합니다.** 각 Vertex AI 또는 Gemini 제공자 구성에서 **Service Account JSON**을 비워 두세요. `GOOGLE_VERTEX_AI_WEB_CREDENTIALS`와 `GOOGLE_APPLICATION_CREDENTIALS`를 설정하지 않은 상태로 두세요. 둘 다 있으면 LangSmith는 ADC 대신 명시적 JSON 자격 증명을 사용합니다.

## Fleet 모델 제한 사항 {#fleet-model-restrictions}

`FLEET_VERTEX_AI_ADC_ENABLED`를 설정하면, 저장된 키가 없는 모든 Fleet Vertex AI 모델이 설치의 모든 워크스페이스에서 같은 GSA로 Vertex AI를 호출합니다. 그 ID의 액세스 토큰이 다른 서버에 전달되지 않도록 이러한 모델에는 다음 제한이 적용됩니다.

- HTTPS로 Google Vertex AI 엔드포인트만 호출할 수 있습니다.
- `us-central1`이나 `global` 같은 일반 위치를 사용해야 합니다.
- `client_args`를 설정할 수 없습니다.

저장된 서비스 계정 키를 사용하는 모델에는 이러한 제한이 없습니다.

## 함께 보기

- [모델 제공자](playground-model-providers.md#gemini-enterprise-agent-platform): 플레이그라운드에서 Vertex AI 모델을 선택합니다.
- [셀프 호스팅 LangSmith에서 Fleet 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-fleet): 이 페이지의 Fleet 설정에 필요한 Fleet을 설치합니다.
- [제공자 인증](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#configure-gemini-enterprise-agent-platform): 서비스 계정 키나 워크로드 ID 페더레이션으로 LLM Gateway를 Vertex AI에 인증합니다. GKE 워크로드 ID는 게이트웨이에 적용되지 않습니다.
- [Engine용 모델 제공자 구성하기](https://docs.langchain.com/langsmith/engine-self-hosted-model-providers#use-cloud-identity-for-your-model-providers): 자체 Helm 설정을 사용하는 Engine에 워크로드 ID를 설정합니다.
