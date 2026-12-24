<!-- 원문: https://docs.langchain.com/langsmith/byoc-faq | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC FAQ

데이터 상주, 접근, 설정, 데이터 플레인 모델, 지속적인 운영을 비롯해 LangSmith BYOC에 대해 자주 묻는 질문의 답변입니다.

## 설정

??? note "어떤 클라우드와 리전에 배포할 수 있나요?"

    BYOC는 AWS에서 미국 컨트롤 플레인으로 정식 출시(GA)되었습니다. GCP와 Azure의 BYOC는 [베타](release-stages.md)로 사용할 수 있습니다. 지원되는 AWS 리전과 GCP 및 Azure의 리전 제공 여부는 [리전과 클라우드 제공자](byoc.md#regions-and-cloud-providers)를 참고하세요.

??? note "BYOC는 정부용 클라우드 리전이나 FIPS 준수 이미지를 지원하나요?"

    아니요. BYOC는 AWS GovCloud (US) 같은 정부용 클라우드 리전을 지원하지 않으며 FIPS 준수 컨테이너 이미지를 제공하지 않습니다.

??? note "한 클라우드의 컨트롤 플레인이 다른 클라우드의 데이터 플레인을 관리할 수 있나요?"

    아니요. 클라우드 간 배포는 지원되지 않습니다. 데이터 플레인은 컨트롤 플레인과 같은 클라우드 제공자에서 실행되어야 합니다. 예를 들어 AWS 컨트롤 플레인은 GCP의 데이터 플레인을 관리할 수 없습니다.

    클라우드 제공자마다 별도의 사용자와 조직을 가진 자체 LangSmith 인스턴스가 있습니다. 둘 이상의 클라우드 제공자에 데이터 플레인을 배포하려면 각 제공자의 인스턴스에 LangSmith 조직을 만드세요. 인스턴스 URL은 [리전과 클라우드 제공자](byoc.md#regions-and-cloud-providers)를 참고하세요.

??? note "전용 클라우드 계정이 필요한가요?"

    아니요. 하지만 권장합니다.

    - **AWS**: 청구가 더 명확해지고 일부 권한은 특정 리소스로 범위를 제한할 수 없으므로, LangChain은 새 계정을 권장합니다.
    - **GCP**: LangSmith 리소스만 있는 프로젝트를 사용하세요. 프로젝트에 다른 리소스도 있다면 Terraform 모듈에서 `byo_iam = true`를 설정하세요. [GCP에서 시작하기 전에](byoc-onboarding-gcp.md#before-you-start)를 참고하세요.
    - **Azure**: 전용 구독을 권장합니다. 각 데이터 플레인은 자체 리소스 그룹에서 실행됩니다. [Azure에서 시작하기 전에](byoc-onboarding-azure.md#before-you-start)를 참고하세요.

??? note "기존 VPC에 BYOC를 설치할 수 있나요?"

    AWS에서는 가능합니다. [자체 VPC 사용하기(BYOVPC)](byoc-byovpc-aws.md)를 사용하면 VPC와 서브넷을 직접 제공합니다. [참조 Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byovpc)로 VPC를 만들거나 네트워크 요구 사항을 충족하는 기존 VPC를 사용할 수 있습니다.

    고객 역할에서 VPC 생성 권한을 제거하려면 [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)에서 `allow_vpc_creation_permissions = false`를 설정하고 `vpc_ids`에 VPC ID를 포함하세요.

    GCP와 Azure에서는 LangSmith가 데이터 플레인 네트워크를 만듭니다. GCP에서는 VPC, Azure에서는 VNet입니다.

??? note "같은 VPC에 여러 데이터 플레인을 배포할 수 있나요?"

    AWS에서는 가능합니다. 같은 VPC에 여러 데이터 플레인을 배포하려면 [자체 VPC 사용하기(BYOVPC)](byoc-byovpc-aws.md)가 필요합니다. 데이터 플레인마다 서로 다른 서브넷을 사용해야 합니다. 데이터 플레인 사이에 서브넷을 공유하지 마세요.

    GCP와 Azure에서는 LangSmith가 데이터 플레인마다 별도의 네트워크를 만듭니다.

??? note "기존 데이터 플레인을 자체 VPC로 옮길 수 있나요?"

    아니요. 기존 데이터 플레인을 다른 VPC로 옮기는 것은 지원되지 않으며, 생성한 뒤에 VPC와 서브넷 구성을 변경하는 것도 지원되지 않습니다.

??? note "기존 Kubernetes 클러스터에 BYOC를 설치할 수 있나요?"

    아니요. 지원할 계획도 없습니다. LangChain은 업그레이드와 패치를 포함해 고객을 대신하여 클러스터를 운영하며, 전용 클러스터가 있어야 안정적으로 관리할 수 있습니다.

??? note "LangSmith 네트워크나 클러스터에서 자체 워크로드를 실행할 수 있나요?"

    네. LangSmith의 동작을 방해하지 않는 한 가능합니다.

    클라우드 계정에서는, AWS와 GCP에서 LangChain이 가진 일부 권한을 LangSmith 리소스만으로 제한할 수 없다는 점에 유의하세요. 전용 계정이나 프로젝트를 권장하는 이유입니다. [전용 클라우드 계정이 필요한가요?](#byoc-faq)를 참고하세요.

    Kubernetes 클러스터에서는 관측 가능성 에이전트와 보안 모니터링 에이전트처럼 LangSmith를 방해하지 않는 수동적인 워크로드는 괜찮습니다. 배포할 때는 다음을 지키세요.

    - LangSmith가 실행되는 노드 그룹과 톨러레이션이 아니라 자체 노드 그룹과 톨러레이션을 사용하세요.
    - LangSmith가 사용하는 네임스페이스가 아닌 다른 네임스페이스에 배포하세요.
    - LangChain이 프로비저닝하는 리소스를 편집하지 마세요.

    LangChain은 방해가 되는 워크로드로 인한 다운타임이나 문제에 책임지지 않습니다.

??? note "외부 ID에는 어떤 값을 사용하나요?"

    외부 ID는 LangChain이 제공합니다. **Settings > Data Planes**로 이동해 **Data Planes** 헤더 옆의 복사 버튼으로 복사하세요. 값을 직접 만들지 마세요. 사용하는 클라우드의 Terraform 모듈에 전달합니다.

    - **AWS**: `langsmith-byoc-role` Terraform 모듈을 적용할 때 사용합니다. 역할의 신뢰 정책은 `ExternalId` 조건에 이 값을 사용해야 합니다.
    - **GCP**: `langsmith-byoc-service-account` Terraform 모듈이 프로비저너 서비스 계정의 설명으로 설정합니다. [생성할 때의 확인](byoc-architecture-gcp.md#checks-at-create)을 참고하세요.
    - **Azure**: Terraform 모듈이 리소스 그룹에 대한 LangSmith 역할 할당의 설명으로 설정합니다. [역할 할당](byoc-architecture-azure.md#role-assignments)을 참고하세요.

??? note "프로비저닝에는 얼마나 걸리나요?"

    모든 클라우드에서 데이터 플레인의 전체 프로비저닝에는 약 60~90분이 걸립니다. 프로비저닝에 문제가 생기면 데이터 플레인이 `Provisioning Failed`로 전환됩니다. 다음 질문을 참고하세요.

??? note "프로비저닝이 실패하면 어떻게 되나요?"

    데이터 플레인이 `Provisioning Failed`로 전환됩니다.

    모든 클라우드에서 LangSmith는 프로비저닝을 시작하기 전에 자신의 접근 권한을 확인하고, 확인에 실패하면 오류를 반환합니다. [GCP의 생성 오류 문제 해결하기](byoc-onboarding-gcp.md#troubleshoot-create-errors)와 [Azure의 데이터 플레인 생성 문제 해결하기](byoc-onboarding-azure.md#troubleshoot-data-plane-creation)를 참고하세요.

    AWS에서 실패는 보통 교차 계정 역할에 권한이 없거나, LangChain이 수행해야 하는 작업을 서비스 제어 정책(SCP)이 차단해서 발생합니다. [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)을 편집하거나 변경하지 말고 게시된 그대로 적용하세요. 수정된 모듈은 권한 누락의 흔한 원인입니다. 권한을 바로잡으면 프로비저닝이 자동으로 조정됩니다.

    어느 클라우드에서든 프로비저닝이 실패하면 LangChain 팀에 문의하세요.

??? note "데이터 플레인 네트워크에는 어떤 CIDR 범위를 사용해야 하나요?"

    `/18`에서 `/16` 사이의 비공개 RFC 1918 범위입니다. 네트워크 피어링을 사용할 계획이라면 피어링하려는 네트워크와 겹치지 않는 범위를 선택하세요. CIDR 범위는 프로비저닝한 뒤에 변경할 수 없습니다.

??? note "비공개 엔드포인트를 가진 데이터 플레인에는 어떻게 연결하나요?"

    네트워크 피어링, VPN, Tailscale 같은 비공개 연결이 필요합니다. 클라우드별 옵션은 [데이터 플레인 엔드포인트 찾기](byoc-usage.md#find-your-data-plane-endpoint)를 참고하세요.

??? note "LangSmith에서 이 워크스페이스에 대한 네트워크 접근 권한이 없을 수 있다고 하는 이유는 무엇인가요?"

    사용자의 컴퓨터가 워크스페이스가 있는 데이터 플레인에 연결할 수 없기 때문입니다. 브라우저는 LangSmith UI를 불러온 뒤 데이터 요청을 데이터 플레인으로 직접 보냅니다. 비공개 엔드포인트를 사용하면 이러한 요청은 데이터 플레인의 네트워크에 연결할 수 있는 네트워크에서만 성공합니다.

    ![You may not have network access to this workspace라는 제목의 LangSmith 오류 화면. LangSmith가 선택한 워크스페이스의 데이터 플레인에 연결할 수 없다고 알리고, 다른 워크스페이스를 데이터 플레인별로 묶어 나열합니다. 연결할 수 있는 데이터 플레인에는 녹색 헤더와 활성화된 Switch 버튼이 있습니다. 연결할 수 없는 데이터 플레인에는 빨간색 헤더와 비활성화된 Switch 버튼이 있습니다.](../../langsmith/img/byoc-data-plane-unreachable.png.webp)

    화면에는 워크스페이스가 데이터 플레인별로 묶여 표시됩니다. 녹색 헤더는 브라우저가 연결할 수 있는 데이터 플레인을, 빨간색 헤더는 연결할 수 없는 데이터 플레인을 나타냅니다.

    해결하려면 다음을 수행합니다.

    1. 데이터 플레인에 비공개로 연결된 네트워크에 접속합니다. 조직에서 회사 VPN을 사용한다면 데이터 플레인의 엔드포인트를 VPN으로 라우팅하도록 IT 팀에 요청하세요.
    2. Chrome이나 Edge에서 LangSmith 사이트에 로컬 네트워크 접근이 허용되어 있는지 확인합니다. 허용되지 않으면 비공개 네트워크에서도 브라우저가 데이터 플레인으로 가는 요청을 차단합니다. [Chrome과 Edge에서 로컬 네트워크 접근 허용하기](byoc-usage.md#allow-local-network-access-in-chrome-and-edge)를 참고하세요.
    3. 페이지를 새로 고칩니다.

    그동안 작업을 계속하려면 연결할 수 있는 데이터 플레인의 워크스페이스 옆에 있는 **Switch**를 선택하세요. 자세한 내용은 [데이터 플레인 엔드포인트 찾기](byoc-usage.md#find-your-data-plane-endpoint)를 참고하세요.

??? note "서비스 엔드포인트가 인터넷에 노출되나요?"

    기본적으로는 아닙니다. 모든 클라우드에서 서비스는 기본적으로 비공개 로드 밸런서 뒤에 있으며, 데이터 플레인의 네트워크 안에서나 고객이 구성한 비공개 연결을 통해서만 연결할 수 있습니다.

    데이터 플레인을 만들 때 대신 공개 엔드포인트를 선택할 수 있습니다. [AWS에서 데이터 플레인 만들기](byoc-onboarding-aws.md), [GCP에서 공개 또는 내부 엔드포인트 선택하기](byoc-onboarding-gcp.md#choose-a-public-or-internal-endpoint), 그리고 `public_load_balancer`로 설정하는 [Azure의 BYOC 온보딩](byoc-onboarding-azure.md#create-a-data-plane)을 참고하세요.

??? note "자체 DNS 도메인을 사용할 수 있나요?"

    네. AWS, Azure, Google Cloud에서 가능합니다. 데이터 플레인을 만들 때 사용자 지정 호스트 이름과 자체 인증서를 설정하세요. 나중에 추가할 수는 없습니다.

    - **AWS**: [사용자 지정 도메인 사용하기](byoc-onboarding-aws.md#use-a-custom-domain)를 참고하세요.
    - **Google Cloud**: [사용자 지정 도메인 사용하기](byoc-onboarding-gcp.md#use-a-custom-domain)를 참고하세요.
    - **Azure**: [LangChain 지원팀에 문의](https://support.langchain.com)하세요.

    사용자 지정 도메인이 없으면 데이터 플레인은 표준 LangChain BYOC 도메인으로 프로비저닝됩니다. 데이터 플레인 API URL은 **Settings > Data Planes**에서 찾을 수 있습니다.

??? note "데이터 플레인은 어떻게 폐기하나요?"

    LangSmith가 리소스를 삭제하려면 접근 권한이 필요하므로, LangChain의 접근 권한을 제거하기 전에 LangSmith에서 데이터 플레인을 삭제하세요.

    - **AWS**: [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)을 `allow_delete_permissions = true`로 다시 적용합니다. 그러면 LangSmith가 관리하는 리소스를 삭제하는 데 필요한 권한이 부여됩니다. 그런 다음 LangSmith UI에서 **Delete Data Plane**을 선택합니다. LangChain이 고객 계정의 인프라를 해제합니다.
    - **GCP**: API로 데이터 플레인을 삭제한 다음, 프로젝트를 사용하는 다른 데이터 플레인이 없으면 `terraform destroy`를 실행합니다. [GCP에서 데이터 플레인 삭제하기](byoc-onboarding-gcp.md#delete-a-data-plane)를 참고하세요.
    - **Azure**: `reduced_access = true`를 설정했다면 먼저 `false`로 되돌립니다. 그런 다음 LangSmith UI나 API로 데이터 플레인을 삭제합니다. [Azure에서 데이터 플레인 삭제하기](byoc-onboarding-azure.md#delete-a-data-plane)를 참고하세요.

    GCP와 Azure에서는 삭제해도 트레이스 데이터가 고객 계정에 남습니다.

## 데이터와 보안

??? note "민감한 데이터가 클라우드 환경을 벗어나는 경우가 있나요?"

    아니요. 사용자가 LangSmith UI를 열면 브라우저가 LangChain의 클라우드에서 UI 번들을 가져옵니다. 불러온 뒤에는 애플리케이션이 민감한 데이터에 대한 모든 요청을 고객의 데이터 플레인으로 보냅니다.

    [AWS의 데이터 트래픽](byoc-architecture-aws.md#data-traffic), [GCP에서 트래픽이 흐르는 방식](byoc-architecture-gcp.md#how-traffic-flows), [Azure의 연결](byoc-architecture-azure.md#connectivity)을 참고하세요.

??? note "LangChain 팀은 고객 계정에서 무엇을 할 수 있나요?"

    LangChain은 LangSmith가 만든 리소스의 인프라를 관리할 수 있습니다. 접근 범위를 제한하는 방식은 클라우드에 따라 다릅니다.

    - **AWS**: AWS가 리소스 수준 범위 지정을 지원하는 모든 곳에서 `managed_by=langsmith` 태그와 이름 접두사로 권한 범위를 제한합니다. 역할에는 데이터 접근을 허용하는 권한이 없습니다. [최소 권한을 적용하는 방식](byoc-architecture-aws.md#how-least-privilege-is-enforced)을 참고하세요.
    - **GCP**: 대부분의 권한은 이름이 `langsmith-`로 시작하는 리소스나 `managed_by: langsmith` 태그가 있는 GKE 클러스터에만 적용됩니다. 일부는 프로젝트 전체에 적용됩니다. [GCP에서 LangChain이 접근할 수 있는 것과 없는 것](byoc-architecture-gcp.md#what-langchain-can-and-cannot-access)을 참고하세요.
    - **Azure**: 역할의 범위는 데이터 플레인 리소스 그룹과 그 AKS 클러스터로 제한됩니다. LangChain에는 데이터 역할이 없지만, `reduced_access = true`를 설정하기 전까지는 `User Access Administrator` 할당으로 데이터 역할을 부여할 수 있습니다. [Azure에서 LangChain이 접근할 수 있는 것과 없는 것](byoc-architecture-azure.md#what-langchain-can-and-cannot-access)을 참고하세요.

??? note "LangChain이 트레이스나 데이터베이스 내용을 읽을 수 있나요?"

    아니요. LangChain의 접근 범위는 데이터가 아니라 인프라입니다. 데이터를 담은 리소스를 관리할 수는 있지만 역할에는 데이터를 읽을 권한이 없습니다.

    - **AWS**: 교차 계정 역할에는 트레이스 버킷에 대한 `s3:GetObject`, PostgreSQL에 대한 `rds-db:connect`, Redis에 대한 `elasticache:Connect`가 없습니다. 데이터 자체에 접근하려면 고객이 명시적으로 권한을 부여해야 합니다. [최소 권한을 적용하는 방식](byoc-architecture-aws.md#how-least-privilege-is-enforced)을 참고하세요.
    - **GCP**: 프로비저너에는 버킷에 대한 `storage.objects.get`, `secretmanager.versions.access`, 데이터베이스 로그인 권한이 없습니다. 이는 거부 정책이 아니라 역할의 한계입니다. 프로비저너는 `langsmith-` 버킷에 IAM 정책을 설정할 수 있고, `byo_iam = true`가 없으면 데이터에 접근하는 프로젝트 역할을 자신에게 부여할 수 있습니다. [GCP에서 LangChain이 접근할 수 있는 것과 없는 것](byoc-architecture-gcp.md#what-langchain-can-and-cannot-access)을 참고하세요.
    - **Azure**: LangChain에는 Blob 스토리지, PostgreSQL, Redis에 대한 데이터 역할이 없지만, `reduced_access = true`를 설정하기 전까지는 `User Access Administrator` 할당으로 데이터 역할을 부여할 수 있습니다. [Azure에서 LangChain이 접근할 수 있는 것과 없는 것](byoc-architecture-azure.md#what-langchain-can-and-cannot-access)을 참고하세요.

    LangChain은 어떤 클라우드에서도 상시 데이터 접근 권한을 갖지 않습니다. 인시던트 때문에 데이터가 필요하면 LangChain이 먼저 고객에게 요청합니다. 다음 질문을 참고하세요.

??? note "LangChain 직원은 환경과 데이터에 어떤 접근 권한을 갖나요?"

    상시 데이터 접근 권한은 없습니다. 인시던트 때문에 데이터에 접근해야 하면 LangChain은 고객에게 직접 쿼리를 실행해 달라고 요청하거나 비상 접근(break-glass)을 요청합니다.

??? note "LangSmith는 고객 관리형 암호화 키를 지원하나요?"

    AWS에서는 지원합니다. 데이터 플레인을 만들 때 S3 버킷, EBS 볼륨, EKS 시크릿, RDS 데이터베이스, ElastiCache를 자체 AWS KMS 키로 암호화할 수 있습니다. [자체 키 사용하기](byoc-byok-aws.md)를 참고하세요.

    모든 클라우드에서 저장 데이터는 기본적으로 클라우드 제공자 관리형 키로 암호화됩니다. Azure에서는 모든 데이터 저장소가 Microsoft 관리형 키를 사용합니다. [Azure의 암호화](byoc-architecture-azure.md#encryption)를 참고하세요.

??? note "BYOC는 트레이스를 얼마나 오래 보관하나요?"

    BYOC에는 LangSmith 클라우드에 적용되는 연장 보존 최대 기간이 적용되지 않습니다. 기본적으로 기본 트레이스는 14일, 연장 트레이스는 400일 동안 보관됩니다. 두 기본값 모두 데이터 플레인 설정에서 변경할 수 있습니다. Enterprise 고객은 워크스페이스별로 연장 기간을 줄일 수도 있습니다. [데이터 보존](usage-and-billing.md#retention-periods)과 [연장 보존 정책 사용자 지정하기](data-purging-compliance.md#customize-extended-retention-policy)를 참고하세요.

??? note "LangChain의 접근 권한은 어떻게 취소하나요?"

    LangChain이 고객 계정에서 사용하는 접근 권한은 고객이 만들고 소유하므로, LangChain을 거치지 않고 취소할 수 있습니다.

    - **AWS**: 교차 계정 역할이나 LangChain 계정과의 신뢰 관계를 제거합니다. 컨트롤 플레인은 더 이상 역할을 수임할 수 없으며 데이터 플레인 리소스 조정을 중단합니다.
    - **GCP**: 프로비저너에 대한 Token Creator 바인딩과 LangChain 컨트롤 플레인 서비스 계정에 부여한 권한을 제거합니다. [GCP에서 접근 권한 제거하기](byoc-architecture-gcp.md#remove-access)를 참고하세요.
    - **Azure**: LangSmith 서비스 주체의 역할 할당을 제거합니다. [Azure에서 LangSmith 접근 권한 제거하기](byoc-onboarding-azure.md#remove-langsmith-access)를 참고하세요.

    접근 권한을 취소한 뒤에도 데이터 플레인 리소스는 고객 계정에 남으며, LangChain은 더 이상 이를 업그레이드하거나 복구할 수 없습니다.

??? note "프로비저닝 중에 부여한 개별 권한을 취소할 수 있나요?"

    네. 하지만 LangChain에는 데이터 플레인을 지속적으로 조정하고, 관리하고, 업그레이드하고, 스케일링하기 위한 권한이 필요합니다. 권한을 제거하면 이러한 작업이 중단될 수 있습니다.

    특정 권한을 제거해야 한다면 변경 사항을 검토할 수 있도록 먼저 LangChain 팀에 문의하세요. LangChain은 검토 없이 제거된 권한으로 인한 다운타임이나 문제에 책임지지 않습니다.

??? note "LangChain은 컨트롤 플레인에 무엇을 보관하나요?"

    인증, 조직 및 워크스페이스 구성, 청구 및 사용량 메타데이터, 해시된 API 키, 정적 프런트엔드 자산입니다.

    트레이스, 프롬프트, 데이터셋, 평가자, 실험, 인사이트 실행, 주석 대기열, 에이전트 배포, 워크스페이스 시크릿은 모두 고객의 데이터 플레인에 있습니다.

??? note "어떤 데이터가 고객 계정을 벗어나나요?"

    운영 데이터뿐입니다. 이 데이터는 공개 인터넷이 아니라 AWS PrivateLink, GCP Private Service Connect, Azure Private Link 같은 비공개 연결로 이동합니다.

    - **인증 요청**: 데이터 플레인은 요청을 인증하고, API 키를 검증하고, 역할과 권한을 확인하기 위해 컨트롤 플레인을 호출합니다. [컨트롤 플레인을 사용할 수 없으면 어떻게 되나요?](#byoc-faq)를 참고하세요.
    - **구성**: 컨트롤 플레인에서 불러오는 조직 및 워크스페이스 구성.
    - **청구 및 사용량 메타데이터**.
    - **운영 텔레메트리**.

    트레이스 같은 민감한 데이터는 고객 계정을 벗어나지 않습니다. 데이터 플레인에서 이를 요청하는 최종 사용자에게만 전달됩니다. [민감한 데이터가 클라우드 환경을 벗어나는 경우가 있나요?](#byoc-faq)를 참고하세요.

??? note "트래픽이 공개 인터넷을 지나가나요?"

    클라우드와 경로에 따라 다릅니다.

    AWS에서는 지나가지 않습니다.

    - **컨트롤 플레인과 데이터 플레인 사이**: 모든 통신은 양방향으로 AWS PrivateLink를 통해 이동합니다.
    - **S3**: 트래픽은 HTTPS로 암호화되어 VPC 엔드포인트를 통해 이동합니다.
    - **컨테이너 이미지**: VPC 엔드포인트를 통해 LangChain 계정에서 가져옵니다.

    [AWS의 연결](byoc-architecture-aws.md#connectivity)을 참고하세요.

    GCP에서는 다음과 같습니다.

    - **데이터 플레인에서 컨트롤 플레인으로**: 인터넷을 거치지 않는 Private Service Connect.
    - **컨트롤 플레인에서 GKE로**: 외부 트래픽을 받으며 IAM 인증이 필요한, 클러스터의 DNS 기반 컨트롤 플레인 엔드포인트.
    - **Google API와 컨테이너 이미지**: 트래픽을 Google 네트워크 안에 유지하는 Private Google Access.

    [GCP에서 트래픽이 흐르는 방식](byoc-architecture-gcp.md#how-traffic-flows)과 [아웃바운드 트래픽](byoc-networking-gcp.md#outbound-traffic)을 참고하세요.

    Azure에서는 다음과 같습니다.

    - **컨트롤 플레인과 데이터 플레인**: 양방향 모두 Private Link. AKS API에는 공개 엔드포인트가 없습니다.
    - **컨트롤 플레인에서 Azure Resource Manager로**: 공개 Azure Resource Manager 엔드포인트로 가는 HTTPS이며 Microsoft Entra ID로 인증합니다.
    - **컨테이너 이미지**: NAT 게이트웨이를 통해 LangChain의 컨테이너 레지스트리에서 가져옵니다.

    [Azure의 연결](byoc-architecture-azure.md#connectivity)을 참고하세요.

??? note "데이터 플레인의 아웃바운드 네트워크 트래픽을 제한할 수 있나요?"

    AWS에서는 가능합니다. LangChain이 관리하는 VPC의 경우 BYOC는 데이터 플레인의 이그레스를 제어하는 네트워크 방화벽을 지원합니다. 활성화하려면 LangChain 팀에 문의하세요.

    활성화하면 방화벽은 기본적으로 모든 아웃바운드 트래픽을 거부합니다. 그런 다음 데이터 플레인이 연결할 수 있는 대상의 허용 목록을 구성합니다.

    - **도메인**: 모델 제공자 API 엔드포인트나 공개 Docker 레지스트리 같은 정규화된 도메인 이름.
    - **CIDR 범위**: 내부 서비스나 비공개 서브넷 같은 IP 범위.

    BYOVPC를 사용하면 방화벽과 이그레스 제어를 직접 관리합니다. 네트워크는 계속 [BYOVPC 네트워크 요구 사항](byoc-byovpc-aws.md#meet-the-network-requirements)을 충족해야 합니다.

    GCP와 Azure에서는 네트워크 방화벽 설정을 사용할 수 없습니다. GCP에서 이그레스는 고정 IP 주소를 가진 Cloud NAT를 통해 나가거나, 고객 네트워크에서 기본 경로를 가져오는 경우 고객 네트워크를 통해 나가며 거기에서 필터링할 수 있습니다. [GCP의 아웃바운드 트래픽](byoc-networking-gcp.md#outbound-traffic)을 참고하세요.

??? note "자체 비공개 레지스트리를 사용할 수 있나요?"

    현재는 사용할 수 없습니다. 컨테이너 이미지는 LangChain의 레지스트리에서 가져옵니다. AWS에서는 VPC 엔드포인트를 통해, GCP에서는 Private Google Access를 통해 Artifact Registry에서, Azure에서는 NAT 게이트웨이를 통해 가져옵니다. 비공개 레지스트리 지원은 로드맵에 있습니다.

??? note "컨트롤 플레인은 Kubernetes API 서버에 어떻게 연결하나요?"

    LangChain은 Kubernetes API 서버를 사용해 LangSmith 구성 요소를 설치하고 조정합니다. 이 연결로는 고객의 데이터에 접근할 수 없습니다. 경로는 클라우드에 따라 다릅니다.

    - **AWS**: AWS PrivateLink를 통해 연결합니다. 관리 경로는 클러스터의 Kubernetes API 서버만 노출합니다. EKS 클러스터는 비공개입니다. API 서버 엔드포인트에는 공개 접근이 없고 워커 노드에는 공개 IP 주소가 없습니다. [AWS의 연결](byoc-architecture-aws.md#connectivity)을 참고하세요.
    - **GCP**: GKE 클러스터의 DNS 기반 컨트롤 플레인 엔드포인트를 통해 연결하며, `container.clusters.connect`가 있는 Google 토큰이 필요하고 이어서 Kubernetes RBAC가 적용됩니다. 노드는 비공개입니다. [GKE와 컴퓨팅](byoc-architecture-gcp.md#gke-and-compute)을 참고하세요.
    - **Azure**: 공개 API 엔드포인트가 없는 비공개 AKS 클러스터에 Private Link를 통해 연결하며, Microsoft Entra ID와 Azure RBAC를 사용합니다. [Azure의 연결](byoc-architecture-azure.md#connectivity)을 참고하세요.

??? note "데이터 플레인이 미국 밖에 있으면 컨트롤 플레인은 어디에서 실행되나요?"

    데이터 플레인을 어디에 두든 컨트롤 플레인은 클라우드마다 하나의 리전에서 실행됩니다. AWS는 `us-east-2`, GCP는 `us-central1`, Azure는 `centralus`입니다. 미국 밖에 데이터 플레인을 프로비저닝하면 민감한 애플리케이션 데이터는 그 리전에 남고 컨트롤 플레인 메타데이터는 미국에 남습니다. [리전과 클라우드 제공자](byoc.md#regions-and-cloud-providers)를 참고하세요.

## 데이터 플레인과 워크스페이스

??? note "조직, 데이터 플레인, 워크스페이스는 어떤 관계인가요?"

    데이터 플레인은 조직에 속하고, 워크스페이스는 정확히 하나의 데이터 플레인에 속합니다. 데이터의 물리적 분리에는 데이터 플레인을, 데이터 플레인 안의 논리적 분리에는 워크스페이스를 사용하세요. [조직, 데이터 플레인, 워크스페이스](byoc-usage.md#organizations-data-planes-and-workspaces)를 참고하세요.

??? note "데이터 플레인을 둘 이상 실행할 수 있나요?"

    네. 한 조직은 같은 클라우드 제공자의 하나 이상의 클라우드 계정과 리전에 걸쳐 여러 데이터 플레인을 가질 수 있습니다.

    기본 한도는 조직당 데이터 플레인 5개입니다. 더 많이 배포하려면 LangChain 팀에 문의하세요.

??? note "한 조직에 클라우드 워크스페이스와 BYOC 워크스페이스를 함께 둘 수 있나요?"

    네. LangSmith 클라우드의 워크스페이스는 데이터 플레인이 아니라 LangChain이 관리하는 백엔드로 라우팅되므로 둘은 같은 조직에 공존할 수 있습니다. 따라서 같은 조직, 사용자, 역할, SSO 구성을 재사용하면서 AWS 클라우드 평가판에서 BYOC로 옮길 수도 있습니다.

## 운영

??? note "BYOC 배포에서 누가 무엇을 책임지나요?"

    LangChain은 컨트롤 플레인을 실행하고, 위임된 최소 권한 접근으로 데이터 플레인 인프라를 관리합니다. 고객은 클라우드 계정, 네트워크 연결, 데이터 플레인의 데이터, 계정 안의 보안 모니터링을 소유합니다.

    플랫폼과 인프라, 데이터와 보안, 운영과 지원에 걸친 전체 구분은 [BYOC 공동 책임 모델](byoc-shared-responsibility.md)을 참고하세요.

??? note "누가 LangSmith를 업그레이드하며 얼마나 자주 하나요?"

    LangChain이 LangSmith 버전 업그레이드와 Istio, KEDA 같은 지원 서비스를 관리합니다. AWS에서는 LangChain이 데이터 플레인의 LangSmith 버전을 매일 업그레이드합니다. 업그레이드는 롤링 방식이므로 서비스 전체의 다운타임은 없습니다. Kubernetes는 [Kubernetes 업그레이드는 어떻게 되나요?](#byoc-faq)를 참고하세요.

    릴리스 채널 지원이 곧 제공될 예정입니다. [AWS의 LangSmith 업그레이드](byoc-operations-aws.md#langsmith-upgrades)와 [Azure의 LangSmith 업그레이드](byoc-operations-azure.md#langsmith-upgrades)를 참고하세요.

??? note "Kubernetes 업그레이드는 어떻게 되나요?"

    AWS에서는 LangChain이 EKS 업그레이드를 담당하며, AWS 지원 종료일보다 앞서 데이터 플레인의 [유지 관리 기간](byoc-operations-aws.md#maintenance-window)에 선제적으로 수행합니다. 컨트롤 플레인 업그레이드는 서비스에 드러나지 않습니다. 노드 그룹 업그레이드는 새 노드를 먼저 만든 뒤 기존 노드를 없애는(make-before-break) 방식으로 노드를 하나씩 교체하므로, 파드가 다시 시작될 때 짧은 연결 재설정이 보일 수 있지만 데이터 손실은 없습니다. [AWS의 Kubernetes 클러스터 업그레이드](byoc-operations-aws.md#kubernetes-cluster-upgrades)를 참고하세요.

    Azure에서는 AKS가 유지 관리 기간에 Kubernetes 패치 버전과 노드 이미지 업데이트를 자동으로 적용합니다. [Azure의 Kubernetes 클러스터 업그레이드](byoc-operations-azure.md#kubernetes-cluster-upgrades)를 참고하세요.

    GCP에서는 GKE 클러스터가 `REGULAR` 릴리스 채널에서 실행되며 노드가 자동으로 업그레이드됩니다. [GKE와 컴퓨팅](byoc-architecture-gcp.md#gke-and-compute)을 참고하세요.

??? note "업그레이드하면 다운타임이 발생하나요?"

    아니요. 서비스는 수평 파드 오토스케일러가 크기를 정하는 여러 복제본으로 실행되며, 파드 중단 예산이 한 번에 사용할 수 없게 되는 복제본 수를 제한합니다. 따라서 롤링 업데이트나 노드 드레인 때문에 서비스가 필요한 용량 아래로 내려가지 않습니다.

    데이터베이스 재시작처럼 다운타임을 일으킬 수 있는 유지 관리는 데이터 플레인의 주간 유지 관리 기간에 이루어집니다.

    - **AWS**: LangSmith UI나 API로 기간을 설정합니다. [유지 관리 기간](byoc-operations-aws.md#maintenance-window)을 참고하세요.
    - **Azure**: API로 기간을 설정합니다. [Azure의 유지 관리 기간](byoc-operations-azure.md#maintenance-window)을 참고하세요.
    - **GCP**: API로 기간을 설정합니다. [데이터 플레인 설정 변경하기](byoc-onboarding-gcp.md#change-data-plane-settings)를 참고하세요.

??? note "누가 데이터 플레인을 모니터링하나요?"

    프로비저닝한 뒤에는 LangChain이 가동 시간 모니터링과 오류 복구, 스케일링, 업그레이드, 보안 패치를 포함해 데이터 플레인을 운영합니다. 배포가 고객 계정에서 실행되므로 이미 운영 중인 클라우드 제어 수단도 배포에 적용됩니다.

??? note "LangSmith BYOC에 자체 관측 가능성을 설정할 수 있나요?"

    네. LangSmith의 동작을 방해하지 않는 한 수집기와 에이전트 같은 관측 가능성 도구를 데이터 플레인의 Kubernetes 클러스터에 설치할 수 있습니다.

    LangSmith 서비스는 셀프 호스팅과 같은 방식으로 로그, 지표, 트레이스를 내보내므로 같은 구성을 적용할 수 있습니다. [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](export-backend.md)를 참고하세요.

??? note "고가용성과 재해 복구는 어떻게 처리되나요?"

    데이터 플레인은 기본적으로 고가용성으로 프로비저닝되어 단일 리전 안의 여러 가용 영역에 걸쳐 실행됩니다. 데이터베이스는 백업됩니다. [백업은 어떻게 처리되나요?](#byoc-faq)를 참고하세요.

    데이터 플레인은 여러 리전에 걸치지 않으므로, 리전 전체가 손실되면 복구는 이러한 백업에 의존합니다. [AWS의 고가용성](byoc-operations-aws.md#high-availability)과 [Azure의 고가용성](byoc-operations-azure.md#high-availability)을 참고하세요.

??? note "백업은 어떻게 처리되나요?"

    백업은 고객 계정에서 실행됩니다. AWS에서는 다음과 같습니다.

    - **RDS**: 매일 백업합니다.
    - **SmithDB**: S3의 객체 스토리지가 내구성 있는 트레이스 데이터를 보관합니다.
    - **ClickHouse**: 아직 ClickHouse를 실행하는 데이터 플레인에서는 매일 백업해 S3 버킷에 저장합니다.
    - **ElastiCache**: 데이터가 일시적이므로 백업하지 않습니다.

    GCP에서는 Cloud SQL이 자동 백업과 특정 시점 복구를 유지하고, Cloud Storage가 내구성 있는 트레이스 데이터를 보관합니다. [GCP의 스토리지](byoc-architecture-gcp.md#storage)를 참고하세요.

    Azure에서는 PostgreSQL 자동 백업을 7일 동안 보관하고, Blob 스토리지가 내구성 있는 트레이스 데이터를 보관합니다. Redis에는 영속성과 백업이 없습니다. [Azure의 보존](byoc-architecture-azure.md#retention)을 참고하세요.

??? note "컨트롤 플레인을 사용할 수 없으면 어떻게 되나요?"

    데이터 플레인은 컨트롤 플레인에서 받은 인증 및 구성 응답을 캐시합니다. 중단 중에는 이 캐시로 요청을 처리하므로, 트레이스 수집과 기존 API 키를 사용하는 API 또는 SDK 요청이 계속 동작합니다.

    제한 사항은 다음과 같습니다.

    - **API 키**: 키는 중단 전에 마지막으로 사용한 시점부터 24시간까지 동작합니다. 중단 중에 사용해도 이 시간은 연장되지 않습니다. 키나 토큰은 그 24시간 안이라도 자체 만료 시간이 되면 동작을 멈춥니다. 새 키는 거부됩니다.
    - **중단 시간**: 컨트롤 플레인 없이 24시간이 지나면 데이터 플레인이 요청 처리를 중단합니다.
    - **컨트롤 플레인 기능**: LangSmith UI와 사용자, 역할, 워크스페이스, API 키 변경을 사용할 수 없습니다.
    - **최근 변경 사항**: API 키 취소처럼 중단 직전에 이루어진 변경은 중단이 끝날 때까지 데이터 플레인에 도달하지 않을 수 있습니다.

??? note "LangChain은 BYOC 데이터 플레인에 대한 가동 시간 SLA를 제공하나요?"

    아니요. 데이터 플레인은 고객의 클라우드 계정에서 실행되므로, 가용성은 계정 자체, 데이터 플레인에 연결하기 위해 구성한 비공개 연결, 계정에 적용되는 서비스 할당량과 정책 등 고객이 제어하는 리소스에 달려 있습니다. LangChain은 단독으로 제어하지 않는 인프라에 대해 가동 시간 목표를 약속하지 않습니다.

    그래도 LangChain은 데이터 플레인의 가동 시간을 모니터링하고 오류를 복구하며, 스케일링하고, 업그레이드와 보안 패치를 적용합니다. [AWS](byoc-operations-aws.md)와 [Azure](byoc-operations-azure.md)의 BYOC 운영을 참고하세요.

## 비용

??? note "BYOC에서는 무엇에 비용을 내나요?"

    두 가지 별도 청구가 있습니다.

    - **인프라**: 데이터 플레인은 고객의 클라우드 계정에서 실행되므로, 고객이 인프라를 소유하고 클라우드 제공자 청구서로 비용을 냅니다.
    - **LangSmith**: 계약과 사용량에 따라 LangChain이 청구합니다.

    예상 인프라 비용은 [AWS](byoc-data-plane-cost-aws.md), [GCP](byoc-data-plane-cost-gcp.md), [Azure](byoc-data-plane-cost-azure.md)의 데이터 플레인 비용 추정치를 참고하세요.

    AWS에서는 LangChain이 AWS Marketplace와의 통합을 제공합니다. [AWS의 BYOC 청구](byoc-billing-aws.md)를 참고하세요.

## 기능과 마이그레이션

??? note "BYOC에서는 어떤 LangSmith 기능이 동작하나요?"

    현재 지원되는 기능 목록은 [사용 가능한 기능](byoc.md#available-features)을 참고하세요.

??? note "기존 LangSmith 인스턴스를 BYOC로 마이그레이션할 수 있나요?"

    네. 사용자, 역할, 데이터셋, 실험, 프롬프트, 주석 대기열 구성, 자동화 규칙, 대시보드, Fleet 리소스를 복사할 수 있습니다. 트레이스 마이그레이션은 AWS에서만 사용할 수 있습니다. 진행하려면 LangChain 팀에 문의하세요. [BYOC로 마이그레이션하기](byoc-migration.md)를 참고하세요.

## 함께 보기

- [BYOC 개요](byoc.md)
- [BYOC를 선택하는 이유](byoc-why.md)
- [AWS](byoc-architecture-aws.md), [GCP](byoc-architecture-gcp.md), [Azure](byoc-architecture-azure.md)의 BYOC 아키텍처
