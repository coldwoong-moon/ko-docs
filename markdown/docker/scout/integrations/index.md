<!-- 원문: https://docs.docker.com/scout/integrations/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 다른 시스템과 통합하기

기본적으로 Docker Scout는 Docker 조직 및 Docker Hub에서 Docker Scout가 활성화된 저장소와 통합됩니다. Docker Scout를 추가로 타사 시스템과 통합하면 실행 중인 워크로드에 대한 실시간 정보를 포함하여 더 많은 인사이트를 얻을 수 있습니다.

## 통합 범주

Docker Scout를 어디에 어떻게 통합하는지에 따라 얻을 수 있는 인사이트가 달라집니다.

### 컨테이너 레지스트리

Docker Scout를 타사 컨테이너 레지스트리와 통합하면 Docker Scout가 해당 저장소에서 이미지 분석을 실행할 수 있으므로, Docker Hub에서 호스팅되지 않는 이미지라도 그 구성에 대한 인사이트를 얻을 수 있습니다.

Docker Scout는 [`docker scout watch`](registry.md)를 사용하여 Amazon ECR, Azure Container Registry, JFrog Artifactory, Harbor, Sonatype Nexus를 포함한 모든 Docker/OCI 호환 레지스트리와 통합됩니다.

### 지속적 통합

Docker Scout를 지속적 통합(CI) 시스템과 통합하는 것은 내부 개발 루프에서 보안 태세에 대한 즉각적이고 자동화된 피드백을 얻는 좋은 방법입니다. CI에서 실행되는 분석은 더 많은 인사이트를 얻는 데 유용한 추가 컨텍스트도 활용할 수 있습니다.

다음 CI 통합을 사용할 수 있습니다.

- [GitHub Actions](ci/gha.md)
- [GitLab](ci/gitlab.md)
- [Microsoft Azure DevOps Pipelines](ci/azure.md)
- [Circle CI](ci/circle-ci.md)
- [Jenkins](ci/jenkins.md)

### 환경 모니터링

환경 모니터링은 Docker Scout를 배포와 통합하는 것을 말합니다. 이를 통해 실행 중인 컨테이너 워크로드에 대한 정보를 실시간으로 얻을 수 있습니다.

환경과 통합하면 프로덕션 워크로드를 이미지 저장소나 다른 환경에 있는 다른 버전과 비교할 수 있습니다.

다음 환경 모니터링 통합을 사용할 수 있습니다.

- [Docker Scout GitHub Action](environment/index.md)
- [일반 CLI 통합](environment/cli.md)
    환경 통합에 대한 자세한 내용은 [환경](environment/index.md)을 참고하세요.
