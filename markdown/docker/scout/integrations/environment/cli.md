<!-- 원문: https://docs.docker.com/scout/integrations/environment/cli/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CLI를 사용한 일반 환경 통합

CI 워크플로에서 Docker Scout CLI 클라이언트를 실행하여 일반 환경 통합을 만들 수 있습니다. CLI 클라이언트는 GitHub에서 바이너리로, Docker Hub에서 컨테이너 이미지로 제공됩니다. 이 클라이언트로 `docker scout environment` 명령을 호출하여 이미지를 환경에 할당하세요.

`docker scout environment` 명령을 사용하는 방법에 대한 자세한 내용은 [CLI 레퍼런스](../../../reference/cli/docker/scout/environment.md)를 참고하세요.

## 예제

시작하기 전에 CI 시스템에서 다음 환경 변수를 설정합니다.

- `DOCKER_SCOUT_HUB_USER`: Docker Hub 사용자 이름
- `DOCKER_SCOUT_HUB_PASSWORD`: Docker Hub 개인 액세스 토큰

프로젝트에서 이 변수에 접근할 수 있는지 확인하세요.

=== "Circle CI"

    ```yaml
    version: 2.1

    jobs:
      record_environment:
        machine:
          image: ubuntu-2204:current
        image: namespace/repo
        steps:
          - run: |
              if [[ -z "$CIRCLE_TAG" ]]; then
                tag="$CIRCLE_BRANCH"
                echo "Running on branch '$CIRCLE_BRANCH'"
              else
                tag="$CIRCLE_TAG"
                echo "Running tag '$CIRCLE_TAG'"
              fi
              echo "tag = $tag"
          - run: docker run -it \
              -e DOCKER_SCOUT_HUB_USER=$DOCKER_SCOUT_HUB_USER \
              -e DOCKER_SCOUT_HUB_PASSWORD=$DOCKER_SCOUT_HUB_PASSWORD \
              docker/scout-cli:1.0.2 environment \
              --org "<MY_DOCKER_ORG>" \
              "<ENVIRONMENT>" ${image}:${tag}
    ```

=== "GitLab"

    다음 예시에서는 [Docker 실행기(executor)](https://docs.gitlab.com/runner/executors/docker.html)를 사용합니다.

    ```yaml
    variables:
      image: namespace/repo

    record_environment:
      image: docker/scout-cli:1.0.2
      script:
        - |
          if [[ -z "$CI_COMMIT_TAG" ]]; then
            tag="$CI_COMMIT_REF_SLUG"
            echo "Running on branch '$CI_COMMIT_BRANCH'"
          else
            tag="$CI_COMMIT_TAG"
            echo "Running tag '$CI_COMMIT_TAG'"
          fi
          echo "tag = $tag"
        - environment --org <MY_DOCKER_ORG> "PRODUCTION" ${image}:${tag}
    ```

=== "Azure DevOps"

    ```yaml
    trigger:
      - main

    resources:
      - repo: self

    variables:
      tag: "$(Build.BuildId)"
      image: "namespace/repo"

    stages:
      - stage: Docker Scout
        displayName: Docker Scout environment integration
        jobs:
          - job: Record
            displayName: Record environment
            pool:
              vmImage: ubuntu-latest
            steps:
              - script: docker run -it \
                  -e DOCKER_SCOUT_HUB_USER=$DOCKER_SCOUT_HUB_USER \
                  -e DOCKER_SCOUT_HUB_PASSWORD=$DOCKER_SCOUT_HUB_PASSWORD \
                  docker/scout-cli:1.0.2 environment \
                  --org "<MY_DOCKER_ORG>" \
                  "<ENVIRONMENT>" $(image):$(tag)
    ```

=== "Jenkins"

    ```groovy
    stage('Record environment') {
        steps {
            // Install Docker Scout
            sh 'curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s -- -b /usr/local/bin'

            // Log into Docker Hub
            sh 'echo $DOCKER_SCOUT_HUB_PASSWORD | docker login -u $DOCKER_SCOUT_HUB_USER --password-stdin'

            // Record image to environment
            sh 'docker-scout environment --org "<MY_DOCKER_ORG>" "<ENVIRONMENT>" $IMAGE_TAG'
        }
    }
    ```
