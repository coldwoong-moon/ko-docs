<!-- 원문: https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 별도의 클러스터에서 셀프 호스팅 Sandboxes 실행하기

langsmith-sandbox Helm 차트를 사용해, 다른 클러스터의 LangSmith 컨트롤 플레인에 연결된 전용 Kubernetes 클러스터에서 셀프 호스팅 LangSmith Sandbox 런타임을 실행합니다.

기본적으로 `langsmith` Helm 릴리스는 LangSmith와 같은 Kubernetes 클러스터에서 [Sandbox](sandboxes.md) 런타임을 실행합니다. `sandboxes.external.enabled: true`를 설정하면 런타임이 외부 런타임이 됩니다. 즉, 두 번째 차트인 `langsmith-sandbox`가 런타임을 설치하며, 여기서는 전용 클러스터에 설치합니다. 이 가이드는 이 토폴로지의 요구 사항, 네트워크 규칙, 시크릿, Helm 단계를 다룹니다.

기본 토폴로지와 두 토폴로지가 공유하는 설정은 [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 참고하세요. 업그레이드는 [별도의 샌드박스 클러스터 업그레이드하기](self-host-upgrades.md#upgrade-separate-sandbox-clusters)를 참고하세요.

!!! note

    별도의 샌드박스 클러스터에는 v0.18 프리뷰의 LangSmith Helm 차트 버전 0.18.0-rc.51 이상과, appVersion이 `langsmith` 차트와 일치하는 `langsmith-sandbox` 차트가 필요합니다. 이전 차트는 `sandboxes.external.enabled`를 무시하고 내장 런타임을 배포합니다. 런타임 차트 버전과 각 버전의 appVersion을 나열하려면 `helm search repo langchain/langsmith-sandbox --versions --devel`을 실행하세요.

## 별도의 클러스터를 사용할 때 결정하기

다음과 같은 경우 별도의 클러스터를 사용하세요.

- **LangSmith 클러스터가 샌드박스 노드를 호스팅할 수 없는 경우**: 샌드박스 런타임에는 KVM을 지원하는 노드와 특권 파드가 필요합니다. 예를 들어 GKE Autopilot 클러스터는 런타임을 실행할 수 없으므로, Autopilot에 설치한 LangSmith에는 Sandboxes용으로 별도의 GKE Standard 클러스터가 필요합니다.
- **샌드박스 워크로드를 격리하려는 경우**: Sandboxes는 특권 호스트에서 사용자 코드를 실행합니다. 별도의 클러스터를 사용하면 이러한 노드를 LangSmith를 실행하고 애플리케이션 시크릿을 보관하는 클러스터와 떼어 놓을 수 있습니다. 런타임은 필요한 시크릿 값 두 개만 받습니다.

그 외에는 기본 내장 런타임을 유지하세요. 그러면 Helm 릴리스 하나가 컨트롤 플레인과 런타임을 함께 설치하고 업그레이드하며, 유지 관리해야 할 클러스터 간 네트워크 경로도 없습니다.

## 토폴로지 이해하기

LangSmith 클러스터는 Sandbox API와 컨트롤 플레인을 유지합니다. 여기에는 인증, 배치, PostgreSQL의 샌드박스 레코드, 그리고 exec, 파일, [서비스 URL](sandbox-service-urls.md) 트래픽용 프록시가 포함됩니다. 샌드박스 클러스터는 호스트와 그 microVM을 실행합니다.

[다이어그램: 별도의 클러스터](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster)

*LangSmith 클러스터는 API, 배치, 샌드박스 레코드를 유지합니다. 샌드박스 클러스터는 호스트를 실행하고, 시크릿 두 개의 사본을 보관하며, 샌드박스 스토리지에 접근합니다.*

`sandbox-host`가 LangSmith 클러스터에서 실행되는 [기본 아키텍처](self-host-sandbox-architecture.md#understand-the-deployment-model)와 비교해 보세요.

| | LangSmith 클러스터 | 샌드박스 클러스터 |
| --- | --- | --- |
| Helm 릴리스 | `sandboxes.external.enabled: true`를 설정한 `langsmith` | `sandboxHost.enabled: true`를 설정한 `langsmith-sandbox` |
| 실행하는 것 | `platform-backend`, `ingest-queue`, LangSmith의 나머지 구성 요소 | KVM을 지원하는 노드의 `sandbox-host`, JuiceFS 포맷 잡, 선택적인 호스트 인그레스 |
| 보관하는 것 | 샌드박스 레코드, 콜백 서명 JWK, 샌드박스 서비스 인증 시크릿 | 이 두 값의 사본이 담긴 최소한의 Secret과 이그레스 프록시 CA |

외부 런타임을 사용하면 `langsmith` 릴리스는 `sandbox-host`, JuiceFS 포맷 잡, JuiceFS 구성 Secret, 프록시 CA를 렌더링하지 않습니다. 샌드박스 클러스터는 JuiceFS Redis 메타데이터 저장소와 객체 스토리지에 접근하며, LangSmith 클러스터에는 이들이 필요하지 않습니다.

런타임 차트는 내장 런타임과 같은 설정을 `sandboxes.` 접두사 없이 사용합니다.

| `langsmith` 차트, 내장 런타임 | `langsmith-sandbox` 차트 |
| --- | --- |
| `sandboxes.sandboxHost.*` | `sandboxHost.*` |
| `sandboxes.juicefs.*` | `juicefs.*` |
| `sandboxes.juicefsFormatJob.*` | `juicefsFormatJob.*` |
| `sandboxes.proxyCa.*` | `proxyCa.*` |
| `sandboxes.authProxy.httpProxy.noProxy` | `authProxy.httpProxy.noProxy` |
| `sandboxes.authProxy.httpProxy.url` | 런타임 Secret의 `sandbox_egress_proxy_url` 키 |
| `images.sandboxHostImage.*` | `images.sandboxHostImage.*` |
| `config.customCa` | `config.customCa` |
| `sandboxes.sandboxHost.serviceAccount.annotations`의 워크로드 아이덴티티 어노테이션 | `workloadIdentity` |

[확장](self-host-sandbox-scaling.md) 가이드와 [운영](self-host-sandbox-operations.md) 가이드는 내장 런타임의 이름을 사용합니다. 런타임 차트에도 같은 설정을 적용하세요.

## 요구 사항 확인하기

### 모든 클라우드

- **노드**: KVM을 지원하는 `linux/amd64` 또는 `linux/arm64` 노드. `sandbox.langsmith.com/host=true:NoSchedule` 테인트를 적용하고 `sandboxHost.deployment.nodeSelector`와 일치하도록 레이블을 지정해야 합니다. 노드 셀렉터에는 기본값이 없으며, 설정하지 않으면 차트 렌더링이 실패합니다. 기본 톨러레이션은 위의 테인트와 일치합니다. 다른 테인트를 사용한다면 `sandboxHost.deployment.tolerations`를 재정의하세요. 노드 수준 요구 사항은 [Sandboxes 활성화하기의 사전 준비](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#prerequisites)와 [베어메탈 및 온프레미스 클러스터의 노드 요구 사항](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#node-requirements-for-bare-metal-and-on-premises-clusters)을 참고하세요. 두 아키텍처를 모두 쓰거나 CPU 세대 두 개를 쓰는 것처럼 여러 종류의 노드를 실행하려면, 런타임 차트(버전 0.19.0-rc.2 이상)의 `sandboxHost.pools` 아래에 호스트 풀을 추가하고 `langsmith` 릴리스에 `sandboxes.guestArchitecture`를 설정하세요. 풀에는 [Arm64 호스트 또는 호스트 풀 실행하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-run-arm64-hosts-or-host-pools)에서 설명하는 설정을 `sandboxes.sandboxHost` 대신 `sandboxHost` 아래에 사용합니다.
- **JuiceFS 메타데이터 Redis**: `maxmemory-policy noeviction`을 사용하세요. 다른 클러스터가 접근할 수 있다면 항상 AUTH, TLS 또는 IAM 인증을 요구하세요. Sandboxes 활성화하기의 사전 준비에 나온 스토리지 백엔드와 버킷 형식이 `juicefs.storage`와 `juicefs.bucket`에 적용됩니다.
- **LangSmith 호스트 이름**: `langsmith` 릴리스의 `config.hostname`을 샌드박스 클러스터가 접근할 수 있는 주소로 설정하세요. 외부 런타임을 사용할 때 이 값이 없거나 루프백 또는 클러스터 내 Service 주소이면 차트 렌더링이 실패합니다.
- **`config.endpoint`**: 런타임 차트의 `config.endpoint`를 `https://<LangSmith hostname>[/<base path>]/api`로 설정하세요. 이는 `/api` 접두사를 포함한, 외부에서 접근할 수 있는 LangSmith API입니다.
- **사설 CA**: 사설 CA가 LangSmith API 인증서, 호스트 인그레스 인증서 또는 HTTPS 이그레스 프록시 인증서에 서명한다면 해당 CA를 런타임 차트의 `config.customCa`에 추가하세요.
- **네트워크**: [네트워크 구성하기](#configure-the-network)의 경로를 여세요.
- **시크릿**: [런타임 Secret 만들기](#create-the-runtime-secret)의 Secret을 만드세요.

기존 설치에 풀을 추가하려면 먼저 `sandboxes.guestArchitecture`를 현재 호스트의 아키텍처로 설정해 `langsmith` 릴리스를 업그레이드하세요. 그런 다음 `langsmith-sandbox`를 업그레이드하고, 기존 호스트가 모두 새 릴리스에서 준비될 때까지 기다린 뒤에 풀을 활성화하세요.

샌드박스 클러스터가 공개 레지스트리에서 이미지를 가져올 수 없다면 [샌드박스용 추가 이미지](self-host-mirroring-images.md#additional-images-for-sandboxes)의 설명대로 `sandbox-host` 이미지를 미러링하고, 런타임 차트의 `images.sandboxHostImage.repository`를 미러링한 저장소로 설정하세요. 이미지가 차트의 appVersion을 따르도록 미러에서 이미지의 릴리스 태그를 유지하고 `images.sandboxHostImage.tag`는 비워 두세요. 고정한 태그는 차트를 업그레이드해도 바뀌지 않습니다.

### Amazon EKS

- **아이덴티티**: 샌드박스 클러스터용 IAM OIDC 공급자와 `system:serviceaccount:<namespace>:<service-account-name>`을 신뢰하는 IAM 역할. 주체(subject)가 바뀌지 않도록 `sandboxHost.serviceAccount.name`을 설정하세요. `workloadIdentity.provider: aws`와 `workloadIdentity.aws.roleArn`을 설정하세요.
- **스토리지 권한 부여**: `arn:aws:s3:::<bucket>/<juicefs.name>/*`에 대한 `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload`와, `s3:prefix`가 `<juicefs.name>/*`와 같은(like) 조건을 둔 `arn:aws:s3:::<bucket>`에 대한 `s3:ListBucket`. JuiceFS만 사용하는 버킷에는 조건이 필요하지 않습니다.
- **노드**: 베어메탈 인스턴스처럼 KVM을 노출하는 인스턴스 유형. Arm64 호스트에는 Graviton 베어메탈(`.metal`) 인스턴스를 사용하세요.
- **캐시**: JuiceFS 캐시의 기본 위치는 루트 볼륨의 `/var/cache/juicefs`입니다. `m5d.metal`처럼 로컬 NVMe가 있는 인스턴스 유형에서는 드라이브를 마운트하고 `juicefs.hostMount.cacheDirs`가 해당 드라이브를 가리키게 하세요.

### Google Kubernetes Engine

- **클러스터**: Autopilot이 아닌 Standard 클러스터. `UBUNTU_CONTAINERD`를 사용하고 중첩 가상화를 지원하는 노드 풀(N2, N1, C3 또는 C4)이 있어야 합니다. Arm VM은 중첩 가상화를 사용할 수 없으므로 GKE의 샌드박스 호스트는 `amd64`에서만 실행됩니다. IAM 권한 부여가 접근을 결정하도록 노드 풀의 OAuth 범위를 `cloud-platform`으로 설정하세요.
- **아이덴티티**: `workloadIdentity.provider: gcp`를 설정하세요. `sandbox-host`는 호스트 네트워크를 사용하고 차트는 JuiceFS 포맷 잡도 호스트 네트워크에서 실행하므로, 둘 다 노드 풀의 서비스 계정으로 인증하며 Workload Identity 바인딩이 필요하지 않습니다. 포맷 잡이 샌드박스 노드 풀에서 실행되도록 `juicefsFormatJob.nodeSelector`를 비워 두세요.
- **스토리지 권한 부여**: JuiceFS만 사용하고 균일한 버킷 수준 액세스를 적용한 버킷을 사용하고, 노드 풀의 서비스 계정에 해당 버킷에 대한 `roles/storage.objectAdmin`을 부여하세요. JuiceFS가 버킷을 공유해야 한다면 균일한 버킷 수준 액세스를 켜고 `resource.name.startsWith("projects/_/buckets/<bucket>/objects/<juicefs.name>/") || resource.type == "storage.googleapis.com/Bucket"` 조건을 사용하세요. 접두사만 있는 조건은 JuiceFS가 수행하는 목록 조회 호출을 차단합니다. 두 번째 절은 샌드박스 노드가 버킷에 있는 모든 객체의 이름과 메타데이터를 나열할 수 있게 합니다.
- **Redis**: `juicefs.redis.iamAuthProvider: gcp`를 설정한다면 Memorystore for Redis Cluster를 사용하고 노드 풀의 서비스 계정에 `roles/redis.dbConnectionUser`를 부여하세요.
- **캐시**: `juicefs.hostMount.cacheDirs`가 노드 로컬 SSD를 가리키게 하세요.
- **네임스페이스**: 샌드박스 클러스터가 LangSmith 클러스터와 Google Cloud 프로젝트를 공유하고 Workload Identity가 활성화되어 있다면, LangSmith 네임스페이스가 아닌 다른 네임스페이스에 런타임을 설치하세요. Workload Identity는 프로젝트의 모든 클러스터에 걸쳐 네임스페이스와 ServiceAccount 이름을 신뢰합니다.

### Azure Kubernetes Service

- **노드**: 중첩 가상화를 지원하는 VM 크기.
- **아이덴티티**: OIDC 발급자와 Workload Identity 활성화, 그리고 주체가 `system:serviceaccount:<namespace>:<service-account-name>`인 페더레이션 자격 증명. 주체가 바뀌지 않도록 `sandboxHost.serviceAccount.name`을 설정하세요. `workloadIdentity.provider: azure`와 `workloadIdentity.azure.clientId`를 설정하고, 테넌트가 클러스터의 테넌트와 다르면 `tenantId`도 설정하세요. 차트는 `sandbox-host`와 포맷 잡에 `azure.workload.identity/use` 레이블을 추가합니다.
- **스토리지 권한 부여**: 컨테이너에 대한 `Storage Blob Data Contributor`. `juicefs.storage: wasb`와 `juicefs.storageAccountName`을 설정하세요.
- **Redis**: 데이터베이스 0에서 `rediss://`로 연결하고 데이터베이스에 `NoEviction` 제거 정책을 설정한 Azure Managed Redis. JuiceFS는 이 정책을 바꿀 수 없습니다.
- **캐시**: `juicefs.hostMount.cacheDirs`가 `/mnt` 아래의 임시 디스크를 가리키게 하세요.

## 네트워크 구성하기

기본적으로 LangSmith 컨트롤 플레인은 `sandbox-host`가 알리는 노드 IP에 TCP 포트 `19190`으로 직접 연결합니다. 다음 경로를 허용하세요.

| 출발지 | 대상 | 포트 | 용도 |
| --- | --- | --- | --- |
| LangSmith `platform-backend` 및 `ingest-queue` 파드 | 샌드박스 노드 | TCP `19190` | 샌드박스 배치, 수명 주기 호출, exec, 파일, 기타 샌드박스 트래픽 |
| 다른 샌드박스 노드 | 샌드박스 노드 | TCP `19190` | 전달된 인그레스 요청, 샌드박스 링크, 라이브 마이그레이션 스트림 |
| 호스트 인그레스 컨트롤러 또는 로드 밸런서(활성화한 경우) | 샌드박스 노드 | TCP `19190` | [호스트 인그레스](#use-the-host-ingress)를 통해 들어오는 요청 |
| 샌드박스 노드 | `config.endpoint` | 엔드포인트의 포트, 보통 `443` | 호스트 보고, 수명 주기 콜백, Sandboxes 안에서 LangSmith API로 보내는 호출 |
| 샌드박스 노드 | JuiceFS Redis와 객체 스토리지 | 각 저장소의 포트 | 샌드박스 스토리지 |

첫 번째 행에서는 네트워크에서 LangSmith 파드의 출발지로 보이는 주소를 허용하세요. CNI에 따라 노드 보안 그룹, 파드 CIDR 또는 SNAT 주소일 수 있습니다.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'TWK Lausanne, Inter', 'fontSize': '15px', 'lineColor': '#40668D', 'primaryTextColor': '#030710', 'textColor': '#030710', 'edgeLabelBackground': '#F2FAFF'}, 'flowchart': {'nodeSpacing': 50, 'rankSpacing': 60, 'curve': 'linear'}}}%%
flowchart TB
    accTitle: Separate sandbox cluster topology
    accDescr: The LangSmith cluster reaches sandbox-host in the sandbox cluster on TCP port 19190, directly or through an optional host ingress. sandbox-host calls the LangSmith API at config.endpoint and stores sandbox data in JuiceFS.
    subgraph LS["LangSmith cluster"]
        CP["LangSmith API,<br/>platform-backend,<br/>and ingest-queue"]
    end
    subgraph SC["Sandbox cluster"]
        ING["Host ingress<br/>(optional)"]
        SH["sandbox-host<br/>on KVM nodes"]
    end
    ST[("JuiceFS Redis and<br/>object storage")]
    CP -->|"TCP 19190"| SH
    CP -.->|"HTTPS"| ING
    ING -->|"TCP 19190"| SH
    SH -->|"config.endpoint"| CP
    SH --> ST
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:2px,color:#2F4B68
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    class CP,SH process
    class ING neutral
    class ST output
```

!!! warning

    포트 `19190`의 트래픽은 일반 HTTP이며 샌드박스 명령, 파일, 자격 증명을 전달합니다. 신뢰하는 비공개 네트워크 안에 두세요. 클러스터 사이에 라우팅되는 비공개 네트워크가 없거나 트래픽이 신뢰하는 네트워크를 벗어난다면 TLS를 적용한 [호스트 인그레스](#use-the-host-ingress)를 사용하세요.

샌드박스 노드에서 `config.endpoint`로 가는 경로는 이 토폴로지에서 새로 생깁니다. 내장 런타임에서는 `sandbox-host`가 클러스터 내 Service DNS를 통해 LangSmith에 접근합니다. 외부 런타임에서는 네트워크를 통해 `config.endpoint`를 호출하므로, 호출이 해당 주소 앞에 있는 모든 제어를 통과해야 합니다.

- **로드 밸런서 허용 목록**: LangSmith 로드 밸런서가 출발지 주소를 제한한다면 샌드박스 노드 트래픽이 들어오는 주소를 허용하세요. 내부 로드 밸런서에서는 보통 샌드박스 노드의 사설 주소입니다. 인터넷 연결 로드 밸런서에서는 보통 샌드박스 노드가 사용하는 NAT 게이트웨이의 공인 주소입니다.
- **이그레스 필터링**: 방화벽이 샌드박스 클러스터의 이그레스를 필터링한다면 LangSmith 호스트 이름을 허용하세요.
- **DNS**: 샌드박스 노드가 LangSmith 호스트 이름을 해석할 수 있어야 합니다. LangSmith 클러스터의 비공개 DNS에서만 해석되는 주소는 동작하지 않습니다. 내부 로드 밸런서를 사용한다면 런타임을 설치하기 전에 샌드박스 네트워크가 사용하는 비공개 DNS 영역에 레코드를 추가하세요. 시작할 때 실패한 조회는 몇 분 동안 캐시에 남을 수 있습니다.

### 호스트 인그레스 사용하기

런타임 차트는 `sandbox-host` 앞에 Ingress를 만들 수 있습니다. LangSmith 클러스터가 샌드박스 노드 IP에 접근할 수 없거나, 해당 일반 HTTP 트래픽이 신뢰하는 비공개 네트워크를 벗어나는 경우에 사용하세요.

컨트롤 플레인 트래픽을 호스트 인그레스로 라우팅하려면 다음과 같이 하세요.

1. 런타임 값에서 호스트 이름과 TLS를 지정해 `sandboxHost.ingress`를 활성화합니다.

    ```yaml
    sandboxHost:
      ingress:
        enabled: true
        ingressClassName: "<ingress-class>"
        hostname: "sandbox-hosts.example.com"
        tls:
          - secretName: "sandbox-hosts-tls"
            hosts:
              - "sandbox-hosts.example.com"
    ```

2. `langsmith` 값에서 인그레스 오리진을 경로나 끝 슬래시 없이 설정합니다.

    ```yaml
    sandboxes:
      external:
        hostIngressEndpoint: "https://sandbox-hosts.example.com"
    ```

TLS는 인그레스에서 종료됩니다. 샌드박스 클러스터 안에서 인그레스와 호스트 사이, 그리고 호스트 사이의 트래픽은 포트 `19190`의 일반 HTTP로 유지되므로 해당 네트워크를 비공개로 유지하세요.

Ingress는 `/internal/SandboxHost/`(호스트 호출)와 `/guest-operation/`(exec, 파일, 터널, 샌드박스 링크, 브라우저 및 서비스 URL)만 라우팅합니다. `/metrics`나 `/readyz`는 라우팅하지 않으므로, 이들은 각 `sandbox-host` 파드의 포트 `19190`에서 스크레이프하고 프로브하세요. 인그레스에 의존하기 전에 다음을 확인하세요.

- **클라이언트**: LangSmith `platform-backend` 및 `ingest-queue` 파드가 인그레스에 연결하며, 샌드박스 링크를 위해 인그레스에 접속하는 샌드박스 호스트도 연결합니다. 인그레스가 출발지 주소를 제한한다면 둘 다 허용하세요. 샌드박스 호스트는 인그레스 호스트 이름을 해석하고 그 인증서를 신뢰할 수도 있어야 합니다. 사설 CA가 인증서에 서명한다면 런타임 차트의 `customCa`와 `langsmith` 차트의 `config.customCa`에 해당 CA를 추가하세요.
- **상태 확인**: 로드 밸런서는 `sandbox-host` 파드를 직접 확인하며, 기본적으로 `/`나 Ingress 경로를 확인하는 경우가 많은데 이 경로는 `404`를 반환합니다. 상태 확인 경로를 `/readyz`로 설정하세요. AWS Load Balancer Controller를 사용한다면 Service가 `ClusterIP`이므로 `sandboxHost.ingress.annotations`에 `alb.ingress.kubernetes.io/healthcheck-path: /readyz`와 `alb.ingress.kubernetes.io/target-type: ip`를 추가하세요. GKE에서는 `ingressClassName`을 비워 두고, `kubernetes.io/ingress.class: gce` 어노테이션을 설정하고, `sandboxHost.ingress.service.annotations`(`cloud.google.com/backend-config`)를 통해 `healthCheck.requestPath: /readyz`와 `healthCheck.port: 19190`을 지정한 `BackendConfig`를 연결하세요.
- **타임아웃**: LangSmith는 exec 요청을 최대 310초 동안 기다립니다. exec 스트림, 터널, 샌드박스 링크, 브라우저 세션은 오래 유지되는 웹소켓 또는 서버 전송 이벤트 연결입니다. 컨트롤러의 읽기, 유휴, 백엔드 타임아웃을 310초보다 길게 설정하고, 긴 세션을 열어 두어야 한다면 더 길게 설정하세요. 30~60초인 기본값은 이러한 연결을 끊습니다. GKE에서는 같은 `BackendConfig`에 `timeoutSec`을 설정하세요.
- **요청 크기**: 파일 업로드는 인그레스를 거칩니다. 컨트롤러의 본문 크기 제한을 최소한 가장 큰 업로드 크기까지 올리세요. ingress-nginx에서는 기본값이 `1m`인 `nginx.ingress.kubernetes.io/proxy-body-size`를 설정하세요.
- **웹소켓**: 컨트롤러가 Ingress 경로에서 웹소켓 업그레이드를 허용해야 합니다. Azure Application Gateway for Containers는 Gateway API를 통해서만 웹소켓을 지원하므로 이 Ingress를 제공할 수 없습니다. 다른 컨트롤러를 사용하거나, `sandboxHost.ingress`를 비활성화한 채로 두고 직접 만든 Service와 Gateway API `HTTPRoute`로 두 경로를 `sandbox-host` 파드의 포트 `19190`으로 라우팅하세요.

## 런타임 Secret 만들기

런타임은 샌드박스 네임스페이스에 직접 만든 Secret에서 자격 증명을 읽습니다. Secret의 이름을 `config.existingSecretName`에 설정하세요. 이 Secret에는 LangSmith 쪽에서 복사한 두 값이 들어갑니다.

- **샌드박스 서비스 인증 시크릿**: 컨트롤 플레인과 샌드박스 호스트 사이의 호출에 서명합니다. `sandbox_service_auth_secret` 키나 `serviceAuth.secretKey`가 지정하는 키에 저장하세요.
- **콜백 서명 JWK**: 샌드박스 콜백에 서명하는 Ed25519 개인 JWK입니다. `sandbox_callback_signing_jwk` 키나 `config.callbackSigningJwkSecretKey`가 지정하는 키에 저장하세요.

두 값 모두 컨트롤 플레인의 값과 같아야 합니다. LangSmith 앱 Secret에서 다음과 같이 찾으세요.

| 값 | 차트가 관리하는 Secret을 사용할 때 | `config.existingSecretName`을 사용할 때 |
| --- | --- | --- |
| 서비스 인증 시크릿 | `sandboxes.serviceAuth.secret`으로 설정되는 `sandbox_service_auth_secret` 키 | `sandboxes.serviceAuth.secretKey`가 지정하는 키 |
| 콜백 서명 JWK | `sandboxes.callbackSigningJwk`로 설정되는 `sandbox_callback_signing_jwk` 키 | `sandbox_callback_signing_jwk` 키 |

외부 런타임을 사용하면 `langsmith` 릴리스의 Helm 설치 안내에 현재 구성에 해당하는 키 이름이 출력됩니다.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: langsmith-sandbox-runtime
  namespace: langsmith-sandbox
type: Opaque
stringData:
  sandbox_service_auth_secret: '<same-value-as-the-control-plane>'
  sandbox_callback_signing_jwk: '<same-ed25519-private-jwk-as-the-control-plane>'
```

이 파일을 버전 관리에 커밋하지 마세요. 외부 시크릿 관리자가 Secret을 제공한다면 같은 두 값을 이 Secret에 동기화하세요.

!!! warning

    이 두 값만 복사하세요. LangSmith 앱 Secret 전체를 샌드박스 클러스터에 복사해서는 절대 안 됩니다.

서비스 인증 시크릿은 고유한 무작위 값이어야 합니다. `api_key_salt`를 재사용하지 마세요. 이 값은 LangSmith API 키의 솔트로도 쓰이고 다른 LangSmith 서비스 호출에도 서명하므로 LangSmith 클러스터를 벗어나면 안 됩니다. 외부 런타임을 사용할 때 전용 값이 없으면 `langsmith` 차트는 렌더링을 거부합니다. 예를 들어 `openssl rand -hex 32`로 값을 생성한 다음 컨트롤 플레인에 설정하세요.

- **차트가 관리하는 Secret**: `sandboxes.serviceAuth.secret`을 설정하세요. `config.apiKeySalt`와 달라야 합니다.
- **`config.existingSecretName`**: 새 값을 담은 키를 Secret에 추가하고, `sandboxes.serviceAuth.secretKey`에 그 키의 이름을 지정하세요.

`api_key_salt` 자체의 값은 바꾸지 마세요. 바꾸면 기존 API 키가 모두 무효화됩니다. 실행 중인 설치의 서비스 인증 값을 바꾸려면 [서비스 인증 시크릿 교체하기](#rotate-the-service-auth-secret)를 따르세요.

### 콜백 서명 JWK 생성하기

`langsmith` 릴리스에 아직 콜백 서명 JWK가 없다면 하나 생성하세요. 컨트롤 플레인에 `sandboxes.callbackSigningJwk`로 설정하거나 `config.existingSecretName`의 `sandbox_callback_signing_jwk` 키로 설정하고, 같은 값을 런타임 Secret에 복사하세요.

OpenSSL 1.1.1 이상으로 Ed25519 개인 JWK를 생성하려면 다음을 실행하세요.

```bash
openssl genpkey -algorithm ED25519 -out callback-signing.pem
d=$(openssl pkey -in callback-signing.pem -outform DER | tail -c 32 | base64 | tr '+/' '-_' | tr -d '=\n')
x=$(openssl pkey -in callback-signing.pem -pubout -outform DER | tail -c 32 | base64 | tr '+/' '-_' | tr -d '=\n')
printf '{"kty":"OKP","crv":"Ed25519","alg":"EdDSA","use":"sig","kid":"sandbox-callback-%s","x":"%s","d":"%s"}\n' "$(openssl rand -hex 8)" "$x" "$d"
rm callback-signing.pem
```

이 명령은 JWK를 한 줄의 JSON으로 출력합니다. `openssl genpkey`가 `Algorithm ED25519 not found`를 보고한다면 사용 중인 `openssl`이 오래된 LibreSSL 빌드인 것입니다. OpenSSL을 설치하고 그것으로 명령을 실행하세요.

## Helm으로 설치하기

`langsmith` 릴리스를 먼저 설치한 다음 `langsmith-sandbox` 릴리스를 설치하세요. 예제에서는 네임스페이스 `langsmith-sandbox`와 릴리스 이름 `langsmith-sandbox`를 사용합니다.

1. **LangSmith 릴리스 구성하기**

    LangSmith 클러스터에서 [런타임 Secret 만들기](#create-the-runtime-secret)에 설명된 콜백 서명 JWK와 함께 샌드박스 설정을 `langsmith_config.yaml`에 추가하세요.

    ```yaml
    config:
      hostname: "langsmith.example.com"

    sandboxes:
      enabled: true
      external:
        enabled: true
        # Only when you use the host ingress:
        # hostIngressEndpoint: "https://sandbox-hosts.example.com"
      # Required: a dedicated service-auth value, never api_key_salt. With
      # config.existingSecretName, set serviceAuth.secretKey to its key instead.
      serviceAuth:
        secret: "<random-secret>"
    ```

    외부 런타임을 사용하면 차트는 `sandboxes.juicefs`, `sandboxes.sandboxHost`, `sandboxes.proxyCa`를 무시합니다. `sandboxes.authProxy.httpProxy`나 `sandboxes.juicefs.redis.iamAuthProvider`가 설정되어 있으면 렌더링이 실패하므로, 이들은 런타임 차트에서 구성하세요.

    차트를 적용하세요.

    ```bash
    helm upgrade -i langsmith langchain/langsmith \
      --kube-context <langsmith-context> \
      --namespace <langsmith-namespace> \
      --version <langsmith-chart-version> \
      --values langsmith_config.yaml \
      --wait
    ```

2. **샌드박스 클러스터 준비하기**

    샌드박스 노드에 레이블과 테인트를 적용하고, [네트워크 경로](#configure-the-network)를 열고, 네임스페이스와 [런타임 Secret](#create-the-runtime-secret)을 만드세요.

    ```bash
    kubectl --context <sandbox-context> create namespace langsmith-sandbox
    kubectl --context <sandbox-context> apply -f langsmith-sandbox-runtime-secret.yaml
    ```

    JuiceFS Redis URL과 그 비밀번호를 값 파일에 두지 않으려면 `name`, `metaurl`, `storage`, `bucket` 키가 있는 JuiceFS 구성 Secret도 만들고, 인라인 `juicefs` 값 대신 `juicefs.existingSecretName`을 설정하세요. Azure에서는 `access-key`에 스토리지 계정 이름이 들어갑니다.

3. **런타임 값 작성하기**

    `langsmith_sandbox_config.yaml`을 만드세요. 자리표시자를 실제 값으로 바꾸세요.

    === "EKS"

        ```yaml
        config:
          endpoint: "https://langsmith.example.com/api"
          existingSecretName: "langsmith-sandbox-runtime"

        workloadIdentity:
          provider: aws
          aws:
            roleArn: "<role_arn>"

        juicefs:
          name: "sandbox-juicefs"
          storage: "s3"
          bucket: "https://bucket-name.s3.us-west-2.amazonaws.com"
          redis:
            metaURL: "rediss://<redis-host>:6379/0"

        sandboxHost:
          enabled: true
          serviceAccount:
            name: "langsmith-sandbox-host"
          deployment:
            nodeSelector:
              kubernetes.io/arch: "amd64"
              sandbox.langsmith.com/host: "true"
        ```

    === "GKE"

        ```yaml
        config:
          endpoint: "https://langsmith.example.com/api"
          existingSecretName: "langsmith-sandbox-runtime"

        workloadIdentity:
          provider: gcp

        juicefs:
          name: "sandbox-juicefs"
          storage: "gs"
          bucket: "gs://bucket-name"
          redis:
            # Memorystore with AUTH. With in-transit encryption, use rediss:// on port 6378.
            metaURL: "redis://:<auth-string>@<redis-host>:6379/0"
          # Without local SSD on the node pool, omit hostMount to keep the cache on the
          # boot disk (/var/cache/juicefs).
          hostMount:
            cacheDirs:
              - "<node-local-ssd-path>/juicefs"

        sandboxHost:
          enabled: true
          deployment:
            nodeSelector:
              kubernetes.io/arch: "amd64"
              sandbox.langsmith.com/host: "true"
        ```

    === "AKS"

        ```yaml
        config:
          endpoint: "https://langsmith.example.com/api"
          existingSecretName: "langsmith-sandbox-runtime"

        workloadIdentity:
          provider: azure
          azure:
            clientId: "<client_id>"

        juicefs:
          name: "sandbox-juicefs"
          storage: "wasb"
          bucket: "https://<container>.blob.core.windows.net"
          storageAccountName: "<storage-account-name>"
          redis:
            # Azure Managed Redis with an access key. With Microsoft Entra authentication,
            # drop the key and set iamAuthProvider: azure.
            metaURL: "rediss://:<url-encoded-access-key>@<redis-host>:10000/0"
          hostMount:
            cacheDirs:
              - "/mnt/juicefs-cache"

        sandboxHost:
          enabled: true
          serviceAccount:
            # Must match the subject of the managed identity's federated credential.
            name: "langsmith-sandbox-host"
          deployment:
            nodeSelector:
              kubernetes.io/arch: "amd64"
              sandbox.langsmith.com/host: "true"
        ```

    `images.sandboxHostImage.tag`는 비워 두세요. 그러면 차트는 자신의 appVersion, 즉 짝을 이루는 LangSmith 릴리스에 해당하는 `sandbox-host` 이미지를 실행합니다.

4. **런타임 차트 설치하기**

    appVersion이 설치한 `langsmith` 차트의 appVersion과 같은 `langsmith-sandbox` 차트 중 최신 버전을 찾으세요.

    ```bash
    helm repo update
    helm search repo langchain/langsmith-sandbox --versions --devel
    ```

    정확히 그 버전을 설치하세요.

    ```bash
    helm upgrade -i langsmith-sandbox langchain/langsmith-sandbox \
      --kube-context <sandbox-context> \
      --namespace langsmith-sandbox \
      --version <matching-sandbox-chart-version> \
      --values langsmith_sandbox_config.yaml \
      --wait
    ```

### Argo CD 또는 Flux로 설치하기

두 릴리스를 클러스터마다 하나씩, 두 개의 애플리케이션으로 관리하세요.

- **순서**: `langsmith` 릴리스를 먼저 배포하세요. `langsmith` 애플리케이션이 동기화되고 Healthy가 된 뒤(Flux에서는 HelmRelease가 `Ready`) 런타임을 추가하세요.
- **버전**: appVersion이 일치하는 정확한 차트 버전으로 `langsmith-sandbox`를 고정하세요. 범위, `*`, `*-0`을 절대 사용하지 말고, Flux HelmRelease에서 `version`을 절대 생략하지 마세요.
- **Argo CD에서의 프록시 CA**: `proxyCa.mode: existingSecret`을 설정하고, 런타임 네임스페이스에 직접 만든 `tls.crt` 및 `tls.key` 키가 있는 TLS Secret을 `proxyCa.existingSecretName`이 가리키게 하세요. 예를 들어 직접 생성한 CA 인증서로 `kubectl create secret tls <name> --cert=ca.crt --key=ca.key`를 실행해 만들 수 있습니다. 기본 `generatedSecret` 모드는 Helm `lookup`으로 CA를 재사용하는데, Argo CD처럼 클러스터 접근 없이 렌더링하는 도구는 이를 실행할 수 없으므로 렌더링할 때마다 새 CA가 생성됩니다. Flux는 클러스터 안에서 Helm을 실행하므로 기본 모드가 동작합니다.
- **설치 안내**: Argo CD와 Flux는 Helm 설치 안내를 표시하지 않습니다. 안내에 출력되는 규칙은 이 페이지에 있습니다.
- **Helm CLI로 돌아가기**: Flux로 런타임을 관리하는 것을 중단하려면 HelmRelease를 삭제하기 전에 `spec.suspend: true`를 설정하세요. 활성 상태인 HelmRelease를 삭제하면 릴리스가 제거됩니다. Helm 4는 변경 사항을 서버 측에서 적용하므로, 이후 첫 번째 `helm upgrade`는 Flux의 `helm-controller`가 소유한 필드에서 충돌이 발생해 실패합니다. 그 업그레이드 한 번만 `--force-conflicts`로 실행하세요.

## 설치 확인하기

두 릴리스가 같은 LangSmith 릴리스를 실행하는지 확인하세요. `APP VERSION` 열이 일치해야 합니다.

```bash
helm list --kube-context <langsmith-context> -n <langsmith-namespace> --filter '^langsmith$'
helm list --kube-context <sandbox-context> -n langsmith-sandbox --filter '^langsmith-sandbox$'
```

Argo CD는 Helm 릴리스를 만들지 않고 차트를 렌더링하므로, `helm list`는 Argo CD로 설치한 경우 아무것도 표시하지 않거나, Argo CD가 넘겨받기 전에 Helm이 설치한 릴리스의 오래된 레코드를 표시합니다. 대신 이미지 태그를 비교하세요. 둘 다 같은 릴리스로 끝나야 합니다.

```bash
kubectl --context <langsmith-context> -n <langsmith-namespace> get deployment langsmith-platform-backend \
  -o jsonpath='{.spec.template.spec.containers[?(@.name=="platform-backend")].image}{"\n"}'
kubectl --context <sandbox-context> -n langsmith-sandbox get deployment langsmith-sandbox-sandbox-host \
  -o jsonpath='{.spec.template.spec.containers[?(@.name=="sandbox-host")].image}{"\n"}'
```

호스트가 준비되었는지 확인하세요.

```bash
kubectl --context <sandbox-context> -n langsmith-sandbox rollout status deployment/langsmith-sandbox-sandbox-host
kubectl --context <sandbox-context> -n langsmith-sandbox get pods
```

호스트 풀을 활성화했다면 각 풀의 Deployment인 `langsmith-sandbox-sandbox-host-<pool>`에도 같은 `rollout status` 확인을 실행하세요. 구성한 각 아키텍처를 확인하려면 해당 아키텍처로 샌드박스를 만들고 그 안에서 `uname -m`을 실행하세요. `amd64` 호스트에서는 `x86_64`를, `arm64` 호스트에서는 `aarch64`를 출력합니다. 예를 들어 LangSmith CLI `v0.7.1` 이상에서는 다음과 같습니다.

```bash
langsmith sandbox create smoke-arm64 --architecture arm64
langsmith sandbox exec smoke-arm64 -- uname -m
langsmith sandbox delete smoke-arm64
```

LangSmith 애플리케이션 버전 0.19.7rc1부터는 `langsmith sandbox get`과 API 응답에서 샌드박스의 `architecture` 필드도 이 값을 보고합니다. 자세한 내용은 [CPU 아키텍처 선택하기](sandbox-sdk.md#choose-a-cpu-architecture)를 참고하세요.

그런 다음 [설치 확인하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#verify-the-installation)의 샌드박스 스모크 테스트를 실행하세요. 샌드박스 생성이 `NoSandboxHostsAvailable`로 실패하면 컨트롤 플레인에 준비된 호스트가 없는 것입니다. 샌드박스 노드가 호스트 등록에 사용하는 `config.endpoint`와 [네트워크 구성하기](#configure-the-network)의 다른 경로에 접근할 수 있는지 확인하세요.

두 릴리스가 서로 다른 서비스 인증 시크릿을 가지고 있을 때도 같은 오류가 나타납니다. 이 경우 LangSmith와 샌드박스 호스트가 서로의 호출을 거부합니다. 값을 출력하지 말고 체크섬으로 두 값을 비교하세요.

```bash
kubectl --context <langsmith-context> -n <langsmith-namespace> get secret <langsmith-app-secret> \
  -o jsonpath='{.data.<service-auth-key>}' | base64 -d | openssl dgst -sha256
kubectl --context <sandbox-context> -n langsmith-sandbox get secret langsmith-sandbox-runtime \
  -o jsonpath='{.data.sandbox_service_auth_secret}' | base64 -d | openssl dgst -sha256
```

`<langsmith-app-secret>`은 차트가 관리하는 Secret(이름이 `langsmith`인 릴리스에서는 `langsmith-secrets`) 또는 `config.existingSecretName`이며, `<service-auth-key>`는 `sandbox_service_auth_secret` 또는 `sandboxes.serviceAuth.secretKey`가 지정하는 키입니다. 두 체크섬이 일치해야 합니다. Kubernetes는 Secret 데이터가 바뀌어도 파드를 다시 시작하지 않으므로, 값을 바로잡은 뒤에는 [서비스 인증 시크릿 교체하기](#rotate-the-service-auth-secret)에 나열된, 해당 쪽에서 그 값을 읽는 Deployment를 다시 시작하세요. 이전 시크릿 설정은 계획된 [교체](#rotate-the-service-auth-secret)만 처리하며, 서로 어긋난 값은 처리하지 않습니다.

## 설치마다 런타임 하나만 실행하기

LangSmith 설치마다 `langsmith-sandbox` 릴리스를 정확히 하나만 실행하고, `langsmith` 릴리스가 `sandboxes.external.enabled: true`를 설정한 동안에만 실행하세요. 같은 설치에 대해 둘 이상의 클러스터에서 Sandboxes를 실행하는 것은 지원되지 않습니다.

LangSmith는 한 번에 하나의 샌드박스 런타임에서만 호스트 보고를 받으며, `langsmith` 릴리스의 내장 런타임도 하나로 계산합니다. 한 런타임이 보고하는 동안 LangSmith는 다른 런타임을 모두 거부합니다. 거부된 런타임의 호스트는 호스트 풀에 합류하지 못하고, 수락된 런타임의 Sandboxes는 계속 실행됩니다. 거부된 런타임은 다음 세 곳에서 드러납니다.

- 선출된 `sandbox-host` 파드가 첫 보고를 거부당한 지 약 30초 뒤에 준비되지 않은 상태로 바뀌고 그 상태로 남습니다. 처음 몇 초 안에 끝나는 `helm install --wait`나 `kubectl rollout status`는 여전히 성공을 보고할 수 있으므로 1분 뒤에 파드를 다시 확인하세요.
- `sandbox-host` 로그에 `the platform refused this sandbox runtime because another runtime already reports to the same LangSmith install`이 오류 코드 `sandbox_runtime_conflict`와 함께 15초마다 반복됩니다.
- LangSmith가 `refused host report from a second sandbox runtime`을 수락된 런타임과 거부된 런타임의 인스턴스 ID와 함께 로그에 기록합니다.

여분의 런타임을 제거하세요. LangSmith는 수락된 런타임이 6분 동안 보고를 보내지 않으면 다른 런타임을 수락합니다. 따라서 다시 설치하거나 다른 클러스터로 이전한 뒤에는 새 런타임의 호스트가 합류하기까지 최대 6분을 기다릴 수 있습니다. 그 뒤에는 자동으로 계속 진행됩니다.

`sandboxes.clusterName`은 Sandboxes를 처음 설치할 때만 설정하세요. 나중에 이름을 바꾸면 기존 Sandboxes, [비공개 레지스트리](sandbox-snapshots.md#private-registries), 호스트 레코드가 숨겨집니다.

## 릴리스 불일치 살펴보기

LangSmith는 자신의 릴리스를 샌드박스 호스트가 보고하는 릴리스와 비교합니다. 둘이 어긋나면 LangSmith UI 사이드바의 **Notifications**에서 [조직 관리자](rbac.md#organization-admin)와 [조직 운영자](rbac.md#organization-operator)에게 경고합니다.

| 경고 | 나타나는 경우 |
| --- | --- |
| Sandbox runtime is behind LangSmith | LangSmith가 더 새로운 릴리스를 처음 실행한 지 72시간이 지났는데도 호스트가 여전히 이전 릴리스를 실행합니다. 호스트가 마이너 버전 두 개 이상 뒤처져 있으면 즉시 오류로 나타납니다. 릴리스를 보고하지 않는 호스트는 뒤처진 것으로 계산합니다. |
| Sandbox runtime is newer than LangSmith | 호스트가 30분 넘게 LangSmith보다 새로운 릴리스를 실행했습니다. 해당 릴리스가 더 새로운 마이너 버전이면 오류로 나타납니다. |
| Sandbox host rollout is incomplete | 일부 호스트는 LangSmith의 릴리스를 실행하지만, LangSmith가 더 새로운 릴리스를 처음 실행한 지 72시간이 지났는데도 다른 호스트가 여전히 이전 릴리스를 실행합니다. 해당 호스트가 마이너 버전 두 개 이상 뒤처져 있으면 즉시 나타납니다. 롤아웃이 진행되지 않으면 [멈춘 롤아웃 진단하기](self-host-sandbox-operations.md#diagnose-a-stalled-rollout)를 참고하세요. |
| Sandbox hosts stopped reporting | 이전에는 호스트가 보고했지만 지금은 보고하는 호스트가 없습니다. |

**Sandbox hosts stopped reporting**을 제외하면, LangSmith가 새 릴리스로 이동한 뒤 자체 롤아웃이 끝나는 처음 15분 동안은 경고가 나타나지 않습니다. 각 경고에는 설치할 릴리스가 표시됩니다. 경고에 대응하려면 `langsmith-sandbox` 릴리스를 `langsmith` 릴리스와 짝을 이루는 차트로 [업그레이드](self-host-upgrades.md#upgrade-separate-sandbox-clusters)하고, 호스트가 더 새로운 경우에는 `langsmith` 릴리스를 업그레이드하세요. 경고를 닫으면 24시간 동안 또는 릴리스가 바뀔 때까지 숨겨집니다.

## 기존 설치를 별도의 클러스터로 이전하기

설치를 내장 런타임에서 별도의 클러스터로 이전하려면 먼저 `langsmith` 릴리스를 전환한 다음, 같은 JuiceFS 메타데이터 저장소와 버킷을 대상으로 런타임을 설치하세요. 순서를 반대로 하면 내장 런타임이 계속 보고하는 동안 LangSmith가 [새 런타임을 거부합니다](#run-one-runtime-per-installation). 두 단계 사이에는 Sandboxes를 사용할 수 없습니다. 이전한 뒤에도 기존 Sandboxes와 스냅샷은 계속 동작합니다.

1. **샌드박스 클러스터 준비하기**

    [요구 사항](#check-the-requirements)을 충족하고 [네트워크 경로](#configure-the-network)를 여세요. 샌드박스 클러스터는 기존 JuiceFS Redis와 버킷에 접근할 수 있어야 하며, 이들에 대한 스토리지 권한이 있어야 합니다. 전용 서비스 인증 시크릿과 컨트롤 플레인이 현재 사용하는 콜백 서명 JWK로 [런타임 Secret](#create-the-runtime-secret)을 만드세요. 컨트롤 플레인이 아직 `api_key_salt`를 서비스 인증 시크릿으로 사용한다면 새 값을 생성하세요. 이미 전용 값을 사용한다면 그 값을 유지하세요.

2. **프록시 CA 복사하기**

    저장된 메모리에서 재개하는 Sandboxes는 시작할 때 사용한 이그레스 프록시 CA를 계속 신뢰합니다. 이러한 Sandboxes에서 인증 프록시의 자격 증명 주입이 계속 동작하게 하려면 같은 CA로 새 런타임을 실행하세요. 프록시 CA Secret(기본값은 `smithbox-proxy-ca`이며 `tls.crt`와 `tls.key` 키가 있음)을 샌드박스 네임스페이스에 복사하고, 런타임 값에서 `proxyCa.mode: existingSecret`과 `proxyCa.existingSecretName`을 설정하세요. 다음 단계에서 `langsmith` 차트가 생성한 CA Secret이 삭제되므로 그 전에 복사하세요.

    ```bash
    kubectl --context <langsmith-context> -n <langsmith-namespace> get secret smithbox-proxy-ca -o json \
      | jq '{apiVersion, kind, type, metadata: {name: .metadata.name, namespace: "langsmith-sandbox"}, data: {"tls.crt": .data["tls.crt"], "tls.key": .data["tls.key"]}}' \
      | kubectl --context <sandbox-context> apply -f -
    ```

3. **LangSmith 릴리스 전환하기**

    `sandboxes.external.enabled: true`를 설정하고, 런타임 Secret과 같은 전용 서비스 인증 시크릿을 설정한(`sandboxes.serviceAuth.secret` 또는 `sandboxes.serviceAuth.secretKey`에 지정한 키) 다음, `langsmith` 릴리스를 업그레이드하세요. `sandboxes.clusterName`은 바꾸지 마세요. 릴리스는 내장 `sandbox-host` Deployment를 제거하고, 각 호스트는 종료하면서 자신의 Sandboxes를 일시 중단합니다. 드레인 중인 호스트는 먼저 실행 중인 각 Sandbox를 준비된 다른 호스트로 라이브 마이그레이션하려고 시도하지만, 이 단계에서는 준비된 다른 호스트가 없으므로 실행 중인 모든 Sandbox가 일시 중단됩니다. 이전 호스트 파드가 사라질 때까지 기다리세요.

    ```bash
    kubectl --context <langsmith-context> -n <langsmith-namespace> wait --for=delete pod \
      -l app.kubernetes.io/component=langsmith-sandbox-host --timeout=15m
    ```

    이 레이블은 릴리스 이름이 `langsmith`라고 가정합니다. 호스트의 `terminationGracePeriodSeconds`보다 긴 타임아웃을 사용하세요.

4. **런타임 설치하기**

    [Helm으로 설치하기](#install-with-helm)와 같이 `langsmith-sandbox`를 설치하되, `juicefs` 설정이 이전과 같은 메타데이터 Redis URL, 버킷, `juicefs.name`을 가리키게 하세요. LangSmith는 내장 호스트가 보고를 멈춘 지 약 6분 뒤에 새 런타임을 수락합니다. 그때까지는 새 런타임을 거부하며, `helm --wait`가 이미 반환되었더라도 새 호스트는 시작된 직후 준비되지 않은 상태로 바뀝니다. 호스트가 준비 상태를 유지할 때까지 기다린 다음 [설치를 확인하세요](#verify-the-installation). 중지된 Sandboxes는 사용자나 API 작업이 시작하거나 깨울 때 새 호스트에서 다시 시작됩니다.

이후 LangSmith 클러스터의 KVM 노드 풀은 더 이상 `sandbox-host`를 실행하지 않습니다. 더 이상 필요하지 않으면 노드 풀을 제거하고, `sandboxes.juicefs.existingSecretName`에 지정한 JuiceFS 구성 Secret을 만들었다면 그것도 함께 제거하세요.

## 서비스 인증 시크릿 교체하기

샌드박스 서비스 인증 시크릿을 세 단계로 교체하세요. 각 단계를 마칠 때마다 두 릴리스를 모두 적용하고, 둘 다 롤아웃이 끝날 때까지 기다린 뒤 다음 단계를 시작하세요.

1. 양쪽 모두에서 새 값을 이전 시크릿으로 추가합니다. `langsmith` 차트에서는 `sandboxes.serviceAuth.previousSecret`을 설정하거나, `config.existingSecretName`을 사용한다면 키를 추가하고 `sandboxes.serviceAuth.previousSecretKey`에 그 이름을 지정합니다. 런타임 차트에서는 런타임 Secret에 키를 추가하고 `serviceAuth.previousSecretKey`에 그 이름을 지정합니다.
2. 양쪽 모두에서 새 값을 현재 시크릿으로, 기존 값을 이전 시크릿으로 만듭니다. 기존 Secret을 그 자리에서 편집한다면 이 단계에서는 차트 값이 바뀌지 않으므로, 릴리스를 적용하는 대신 Secret을 읽는 Deployment를 다시 시작합니다.
3. 양쪽 모두에서 이전 시크릿을 제거합니다. 기존 Secret을 사용한다면 먼저 이전 시크릿 키 설정을 해제하고 릴리스를 적용한 다음 Secret에서 키를 삭제합니다. 삭제된 키를 참조하는 파드는 시작할 수 없습니다.

내장 런타임을 사용한다면 각 단계를 `langsmith` 릴리스에만 적용하세요.

Kubernetes는 기존 Secret의 데이터가 바뀌어도 파드를 다시 시작하지 않습니다. Secret을 그 자리에서 편집한 뒤에는 예를 들어 `kubectl rollout restart`로 Secret을 읽는 Deployment를 다시 시작하세요. LangSmith 클러스터에서는 `<release>-backend`, `<release>-platform-backend`, `<release>-queue`, `<release>-ingest-queue`가 서비스 인증 시크릿을 읽고, 샌드박스 클러스터에서는 `<runtime release>-sandbox-host`가 읽습니다. `sandbox-host`를 다시 시작하면 롤링 업그레이드와 마찬가지로 해당 Sandboxes가 일시 중단됩니다. 롤아웃이 끝난 뒤 새 호스트가 LangSmith에 보고할 때까지 몇 초 동안은 Sandbox 생성이 `No sandbox hosts are available. Retry shortly.`로 실패할 수 있습니다.

콜백 서명 JWK에는 이전 키 설정이 없습니다. 값을 바꾸지 말고 유지하세요. 실행 중인 설치에서 바꾸면 양쪽이 새 값을 사용할 때까지 콜백이 실패합니다.

## 정방향 프록시로 이그레스 라우팅하기

샌드박스 이그레스를 회사의 정방향 프록시로 보내려면 `langsmith` 차트 대신 런타임 차트를 구성하세요.

- **프록시 URL**: 런타임 Secret의 `sandbox_egress_proxy_url` 키나 `authProxy.httpProxy.urlSecretKey`가 지정하는 키에 URL을 추가하세요. URL에 자격 증명이 담길 수 있으므로 차트는 Secret에서만 URL을 읽습니다. 키가 없으면 Sandboxes는 대상에 직접 연결합니다.
- **우회 목록**: `authProxy.httpProxy.noProxy`를 설정하세요.
- **사설 CA**: 사설 CA를 사용하는 HTTPS 프록시라면 해당 CA를 `config.customCa`에 추가하세요.

프록시 요구 사항과 동작은 [정방향 프록시로 Sandbox 이그레스 라우팅하기](self-host-sandbox-egress-proxy.md)를 참고하세요.

## 제거하기

런타임 릴리스를 먼저 제거한 다음 `langsmith` 릴리스를 제거하거나 다시 구성하세요. 호스트는 종료하는 동안 컨트롤 플레인에 보고하므로, 컨트롤 플레인이 아직 실행 중일 때 호스트를 제거하세요.

```bash
helm uninstall langsmith-sandbox --kube-context <sandbox-context> -n langsmith-sandbox --wait
```

어느 차트도 JuiceFS Redis나 버킷을 삭제하지 않습니다. 여기에는 Sandboxes의 영구 데이터가 들어 있으므로, 더 이상 필요하지 않으면 별도로 삭제하세요.

## 함께 보기

- [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)
- [Sandbox 아키텍처와 수명 주기](self-host-sandbox-architecture.md)
- [셀프 호스팅 Sandboxes 운영하기](self-host-sandbox-operations.md)
- [설치 업그레이드하기](self-host-upgrades.md#upgrade-separate-sandbox-clusters)
- [릴리스 정책](release-versions.md#pair-the-sandbox-runtime-chart)
