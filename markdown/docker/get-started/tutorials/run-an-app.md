<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/tutorials/run-an-app.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너화한 애플리케이션 빌드하고 공유하기

애플리케이션은 특정 런타임, 라이브러리, 데이터베이스, 지원 도구에 의존할 수 있습니다. Docker는 이러한 의존성을 애플리케이션과 함께 패키징하므로, 머신마다 손으로 준비하지 않아도 일관되게 실행할 수 있습니다.

이 15분짜리 튜토리얼에서는 컨테이너를 실행하고, 다중 컨테이너 애플리케이션을 시작하고, 애플리케이션을 이미지로 패키징한 다음 Docker Hub를 통해 이미지를 공유합니다.

## 시작하기 전에

- [Docker Desktop을 설치](../get-docker.md)하고 시작합니다.
- [Git](https://git-scm.com/downloads)을 설치합니다.
- [Docker 계정](https://app.docker.com/signup)을 만듭니다.

## 컨테이너 실행하기

다른 사람이 Docker용으로 패키징해 둔 작은 웹 애플리케이션으로 시작합니다. Docker는 애플리케이션을 이미지 형태로 배포합니다. 이미지는 애플리케이션과 애플리케이션에 필요한 모든 것을 담은, 바로 실행할 수 있는 패키지입니다. 컨테이너는 실행 중인 이미지 인스턴스입니다.

Docker Hub에서 이미지를 내려받습니다.

```console
$ docker pull docker/welcome-to-docker
```

이미지로 컨테이너를 시작합니다.

```console
$ docker run --detach --name welcome --publish 8080:80 docker/welcome-to-docker
```

이 명령은 컨테이너를 백그라운드에서 실행하고(`--detach`), 이름을 `welcome`으로 지정하고(`--name`), 웹 서버를 내 머신의 포트 8080에서 접근할 수 있게 합니다(`--publish 8080:80`). 마지막 인수는 실행할 이미지를 나타냅니다.

[http://localhost:8080](http://localhost:8080)을 열어 애플리케이션을 확인합니다. 이미지를 내려받고 그 이미지로 컨테이너 하나를 시작했습니다.

계속하기 전에 컨테이너를 제거합니다.

```console
$ docker rm --force welcome
```

그러면 실행 중인 애플리케이션이 제거됩니다. 이미지는 로컬에 그대로 남아 있으므로 나중에 Docker가 그 이미지로 다른 컨테이너를 만들 수 있습니다.

## 애플리케이션 스택 실행하기

첫 번째 애플리케이션에는 컨테이너가 하나만 필요했습니다. 애플리케이션은 프런트엔드, API, 데이터베이스처럼 여러 부분으로 이루어진 경우가 많습니다. 각 부분을 별도의 `docker run` 명령으로 시작할 수도 있지만, 그러면 구성과 연결도 서로 맞춰 두어야 합니다.

Docker Compose는 애플리케이션의 모든 부분을 `compose.yaml` 파일에 기술하고 함께 관리합니다. Compose는 Docker Desktop에 포함되어 있습니다.

미리 준비된 할 일 애플리케이션으로 실습해 봅니다. 프로젝트를 복제하고 디렉터리를 엽니다.

```console
$ git clone https://github.com/docker/getting-started-todo-app
$ cd getting-started-todo-app
```

프로젝트의 `compose.yaml` 파일은 프런트엔드, API, 데이터베이스, 데이터베이스 관리 인터페이스, 프록시의 다섯 가지 서비스를 정의합니다. 서비스는 애플리케이션의 한 부분을 나타내며 자체 컨테이너에서 실행됩니다.

전체 개발 스택을 시작합니다.

```console
$ docker compose up --build --detach
```

`docker compose up` 명령은 `compose.yaml`을 읽고 서비스를 시작합니다. `--build` 옵션은 프로젝트에서 프런트엔드와 API 이미지를 빌드하고, `--detach`는 컨테이너를 백그라운드에서 계속 실행합니다. Compose는 지원 서비스의 이미지도 가져오고 컨테이너를 서로 연결합니다.

[http://localhost](http://localhost)를 연 다음, 할 일 목록에 항목을 추가합니다.

Compose가 시작한 컨테이너를 확인합니다.

```console
$ docker compose ps
```

각 행은 애플리케이션 서비스 하나의 컨테이너를 나타냅니다. 프로젝트는 명령 모음을 따로 보관하는 대신, 버전 관리되는 정의 하나에 전체 스택을 담습니다.

## 이미지 빌드하기

지금까지 공개된 이미지를 실행하고, Compose로 개발 스택을 빌드하고 관리했습니다. 이번에는 할 일 애플리케이션의 프런트엔드와 API를 함께 패키징한 이미지를 직접 빌드합니다.

저장소에는 이미지를 빌드하기 위한 지침 모음인 `Dockerfile`이 있습니다. `<YOUR_DOCKER_USERNAME>`을 자신의 Docker 사용자 이름으로 바꾼 다음 실행합니다.

```console
$ docker build --tag <YOUR_DOCKER_USERNAME>/getting-started-todo-app .
```

`--tag` 옵션은 이미지에 이름을 붙입니다. 사용자 이름 접두사는 이미지가 Docker Hub의 어디에 저장될지 나타냅니다. 마지막의 `.`는 Docker가 현재 디렉터리에서 `Dockerfile`과 애플리케이션 소스를 찾게 합니다.

welcome 이미지에서 했던 것처럼, 직접 만든 이미지로 컨테이너를 만듭니다.

```console
$ docker run --detach --name todo --publish 8080:3000 <YOUR_DOCKER_USERNAME>/getting-started-todo-app
```

[http://localhost:8080](http://localhost:8080)을 엽니다. 이번에는 직접 빌드한 이미지에서 프런트엔드와 API가 함께 실행됩니다.

## 이미지 공유하기

이미지는 레지스트리를 통해 공유할 수 있습니다. Docker Hub는 이미지를 저장하고 다른 머신과 배포 시스템에서 사용할 수 있게 해 주는 레지스트리입니다.

[Docker Home](https://app.docker.com)에서 자신의 Docker 사용자 이름 아래에 `getting-started-todo-app`이라는 공개 저장소를 만듭니다.

명령줄에서 로그인한 다음 이미지를 푸시합니다.

```console
$ docker login
$ docker push <YOUR_DOCKER_USERNAME>/getting-started-todo-app
```

`docker push` 명령은 이미지를 Docker Hub에 업로드합니다. Docker Home에서 저장소를 열어 이미지를 확인합니다. 다른 머신이나 배포 시스템에서 같은 이미지를 가져와 실행할 수 있습니다.

## 정리하기

단독 컨테이너와 개발 스택을 제거합니다.

```console
$ docker rm --force todo
$ docker compose down --volumes
```

## 배운 내용

다른 사람이 패키징한 소프트웨어를 실행하고, Compose로 다중 컨테이너 애플리케이션을 시작하고, 직접 이미지를 빌드해 게시했습니다. 이미지는 애플리케이션을 패키징하고, 컨테이너는 그 이미지를 실행하며, Compose는 여러 컨테이너를 조율하고, 레지스트리는 한 머신을 넘어 이미지를 사용할 수 있게 합니다.

## 다음 단계

이 튜토리얼에 나온 개념을 더 자세히 살펴보세요.

- [컨테이너란 무엇인가요?](../docker-concepts/the-basics/what-is-a-container.md)
- [이미지란 무엇인가요?](../docker-concepts/the-basics/what-is-an-image.md)
- [Docker Compose란 무엇인가요?](../docker-concepts/the-basics/what-is-docker-compose.md)
- [레지스트리란 무엇인가요?](../docker-concepts/the-basics/what-is-a-registry.md)

언어별 [Docker 가이드](https://docs.docker.com/guides/)를 골라 자신의 애플리케이션을 컨테이너화해 보세요.
