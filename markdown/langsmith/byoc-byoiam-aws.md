<!-- 원문: https://docs.langchain.com/langsmith/byoc-byoiam-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 자체 IAM 역할 사용하기(AWS)

LangSmith BYOC용 고객 관리형 IAM 역할을 만들고, 프로비저닝 역할에서 IAM 관리 권한을 제거하고, 기존 역할로 배포합니다.

자체 IAM 사용(BYOIAM)을 이용하면 LangSmith BYOC 데이터 플레인이 사용하는 AWS IAM 리소스를 직접 만들고 관리할 수 있습니다. 역할, 정책, 권한 경계는 고객이 제어하고, LangChain은 그 리소스를 사용해 데이터 플레인을 프로비저닝하고 운영합니다.

LangChain이 IAM 리소스를 관리하게 하려면 표준 [BYOC 온보딩 가이드](byoc-onboarding-aws.md)를 따르세요.

## 시작하기 전에

[BYOC 사전 요구 사항](byoc-onboarding-aws.md#before-you-start)을 완료해 BYOC가 활성화된 LangSmith 조직을 준비하세요.

## IAM 리소스 만들기

[`byoiam` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byoiam)은 공유 데이터 플레인 역할, 정책, Karpenter 인스턴스 프로필을 만듭니다. 이 역할을 사용하는 모든 리전과 데이터 플레인에 대해 AWS 계정마다 한 번 적용합니다.

IAM 리소스를 만들려면 다음을 수행합니다.

1. 데이터 플레인을 배포할 계정에 맞게 AWS 프로바이더를 구성합니다.
2. Terraform 구성에 모듈을 추가합니다. `regions`를 역할이 동작해야 하는 [지원되는 AWS 리전](byoc.md#regions-and-cloud-providers)으로 설정합니다.
3. (선택 사항) `permissions_boundary_arn`을 IAM 권한 경계 정책의 ARN으로 설정합니다. 모듈은 서비스 연결 역할을 제외하고 자신이 만드는 모든 역할에 이를 적용합니다.
4. `service_linked_roles_to_create`를 사용해 없는 서비스 연결 역할을 만듭니다. 기본적으로는 아무것도 만들지 않습니다. 이미 있는 역할은 생략하거나 먼저 Terraform으로 가져오세요.
5. Terraform을 초기화하고 계획을 검토한 다음 계정에 적용합니다.

다음 구성은 두 리전을 위한 공유 IAM 리소스를 만듭니다.

```hcl
module "byoiam" {
  source = "github.com/langchain-ai/terraform//modules/byoc/aws/byoiam?ref=main"

  regions = ["us-east-1", "us-west-1"]
}
```

### 사용자 지정 IAM 이름 사용하기

기본적으로 모듈은 리소스 이름에 `byoc-smith-` 접두사를 붙입니다. 조직에서 필수 접두사 같은 IAM 이름 규칙을 강제한다면 다음 입력으로 이름을 재정의하세요.

- **`role_names`**: 역할의 용도를 키로 하는 사용자 지정 역할 이름 맵입니다. 키는 `eks-cluster-role`이나 `workload-iam-role`처럼 모듈의 `role_names` 출력과 일치합니다. 생략한 역할은 기본 이름을 유지합니다.
- **`karpenter_instance_profile_name`**: Karpenter 노드 인스턴스 프로필의 사용자 지정 이름입니다.
- **`karpenter_controller_policy_name`**: Karpenter 컨트롤러 정책의 사용자 지정 이름입니다.

각 역할 이름은 고유해야 하며 최대 64자입니다.

```hcl
module "byoiam" {
  source = "github.com/langchain-ai/terraform//modules/byoc/aws/byoiam?ref=main"

  regions                  = ["us-east-1"]
  permissions_boundary_arn = "arn:aws:iam::<account-id>:policy/<boundary>"
  role_names = {
    eks-cluster-role                  = "ACME-langsmith-eks-cluster"
    eks-node-role                     = "ACME-langsmith-eks-node"
    ebs-csi-role                      = "ACME-langsmith-ebs-csi"
    karpenter-node-role               = "ACME-langsmith-karpenter-node"
    karpenter-controller-role         = "ACME-langsmith-karpenter-controller"
    postgres-monitoring-role          = "ACME-langsmith-postgres-monitoring"
    smithdb-metastore-monitoring-role = "ACME-langsmith-smithdb-metastore-monitoring"
    workload-iam-role                 = "ACME-langsmith-workload"
    postgres-setup-iam-role           = "ACME-langsmith-postgres-setup"
    smithdb-iam-role                  = "ACME-langsmith-smithdb"
    smithdb-setup-iam-role            = "ACME-langsmith-smithdb-setup"
    external-secrets-iam-role         = "ACME-langsmith-external-secrets"
    lbc-role                          = "ACME-langsmith-lbc"
    clickhouse-backup-iam-role        = "ACME-langsmith-clickhouse-backup"
    privatelink-lambda-role           = "ACME-langsmith-privatelink-lambda"
    juicefs-csi-iam-role              = "ACME-langsmith-juicefs-csi"
    playground-iam-role               = "ACME-langsmith-playground"
  }
  karpenter_instance_profile_name  = "ACME-langsmith-karpenter-node"
  karpenter_controller_policy_name = "ACME-langsmith-karpenter-controller"
}
```

`module.byoiam.role_names`와 `module.byoiam.karpenter_instance_profile_name` 출력을 보관하세요. [데이터 플레인을 만들](#deploy-the-data-plane-with-existing-roles) 때 데이터 플레인 양식에 붙여 넣습니다. Karpenter 컨트롤러 정책 이름은 LangSmith에 붙여 넣지 않습니다.

## 프로비저닝 역할에서 IAM 관리 권한 제거하기

[`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role)은 LangChain이 데이터 플레인을 관리하기 위해 맡는(assume) 교차 계정 역할을 만듭니다.

IAM 리소스를 만든 뒤 프로비저닝 역할을 구성합니다.

1. **Settings > Data Planes**에서 **Data Planes** 헤더 옆의 버튼으로 외부 ID를 복사합니다. 이를 역할 모듈에 `external_id`로 전달합니다. 역할의 신뢰 정책은 `ExternalId` 조건에 이 값을 사용해야 합니다.
2. `langsmith-byoc-role` 모듈 구성에서 `allow_iam_management_permissions = false`를 설정합니다.
3. [IAM 리소스 만들기](#create-the-iam-resources)에서 적용한 `byoiam` 모듈의 출력을 역할 모듈에 전달합니다.

    ```hcl
    module "langsmith_byoc_role" {
      # ... other inputs ...

      # Outputs from the byoiam module
      byoiam_role_arns                       = values(module.byoiam.role_arns)
      byoiam_instance_profile_name           = module.byoiam.karpenter_instance_profile_name
      byoiam_karpenter_controller_policy_arn = module.byoiam.karpenter_controller_policy_arn
    }
    ```

4. Terraform 변경 사항을 검토하고 적용합니다. 데이터 플레인을 만들 때 쓰도록 `crossplane_role_arn` 출력을 보관합니다.

프로비저닝 역할의 기본 권한은 기본 `byoc-smith-` 이름에만 일치합니다. [사용자 지정 IAM 이름](#use-custom-iam-names)을 사용하면 이 입력이 필수입니다. 이 입력은 정확한 ARN에 대한 읽기와 `iam:PassRole` 접근 권한을 부여합니다. 기본 이름을 사용하면 불필요하지만 해롭지도 않습니다.
`allow_iam_management_permissions = false`를 설정하면 역할의 권한이 다음과 같이 바뀝니다.

- **제거됨**: 서비스 연결 역할 생성을 포함한 IAM 생성, 수정, 삭제 권한.
- **유지됨**: 기존 리소스를 사용하고 검증하기 위한 IAM 읽기 권한, 범위가 제한된 `iam:PassRole`, `iam:SimulatePrincipalPolicy`.

`allow_delete_permissions`를 활성화해도 IAM 관리 권한은 복원되지 않습니다.

[자체 VPC](byoc-byovpc-aws.md)도 사용하려면 `allow_vpc_creation_permissions = false`를 설정하고 `vpc_ids`에 VPC ID를 제공하세요.

## 기존 역할로 데이터 플레인 배포하기

!!! warning

    LangSmith에 필요한 정확한 IAM 역할을 만들려면 반드시 [`byoiam` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byoiam)을 사용해야 합니다. LangSmith는 데이터 플레인을 배포하기 전에 이러한 IAM 리소스를 광범위하게 검증합니다.

**Use existing IAM roles** 체크박스는 직접 만든 IAM 리소스를 사용하도록 데이터 플레인을 구성합니다.

데이터 플레인을 배포하려면 다음을 수행합니다.

1. **Settings > Data Planes**로 이동해 데이터 플레인을 만듭니다.
2. [BYOC 온보딩](byoc-onboarding-aws.md)에서 설명하는 이름, AWS 리전, 네트워크 구성, 로드 밸런서 접근 방식을 입력합니다. 모듈의 `regions` 입력에 포함된 리전을 선택합니다.
3. **AWS IAM role ARN**에는 프로비저닝 역할의 `crossplane_role_arn` 출력을 사용합니다.
4. **Use existing IAM roles**를 선택합니다.
5. [사용자 지정 IAM 이름](#use-custom-iam-names)을 설정했다면 `module.byoiam.role_names`와 `module.byoiam.karpenter_instance_profile_name`의 값을 데이터 플레인 양식에 붙여 넣습니다.
6. 요청을 제출합니다.

온보딩 가이드의 프로비저닝과 비공개 연결 단계를 계속 진행하세요.

## 함께 보기

- [BYOC 온보딩](byoc-onboarding-aws.md)
- [AWS에서 자체 VPC 사용하기](byoc-byovpc-aws.md)
- [BYOC 공동 책임 모델](byoc-shared-responsibility.md)
