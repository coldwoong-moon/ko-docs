<!-- 원문: https://docs.docker.com/build/building/base-images/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 베이스 이미지

모든 Dockerfile은 베이스 이미지에서 시작합니다. 베이스는 이미지가 확장하는 대상 이미지입니다. Dockerfile에 있는 `FROM` 지시어의 내용을 가리킵니다.

```dockerfile
FROM debian
```

대부분의 경우 직접 베이스 이미지를 만들 필요가 없습니다. Docker Hub에는 빌드의 베이스 이미지로 사용하기에 적합한 방대한 Docker 이미지 라이브러리가 있습니다. [Docker 공식 이미지](../../docker-hub/image-library/trusted-content.md#docker-official-images)는 문서가 명확하고, 모범 사례를 장려하며, 정기적으로 업데이트됩니다. 신뢰할 수 있는 게시 파트너가 만들고 Docker가 검증한 [Docker 검증된 게시자](../../docker-hub/image-library/trusted-content.md#verified-publisher-images) 이미지도 있습니다.

## 베이스 이미지 만들기

이미지의 내용을 완전히 제어해야 한다면 원하는 Linux 배포판으로 직접 베이스 이미지를 만들거나, 특수한 `FROM scratch` 베이스를 사용할 수 있습니다.

```dockerfile
FROM scratch
```

`scratch` 이미지는 보통 애플리케이션에 필요한 것만 담은 최소 이미지를 만드는 데 사용합니다. [scratch로 최소 베이스 이미지 만들기](#create-a-minimal-base-image-using-scratch)를 참고하세요.

배포판 베이스 이미지를 만들려면 `tar` 파일로 패키징한 루트 파일 시스템을 `docker import`로 Docker에 가져오면 됩니다. 직접 베이스 이미지를 만드는 과정은 패키징하려는 Linux 배포판에 따라 다릅니다. [tar로 전체 이미지 만들기](#create-a-full-image-using-tar)를 참고하세요.

## scratch로 최소 베이스 이미지 만들기

예약된 최소 이미지인 `scratch`는 컨테이너를 빌드하기 위한 출발점 역할을 합니다. `scratch` 이미지를 사용하면 `Dockerfile`의 다음 명령이 이미지의 첫 번째 파일 시스템 레이어가 되기를 원한다는 것을 빌드 과정에 알리는 것입니다.

`scratch`는 [Docker Hub의 저장소](https://hub.docker.com/_/scratch)에 나타나지만, 가져오거나 실행할 수 없고 어떤 이미지에도 `scratch`라는 이름으로 태그를 붙일 수 없습니다. 대신 `Dockerfile`에서 참조할 수 있습니다. 예를 들어 `scratch`로 최소 컨테이너를 만들려면 다음과 같이 합니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM scratch
ADD hello /
CMD ["/hello"]
```

`hello`라는 실행 가능한 바이너리가 [빌드 컨텍스트](../concepts/context.md)의 루트에 있다고 가정합니다. 다음 `docker build` 명령으로 이 Docker 이미지를 빌드할 수 있습니다.

```console
$ docker build --tag hello .
```

새 이미지를 실행하려면 `docker run` 명령을 사용합니다.

```console
$ docker run --rm hello
```

이 예제 이미지는 `hello` 바이너리에 런타임 의존성이 없을 때만 성공적으로 실행됩니다. 컴퓨터 프로그램은 런타임 환경에 다른 특정 프로그램이나 자원이 있어야 하는 경우가 많습니다. 예를 들면 다음과 같습니다.

- 프로그래밍 언어 런타임
- 동적으로 링크된 C 라이브러리
- CA 인증서

베이스 이미지든 다른 이미지든 빌드할 때 고려해야 할 중요한 측면입니다. 작고 단순한 프로그램이 아니라면 `FROM scratch`로 베이스 이미지를 만드는 일이 어려울 수 있는 이유도 이것입니다. 한편으로는 이미지 크기와 공격 표면을 줄이기 위해 필요한 것만 이미지에 포함하는 것도 중요합니다.

## tar로 전체 이미지 만들기

일반적으로 베이스 이미지로 패키징하려는 배포판을 실행 중인 머신에서 시작합니다. 다만 Debian의 [Debootstrap](https://wiki.debian.org/Debootstrap)처럼 Ubuntu 이미지를 빌드하는 데도 쓸 수 있는 일부 도구에서는 이것이 필수가 아닙니다.

예를 들어 Ubuntu 24.04의 코드명인 `noble`을 사용해 Ubuntu 베이스 이미지를 만들려면 다음 명령을 실행합니다. `noble`을 가져오려는 Ubuntu 릴리스의 코드명으로 바꾸세요.

```dockerfile
$ sudo debootstrap noble noble > /dev/null
$ sudo tar -C noble -c . | docker import - noble

sha256:81ec9a55a92a5618161f68ae691d092bf14d700129093158297b3d01593f4ee3

$ docker run noble cat /etc/lsb-release

DISTRIB_ID=Ubuntu
DISTRIB_RELEASE=24.04
DISTRIB_CODENAME=noble
DISTRIB_DESCRIPTION="Ubuntu 24.04.2 LTS"
```

베이스 이미지를 만드는 예제 스크립트가 [Moby GitHub 저장소](https://github.com/moby/moby/blob/master/contrib)에 더 있습니다.

## 추가 자료

이미지 빌드와 Dockerfile 작성에 대한 자세한 내용은 다음을 참고하세요.

* [Dockerfile 레퍼런스](../../reference/dockerfile.md)
* [Dockerfile 모범 사례](best-practices.md)
* [Docker 공식 이미지](../../docker-hub/image-library/trusted-content.md#docker-official-images)
