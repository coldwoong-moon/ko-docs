<!-- 원문: https://docs.langchain.com/langsmith/byoc-architecture-azure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Azure의 BYOC 아키텍처

LangSmith BYOC가 Azure 구독에 배포하는 항목, 데이터 플레인이 LangChain 컨트롤 플레인에 연결하는 방식, LangSmith가 받는 접근 권한, 데이터를 보호하는 방식을 설명합니다.

Azure의 BYOC는 고객의 Azure 구독에 있는 리소스 그룹에서 LangSmith 데이터 플레인을 실행하고, 컨트롤 플레인은 LangChain이 `centralus`의 자체 Azure 환경에서 실행합니다. 트레이스 데이터는 고객의 구독에 남습니다. 이 페이지는 LangSmith가 배포하는 항목, 트래픽이 흐르는 방식, LangSmith가 받는 접근 권한, 데이터를 보호하는 방식을 설명합니다. AWS의 BYOC는 [AWS의 BYOC 아키텍처](byoc-architecture-aws.md)를 참고하세요.

!!! note

    Azure의 BYOC는 [베타](release-stages.md)입니다. 리소스와 권한은 릴리스마다 바뀔 수 있습니다. 이 페이지의 값은 현재 기본값입니다.

데이터 플레인을 설정하려면 [Azure의 BYOC 온보딩](byoc-onboarding-azure.md)을 따르세요.

## 컨트롤 플레인과 데이터 플레인

| 플레인 | 실행 위치 | 보관하는 항목 |
|-------|---------------|---------------|
| **컨트롤 플레인** | LangChain의 Azure 환경, `centralus`, [azure.smith.langchain.com](https://azure.smith.langchain.com) | 인증, 조직과 워크스페이스 구성, 청구와 사용량 메타데이터, LangSmith API 키, 정적 프런트엔드 자산 |
| **데이터 플레인** | 고객이 선택한 리전에 있는 고객 Azure 구독의 리소스 그룹 하나 | 트레이스, 프롬프트, 데이터셋, 평가자, 실험, 주석 대기열, 에이전트 배포, 워크스페이스 시크릿, 기타 애플리케이션 데이터 |

![Azure의 BYOC 아키텍처 다이어그램. LangSmith UI와 애플리케이션 VNet의 클라이언트 앱이 VNet 피어링, VPN 게이트웨이, 또는 선택적 Private Link 엔드포인트로 데이터 플레인에 연결하며, 이 연결은 내부 로드 밸런서에서 끝납니다. 로드 밸런서는 고객의 Azure 구독에 있는 AKS 클러스터의 Istio 인그레스로 트래픽을 보내고, 인그레스는 백엔드와 SmithDB를 실행하는 LangSmith 서비스로 라우팅하며, 이 서비스들은 Blob Storage, Azure PostgreSQL, Azure Managed Redis를 읽고 씁니다. centralus의 LangChain 클라우드 컨트롤 플레인에는 Crossplane, 당직 엔지니어, 알림, LangSmith 컨트롤 플레인 서비스가 있습니다. Crossplane은 스케일링과 업그레이드를 위해 Entra ID로 AKS API에 연결하고, 데이터 플레인은 Private Link로 인증과 텔레메트리를 돌려보내며, 컨트롤 플레인은 Entra ID 워크로드 ID를 사용해 고객의 구독에 리소스를 프로비저닝합니다.](../../langsmith/img/byoc-architecture-azure.png.webp)

데이터 플레인의 수명 주기는 다음과 같습니다.

1. 고객이 LangSmith Terraform 모듈을 적용합니다. 모듈은 리소스 그룹과 Key Vault를 만들고, 리소스 그룹에 대한 두 가지 역할을 LangSmith BYOC 애플리케이션에 부여합니다.
1. 고객이 LangSmith API로 데이터 플레인을 만듭니다. 컨트롤 플레인은 자신의 접근 권한을 확인하고 데이터 플레인의 부트스트랩 시크릿을 고객의 Key Vault에 씁니다.
1. 컨트롤 플레인이 리소스 그룹에 네트워크, AKS 클러스터, 데이터베이스, 스토리지를 만든 다음 클러스터에 LangSmith를 설치합니다.
1. 데이터 플레인이 컨트롤 플레인에 보고하고 상태가 `active`가 됩니다.
1. 고객이 삭제할 때까지 LangChain이 데이터 플레인을 업그레이드하고 스케일링하고 복구합니다.

## 배포되는 항목

LangSmith는 모든 데이터 플레인 리소스를 고객의 리소스 그룹에 만듭니다. AKS는 노드 리소스 그룹 `<name>-smith-aks-nodes`도 만들어 관리합니다.

### 네트워크

LangSmith는 생성 요청의 `vpc_cidr` 범위로 VNet을 만들고 서브넷으로 나눕니다. `/16` VNet의 경우 다음과 같습니다.

| 서브넷 | 크기 | 용도 |
|--------|------|-----|
| AKS | `/20` | AKS 노드와 파드. 아웃바운드 트래픽은 고정 공개 IP 주소가 하나 있는 NAT 게이트웨이를 거칩니다. |
| 비공개 엔드포인트 | `/24` | PostgreSQL, Redis, Blob 스토리지, Key Vault, LangSmith 컨트롤 플레인을 위한 공유 비공개 엔드포인트. |

비공개 엔드포인트 서브넷의 네트워크 보안 그룹 하나가 애플리케이션 보안 그룹 세 개를 사용해 AKS 서브넷에서 오는 트래픽만 허용합니다. PostgreSQL 엔드포인트에는 TCP 5432, Redis 엔드포인트에는 TCP 10000과 8500~8599, Blob 스토리지, Key Vault, 컨트롤 플레인 엔드포인트에는 TCP 443을 허용합니다.

AKS 서브넷은 VNet의 16분의 1을, 비공개 엔드포인트 서브넷은 256분의 1을 차지합니다. `/18` VNet에서는 `/22` AKS 서브넷과 `/26` 비공개 엔드포인트 서브넷이 됩니다. Kubernetes 서비스 범위는 VNet 밖에서 가져옵니다. `10.240.0.0/16`이며, VNet이 `10.240.0.0/16`과 겹치면 `192.168.0.0/16`입니다.

VNet에 연결된 비공개 DNS 영역이 PostgreSQL, Redis, Key Vault, Blob 스토리지를 비공개 엔드포인트로 확인합니다.

### 컴퓨팅

- **AKS**: Standard 티어의 Kubernetes 1.35입니다. 공개 API 엔드포인트가 없는 비공개 클러스터입니다. 로컬 계정과 run command는 비활성화되어 있습니다. 인증에는 Microsoft Entra ID를, Kubernetes 권한 부여에는 Azure RBAC를 사용합니다. OIDC 발급자와 워크로드 ID가 활성화되어 있습니다.
- **네트워크 플러그인**: 데이터 경로와 네트워크 정책에 Cilium을 사용하는 Azure CNI입니다.
- **시스템 노드 풀**: Azure Linux에서 실행되는 `Standard_D2s_v6` 노드 3개로, 리전의 가용 영역에 분산되며 필수 추가 기능 전용입니다.
- **애플리케이션 노드**: [노드 자동 프로비저닝](https://learn.microsoft.com/azure/aks/node-autoprovision)이 파드에 필요한 대로 노드를 추가하고 제거합니다. 버전 5 이상의 온디맨드 D, E, F 시리즈 VM을 사용합니다. 각 노드 풀에는 CPU와 메모리 한도가 있습니다. 일반 풀은 vCPU 100개와 메모리 400 GiB로 제한됩니다. SmithDB는 캐시용 로컬 NVMe 디스크가 있는 VM 풀을 포함한 자체 풀에서 실행됩니다.
- **업그레이드**: AKS는 데이터 플레인의 [유지 관리 기간](byoc-operations-azure.md#maintenance-window)에 Kubernetes 패치 버전과 노드 이미지 업데이트를 자동으로 적용합니다.

### 데이터 저장소

| 저장소 | 구성 |
|-------|---------------|
| **PostgreSQL**(LangSmith) | Azure Database for PostgreSQL 유연한 서버, PostgreSQL 18, `GP_Standard_D2ds_v4`, 자동 증가하는 32 GiB 스토리지. 지원되는 리전에서는 영역 중복 고가용성. 백업은 7일간 보관하며 지역 중복 백업은 없습니다. Microsoft Entra 인증만 사용하고, 비밀번호 인증과 공개 접근은 없습니다. |
| **PostgreSQL**(SmithDB 메타스토어) | 두 번째 유연한 서버, PostgreSQL 18, `GP_Standard_D2ds_v4`, 128 GiB 스토리지. 가용성, 백업, 접근 설정은 같습니다. |
| **Azure Managed Redis** | 고가용성과 OSS 클러스터 정책을 사용하고 영속성이 없는 `Balanced_B3`. TLS 전용이며, 액세스 키는 비활성화되어 있고, 공개 접근은 없습니다. |
| **Blob 스토리지** | 트레이스 페이로드와 첨부 파일용, SmithDB 데이터용 스토리지 계정. StorageV2, Standard이며, 가용 영역이 있는 리전에서는 ZRS, 다른 리전에서는 LRS입니다. TLS 1.2 이상의 HTTPS만 사용합니다. 공유 키 접근과 공개 네트워크 접근은 비활성화되어 있습니다. |
| **Key Vault** | 고객이 만드는 볼트입니다. 데이터 플레인은 비공개 엔드포인트로 부트스트랩 시크릿을 읽고 매시간 새로 고칩니다. |

데이터 플레인은 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb)에서 트레이스를 저장하고 쿼리하며, 데이터는 Blob 스토리지에, 메타데이터는 SmithDB PostgreSQL 서버에 둡니다. ClickHouse는 실행하지 않습니다.

### DNS와 인그레스

- **호스트 이름**: `<data_plane_id>.azure.langchain-byoc.com`입니다. LangSmith는 고객의 리소스 그룹에 호스트 이름용 공개 DNS 영역을 만들고, LangChain이 소유한 상위 영역에서 이를 위임합니다.
- **로드 밸런서**: Azure Standard 로드 밸런서이며, 생성 요청의 `public_load_balancer` 설정에 따라 공개 또는 내부입니다.
- **비공개 DNS**: 내부 로드 밸런서에서는 데이터 플레인 VNet에 연결된 비공개 DNS 영역으로 호스트 이름이 확인됩니다. 공개 영역에는 내부 엔드포인트 주소가 아니라 인증서 검증 레코드가 있습니다. 사용자와 애플리케이션은 비공개 영역으로 DNS를 확인해야 합니다.
- **인그레스**: Istio 인그레스 게이트웨이입니다. HTTP는 HTTPS로 리디렉션되며, 게이트웨이는 `TRACE`, `TRACK`, `CONNECT` 메서드를 거부합니다.
- **TLS**: cert-manager가 DNS-01 챌린지로 호스트 이름의 Let's Encrypt 인증서를 받습니다.

### ID

데이터 플레인 워크로드는 AKS OIDC 발급자와의 워크로드 ID 페더레이션을 통해 고객의 리소스 그룹에 있는 사용자 할당 관리 ID를 사용합니다. 스토리지 키, 데이터베이스 비밀번호, 클라이언트 시크릿은 존재하지 않습니다. 각 ID는 Blob 컨테이너 하나에 대한 데이터 역할, PostgreSQL 데이터베이스 역할, 볼트에 대한 `Key Vault Secrets User`처럼 워크로드에 필요한 역할만 갖습니다.

## 연결

| 경로 | 네트워크 | 인증 |
|------|---------|----------------|
| 컨트롤 플레인에서 Azure Resource Manager로 | 공개 Azure Resource Manager 엔드포인트로 가는 HTTPS | 고객의 테넌트에 있는 LangSmith BYOC 애플리케이션의 Microsoft Entra 토큰 |
| 컨트롤 플레인에서 AKS API로 | Private Link. LangChain 컨트롤 플레인 네트워크의 비공개 엔드포인트가 고객 클러스터의 API 서버에 연결합니다. AKS API에는 공개 엔드포인트가 없습니다. | Microsoft Entra 토큰과 Azure RBAC |
| 데이터 플레인에서 컨트롤 플레인으로 | Private Link. 데이터 플레인의 공유 비공개 엔드포인트 서브넷에 있는 비공개 엔드포인트가 LangSmith 컨트롤 플레인에 연결합니다. 고객의 리소스 그룹에 있는 비공개 DNS 영역이 LangSmith API와 텔레메트리 호스트 이름을 이 엔드포인트로 확인합니다. | 데이터 플레인 토큰 |
| 사용자와 애플리케이션에서 데이터 플레인으로 | 공개 또는 내부 로드 밸런서. Private Link를 사용하면 고객의 VNet에 있는 비공개 엔드포인트가 내부 로드 밸런서에 연결합니다. | LangSmith API 키와 컨트롤 플레인을 통한 로그인 |

데이터 플레인은 NAT 게이트웨이를 통해 LangChain의 컨테이너 레지스트리에서 LangSmith 컨테이너 이미지를 가져옵니다.

데이터 플레인은 인증 요청, 상태 지표, 사용량 같은 운영 데이터를 컨트롤 플레인으로 보냅니다. AWS와 마찬가지로 LangSmith UI는 컨트롤 플레인에서 정적 자산을 로드하고, 애플리케이션 데이터에 대한 모든 요청은 고객의 데이터 플레인으로 보냅니다. [데이터 트래픽](byoc-architecture-aws.md#data-traffic)을 참고하세요.

## 접근과 권한

LangChain은 하나의 다중 테넌트 Microsoft Entra 애플리케이션인 **LangSmith BYOC**로 데이터 플레인을 관리합니다. 고객은 이 애플리케이션의 서비스 주체를 자신의 테넌트에 추가하고 각 데이터 플레인 리소스 그룹에 대한 역할을 부여합니다. 애플리케이션은 Microsoft Graph 권한을 요청하지 않습니다.

컨트롤 플레인은 고객의 테넌트에 대한 자격 증명을 저장하지 않습니다. 컨트롤 플레인은 AKS에서 실행되며, 워크로드 ID 페더레이션이 파드 토큰을 고객 테넌트에 있는 LangSmith BYOC 애플리케이션의 토큰으로 교환합니다. 데이터 플레인을 프로비저닝하고 관리하는 컨트롤 플레인 서비스만 이 토큰을 받을 수 있습니다.

### 역할 할당

| 역할 | 범위 | LangSmith에 필요한 이유 |
|------|-------|------------------------|
| `langsmith-byoc-<key>-<suffix>`(사용자 지정) | 데이터 플레인 리소스 그룹 | 데이터 플레인 리소스를 만들고 업데이트하고 삭제하며, Key Vault에 부트스트랩 시크릿을 쓰고, AKS API와 데이터 저장소로 가는 비공개 엔드포인트를 승인합니다. 역할에는 허용하는 작업이 하나하나 명시되어 있습니다. |
| `reduced_access = true`인 같은 사용자 지정 역할 | 데이터 플레인 리소스 그룹 | 데이터 플레인이 활성화된 뒤 역할의 작업을 그 자리에서 축소합니다. 데이터 플레인을 업그레이드하고 스케일링하고 복구하지만, 데이터 플레인이나 그 데이터 저장소, 네트워크를 삭제할 수 없고 역할 할당을 만들 수 없습니다. |
| `User Access Administrator` | 데이터 플레인 리소스 그룹 | 데이터 플레인의 관리 ID에 역할을 부여하고 사용자 지정 Blob 데이터 역할을 만듭니다. `reduced_access = true`를 설정하면 Terraform이 이 할당을 삭제합니다. |
| `Azure Kubernetes Service RBAC Cluster Admin` | 데이터 플레인의 AKS 클러스터 | 클러스터에 LangSmith를 설치하고 업그레이드합니다. 이 역할 할당은 LangSmith가 직접 만듭니다. |

[Terraform 모듈](https://github.com/langchain-ai/terraform/blob/main/modules/byoc/azure/langsmith-byoc-access/main.tf)은 데이터 플레인마다 사용자 지정 역할을 하나 만들며, 할당 가능한 범위는 리소스 그룹뿐입니다. 두 역할 할당 모두 설명에 조직의 외부 ID를 담고 있습니다. 이 값이 일치하지 않으면 LangSmith는 데이터 플레인 생성을 거부하며, 이로써 리소스 그룹이 고객의 LangSmith 조직에 묶입니다.

### LangChain이 접근할 수 있는 것과 없는 것

| 항목 | LangChain의 접근 |
|------|------------------|
| 데이터 플레인 리소스 그룹의 리소스 | 생성, 변경, 삭제 |
| 데이터 플레인 리소스 그룹의 역할 할당 | 생성과 삭제 |
| 데이터 플레인의 AKS 클러스터 | 클러스터 관리자 |
| 고객 구독의 다른 리소스 그룹과 리소스 | 없음 |
| AKS 노드 리소스 그룹 | 없음. AKS가 관리합니다. |
| 고객의 Microsoft Entra 디렉터리와 Microsoft Graph | 없음 |
| Blob 스토리지, PostgreSQL, Redis의 데이터 | 데이터 역할 없음. `reduced_access = true`를 설정하기 전에는 `User Access Administrator`가 데이터 역할을 부여할 수 있습니다. 모든 역할 할당은 고객의 Activity Log에 기록됩니다. |
| Key Vault 시크릿 값 | Azure Resource Manager를 통한 쓰기. 시크릿을 읽는 역할은 없습니다. |

LangSmith의 접근 권한을 제거하려면 [LangSmith 접근 권한 제거하기](byoc-onboarding-azure.md#remove-langsmith-access)를 참고하세요.

## 데이터 보호

### 암호화

| 저장소 | 저장 시 | 전송 중 |
|-------|---------|------------|
| Blob 스토리지 | Microsoft 관리형 키 | HTTPS 전용, TLS 1.2 이상 |
| PostgreSQL | Microsoft 관리형 키 | Microsoft Entra 인증을 사용하는 TLS |
| Redis | Microsoft 관리형 키 | TLS 전용 |
| Key Vault | Microsoft 관리형 키 | 비공개 엔드포인트를 통한 TLS |
| AKS 디스크 | Microsoft 관리형 키 | 트래픽이 클러스터 안에 머뭅니다 |

### 보존

- **트레이스 페이로드**: Blob 수명 주기 규칙이 보존 티어가 끝나면 각 객체를 삭제합니다. 기본값은 단기 트레이스 14일, 장기 트레이스 400일입니다. `ttl` 설정으로 둘 다 바꿀 수 있습니다. [데이터 플레인 설정](byoc-operations-azure.md#data-plane-settings)을 참고하세요.
- **Blob 버전**: 버전 관리가 활성화되어 있으며 이전 버전은 만들어진 지 7일 뒤에 삭제됩니다. 삭제된 컨테이너는 7일 동안 복원할 수 있습니다. Blob 일시 삭제는 비활성화되어 있으므로 만료된 트레이스가 보존 티어보다 오래 남지 않습니다.
- **PostgreSQL**: 자동 백업은 같은 리전에 7일간 보관됩니다.
- **Redis**: 영속성과 백업이 없습니다. Redis에는 수명이 짧은 데이터만 있습니다.

### 삭제

데이터 플레인을 삭제하면 LangSmith는 AKS 클러스터, PostgreSQL, Redis, 네트워크 리소스를 삭제합니다. 리소스 그룹, Key Vault, 트레이스 데이터와 SmithDB 데이터가 있는 Blob 스토리지 계정은 유지합니다. 자세한 내용은 [데이터 플레인 삭제하기](byoc-onboarding-azure.md#delete-a-data-plane)를 참고하세요.

## 스케일링과 운영

LangChain은 프로비저닝 이후 Azure 데이터 플레인을 운영합니다. 오토스케일링, 기본 인스턴스 크기, 업그레이드, 유지 관리 기간은 [Azure의 BYOC 운영](byoc-operations-azure.md)을 참고하세요. 예상 인프라 비용은 [Azure 데이터 플레인 비용 추정](byoc-data-plane-cost-azure.md)을 참고하세요.

### 로그

고객의 Azure Activity Log는 LangSmith가 Azure Resource Manager를 호출한 내역을 기록합니다. 리소스 로그와 네트워크 로그를 수집하려면 구독에 진단 설정과 VNet 흐름 로그를 구성하세요. 사용할 수 있는 로그와 고객의 책임은 [감사](byoc-operations-azure.md#auditing)를 참고하세요.

## 함께 보기

- [BYOC 개요](byoc.md)
- [Azure의 BYOC 온보딩](byoc-onboarding-azure.md)
- [BYOC 공동 책임 모델](byoc-shared-responsibility.md)
