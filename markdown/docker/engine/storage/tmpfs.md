<!-- 원문: https://docs.docker.com/engine/storage/tmpfs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# tmpfs 마운트

[볼륨](volumes.md)과 [바인드 마운트](bind-mounts.md)를 사용하면 호스트 머신과 컨테이너 간에 파일을 공유해 컨테이너가 중지된 뒤에도 데이터를 유지할 수 있습니다.

Linux에서 Docker를 실행한다면 세 번째 옵션으로 tmpfs 마운트가 있습니다. tmpfs 마운트로 컨테이너를 만들면 컨테이너가 쓰기 가능 레이어 외부에 파일을 만들 수 있습니다.

볼륨이나 바인드 마운트와 달리 tmpfs 마운트는 임시적이며 호스트 메모리에만 유지됩니다. 컨테이너가 중지되면 tmpfs 마운트가 제거되고 그곳에 쓴 파일은 유지되지 않습니다.

tmpfs는 데이터를 메모리에 저장하므로 그 사용량은 컨테이너의 메모리 cgroup 제한(`--memory` / Compose `mem_limit`)에 포함됩니다. 큰 `tmpfs-size`(또는 호스트에 마운트된 tmpfs)를 설정해도 그 제한을 넘는 추가 RAM이 컨테이너에 주어지지 않으며, 마운트를 가득 채우면 여전히 컨테이너에 OOM이 발생할 수 있습니다. 컨테이너의 메모리 메트릭에는 tmpfs 사용량이 포함됩니다. [런타임 메트릭](../containers/runmetrics.md)을 참고하세요.

tmpfs 마운트는 데이터를 호스트 머신에도 컨테이너 안에도 유지하고 싶지 않은 경우에 가장 적합합니다. 보안상의 이유이거나, 애플리케이션이 영속적이지 않은 상태 데이터를 대량으로 써야 할 때 컨테이너의 성능을 보호하기 위해서일 수 있습니다.

!!! important "Important"

    Docker의 tmpfs 마운트는 Linux 커널의 [tmpfs](https://en.wikipedia.org/wiki/Tmpfs)에 직접 매핑됩니다. 따라서 임시 데이터가 스왑 파일에 쓰여 파일 시스템에 남을 수 있습니다.

## 기존 데이터 위에 마운트하기

파일이나 디렉터리가 있는 컨테이너 안의 디렉터리에 tmpfs 마운트를 만들면 기존 파일이 마운트로 가려집니다. Linux 호스트에서 `/mnt`에 파일을 저장한 다음 USB 드라이브를 `/mnt`에 마운트하는 것과 비슷합니다. USB 드라이브를 마운트 해제할 때까지 `/mnt`의 내용은 USB 드라이브의 내용으로 가려집니다.

컨테이너에서는 마운트를 제거해 가려진 파일을 다시 드러내는 간단한 방법이 없습니다. 가장 좋은 방법은 마운트 없이 컨테이너를 다시 만드는 것입니다.

## tmpfs 마운트의 제한 사항

- 볼륨이나 바인드 마운트와 달리 tmpfs 마운트는 컨테이너 간에 공유할 수 없습니다.
- 이 기능은 Linux에서 Docker를 실행하는 경우에만 사용할 수 있습니다.
- tmpfs 마운트의 데이터는 컨테이너 메모리 제한에 포함됩니다. 큰 `size=` 값을 지정해도 그 제한이 늘어나지 않습니다.
- tmpfs에 권한을 설정하면 [컨테이너를 다시 시작한 뒤 재설정](https://github.com/docker/for-linux/issues/138)될 수 있습니다. 어떤 경우에는 [uid/gid 설정](https://github.com/docker/compose/issues/3425#issuecomment-423091370)이 해결 방법이 될 수 있습니다.

## 문법

`docker run` 명령으로 tmpfs를 마운트하려면 `--mount`나 `--tmpfs` 플래그를 사용할 수 있습니다.

```console
$ docker run --mount type=tmpfs,dst=<mount-path>
$ docker run --tmpfs <mount-path>
```

일반적으로 `--mount`를 권장합니다. 주된 차이는 `--mount` 플래그가 더 명시적이라는 점입니다. 반면 `--tmpfs`는 더 간결하고 더 많은 마운트 옵션을 설정할 수 있어 유연합니다.

`--tmpfs` 플래그는 스웜 서비스에 사용할 수 없습니다. `--mount`를 사용해야 합니다.

### --tmpfs 옵션

`--tmpfs` 플래그는 콜론 문자(`:`)로 구분된 두 필드로 이루어집니다.

```console
$ docker run --tmpfs <mount-path>[:opts]
```

첫 번째 필드는 tmpfs로 마운트할 컨테이너 경로입니다. 두 번째 필드는 선택 사항이며 마운트 옵션을 설정합니다. `--tmpfs`의 유효한 마운트 옵션은 다음과 같습니다.

| 옵션         | 설명 |
| ------------ | ---- |
| `ro`         | 읽기 전용 tmpfs 마운트를 만듭니다. |
| `rw`         | 읽기-쓰기 tmpfs 마운트를 만듭니다(기본 동작). |
| `nosuid`     | 실행 중에 `setuid`와 `setgid` 비트가 적용되지 않게 합니다. |
| `suid`       | 실행 중에 `setuid`와 `setgid` 비트가 적용되게 합니다(기본 동작). |
| `nodev`      | 장치 파일을 만들 수 있지만 동작하지 않습니다(접근하면 오류가 발생합니다). |
| `dev`        | 장치 파일을 만들 수 있고 완전히 동작합니다. |
| `exec`       | 마운트된 파일 시스템에서 실행 바이너리의 실행을 허용합니다. |
| `noexec`     | 마운트된 파일 시스템에서 실행 바이너리의 실행을 허용하지 않습니다. |
| `sync`       | 파일 시스템에 대한 모든 I/O를 동기적으로 수행합니다. |
| `async`      | 파일 시스템에 대한 모든 I/O를 비동기적으로 수행합니다(기본 동작). |
| `dirsync`    | 파일 시스템 안의 디렉터리 업데이트를 동기적으로 수행합니다. |
| `atime`      | 파일에 접근할 때마다 파일 접근 시간을 업데이트합니다. |
| `noatime`    | 파일에 접근할 때 파일 접근 시간을 업데이트하지 않습니다. |
| `diratime`   | 디렉터리에 접근할 때마다 디렉터리 접근 시간을 업데이트합니다. |
| `nodiratime` | 디렉터리에 접근할 때 디렉터리 접근 시간을 업데이트하지 않습니다. |
| `size`       | tmpfs 마운트의 크기를 지정합니다. 예: `size=64m` |
| `mode`       | tmpfs 마운트의 파일 모드(권한)를 지정합니다(예: `mode=1777`). |
| `uid`        | tmpfs 마운트 소유자의 사용자 ID를 지정합니다(예: `uid=1000`). |
| `gid`        | tmpfs 마운트 소유자의 그룹 ID를 지정합니다(예: `gid=1000`). |
| `nr_inodes`  | tmpfs 마운트의 최대 inode 수를 지정합니다(예: `nr_inodes=400k`). |
| `nr_blocks`  | tmpfs 마운트의 최대 블록 수를 지정합니다(예: `nr_blocks=1024`). |

```console title="Example"
$ docker run --tmpfs /data:noexec,size=1024,mode=1777
```

Linux mount 명령에서 사용할 수 있는 모든 tmpfs 마운트 기능이 `--tmpfs` 플래그에서 지원되는 것은 아닙니다. 고급 tmpfs 옵션이나 기능이 필요하면 특권 컨테이너를 사용하거나 Docker 외부에서 마운트를 구성해야 할 수 있습니다.

!!! caution "Caution"

    `--privileged`로 컨테이너를 실행하면 상승된 권한이 부여되어 호스트 시스템이 보안 위험에 노출될 수 있습니다. 꼭 필요한 경우에만, 신뢰할 수 있는 환경에서 이 옵션을 사용하세요.

```console
$ docker run --privileged -it debian sh
/# mount -t tmpfs -o <options> tmpfs /data
```

### --mount 옵션

`--mount` 플래그는 쉼표로 구분된 여러 키-값 쌍으로 이루어지며, 각각은 `<key>=<value>` 튜플입니다. 키의 순서는 중요하지 않습니다.

```console
$ docker run --mount type=tmpfs,dst=<mount-path>[,<key>=<value>...]
```

`--mount type=tmpfs`의 유효한 옵션은 다음과 같습니다.

| 옵션                           | 설명 |
| :----------------------------- | :--- |
| `destination`, `dst`, `target` | tmpfs로 마운트할 컨테이너 경로입니다. |
| `tmpfs-size`                   | tmpfs 마운트의 크기(바이트)입니다. 설정하지 않으면 tmpfs 볼륨의 기본 최대 크기는 호스트 전체 RAM의 50%입니다. |
| `tmpfs-mode`                   | tmpfs의 파일 모드를 8진수로 나타냅니다. 예를 들면 `700`이나 `0770`입니다. 기본값은 `1777`, 즉 누구나 쓸 수 있는 모드입니다. |

```console title="Example"
$ docker run --mount type=tmpfs,dst=/app,tmpfs-size=21474836480,tmpfs-mode=1770
```

## 컨테이너에서 tmpfs 마운트 사용하기

컨테이너에서 `tmpfs` 마운트를 사용하려면 `--tmpfs` 플래그를 사용하거나 `type=tmpfs`와 `destination` 옵션이 있는 `--mount` 플래그를 사용합니다. `tmpfs` 마운트에는 `source`가 없습니다. 다음 예는 Nginx 컨테이너의 `/app`에 `tmpfs` 마운트를 만듭니다. 첫 번째 예는 `--mount` 플래그를 사용하고 두 번째 예는 `--tmpfs` 플래그를 사용합니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      -it \
      --name tmptest \
      --mount type=tmpfs,destination=/app \
      nginx:latest
    ```

    `docker inspect` 출력의 `Mounts` 섹션을 보고 마운트가 `tmpfs` 마운트인지 확인합니다.

    ```console
    $ docker inspect tmptest --format '{{ json .Mounts }}'
    [{"Type":"tmpfs","Source":"","Destination":"/app","Mode":"","RW":true,"Propagation":""}]
    ```

=== "`--tmpfs`"

    ```console
    $ docker run -d \
      -it \
      --name tmptest \
      --tmpfs /app \
      nginx:latest
    ```

    `docker inspect` 출력의 `Mounts` 섹션을 보고 마운트가 `tmpfs` 마운트인지 확인합니다.

    ```console
    $ docker inspect tmptest --format '{{ json .Mounts }}'
    {"/app":""}
    ```

컨테이너를 중지하고 제거합니다.

```console
$ docker stop tmptest
$ docker rm tmptest
```

## 다음 단계

- [볼륨](volumes.md)에 대해 알아보세요.
- [바인드 마운트](bind-mounts.md)에 대해 알아보세요.
- [이미지 마운트](image-mounts.md)에 대해 알아보세요.
- [스토리지 드라이버](drivers/index.md)에 대해 알아보세요.
