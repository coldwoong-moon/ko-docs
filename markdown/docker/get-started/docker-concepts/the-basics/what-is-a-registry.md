<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/the-basics/what-is-a-registry.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레지스트리란 무엇인가요?

<iframe src="https://www.youtube.com/embed/2WDl10Wv5rs"></iframe>

## 설명

컨테이너 이미지가 무엇이고 어떻게 동작하는지 알게 되었으니, 이러한 이미지를 어디에 저장하는지 궁금할 수 있습니다.

컨테이너 이미지를 컴퓨터에 저장할 수도 있지만, 친구와 공유하거나 다른 머신에서 사용하려면 어떻게 해야 할까요? 이때 이미지 레지스트리가 필요합니다.

이미지 레지스트리는 컨테이너 이미지를 저장하고 공유하는 중앙 저장 위치입니다. 공개일 수도 있고 비공개일 수도 있습니다. [Docker Hub](https://hub.docker.com)는 누구나 사용할 수 있는 공개 레지스트리이며 기본 레지스트리입니다.

Docker Hub가 널리 쓰이지만 [Amazon Elastic Container Registry (ECR)](https://aws.amazon.com/ecr/), [Azure Container Registry (ACR)](https://azure.microsoft.com/en-in/products/container-registry), [Google Container Registry (GCR)](https://cloud.google.com/artifact-registry)를 비롯해 오늘날 사용할 수 있는 다른 컨테이너 레지스트리도 많습니다. 로컬 시스템이나 조직 내부에서 비공개 레지스트리를 직접 운영할 수도 있습니다. 예를 들면 Harbor, JFrog Artifactory, GitLab Container registry 등이 있습니다.

### 레지스트리와 저장소

레지스트리를 다루다 보면 *레지스트리(registry)* 와 *저장소(repository)* 라는 용어가 서로 바꿔 쓸 수 있는 말처럼 쓰이는 것을 볼 수 있습니다. 둘은 관련이 있지만 똑같지는 않습니다.

*레지스트리*는 컨테이너 이미지를 저장하고 관리하는 중앙 위치이고, *저장소*는 레지스트리 안에 있는 관련 컨테이너 이미지의 모음입니다. 프로젝트별로 이미지를 정리하는 폴더라고 생각하면 됩니다. 각 저장소에는 하나 이상의 컨테이너 이미지가 들어 있습니다.

다음 다이어그램은 레지스트리, 저장소, 이미지의 관계를 보여 줍니다.

```mermaid
flowchart TB
  subgraph Registry
    subgraph A["Repository A"]
      A1["project-a:v1.0"]
      A2["project-a:v2.0"]
    end
    subgraph B["Repository B"]
      B1["project-b:v1.0"]
      B2["project-b:v1.1"]
      B3["project-b:v2.0"]
    end
  end
```

!!! tip "Tip"

    Docker Personal 요금제는 비공개 저장소 하나와 무제한 공개 저장소를 제공합니다. 무제한 비공개 저장소를 사용하려면 [Docker Team 요금제](https://www.docker.com/pricing?ref=Docs&refAction=DocsConceptsRegistry)로 업그레이드하세요.

## 실습해 보기

이 실습에서는 Docker 이미지를 빌드해 Docker Hub 저장소로 푸시하는 방법을 배웁니다.

### 무료 Docker 계정 만들기

1. 아직 계정이 없다면 [Docker Hub](https://hub.docker.com) 페이지로 이동해 새 Docker 계정을 만듭니다. 이메일로 전송된 인증 단계를 꼭 마치세요.

    ![가입 페이지를 보여 주는 공식 Docker Hub 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/dockerhub-signup.webp)

    Google이나 GitHub 계정으로 인증할 수 있습니다.

### 첫 번째 저장소 만들기

1. [Docker Hub](https://hub.docker.com)에 로그인합니다.
2. 오른쪽 위의 **Create repository** 버튼을 선택합니다.
3. 네임스페이스(대개 사용자 이름)를 선택하고 저장소 이름으로 `docker-quickstart`를 입력합니다.

    ![공개 저장소를 만드는 방법을 보여 주는 Docker Hub 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/create-hub-repository.webp)

4. 공개 범위를 **Public**으로 설정합니다.
5. **Create** 버튼을 선택해 저장소를 만듭니다.

다 됐습니다. 첫 번째 저장소를 성공적으로 만들었습니다. 🎉

이 저장소는 지금 비어 있습니다. 이제 이미지를 푸시해 채워 보겠습니다.

### Docker Desktop에서 로그인하기

1. 아직 설치하지 않았다면 Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.
2. Docker Desktop GUI에서 오른쪽 위의 **Sign in** 버튼을 선택합니다.

### 샘플 Node.js 코드 복제하기

이미지를 만들려면 먼저 프로젝트가 필요합니다. 빠르게 시작할 수 있도록 [github.com/dockersamples/helloworld-demo-node](https://github.com/dockersamples/helloworld-demo-node)에 있는 샘플 Node.js 프로젝트를 사용합니다. 이 저장소에는 Docker 이미지를 빌드하는 데 필요한 Dockerfile이 미리 작성되어 있습니다.

Dockerfile의 세부 내용은 이후 절에서 배우므로 지금은 신경 쓰지 않아도 됩니다.

1. 다음 명령으로 GitHub 저장소를 복제합니다.

    ```console
    git clone https://github.com/dockersamples/helloworld-demo-node
    ```

2. 새로 만들어진 디렉터리로 이동합니다.

    ```console
    cd helloworld-demo-node
    ```

3. 다음 명령을 실행해 Docker 이미지를 빌드합니다. `YOUR_DOCKER_USERNAME`은 자신의 사용자 이름으로 바꿉니다.

    ```console
    docker build -t <YOUR_DOCKER_USERNAME>/docker-quickstart .
    ```

    !!! note "Note"

        `docker build` 명령 끝에 점(.)을 꼭 넣으세요. Docker에 Dockerfile의 위치를 알려 줍니다.

4. 다음 명령을 실행해 새로 만든 Docker 이미지를 나열합니다.

    ```console
    docker images
    ```

    다음과 같은 출력이 표시됩니다.

    ```console
    REPOSITORY                                 TAG       IMAGE ID       CREATED         SIZE
    <YOUR_DOCKER_USERNAME>/docker-quickstart   latest    476de364f70e   2 minutes ago   170MB
    ```

5. 다음 명령을 실행해 이미지를 테스트할 컨테이너를 시작합니다(사용자 이름은 자신의 사용자 이름으로 바꿉니다).

    ```console
    docker run -d -p 8080:8080 <YOUR_DOCKER_USERNAME>/docker-quickstart
    ```

    브라우저에서 [http://localhost:8080](http://localhost:8080)에 접속해 컨테이너가 동작하는지 확인할 수 있습니다.

6. [`docker tag`](https://docs.docker.com/reference/cli/docker/image/tag/) 명령으로 Docker 이미지에 태그를 붙입니다. Docker 태그를 사용하면 이미지에 레이블을 붙이고 버전을 관리할 수 있습니다.

    ```console
    docker tag <YOUR_DOCKER_USERNAME>/docker-quickstart <YOUR_DOCKER_USERNAME>/docker-quickstart:1.0
    ```

7. 마지막으로 [`docker push`](https://docs.docker.com/reference/cli/docker/image/push/) 명령을 사용해 새로 빌드한 이미지를 Docker Hub 저장소로 푸시합니다.

    ```console
    docker push <YOUR_DOCKER_USERNAME>/docker-quickstart:1.0
    ```

8. [Docker Hub](https://hub.docker.com)를 열고 저장소로 이동합니다. **Tags** 섹션으로 이동해 새로 푸시한 이미지를 확인합니다.

    ![새로 추가된 이미지 태그를 표시하는 Docker Hub 페이지 스크린샷](../../../../../docker/get-started/docker-concepts/the-basics/images/dockerhub-tags.webp)

이 실습에서는 Docker 계정을 만들고, 첫 번째 Docker Hub 저장소를 만들고, 컨테이너 이미지를 빌드하고 태그를 붙여 Docker Hub 저장소로 푸시했습니다.

## 추가 자료

- [Docker Hub 빠른 시작](../../../docker-hub/quickstart.md)
- [Docker Hub 저장소 관리하기](../../../docker-hub/repos/index.md)

## 다음 단계

컨테이너와 이미지의 기초를 이해했으니 Docker Compose를 배울 준비가 되었습니다.

[Docker Compose란 무엇인가요?](what-is-docker-compose.md)
