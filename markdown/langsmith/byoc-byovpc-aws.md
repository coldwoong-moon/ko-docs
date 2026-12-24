<!-- 원문: https://docs.langchain.com/langsmith/byoc-byovpc-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# AWS에서 자체 VPC 사용하기

LangSmith BYOC용 고객 관리형 VPC를 만들고, 권한이 축소된 IAM 역할을 구성하고, VPC ID와 서브넷 ID를 제공합니다.

자체 VPC 사용(BYOVPC)은 직접 만들고 관리하는 기존 VPC에 LangSmith BYOC 데이터 플레인을 배포합니다. 네트워크 구성은 고객이 제어하고, EKS 클러스터, 데이터베이스, 스토리지, 기타 워크로드 리소스는 LangChain이 프로비저닝하고 운영합니다. LangChain이 프로비저닝하는 VPC를 사용하려면 표준 [BYOC 온보딩 가이드](byoc-onboarding-aws.md)를 따르세요.

고객이 소유하는 항목은 다음과 같습니다.

- VPC
- 서브넷
- 라우팅
- 게이트웨이
- VPC 엔드포인트
- 흐름 로그
- 이그레스 제어

LangChain은 워크로드 보안 그룹, 데이터 플레인의 EKS API에 접근하기 위한 PrivateLink 엔드포인트 서비스, 그리고 VPC 안의 다른 LangSmith 인프라(데이터베이스 등)를 관리하는 데 필요한 권한을 유지합니다.

## 시작하기 전에

[BYOC 사전 요구 사항](byoc-onboarding-aws.md#before-you-start)을 완료하고 조직에 BYOC를 활성화합니다. VPC는 다음 조건으로 만듭니다.

- 교차 계정 IAM 역할과 같은 AWS 계정에 만들고,
- 데이터 플레인을 배포할 리전에 만듭니다.

## 네트워크 요구 사항 충족하기

LangSmith는 참조 모듈로 만든 VPC를 포함해 VPC를 제공받으면 다음 요구 사항을 확인합니다.

### VPC와 서브넷 구성하기

- **소유권과 리전**: VPC와 제공하는 모든 서브넷은 IAM 역할이 있는 AWS 계정에 속하고, 요청한 리전에 있으며, `available` 상태여야 합니다.
- **VPC 구성**: 기본 인스턴스 테넌시와 `/16`부터 `/18`까지의 기본 RFC 1918 IPv4 CIDR을 사용합니다. DNS 지원과 DNS 호스트 이름을 모두 활성화합니다.
- **가용 영역**: 표준 리전 가용 영역 2개 또는 3개 각각에 애플리케이션 서브넷과 데이터베이스 서브넷을 정확히 하나씩 제공합니다. 공개 서브넷을 제공한다면 같은 영역마다 하나씩 제공합니다.
- **서브넷 범위**: 모든 서브넷은 VPC의 기본 CIDR 안에 있는 비공개 IPv4 CIDR을 가져야 합니다. 제공하는 서브넷의 CIDR은 서로 겹치면 안 됩니다.
- **서브넷 ID와 태그**: 각 서브넷 ID는 모든 계층에서 고유해야 합니다.

| 서브넷 계층 | 최소 서브넷 크기 | 서브넷당 사용 가능한 최소 IPv4 주소 수 |
|-------------|---------------------|--------------------------------------------|
| 비공개 애플리케이션 | `/20` 이상 | 256 |
| 비공개 데이터베이스 | `/26` 이상 | 16 |
| 공개(제공하는 경우) | `/26` 이상 | 16 |

서브넷이 클수록 접두사 길이는 짧습니다. 서브넷 크기와 사용 가능한 주소 수가 모두 요구 사항을 충족해야 합니다.

### 경로 구성하기

VPC에는 기본 라우팅 테이블이 있어야 합니다. 검증에는 각 서브넷의 명시적 라우팅 테이블 연결을 사용하고, 명시적 연결이 없으면 기본 라우팅 테이블을 사용합니다.

- **비공개 애플리케이션 서브넷**: 각 서브넷에는 NAT 게이트웨이나 전송 게이트웨이처럼 고객이 관리하는 이그레스로 가는 활성 IPv4 기본 경로(`0.0.0.0/0`)가 있어야 합니다. 인터넷 게이트웨이로 직접 가는 경로는 이 요구 사항을 충족하지 않습니다.
- **공개 서브넷**: 제공하는 각 공개 서브넷에는 VPC에 연결된 인터넷 게이트웨이로 가는 활성 IPv4 기본 경로가 있어야 합니다.
- **데이터베이스 서브넷**: 참조 모듈은 기본 이그레스 경로 없이 이 서브넷을 격리된 상태로 둡니다.

### 네트워크 ACL 구성하기

제공하는 각 서브넷에는 아래 트래픽을 허용하는 네트워크 ACL이 연결되어 있어야 합니다. 검증은 거부 규칙을 포함해 규칙을 우선순위 순서로 평가합니다.

| 서브넷 계층 | 방향 | 프로토콜과 포트 | 소스 또는 대상 |
|-------------|-----------|--------------------|-----------------------|
| 제공하는 모든 서브넷 | 인바운드와 아웃바운드 | TCP와 UDP, 포트 1–65535 | VPC 기본 CIDR |
| 비공개 애플리케이션 | 아웃바운드 | TCP 443 | `0.0.0.0/0` |
| 비공개 애플리케이션 | 인바운드 | 반환 트래픽용 TCP 1024–65535 | `0.0.0.0/0` |
| 공개 | 인바운드 | TCP 443 | `0.0.0.0/0` |
| 공개 | 아웃바운드 | 반환 트래픽용 TCP 1024–65535 | `0.0.0.0/0` |

이것은 네트워크 ACL 요구 사항입니다. 워크로드 보안 그룹과 고객의 이그레스 제어도 어떤 연결이 성공하는지를 결정합니다.

## Terraform으로 VPC 만들기

!!! note

    Terraform 모듈 사용은 선택 사항입니다. 자체 도구로 VPC를 만들고 [네트워크 요구 사항](#meet-the-network-requirements)을 충족하기 위한 참고 자료로 모듈을 사용할 수 있습니다.

[`byovpc` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byovpc)은 LangSmith 데이터 플레인 요구 사항에 맞는 네트워크를 만듭니다. 이 모듈로 VPC를 만들거나, 기존 VPC를 [네트워크 요구 사항](#meet-the-network-requirements)에 맞게 구성하세요.

VPC를 만들려면 다음을 수행합니다.

1. 대상 계정과 [지원되는 리전](byoc.md#regions-and-cloud-providers)에 맞게 AWS 프로바이더를 구성합니다.
2. Terraform 구성에 모듈을 추가합니다. 피어링할 계획이 있는 네트워크와 겹치지 않는 비공개 CIDR 범위를 선택합니다.
3. Terraform을 초기화하고 계획을 검토한 다음 계정에 적용합니다.

다음 구성은 모듈의 기본 서브넷 배치를 사용하고 AWS 서비스 엔드포인트, 컨트롤 플레인 PrivateLink, 흐름 로그를 활성화합니다.

```hcl
provider "aws" {
  region = "us-west-2"
}

module "langsmith_byovpc" {
  source = "github.com/langchain-ai/terraform//modules/byoc/aws/byovpc?ref=main"

  name           = "langsmith-production"
  vpc_cidr_block = "10.0.0.0/16"

  enable_vpc_endpoints             = true
  enable_control_plane_privatelink = true
  enable_vpc_flow_logs             = true
}

output "langsmith_network_config" {
  value = module.langsmith_byovpc.langsmith_network_config
}
```

`langsmith_network_config` 출력에는 데이터 플레인을 만들 때 제공할 VPC ID와 서브넷 ID가 들어 있습니다.

### 연결 구성하기

VPC 모듈에서는 다음을 구성할 수 있습니다.

- AWS 서비스 엔드포인트.
- 컨트롤 플레인 PrivateLink와 비공개 DNS.
- VPC 흐름 로그.
- 인터넷 연결 로드 밸런서를 위한 공개 서브넷.
- NAT 게이트웨이와 인터넷 게이트웨이, 또는 고객이 관리하는 중앙 집중식 이그레스.

구성 옵션과 요구 사항은 [`byovpc` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byovpc)을 참고하세요.

## 권한이 축소된 IAM 역할 만들기

[`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)은 LangChain이 데이터 플레인을 관리하기 위해 맡는(assume) 교차 계정 역할을 만듭니다.

역할을 만들려면 다음을 수행합니다.

1. **Settings > Data Planes**에서 **Data Planes** 헤더 옆의 버튼으로 외부 ID를 복사합니다. 이를 `external_id`로 전달합니다. 역할의 신뢰 정책은 `ExternalId` 조건에 이 값을 사용해야 합니다.
2. `allow_vpc_creation_permissions = false`를 설정하고 `vpc_ids` 입력에 VPC ID를 제공합니다.
3. 인터넷 연결 로드 밸런서가 필요하면 `allow_public_ingress = true`를 설정합니다. 필요하지 않으면 비활성화된 상태로 둡니다.
4. 역할 모듈을 검토하고 적용한 다음, 데이터 플레인을 만들 때 쓰도록 `crossplane_role_arn` 출력을 보관합니다.

VPC 생성 권한을 비활성화하면 역할은 기본 VPC, 서브넷, 인터넷 게이트웨이와 NAT 게이트웨이, 탄력적 IP, 라우팅 테이블과 경로, 고객 측 VPC 엔드포인트, VPC 흐름 로그를 만들거나 관리할 수 없습니다. 태그가 지정된 보안 그룹, VPC 엔드포인트 서비스, Karpenter에 필요한 권한을 포함한 워크로드 네트워킹 권한은 유지합니다. 보안 그룹 생성은 `vpc_ids`에 있는 VPC ID로 제한됩니다.

## VPC ID와 서브넷 ID 제공하기

데이터 플레인을 만들 때 [온보딩](byoc-onboarding-aws.md)의 이름, AWS 리전, IAM 역할 ARN과 함께 다음 네트워크 값을 제공합니다.

| 값 | Terraform 모듈 출력 | 데이터 플레인 생성 필드 |
|-------|-------------------------|---------------------------|
| VPC ID | `vpc_id` | `byovpc_id` |
| 비공개 애플리케이션 서브넷 ID | `private_app_subnet_ids` | `byovpc_private_app_subnet_ids` |
| 비공개 데이터베이스 서브넷 ID | `private_db_subnet_ids` | `byovpc_private_db_subnet_ids` |
| 공개 서브넷 ID(공개 로드 밸런서에 필요) | `public_subnet_ids` | `byovpc_public_subnet_ids` |

LangSmith는 프로비저닝 전에 네트워크를 검증합니다. 보고된 네트워크 오류나 IAM 권한 오류를 고친 다음 요청을 다시 제출하세요. 검증은 AWS 구성을 확인합니다. 사용자 지정 라우팅, DNS, 엔드포인트 정책, 이그레스 필터를 거치는 연결이 실제로 동작하게 하는 책임은 고객에게 있습니다.

생성한 뒤에는 [프로비저닝과 비공개 연결(4단계)](byoc-onboarding-aws.md)을 계속 진행하세요.

## 네트워크 유지 관리하기

데이터 플레인의 전체 수명 동안 고객 관리형 네트워크를 사용할 수 있는 상태로 유지하세요. 경로, 게이트웨이, 엔드포인트, DNS, 네트워크 ACL, 흐름 로그의 변경은 고객이 관리합니다.

VPC, 가용 영역, 비공개 서브넷 구성은 생성한 뒤에 바꿀 수 없습니다. 데이터 플레인을 LangChain 관리형 VPC와 BYOVPC 사이에서 전환할 수 없습니다.

데이터 플레인을 삭제하면 LangChain이 관리하는 리소스가 제거됩니다. VPC와 다른 고객 관리형 네트워크 리소스는 고객의 통제 아래 남으며, 데이터 플레인이 프로비저닝 해제된 뒤 따로 정리해야 합니다.

## 함께 보기

- [BYOC 온보딩](byoc-onboarding-aws.md)
- [BYOC 아키텍처](byoc-architecture-aws.md)
- [BYOC 공동 책임 모델](byoc-shared-responsibility.md)
- [BYOC FAQ](byoc-faq.md)
