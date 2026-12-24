<!-- 원문: https://docs.langchain.com/langsmith/enable-self-hosted-agent-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 호스팅 활성화하기

컨트롤 플레인과 데이터 플레인을 추가해 셀프 호스팅 LangSmith에서 에이전트를 배포하고 관리합니다.

[LangSmith Agent Server 호스팅](deploy-to-self-hosted-overview.md)은 셀프 호스팅 LangSmith 설치에 [컨트롤 플레인](control-plane.md)과 [데이터 플레인](data-plane.md)을 추가합니다. 이를 통해 LangSmith UI에서 Agent Server를 배포하고 관리할 수 있습니다.

관측 가능성과 평가에는 Agent Server 호스팅이 선택 사항입니다. 먼저 [Kubernetes 설치](kubernetes.md)를 완료하세요. 다른 선택 기능은 [추가 기능 구성하기](https://docs.langchain.com/langsmith/self-host-additional-features)를 참고하세요. 컨트롤 플레인이 없는 Agent Server는 [독립형 서버](deploy-standalone-server.md)를 참고하세요.

!!! info

    Agent Server 호스팅에는 [Enterprise](https://langchain.com/pricing) 요금제가 필요합니다.

## 사전 준비

1. **기본 LangSmith 플랫폼 설치하기**

    계속하기 전에 [Kubernetes 설치 가이드](kubernetes.md)를 따라 기본 LangSmith 플랫폼을 설치하세요.

2. **KEDA 설치하기**

    다음 명령을 실행해 클러스터에 `KEDA`를 설치합니다.

    ```bash
    helm repo add kedacore https://kedacore.github.io/charts
    helm upgrade --install keda kedacore/keda --namespace keda --create-namespace
    ```

    !!! info

        KEDA는 큐 크기에 따라 배포 시스템을 자동으로 확장합니다.

3. **인그레스 구성하기**

    LangSmith 인스턴스에 인그레스, 게이트웨이 또는 Istio를 구성하세요. 모든 에이전트는 이 인그레스 뒤에 Kubernetes 서비스로 배포됩니다. [인그레스 설정하기](self-host-ingress.md)를 참고하세요. [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에 `hostname`을 반드시 제공해야 합니다.

4. **클러스터 용량 확인하기**

    클러스터에 여러 배포를 위한 가용 용량이 있는지 확인하세요. 클러스터 오토스케일러를 권장합니다.

5. **스토리지 확인하기**

    클러스터에서 유효한 동적 PV 프로비저너나 PV를 사용할 수 있는지 확인하세요.

    ```bash
    kubectl get storageclass
    ```

    StorageClass 중 하나 이상에 `PROVISIONER` 값이 있고(`kubernetes.io/no-provisioner`가 아님) `(default)`로 표시되어 있어야 합니다. 그렇지 않으면 진행하기 전에 구성해야 합니다.

6. **이그레스 확인하기**

    `https://beacon.langchain.com`으로의 이그레스를 사용할 수 있는지 확인하세요. [이그레스 문서](https://docs.langchain.com/langsmith/self-host-egress)를 참고하세요.

## Agent Server 호스팅 활성화하기 {#enable-langsmith-deployment}

### 구성 요소

Agent Server 호스팅을 활성화하면 클러스터에 다음 리소스가 프로비저닝됩니다.

- `listener`: 배포의 변경 사항을 [컨트롤 플레인](control-plane.md)에서 수신하고 다운스트림 CRD를 만들거나 업데이트합니다.
- `LangGraphPlatform CRD`: Agent Server 배포를 관리합니다.
- `operator`: LangSmith CRD의 변경 사항을 처리합니다.
- `host-backend`: [컨트롤 플레인](control-plane.md)입니다.

### 기능 활성화하기

Agent Server 호스팅을 활성화하려면 [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)을 업데이트하세요.

1. **구성에서 배포 활성화하기**

    `langsmith_config.yaml`에서 `deployment` 옵션을 활성화하세요. 유효한 인그레스도 구성되어 있어야 합니다.

    ```yaml
    config:
      deployment:
        enabled: true
    ```

    !!! note

        v0.12.0부터 `langgraphPlatform` 옵션은 사용 중단되었습니다. v0.12.0 이후 버전에서는 `config.deployment`를 사용하세요.

2. **(선택 사항) 이미지 미러링 구성하기**

    이미지를 비공개 레지스트리로 미러링한다면 [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)에서 `images.operatorImage`를 구성하세요. [최신 LangSmith Helm 차트 릴리스](https://github.com/langchain-ai/helm/releases)에 지정된 이미지 태그를 사용하세요.

    ```yaml
    images:
      operatorImage:
        repository: "docker.io/langchain/langgraph-operator"
        pullPolicy: IfNotPresent
    ```

    LangSmith 0.16.21부터 `host-backend`는 `images.backendImage`에서 실행됩니다. `images.hostBackendImage`를 설정하면 차트 렌더링이 실패합니다. 0.16.21 이전 버전에서는 `images.hostBackendImage`도 `docker.io/langchain/hosted-langserve-backend`의 미러로 설정하세요. 전체 미러링 방법은 [설치용 이미지 미러링하기](https://docs.langchain.com/langsmith/self-host-mirroring-images)를 참고하세요.

3. **(선택 사항) 기본 에이전트 템플릿 구성하기**

    오퍼레이터가 에이전트 Kubernetes 리소스를 만드는 방식을 사용자 지정해야 한다면 [`values.yaml`의 기본 에이전트 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml#L1428)을 재정의하세요. 가장 흔한 사용 사례는 비공개 컨테이너 레지스트리에 인증하기 위해 `imagePullSecrets`를 추가하는 것입니다. 자세한 내용은 [비공개 레지스트리 인증 구성하기](#configure-authentication-for-private-registries)를 참고하세요. Amazon EFS 같은 볼륨을 에이전트 파드에 마운트하려면 [볼륨](https://docs.langchain.com/langsmith/self-hosted-platform-features#volumes)을 참고하세요.

4. **변경 사항 적용하기**

    다음 명령을 실행해 변경 사항을 적용합니다. 이 가이드에서 변경 사항을 적용하라고 할 때마다 이 명령을 사용합니다. `<version>`과 `<namespace>`를 자신의 값으로 바꾸세요.

    ```bash
    helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
    ```

    계속하기 전에 새 파드가 실행 중인지 확인합니다.

    ```bash
    kubectl get pods -n <namespace>
    ```

    이제 인스턴스에서 배포를 만들 준비가 되었습니다.

## 선택적 구성

### 추가 데이터 플레인 구성하기

!!! warning

    **권장하지 않으며 사용 중단될 예정입니다.** 컨트롤 플레인을 통해 추가 데이터 플레인을 구성하는 것은 권장되는 방법이 아니며 향후 릴리스에서 사용 중단될 예정입니다. 대신 [독립형 Agent Server](deploy-standalone-server.md)를 배포하고 셀프 호스팅 LangSmith 인스턴스로 추적하도록 구성하세요.

위에서 만든 데이터 플레인 외에도 다른 Kubernetes 클러스터나 같은 클러스터의 다른 네임스페이스에 데이터 플레인을 더 만들 수 있습니다. 여러 가지 방법이 있으므로 사용 사례에 가장 잘 맞는 방법으로 구현하세요.

#### 사전 준비

1. **클러스터 구성 검토하기**

    [하이브리드(레거시) 문서](https://docs.langchain.com/langsmith/hybrid-legacy#listeners)의 클러스터 구성 가이드를 읽고 사용 사례에 맞게 구성하는 방법을 이해하세요.

2. **하이브리드 사전 준비 확인하기**

    새 클러스터에 대해 [하이브리드 절](https://docs.langchain.com/langsmith/hybrid-legacy#prerequisites)의 사전 준비 사항을 확인하세요. [사전 준비](https://docs.langchain.com/langsmith/hybrid-legacy#prerequisites)의 5단계에서는 `https://api.host.langchain.com`과 `https://api.smith.langchain.com` 대신 [셀프 호스팅 LangSmith 인스턴스](self-host-usage.md#configuring-the-application-you-want-to-use-with-langsmith)로의 이그레스를 구성하세요.

3. **Postgres에서 기능 활성화하기**

    이 기능을 활성화하려면 LangSmith Postgres 인스턴스에 다음을 실행하세요. 이후 단계를 위해 워크스페이스 ID를 기록해 두세요.

    ```sql
    update organizations set config = config || '{"enable_lgp_listeners_page": true}' where id = '<org id here>';
    update tenants set config = config || '{"langgraph_remote_reconciler_enabled": true}' where id = '<workspace id here>';
    ```

#### 다른 클러스터에 배포하기

1. **하이브리드 설정 가이드 따르기**

    [하이브리드 설정 가이드](https://docs.langchain.com/langsmith/hybrid-legacy#setup)의 2단계부터 6단계까지 따르세요. `config.langsmithWorkspaceId`를 이전 단계의 워크스페이스 ID로 설정하세요.

2. **(선택 사항) 같은 클러스터에 데이터 플레인 더 추가하기**

    같은 클러스터에 데이터 플레인을 둘 이상 추가하려면 [같은 클러스터에 추가 데이터 플레인 구성하기](https://docs.langchain.com/langsmith/hybrid-legacy#configuring-additional-data-planes-in-the-same-cluster)의 안내를 따르세요.

#### 같은 클러스터의 다른 네임스페이스에 배포하기

!!! tip

    추가 데이터 플레인이나 리스너를 배포하지 않고 같은 클러스터의 전용 Kubernetes 네임스페이스에 배포를 두려면 대신 `config.deployment.namespaces`를 구성하세요. [배포 네임스페이스](https://docs.langchain.com/langsmith/self-hosted-deployment-namespaces)를 참고하세요.

1. **구성 업데이트하기**

    [`langsmith_config.yaml`](kubernetes.md#configure-your-helm-charts)을 다음과 같이 수정하세요.

    - `operator.watchNamespaces`를 셀프 호스팅 LangSmith 인스턴스가 현재 실행 중인 네임스페이스로 설정합니다. 이렇게 하면 새 데이터 플레인이 추가하는 오퍼레이터와 충돌하지 않습니다.
    - [Gateway API](self-host-ingress.md#option-2-gateway-api)나 [Istio Gateway](self-host-ingress.md#option-3-istio-gateway)를 사용합니다. 그에 맞게 `langsmith_config.yaml`을 조정하세요.

2. **변경 사항 적용하기**

    ```bash
    helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
    ```

3. **하이브리드 설정 가이드 따르기**

    [하이브리드 설정 가이드](https://docs.langchain.com/langsmith/hybrid-legacy#setup)의 2단계부터 6단계까지 따르세요. `config.langsmithWorkspaceId`를 이전 단계의 워크스페이스 ID로 설정하세요. `config.watchNamespaces`는 기존 데이터 플레인이 사용하는 것과 다른 네임스페이스로 설정하세요.

4. **(선택 사항) 로그 접근 구성하기**

    컨트롤 플레인이 새 네임스페이스에서 Agent Server 배포 로그를 읽을 수 있도록 접근을 구성하세요. [다른 네임스페이스에서 Agent Server 로그 읽기](#read-agent-server-logs-from-other-namespaces)를 참고하세요.

### 비공개 레지스트리 인증 구성하기 {#configure-authentication-for-private-registries}

[Agent Server 배포](agent-server.md)가 비공개 컨테이너 레지스트리(예: AWS ECR, Azure ACR, GCP Artifact Registry)의 이미지를 사용한다면 이미지 풀 시크릿을 구성하세요. 이 구성은 모든 배포에 자동으로 적용되어 비공개 레지스트리에 인증할 수 있게 합니다.

1. **Kubernetes 이미지 풀 시크릿 만들기**

    ```bash
    kubectl create secret docker-registry langsmith-registry-secret \
        --docker-server=myregistry.com \
        --docker-username=your-username \
        --docker-password=your-password \
        --docker-email=your-email@example.com \
        -n langsmith
    ```

    값을 자신의 레지스트리 자격 증명으로 바꾸세요.

    - `myregistry.com`: 레지스트리 URL
    - `your-username`: 레지스트리 사용자 이름
    - `your-password`: 레지스트리 비밀번호 또는 액세스 토큰
    - `langsmith`: LangSmith가 설치된 Kubernetes 네임스페이스

2. **langsmith_config.yaml에서 배포 템플릿 구성하기**

    Agent Server 배포가 비공개 레지스트리 시크릿을 사용하게 하려면 오퍼레이터의 배포 템플릿에 `imagePullSecrets`를 추가하세요.

    ```yaml hl_lines="21 22"
    operator:
      templates:
        deployment: |
          apiVersion: apps/v1
          kind: Deployment
          metadata:
            name: ${name}
            namespace: ${namespace}
          spec:
            replicas: ${replicas}
            revisionHistoryLimit: 10
            selector:
              matchLabels:
                app: ${name}
            template:
              metadata:
                labels:
                  app: ${name}
              spec:
                enableServiceLinks: false
                imagePullSecrets:
                - name: langsmith-registry-secret
                containers:
                - name: api-server
                  image: ${image}
                  ports:
                  - name: api-server
                    containerPort: 8000
                    protocol: TCP
                  livenessProbe:
                    httpGet:
                      path: /ok
                      port: 8000
                    periodSeconds: 15
                    timeoutSeconds: 5
                    failureThreshold: 6
                  readinessProbe:
                    httpGet:
                      path: /ok
                      port: 8000
                    periodSeconds: 15
                    timeoutSeconds: 5
                    failureThreshold: 6
    ```

3. **변경 사항 적용하기**

    ```bash
    helm upgrade -i langsmith langchain/langsmith --values langsmith_config.yaml --version <version> -n <namespace> --wait --debug
    ```

    LangSmith UI로 만든 모든 사용자 배포가 이 레지스트리 자격 증명을 상속합니다.

레지스트리별 인증 방법은 [비공개 레지스트리에서 이미지를 가져오는 Kubernetes 문서](https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/)를 참고하세요.

### 다른 네임스페이스에서 Agent Server 로그 읽기 {#read-agent-server-logs-from-other-namespaces}

!!! warning

    컨트롤 플레인(`host-backend`)과 데이터 플레인(`listener`)이 서로 다른 Kubernetes 클러스터에 배포된 셀프 호스팅 배포에서는 서버 로그 가져오기가 지원되지 않습니다.

컨트롤 플레인과 데이터 플레인이 같은 클러스터에 있는 배포에서는, 컨트롤 플레인 Kubernetes 디플로이먼트(`host-backend`)에 Agent Server 배포가 있는 네임스페이스의 Kubernetes `deployments`, `pods`, `replicasets`, `logs`를 `get`, `list`, `watch`할 권한이 있는지 확인하세요. 여러 가지 방법이 있습니다. 다음 예시는 Kubernetes RBAC를 사용하지만, 사용 사례에 가장 잘 맞는 방법을 사용하세요.

1. **필요한 권한이 있는 Role 만들기**

    Agent Server 네임스페이스에 `Role`을 만듭니다. `<data_plane_namespace>`를 바꾸세요.

    ```bash
    kubectl apply -n <data_plane_namespace> -f - <<EOF
    apiVersion: rbac.authorization.k8s.io/v1
    kind: Role
    metadata:
      name: read-agent-server-logs-role
    rules:
    - apiGroups: [""]
      resources: ["pods"]
      verbs: ["get","list","watch"]
    - apiGroups: [""]
      resources: ["pods/log"]
      verbs: ["get","watch"]
    - apiGroups: ["apps"]
      resources: ["deployments"]
      verbs: ["get","list","watch"]
    - apiGroups: ["apps"]
      resources: ["replicasets"]
      verbs: ["get","list","watch"]
    EOF
    ```

2. **컨트롤 플레인 ServiceAccount 확인하기**

    `<control_plane_namespace>`를 바꾸세요.

    ```bash
    kubectl get serviceaccounts -n <control_plane_namespace> | grep host-backend
    ```

3. **Role을 컨트롤 플레인 ServiceAccount에 바인딩하기**

    `<data_plane_namespace>`, `<control_plane_namespace>`, `<control_plane_service_account>`를 바꾸세요.

    ```bash
    kubectl apply -n <data_plane_namespace> -f - <<EOF
    apiVersion: rbac.authorization.k8s.io/v1
    kind: RoleBinding
    metadata:
      name: read-agent-server-logs-role-binding
    subjects:
    - kind: ServiceAccount
      name: <control_plane_service_account>
      namespace: <control_plane_namespace>
    roleRef:
      apiGroup: rbac.authorization.k8s.io
      kind: Role
      name: read-agent-server-logs-role
    EOF
    ```

!!! note

    이 예시에서 Role과 RoleBinding은 Agent Server 배포와 같은 Kubernetes 네임스페이스에 정의됩니다. Role과 RoleBinding에는 어떤 이름이든 지정할 수 있으며 필요에 따라 사용자 지정할 수 있습니다.

## 다음 단계

Agent Server 호스팅을 활성화한 뒤에는 [컨트롤 플레인으로 배포하기](deploy-with-control-plane.md)를 참고해 LangSmith UI로 애플리케이션을 빌드하고 배포하세요.
