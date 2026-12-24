<!-- 원문: https://docs.langchain.com/langsmith/self-host-playground-environment-settings | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 모델 제공자에 환경 변수 사용하기

Gemini Enterprise Agent Platform과 AWS IRSA를 포함해, 셀프 호스팅 LangSmith의 플레이그라운드 서비스에 모델 제공자 자격 증명과 옵션을 환경 변수로 설정합니다.

!!! note

    이 기능은 Helm 차트 버전 0.10.27(애플리케이션 버전 0.10.74) 이상에서만 사용할 수 있습니다.

많은 모델 제공자는 환경 변수로 자격 증명과 기타 구성 옵션을 설정할 수 있게 지원합니다. 코드나 구성 파일에 민감한 정보를 하드코딩하지 않으려는 셀프 호스팅 배포에 유용합니다. LangSmith에서 대부분의 모델 상호 작용은 `playground` 서비스를 통해 이루어지며, 이러한 환경 변수 중 다수를 파드에 직접 구성할 수 있습니다. 그러면 [플레이그라운드](playground-model-providers.md) UI에서 자격 증명을 설정하지 않아도 됩니다.

## 요구 사항

* `playground` 서비스가 실행 중인 셀프 호스팅 LangSmith 인스턴스.
* 구성하려는 제공자가 환경 변수를 통한 구성을 지원해야 합니다. 확인하려면 [LangChain 통합 문서](https://docs.langchain.com/oss/python/integrations/providers/overview)에서 해당 제공자의 채팅 모델 페이지를 참고하세요.
* `playground` 서비스에 연결할 시크릿이나 역할.

    * IRSA의 경우 클라우드 제공자에서 `langsmith-playground` 서비스 계정에 해당 시크릿이나 역할에 접근할 권한을 부여하세요. 방법은 [AWS IRSA (EKS)](#aws-irsa-eks)를 참고하세요.

## 구성

위의 매개변수로 LangSmith 인스턴스가 모델 제공자에 환경 변수를 사용하도록 구성할 수 있습니다. LangSmith Helm 차트 설치의 `langsmith_config.yaml` 파일을 수정하면 됩니다.

```yaml title="Helm"
playground:
  deployment:
    extraEnv:
      - name: OPENAI_BASE_URL
        value: https://<my_proxy_url>
      - name: OPENAI_API_KEY
        valueFrom:
          secretKeyRef:
            name: <your_secret_name>
            key: api_key
  serviceAccount: # Can be useful if you want to use IRSA or workload identity
    annotations:
      eks.amazonaws.com/role-arn: <your_role_arn>
```

## Gemini Enterprise Agent Platform 구성

시크릿을 사용하는 환경 변수나 GKE용 GCP Workload Identity를 사용해 플레이그라운드 서비스의 Gemini Enterprise Agent Platform 자격 증명을 구성할 수 있습니다.

### 시크릿 사용하기

Kubernetes 시크릿을 사용해 Gemini Enterprise Agent Platform 자격 증명을 구성합니다.

```yaml title="Helm"
playground:
  deployment:
    extraEnv:
      # Playground-specific secret (recommended)
      - name: GOOGLE_VERTEX_AI_WEB_CREDENTIALS
        valueFrom:
          secretKeyRef:
            name: gcp-vertexai-secret
            key: credentials_json  # Your full service account JSON as string
      # Standard fallback option
      - name: GOOGLE_APPLICATION_CREDENTIALS
        value: /secrets/gcp-key.json
      # Optional: Set project/location if not in model config
      - name: GOOGLE_CLOUD_PROJECT
        value: "your-gcp-project-id"
      - name: VERTEXAI_PROJECT_ID
        value: "your-gcp-project-id"
      - name: VERTEXAI_LOCATION
        value: "us-central1"
    volumeMounts:
      - name: gcp-secret-volume
        mountPath: /secrets
        readOnly: true
    volumes:
      - name: gcp-secret-volume
        secret:
          secretName: gcp-key-json  # JSON file secret
          defaultMode: 0444
```

### 워크로드 ID 사용하기

GKE에서 실행되는 셀프 호스팅 LangSmith에서는 플레이그라운드가 서비스 계정 JSON 키 대신 Workload Identity Federation과 ADC를 사용할 수 있습니다. 플레이그라운드를 [Engine chat](https://docs.langchain.com/langsmith/ask-engine), Insights, Fleet과 함께 구성하려면 [GKE 워크로드 ID로 Vertex AI 인증하기](self-host-gke-vertex-ai-workload-identity.md)를 참고하세요.

## AWS IRSA (EKS)

EKS 클러스터에서는 [AWS IRSA (IAM Roles for Service Accounts)](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)를 사용해 자격 증명을 저장하지 않고 `playground` 서비스 계정에 AWS 리소스 접근 권한을 부여할 수 있습니다. 서비스 계정에 IAM 역할 ARN을 어노테이션으로 추가하세요.

=== "Helm"

    ```yaml
    playground:
      serviceAccount:
        create: true  # Enable if not exists
        annotations:
          eks.amazonaws.com/role-arn: arn:aws:iam::<account>:role/LangSmith-Playground-Role
    ```

!!! note

    플레이그라운드 서비스가 접근해야 하는 AWS 리소스에 필요한 권한이 AWS IAM 역할에 있는지 확인하세요.
