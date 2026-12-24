<!-- 원문: https://docs.docker.com/engine/storage/image-mounts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 마운트

[볼륨](volumes.md), [바인드 마운트](bind-mounts.md), [tmpfs 마운트](tmpfs.md)는 모두 컨테이너가 데이터를 읽고 쓸 수 있는 장소를 제공합니다. 이미지 마운트는 다릅니다. 디렉터리나 메모리 기반 파일 시스템을 마운트하는 대신 다른 이미지의 내용을 컨테이너에 마운트합니다.

이미지 마운트를 사용하면 두 번째 이미지의 파일 시스템이 컨테이너의 선택한 경로에 마운트됩니다. 컨테이너는 그 파일이 컨테이너 자체 이미지의 일부가 아니더라도 자체 파일 시스템과 함께 그 이미지의 파일을 읽을 수 있습니다. 한 이미지의 도구나 에셋을 다른 이미지를 실행하는 컨테이너로 가져오려 할 때 유용합니다.

이미지 마운트는 읽기 전용입니다. 마운트된 이미지는 절대 수정되지 않으며 컨테이너는 마운트에 쓸 수 없습니다.

!!! note "Note"

    이미지 마운트에는 [containerd 이미지 저장소](containerd.md)가 필요합니다.

## 이미지 마운트를 사용할 때

이미지 마운트는 다음과 같은 유형의 사용 사례에 적합합니다.

- 셸이나 일반적인 유틸리티가 없는 최소 이미지나 강화 이미지를 디버깅하는 경우. `busybox`처럼 도구가 풍부한 이미지를 실행 중인 컨테이너의 네임스페이스에 마운트하고 원본 이미지를 바꾸지 않고 그 도구를 실행할 수 있습니다. 실제 예는 [Docker Hardened Images로 디버깅하기](https://docs.docker.com/dhi/how-to/troubleshoot/)를 참고하세요.

- 이미지로 배포되고 다른 이미지를 실행하는 컨테이너가 사용하는 데이터 세트, 모델, 정적 콘텐츠 같은 읽기 전용 에셋을 공유하는 경우

- 선택적 도구를 별도의 이미지로 패키징하고 필요할 때만 마운트해 애플리케이션 이미지를 작게 유지하는 경우

## 기존 데이터 위에 마운트하기

파일이나 디렉터리가 있는 컨테이너 안의 디렉터리에 이미지를 마운트하면 기존 파일이 마운트로 가려집니다. Linux 호스트에서 `/mnt`에 파일을 저장한 다음 USB 드라이브를 `/mnt`에 마운트하는 것과 비슷합니다. USB 드라이브를 마운트 해제할 때까지 `/mnt`의 내용은 USB 드라이브의 내용으로 가려집니다.

컨테이너에서는 마운트를 제거해 가려진 파일을 다시 드러내는 간단한 방법이 없습니다. 가장 좋은 방법은 마운트 없이 컨테이너를 다시 만드는 것입니다.

## 고려 사항과 제약 조건

- 이미지 마운트는 항상 읽기 전용입니다. 컨테이너는 마운트된 이미지를 수정할 수 없으며 변경 사항은 어디에도 유지되지 않습니다.

- 소스 이미지는 데몬의 이미지 저장소에 이미 존재해야 합니다. 마운트를 만들 때 Docker는 소스 이미지를 자동으로 가져오지 않습니다. 이미지가 없으면 명령이 실패합니다.

    ```console
    $ docker run --mount type=image,source=busybox:musl,destination=/dbg alpine
    docker: Error response from daemon: No such image: busybox:musl
    ```

    먼저 `docker pull`로 이미지를 가져온 다음 마운트를 만드세요.

- 이미지 마운트에는 [containerd 이미지 저장소](containerd.md)가 필요합니다. 데몬이 클래식 스토리지 드라이버를 사용할 때는 사용할 수 없습니다.

- 이미지 마운트는 `--mount` 플래그로만 만들 수 있습니다. `--volume`(`-v`)에 해당하는 방법은 없습니다.

- 마운트된 이미지의 실행 파일을 실행하려면 컨테이너에 호환되는 런타임이 필요합니다. 동적으로 링크된 바이너리는 컨테이너가 일치하는 동적 링커와 공유 라이브러리를 제공하는 경우에만 실행됩니다. 예를 들어 glibc 기반 바이너리는 Alpine 같은 musl 기반 이미지에서 실패합니다. 정적으로 링크된 바이너리를 사용하거나 이미지의 데이터만 마운트하면 이런 제약을 피할 수 있습니다.

## 문법

`docker run` 명령으로 이미지를 마운트하려면 `type=image`와 함께 `--mount` 플래그를 사용합니다.

```console
$ docker run --mount type=image,src=<image-reference>,dst=<container-path>
```

`--mount` 플래그는 쉼표로 구분된 여러 키-값 쌍으로 이루어지며, 각각은 `<key>=<value>` 튜플입니다. 키의 순서는 중요하지 않습니다.

```console
$ docker run --mount type=image,src=<image-reference>,dst=<container-path>[,<key>=<value>...]
```

### --mount 옵션

`--mount type=image`의 유효한 옵션은 다음과 같습니다.

| 옵션                           | 설명 |
| ------------------------------ | ---- |
| `source`, `src`                | 마운트할 이미지의 참조입니다. 예를 들면 `busybox`나 `busybox:musl`입니다. 이미지가 로컬에 존재해야 합니다. |
| `destination`, `dst`, `target` | 이미지가 마운트되는 컨테이너 안의 경로입니다. 절대 경로여야 합니다. |
| `image-subpath`                | 이미지 루트 대신 마운트할 소스 이미지 안의 경로입니다. [이미지의 하위 경로 마운트하기](#mount-a-subpath-of-an-image)를 참고하세요. |

```console title="Example"
$ docker run --mount type=image,src=busybox,dst=/dbg,image-subpath=bin
```

## 컨테이너에서 이미지 마운트 사용하기

다음 예는 Alpine 컨테이너를 실행하고 `busybox:musl` 이미지를 `/dbg`에 마운트합니다. 마운트를 만들 때 Docker가 소스 이미지를 가져오지 않으므로 먼저 가져오세요. 이 예에서는 바이너리가 musl 기반 Alpine 컨테이너와 호환되도록 musl 기반 BusyBox 이미지를 사용합니다.

```console
$ docker pull busybox:musl
$ docker run -d \
  -it \
  --name imgtest \
  --mount type=image,source=busybox:musl,destination=/dbg \
  alpine:latest
```

이제 컨테이너는 Alpine 이미지를 실행하면서 `/dbg`에서 BusyBox 도구를 읽을 수 있습니다.

```console
$ docker exec imgtest /dbg/bin/echo "hello from busybox"
hello from busybox
```

`docker inspect` 출력의 `Mounts` 섹션을 보고 마운트가 `image` 마운트인지 확인합니다.

```console
$ docker inspect imgtest --format '{{ json .Mounts }}'
[{"Type":"image","Name":"busybox:musl","Source":"/var/lib/docker/rootfs/overlayfs/...","Destination":"/dbg","Mode":"","RW":false,"Propagation":"rprivate"}]
```

마운트가 `image` 마운트이고, 소스가 `busybox:musl` 이미지이며, 읽기 전용(`"RW":false`)임을 보여 줍니다.

컨테이너를 중지하고 제거합니다.

```console
$ docker container rm -fv imgtest
```

## 이미지의 하위 경로 마운트하기

소스 이미지의 루트 대신 특정 디렉터리를 마운트하려면 `image-subpath` 옵션을 사용합니다. 예를 들어 `busybox` 이미지의 `bin` 디렉터리만 `/tools`에 마운트하려면 다음과 같이 합니다.

```console
$ docker run -d \
  -it \
  --name imgtest \
  --mount type=image,source=busybox,destination=/tools,image-subpath=bin \
  alpine:latest
```

컨테이너는 `/tools`에서 이미지의 `bin` 디렉터리 내용을 봅니다.

## Docker Compose에서 이미지 마운트 사용하기

이미지 마운트가 있는 단일 Docker Compose 서비스는 다음과 같습니다.

```yaml
services:
  app:
    image: alpine:latest
    volumes:
      - type: image
        source: busybox
        target: /dbg
```

이미지의 하위 경로를 마운트하려면 `image` 아래의 `subpath` 옵션을 사용합니다.

```yaml
services:
  app:
    image: alpine:latest
    volumes:
      - type: image
        source: busybox
        target: /tools
        image:
          subpath: bin
```

`image.subpath` 옵션은 Docker Compose 버전 2.35.0 이상에서 사용할 수 있습니다. Compose에서 `image` 유형의 마운트를 사용하는 방법에 대한 자세한 내용은 [volume 속성에 대한 Compose 레퍼런스](../../reference/compose-file/container-spec.md#volumes)를 참고하세요.

## 다음 단계

- [볼륨](volumes.md)에 대해 알아보세요.
- [바인드 마운트](bind-mounts.md)에 대해 알아보세요.
- [tmpfs 마운트](tmpfs.md)에 대해 알아보세요.
- [스토리지 드라이버](drivers/index.md)에 대해 알아보세요.
