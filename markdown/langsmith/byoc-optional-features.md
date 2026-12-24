<!-- 원문: https://docs.langchain.com/langsmith/byoc-optional-features | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC 배포의 선택 기능

LangChain 지원팀에 BYOC 배포의 선택 기능을 요청하고, BYOIAM에서 각 기능에 필요한 Terraform 설정을 확인합니다.

BYOC 데이터 플레인은 Agent Server 배포를 위한 선택 기능을 지원합니다.

- [GitHub에서 배포하기](byoc-deploy-from-github.md)
- [서버리스 배포와 전용 배포](byoc-serverless-dedicated.md)
- [모니터링과 로그](byoc-monitoring-logs.md)
- [Kubernetes 네임스페이스와 ID](byoc-namespaces-identities.md)

이 기능들은 LangChain이 데이터 플레인별로 활성화합니다. 각 기능 페이지에서 사전 요구 사항을 확인한 다음 조직 ID, 데이터 플레인 이름, 원하는 기능을 적어 [LangChain 지원팀에 문의](https://support.langchain.com)하세요. Terraform 변경이 필요한 기능이라면 기존 BYOC 모듈 구성을 업데이트하고 `terraform apply`를 실행한 다음 변경 사항이 적용되었음을 지원팀에 알립니다. Terraform은 권한을 부여하거나 지원 리소스를 만듭니다. LangSmith에서 기능을 켜지는 않습니다.

자체 IAM을 사용한다면(BYOIAM) 사용하는 클라우드의 요구 사항을 확인하세요.

| 기능 | BYOIAM을 사용하는 AWS | BYOIAM을 사용하는 Azure | BYOIAM을 사용하는 Google Cloud |
| --- | --- | --- | --- |
| [GitHub 빌드](byoc-deploy-from-github.md) | `deployment_builds = true`를 설정합니다. | 활성 데이터 플레인에 `deployment_builds = true`를 설정합니다. | `deployment_builds = true`를 설정합니다. |
| [0으로 스케일링](byoc-serverless-dedicated.md#enable-scale-to-zero) | 추가 Terraform 설정이 없습니다. | 사용 가능 여부를 지원팀에 확인합니다. | `scale_to_zero = true`를 설정합니다. |
| [전용 배포](byoc-serverless-dedicated.md#enable-dedicated-deployments) | `dedicated_deployments = true`를 설정합니다. | 데이터 플레인에 `dedicated_deployments = true`를 설정합니다. | `dedicated_deployments = true`를 설정합니다. |
| [모니터링과 로그](byoc-monitoring-logs.md) | 지원되지 않습니다. | 데이터 플레인에 `deployment_observability = true`를 설정합니다. | 지원되지 않습니다. |
| [사용자 지정 네임스페이스](byoc-namespaces-identities.md#deploy-to-a-custom-namespace) | Terraform 변경이 없습니다. | Terraform 변경이 없습니다. | Terraform 변경이 없습니다. |

[AWS BYOIAM 모듈](https://github.com/langchain-ai/terraform/tree/v0.18.9/modules/byoc/aws/byoiam), [Azure 접근 모듈](https://github.com/langchain-ai/terraform/tree/v0.18.9/modules/byoc/azure/langsmith-byoc-access), [Google Cloud 서비스 계정 모듈](https://github.com/langchain-ai/terraform/tree/v0.18.9/modules/byoc/gcp/langsmith-byoc-service-account)은 v0.18.9처럼 필요한 입력이 포함된 릴리스로 사용하세요.
