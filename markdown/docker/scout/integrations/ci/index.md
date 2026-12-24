<!-- 원문: https://docs.docker.com/scout/integrations/ci/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지속적 통합에서 Docker Scout 사용하기

GitHub 액션이나 Docker Scout CLI 플러그인을 사용하면 지속적 통합 파이프라인에서 Docker 이미지를 빌드하면서 분석할 수 있습니다.

사용 가능한 통합은 다음과 같습니다.

- [GitHub Actions](gha.md)
- [GitLab](gitlab.md)
- [Microsoft Azure DevOps Pipelines](azure.md)
- [Circle CI](circle-ci.md)
- [Jenkins](jenkins.md)

CI/CD 파이프라인의 일부로 런타임 통합을 추가할 수도 있습니다. 이렇게 하면 이미지를 배포할 때 `production`이나 `staging` 같은 환경에 이미지를 할당할 수 있습니다. 자세한 내용은 [환경 모니터링](../environment/index.md)을 참고하세요.
