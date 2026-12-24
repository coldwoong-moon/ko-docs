<!-- 원문: https://docs.docker.com/engine/storage/bind-mounts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바인드 마운트

바인드 마운트를 사용하면 호스트 머신의 파일이나 디렉터리가 호스트에서 컨테이너로 마운트됩니다. 반면 볼륨을 사용하면 호스트 머신에 있는 Docker의 스토리지 디렉터리 안에 새 디렉터리가 만들어집니다. Docker는 이 스토리지 위치를 만들고 유지 관리하지만, 컨테이너는 표준 파일 시스템 작업으로 직접 접근합니다.

## 바인드 마운트를 사용할 때

바인드 마운트는 다음과 같은 유형의 사용 사례에 적합합니다.

- Docker 호스트의 개발 환경과 컨테이너 간에 소스 코드나 빌드 아티팩트를 공유하는 경우

- 컨테이너에서 파일을 만들거나 생성하고 그 파일을 호스트의 파일 시스템에 유지하려는 경우

- 호스트 머신의 구성 파일을 컨테이너와 공유하는 경우. Docker는 기본적으로 호스트 머신의 `/etc/resolv.conf`를 각 컨테이너에 마운트해 컨테이너에 DNS 해석을 제공합니다.

바인드 마운트는 빌드에서도 사용할 수 있습니다. 호스트의 소스 코드를 빌드 컨테이너에 바인드 마운트해 프로젝트를 테스트하거나, 린트하거나, 컴파일할 수 있습니다.

## 기존 데이터 위에 바인드 마운트하기

파일이나 디렉터리가 있는 컨테이너 안의 디렉터리에 파일이나 디렉터리를 바인드 마운트하면 기존 파일이 마운트로 가려집니다. Linux 호스트에서 `/mnt`에 파일을 저장한 다음 USB 드라이브를 `/mnt`에 마운트하는 것과 비슷합니다. USB 드라이브를 마운트 해제할 때까지 `/mnt`의 내용은 USB 드라이브의 내용으로 가려집니다.

컨테이너에서는 마운트를 제거해 가려진 파일을 다시 드러내는 간단한 방법이 없습니다. 가장 좋은 방법은 마운트 없이 컨테이너를 다시 만드는 것입니다.

## 고려 사항과 제약 조건

- 바인드 마운트는 기본적으로 호스트의 파일에 대한 쓰기 권한을 가집니다.

    바인드 마운트를 사용할 때의 부작용 하나는 컨테이너에서 실행 중인 프로세스를 통해 중요한 시스템 파일이나 디렉터리를 만들거나, 수정하거나, 삭제하는 것을 포함해 호스트 파일 시스템을 변경할 수 있다는 점입니다. 이런 기능은 보안에 영향을 줄 수 있습니다. 예를 들어 호스트 시스템의 Docker가 아닌 프로세스에 영향을 줄 수 있습니다.

    `readonly`나 `ro` 옵션을 사용하면 컨테이너가 마운트에 쓰지 못하게 할 수 있습니다.

- 바인드 마운트는 클라이언트가 아니라 Docker 데몬 호스트에 만들어집니다.

    원격 Docker 데몬을 사용한다면 클라이언트 머신의 파일에 컨테이너에서 접근하는 바인드 마운트를 만들 수 없습니다.

    Docker Desktop의 경우 데몬은 네이티브 호스트에서 직접 실행되지 않고 Linux VM 안에서 실행됩니다. Docker Desktop에는 바인드 마운트를 투명하게 처리하는 내장 메커니즘이 있어 네이티브 호스트 파일 시스템 경로를 가상 머신에서 실행 중인 컨테이너와 공유할 수 있습니다.

- 바인드 마운트가 있는 컨테이너는 호스트에 강하게 묶입니다.

    바인드 마운트는 호스트 머신의 파일 시스템에 특정 디렉터리 구조가 있다는 것에 의존합니다. 이런 의존성 때문에 바인드 마운트가 있는 컨테이너는 같은 디렉터리 구조가 없는 다른 호스트에서 실행하면 실패할 수 있습니다.

## 문법

바인드 마운트를 만들려면 `--mount`나 `--volume` 플래그를 사용할 수 있습니다.

```console
$ docker run --mount type=bind,src=<host-path>,dst=<container-path>
$ docker run --volume <host-path>:<container-path>
```

일반적으로 `--mount`를 권장합니다. 주된 차이는 `--mount` 플래그가 더 명시적이고 사용할 수 있는 모든 옵션을 지원한다는 점입니다.

`--volume`을 사용해 Docker 호스트에 아직 존재하지 않는 파일이나 디렉터리를 바인드 마운트하면 Docker가 호스트에 디렉터리를 자동으로 만듭니다. 항상 디렉터리로 만들어집니다. Docker 데몬에 소스 디렉터리를 만들 권한이 없으면 컨테이너를 시작하기 전에 디렉터리를 만드세요.

기본적으로 `--mount`는 지정한 마운트 경로가 호스트에 존재하지 않아도 디렉터리를 자동으로 만들지 않습니다. 대신 오류가 발생합니다.

```console
$ docker run --mount type=bind,src=/dev/noexist,dst=/mnt/foo alpine
docker: Error response from daemon: invalid mount config for type "bind": bind source path does not exist: /dev/noexist.
```

`bind-create-src` 옵션을 사용하면 호스트에 소스 디렉터리가 없을 때 자동으로 만들 수 있습니다.

```console
$ docker run --mount type=bind,src=/home/user/mydir,dst=/mnt/foo,bind-create-src alpine
```

### --mount 옵션

`--mount` 플래그는 쉼표로 구분된 여러 키-값 쌍으로 이루어지며, 각각은 `<key>=<value>` 튜플입니다. 키의 순서는 중요하지 않습니다.

```console
$ docker run --mount type=bind,src=<host-path>,dst=<container-path>[,<key>=<value>...]
```

`--mount type=bind`의 유효한 옵션은 다음과 같습니다.

| 옵션                           | 설명 |
| ------------------------------ | ---- |
| `source`, `src`                | 호스트에 있는 파일이나 디렉터리의 위치입니다. 절대 경로나 상대 경로일 수 있습니다. |
| `destination`, `dst`, `target` | 파일이나 디렉터리가 마운트되는 컨테이너 안의 경로입니다. 절대 경로여야 합니다. |
| `readonly`, `ro`               | 지정하면 바인드 마운트가 [컨테이너에 읽기 전용으로 마운트](#use-a-read-only-bind-mount)됩니다. |
| `bind-propagation`             | 지정하면 [바인드 전파](#configure-bind-propagation)를 변경합니다. |
| `bind-create-src`              | 호스트에 소스 디렉터리가 없으면 자동으로 만듭니다. 기본적으로 데몬에 소스 경로가 없으면 `--mount`에서 오류가 발생합니다. |

```console title="Example"
$ docker run --mount type=bind,src=.,dst=/project,ro,bind-propagation=rshared
```

### --volume 옵션

`--volume` 또는 `-v` 플래그는 콜론 문자(`:`)로 구분된 세 필드로 이루어집니다. 필드는 올바른 순서여야 합니다.

```console
$ docker run -v <host-path>:<container-path>[:opts]
```

첫 번째 필드는 컨테이너에 바인드 마운트할 호스트의 경로입니다. 두 번째 필드는 파일이나 디렉터리가 마운트되는 컨테이너 안의 경로입니다.

세 번째 필드는 선택 사항이며 쉼표로 구분된 옵션 목록입니다. 바인드 마운트와 함께 사용하는 `--volume`의 유효한 옵션은 다음과 같습니다.

| 옵션                 | 설명 |
| -------------------- | ---- |
| `readonly`, `ro`     | 지정하면 바인드 마운트가 [컨테이너에 읽기 전용으로 마운트](#use-a-read-only-bind-mount)됩니다. |
| `z`, `Z`             | SELinux 레이블 지정을 구성합니다. [SELinux 레이블 구성하기](#configure-the-selinux-label)를 참고하세요. |
| `rprivate`(기본값)   | 이 마운트의 바인드 전파를 `rprivate`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |
| `private`            | 이 마운트의 바인드 전파를 `private`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |
| `rshared`            | 이 마운트의 바인드 전파를 `rshared`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |
| `shared`             | 이 마운트의 바인드 전파를 `shared`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |
| `rslave`             | 이 마운트의 바인드 전파를 `rslave`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |
| `slave`              | 이 마운트의 바인드 전파를 `slave`로 설정합니다. [바인드 전파 구성하기](#configure-bind-propagation)를 참고하세요. |

```console title="Example"
$ docker run -v .:/project:ro,rshared
```

## 바인드 마운트와 함께 컨테이너 시작하기

`source` 디렉터리가 있고, 소스 코드를 빌드하면 아티팩트가 다른 디렉터리 `source/target/`에 저장되는 경우를 생각해 보세요. 컨테이너가 `/app/`에서 아티팩트를 사용할 수 있게 하고, 개발 호스트에서 소스를 빌드할 때마다 컨테이너가 새 빌드에 접근하게 하고 싶습니다. 다음 명령을 사용해 `target/` 디렉터리를 컨테이너의 `/app/`에 바인드 마운트합니다. `source` 디렉터리 안에서 명령을 실행하세요. `$(pwd)` 하위 명령은 Linux나 macOS 호스트에서 현재 작업 디렉터리로 확장됩니다. Windows를 사용한다면 [Windows의 경로 변환](https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/)도 참고하세요.

다음 `--mount`와 `-v` 예의 결과는 같습니다. 첫 번째 예를 실행한 뒤 `devtest` 컨테이너를 제거하지 않으면 둘 다 실행할 수 없습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      --mount type=bind,source="$(pwd)"/target,target=/app \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      -v "$(pwd)"/target:/app \
      nginx:latest
    ```

`docker inspect devtest`를 사용해 바인드 마운트가 올바르게 만들어졌는지 확인합니다. `Mounts` 섹션을 찾아보세요.

```json
"Mounts": [
    {
        "Type": "bind",
        "Source": "/tmp/source/target",
        "Destination": "/app",
        "Mode": "",
        "RW": true,
        "Propagation": "rprivate"
    }
],
```

마운트가 `bind` 마운트이고, 올바른 소스와 대상이 표시되며, 마운트가 읽기-쓰기이고, 전파가 `rprivate`로 설정되어 있음을 보여 줍니다.

컨테이너를 중지하고 제거합니다.

```console
$ docker container rm -fv devtest
```

### 컨테이너의 비어 있지 않은 디렉터리에 마운트하기

컨테이너의 비어 있지 않은 디렉터리에 디렉터리를 바인드 마운트하면 디렉터리의 기존 내용이 바인드 마운트로 가려집니다. 새 이미지를 빌드하지 않고 애플리케이션의 새 버전을 테스트하려는 경우처럼 유용할 수 있습니다. 하지만 예상 밖의 결과가 될 수도 있으며, 이 동작은 [볼륨](volumes.md)의 동작과 다릅니다.

이 예는 극단적으로 만든 것으로, 컨테이너의 `/usr/` 디렉터리 내용을 호스트 머신의 `/tmp/` 디렉터리로 바꿉니다. 대부분의 경우 컨테이너가 동작하지 않게 됩니다.

`--mount`와 `-v` 예의 최종 결과는 같습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      -it \
      --name broken-container \
      --mount type=bind,source=/tmp,target=/usr \
      nginx:latest

    docker: Error response from daemon: oci runtime error: container_linux.go:262:
    starting container process caused "exec: \"nginx\": executable file not found in $PATH".
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      -it \
      --name broken-container \
      -v /tmp:/usr \
      nginx:latest

    docker: Error response from daemon: oci runtime error: container_linux.go:262:
    starting container process caused "exec: \"nginx\": executable file not found in $PATH".
    ```

컨테이너는 만들어지지만 시작되지 않습니다. 제거합니다.

```console
$ docker container rm broken-container
```

## 읽기 전용 바인드 마운트 사용하기

일부 개발 애플리케이션에서는 변경 사항이 Docker 호스트로 다시 전파되도록 컨테이너가 바인드 마운트에 써야 합니다. 어떤 경우에는 컨테이너에 읽기 권한만 필요합니다.

이 예는 앞의 예를 수정해, 컨테이너 안의 마운트 지점 뒤에 (기본적으로 비어 있는) 옵션 목록에 `ro`를 추가해 디렉터리를 읽기 전용 바인드 마운트로 마운트합니다. 옵션이 여러 개 있으면 쉼표로 구분합니다.

`--mount`와 `-v` 예의 결과는 같습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      --mount type=bind,source="$(pwd)"/target,target=/app,readonly \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      -v "$(pwd)"/target:/app:ro \
      nginx:latest
    ```

`docker inspect devtest`를 사용해 바인드 마운트가 올바르게 만들어졌는지 확인합니다. `Mounts` 섹션을 찾아보세요.

```json
"Mounts": [
    {
        "Type": "bind",
        "Source": "/tmp/source/target",
        "Destination": "/app",
        "Mode": "ro",
        "RW": false,
        "Propagation": "rprivate"
    }
],
```

컨테이너를 중지하고 제거합니다.

```console
$ docker container rm -fv devtest
```

## 재귀적 마운트

마운트가 들어 있는 경로를 바인드 마운트하면 기본적으로 그 하위 마운트도 바인드 마운트에 포함됩니다. 이 동작은 `--mount`의 `bind-recursive` 옵션으로 구성할 수 있습니다. 이 옵션은 `--mount` 플래그에서만 지원되며 `-v`나 `--volume`에서는 지원되지 않습니다.

바인드 마운트가 읽기 전용이면 Docker Engine은 하위 마운트도 읽기 전용으로 만들기 위해 최선을 다합니다. 이를 재귀적 읽기 전용 마운트라고 합니다. 재귀적 읽기 전용 마운트에는 Linux 커널 버전 5.12 이상이 필요합니다. 더 오래된 커널 버전을 실행한다면 하위 마운트는 기본적으로 자동으로 읽기-쓰기로 마운트됩니다. 5.12보다 이전 커널 버전에서 `bind-recursive=readonly` 옵션으로 하위 마운트를 읽기 전용으로 설정하려고 하면 오류가 발생합니다.

`bind-recursive` 옵션에 지원되는 값은 다음과 같습니다.

| 값                  | 설명 |
| :------------------ | :--- |
| `enabled`(기본값)   | 커널이 v5.12 이상이면 읽기 전용 마운트가 재귀적으로 읽기 전용이 됩니다. 그렇지 않으면 하위 마운트는 읽기-쓰기입니다. |
| `disabled`          | 하위 마운트가 무시됩니다(바인드 마운트에 포함되지 않습니다). |
| `writable`          | 하위 마운트가 읽기-쓰기입니다. |
| `readonly`          | 하위 마운트가 읽기 전용입니다. 커널 v5.12 이상이 필요합니다. |

## 바인드 전파 구성하기

바인드 전파의 기본값은 바인드 마운트와 볼륨 모두 `rprivate`입니다. 바인드 마운트에서만, 그리고 Linux 호스트 머신에서만 구성할 수 있습니다. 바인드 전파는 고급 주제이며 많은 사용자는 구성할 필요가 전혀 없습니다.

바인드 전파는 특정 바인드 마운트 안에서 만든 마운트가 그 마운트의 복제본으로 전파될 수 있는지를 가리킵니다. `/tmp`에도 마운트된 마운트 지점 `/mnt`를 생각해 보세요. 전파 설정은 `/tmp/a`의 마운트를 `/mnt/a`에서도 사용할 수 있는지 제어합니다. 각 전파 설정에는 대응하는 재귀적 설정이 있습니다. 재귀의 경우 `/tmp/a`가 `/foo`로도 마운트되어 있다고 생각해 보세요. 전파 설정은 `/mnt/a`와 `/tmp/a` 가운데 하나 또는 둘 다 존재할지를 제어합니다.

!!! note "Note"

    마운트 전파는 Docker Desktop에서 동작하지 않습니다.

| 전파 설정           | 설명 |
| :------------------ | :--- |
| `shared`            | 원본 마운트의 하위 마운트가 복제본 마운트에 노출되고, 복제본 마운트의 하위 마운트도 원본 마운트로 전파됩니다. |
| `slave`             | shared 마운트와 비슷하지만 한 방향으로만 동작합니다. 원본 마운트가 하위 마운트를 노출하면 복제본 마운트가 볼 수 있습니다. 하지만 복제본 마운트가 하위 마운트를 노출해도 원본 마운트는 볼 수 없습니다. |
| `private`           | 마운트가 비공개입니다. 그 안의 하위 마운트는 복제본 마운트에 노출되지 않고, 복제본 마운트의 하위 마운트도 원본 마운트에 노출되지 않습니다. |
| `rshared`           | shared와 같지만, 원본이나 복제본 마운트 지점 안에 중첩된 마운트 지점에도 양방향으로 전파가 확장됩니다. |
| `rslave`            | slave와 같지만, 원본이나 복제본 마운트 지점 안에 중첩된 마운트 지점에도 양방향으로 전파가 확장됩니다. |
| `rprivate`          | 기본값입니다. private와 같으며, 원본이나 복제본 마운트 지점 안의 어떤 마운트 지점도 어느 방향으로든 전파되지 않습니다. |

마운트 지점에 바인드 전파를 설정하려면 호스트 파일 시스템이 이미 바인드 전파를 지원해야 합니다.

바인드 전파에 대한 자세한 내용은 [공유 하위 트리에 대한 Linux 커널 문서](https://www.kernel.org/doc/Documentation/filesystems/sharedsubtree.txt)를 참고하세요.

다음 예는 `target/` 디렉터리를 컨테이너에 두 번 마운트하며, 두 번째 마운트는 `ro` 옵션과 `rslave` 바인드 전파 옵션을 모두 설정합니다.

`--mount`와 `-v` 예의 결과는 같습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      --mount type=bind,source="$(pwd)"/target,target=/app \
      --mount type=bind,source="$(pwd)"/target,target=/app2,readonly,bind-propagation=rslave \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      -it \
      --name devtest \
      -v "$(pwd)"/target:/app \
      -v "$(pwd)"/target:/app2:ro,rslave \
      nginx:latest
    ```

이제 `/app/foo/`를 만들면 `/app2/foo/`도 존재합니다.

## SELinux 레이블 구성하기

SELinux를 사용한다면 `z`나 `Z` 옵션을 추가해 컨테이너에 마운트되는 호스트 파일이나 디렉터리의 SELinux 레이블을 수정할 수 있습니다. 이는 호스트 머신의 파일이나 디렉터리 자체에 영향을 주며 Docker 범위 밖에서도 영향을 미칠 수 있습니다.

- `z` 옵션은 바인드 마운트 콘텐츠가 여러 컨테이너 간에 공유됨을 나타냅니다.
- `Z` 옵션은 바인드 마운트 콘텐츠가 비공개이며 공유되지 않음을 나타냅니다.

이 옵션을 사용할 때는 극도로 주의하세요. `/home`이나 `/usr` 같은 시스템 디렉터리를 `Z` 옵션으로 바인드 마운트하면 호스트 머신이 동작하지 않게 되며 호스트 머신 파일의 레이블을 수동으로 다시 지정해야 할 수 있습니다.

!!! important "Important"

    서비스에 바인드 마운트를 사용하면 SELinux 레이블(`:Z`와 `:z`)과 `:ro`가 무시됩니다. 자세한 내용은 [moby/moby #32579](https://github.com/moby/moby/issues/32579)를 참고하세요.

이 예는 `z` 옵션을 설정해 여러 컨테이너가 바인드 마운트의 내용을 공유할 수 있도록 지정합니다.

`--mount` 플래그로는 SELinux 레이블을 수정할 수 없습니다.

```console
$ docker run -d \
  -it \
  --name devtest \
  -v "$(pwd)"/target:/app:z \
  nginx:latest
```

## Docker Compose에서 바인드 마운트 사용하기

바인드 마운트가 있는 단일 Docker Compose 서비스는 다음과 같습니다.

```yaml
services:
  frontend:
    image: node:lts
    volumes:
      - type: bind
        source: ./static
        target: /opt/app/static
volumes:
  myapp:
```

Compose에서 `bind` 유형의 볼륨을 사용하는 방법에 대한 자세한 내용은 [volumes 최상위 요소에 대한 Compose 레퍼런스](../../reference/compose-file/volumes.md)와 [volume 속성에 대한 Compose 레퍼런스](../../reference/compose-file/container-spec.md#volumes)를 참고하세요.

## 다음 단계

- [볼륨](volumes.md)에 대해 알아보세요.
- [tmpfs 마운트](tmpfs.md)에 대해 알아보세요.
- [이미지 마운트](image-mounts.md)에 대해 알아보세요.
- [스토리지 드라이버](drivers/index.md)에 대해 알아보세요.
