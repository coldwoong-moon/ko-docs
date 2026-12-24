<!-- 원문: https://github.com/docker/docs/blob/f8d4abc333036d7d71928bab49a417876d348966/content/get-started/docker-concepts/building-images/build-tag-and-publish-an-image.md | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 빌드, 태그 지정, 게시하기

<iframe src="https://www.youtube.com/embed/chiiGLlYRlY"></iframe>

## 설명

이 가이드에서는 다음을 배웁니다.

- 이미지 빌드하기 - `Dockerfile`을 기반으로 이미지를 빌드하는 과정
- 이미지에 태그 붙이기 - 이미지에 이름을 붙이는 과정. 이 이름은 이미지를 배포할 수 있는 위치도 결정합니다.
- 이미지 게시하기 - 컨테이너 레지스트리를 사용해 새로 만든 이미지를 배포하거나 공유하는 과정

### 이미지 빌드하기

이미지는 대개 Dockerfile을 사용해 빌드합니다. 가장 기본적인 `docker build` 명령은 다음과 같습니다.

```bash
docker build .
```

명령 끝의 `.`는 [빌드 컨텍스트](../../../build/concepts/context.md#what-is-a-build-context)의 경로나 URL을 제공합니다. 빌더는 이 위치에서 `Dockerfile`과 참조된 다른 파일을 찾습니다.

빌드를 실행하면 빌더는 필요한 경우 베이스 이미지를 가져온 다음 Dockerfile에 지정된 지시어를 실행합니다.

앞의 명령으로는 이미지에 이름이 붙지 않지만 출력에 이미지의 ID가 표시됩니다. 예를 들어 앞의 명령은 다음과 같은 출력을 만들 수 있습니다.

```console
$ docker build .
[+] Building 3.5s (11/11) FINISHED                                              docker:desktop-linux
 => [internal] load build definition from Dockerfile                                            0.0s
 => => transferring dockerfile: 308B                                                            0.0s
 => [internal] load metadata for docker.io/library/python:3.12                                  0.0s
 => [internal] load .dockerignore                                                               0.0s
 => => transferring context: 2B                                                                 0.0s
 => [1/6] FROM docker.io/library/python:3.12                                                    0.0s
 => [internal] load build context                                                               0.0s
 => => transferring context: 123B                                                               0.0s
 => [2/6] WORKDIR /usr/local/app                                                                0.0s
 => [3/6] RUN useradd app                                                                       0.1s
 => [4/6] COPY ./requirements.txt ./requirements.txt                                            0.0s
 => [5/6] RUN pip install --no-cache-dir --upgrade -r requirements.txt                          3.2s
 => [6/6] COPY ./app ./app                                                                      0.0s
 => exporting to image                                                                          0.1s
 => => exporting layers                                                                         0.1s
 => => writing image sha256:9924dfd9350407b3df01d1a0e1033b1e543523ce7d5d5e2c83a724480ebe8f00    0.0s
```

이 출력이 있으면 참조된 이미지를 사용해 컨테이너를 시작할 수 있습니다.

```console
docker run sha256:9924dfd9350407b3df01d1a0e1033b1e543523ce7d5d5e2c83a724480ebe8f00
```

이런 이름은 기억하기 어렵습니다. 이때 태그가 유용합니다.

### 이미지에 태그 붙이기

이미지에 태그를 붙이는 것은 이미지에 기억하기 쉬운 이름을 부여하는 방법입니다. 하지만 이미지 이름에는 구조가 있습니다. 전체 이미지 이름은 다음과 같은 구조입니다.

```text
[HOST[:PORT_NUMBER]/]PATH[:TAG]
```

- `HOST`: 이미지가 있는 레지스트리의 호스트 이름으로, 선택 사항입니다. 호스트를 지정하지 않으면 기본적으로 Docker의 공개 레지스트리인 `docker.io`를 사용합니다.
- `PORT_NUMBER`: 호스트 이름을 제공한 경우의 레지스트리 포트 번호입니다.
- `PATH`: 슬래시로 구분된 구성 요소로 이루어진 이미지의 경로입니다. Docker Hub에서는 `[NAMESPACE/]REPOSITORY` 형식을 따르며, 네임스페이스는 사용자나 조직의 이름입니다. 네임스페이스를 지정하지 않으면 Docker Official Images의 네임스페이스인 `library`를 사용합니다.
- `TAG`: 이미지의 버전이나 변형을 구분하는 데 보통 사용하는, 사람이 읽을 수 있는 사용자 지정 식별자입니다. 태그를 지정하지 않으면 기본적으로 `latest`를 사용합니다.

이미지 이름의 몇 가지 예는 다음과 같습니다.

- `nginx`는 `docker.io/library/nginx:latest`와 같습니다. `docker.io` 레지스트리, `library` 네임스페이스, `nginx` 이미지 저장소, `latest` 태그에서 이미지를 가져옵니다.
- `docker/welcome-to-docker`는 `docker.io/docker/welcome-to-docker:latest`와 같습니다. `docker.io` 레지스트리, `docker` 네임스페이스, `welcome-to-docker` 이미지 저장소, `latest` 태그에서 이미지를 가져옵니다.
- `ghcr.io/dockersamples/example-voting-app-vote:pr-311`은 GitHub Container Registry, `dockersamples` 네임스페이스, `example-voting-app-vote` 이미지 저장소, `pr-311` 태그에서 이미지를 가져옵니다.

빌드하면서 이미지에 태그를 붙이려면 `-t` 또는 `--tag` 플래그를 추가합니다.

```console
docker build -t my-username/my-image .
```

이미 이미지를 빌드했다면 [`docker image tag`](https://docs.docker.com/engine/reference/commandline/image_tag/) 명령으로 이미지에 다른 태그를 추가할 수 있습니다.

```console
docker image tag my-username/my-image another-username/another-image:v1
```

### 이미지 게시하기

이미지를 빌드하고 태그를 붙였으면 레지스트리로 푸시할 준비가 된 것입니다. 이를 위해 [`docker push`](https://docs.docker.com/engine/reference/commandline/image_push/) 명령을 사용합니다.

```console
docker push my-username/my-image
```

몇 초 안에 이미지의 모든 레이어가 레지스트리로 푸시됩니다.

> **인증 필요**
>
> 저장소로 이미지를 푸시하려면 먼저 인증해야 합니다. [docker login](https://docs.docker.com/engine/reference/commandline/login/) 명령을 사용하면 됩니다.

## 실습해 보기

이 실습 가이드에서는 제공된 Dockerfile로 간단한 이미지를 빌드해 Docker Hub로 푸시합니다.

### 준비하기

1. 샘플 애플리케이션을 가져옵니다.

    Git이 있다면 샘플 애플리케이션 저장소를 복제할 수 있습니다. 그렇지 않다면 샘플 애플리케이션을 내려받을 수 있습니다. 다음 옵션 중 하나를 선택하세요.

    === "Clone with git"

        터미널에서 다음 명령을 사용해 샘플 애플리케이션 저장소를 복제합니다.

        ```console
        $ git clone https://github.com/docker/getting-started-todo-app
        ```

    === "Download"

        소스를 내려받아 압축을 풉니다.

        [소스 내려받기](https://github.com/docker/getting-started-todo-app/raw/cd61f824da7a614a8298db503eed6630eeee33a3/app.zip)

2. Docker Desktop을 [내려받아 설치](https://www.docker.com/products/docker-desktop/)합니다.

3. 아직 Docker 계정이 없다면 [지금 만드세요](https://hub.docker.com/). 계정을 만든 다음 그 계정으로 Docker Desktop에 로그인합니다.

### 이미지 빌드하기

Docker Hub에 저장소가 있으니 이제 이미지를 빌드해 저장소로 푸시할 차례입니다.

1. 샘플 앱 저장소의 루트에서 터미널로 다음 명령을 실행합니다. `YOUR_DOCKER_USERNAME`을 자신의 Docker Hub 사용자 이름으로 바꿉니다.

    ```console
    $ docker build -t <YOUR_DOCKER_USERNAME>/concepts-build-image-demo .
    ```

    예를 들어 사용자 이름이 `mobywhale`이면 다음 명령을 실행합니다.

    ```console
    $ docker build -t mobywhale/concepts-build-image-demo .
    ```

2. 빌드가 끝나면 다음 명령으로 이미지를 확인할 수 있습니다.

    ```console
    $ docker image ls
    ```

    이 명령은 다음과 비슷한 출력을 만듭니다.

    ```plaintext
    REPOSITORY                             TAG       IMAGE ID       CREATED          SIZE
    mobywhale/concepts-build-image-demo    latest    746c7e06537f   24 seconds ago   354MB
    ```

3. [docker image history](https://docs.docker.com/reference/cli/docker/image/history/) 명령을 사용하면 이력(이미지가 만들어진 과정)을 확인할 수 있습니다.

    ```console
    $ docker image history mobywhale/concepts-build-image-demo
    ```

    그러면 다음과 비슷한 출력이 표시됩니다.

    ```plaintext
    IMAGE          CREATED         CREATED BY                                      SIZE      COMMENT
    f279389d5f01   8 seconds ago   CMD ["node" "./src/index.js"]                   0B        buildkit.dockerfile.v0
    <missing>      8 seconds ago   EXPOSE map[3000/tcp:{}]                         0B        buildkit.dockerfile.v0 
    <missing>      8 seconds ago   WORKDIR /app                                    8.19kB    buildkit.dockerfile.v0
    <missing>      4 days ago      /bin/sh -c #(nop)  CMD ["node"]                 0B
    <missing>      4 days ago      /bin/sh -c #(nop)  ENTRYPOINT ["docker-entry…   0B
    <missing>      4 days ago      /bin/sh -c #(nop) COPY file:4d192565a7220e13…   20.5kB
    <missing>      4 days ago      /bin/sh -c apk add --no-cache --virtual .bui…   7.92MB
    <missing>      4 days ago      /bin/sh -c #(nop)  ENV YARN_VERSION=1.22.19     0B
    <missing>      4 days ago      /bin/sh -c addgroup -g 1000 node     && addu…   126MB
    <missing>      4 days ago      /bin/sh -c #(nop)  ENV NODE_VERSION=20.12.0     0B
    <missing>      2 months ago    /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B
    <missing>      2 months ago    /bin/sh -c #(nop) ADD file:d0764a717d1e9d0af…   8.42MB
    ```

    이 출력은 이미지의 레이어를 보여 주며, 직접 추가한 레이어와 베이스 이미지에서 상속한 레이어를 구분해 줍니다.

### 이미지 푸시하기

이미지를 빌드했으니 이제 레지스트리로 푸시할 차례입니다.

1. [docker push](https://docs.docker.com/reference/cli/docker/image/push/) 명령으로 이미지를 푸시합니다.

    ```console
    $ docker push <YOUR_DOCKER_USERNAME>/concepts-build-image-demo
    ```

    `requested access to the resource is denied`가 표시되면 로그인했는지, 이미지 태그의 Docker 사용자 이름이 올바른지 확인하세요.

    잠시 후 이미지가 Docker Hub로 푸시됩니다.

## 추가 자료

이미지 빌드, 태그 지정, 게시에 대해 더 알아보려면 다음 자료를 참고하세요.

* [빌드 컨텍스트란 무엇인가요?](../../../build/concepts/context.md#what-is-a-build-context)
* [docker build 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/build/)
* [docker image tag 레퍼런스](https://docs.docker.com/reference/cli/docker/image/tag/)
* [docker push 레퍼런스](https://docs.docker.com/reference/cli/docker/image/push/)
* [레지스트리란 무엇인가요?](../the-basics/what-is-a-registry.md)

## 다음 단계

이미지를 빌드하고 게시하는 방법을 배웠으니 이제 Docker 빌드 캐시로 빌드 과정을 빠르게 만드는 방법을 배울 차례입니다.

[빌드 캐시 사용하기](using-the-build-cache.md)
