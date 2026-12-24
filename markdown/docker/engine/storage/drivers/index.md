<!-- 원문: https://docs.docker.com/engine/storage/drivers/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스토리지 드라이버

!!! note "Note"

    이 페이지에서는 `overlay2` 같은 클래식 스토리지 드라이버를 설명합니다. Docker Engine 29.0 이상은 새로 설치할 때 기본적으로 [containerd 이미지 저장소](../containerd.md)를 사용하며, 이는 클래식 스토리지 드라이버 대신 스냅숏터를 사용합니다. Docker Engine 29.0 이상을 새로 설치해 실행 중이거나 containerd 이미지 저장소로 마이그레이션했다면, 이 페이지의 개념은 여전히 이미지 레이어의 동작 방식을 설명하지만 명령과 예는 시스템이 이미지를 저장하는 방식을 반영하지 않습니다. 운영 지침은 [containerd 이미지 저장소](../containerd.md)를 참고하세요.

스토리지 드라이버를 효과적으로 사용하려면 Docker가 이미지를 빌드하고 저장하는 방식과 컨테이너가 이 이미지를 사용하는 방식을 알아야 합니다. 이 정보를 바탕으로 애플리케이션의 데이터를 유지하는 가장 좋은 방법을 정보에 근거해 선택하고 그 과정에서 성능 문제를 피할 수 있습니다.

## 스토리지 드라이버와 Docker 볼륨 비교

Docker는 이미지 레이어를 저장하고 컨테이너의 쓰기 가능 레이어에 데이터를 저장하는 데 스토리지 드라이버를 사용합니다. 컨테이너의 쓰기 가능 레이어는 컨테이너가 삭제된 뒤에는 유지되지 않지만, 런타임에 생성되는 임시 데이터를 저장하기에 적합합니다. 스토리지 드라이버는 공간 효율성에 최적화되어 있지만, (스토리지 드라이버에 따라) 쓰기 속도가 네이티브 파일 시스템 성능보다 느리며, 특히 기록 시 복사 파일 시스템을 사용하는 스토리지 드라이버가 그렇습니다. 데이터베이스 스토리지처럼 쓰기가 많은 애플리케이션은 성능 오버헤드의 영향을 받으며, 특히 읽기 전용 레이어에 기존 데이터가 있으면 더욱 그렇습니다.

쓰기가 많은 데이터, 컨테이너의 수명을 넘어 유지되어야 하는 데이터, 컨테이너 간에 공유해야 하는 데이터에는 Docker 볼륨을 사용하세요. 볼륨을 사용해 데이터를 유지하고 성능을 개선하는 방법은 [볼륨 절](../volumes.md)을 참고하세요.

## 이미지와 레이어

Docker 이미지는 일련의 레이어로 구성됩니다. 각 레이어는 이미지의 Dockerfile에 있는 지시어를 나타냅니다. 맨 마지막 레이어를 제외한 각 레이어는 읽기 전용입니다. 다음 Dockerfile을 살펴보세요.

```dockerfile
# syntax=docker/dockerfile:1

FROM ubuntu:22.04
LABEL org.opencontainers.image.authors="org@example.com"
COPY . /app
RUN make /app
RUN rm -r $HOME/.cache
CMD python /app/app.py
```

이 Dockerfile에는 명령이 네 개 있습니다. 파일 시스템을 수정하는 명령은 새 레이어를 만듭니다. `FROM` 문은 `ubuntu:22.04` 이미지에서 레이어를 만들며 시작합니다. `LABEL` 명령은 이미지의 메타데이터만 수정하고 새 레이어를 만들지 않습니다. `COPY` 명령은 Docker 클라이언트의 현재 디렉터리에서 일부 파일을 추가합니다. 첫 번째 `RUN` 명령은 `make` 명령을 사용해 애플리케이션을 빌드하고 결과를 새 레이어에 씁니다. 두 번째 `RUN` 명령은 캐시 디렉터리를 제거하고 결과를 새 레이어에 씁니다. 마지막으로 `CMD` 지시어는 컨테이너 안에서 실행할 명령을 지정하며, 이미지의 메타데이터만 수정하므로 이미지 레이어를 만들지 않습니다.

각 레이어는 이전 레이어와의 차이 집합일 뿐입니다. 파일을 _추가_하는 것과 _제거_하는 것 모두 새 레이어를 만든다는 점에 유의하세요. 위 예에서 `$HOME/.cache` 디렉터리는 제거되지만 이전 레이어에서 여전히 사용할 수 있으며 이미지의 전체 크기에 더해집니다. 효율적인 이미지를 위해 Dockerfile을 최적화하는 방법은 [Dockerfile 작성 모범 사례](../../../build/building/best-practices.md)와 [다단계 빌드 사용하기](../../../build/building/multi-stage.md) 절을 참고하세요.

레이어는 서로 위에 쌓입니다. 새 컨테이너를 만들면 기본 레이어 위에 새로운 쓰기 가능 레이어를 추가합니다. 이 레이어를 흔히 "컨테이너 레이어"라고 합니다. 새 파일 쓰기, 기존 파일 수정, 파일 삭제처럼 실행 중인 컨테이너에 이루어진 모든 변경은 이 얇은 쓰기 가능 컨테이너 레이어에 기록됩니다. 아래 다이어그램은 `ubuntu:15.04` 이미지를 기반으로 하는 컨테이너를 보여 줍니다.

![Ubuntu 이미지를 기반으로 하는 컨테이너의 레이어](../../../../../docker/engine/storage/drivers/images/container-layers.webp)

스토리지 드라이버는 이런 레이어가 서로 상호 작용하는 방식의 세부 사항을 처리합니다. 서로 다른 상황에서 장단점이 있는 여러 스토리지 드라이버를 사용할 수 있습니다.

## 컨테이너와 레이어

컨테이너와 이미지의 가장 큰 차이는 맨 위의 쓰기 가능 레이어입니다. 새 데이터를 추가하거나 기존 데이터를 수정하는 컨테이너의 모든 쓰기는 이 쓰기 가능 레이어에 저장됩니다. 컨테이너가 삭제되면 쓰기 가능 레이어도 삭제됩니다. 기본 이미지는 바뀌지 않습니다.

각 컨테이너에는 자체 쓰기 가능 컨테이너 레이어가 있고 모든 변경이 이 컨테이너 레이어에 저장되므로, 여러 컨테이너가 같은 기본 이미지에 대한 접근을 공유하면서도 자체 데이터 상태를 가질 수 있습니다. 아래 다이어그램은 같은 Ubuntu 15.04 이미지를 공유하는 여러 컨테이너를 보여 줍니다.

![같은 이미지를 공유하는 컨테이너](../../../../../docker/engine/storage/drivers/images/sharing-layers.webp)

Docker는 스토리지 드라이버를 사용해 이미지 레이어와 쓰기 가능 컨테이너 레이어의 내용을 관리합니다. 각 스토리지 드라이버는 구현을 다르게 처리하지만, 모든 드라이버는 쌓을 수 있는 이미지 레이어와 기록 시 복사(CoW) 전략을 사용합니다.

!!! note "Note"

    여러 컨테이너가 정확히 같은 데이터에 공유 접근해야 한다면 Docker 볼륨을 사용하세요. 볼륨에 대해 알아보려면 [볼륨 절](../volumes.md)을 참고하세요.

## 디스크의 컨테이너 크기

실행 중인 컨테이너의 대략적인 크기를 보려면 `docker ps -s` 명령을 사용할 수 있습니다. 크기와 관련된 열은 두 개입니다.

- `size`: 각 컨테이너의 쓰기 가능 레이어에 사용되는 (디스크의) 데이터 양입니다.
- `virtual size`: 컨테이너가 사용하는 읽기 전용 이미지 데이터의 양에 컨테이너의 쓰기 가능 레이어 `size`를 더한 값입니다. 여러 컨테이너가 읽기 전용 이미지 데이터의 일부 또는 전부를 공유할 수 있습니다. 같은 이미지에서 시작한 두 컨테이너는 읽기 전용 데이터를 100% 공유하고, 공통 레이어가 있는 서로 다른 이미지의 두 컨테이너는 그 공통 레이어를 공유합니다. 따라서 가상 크기를 단순히 합산할 수 없습니다. 그러면 전체 디스크 사용량을 적지 않은 양만큼 과대평가할 수 있습니다.

디스크에서 실행 중인 모든 컨테이너가 사용하는 전체 디스크 공간은 각 컨테이너의 `size`와 `virtual size` 값의 조합입니다. 여러 컨테이너를 정확히 같은 이미지에서 시작했다면, 이 컨테이너들의 전체 디스크 크기는 합계(컨테이너들의 `size`)에 이미지 크기 하나(`virtual size` - `size`)를 더한 값입니다.

또한 컨테이너가 디스크 공간을 차지할 수 있는 다음과 같은 추가 방식은 집계되지 않습니다.

- [로깅 드라이버](../../logging/index.md)가 저장하는 로그 파일에 사용되는 디스크 공간. 컨테이너가 많은 양의 로깅 데이터를 생성하고 로그 순환이 구성되어 있지 않으면 적지 않을 수 있습니다.
- 컨테이너가 사용하는 볼륨과 바인드 마운트
- 컨테이너의 구성 파일에 사용되는 디스크 공간(일반적으로 작음)
- 디스크에 기록되는 메모리(스와핑이 활성화된 경우)
- 실험적 체크포인트/복원 기능을 사용하는 경우 체크포인트

## 기록 시 복사(CoW) 전략

기록 시 복사는 최대 효율을 위해 파일을 공유하고 복사하는 전략입니다. 파일이나 디렉터리가 이미지 안의 하위 레이어에 있고 다른 레이어(쓰기 가능 레이어 포함)가 읽기 접근이 필요하면 기존 파일을 그대로 사용합니다. 다른 레이어가 처음으로 파일을 수정해야 할 때(이미지를 빌드하거나 컨테이너를 실행할 때) 파일이 그 레이어로 복사되어 수정됩니다. 그러면 I/O와 이후 각 레이어의 크기가 최소화됩니다. 이런 장점은 아래에서 더 자세히 설명합니다.

### 공유를 통한 더 작은 이미지

`docker pull`을 사용해 저장소에서 이미지를 가져오거나 아직 로컬에 없는 이미지로 컨테이너를 만들면, 각 레이어를 개별적으로 가져와 Docker의 로컬 스토리지 영역에 저장합니다. Linux 호스트에서는 일반적으로 `/var/lib/docker/`입니다. 다음 예에서 이런 레이어를 가져오는 것을 볼 수 있습니다.

```console
$ docker pull ubuntu:22.04
22.04: Pulling from library/ubuntu
f476d66f5408: Pull complete
8882c27f669e: Pull complete
d9af21273955: Pull complete
f5029279ec12: Pull complete
Digest: sha256:6120be6a2b7ce665d0cbddc3ce6eae60fe94637c6a66985312d1f02f63cc0bcd
Status: Downloaded newer image for ubuntu:22.04
docker.io/library/ubuntu:22.04
```

각 레이어는 Docker 호스트의 로컬 스토리지 영역 안에 있는 자체 디렉터리에 저장됩니다. 파일 시스템의 레이어를 살펴보려면 `/var/lib/docker/<storage-driver>`의 내용을 나열합니다. 이 예에서는 `overlay2` 스토리지 드라이버를 사용합니다.

```console
$ ls /var/lib/docker/overlay2
16802227a96c24dcbeab5b37821e2b67a9f921749cd9a2e386d5a6d5bc6fc6d3
377d73dbb466e0bc7c9ee23166771b35ebdbe02ef17753d79fd3571d4ce659d7
3f02d96212b03e3383160d31d7c6aeca750d2d8a1879965b89fe8146594c453d
ec1ec45792908e90484f7e629330666e7eee599f08729c93890a7205a6ba35f5
l
```

디렉터리 이름은 레이어 ID에 해당하지 않습니다.

이제 서로 다른 두 개의 Dockerfile이 있다고 가정해 보겠습니다. 첫 번째를 사용해 `acme/my-base-image:1.0`이라는 이미지를 만듭니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM alpine
RUN apk add --no-cache bash
```

두 번째는 `acme/my-base-image:1.0`을 기반으로 하지만 추가 레이어가 있습니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM acme/my-base-image:1.0
COPY . /app
RUN chmod +x /app/hello.sh
CMD /app/hello.sh
```

두 번째 이미지에는 첫 번째 이미지의 모든 레이어와 함께 `COPY`와 `RUN` 지시어가 만든 새 레이어, 읽기-쓰기 컨테이너 레이어가 들어 있습니다. Docker에는 이미 첫 번째 이미지의 모든 레이어가 있으므로 다시 가져올 필요가 없습니다. 두 이미지는 공통된 레이어를 공유합니다.

두 Dockerfile에서 이미지를 빌드하면 `docker image ls`와 `docker image history` 명령을 사용해 공유 레이어의 암호화 ID가 같은지 확인할 수 있습니다.

1. 새 디렉터리 `cow-test/`를 만들고 그 디렉터리로 이동합니다.

2. `cow-test/` 안에 다음 내용으로 `hello.sh`라는 새 파일을 만듭니다.

    ```bash
    #!/usr/bin/env bash
    echo "Hello world"
    ```

3. 위의 첫 번째 Dockerfile 내용을 `Dockerfile.base`라는 새 파일로 복사합니다.

4. 위의 두 번째 Dockerfile 내용을 `Dockerfile`이라는 새 파일로 복사합니다.

5. `cow-test/` 디렉터리에서 첫 번째 이미지를 빌드합니다. 명령 끝에 `.`을 포함하는 것을 잊지 마세요. 이는 `PATH`를 설정하며, 이미지에 추가해야 하는 파일을 어디에서 찾을지 Docker에 알려 줍니다.

    ```console
    $ docker build -t acme/my-base-image:1.0 -f Dockerfile.base .
    [+] Building 6.0s (11/11) FINISHED
    => [internal] load build definition from Dockerfile.base                                      0.4s
    => => transferring dockerfile: 116B                                                           0.0s
    => [internal] load .dockerignore                                                              0.3s
    => => transferring context: 2B                                                                0.0s
    => resolve image config for docker.io/docker/dockerfile:1                                     1.5s
    => [auth] docker/dockerfile:pull token for registry-1.docker.io                               0.0s
    => CACHED docker-image://docker.io/docker/dockerfile:1@sha256:9e2c9eca7367393aecc68795c671... 0.0s
    => [internal] load .dockerignore                                                              0.0s
    => [internal] load build definition from Dockerfile.base                                      0.0s
    => [internal] load metadata for docker.io/library/alpine:latest                               0.0s
    => CACHED [1/2] FROM docker.io/library/alpine                                                 0.0s
    => [2/2] RUN apk add --no-cache bash                                                          3.1s
    => exporting to image                                                                         0.2s
    => => exporting layers                                                                        0.2s
    => => writing image sha256:da3cf8df55ee9777ddcd5afc40fffc3ead816bda99430bad2257de4459625eaa   0.0s
    => => naming to docker.io/acme/my-base-image:1.0                                              0.0s
    ```

6. 두 번째 이미지를 빌드합니다.

    ```console
    $ docker build -t acme/my-final-image:1.0 -f Dockerfile .

    [+] Building 3.6s (12/12) FINISHED
    => [internal] load build definition from Dockerfile                                            0.1s
    => => transferring dockerfile: 156B                                                            0.0s
    => [internal] load .dockerignore                                                               0.1s
    => => transferring context: 2B                                                                 0.0s
    => resolve image config for docker.io/docker/dockerfile:1                                      0.5s
    => CACHED docker-image://docker.io/docker/dockerfile:1@sha256:9e2c9eca7367393aecc68795c671...  0.0s
    => [internal] load .dockerignore                                                               0.0s
    => [internal] load build definition from Dockerfile                                            0.0s
    => [internal] load metadata for docker.io/acme/my-base-image:1.0                               0.0s
    => [internal] load build context                                                               0.2s
    => => transferring context: 340B                                                               0.0s
    => [1/3] FROM docker.io/acme/my-base-image:1.0                                                 0.2s
    => [2/3] COPY . /app                                                                           0.1s
    => [3/3] RUN chmod +x /app/hello.sh                                                            0.4s
    => exporting to image                                                                          0.1s
    => => exporting layers                                                                         0.1s
    => => writing image sha256:8bd85c42fa7ff6b33902ada7dcefaaae112bf5673873a089d73583b0074313dd    0.0s
    => => naming to docker.io/acme/my-final-image:1.0                                              0.0s
    ```

7. 이미지의 크기를 확인합니다.

    ```console
    $ docker image ls

    REPOSITORY             TAG     IMAGE ID         CREATED               SIZE
    acme/my-final-image    1.0     8bd85c42fa7f     About a minute ago    7.75MB
    acme/my-base-image     1.0     da3cf8df55ee     2 minutes ago         7.75MB
    ```

8. 각 이미지의 이력을 확인합니다.

    ```console
    $ docker image history acme/my-base-image:1.0

    IMAGE          CREATED         CREATED BY                                      SIZE      COMMENT
    da3cf8df55ee   5 minutes ago   RUN /bin/sh -c apk add --no-cache bash # bui…   2.15MB    buildkit.dockerfile.v0
    <missing>      7 weeks ago     /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B
    <missing>      7 weeks ago     /bin/sh -c #(nop) ADD file:f278386b0cef68136…   5.6MB
    ```

    일부 단계는 크기가 없으며(`0B`), 이는 메타데이터만 변경하는 것이어서 이미지 레이어를 만들지 않고 메타데이터 자체 외에는 크기를 차지하지 않습니다. 위 출력은 이 이미지가 이미지 레이어 2개로 구성됨을 보여 줍니다.

    ```console
    $ docker image history  acme/my-final-image:1.0

    IMAGE          CREATED         CREATED BY                                      SIZE      COMMENT
    8bd85c42fa7f   3 minutes ago   CMD ["/bin/sh" "-c" "/app/hello.sh"]            0B        buildkit.dockerfile.v0
    <missing>      3 minutes ago   RUN /bin/sh -c chmod +x /app/hello.sh # buil…   39B       buildkit.dockerfile.v0
    <missing>      3 minutes ago   COPY . /app # buildkit                          222B      buildkit.dockerfile.v0
    <missing>      4 minutes ago   RUN /bin/sh -c apk add --no-cache bash # bui…   2.15MB    buildkit.dockerfile.v0
    <missing>      7 weeks ago     /bin/sh -c #(nop)  CMD ["/bin/sh"]              0B
    <missing>      7 weeks ago     /bin/sh -c #(nop) ADD file:f278386b0cef68136…   5.6MB
    ```

    첫 번째 이미지의 모든 단계가 최종 이미지에도 포함되어 있다는 점에 주목하세요. 최종 이미지에는 첫 번째 이미지의 레이어 두 개와 두 번째 이미지에서 추가된 레이어 두 개가 포함됩니다.

    `docker history` 출력의 `<missing>` 줄은 그 단계가 다른 시스템에서 빌드되어 Docker Hub에서 가져온 `alpine` 이미지의 일부이거나, BuildKit을 빌더로 사용해 빌드되었음을 나타냅니다. BuildKit 이전에는 "클래식" 빌더가 캐싱을 위해 단계마다 새로운 "중간" 이미지를 만들었고, `IMAGE` 열에 그 이미지의 ID가 표시되었습니다.

    BuildKit은 자체 캐싱 메커니즘을 사용하므로 더 이상 캐싱에 중간 이미지가 필요하지 않습니다. BuildKit의 다른 개선 사항에 대해 자세히 알아보려면 [BuildKit](../../../build/buildkit/index.md)을 참고하세요.

9. 각 이미지의 레이어를 확인합니다.

    `docker image inspect` 명령을 사용해 각 이미지에 있는 레이어의 암호화 ID를 봅니다.

    ```console
    $ docker image inspect --format "{{json .RootFS.Layers}}" acme/my-base-image:1.0
    [
      "sha256:72e830a4dff5f0d5225cdc0a320e85ab1ce06ea5673acfe8d83a7645cbd0e9cf",
      "sha256:07b4a9068b6af337e8b8f1f1dae3dd14185b2c0003a9a1f0a6fd2587495b204a"
    ]
    ```

    ```console
    $ docker image inspect --format "{{json .RootFS.Layers}}" acme/my-final-image:1.0
    [
      "sha256:72e830a4dff5f0d5225cdc0a320e85ab1ce06ea5673acfe8d83a7645cbd0e9cf",
      "sha256:07b4a9068b6af337e8b8f1f1dae3dd14185b2c0003a9a1f0a6fd2587495b204a",
      "sha256:cc644054967e516db4689b5282ee98e4bc4b11ea2255c9630309f559ab96562e",
      "sha256:e84fb818852626e89a09f5143dbc31fe7f0e0a6a24cd8d2eb68062b904337af4"
    ]
    ```

    두 이미지에서 처음 두 레이어가 동일하다는 점에 주목하세요. 두 번째 이미지는 레이어 두 개를 추가합니다. 공유 이미지 레이어는 `/var/lib/docker/`에 한 번만 저장되며, 이미지 레지스트리로 이미지를 푸시하고 가져올 때도 공유됩니다. 따라서 공유 이미지 레이어는 네트워크 대역폭과 스토리지를 줄일 수 있습니다.

    !!! tip "Tip"

        `--format` 옵션으로 Docker 명령의 출력 형식을 지정하세요.

        위 예에서는 `--format` 옵션과 함께 `docker image inspect` 명령을 사용해 JSON 배열 형식으로 레이어 ID를 봅니다. Docker 명령의 `--format` 옵션은 `awk`나 `sed` 같은 추가 도구 없이 출력에서 특정 정보를 추출하고 형식을 지정할 수 있는 강력한 기능입니다. `--format` 플래그를 사용해 docker 명령의 출력 형식을 지정하는 방법에 대해 자세히 알아보려면 [명령과 로그 출력 형식 지정하기 절](../../cli/formatting.md)을 참고하세요. 가독성을 위해 [`jq` 유틸리티](https://stedolan.github.io/jq/)를 사용해 JSON 출력을 보기 좋게 표시했습니다.

### 복사를 통한 효율적인 컨테이너

컨테이너를 시작하면 다른 레이어 위에 얇은 쓰기 가능 컨테이너 레이어가 추가됩니다. 컨테이너가 파일 시스템에 만드는 모든 변경은 여기에 저장됩니다. 컨테이너가 변경하지 않는 파일은 이 쓰기 가능 레이어로 복사되지 않습니다. 즉 쓰기 가능 레이어는 가능한 한 작습니다.

컨테이너의 기존 파일이 수정되면 스토리지 드라이버는 기록 시 복사 작업을 수행합니다. 구체적인 단계는 스토리지 드라이버에 따라 다릅니다. `overlay2` 드라이버의 경우 기록 시 복사 작업은 대략 다음 순서를 따릅니다.

- 이미지 레이어에서 업데이트할 파일을 검색합니다. 이 과정은 가장 새로운 레이어에서 시작해 한 번에 한 레이어씩 기본 레이어까지 내려갑니다. 결과를 찾으면 이후 작업의 속도를 높이기 위해 캐시에 추가합니다.
- 찾은 파일의 첫 번째 사본에 `copy_up` 작업을 수행해 파일을 컨테이너의 쓰기 가능 레이어로 복사합니다.
- 모든 수정은 이 파일 사본에 이루어지며, 컨테이너는 하위 레이어에 있는 파일의 읽기 전용 사본을 볼 수 없습니다.

Btrfs, ZFS와 다른 드라이버는 기록 시 복사를 다르게 처리합니다. 이런 드라이버의 방식에 대한 자세한 내용은 뒤에 나오는 상세 설명에서 읽을 수 있습니다.

데이터를 많이 쓰는 컨테이너는 그렇지 않은 컨테이너보다 더 많은 공간을 사용합니다. 대부분의 쓰기 작업이 컨테이너의 얇은 쓰기 가능 최상위 레이어에서 새 공간을 사용하기 때문입니다. 파일 권한이나 소유권 변경처럼 파일의 메타데이터를 변경해도 `copy_up` 작업이 발생해 파일이 쓰기 가능 레이어로 복제될 수 있다는 점에 유의하세요.

!!! tip "Tip"

    쓰기가 많은 애플리케이션에는 볼륨을 사용하세요.

    쓰기가 많은 애플리케이션의 데이터를 컨테이너에 저장하지 마세요. 쓰기가 많은 데이터베이스 같은 애플리케이션은 특히 읽기 전용 레이어에 기존 데이터가 있을 때 문제가 되는 것으로 알려져 있습니다.

    대신 실행 중인 컨테이너와 독립적이고 I/O에 효율적으로 설계된 Docker 볼륨을 사용하세요. 또한 볼륨은 컨테이너 간에 공유할 수 있으며 컨테이너의 쓰기 가능 레이어 크기를 늘리지 않습니다. 볼륨에 대해 알아보려면 [볼륨 사용하기](../volumes.md) 절을 참고하세요.

`copy_up` 작업은 눈에 띄는 성능 오버헤드를 일으킬 수 있습니다. 이 오버헤드는 사용 중인 스토리지 드라이버에 따라 다릅니다. 파일이 크거나 레이어가 많거나 디렉터리 트리가 깊으면 영향이 더 뚜렷할 수 있습니다. 각 `copy_up` 작업은 특정 파일이 처음 수정될 때만 발생하므로 이 영향은 완화됩니다.

기록 시 복사가 동작하는 방식을 확인하기 위해, 다음 절차에서는 앞서 빌드한 `acme/my-final-image:1.0` 이미지를 기반으로 컨테이너 5개를 시작하고 얼마나 많은 공간을 차지하는지 살펴봅니다.

1. Docker 호스트의 터미널에서 다음 `docker run` 명령을 실행합니다. 끝에 있는 문자열은 각 컨테이너의 ID입니다.

    ```console
    $ docker run -dit --name my_container_1 acme/my-final-image:1.0 bash \
      && docker run -dit --name my_container_2 acme/my-final-image:1.0 bash \
      && docker run -dit --name my_container_3 acme/my-final-image:1.0 bash \
      && docker run -dit --name my_container_4 acme/my-final-image:1.0 bash \
      && docker run -dit --name my_container_5 acme/my-final-image:1.0 bash

    40ebdd7634162eb42bdb1ba76a395095527e9c0aa40348e6c325bd0aa289423c
    a5ff32e2b551168b9498870faf16c9cd0af820edf8a5c157f7b80da59d01a107
    3ed3c1a10430e09f253704116965b01ca920202d52f3bf381fbb833b8ae356bc
    939b3bf9e7ece24bcffec57d974c939da2bdcc6a5077b5459c897c1e2fa37a39
    cddae31c314fbab3f7eabeb9b26733838187abc9a2ed53f97bd5b04cd7984a5a
    ```

2. `--size` 옵션과 함께 `docker ps` 명령을 실행해 컨테이너 5개가 실행 중인지 확인하고 각 컨테이너의 크기를 봅니다.

    ```console
    $ docker ps --size --format "table {{.ID}}\t{{.Image}}\t{{.Names}}\t{{.Size}}"

    CONTAINER ID   IMAGE                     NAMES            SIZE
    cddae31c314f   acme/my-final-image:1.0   my_container_5   0B (virtual 7.75MB)
    939b3bf9e7ec   acme/my-final-image:1.0   my_container_4   0B (virtual 7.75MB)
    3ed3c1a10430   acme/my-final-image:1.0   my_container_3   0B (virtual 7.75MB)
    a5ff32e2b551   acme/my-final-image:1.0   my_container_2   0B (virtual 7.75MB)
    40ebdd763416   acme/my-final-image:1.0   my_container_1   0B (virtual 7.75MB)
    ```

    위 출력은 모든 컨테이너가 이미지의 읽기 전용 레이어(7.75MB)를 공유하지만 컨테이너의 파일 시스템에 기록된 데이터가 없으므로 컨테이너에 추가 스토리지가 사용되지 않음을 보여 줍니다.

    ??? note "고급: 컨테이너에 사용되는 메타데이터와 로그 스토리지"

        !!! note "Note"

            이 단계에는 Linux 머신이 필요합니다. Docker 데몬의 파일 스토리지에 접근해야 하므로 Docker Desktop에서는 동작하지 않습니다.

        `docker ps`의 출력은 컨테이너의 쓰기 가능 레이어가 사용하는 디스크 공간에 대한 정보를 제공하지만, 각 컨테이너에 대해 저장된 메타데이터와 로그 파일에 대한 정보는 포함하지 않습니다.

        Docker 데몬의 스토리지 위치(기본값은 `/var/lib/docker`)를 살펴보면 더 자세한 내용을 알 수 있습니다.

        ```console
        $ sudo du -sh /var/lib/docker/containers/*

        36K  /var/lib/docker/containers/3ed3c1a10430e09f253704116965b01ca920202d52f3bf381fbb833b8ae356bc
        36K  /var/lib/docker/containers/40ebdd7634162eb42bdb1ba76a395095527e9c0aa40348e6c325bd0aa289423c
        36K  /var/lib/docker/containers/939b3bf9e7ece24bcffec57d974c939da2bdcc6a5077b5459c897c1e2fa37a39
        36K  /var/lib/docker/containers/a5ff32e2b551168b9498870faf16c9cd0af820edf8a5c157f7b80da59d01a107
        36K  /var/lib/docker/containers/cddae31c314fbab3f7eabeb9b26733838187abc9a2ed53f97bd5b04cd7984a5a
        ```

        이 컨테이너들은 각각 파일 시스템에서 36k의 공간만 차지합니다.

3. 컨테이너별 스토리지

    이를 보여 주기 위해 다음 명령을 실행해 `my_container_1`, `my_container_2`, `my_container_3` 컨테이너의 쓰기 가능 레이어에 있는 파일에 'hello'라는 단어를 씁니다.

    ```console
    $ for i in {1..3}; do docker exec my_container_$i sh -c 'printf hello > /out.txt'; done
    ```

    그 뒤에 `docker ps` 명령을 다시 실행하면 이 컨테이너들이 이제 각각 5바이트를 사용한다고 표시됩니다. 이 데이터는 각 컨테이너에 고유하며 공유되지 않습니다. 컨테이너의 읽기 전용 레이어는 영향을 받지 않으며 여전히 모든 컨테이너가 공유합니다.

    ```console
    $ docker ps --size --format "table {{.ID}}\t{{.Image}}\t{{.Names}}\t{{.Size}}"

    CONTAINER ID   IMAGE                     NAMES            SIZE
    cddae31c314f   acme/my-final-image:1.0   my_container_5   0B (virtual 7.75MB)
    939b3bf9e7ec   acme/my-final-image:1.0   my_container_4   0B (virtual 7.75MB)
    3ed3c1a10430   acme/my-final-image:1.0   my_container_3   5B (virtual 7.75MB)
    a5ff32e2b551   acme/my-final-image:1.0   my_container_2   5B (virtual 7.75MB)
    40ebdd763416   acme/my-final-image:1.0   my_container_1   5B (virtual 7.75MB)
    ```

앞의 예는 기록 시 복사 파일 시스템이 컨테이너를 효율적으로 만드는 데 어떻게 도움이 되는지 보여 줍니다. 기록 시 복사는 공간을 절약할 뿐 아니라 컨테이너 시작 시간도 줄입니다. 컨테이너(또는 같은 이미지의 여러 컨테이너)를 만들 때 Docker는 얇은 쓰기 가능 컨테이너 레이어만 만들면 됩니다.

새 컨테이너를 만들 때마다 Docker가 기본 이미지 스택 전체를 복사해야 한다면 컨테이너 생성 시간과 디스크 공간 사용량이 크게 늘어날 것입니다. 이는 가상 머신마다 하나 이상의 가상 디스크가 있는 가상 머신의 동작 방식과 비슷합니다. [`vfs` 스토리지](vfs-driver.md)는 CoW 파일 시스템이나 다른 최적화를 제공하지 않습니다. 이 스토리지 드라이버를 사용하면 컨테이너마다 이미지 데이터의 전체 사본이 만들어집니다.

## 관련 정보

- [볼륨](../volumes.md)
- [스토리지 드라이버 선택하기](select-storage-driver.md)
