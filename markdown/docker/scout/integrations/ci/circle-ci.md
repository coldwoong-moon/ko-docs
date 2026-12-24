<!-- 원문: https://docs.docker.com/scout/integrations/ci/circle-ci/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Scout를 Circle CI와 통합하기

다음 예시는 CircleCI에서 트리거되면 실행됩니다. 트리거되면 "docker/scout-demo-service:latest" 이미지와 태그를 체크아웃한 다음 Docker Scout를 사용하여 CVE 보고서를 만듭니다.

*.circleci/config.yml* 파일에 다음을 추가합니다.

먼저 워크플로의 나머지 부분을 설정합니다. YAML 파일에 다음을 추가합니다.

```yaml
version: 2.1

jobs:
  build:
    docker:
      - image: cimg/base:stable
    environment:
      IMAGE_TAG: docker/scout-demo-service:latest
```

이는 워크플로가 사용하는 컨테이너 이미지와 해당 이미지의 환경 변수를 정의합니다.

워크플로의 단계를 정의하려면 YAML 파일에 다음을 추가합니다.

```yaml
steps:
  # Checkout the repository files
  - checkout
  
  # Set up a separate Docker environment to run `docker` commands in
  - setup_remote_docker:
      version: 20.10.24

  # Install Docker Scout and login to Docker Hub
  - run:
      name: Install Docker Scout
      command: |
        env
        curl -sSfL https://raw.githubusercontent.com/docker/scout-cli/main/install.sh | sh -s -- -b /home/circleci/bin
        echo $DOCKER_HUB_PAT | docker login -u $DOCKER_HUB_USER --password-stdin

  # Build the Docker image
  - run:
      name: Build Docker image
      command: docker build -t $IMAGE_TAG .
  
  # Run Docker Scout          
  - run:
      name: Scan image for CVEs
      command: |
        docker scout cves $IMAGE_TAG --exit-code --only-severity critical,high
```

이는 저장소 파일을 체크아웃한 다음 명령을 실행할 별도의 Docker 환경을 설정합니다.

Docker Scout를 설치하고, Docker Hub에 로그인하고, Docker 이미지를 빌드한 다음, Docker Scout를 실행하여 CVE 보고서를 생성합니다. 심각도가 critical 또는 high인 취약점만 표시합니다.

마지막으로 워크플로의 이름과 워크플로의 작업(job)을 추가합니다.

```yaml
workflows:
  build-docker-image:
    jobs:
      - build
```
