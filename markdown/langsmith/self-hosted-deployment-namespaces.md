<!-- 원문: https://docs.langchain.com/langsmith/self-hosted-deployment-namespaces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 Agent Server의 배포 네임스페이스

Helm 차트, UI, 컨트롤 플레인 API를 사용해 셀프 호스팅 LangSmith Agent Server 배포의 워크스페이스별 Kubernetes 네임스페이스를 구성합니다.

배포 네임스페이스를 사용하면 관리자가 각 워크스페이스의 [Agent Server](agent-server.md) 배포에 전용 Kubernetes 네임스페이스를 할당할 수 있습니다. 이를 사용해 워크로드를 분리하고 네임스페이스별 리소스 할당량, 네트워크 정책, 역할 기반 접근 제어(RBAC)를 적용하세요.

!!! note

    독립형 셀프 호스팅 설치에는 `langsmith` Helm 차트 버전 `0.19.0-rc.2` 이상과 LangSmith 백엔드 및 프런트엔드 이미지 `0.19.2rc1` 이상이 필요합니다.

| 호스팅 옵션 | 지원 |
| :--- | :--- |
| [독립형 셀프 호스팅](deploy-to-self-hosted-overview.md) | 원격 리스너 없이 지원됩니다. 아래의 Helm 단계를 따르세요. |
| [BYOC](https://docs.langchain.com/langsmith/byoc) | 원격 리스너가 없는 데이터 플레인에서 지원됩니다. LangChain 팀에 허용 네임스페이스 구성을 요청하세요. 아래의 Helm 단계는 적용되지 않습니다. |
| LangSmith Cloud | 지원되지 않습니다. |

원격 리스너에 할당된 배포(`source_config.listener_id`)와 scale-to-zero 배포는 배포 네임스페이스를 지원하지 않습니다.

## 사전 준비 사항

독립형 셀프 호스팅 설치에서는 `images.backendImage.tag`와 `images.frontendImage.tag`를 `0.19.2rc1` 이상으로 설정하세요. `0.19.0-rc.6`까지의 차트 릴리스는 기본값이 `0.18.29rc1`이며, 이 버전은 독립형 설치에서 이 구성을 지원하지 않습니다.

계속하기 전에 클러스터와 Helm 값을 준비하세요.

- **Agent Server 호스팅 활성화**: Helm 값에서 `config.deployment.enabled: true`를 설정하세요. [Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)를 참고하세요.
- **Gateway API 또는 Istio Gateway**: `gateway.enabled: true`([Gateway API](self-host-ingress.md#option-2-gateway-api)) 또는 `istioGateway.enabled: true`([Istio Gateway](self-host-ingress.md#option-3-istio-gateway))를 활성화하세요. 공유 Kubernetes Ingress(`ingress.enabled: true`만 설정)는 배포 네임스페이스를 지원하지 않습니다.
- **네임스페이스 간 라우트 허용(Gateway API)**: `gateway.enabled: true`를 사용할 때는 대상 네임스페이스의 `HTTPRoute` 리소스를 허용하도록 Kubernetes `Gateway` 리스너를 구성하세요. 예를 들어 `allowedRoutes.namespaces.from: All` 또는 일치하는 레이블 `Selector`를 설정하세요.
- **미리 존재하는 네임스페이스**: 차트를 업그레이드하기 전에 모든 대상 Kubernetes 네임스페이스를 만드세요. 차트는 네임스페이스를 만들지 않습니다.
- **각 대상 네임스페이스의 이미지 풀 시크릿**: `images.imagePullSecrets` 또는 `operator.templates.deployment`에서 풀 시크릿을 지정하는 경우 모든 대상 네임스페이스에 일치하는 `Secret` 객체를 만드세요. Kubernetes는 파드 자체의 네임스페이스에서 풀 시크릿을 찾으며, 차트는 시크릿을 만들거나 복사하지 않습니다. [비공개 레지스트리 인증 구성하기](enable-self-hosted-agent-server.md#configure-authentication-for-private-registries)를 참고하세요.
- **워크스페이스 ID**: 허용 네임스페이스를 받을 각 LangSmith 워크스페이스의 UUID를 수집하세요.

## 허용 네임스페이스 구성하기

[`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts) 파일의 `config.deployment.namespaces` 아래에서 각 워크스페이스 UUID를 허용되는 Kubernetes 네임스페이스에 매핑하세요.

배포 네임스페이스를 구성하려면 다음과 같이 하세요.

1. **대상 네임스페이스와 풀 시크릿 만들기**

    클러스터에 각 대상 네임스페이스를 만드세요. 설치에서 `images.imagePullSecrets`를 사용한다면 각 대상 네임스페이스에 일치하는 풀 시크릿을 만드세요.

    ```bash
    kubectl create namespace agents-production
    kubectl create namespace agents-staging
    ```

2. **Helm 값에 config.deployment.namespaces 추가하기**

    `config.deployment.enabled: true` 및 `gateway.enabled: true` 또는 `istioGateway.enabled: true`와 함께 워크스페이스-네임스페이스 맵과 이미지 태그를 추가하세요. 워크스페이스 ID와 Gateway 이름, 네임스페이스를 실제 값으로 바꾸세요.

    ```yaml
    config:
      deployment:
        enabled: true
        namespaces:
          "00000000-0000-0000-0000-000000000001":
            - "agents-production"
            - "agents-staging"

    images:
      backendImage:
        tag: "0.19.2rc1"
      frontendImage:
        tag: "0.19.2rc1"

    gateway:
      enabled: true
      name: "my-gateway"
      namespace: "gateway-system"
    ```

3. **LangSmith Helm 릴리스 업그레이드하기**

    업데이트한 값을 LangSmith 릴리스에 적용하세요. `<version>`과 `<namespace>`를 차트 버전과 설치 네임스페이스로 바꾸세요.

    ```bash
    helm upgrade -i langsmith langchain/langsmith \
      --values langsmith_config.yaml \
      --version <version> \
      -n <namespace> \
      --wait --debug
    ```

### Helm 차트 구성 검토하기

`config.deployment.enabled`가 `true`이고 `config.deployment.namespaces`가 비어 있지 않으면 차트가 다음 리소스를 만들고 업데이트합니다.

- **허용 목록 환경 변수**: `host-backend`와 클러스터 내 배포 워커(`listener`)가 읽는 공유 ConfigMap에 `HOST_DEPLOYMENT_NAMESPACES`를 JSON 객체로 설정합니다. 하위 호환성을 위해 `host-backend`는 대체 별칭인 `HOST_BYOC_DEPLOYMENT_NAMESPACES`도 읽습니다. 둘 다 설정된 경우 `HOST_DEPLOYMENT_NAMESPACES`가 우선합니다.
- **컨트롤 플레인과 워커 RBAC**: `hostBackend.rbac.create`가 `true`(기본값)이면 차트가 `<release-fullname>-<release-namespace>-deployment-namespaces`라는 `ClusterRole`을 만듭니다. 또한 릴리스 네임스페이스 외에 나열된 각 네임스페이스에 `RoleBinding`을 만들어 릴리스 네임스페이스의 `host-backend`와 `listener` ServiceAccount를 모두 바인딩합니다. 두 ServiceAccount는 이미 릴리스 네임스페이스에 접근할 수 있으므로 차트는 해당 네임스페이스를 건너뜁니다.
- **오퍼레이터 감시 범위**: `operator.watchNamespaces`가 비어 있지 않은 쉼표 구분 목록이면 차트가 `config.deployment.namespaces`의 네임스페이스를 중복 제거해 `WATCH_NAMESPACE`에 추가합니다. `operator.rbac.create`가 `true`이면 감시 대상 네임스페이스마다 오퍼레이터용 `Role`과 `RoleBinding` 리소스도 만듭니다. `operator.watchNamespaces`가 비어 있으면(기본값) `WATCH_NAMESPACE`도 비어 있으며 오퍼레이터가 클러스터 전체의 모든 네임스페이스를 감시합니다.

차트의 `ClusterRole`은 각 `RoleBinding`을 통해 다음과 같은 네임스페이스 범위 권한을 부여합니다.

| API 그룹 | 리소스 | 동사 |
| :--- | :--- | :--- |
| `""` (core) | `pods` | `list` |
| `""` (core) | `pods/log` | `get` |
| `""` (core) | `secrets` | `get`, `create`, `update`, `delete` |
| `""` (core) | `services` | `delete` |
| `""` (core) | `persistentvolumeclaims` | `list`, `delete` |
| `apps` | `replicasets`, `deployments/status` | `get` |
| `apps` | `deployments` | `get`, `delete` |
| `apps` | `statefulsets` | `delete` |
| `apps.langchain.ai` | `lgps` | `get`, `create`, `update`, `delete` |

`hostBackend.rbac.create: false`로 설정한 경우, 배포를 만들기 전에 모든 대상 네임스페이스에서 `host-backend`와 `listener` ServiceAccount 둘 다에 동등한 `RoleBinding` 권한을 만드세요.

### 네임스페이스 제약 조건 확인하기

Helm 차트와 `host-backend`는 다음 제약 조건을 적용합니다. 차트 유효성 검사는 `config.skipValidation`이 `true`일 때도 실행됩니다.

- **유효한 워크스페이스 UUID**: `config.deployment.namespaces`의 모든 키는 유효한 워크스페이스 UUID여야 합니다.
- **네임스페이스당 하나의 워크스페이스**: 각 네임스페이스는 최대 하나의 워크스페이스에 속합니다. 같은 네임스페이스가 둘 이상의 워크스페이스 아래에 나타나면 Helm 템플릿 렌더링이 실패합니다. 런타임에 `host-backend`는 `HOST_DEPLOYMENT_NAMESPACES`에서 여러 워크스페이스 아래에 나열된 네임스페이스로의 배포를 해당하는 모든 워크스페이스에 대해 거부합니다.
- **예약된 시스템 네임스페이스**: 차트와 `host-backend`는 모두 `kube-`, `gke-`, `gmp-`로 시작하는 네임스페이스를 거부합니다. 또한 `default`, `crossplane-system`, `istio-system`, `istio-ingress`, `buildkit-system`, `cert-manager`, `external-secrets`, `gatekeeper-system`, `keda`, `karpenter`, `observability`, `sandbox`, `sandbox-workloads`도 거부합니다.
- **유효한 DNS 레이블**: API에 전달하는 네임스페이스 이름은 `^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$`와 일치하고 최대 63자여야 합니다.
- **워크스페이스 간 충돌 검사**: 다른 워크스페이스에 해당 네임스페이스의 배포가 아직 있으면 그 네임스페이스에 배포를 만드는 요청이 `409`로 실패합니다. 현재 삭제 중인 배포도 포함됩니다.
- **생성 후 변경 불가**: 배포의 네임스페이스는 생성 시점에 고정되며 나중에 변경할 수 없습니다.

## 워크로드와 빌드 배치 이해하기

배포 네임스페이스를 선택하면 런타임 리소스가 실행되는 위치가 바뀌지만, 이미지 빌드는 LangSmith 설치 네임스페이스에 남습니다.

- **런타임 리소스**: 선택한 네임스페이스에서 `LGP` 사용자 지정 리소스, API 서버와 큐 워커 파드, 관리형 PostgreSQL과 Redis 파드가 실행됩니다. Service, Secret, PersistentVolumeClaim, `HTTPRoute` 또는 `VirtualService` 객체도 여기에 있습니다.
- **빌드 작업**: 설치에 빌드가 구성된 경우 빌드 작업은 선택한 배포 네임스페이스가 아니라 여전히 LangSmith 설치 네임스페이스에서 실행됩니다.
- **런타임 로그**: `host-backend`는 차트가 구성한 RBAC 바인딩을 사용해 선택한 네임스페이스에서 배포 파드 로그를 직접 읽습니다.

## 네임스페이스 선택하기

배포 생성 권한이 있는 사용자는 LangSmith UI 또는 [컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)를 통해 자신의 워크스페이스에 허용된 네임스페이스 중에서 선택할 수 있습니다.

### LangSmith UI 사용하기

워크스페이스에 허용된 네임스페이스가 있으면 배포 생성 양식에 **Kubernetes namespace** 드롭다운이 표시됩니다. 이 드롭다운은 Docker 이미지 배포에 나타나며, GitHub 빌드가 활성화된 경우 GitHub 저장소 배포에도 나타납니다.

새 배포를 허용된 네임스페이스에 배치하려면 다음과 같이 하세요.

1. LangSmith에서 워크스페이스의 배포 생성 양식을 여세요.
1. **Kubernetes namespace**에서 허용된 네임스페이스를 선택하세요. 설치 네임스페이스를 사용하려면 설정하지 않은 상태로 두세요. 선택을 해제하려면 같은 네임스페이스를 다시 선택하세요.
1. 나머지 배포 설정을 완료하고 제출하세요.

네임스페이스 요청이 실패하거나 허용된 네임스페이스가 반환되지 않으면 LangSmith가 드롭다운을 숨깁니다. 원격 리스너나 scale-to-zero 배포를 선택할 때도 드롭다운을 숨깁니다.

### 컨트롤 플레인 API 사용하기

독립형 셀프 호스팅 설치에서는 `https://<host>/api-host`를 컨트롤 플레인 API 기본 URL로 사용하세요. BYOC에서는 같은 `/api-host` 접두사와 함께 [데이터 플레인 엔드포인트](https://docs.langchain.com/langsmith/byoc-usage#route-api-requests)를 사용하세요. 모든 요청에 `X-Api-Key`와 `X-Tenant-Id` 헤더를 포함하세요.

#### 허용된 네임스페이스 나열하기

`GET /v2/deployments/namespaces`를 호출해 워크스페이스에 허용된 네임스페이스를 이름의 알파벳순으로 정렬된 상태로 가져오세요.

```bash
curl -sS "https://<host>/api-host/v2/deployments/namespaces" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $WORKSPACE_ID"
```

응답 예:

```json
{
  "items": [
    { "name": "agents-production" },
    { "name": "agents-staging" }
  ]
}
```

워크스페이스에 허용된 네임스페이스가 없거나, LangSmith Cloud이거나, 리스너 기반 설치인 경우 엔드포인트는 빈 `items` 배열을 반환합니다.

#### 네임스페이스에 배포 만들기

`POST /v2/deployments`에서 `source_config.k8s_namespace`를 설정하세요. 배포를 설치 네임스페이스에 배치하려면 필드를 생략하거나 `null`을 전달하세요.

```json
{
  "name": "my-agent",
  "source": "external_docker",
  "source_config": {
    "k8s_namespace": "agents-production",
    "resource_spec": {}
  },
  "source_revision_config": {
    "image_uri": "myregistry.example.com/my-agent:v1.0.0"
  },
  "secrets": []
}
```

`host-backend`는 배포 레코드를 만들기 전에 대상 네임스페이스에서 Kubernetes `SelfSubjectAccessReview` 검사를 실행합니다. 이 검사는 `host-backend`가 해당 네임스페이스에서 파드를 나열하고, 파드 로그를 읽고, 배포를 가져올 수 있는지 확인합니다. 배포 중에 워커는 네임스페이스가 여전히 해당 워크스페이스의 `HOST_DEPLOYMENT_NAMESPACES`에 있는지 확인합니다. 그런 다음 전체 배포 권한 집합에 대해 `SelfSubjectAccessReview`를 실행합니다.

`GET /v2/deployments/{deployment_id}`는 선택한 네임스페이스를 `source_config.k8s_namespace`로 반환하며, 배포가 설치 네임스페이스에서 실행되면 `null`을 반환합니다.

`PATCH /v2/deployments/{deployment_id}`에서 null이 아닌 `source_config.k8s_namespace`를 보내면 `400`(`'source_config.k8s_namespace' cannot be updated.`)이 반환됩니다. 배포를 다른 네임스페이스로 옮기려면 대상 네임스페이스에 새 배포를 만들고 이전 배포를 삭제하세요.

## 네임스페이스 제거 또는 재할당하기

`config.deployment.namespaces`에서 네임스페이스를 제거하거나 다른 워크스페이스에 재할당하기 전에 그 네임스페이스의 모든 배포를 삭제하세요.

배포가 아직 실행 중인 네임스페이스를 제거하면 다음과 같은 영향이 있습니다.

- **새 리비전 실패**: 배포 워커는 `HOST_DEPLOYMENT_NAMESPACES`에서 해당 워크스페이스에 더 이상 나열되지 않은 네임스페이스를 재시도 없이 거부합니다.
- **범위가 지정된 오퍼레이터의 조정 중단**: `operator.watchNamespaces`가 설정된 경우 네임스페이스를 제거하면 `WATCH_NAMESPACE`에서도 빠집니다. 업그레이드는 해당 네임스페이스에 있는 오퍼레이터의 `Role`과 `RoleBinding`도 삭제합니다.
- **재할당 충돌**: 이전 워크스페이스의 배포(삭제 중인 배포 포함)가 남아 있으면 새 워크스페이스에서 `POST /v2/deployments`를 호출할 때 `409`가 반환됩니다.

## 구성 확인하기

Helm 릴리스를 업그레이드한 후 다음 명령을 실행해 허용 목록, RBAC 바인딩, API 엔드포인트가 활성 상태인지 확인하세요. `<fullname>`을 차트의 전체 릴리스 이름으로 바꾸세요(예: 릴리스 이름에 `langsmith`가 포함되면 `langsmith`, 그렇지 않으면 `<release>-langsmith`).

```bash
# Look up the host-backend Deployment and ServiceAccount names in your release namespace
kubectl get deploy,sa -n <namespace> | grep -E 'host-backend|listener'

# Confirm HOST_DEPLOYMENT_NAMESPACES on host-backend
kubectl exec -n <namespace> deploy/<fullname>-host-backend -- printenv HOST_DEPLOYMENT_NAMESPACES

# Confirm the RoleBinding exists in the target namespace
kubectl get rolebinding -n <target-namespace> | grep deployment-namespaces

# Confirm the host-backend and listener ServiceAccounts have access in the target namespace
kubectl auth can-i get pods/log -n <target-namespace> \
  --as=system:serviceaccount:<namespace>:<fullname>-host-backend
kubectl auth can-i create lgps.apps.langchain.ai -n <target-namespace> \
  --as=system:serviceaccount:<namespace>:<fullname>-listener

# Confirm the control plane API returns the workspace's allowed namespaces
curl -sS "https://<host>/api-host/v2/deployments/namespaces" \
  -H "X-Api-Key: $LANGSMITH_API_KEY" \
  -H "X-Tenant-Id: $WORKSPACE_ID"
```

`<target-namespace>`에 배포를 만든 후 사용자 지정 리소스와 파드가 해당 네임스페이스에 배치되었는지 확인하세요.

```bash
kubectl get lgp,pods -n <target-namespace>
```

## 문제 해결

| 증상 | 원인과 해결 방법 |
| :--- | :--- |
| Helm 업그레이드가 `gateway.enabled` 또는 `istioGateway.enabled`를 언급하며 실패함 | 배포 네임스페이스는 공유 Ingress를 사용할 수 없습니다. `config.deployment.namespaces`를 설정하기 전에 `gateway.enabled` 또는 `istioGateway.enabled`를 활성화하세요. |
| Helm 업그레이드가 워크스페이스 ID, 시스템 네임스페이스 또는 중복 네임스페이스를 언급하며 실패함 | `config.deployment.namespaces`의 모든 키가 유효한 워크스페이스 UUID이고, 예약된 시스템 네임스페이스가 나열되지 않았으며, 각 네임스페이스가 하나의 워크스페이스 아래에만 나타나는지 확인하세요. |
| UI에 **Kubernetes namespace** 드롭다운이 없음 | 독립형 셀프 호스팅 설치에서는 위의 이미지 버전을 확인하세요. `GET /v2/deployments/namespaces`가 성공하고 워크스페이스에 허용된 네임스페이스를 반환하는지 확인하세요. 원격 리스너 선택을 해제하고 scale-to-zero가 아닌 배포 유형을 사용하세요. |
| `POST /v2/deployments`가 `403`을 반환함 | 요청한 네임스페이스가 `HOST_DEPLOYMENT_NAMESPACES`에서 해당 워크스페이스에 허용되지 않았거나 둘 이상의 워크스페이스 아래에 나열되어 있습니다. |
| `POST /v2/deployments`가 누락된 권한을 언급하며 `400`을 반환함 | 대상 네임스페이스가 존재하지 않거나 `host-backend` ServiceAccount에 해당 네임스페이스의 `list pods`, `get pods/log`, `get deployments` 권한이 없습니다. 네임스페이스가 존재하는지 확인하고 `RoleBinding`을 점검하세요. |
| `POST /v2/deployments`가 `409`를 반환함 | 설치의 다른 워크스페이스에 해당 네임스페이스의 배포가 아직 있으며, 삭제 중인 배포도 포함됩니다. 먼저 이전 워크스페이스의 모든 배포를 삭제하세요. |
| 리비전이 네임스페이스 접근 오류로 즉시 실패함 | `listener` ServiceAccount에 대상 네임스페이스에서 필요한 권한이 없거나 네임스페이스가 `config.deployment.namespaces`에서 제거되었습니다. `RoleBinding`과 `HOST_DEPLOYMENT_NAMESPACES`를 확인하세요. |
| 대상 네임스페이스에서 배포 파드가 `ImagePullBackOff` 상태가 됨 | `images.imagePullSecrets`(또는 `operator.templates.deployment`)에 지정된 시크릿이 릴리스 네임스페이스에는 있지만 대상 네임스페이스에는 없습니다. 대상 네임스페이스에 일치하는 Secret을 만드세요. |
| 배포된 Agent Server가 `404`를 반환하거나 연결할 수 없음 | Gateway API(`gateway.enabled: true`)를 사용하는 경우 `Gateway` 리스너의 `allowedRoutes.namespaces`가 대상 네임스페이스의 `HTTPRoute` 리소스를 허용하는지 확인하세요. |

## 함께 보기

- [Agent Server 호스팅 활성화하기](enable-self-hosted-agent-server.md)
- [설치용 Ingress 만들기(Kubernetes)](self-host-ingress.md)
- [셀프 호스팅 플랫폼 기능](https://docs.langchain.com/langsmith/self-hosted-platform-features)
- [컨트롤 플레인 API](https://docs.langchain.com/langsmith/api-ref-control-plane)
