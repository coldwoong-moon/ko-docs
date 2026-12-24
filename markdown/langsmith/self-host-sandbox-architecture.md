<!-- 원문: https://docs.langchain.com/langsmith/self-host-sandbox-architecture | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 Sandbox 아키텍처

셀프 호스팅 LangSmith Sandboxes가 microVM, Kubernetes 호스트, 공유 스토리지를 사용해 워크로드를 실행하고 재개하는 방식을 이해합니다.

[LangSmith Sandboxes](sandboxes.md)는 전용 Kubernetes 노드 풀의 격리된 microVM에서 코드를 실행합니다. 이 가이드는 구성 요소가 어디에서 실행되는지, 요청이 샌드박스에 어떻게 도달하는지, 호스트가 다시 시작된 뒤에도 어떤 상태가 남는지 설명합니다.

지원되는 플랫폼, 사전 준비, 설치 방법은 [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 참고하세요. 아래 아키텍처는 `sandbox-host` 런타임을 설명합니다. 스토리지 마운트와 구성 옵션은 Helm 릴리스마다 다를 수 있습니다.

- **[확장과 용량](self-host-sandbox-scaling.md)**

    호스트 풀의 크기를 정하고, 오토스케일링을 구성하고, 메모리와 캐시 용량을 계획합니다.

- **[업그레이드와 운영](https://docs.langchain.com/langsmith/self-host-sandbox-operations)**

    호스트 드레인, 장애 복구, 프로덕션 모니터링을 이해합니다.

## 배포 모델 이해하기

샌드박스는 Kubernetes 파드가 아니라 Firecracker microVM입니다. 각 `sandbox-host` 파드는 각자의 게스트 커널을 가진 여러 microVM을 관리합니다. Kubernetes가 호스트를 스케줄링하고, LangSmith가 샌드박스를 호스트에 배치합니다.

호스트 Deployment는 필수 파드 안티어피니티를 사용해 노드마다 호스트 파드를 최대 하나만 배치합니다. 노드 셀렉터와 톨러레이션은 KVM을 지원하는 전용 노드 풀을 대상으로 합니다. 샌드박스를 추가해도 다른 파드가 만들어지지는 않습니다.

설치에 호스트 풀을 추가할 수 있습니다. 즉, x86-64 노드와 함께 쓰는 Arm64 노드나 현재 CPU 세대와 함께 쓰는 최신 세대처럼 노드 종류마다 하나씩, 각자의 노드에서 실행되는 호스트 Deployment를 더 둘 수 있습니다. LangSmith는 각 샌드박스를 해당 이미지나 스냅샷이 빌드된 아키텍처의 호스트에 배치하고, 준비된 호스트가 있으면 저장된 메모리를 그것을 저장한 CPU의 호스트에서 재개합니다. [Arm64 호스트 또는 호스트 풀 실행하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-run-arm64-hosts-or-host-pools)를 참고하세요.

[다이어그램: 아키텍처](https://docs.langchain.com/langsmith/self-host-sandbox-architecture)

*플랫폼 백엔드가 샌드박스 배치와 트래픽을 관리합니다. 호스트가 microVM을 실행하고, 공유 스토리지가 영구 상태를 노드와 독립적으로 유지합니다.*

### 구성 요소 장애의 영향 이해하기

구성 요소마다 장애의 범위가 다릅니다. 복구를 계획할 때는 일시적으로 사용할 수 없는 것과 저장된 데이터를 잃는 것을 구분하세요.

| 구성 요소 | 실행 위치와 보관하는 것 | 사용할 수 없거나 손실될 때 |
| --- | --- | --- |
| `platform-backend` | 기존 LangSmith 노드 풀. 요청을 인증하고 인가하며, 호스트를 고르고, 트래픽을 프록시합니다. 지속되는 샌드박스 상태는 보관하지 않습니다. | <span className="sandbox-impact sandbox-impact--api">API 사용 불가</span><br />서비스를 사용할 수 없는 동안 Sandbox API와 프록시된 트래픽이 실패합니다. 다시 시작해도 샌드박스 디스크는 삭제되지 않습니다. |
| PostgreSQL | 기존 LangSmith 데이터베이스. 샌드박스 레코드, 호스트 레지스트리, 배치를 보관합니다. | <span className="sandbox-impact sandbox-impact--api">API 사용 불가</span><br />장애가 발생하면 샌드박스 레코드나 배치가 필요한 작업이 차단됩니다.<br /><br /><span className="sandbox-impact sandbox-impact--data">영구 데이터 위험</span><br />데이터베이스 내용을 잃으면 호스트를 다시 시작하는 것만으로는 부족하고 해당 레코드를 복원해야 합니다. |
| `sandbox-host` | 전용 샌드박스 노드 풀, 노드당 파드 하나. 실행 중인 microVM과 그 메모리를 보관합니다. | <span className="sandbox-impact sandbox-impact--host">호스트 하나에 영향</span><br />갑자기 손실되면 그 호스트의 샌드박스가 중지되고 실행 중인 메모리를 잃습니다. 영구 디스크는 공유 스토리지에 남습니다. |
| JuiceFS 클라이언트 | 각 호스트 파드 안의 호스트 소유 마운트. VM을 공유 스토리지에 연결하고 로컬 캐시를 관리합니다. | <span className="sandbox-impact sandbox-impact--host">호스트 하나에 영향</span><br />마운트가 실패하면 호스트가 펜싱되고 VM이 중지됩니다. 다시 시작하려면 공유 스토리지가 동작해야 합니다. |
| Kubernetes API | Kubernetes 컨트롤 플레인. 호스트 Lease와 호스트 Deployment를 보관합니다. | <span className="sandbox-impact sandbox-impact--pool">풀 전체 중단</span><br />Lease를 갱신할 수 없는 호스트는 결국 스스로를 펜싱합니다. 클러스터 전체 장애가 길어지면 풀 전체가 중지될 수 있습니다. |
| JuiceFS Redis | 전용 메타데이터 저장소. 파일 트리, 파일 크기, 데이터 청크로의 매핑을 보관합니다. | <span className="sandbox-impact sandbox-impact--pool">풀 전체 중단</span><br />장애가 발생하면 여러 호스트에서 파일시스템 작업이 멈추거나 실패합니다.<br /><br /><span className="sandbox-impact sandbox-impact--data">영구 데이터 위험</span><br />메타데이터를 잃으면 백업에서 복구해야 합니다. 객체 스토리지만으로는 파일시스템을 재구성할 수 없습니다. |
| 객체 스토리지 | 공유 버킷 또는 컨테이너. 디스크 이미지, 저장된 메모리, 스냅샷의 데이터 블록을 보관합니다. | <span className="sandbox-impact sandbox-impact--pool">풀 전체 중단</span><br />장애가 발생하면 캐시되지 않은 읽기와 업로드가 차단됩니다. 새 호스트가 준비 상태가 되지 못할 수 있습니다.<br /><br /><span className="sandbox-impact sandbox-impact--data">영구 데이터 위험</span><br />데이터 블록이 삭제되면 영향을 받은 디스크와 스냅샷을 백업에서 복구해야 합니다. |
| 노드 로컬 캐시 | 각 샌드박스 노드. JuiceFS 데이터 블록의 버려도 되는 사본을 보관합니다. | <span className="sandbox-impact sandbox-impact--cache">캐시만 다시 구축</span><br />저장된 데이터는 공유 스토리지에 남습니다. 호스트가 캐시 사본을 다시 가져오며, 캐시가 예열되는 동안 I/O가 느려집니다. |

펜싱, 복구 동작, 스토리지 보호는 [장애 영향 이해하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations#understand-failure-impact)를 참고하세요.

선출된 호스트 하나가 풀 상태를 관찰하고 [호스트 오토스케일러](self-host-sandbox-scaling.md#understand-the-two-scaling-layers)를 실행합니다. 다른 호스트는 리더가 아닌 상태로 계속 샌드박스를 제공합니다.

### 샌드박스 노드 하나 살펴보기

호스트 파드는 샌드박스 데몬과 Firecracker 프로세스를 실행합니다. 호스트 소유 JuiceFS 마운트를 사용하는 배포에서는 JuiceFS 클라이언트도 실행합니다. 데몬은 `vsock`으로 각 게스트 안의 에이전트에 연결합니다.

[다이어그램: 노드](https://docs.langchain.com/langsmith/self-host-sandbox-architecture)

*하나의 Kubernetes 파드에 여러 microVM이 들어 있습니다. 호스트에는 KVM 접근이 필요하며, 게스트 메모리와 노드 로컬 캐시가 노드의 리소스를 소비합니다.*

호스트는 포트 `19190`에서 호스트 네트워킹을 사용합니다. 플랫폼 백엔드는 호스트의 노드 주소에 연결하고, 클라이언트는 호스트 리스너에 직접 접근하지 않고 LangSmith API나 [서비스 URL](sandbox-service-urls.md)을 사용합니다. 호스트 리스너는 비공개 네트워크에 두세요.

호스트 파드에는 가상화, 네트워킹, 마운트를 위한 특권 접근이 필요합니다. 전용 노드를 사용하고 노드에 대한 관리자 접근을 제한하세요.

## 요청 따라가기

샌드박스 생성은 호스트에 도달하기 전에 플랫폼 백엔드를 거칩니다. 이후의 명령, 파일, 서비스 요청도 같은 인가 경계를 따릅니다.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'TWK Lausanne, Inter', 'fontSize': '15px', 'lineColor': '#40668D', 'primaryColor': '#E5F4FF', 'primaryTextColor': '#030710', 'primaryBorderColor': '#006DDD', 'actorBkg': '#E5F4FF', 'actorBorder': '#006DDD', 'actorTextColor': '#030710', 'actorLineColor': '#40668D', 'signalColor': '#40668D', 'signalTextColor': '#030710'}, 'sequence': {'width': 130, 'actorMargin': 30, 'mirrorActors': false, 'wrap': true}}}%%
sequenceDiagram
    accTitle: Create and use a self-hosted sandbox
    accDescr: The client calls the platform backend, which records and places the sandbox. The selected host prepares its filesystem and boots a microVM. Later requests pass through the backend and host to the guest.
    participant C as Client
    participant P as Platform<br/>backend
    participant D as PostgreSQL
    participant H as Sandbox<br/>host
    participant V as MicroVM
    C->>P: Create sandbox
    P->>P: Authenticate<br/>and authorize
    P->>D: Record sandbox<br/>and assign host
    P->>H: Create
    H->>H: Prepare disk<br/>on JuiceFS
    H->>V: Warm restore<br/>or cold boot
    V->>H: Guest ready
    H->>P: Created
    P->>D: Mark ready
    P->>C: Ready
    C->>P: Execute / files /<br/>service URL
    P->>P: Authenticate<br/>and authorize
    P->>H: Authorized request
    H->>V: Forward to guest
    V->>H: Response
    H->>P: Response
    P->>C: Response
```

배치는 약정된 CPU를 고려하며, 샌드박스의 이전 호스트 부하가 가장 부하가 적은 후보와 비슷하면 이전 호스트를 선호합니다. 그 호스트로 돌아가면 캐시된 데이터를 재사용할 수 있습니다. 이는 선호일 뿐이며 샌드박스가 한 노드에 머문다는 보장은 아닙니다.

!!! note

    사용률 목표는 승인이 아니라 확장을 제어합니다. 바쁜 풀도 기존 호스트에 작업을 배치할 수 있습니다. 준비된 호스트가 없으면 생성은 용량 큐에서 기다리지 않고 `NoSandboxHostsAvailable`로 실패합니다. [급증에 대비하기](self-host-sandbox-scaling.md#plan-for-bursts)를 참고하세요.

## 영구 상태 추적하기

JuiceFS는 파일시스템의 메타데이터를 내용과 분리합니다.

- **Redis 메타데이터**: 디렉터리 항목, 파일 크기, 파일에서 데이터 청크로의 매핑.
- **객체 스토리지**: 디스크 이미지, 저장된 메모리 이미지, 스냅샷의 데이터 청크.
- **로컬 캐시**: 개별 노드에 있는 데이터 블록의 사본. 노드를 교체하면 그 캐시는 잃지만 공유 파일시스템은 잃지 않습니다.

!!! warning

    JuiceFS Redis는 LangSmith 캐시 Redis가 아니라 지속 스토리지입니다. 메타데이터가 없으면 객체 스토리지만으로 파일시스템을 재구성할 수 없습니다. 두 저장소를 모두 보호하고, 메타데이터 Redis에는 `noeviction`을 사용하고, 복구를 테스트하세요. [샌드박스 스토리지 보호하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations#protect-sandbox-storage)를 참고하세요.

### 일시 중단과 크래시 구분하기

영구 샌드박스는 디스크와 성공적으로 저장된 메모리가 공유 스토리지에 있으므로 호환되는 다른 호스트에서 재개할 수 있습니다.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontFamily': 'TWK Lausanne, Inter', 'fontSize': '15px', 'lineColor': '#40668D', 'primaryTextColor': '#030710', 'textColor': '#030710', 'edgeLabelBackground': '#F2FAFF'}, 'flowchart': {'nodeSpacing': 80, 'rankSpacing': 100, 'curve': 'linear'}}}%%
flowchart TB
    accTitle: Persistent sandbox lifecycle
    accDescr: Provisioning leads to running. A graceful stop saves memory and moves to stopped. A later start or wake restores on a compatible host. Host loss instead requires fencing and a cold boot from persisted disk, without the previous running memory.
    P[Provisioning] --> R[Running]
    R -->|Graceful stop| S[Stopped: memory saved]
    S -->|Start or wake| R
    R -->|Host loss| F[Wait for fencing]
    F -->|Cold boot from disk| R
    S -->|Delete| D[Deleted]
    R -->|Delete| D
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710
    classDef output fill:#EBD0F0,stroke:#885270,stroke-width:2px,color:#441E33
    classDef alert fill:#F8E8E6,stroke:#634643,stroke-width:2px,color:#634643
    classDef neutral fill:#F2FAFF,stroke:#40668D,stroke-width:1px,color:#2F4B68
    class P,R process
    class S output
    class F alert
    class D neutral
```

- **정상 중지**: 호스트가 VM 메모리를 저장하고 VM을 중지합니다. 이후 시작 또는 깨우기 요청으로 그 이미지에서 실행 중이던 프로세스를 복원할 수 있습니다.
- **호스트 손실**: 실행 중인 메모리를 잃습니다. 다른 호스트가 저장된 디스크에서 샌드박스를 시작하려면 먼저 펜싱 기간이 지나야 합니다.
- **삭제**: 샌드박스를 다른 호스트로 옮기지 않고 제거합니다. 따로 캡처한 [스냅샷](sandbox-snapshots.md)에는 자체 수명 주기가 있습니다.

메모리를 복원하려면 완전하고 호환되는 메모리 이미지가 필요합니다. 이는 라이브 마이그레이션이 아니며 열려 있는 클라이언트 연결을 보존하지 않습니다. 갑작스러운 장애가 발생하면 플러시되지 않은 쓰기와 메모리 안의 작업을 잃을 수 있습니다. 이러한 영속성 보장은 임시 샌드박스 스토리지에는 적용되지 않습니다.

## 함께 보기

- [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)
- [셀프 호스팅 Sandboxes 확장하기](self-host-sandbox-scaling.md)
- [셀프 호스팅 Sandboxes 운영하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations)
- [샌드박스 권한](sandbox-permissions.md)
