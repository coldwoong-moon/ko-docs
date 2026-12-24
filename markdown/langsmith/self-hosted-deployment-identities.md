<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-deployment-identities | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 배포별 ID와 SecretProviderClass 구성하기

각 셀프 호스팅 LangSmith 배포에 Kubernetes ServiceAccount와 Secrets Store CSI SecretProviderClass를 만들어, 에이전트마다 자체 클라우드 ID와 마운트된 시크릿을 갖게 합니다.

각 [셀프 호스팅 Agent Server 배포](deploy-to-self-hosted-overview.md)는 Kubernetes `ServiceAccount`와 Secrets Store CSI `SecretProviderClass`를 정의할 수 있습니다. 이러한 리소스는 배포에 자체 클라우드 ID를 부여하고 클라우드 시크릿을 파일로 마운트합니다. 오퍼레이터가 배포의 네임스페이스에 리소스를 만듭니다.

이 기능에는 번들 오퍼레이터가 포함된 전체 셀프 호스팅 LangSmith 설치가 필요합니다. LangSmith Cloud, 독립형 Agent Server, 원격 리스너의 배포에서는 사용할 수 없습니다. BYOC는 [배포별 ID와 SecretProviderClass 추가하기](https://docs.langchain.com/langsmith/byoc-namespaces-identities#add-per-deployment-identities-and-secretproviderclasses)를 참고하세요.

!!! note

    배포별 ID에는 LangSmith Helm 차트 버전 [0.18.0](https://github.com/langchain-ai/helm/releases/tag/langsmith-0.18.0) 이상이 필요합니다. 차트의 이미지를 재정의한다면 `langgraph-operator`를 0.1.66 이상으로 유지하세요.

## 작동 방식

LangSmith UI나 [컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)를 통해 배포에 매니페스트를 최대 16개 추가합니다. LangSmith는 두 가지 리소스 종류를 받습니다.

- `v1` `ServiceAccount`: 클라우드용 워크로드 ID 어노테이션을 담습니다.
- `secrets-store.csi.x-k8s.io/v1` `SecretProviderClass`: Secrets Store CSI 드라이버가 어떤 시크릿을 가져올지 지정합니다.

오퍼레이터는 배포를 소유자로 지정해 각 객체를 만듭니다. 배포가 제어하지 않는 기존 객체는 인계받거나 업데이트하지 않습니다. 또한 다른 배포가 만든 `ServiceAccount`나 `SecretProviderClass`를 사용하는 배포는 롤아웃하지 않습니다.

매니페스트를 저장하면 배포가 다시 배포됩니다. 매니페스트는 리비전이 아니라 배포에 속하므로 롤백해도 이전 매니페스트가 복원되지 않습니다.

LangSmith는 매니페스트를 데이터베이스와 배포의 사용자 지정 리소스에 평문으로 저장합니다. 레이블, 어노테이션, 매개변수에 자격 증명을 넣지 마세요. 기능이 활성화되어 있는 동안 배포 상세 API는 배포를 업데이트할 수 있는 사용자에게만 저장된 매니페스트를 반환합니다. 서비스 주체, 목록 응답, 레거시 배포 응답에는 매니페스트가 제공되지 않습니다.

## 사전 준비

- 설치에 활성화된 Agent Server 호스팅. [Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)를 참고하세요.
- 배포를 업데이트할 권한.
- 클러스터에 설치된 [Secrets Store CSI 드라이버](https://secrets-store-csi-driver.sigs.k8s.io/getting-started/installation)와 클라우드용 제공자. LangSmith 차트는 둘 다 설치하지 않습니다.
- 클러스터에 구성된 워크로드 ID.

## 기능 활성화하기

배포별 매니페스트는 기본적으로 꺼져 있습니다. [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에서 `config.deployment.extraManifestsEnabled`를 `true`로 설정하세요.

```yaml
config:
  deployment:
    enabled: true
    extraManifestsEnabled: true
operator:
  enabled: true
```

차트는 LangSmith 백엔드와 오퍼레이터에서 기능을 활성화합니다. 또한 오퍼레이터에 `secretproviderclasses`에 대한 `get`, `create`, `patch`, `delete` 권한을 부여합니다. `operator.rbac.create`를 `false`로 설정하면 이러한 권한을 직접 부여하세요.

`config.deployment.enabled`와 `operator.enabled`도 `true`가 아니면 백엔드 설정은 꺼진 상태로 유지됩니다. 백엔드와 오퍼레이터가 동기화되도록 환경 변수를 재정의하지 말고 차트 설정을 사용하세요.

## 배포에 매니페스트 추가하기

먼저 배포를 만드세요. ID와 시크릿 마운트를 구성하려면 다음과 같이 하세요.

1. **배포 설정 열기**

    배포의 **Deployment Settings**를 열고 **Kubernetes Resources** 섹션을 찾으세요.

2. **매니페스트 작성하기**

    **Extra Kubernetes Manifests**에 `---`로 구분한 YAML 문서를 입력하세요. 각 `metadata.name`은 편집기에 표시된 접두사, 즉 배포의 리소스 이름 뒤에 `-`를 붙인 값으로 시작하세요.

    `metadata.namespace`를 설정하지 마세요. 오퍼레이터는 항상 배포의 네임스페이스를 사용합니다.

3. **시크릿 마운트하기**

    **Secret mounts** 아래에는 편집기에 있는 `SecretProviderClass`마다 **Mount path**가 있습니다. 예를 들어 `/mnt/secrets`처럼 경로를 설정하세요. 각 시크릿은 그 경로 아래에 파일로 나타납니다.

4. **서비스 계정 선택하기**

    **Service account name**을 매니페스트에 정의한 계정으로 설정하세요. `ServiceAccount`를 정확히 하나 정의하면 LangSmith가 이름을 제안하지만, 직접 입력한 이름은 그대로 유지합니다.

5. **저장하고 다시 배포하기**

    **Save and redeploy**를 선택해 매니페스트, 시크릿 마운트, 서비스 계정을 함께 적용하세요.

![ServiceAccount와 SecretProviderClass 매니페스트를 추가하고, 자동으로 선택된 서비스 계정을 확인하고, 마운트 경로를 /mnt/secrets로 설정한 다음 배포 설정을 저장하는 모습](../../langsmith/img/self-hosted-deployment-identities.gif.webp)

*로컬 LangSmith 인스턴스에서 매니페스트와 시크릿 마운트를 구성하는 모습입니다. 이 녹화에는 자리 표시자 클라우드 값이 사용되었으며 Kubernetes 롤아웃은 나오지 않습니다.*

## 예시

각 예시는 `my-agent-0123abcd-`를 접두사로 사용합니다. 편집기가 배포에 대해 표시하는 접두사로 바꾸세요. 꺾쇠괄호 안의 다른 모든 값도 자신의 값으로 바꾸세요.

클라우드의 워크로드 ID 바인딩은 정확한 `ServiceAccount`와 배포의 네임스페이스를 지정해야 합니다. 네임스페이스는 `kubectl get lgp -A`로 찾으세요.

=== "Azure Key Vault"

    [Azure Key Vault 제공자](https://azure.github.io/secrets-store-csi-driver-provider-azure/docs/getting-started/installation/)를 설치하고 [Microsoft Entra Workload ID](https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview)를 설정하세요.

    1. 사용자 할당 관리 ID를 만들고 볼트에 대한 `Key Vault Secrets User`를 부여합니다.
    2. 관리 ID에 페더레이션 ID 자격 증명을 추가합니다. 발급자(issuer)는 클러스터의 OIDC 발급자 URL로, 주체(subject)는 `system:serviceaccount:<namespace>:my-agent-0123abcd-kv`로, 대상(audience)은 `api://AzureADTokenExchange`로 설정합니다.

    ```yaml
    apiVersion: v1
    kind: ServiceAccount
    metadata:
      name: my-agent-0123abcd-kv
      annotations:
        azure.workload.identity/client-id: <managed-identity-client-id>
    ---
    apiVersion: secrets-store.csi.x-k8s.io/v1
    kind: SecretProviderClass
    metadata:
      name: my-agent-0123abcd-kv
    spec:
      provider: azure
      parameters:
        clientID: <managed-identity-client-id>
        tenantId: <tenant-id>
        keyvaultName: <vault-name>
        objects: |
          array:
            - |
              objectName: <secret-name>
              objectType: secret
    ```

    `clientID`는 필수입니다. `usePodIdentity`와 `useVMManagedIdentity`는 `"false"`만 가능합니다.

=== "AWS Secrets Manager"

    [AWS Secrets and Configuration Provider](https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_csi_driver.html)를 설치하세요. [서비스 계정용 IAM 역할](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)이나 [EKS Pod Identity](https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html)를 통해 시크릿을 읽을 수 있는 IAM 역할을 `ServiceAccount`에 부여하세요.

    서비스 계정용 IAM 역할을 사용하면 `ServiceAccount`에 역할을 어노테이션으로 지정하세요.

    ```yaml
    apiVersion: v1
    kind: ServiceAccount
    metadata:
      name: my-agent-0123abcd-aws
      annotations:
        eks.amazonaws.com/role-arn: arn:aws:iam::<account-id>:role/<role-name>
    ---
    apiVersion: secrets-store.csi.x-k8s.io/v1
    kind: SecretProviderClass
    metadata:
      name: my-agent-0123abcd-aws
    spec:
      provider: aws
      parameters:
        region: <region>
        objects: |
          - objectName: "<secret-name>"
            objectType: "secretsmanager"
    ```

    EKS Pod Identity를 사용하면 어노테이션 대신 `ServiceAccount`에 대한 파드 ID 연결을 만들고, `parameters`에 `usePodIdentity: "true"`를 추가하세요.

=== "Google Secret Manager"

    [Google Secret Manager 제공자](https://github.com/GoogleCloudPlatform/secrets-store-csi-driver-provider-gcp)를 설치하고 클러스터와 노드 풀에서 [GKE용 Workload Identity Federation](https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity)을 활성화하세요. 이 예시는 Kubernetes `ServiceAccount`를 Google IAM 서비스 계정에 연결합니다.

    1. Google IAM 서비스 계정을 만듭니다. 해당 시크릿에만 `roles/secretmanager.secretAccessor`를 부여합니다.
    2. 그 IAM 서비스 계정에 대한 `roles/iam.workloadIdentityUser`를 `serviceAccount:<project-id>.svc.id.goog[<namespace>/my-agent-0123abcd-gcp]`에 부여합니다.
    3. 아래와 같이 `iam.gke.io/gcp-service-account`를 그 IAM 서비스 계정의 이메일로 설정합니다.

    ```yaml
    apiVersion: v1
    kind: ServiceAccount
    metadata:
      name: my-agent-0123abcd-gcp
      annotations:
        iam.gke.io/gcp-service-account: <gsa-name>@<project-id>.iam.gserviceaccount.com
    ---
    apiVersion: secrets-store.csi.x-k8s.io/v1
    kind: SecretProviderClass
    metadata:
      name: my-agent-0123abcd-gcp
    spec:
      provider: gcp
      parameters:
        secrets: |
          - resourceName: "projects/<project-id>/secrets/<secret-name>/versions/latest"
            path: "<file-name>"
    ```

    `gcp` 제공자가 필요합니다. GKE Secret Manager 애드온은 LangSmith가 받지 않는 `gke` 제공자를 사용합니다. `auth`를 설정할 때는 `pod-adc`여야 합니다.

## 매니페스트 규칙

LangSmith는 다음 규칙을 어기는 저장을 거부합니다. 오퍼레이터는 매니페스트를 적용하기 전에 다시 검증합니다.

- **이름**: 필수 접두사가 붙은 소문자 Kubernetes DNS 하위 도메인 이름을 사용하세요. 같은 종류 안에서 이름을 반복하지 마세요.
- **메타데이터**: `metadata`에는 `name`, `labels`, `annotations`만 설정할 수 있습니다. 레이블과 어노테이션 키는 유효한 Kubernetes 정규화된 이름이어야 하고 값은 문자열이어야 합니다. 레이블 값은 유효한 Kubernetes 레이블 값이기도 해야 합니다. `lgp-operator.io/` 또는 `apps.langchain.ai/`로 시작하는 키는 예약되어 있습니다.
- **서비스 계정**: `ServiceAccount`에는 `apiVersion`, `kind`, `metadata` 외에 `automountServiceAccountToken`만 설정할 수 있습니다. `automountServiceAccountToken`은 불리언으로 설정하세요.
- **시크릿 제공자 클래스**: `SecretProviderClass`의 `spec`에는 `provider`와 `parameters`만 포함할 수 있습니다. LangSmith는 `secretObjects`를 거부하므로 제공자가 Kubernetes `Secret`을 동기화하지 않습니다.
- **매개변수**: 모든 값은 문자열이어야 합니다. 각 제공자는 다음 키만 받습니다.

| 제공자 | 허용되는 `parameters` |
|----------|----------------------|
| `aws` | `objects`, `region`, `failoverRegion`, `pathTranslation`, `usePodIdentity`, `preferredAddressType` |
| `azure` | `clientID`, `tenantId`, `keyvaultName`, `cloudName`, `objects`, `usePodIdentity`, `useVMManagedIdentity` |
| `gcp` | `secrets`, `auth` |

## 매니페스트 업데이트 또는 제거하기

**Deployment Settings**에서 매니페스트를 편집하고 저장하세요. 편집기를 비우면 모든 매니페스트가 제거됩니다.

`ServiceAccount`를 제거하기 전에 **Service account name**을 비우거나 다른 계정을 선택하세요. 필드를 비우면 설치의 기본 서비스 계정 구성으로 돌아갑니다.

오퍼레이터는 롤아웃이 완료되고 남은 참조가 없을 때만 제거된 객체를 삭제합니다. 현재 서버 구성, 네임스페이스의 모든 Deployment 템플릿, 기존의 모든 파드를 확인합니다. 여기에는 0으로 축소된 템플릿과 종료 중인 파드도 포함됩니다. 삭제할 수 있게 하려면 남은 참조를 제거하세요.

마운트가 있는 저장된 `SecretProviderClass`가 매니페스트에서 빠져 있으면 저장하기 전에 **Deployment Settings**에 경고가 표시됩니다. 저장하면 그 마운트가 제거됩니다. `SecretProviderClass`의 이름을 바꿀 때는 저장하기 전에 새 이름에 대한 **Mount path**를 설정하세요.

배포를 삭제하면 Kubernetes 가비지 컬렉션을 통해 객체가 삭제됩니다. 이로 인해 배포의 파드가 아직 드레인되는 동안 객체가 제거될 수 있습니다.

객체를 제거하려면 기능을 비활성화하기 전에 매니페스트와 참조를 지우세요. `config.deployment.extraManifestsEnabled`를 `false`로 설정하면 기존 객체는 변경되지 않은 채 남습니다. 비활성화된 동안 API는 `extra_manifests` 변경을 거부합니다. 이 필드를 생략하거나 저장된 목록을 그대로 다시 보내는 업데이트는 계속 성공합니다.

추가 매니페스트를 보존하지 않는 버전으로 다운그레이드하기 전에 기능을 비활성화하세요. 다시 활성화하기 전에 이 기능을 지원하는 버전과 의도한 매니페스트를 복원하세요.

## 상태 확인하기

오퍼레이터는 배포의 `LGP` 리소스에 있는 `ExtraManifestsReady` 조건으로 진행 상황을 보고합니다.

```bash
kubectl get lgp <name> -n <namespace> \
  -o jsonpath='{.status.conditions[?(@.type=="ExtraManifestsReady")]}'
```

| 사유 | 의미 |
|--------|---------|
| `Applied` | 모든 매니페스트가 적용되었습니다. |
| `InvalidManifests` | 매니페스트가 규칙을 어겼습니다. 매니페스트를 수정하세요. |
| `ReferenceForbidden` | 배포가 다른 배포에서 만든 `ServiceAccount`나 `SecretProviderClass`를 사용합니다. |
| `ApplyFailed` | 예를 들어 `SecretProviderClass` CRD가 설치되지 않아 오퍼레이터가 매니페스트를 적용할 수 없습니다. 클러스터나 매니페스트를 수정하세요. |
| `ApplyRetrying` | 오퍼레이터가 시간 초과나 필드 소유권 충돌 같은 오류를 재시도합니다. 충돌이 발생하면 필드 소유권을 직접 해결해야 할 수 있습니다. |
| `PrunePending` | 롤아웃이나 삭제가 대기 중이거나, 제거된 객체에 아직 참조가 있습니다. 남은 참조를 제거하고 롤아웃과 파드 종료를 기다리세요. |
| `PruneFailed` | 오퍼레이터가 제거된 객체를 삭제하지 못했습니다. |
| `Disabled` | 배포가 아직 매니페스트를 선언하고 있지만 오퍼레이터에서 기능이 꺼져 있습니다. |

`InvalidManifests`, `ReferenceForbidden`, `ApplyFailed`, `ApplyRetrying`이면 이전 리비전이 계속 실행됩니다. `PrunePending`과 `PruneFailed`는 롤아웃을 막지 않습니다. 매니페스트, 인벤토리, 금지된 참조가 남아 있지 않으면 이 조건은 없습니다.

파드가 `ContainerCreating`에 머무르면 `kubectl describe pod`를 실행하세요. `FailedMount` 이벤트 메시지를 살펴보세요. 드라이버와 제공자 설치, 워크로드 ID 바인딩과 권한, 시크릿 이름과 위치를 확인하세요.

## 함께 보기

- [Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)
- [셀프 호스팅 플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features)
- [데이터 저장소의 IAM 인증 구성하기](configure-iam-auth.md)
