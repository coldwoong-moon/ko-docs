<!-- 원문: https://docs.docker.com/scout/integrations/ci/gitlab/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 GitLab CI/CD와 통합하기

다음 예시는 Docker 이미지의 정의와 내용이 담긴 저장소의 GitLab CI에서 실행됩니다. 커밋으로 트리거되면 파이프라인이 이미지를 빌드합니다. 기본 브랜치에 대한 커밋이면 Docker Scout를 사용하여 CVE 보고서를 가져옵니다. 다른 브랜치에 대한 커밋이면 Docker Scout를 사용하여 새 버전을 현재 게시된 버전과 비교합니다.

## 단계

먼저 워크플로의 나머지 부분을 설정합니다. Docker Scout에만 해당하는 내용은 아니지만 비교할 이미지를 만드는 데 필요한 부분이 많습니다.

저장소 루트의 `.gitlab-ci.yml` 파일에 다음을 추가합니다.

```yaml
docker-build:
  image: docker:latest
  stage: build
  services:
    - docker:dind
  before_script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" $CI_REGISTRY

    # Install curl and the Docker Scout CLI
    - |
      apk add --update curl
      curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s -- 
      apk del curl 
      rm -rf /var/cache/apk/*
    # Login to Docker Hub required for Docker Scout CLI
    - echo "$DOCKER_HUB_PAT" | docker login -u "$DOCKER_HUB_USER" --password-stdin
```

이렇게 하면 컨테이너 안에서 Docker를 실행하는 Docker-in-Docker 모드로 Docker 이미지를 빌드하도록 워크플로가 설정됩니다.

그런 다음 `curl`과 Docker Scout CLI 플러그인을 다운로드하고, 저장소 설정에 정의된 환경 변수를 사용하여 Docker 레지스트리에 로그인합니다.

YAML 파일에 다음을 추가합니다.

```yaml
script:
  - |
    if [[ "$CI_COMMIT_BRANCH" == "$CI_DEFAULT_BRANCH" ]]; then
      tag=""
      echo "Running on default branch '$CI_DEFAULT_BRANCH': tag = 'latest'"
    else
      tag=":$CI_COMMIT_REF_SLUG"
      echo "Running on branch '$CI_COMMIT_BRANCH': tag = $tag"
    fi
  - docker build --pull -t "$CI_REGISTRY_IMAGE${tag}" .
  - |
    if [[ "$CI_COMMIT_BRANCH" == "$CI_DEFAULT_BRANCH" ]]; then
      # Get a CVE report for the built image and fail the pipeline when critical or high CVEs are detected
      docker scout cves "$CI_REGISTRY_IMAGE${tag}" --exit-code --only-severity critical,high    
    else
      # Compare image from branch with latest image from the default branch and fail if new critical or high CVEs are detected
      docker scout compare "$CI_REGISTRY_IMAGE${tag}" --to "$CI_REGISTRY_IMAGE:latest" --exit-code --only-severity critical,high --ignore-unchanged
    fi

  - docker push "$CI_REGISTRY_IMAGE${tag}"
```

이렇게 하면 앞서 언급한 흐름이 만들어집니다. 기본 브랜치에 대한 커밋이면 Docker Scout가 CVE 보고서를 생성합니다. 다른 브랜치에 대한 커밋이면 Docker Scout가 새 버전을 현재 게시된 버전과 비교합니다. 심각도가 critical 또는 high인 취약점만 표시하고, 마지막 분석 이후 변경되지 않은 취약점은 무시합니다.

YAML 파일에 다음을 추가합니다.

```yaml
rules:
  - if: $CI_COMMIT_BRANCH
    exists:
      - Dockerfile
```

이 마지막 줄들은 커밋에 Dockerfile이 포함되어 있고 CI 브랜치에 대한 커밋인 경우에만 파이프라인이 실행되도록 합니다.

## 동영상 안내

다음은 GitLab으로 워크플로를 설정하는 과정을 안내하는 동영상입니다.

<iframe title="Configure Docker Scout in GitLab CI/CD" class="border-0 w-full aspect-video mb-8" allow="fullscreen" src="https://www.loom.com/embed/451336c4508c42189532108fc37b2560?sid=f912524b-276d-417d-b44a-c2d39719aa1a"></iframe>
