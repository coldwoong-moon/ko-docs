<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 빌드

**구독:** Pro, Team, Business<br>
**제공 상태:** 사용 중단

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다. 지원되는 CI/CD 워크플로로 옮기려면 [마이그레이션 안내](migrate.md)를 참고하세요.

Docker Hub는 외부 저장소의 소스 코드에서 이미지를 자동으로 빌드하고, 빌드한 이미지를 Docker 저장소에 자동으로 푸시할 수 있습니다.

자동 빌드(autobuild라고도 함)를 설정할 때는 Docker 이미지로 빌드하려는 브랜치와 태그의 목록을 만듭니다. 예를 들어 GitHub에서 나열된 이미지 태그 중 하나에 해당하는 소스 코드 브랜치에 코드를 푸시하면, 푸시가 웹훅을 사용해 새 빌드를 트리거하고 Docker 이미지가 만들어집니다. 그런 다음 빌드된 이미지가 Docker Hub에 푸시됩니다.

!!! note "Note"

    자동 빌드가 구성된 저장소에도 여전히 `docker push`를 사용해 미리 빌드한 이미지를 푸시할 수 있습니다.

자동 테스트를 구성한 경우, 테스트는 빌드 후 레지스트리에 푸시하기 전에 실행됩니다. 이 테스트를 사용해 테스트에 실패한 빌드는 빌드된 이미지를 푸시하지 않는 지속적 통합 워크플로를 만들 수 있습니다. 자동 테스트는 자체적으로 이미지를 레지스트리에 푸시하지 않습니다. [자동 이미지 테스트에 대해 알아보세요](automated-testing.md).

[구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsHubRepoBuilds)에 따라 동시 빌드를 사용할 수 있으며, 이는 `N`개의 자동 빌드를 동시에 실행할 수 있다는 뜻입니다. `N`은 구독에 따라 구성됩니다. `N+1`개의 빌드가 실행 중이면 추가 빌드는 나중에 실행되도록 대기열에 들어갑니다.

대기열에서 대기 중인 빌드의 최대 개수는 30개이며 Docker Hub는 그 이상의 요청을 버립니다. 동시 빌드 수는 Pro의 경우 5개, Team과 Business의 경우 15개입니다. 자동 빌드는 최대 10GB 크기의 이미지를 처리할 수 있습니다.
