<!-- 원문: https://docs.docker.com/scout/integrations/ci/azure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 Microsoft Azure DevOps Pipelines와 통합하기

다음 예시는 Docker 이미지의 정의와 내용이 담긴, Azure DevOps에 연결된 저장소에서 실행됩니다. 메인 브랜치에 대한 커밋으로 트리거되면 파이프라인이 이미지를 빌드하고 Docker Scout를 사용하여 CVE 보고서를 만듭니다.

먼저 워크플로의 나머지 부분을 설정하고 모든 파이프라인 단계에서 사용할 수 있는 변수를 설정합니다. *azure-pipelines.yml* 파일에 다음을 추가합니다.

```yaml
trigger:
  - main

resources:
  - repo: self

variables:
  tag: "$(Build.BuildId)"
  image: "vonwig/nodejs-service"
```

이렇게 하면 워크플로가 애플리케이션에 특정 컨테이너 이미지를 사용하고, 새로 빌드하는 각 이미지에 빌드 ID로 태그를 지정하도록 설정됩니다.

YAML 파일에 다음을 추가합니다.

```yaml
stages:
  - stage: Build
    displayName: Build image
    jobs:
      - job: Build
        displayName: Build
        pool:
          vmImage: ubuntu-latest
        steps:
          - task: Docker@2
            displayName: Build an image
            inputs:
              command: build
              dockerfile: "$(Build.SourcesDirectory)/Dockerfile"
              repository: $(image)
              tags: |
                $(tag)
          - task: CmdLine@2
            displayName: Find CVEs on image
            inputs:
              script: |
                # Install the Docker Scout CLI
                curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s --
                # Login to Docker Hub required for Docker Scout CLI
                echo $(DOCKER_HUB_PAT) | docker login -u $(DOCKER_HUB_USER) --password-stdin
                # Get a CVE report for the built image and fail the pipeline when critical or high CVEs are detected
                docker scout cves $(image):$(tag) --exit-code --only-severity critical,high
```

이렇게 하면 앞서 언급한 흐름이 만들어집니다. 체크아웃한 Dockerfile을 사용하여 이미지를 빌드하고 태그를 지정한 다음, Docker Scout CLI를 다운로드하고 새 태그에 대해 `cves` 명령을 실행하여 CVE 보고서를 생성합니다. 심각도가 critical 또는 high인 취약점만 표시합니다.
