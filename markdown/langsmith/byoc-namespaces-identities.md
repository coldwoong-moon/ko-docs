<!-- 원문: https://docs.langchain.com/langsmith/byoc-namespaces-identities | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC의 Kubernetes 네임스페이스와 ID

BYOC 데이터 플레인에서 Agent Server를 사용자 지정 Kubernetes 네임스페이스에 배포하고, 배포별 서비스 계정과 SecretProviderClass를 추가합니다.

BYOC 데이터 플레인에서는 각 Agent Server 배포를 워크스페이스별 Kubernetes 네임스페이스에 두고 자체 Kubernetes 리소스를 부여할 수 있습니다. 다른 선택 기능은 [BYOC 선택 기능](byoc-optional-features.md)을 참고하세요.

## 사용자 지정 네임스페이스에 배포하기

사용자 지정 네임스페이스를 사용하면 배포를 워크스페이스별 Kubernetes 네임스페이스에 둘 수 있습니다. AWS, Azure, Google Cloud에서 Terraform 변경 없이 사용할 수 있습니다. Serverless 배포나 리스너를 사용하는 배포에는 사용자 지정 네임스페이스를 사용할 수 없습니다.

사용자 지정 네임스페이스에 배포하려면 다음을 수행합니다.

1. 원하는 네임스페이스 이름과 그에 해당하는 워크스페이스 ID를 적어 [LangChain 지원팀에 문의](https://support.langchain.com)합니다. 네임스페이스는 LangChain이 설정합니다. 데이터 플레인 설정이나 API로 직접 추가할 수 없습니다. 시스템 네임스페이스를 요청하거나, 같은 데이터 플레인의 여러 워크스페이스에서 하나의 네임스페이스를 재사용하지 마세요.
2. LangChain이 네임스페이스를 프로비저닝하면 워크스페이스에서 배포를 시작하고 **Kubernetes namespace**를 선택합니다. 기본값을 선택한 채로 두면 배포는 데이터 플레인의 설치 네임스페이스를 사용합니다.
3. 배포를 제출합니다. 생성한 뒤에는 네임스페이스를 바꿀 수 없습니다. 옮기려면 대상 네임스페이스에 새 배포를 만드세요. 워크스페이스의 허용 목록에서 네임스페이스를 제거해 달라고 지원팀에 요청하기 전에 그 네임스페이스의 배포를 삭제하세요.

## 배포별 ID와 SecretProviderClass 추가하기

지원되는 AWS, Azure, Google Cloud 데이터 플레인에서는 추가 매니페스트를 사용해 각 Agent Server 배포가 자체 클라우드 ID를 사용하고 클라우드 시크릿 관리자의 시크릿을 마운트하게 할 수 있습니다. LangSmith는 `ServiceAccount`와 `SecretProviderClass` 리소스만 받습니다. **Deployment Settings**에 **Kubernetes Resources**가 없다면 권한을 확인하고, 데이터 플레인을 업그레이드해야 하는지 LangChain 지원팀에 문의하세요. BYOC 데이터 플레인에서는 Helm 값을 변경하지 마세요.

매니페스트를 추가하기 전에 다음을 확인합니다.

- **서비스 계정**: 에이전트에 필요한 리소스에 대한 접근 권한을 클라우드 ID에 부여합니다. 그 ID를 Kubernetes 서비스 계정 이름과 배포의 네임스페이스에 바인딩합니다.
- **시크릿 마운트**: 클러스터에 Secrets Store CSI 드라이버와 사용하는 클라우드의 제공자가 있는지 LangChain 지원팀에 확인합니다. BYOC는 기본적으로 이를 설치하지 않습니다. `SecretProviderClass`에는 둘 다 필요하며 파드의 워크로드 ID를 사용해야 합니다. `ServiceAccount`에는 드라이버가 필요하지 않습니다.

배포를 구성하려면 다음을 수행합니다.

1. **Deployment Settings** > **Kubernetes Resources**를 열고 **Extra Kubernetes Manifests**에 YAML을 붙여 넣습니다. 편집기에 표시된 이름 접두사를 사용하고 `metadata.namespace`는 생략합니다. 매니페스트에 자격 증명을 포함하지 마세요. LangSmith는 매니페스트를 평문으로 저장합니다.
2. **Service account name**을 선택합니다. `SecretProviderClass`를 추가했다면 **Secret mounts**에서 **Mount path**를 설정합니다. 시크릿은 그 경로에 파일로 나타납니다.
3. **Save and redeploy**를 선택합니다.

데이터 플레인의 배포 API로 `extra_manifests`를 설정할 수도 있습니다. 매니페스트 형식과 클라우드별 예제는 [배포별 ID 예제](self-hosted-deployment-identities.md#examples)를 참고하세요.
