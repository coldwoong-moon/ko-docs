<!-- 원문: https://docs.langchain.com/langsmith/byoc-operations-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS의 BYOC 운영

LangChain이 LangSmith BYOC 데이터 플레인을 운영하는 방식, 고객이 자신의 AWS 계정에서 관리하는 운영, 비상 접근(break-glass)이 동작하는 방식을 설명합니다.

LangChain은 프로비저닝 이후 업그레이드, 스케일링, 모니터링, 보안 패치를 포함해 데이터 플레인을 운영합니다. 대부분의 유지 관리는 중단을 일으키지 않으며 고객이 할 일은 없습니다.

운영은 세 가지로 나뉩니다.

- **[LangChain이 관리하는 운영](#langchain-managed-operations)**: LangChain이 대신 수행하는 스케일링, 업그레이드, 유지 관리입니다.
- **[고객이 관리하는 운영](#customer-managed-operations)**: 직접 구성하는 데이터 플레인 설정, 관측 가능성, 교차 계정 접근, 감사입니다.
- **[비상 접근](#break-glass-access)**: 문제 해결에 필요할 때 고객이 LangChain 엔지니어에게 부여하는 임시 접근 권한입니다.

## LangChain이 관리하는 운영

LangChain은 모든 데이터 플레인에서 다음 운영을 수행하며, 고객이 할 일은 없습니다. 고가용성이나 인스턴스 크기 같은 일부 기본값을 바꾸려면 LangChain 팀에 문의하세요.

### 오토스케일링

LangChain은 부하 변화에 따라 데이터 플레인을 스케일링하므로 크기를 정하거나 튜닝할 필요가 없습니다.

- **상태가 없는 LangSmith 서비스**: 수평 파드 오토스케일러가 수평으로 스케일링하며, Karpenter가 파드 수요 변화에 따라 노드 용량을 프로비저닝하고 제거합니다.
- **데이터베이스**: LangChain이 RDS와 ElastiCache의 크기를 정하고 스케일링합니다.

### 고가용성

데이터 플레인은 기본적으로 고가용성으로 프로비저닝됩니다. 배포는 리전의 여러 가용 영역에 걸쳐 있으며, RDS와 ElastiCache는 자동 장애 조치를 갖춘 Multi-AZ로 실행됩니다.

!!! note

    고가용성 없이 데이터 플레인을 실행하려면 LangChain 팀에 문의하세요.

### 인스턴스 크기

데이터 플레인은 데이터베이스와 노드 그룹의 기본 인스턴스 크기로 프로비저닝됩니다. 더 작은 인스턴스에서 데이터 플레인을 실행하려면 LangChain 팀에 문의하세요.

### LangSmith 업그레이드

LangChain은 데이터 플레인의 LangSmith 버전을 매일 업그레이드합니다. 업그레이드는 복제본 단위로 순차적으로 이루어지므로 서비스 전체의 다운타임은 없습니다.

두 가지 메커니즘이 다운타임 없는 업그레이드를 유지합니다.

- **수평 파드 오토스케일링**: LangSmith 서비스는 수평 파드 오토스케일러가 크기를 정하는 여러 복제본을 실행하므로, 나머지 복제본이 트래픽을 계속 처리하는 동안 파드가 몇 개씩 교체됩니다.
- **파드 중단 예산**: 파드 중단 예산은 한 서비스에서 동시에 사용할 수 없게 되는 복제본 수에 상한을 두므로, 순차 업데이트나 노드 드레인 때문에 서비스가 가용성 유지에 필요한 용량 아래로 내려가지 않습니다.

### 지원 서비스 업그레이드

Istio와 KEDA 같은 백그라운드 서비스는 정기적으로 업그레이드됩니다. 아직 ClickHouse를 실행하는 데이터 플레인은 ClickHouse 오퍼레이터 업그레이드도 받습니다. 이러한 업그레이드는 영향이 적으며 서비스 중단은 예상되지 않습니다.

### Kubernetes 클러스터 업그레이드

데이터 플레인을 호스팅하는 EKS 클러스터는 보안, 호환성, 새 기능 이용을 위해 주기적으로 업그레이드해야 합니다. LangChain은 AWS 지원 종료일에 앞서 데이터 플레인의 [유지 관리 기간](#maintenance-window)에 이러한 업그레이드를 선제적으로 수행합니다.

클러스터 업그레이드는 두 가지 유형으로 나뉩니다.

- **컨트롤 플레인 업그레이드**: Kubernetes API 서버와 AWS가 함께 관리하는 구성 요소를 다룹니다. 워크로드에는 드러나지 않으며 파드를 다시 시작하지 않습니다.
- **노드 그룹 업그레이드**: 새 것을 먼저 만들고 옛 것을 없애는 방식(make-before-break)으로 노드를 하나씩 교체합니다. 업데이트된 버전으로 새 노드를 프로비저닝하고, 파드를 옮기고, 이전이 끝나면 이전 노드를 종료합니다. 드레인에는 파드 중단 예산이 적용되므로 각 서비스는 계속 사용할 수 있지만, 개별 파드가 다시 시작될 때 잠깐 연결이 재설정될 수 있습니다. 데이터는 손실되지 않습니다.

## 고객이 관리하는 운영

다음 운영은 LangSmith UI와 API로, 또는 자신의 AWS 계정에서 고객이 직접 구성합니다.

### 데이터 플레인 설정

데이터 플레인의 설정을 편집하려면 다음을 수행합니다.

1. **Settings > Data Planes**로 이동합니다.
2. 데이터 플레인을 찾아 **Settings**를 선택합니다.
3. 바꾸려는 설정의 탭을 열고 변경한 다음 저장합니다.

[데이터 플레인 설정 업데이트](https://docs.langchain.com/langsmith/smith-api/data_planes/update-data-plane-settings) 엔드포인트를 사용할 수도 있습니다.

#### 유지 관리 기간

유지 관리 기간은 LangChain이 EKS 버전 업그레이드와 RDS 데이터베이스 업그레이드 같은 작업을 데이터 플레인에서 실행하는 시간입니다. RDS나 ElastiCache 재시작처럼 다운타임을 일으킬 수 있는 유지 관리는 모두 이 기간에 이루어집니다.

- 기간은 일주일에 한 번, 2시간입니다. 모든 시간은 UTC 기준입니다.
- **Maintenance** 탭에서 요일과 시작 시간을 선택합니다.
- 기본값은 일요일 07:00–09:00 UTC(`sun:07:00-sun:09:00`)입니다.

#### TTL 보존

데이터 플레인의 TTL 설정은 트레이스의 기본 보존 기간을 정합니다. 이 값은 한도가 아니라 기본값입니다. [확장 기간](usage-and-billing.md#retention-periods) 중 하나를 선택한 워크스페이스는 그 기간이 데이터 플레인의 장기 TTL보다 길더라도 그 기간을 유지합니다. Blob 버킷에는 보존 기간마다 S3 수명 주기 규칙이 있으므로 트레이스 페이로드는 트레이스와 같은 일정으로 삭제됩니다.

**TTL retention** 탭에서 TTL 보존을 구성합니다.

- **Enable TTL retention**: 기본적으로 켜져 있습니다.
- **Short-lived TTL (days)**: 기본 트레이스의 기본 보존 기간입니다. 기본값은 14일입니다.
- **Long-lived TTL (days)**: 확장 트레이스의 기본 보존 기간입니다. 기본값은 400일입니다. 단기 TTL보다 크거나 같아야 합니다.

각 값은 0보다 큰 정수여야 합니다. API에서는 `ttl.short_days`와 `ttl.long_days`를 보냅니다.

#### 인그레스 허용 목록

**Ingress** 탭에서 로드 밸런서가 받는 소스 IP 범위를 제한할 수 있습니다. IPv4 CIDR 범위를 최대 50개까지 추가합니다. 그러면 로드 밸런서는 그 범위에서 오는 포트 443 트래픽만 받습니다.

- **빈 목록**: 로드 밸런서가 모든 소스를 허용합니다.
- **비공개 로드 밸런서**: 데이터 플레인 VPC CIDR은 항상 허용됩니다.

!!! warning

    - API로 업데이트하면 목록 전체가 교체됩니다. 유지하려는 범위를 모두 포함하세요. 그러지 않으면 로드 밸런서가 빠진 범위의 트래픽을 더 이상 받지 않습니다.
    - AWS에서 로드 밸런서 보안 그룹을 직접 편집하지 마세요. LangSmith는 정기적으로 데이터 플레인을 조정하며, 관리 리소스에 대한 수동 변경을 되돌립니다.

### 관측 가능성

LangSmith 워크로드를 방해하지 않는 한 Datadog 에이전트나 OpenTelemetry 수집기 같은 관측 가능성 도구와 자체 보안 모니터링 에이전트를 클러스터에 배포할 수 있습니다.

LangSmith 서비스는 셀프 호스팅과 같은 방식으로 로그, 지표, 트레이스를 내보내므로 같은 구성을 적용할 수 있습니다. [LangSmith 텔레메트리를 관측 가능성 백엔드로 내보내기](export-backend.md)를 참고하세요.

### 교차 계정 접근

비공개 BYOC 데이터 플레인은 데이터 플레인 VPC 안에서 로드 밸런서를 노출합니다. 다른 AWS 계정의 애플리케이션은 명시적인 교차 계정 네트워크 경로 없이는 연결할 수 없습니다.

소비자 네트워크와 데이터 플레인 VPC 사이의 비공개 네트워크 경로라면 무엇이든 동작합니다. LangChain은 특정 방법을 요구하지 않습니다. 일반적인 옵션은 다음과 같습니다.

- AWS PrivateLink
- VPC 피어링
- 전송 게이트웨이
- VPN

!!! note

    LangChain은 LangChain 컨트롤 플레인과 데이터 플레인 사이의 트래픽을 전달하는 [두 개의 PrivateLink 연결](byoc-architecture-aws.md#connectivity)을 프로비저닝합니다. 고객의 네트워크에서 오는 애플리케이션 트래픽을 위한 LangChain 관리형 엔드포인트 서비스나 네트워크 경로는 없습니다. 그 경로는 고객이 직접 만들고 관리합니다.

아래 단계는 LangChain이 VPC를 만들든 고객이 직접 제공하든 적용됩니다. VPC 자체(서브넷, 라우팅, 게이트웨이, 엔드포인트)를 관리하려면 대신 [AWS에서 자체 VPC 사용하기](byoc-byovpc-aws.md)를 이용하세요.

#### 소비자 소스 범위 허용하기

[로드 밸런서의 소스 IP 범위를 제한](#ingress-allowlist)한다면 각 소비자 네트워크의 CIDR 범위를 그 목록에 추가하세요. 비공개 로드 밸런서는 데이터 플레인 VPC CIDR을 항상 허용하지만 소비자 범위는 그렇지 않습니다. 추가하지 않으면 로드 밸런서가 소비자 트래픽을 버립니다.

#### AWS PrivateLink로 연결하기

PrivateLink에는 기본 NLB 인그레스가 필요합니다. [Application Load Balancer](byoc-shared-responsibility.md#platform-and-infrastructure)를 사용하는 데이터 플레인은 VPC 엔드포인트 서비스의 기반이 될 수 없습니다.

데이터 플레인 계정에 엔드포인트 서비스를 만들려면 다음을 수행합니다.

1. 데이터 플레인 인그레스의 Network Load Balancer(NLB)를 찾습니다. 데이터 플레인 계정과 리전의 AWS EC2 콘솔에서 **Load Balancers** 아래에 있습니다. 이름은 `-sm-istio`로 끝납니다.
2. 그 NLB를 기반으로 하는 **VPC 엔드포인트 서비스**를 만듭니다. 보안 정책에 따라 수락 모드를 **자동** 또는 **수동**으로 설정합니다.
3. 서비스에 대한 인터페이스 엔드포인트를 만들 수 있는 **주체**로 각 소비자 AWS 계정을 추가합니다.
4. 엔드포인트 서비스 이름(예: `com.amazonaws.vpce.us-east-1.vpce-svc-xxxxxxxxxxxxxxxxx`)을 기록해 둡니다.

!!! warning

    NLB 자체는 수정하지 마세요. LangSmith는 정기적으로 데이터 플레인을 조정하며, 관리 리소스에 대한 수동 변경을 되돌립니다. 인그레스 모드나 서브넷이 바뀌면 LangChain이 NLB 업데이트를 고객과 조율합니다.

각 소비자 계정을 연결하려면 다음을 수행합니다.

1. 애플리케이션이 실행되는 VPC에 이전 단계의 엔드포인트 서비스 이름에 대한 **VPC 인터페이스 엔드포인트**를 만듭니다.
2. **Settings > Data Planes**에 표시된 API URL에서 데이터 플레인 호스트 이름을 찾습니다.
3. 그 호스트 이름에 대한 **비공개 Route 53 호스팅 영역**을 만들고 소비자 VPC와 연결합니다.
4. 그 호스팅 영역에 호스트 이름이 인터페이스 엔드포인트의 DNS 이름을 가리키는 별칭 레코드나 CNAME 레코드를 추가합니다.

애플리케이션은 표준 데이터 플레인 API URL을 변경 없이 사용합니다. DNS가 이를 소비자 VPC의 인터페이스 엔드포인트로 확인합니다.

#### VPC 피어링, 전송 게이트웨이, VPN으로 연결하기

소비자 VPC를 데이터 플레인 VPC와 피어링하려면 다음을 수행합니다.

1. 데이터 플레인 계정에서 데이터 플레인 VPC에서 소비자 VPC로 가는 피어링 연결 요청을 만듭니다.
2. 소비자 계정에서 요청을 수락합니다.
3. 서로의 CIDR 범위로 가는 트래픽이 피어링 연결을 지나도록 두 VPC에 경로를 추가합니다.
4. 피어링된 범위를 허용해야 하는 네트워크 ACL이나 보안 그룹을 업데이트합니다.

전송 게이트웨이를 사용하려면 두 VPC를 공유 전송 게이트웨이에 연결하고 각 VPC가 서로 연결할 수 있도록 라우팅 테이블을 구성합니다.

VPN을 사용하려면 데이터 플레인 VPC나 그 VPC에 연결된 전송 게이트웨이에 VPN을 연결하고, 소비자 네트워크가 데이터 플레인 VPC CIDR 범위에 연결할 수 있도록 경로를 추가합니다.

이 옵션들은 트래픽을 라우팅하지만 DNS는 전달하지 않습니다. 데이터 플레인 호스트 이름은 데이터 플레인 VPC 안에서만 확인됩니다. 각 소비자 VPC에 DNS를 구성하려면 다음을 수행합니다.

1. 데이터 플레인 호스트 이름에 대한 비공개 Route 53 호스팅 영역을 만듭니다.
2. 호스팅 영역을 소비자 VPC와 연결합니다.
3. 호스트 이름이 데이터 플레인 로드 밸런서의 DNS 이름을 가리키는 별칭 레코드나 CNAME 레코드를 추가합니다.

AWS 밖의 소비자 네트워크에서는 데이터 플레인 호스트 이름에 대한 DNS 쿼리를 데이터 플레인 VPC의 Route 53 Resolver 인바운드 엔드포인트로 전달하세요.

### 감사

- **LangSmith 감사 로그**: 데이터 플레인 리소스에 대한 작업은 데이터 플레인에 기록되며 데이터 플레인 엔드포인트에서 접근할 수 있습니다. 사용자 생성 같은 컨트롤 플레인 작업은 컨트롤 플레인에서 감사됩니다. 둘 다에 접근하는 방법은 [감사 로그](https://docs.langchain.com/langsmith/audit-logs)를 참고하세요.
- **EKS 감사 로그**: 고객 계정의 CloudWatch로 전송되므로 실행된 명령을 모니터링할 수 있습니다.
- **VPC 흐름 로그**: 고객 계정의 S3 버킷에 기록됩니다. [BYOVPC](byoc-byovpc-aws.md)에서는 VPC 흐름 로그를 직접 구성합니다.

이러한 로그에 대한 알림 설정은 고객의 책임입니다.

## 비상 접근

LangChain 팀은 고객의 데이터에 대한 상시 접근 권한이 없으며 데이터 플레인의 인프라만 관리할 수 있습니다. 문제 해결에 데이터 접근이 필요하면 두 가지 방법이 있습니다.

- **고객이 쿼리 실행**: 고객이 직접 쿼리를 실행합니다. 그런 다음 출력을 검증하고 민감한 내용을 제거해 LangChain과 공유합니다.
- **비상 접근**: 작업을 수행할 특정 LangChain 엔지니어에게 임시 접근 권한을 부여합니다. 그 권한은 언제든지 철회할 수 있습니다.

### 접근 권한 부여하기

비상 접근은 [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)이 고객의 계정에 만드는 `LangSmithBYOCBreakGlass` IAM 역할을 사용합니다. 역할의 신뢰 정책은 기본적으로 `Effect: Deny`입니다.

이 역할은 IAM 계층에서 `eks:DescribeCluster` 권한만 갖습니다. Kubernetes 수준의 접근은 고객이 각 대상 클러스터와 리전에서 비상 접근 역할에 대해 만드는 EKS 액세스 항목으로 따로 제어합니다. 세 가지 접근 수준을 사용할 수 있습니다.

| 수준 | EKS 액세스 정책 또는 그룹 | 용도 |
| ----- | ------------------------- | --- |
| 읽기 전용 | `AmazonEKSAdminViewPolicy` | 변경 없이 클러스터 상태 살펴보기 |
| 클러스터 관리 | `langsmith-cluster-management` Kubernetes 그룹 | 인시던트 중에 LangSmith 워크로드 관리 |
| 전체 클러스터 관리자 | `AmazonEKSClusterAdminPolicy` | 심각한 인시던트나 데이터 접근을 위한 최후의 수단 |

LangChain 엔지니어에게 접근 권한이 필요하면 다음을 고객에게 보냅니다.

- 엔지니어의 AWS IAM Identity Center 사용자 ID.
- 엔지니어의 LangChain 이메일 주소.
- 요청하는 접근 수준.
- 대상 클러스터 이름과 AWS 리전.

접근 권한을 부여하려면 다음을 수행합니다.

1. `langsmith-byoc-role` 모듈에서 다음 입력을 설정하고 적용합니다.

    ```hcl
    allow_break_glass_access = true

    break_glass_identitystore_user_ids = [
      "<langchain-identity-store-user-id>",
    ]

    break_glass_source_identities = [
      "<langchain-engineer-email>",
    ]
    ```

    Identity Store 사용자 ID는 지정한 엔지니어의 자격 증명만 역할을 맡을 수 있게 합니다. 소스 ID 이메일은 CloudTrail 감사 기록을 읽기 쉽게 합니다.

1. 모듈의 `break_glass_role_arn` 출력을 LangChain 엔지니어와 공유합니다.

1. 대상 클러스터의 값을 설정합니다.

    ```bash
    export ROLE_ARN="arn:aws:iam::<customer-account-id>:role/LangSmithBYOCBreakGlass"
    export CLUSTER="<deployment>-smith-eks"
    export REGION="<cluster-region>"
    ```

1. 요청받은 접근 수준에 맞는 EKS 액세스 항목을 만듭니다. 클러스터마다 주체당 액세스 항목을 하나만 만드세요.

    === "Read-only"

        ```bash
        aws eks create-access-entry \
          --region "$REGION" \
          --cluster-name "$CLUSTER" \
          --principal-arn "$ROLE_ARN" \
          --type STANDARD

        aws eks associate-access-policy \
          --region "$REGION" \
          --cluster-name "$CLUSTER" \
          --principal-arn "$ROLE_ARN" \
          --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSAdminViewPolicy \
          --access-scope type=cluster
        ```

    === "Cluster management"

        ```bash
        aws eks create-access-entry \
          --region "$REGION" \
          --cluster-name "$CLUSTER" \
          --principal-arn "$ROLE_ARN" \
          --type STANDARD \
          --kubernetes-groups langsmith-cluster-management
        ```

    === "Full cluster admin"

        ```bash
        aws eks create-access-entry \
          --region "$REGION" \
          --cluster-name "$CLUSTER" \
          --principal-arn "$ROLE_ARN" \
          --type STANDARD

        aws eks associate-access-policy \
          --region "$REGION" \
          --cluster-name "$CLUSTER" \
          --principal-arn "$ROLE_ARN" \
          --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy \
          --access-scope type=cluster
        ```

문제에 맞는 가장 낮은 수준을 부여하세요. 활동은 고객 계정의 CloudTrail과 CloudWatch의 EKS 감사 로그에 나타납니다.

### 접근 권한 철회하기

엔지니어에게 더 이상 필요하지 않으면 바로 접근 권한을 철회하세요. 단계를 순서대로 따르세요. 먼저 신뢰를 비활성화해야 활성 세션을 철회한 뒤 엔지니어가 새 세션을 시작하지 못합니다.

접근 권한을 철회하려면 다음을 수행합니다.

1. `allow_break_glass_access = false`를 설정하고 Identity Store 사용자 ID와 소스 ID를 제거한 다음 적용합니다.

    ```hcl
    allow_break_glass_access = false

    break_glass_identitystore_user_ids = []
    break_glass_source_identities      = []
    ```

    그러면 `LangSmithBYOCBreakGlass` 역할에 대한 새 `sts:AssumeRole` 호출이 차단됩니다.

1. 액세스 항목을 만든 각 클러스터에서 EKS 액세스 항목을 삭제합니다.

    ```bash
    aws eks delete-access-entry \
      --region "$REGION" \
      --cluster-name "$CLUSTER" \
      --principal-arn "$ROLE_ARN"
    ```

1. IAM 콘솔에서 **Roles** > **LangSmithBYOCBreakGlass** > **Revoke sessions**로 이동한 다음 **Revoke active sessions**를 선택합니다. 기존 세션은 만료될 때까지 유효하므로 세션을 철회해야 접근이 즉시 차단됩니다.

## 함께 보기

- [BYOC 아키텍처](byoc-architecture-aws.md)
- [AWS의 BYOC 온보딩](byoc-onboarding-aws.md)
- [AWS에서 자체 VPC 사용하기](byoc-byovpc-aws.md)
- [BYOC 사용하기](byoc-usage.md)
