<!-- 원문: https://docs.langchain.com/langsmith/hybrid-legacy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 하이브리드(레거시)

LangChain이 관리하는 컨트롤 플레인과 사용자가 직접 관리하는 데이터 플레인으로 구성된 레거시 하이브리드 배포 모델입니다.

!!! warning

    이 페이지에서는 LangChain이 관리하는 컨트롤 플레인을 사용하여 사용자 클라우드의 Agent Server를 오케스트레이션하는 레거시 하이브리드 배포 모델을 설명합니다. 현재 하이브리드 모델은 [하이브리드](hybrid.md)를 참고하세요.

!!! info

    하이브리드 옵션에는 [Enterprise](https://www.langchain.com/pricing) 요금제가 필요합니다. 자세히 알아보려면 [데모를 신청](https://www.langchain.com/contact-sales)하세요.

**하이브리드** 모델은 LangSmith 인프라를 LangChain의 클라우드와 사용자의 클라우드로 나눕니다.

- **컨트롤 플레인**(LangSmith UI, API, 오케스트레이션)은 LangChain의 클라우드에서 실행되며 LangChain이 관리합니다.
- **데이터 플레인**(사용자의 <abbr title="애플리케이션을 실행하는 서버입니다.">Agent Server</abbr>와 에이전트 워크로드)은 사용자의 클라우드에서 실행되며 사용자가 관리합니다.

이 모델은 관리형 인터페이스의 편리함과 자체 환경에서 워크로드를 실행하는 유연성을 결합합니다.

!!! note

    [컨트롤 플레인](control-plane.md), [데이터 플레인](data-plane.md), [Agent Server](agent-server.md) 아키텍처 개념을 자세히 알아보세요.

| 구성 요소      | 책임 | 실행 위치 | 관리 주체 |
|----------------|------------------|---------------|----------------|
| <abbr title="배포를 관리하기 위한 LangSmith UI와 API입니다.">컨트롤 플레인</abbr> | <ul><li>배포와 리비전을 만드는 UI</li><li>배포를 관리하는 API</li><li>관측 가능성 데이터 저장</li></ul> | LangChain의 클라우드 | LangChain |
| <abbr title="Agent Server와 에이전트가 실행되는 런타임 환경입니다.">데이터 플레인</abbr> | <ul><li>배포를 조정하는 오퍼레이터/리스너</li><li>Agent Server(에이전트/그래프)</li><li>지원 서비스(Postgres, Redis 등)</li></ul> | 사용자의 클라우드 | 사용자 |

하이브리드 모델에서 LangSmith를 실행할 때는 [LangSmith API 키](create-account-api-key.md)로 인증합니다.

### 워크플로

1. `langgraph-cli` 또는 [Studio](studio.md)를 사용하여 그래프를 로컬에서 테스트합니다.
1. `langgraph build` 명령을 사용하여 Docker 이미지를 빌드합니다.
1. [컨트롤 플레인 UI](control-plane.md#control-plane-ui)에서 Agent Server를 배포합니다.

!!! note

    지원되는 컴퓨팅 플랫폼: [Kubernetes](https://kubernetes.io/). 아래 [Kubernetes 설정](#kubernetes-setup)을 참고하세요.

### 아키텍처

![하이브리드 배포: LangChain이 호스팅하는 컨트롤 플레인(LangSmith UI/API)이 배포를 관리합니다. 사용자의 클라우드는 Kubernetes에서 리스너, Agent Server 인스턴스, 지원 저장소(Postgres/Redis)를 실행합니다.](../../langsmith/img/hybrid-with-deployment-light.png.webp)

### 컴퓨팅 플랫폼

- **Kubernetes**: 하이브리드는 모든 Kubernetes 클러스터에서 데이터 플레인을 실행할 수 있도록 지원합니다.

!!! tip

    Kubernetes에서 설정하는 방법은 아래 [Kubernetes 설정](#kubernetes-setup)을 참고하세요.

### LangSmith 및 컨트롤 플레인으로의 이그레스

하이브리드 배포 모델에서 셀프 호스팅 데이터 플레인은 컨트롤 플레인에 네트워크 요청을 보내 데이터 플레인에 적용해야 할 변경 사항을 폴링합니다. 데이터 플레인 배포의 트레이스도 컨트롤 플레인과 통합된 LangSmith 인스턴스로 전송됩니다. 컨트롤 플레인으로 향하는 이 트래픽은 HTTPS로 암호화됩니다. 데이터 플레인은 LangSmith API 키로 컨트롤 플레인에 인증합니다.

이 이그레스를 활성화하려면 내부 방화벽 규칙이나 클라우드 리소스(예: 보안 그룹)를 업데이트하여 [특정 IP 주소를 허용](cloud-ip-allowlist.md#ingress-into-langchain-saas)해야 할 수 있습니다.

!!! warning

    AWS PrivateLink, Azure Private Link, GCP Private Service Connect는 현재 지원되지 않습니다. 이 트래픽은 인터넷을 거칩니다.

## Kubernetes 설정

다음 단계에서는 셀프 호스팅 데이터 플레인을 관리형 LangSmith 컨트롤 플레인에 연결하는 방법을 설명합니다.

### 사전 준비 사항

1. 클러스터에 `KEDA`가 설치되어 있어야 합니다.

    ```bash
      helm repo add kedacore https://kedacore.github.io/charts
      helm install keda kedacore/keda --namespace keda --create-namespace
    ```

    !!! info

        `KEDA`는 큐 크기에 따라 배포 시스템을 자동으로 확장하는 데 사용됩니다.

2. 클러스터에 유효한 `Ingress` 컨트롤러가 설치되어 있어야 합니다. 배포용 인그레스 구성에 관한 자세한 내용은 [설치용 인그레스 만들기](self-host-ingress.md)를 참고하세요. 프로덕션 설정에서는 최신 [Gateway API](self-host-ingress.md#option-2-gateway-api)를 사용하는 것을 적극 권장합니다.
3. 리스너가 여러 네임스페이스를 감시하게 하려면 [표준 인그레스](self-host-ingress.md#option-1-standard-ingress) 리소스 대신 [Gateway API](self-host-ingress.md#option-2-gateway-api) 또는 [Istio Gateway](self-host-ingress.md#option-3-istio-gateway)를 **반드시** 사용해야 합니다. 표준 인그레스 리소스는 같은 네임스페이스의 서비스로만 트래픽을 라우팅할 수 있지만, Gateway 또는 Istio Gateway는 여러 네임스페이스의 서비스로 트래픽을 라우팅할 수 있습니다.
4. 클러스터에 여러 배포를 위한 여유 공간이 있어야 합니다. 새 노드를 자동으로 프로비저닝하려면 `Cluster-Autoscaler`를 권장합니다.
5. 두 개의 컨트롤 플레인 URL로의 이그레스를 활성화해야 합니다. 리스너는 이 엔드포인트에서 배포를 폴링합니다. LangSmith 리전에 맞는 쌍을 사용하세요.

LangSmith Agent Server 컨트롤 플레인은 다음과 같습니다.

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.host.langchain.com` |
| GCP EU | `https://eu.api.host.langchain.com` |
| GCP APAC | `https://apac.api.host.langchain.com` |
| AWS US | `https://aws.api.host.langchain.com` |
| Azure US | `https://azure.api.host.langchain.com` |

LangSmith API는 다음과 같습니다.

| LangSmith 리전 | URL |
| --- | --- |
| GCP US | `https://api.smith.langchain.com` |
| GCP EU | `https://eu.api.smith.langchain.com` |
| GCP APAC | `https://apac.api.smith.langchain.com` |
| AWS US | `https://aws.api.smith.langchain.com` |
| Azure US | `https://azure.api.smith.langchain.com` |

### 설정

1. LangSmith 조직 ID를 LangChain에 제공합니다. 그러면 사용자의 클라우드에 데이터 플레인을 배포하도록 LangSmith 조직이 구성됩니다.
2. LangSmith UI에서 리스너를 만듭니다. `Listener` 데이터 모델은 실제 [리스너 애플리케이션](data-plane.md#listener-application)에 맞게 구성됩니다.

    1. 왼쪽 탐색 메뉴에서 `Deployments` > `Listeners`를 선택합니다.
    2. 페이지 오른쪽 위에서 `+ Create Listener`를 선택합니다.
    3. 리스너의 고유한 `Compute ID`를 입력합니다. `Compute ID`는 사용자가 정의하는 식별자로, 현재 LangSmith 워크스페이스의 모든 리스너에서 고유해야 합니다. `Compute ID`는 최종 사용자가 새 배포를 만들 때 표시됩니다. `Compute ID`가 Agent Server 배포가 어디에 배포되는지에 관한 컨텍스트를 최종 사용자에게 제공하도록 하세요. 예를 들어 `Compute ID`를 `k8s-cluster-name-dev-01`로 설정할 수 있습니다. 이 예에서 Kubernetes 클러스터의 이름은 `k8s-cluster-name`이고, `dev`는 클러스터가 "개발" 워크로드용으로 예약되어 있음을 나타내며, `01`은 이름 충돌을 줄이기 위한 숫자 접미사입니다.
    4. 하나 이상의 Kubernetes 네임스페이스를 입력합니다. 나중에 리스너 애플리케이션이 이 네임스페이스 각각에 배포하도록 구성됩니다.
    5. 페이지 오른쪽 위에서 `Submit`을 선택합니다.
    6. 리스너가 생성되면 리스너 ID를 복사합니다. 나중에 Kubernetes 클러스터에 실제 리스너 애플리케이션을 설치할 때(5단계) 사용합니다.

    !!! info

        **중요**
        LangSmith UI에서 리스너를 만들어도 Kubernetes 클러스터에 리스너 애플리케이션이 설치되지는 않습니다.

3. Kubernetes 클러스터에 필요한 구성 요소를 설치하기 위한 [Helm 차트](https://github.com/langchain-ai/helm/tree/main/charts/langgraph-dataplane)가 제공됩니다.

    - `langgraph-dataplane-listener`: LangChain의 [컨트롤 플레인](control-plane.md)에서 배포의 변경 사항을 수신하고 다운스트림 CRD를 생성/업데이트하는 서비스입니다. 이것이 [리스너 애플리케이션](data-plane.md#listener-application)입니다.
    - `LangGraphPlatform CRD`: LangSmith Agent Server용 CRD입니다. Agent Server를 관리하기 위한 사양이 들어 있습니다.
    - `langgraph-dataplane-operator`: LangSmith CRD의 변경 사항을 처리하는 오퍼레이터입니다.
    - `langgraph-dataplane-redis`: `langgraph-dataplane-listener`가 다양한 작업(주로 배포 생성 및 삭제)을 관리하는 데 사용하는 Redis 인스턴스입니다.

4. `langgraph-dataplane-values.yaml` 파일을 구성합니다.

    ```bash
      config:
        langsmithApiKey: "" # API Key of your Workspace
        langsmithWorkspaceId: "" # Workspace ID
        hostBackendUrl: "https://api.host.langchain.com" # Use the matching regional LangSmith Agent Server control plane URL from the table above
        smithBackendUrl: "https://api.smith.langchain.com" # Use the matching regional LangSmith API URL from the table above
        langgraphListenerId: "" # Listener ID from Step 2f
        watchNamespaces: "" # comma-separated list of Kubernetes namespaces that the listener and operator will deploy to
        enableLGPDeploymentHealthCheck: true # enable/disable health check step for deployments

      ingress:
        hostname: "" # specify a hostname that will be configured for all deployments

      operator:
        enabled: true
        createCRDs: true # set this to `false` if the CRD has been previously installed in the current Kubernetes cluster
    ```

    - `config.langsmithApiKey`: `langgraph-listener` 배포는 `langsmithApiKey`를 사용하여 LangChain의 LangGraph 컨트롤 플레인 API에 인증합니다.
    - `config.langsmithWorkspaceId`: `langgraph-listener` 배포는 LangSmith 워크스페이스의 Agent Server 배포에 결합됩니다. 즉, `langgraph-listener` 배포는 지정한 LangSmith 워크스페이스 ID의 Agent Server 배포만 관리할 수 있습니다.
    - `config.langgraphListenerId`: `langgraph-listener` 배포는 LangSmith 워크스페이스뿐만 아니라 리스너에도 결합됩니다. 새 Agent Server 배포가 생성되면 자동으로 `langgraphListenerId`에 결합됩니다. `langgraphListenerId`를 지정하면 `langgraph-listener` 배포가 `langgraphListenerId`에 결합된 Agent Server 배포만 관리할 수 있습니다.
    - `config.watchNamespaces`: `langgraph-listener` 배포가 배포할 Kubernetes 네임스페이스의 쉼표로 구분된 목록입니다. 이 목록은 2d단계에서 지정한 네임스페이스 목록과 일치해야 합니다.
    - `config.enableLGPDeploymentHealthCheck`: Agent Server 상태 확인을 비활성화하려면 `false`로 설정합니다.
    - `ingress.hostname`: 배포 워크플로의 일부로 `langgraph-listener` 배포는 Agent Server 상태 확인 엔드포인트(`GET /ok`) 호출을 시도하여 애플리케이션이 올바르게 시작되었는지 확인합니다. 일반적인 설정에서는 Agent Server 배포용 공유 DNS 레코드나 도메인을 만듭니다. 이는 LangSmith가 관리하지 않습니다. 만든 후에는 `ingress.hostname`을 해당 도메인으로 설정하세요. 이 도메인은 상태 확인을 완료하는 데 사용됩니다.
    - `operator.createCRDs`: Kubernetes 클러스터에 `LangGraphPlatform CRD`가 이미 설치되어 있으면 이 값을 `false`로 설정합니다. CRD가 이미 설치되어 있으면 설치 중에 오류가 발생합니다. 같은 Kubernetes 클러스터에 여러 리스너를 배포한 경우 이런 상황이 발생할 수 있습니다.

5. `langgraph-dataplane` Helm 차트를 배포합니다.

    ```bash
      helm repo add langchain https://langchain-ai.github.io/helm/
      helm repo update
      helm upgrade -i langgraph-dataplane langchain/langgraph-dataplane --values langgraph-dataplane-values.yaml --wait --debug
    ```

6. 성공하면 네임스페이스에서 세 개의 서비스가 시작되는 것을 볼 수 있습니다.

    ```bash
      NAME                                            READY   STATUS              RESTARTS   AGE
      langgraph-dataplane-listener-6dd4749445-zjmr4   0/1     ContainerCreating   0          26s
      langgraph-dataplane-operator-6b88879f9b-t76gk   1/1     Running             0          26s
      langgraph-dataplane-redis-0                     1/1     Running             0          25s
    ```

    이제 하이브리드 인프라에서 배포를 만들 준비가 되었습니다.

### 같은 클러스터에 추가 데이터 플레인 구성하기

같은 클러스터의 다른 네임스페이스에 데이터 플레인을 만들려면 위 단계를 반복하고 `helm upgrade`에 `-n` 옵션을 전달하여 다른 네임스페이스를 지정합니다.

**같은 클러스터에 여러 데이터 플레인을 설치할 때는 아래 규칙을 따르는 것이 매우 중요합니다.**

1. `config.watchNamespaces` 목록은 다른 설치의 `config.watchNamespaces`와 절대 겹치지 않아야 합니다. 예를 들어 설치 A가 네임스페이스 `foo,bar`를 감시하면 설치 B는 `foo`와 `bar` 중 어느 것도 감시할 수 없습니다. 여러 오퍼레이터나 리스너가 같은 네임스페이스를 감시하면 예기치 않은 동작이 발생합니다. 즉, 여러 LangSmith 워크스페이스가 같은 네임스페이스에 배포할 수 없습니다! 이를 더 잘 이해하려면 [클러스터 구성](#kubernetes-cluster-organization) 섹션을 검토하세요.
2. [Gateway API](self-host-ingress.md#option-2-gateway-api) 또는 [Istio Gateway](self-host-ingress.md#option-3-istio-gateway)를 반드시 사용해야 합니다. [표준 인그레스](self-host-ingress.md#option-1-standard-ingress) 리소스에 의존하면 같은 클러스터의 다른 데이터 플레인이 만든 Ingress 객체와 충돌할 수 있습니다. 이런 경우의 동작은 특정 인그레스 컨트롤러에 따라 달라지므로 예측할 수 없거나 원하지 않는 결과가 발생할 수 있습니다.

## 리스너

하이브리드 옵션에서는 LangSmith 워크스페이스와 Kubernetes 클러스터를 구성한 방식에 따라 하나 이상의 [리스너 애플리케이션](data-plane.md#listener-application)을 실행할 수 있습니다.

### Kubernetes 클러스터 구성

- 하나의 Kubernetes 클러스터에서 하나 이상의 리스너를 실행할 수 있습니다.
- 리스너는 해당 클러스터의 하나 이상의 네임스페이스에 배포할 수 있습니다.
- 여러 리스너가 같은 네임스페이스에 배포할 수 없습니다.
- 클러스터 소유자는 리스너 배치와 Agent Server 배포를 계획할 책임이 있습니다.

### LangSmith 워크스페이스 구성

- 워크스페이스는 하나 이상의 리스너와 연결될 수 있습니다.
- 리스너는 하나의 워크스페이스에만 연결될 수 있습니다. LangSmith 워크스페이스와 리스너는 일대다 관계입니다.
- 워크스페이스는 자신의 모든 리스너가 배포된 Kubernetes 클러스터에만 배포할 수 있습니다.

## 사용 사례

다음은 몇 가지 일반적인 리스너 구성입니다(엄격한 요구 사항은 아닙니다).

### 각 LangSmith 워크스페이스 → 별도의 Kubernetes 클러스터

- 클러스터 `alpha`는 워크스페이스 `A`를 실행합니다
- 클러스터 `beta`는 워크스페이스 `B`를 실행합니다

### 클러스터 하나, 워크스페이스당 네임스페이스 하나

- 클러스터 `alpha`, 네임스페이스 `1`은 워크스페이스 `A`를 실행합니다
- 클러스터 `alpha`, 네임스페이스 `2`는 워크스페이스 `B`를 실행합니다

### 별도의 클러스터와 공유 "dev" 클러스터

- 클러스터 `alpha`는 워크스페이스 `A`를 실행합니다
- 클러스터 `beta`는 워크스페이스 `B`를 실행합니다
- 클러스터 `dev`는 워크스페이스 `A`와 `B`를 실행합니다
- 두 워크스페이스 모두 리스너가 두 개이며, 클러스터 `dev`에는 리스너 배포가 두 개 있습니다
