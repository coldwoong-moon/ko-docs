<!-- 원문: https://docs.docker.com/engine/storage/volumes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 볼륨

볼륨은 Docker가 만들고 관리하는 컨테이너용 영속적인 데이터 저장소입니다. `docker volume create` 명령으로 볼륨을 명시적으로 만들거나, 컨테이너나 서비스를 만드는 동안 Docker가 볼륨을 만들 수 있습니다.

볼륨을 만들면 Docker 호스트의 디렉터리 안에 저장됩니다. 볼륨을 컨테이너에 마운트하면 이 디렉터리가 컨테이너에 마운트됩니다. 볼륨은 Docker가 관리하고 호스트 머신의 핵심 기능과 격리된다는 점을 제외하면 바인드 마운트가 동작하는 방식과 비슷합니다.

## 볼륨을 사용할 때

볼륨은 Docker 컨테이너가 생성하고 사용하는 데이터를 유지하는 데 선호되는 메커니즘입니다. [바인드 마운트](bind-mounts.md)는 호스트 머신의 디렉터리 구조와 OS에 의존하지만 볼륨은 Docker가 완전히 관리합니다. 볼륨은 다음과 같은 사용 사례에 적합합니다.

- 볼륨은 바인드 마운트보다 백업하거나 마이그레이션하기 쉽습니다.
- Docker CLI 명령이나 Docker API로 볼륨을 관리할 수 있습니다.
- 볼륨은 Linux 컨테이너와 Windows 컨테이너에서 모두 동작합니다.
- 볼륨은 여러 컨테이너 간에 더 안전하게 공유할 수 있습니다.
- 컨테이너나 빌드로 새 볼륨의 콘텐츠를 미리 채울 수 있습니다.
- 애플리케이션에 고성능 I/O가 필요한 경우에 적합합니다.

볼륨은 Docker가 완전히 관리하므로 호스트에서 파일에 접근해야 한다면 좋은 선택이 아닙니다. 컨테이너와 호스트 모두에서 파일이나 디렉터리에 접근해야 한다면 [바인드 마운트](bind-mounts.md)를 사용하세요.

볼륨은 사용하는 컨테이너의 크기를 늘리지 않으므로 컨테이너에 데이터를 직접 쓰는 것보다 나은 선택인 경우가 많습니다. 볼륨을 사용하면 속도도 더 빠릅니다. 컨테이너의 쓰기 가능 레이어에 쓰려면 파일 시스템을 관리하는 [스토리지 드라이버](drivers/index.md)가 필요합니다. 스토리지 드라이버는 Linux 커널을 사용해 유니언 파일 시스템을 제공합니다. 이 추가 추상화는 호스트 파일 시스템에 직접 쓰는 볼륨에 비해 성능을 떨어뜨립니다.

컨테이너가 영속적이지 않은 상태 데이터를 생성한다면 데이터를 어딘가에 영구적으로 저장하지 않고, 컨테이너의 쓰기 가능 레이어에 쓰는 것을 피해 컨테이너의 성능을 높이기 위해 [tmpfs 마운트](tmpfs.md)를 사용하는 것을 고려하세요.

볼륨은 `rprivate`(재귀적 비공개) 바인드 전파를 사용하며, 볼륨의 바인드 전파는 구성할 수 없습니다.

## 볼륨의 수명 주기

볼륨의 내용은 특정 컨테이너의 수명 주기 외부에 존재합니다. 컨테이너가 파기되면 쓰기 가능 레이어도 함께 파기됩니다. 볼륨을 사용하면 볼륨을 사용하는 컨테이너가 제거되더라도 데이터가 유지됩니다.

하나의 볼륨을 여러 컨테이너에 동시에 마운트할 수 있습니다. 볼륨을 사용하는 실행 중인 컨테이너가 없어도 Docker에서 볼륨을 계속 사용할 수 있으며 자동으로 제거되지 않습니다. `docker volume prune`으로 사용하지 않는 볼륨을 제거할 수 있습니다.

## 기존 데이터 위에 볼륨 마운트하기

파일이나 디렉터리가 있는 컨테이너 안의 디렉터리에 _비어 있지 않은 볼륨_을 마운트하면 기존 파일이 마운트로 가려집니다. Linux 호스트에서 `/mnt`에 파일을 저장한 다음 USB 드라이브를 `/mnt`에 마운트하는 것과 비슷합니다. USB 드라이브를 마운트 해제할 때까지 `/mnt`의 내용은 USB 드라이브의 내용으로 가려집니다.

컨테이너에서는 마운트를 제거해 가려진 파일을 다시 드러내는 간단한 방법이 없습니다. 가장 좋은 방법은 마운트 없이 컨테이너를 다시 만드는 것입니다.

파일이나 디렉터리가 있는 컨테이너 안의 디렉터리에 _빈 볼륨_을 마운트하면 기본적으로 이 파일이나 디렉터리가 볼륨으로 전파(복사)됩니다. 마찬가지로 컨테이너를 시작하면서 아직 존재하지 않는 볼륨을 지정하면 빈 볼륨이 만들어집니다. 다른 컨테이너가 필요로 하는 데이터를 미리 채우는 좋은 방법입니다.

Docker가 컨테이너의 기존 파일을 빈 볼륨으로 복사하지 않게 하려면 `volume-nocopy` 옵션을 사용하세요. [--mount 옵션](#options-for---mount)을 참고하세요.

## 이름 있는 볼륨과 익명 볼륨

볼륨은 이름이 있거나 익명일 수 있습니다. 익명 볼륨에는 해당 Docker 호스트 안에서 고유함이 보장되는 임의의 이름이 부여됩니다. 이름 있는 볼륨과 마찬가지로 익명 볼륨은 사용하는 컨테이너를 제거해도 유지되지만, 컨테이너를 만들 때 `--rm` 플래그를 사용하면 컨테이너와 연결된 익명 볼륨이 파기됩니다. [익명 볼륨 제거하기](#remove-anonymous-volumes)를 참고하세요.

익명 볼륨을 사용하는 컨테이너를 연속으로 여러 개 만들면 각 컨테이너가 자체 볼륨을 만듭니다. 익명 볼륨은 컨테이너 간에 자동으로 재사용되거나 공유되지 않습니다. 둘 이상의 컨테이너 간에 익명 볼륨을 공유하려면 임의의 볼륨 ID를 사용해 익명 볼륨을 마운트해야 합니다.

## 문법

`docker run` 명령으로 볼륨을 마운트하려면 `--mount`나 `--volume` 플래그를 사용할 수 있습니다.

```console
$ docker run --mount type=volume,src=<volume-name>,dst=<mount-path>
$ docker run --volume <volume-name>:<mount-path>
```

일반적으로 `--mount`를 권장합니다. 주된 차이는 `--mount` 플래그가 더 명시적이고 사용할 수 있는 모든 옵션을 지원한다는 점입니다.

다음과 같이 하려면 반드시 `--mount`를 사용해야 합니다.

- [볼륨 드라이버 옵션](#use-a-volume-driver) 지정하기
- [볼륨 하위 디렉터리](#mount-a-volume-subdirectory) 마운트하기
- Swarm 서비스에 볼륨 마운트하기

### --mount 옵션 {#options-for---mount}

`--mount` 플래그는 쉼표로 구분된 여러 키-값 쌍으로 이루어지며, 각각은 `<key>=<value>` 튜플입니다. 키의 순서는 중요하지 않습니다.

```console
$ docker run --mount type=volume[,src=<volume-name>],dst=<mount-path>[,<key>=<value>...]
```

`--mount type=volume`의 유효한 옵션은 다음과 같습니다.

| 옵션                           | 설명 |
| ------------------------------ | ---- |
| `source`, `src`                | 마운트의 소스입니다. 이름 있는 볼륨의 경우 볼륨의 이름입니다. 익명 볼륨의 경우 이 필드를 생략합니다. |
| `destination`, `dst`, `target` | 파일이나 디렉터리가 마운트되는 컨테이너 안의 경로입니다. |
| `volume-subpath`               | 컨테이너에 마운트할 볼륨 안 하위 디렉터리의 경로입니다. 볼륨을 컨테이너에 마운트하기 전에 하위 디렉터리가 볼륨에 존재해야 합니다. [볼륨 하위 디렉터리 마운트하기](#mount-a-volume-subdirectory)를 참고하세요. |
| `readonly`, `ro`               | 지정하면 볼륨이 [컨테이너에 읽기 전용으로 마운트](#use-a-read-only-volume)됩니다. |
| `volume-nocopy`                | 지정하면 볼륨이 비어 있을 때 대상의 데이터를 볼륨으로 복사하지 않습니다. 기본적으로 마운트된 볼륨이 비어 있으면 대상의 콘텐츠가 볼륨으로 복사됩니다. |
| `volume-opt`                   | 두 번 이상 지정할 수 있으며 옵션 이름과 값으로 이루어진 키-값 쌍을 받습니다. |

```console title="Example"
$ docker run --mount type=volume,src=myvolume,dst=/data,ro,volume-subpath=/foo
```

### --volume 옵션

`--volume` 또는 `-v` 플래그는 콜론 문자(`:`)로 구분된 세 필드로 이루어집니다. 필드는 올바른 순서여야 합니다.

```console
$ docker run -v [<volume-name>:]<mount-path>[:opts]
```

이름 있는 볼륨의 경우 첫 번째 필드는 볼륨의 이름이며 해당 호스트 머신에서 고유합니다. 익명 볼륨의 경우 첫 번째 필드를 생략합니다. 두 번째 필드는 파일이나 디렉터리가 마운트되는 컨테이너 안의 경로입니다.

세 번째 필드는 선택 사항이며 쉼표로 구분된 옵션 목록입니다. 데이터 볼륨과 함께 사용하는 `--volume`의 유효한 옵션은 다음과 같습니다.

| 옵션             | 설명 |
| ---------------- | ---- |
| `readonly`, `ro` | 지정하면 볼륨이 [컨테이너에 읽기 전용으로 마운트](#use-a-read-only-volume)됩니다. |
| `volume-nocopy`  | 지정하면 볼륨이 비어 있을 때 대상의 데이터를 볼륨으로 복사하지 않습니다. 기본적으로 마운트된 볼륨이 비어 있으면 대상의 콘텐츠가 볼륨으로 복사됩니다. |

```console title="Example"
$ docker run -v myvolume:/data:ro
```

## 볼륨 만들고 관리하기

바인드 마운트와 달리 어떤 컨테이너의 범위에도 속하지 않고 볼륨을 만들고 관리할 수 있습니다.

볼륨을 만듭니다.

```console
$ docker volume create my-vol
```

볼륨을 나열합니다.

```console
$ docker volume ls

local               my-vol
```

볼륨을 검사합니다.

```console
$ docker volume inspect my-vol
[
    {
        "Driver": "local",
        "Labels": {},
        "Mountpoint": "/var/lib/docker/volumes/my-vol/_data",
        "Name": "my-vol",
        "Options": {},
        "Scope": "local"
    }
]
```

볼륨을 제거합니다.

```console
$ docker volume rm my-vol
```

## 볼륨과 함께 컨테이너 시작하기

아직 존재하지 않는 볼륨으로 컨테이너를 시작하면 Docker가 볼륨을 만듭니다. 다음 예는 `myvol2` 볼륨을 컨테이너의 `/app/`에 마운트합니다.

다음 `-v`와 `--mount` 예의 결과는 같습니다. 첫 번째 예를 실행한 뒤 `devtest` 컨테이너와 `myvol2` 볼륨을 제거하지 않으면 둘 다 실행할 수 없습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      --name devtest \
      --mount source=myvol2,target=/app \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      --name devtest \
      -v myvol2:/app \
      nginx:latest
    ```

`docker inspect devtest`를 사용해 Docker가 볼륨을 만들고 올바르게 마운트했는지 확인합니다. `Mounts` 섹션을 찾아보세요.

```json
"Mounts": [
    {
        "Type": "volume",
        "Name": "myvol2",
        "Source": "/var/lib/docker/volumes/myvol2/_data",
        "Destination": "/app",
        "Driver": "local",
        "Mode": "",
        "RW": true,
        "Propagation": ""
    }
],
```

마운트가 볼륨이고, 올바른 소스와 대상이 표시되며, 마운트가 읽기-쓰기임을 보여 줍니다.

컨테이너를 중지하고 볼륨을 제거합니다. 볼륨 제거는 별도의 단계라는 점에 유의하세요.

```console
$ docker container stop devtest

$ docker container rm devtest

$ docker volume rm myvol2
```

## Docker Compose에서 볼륨 사용하기

다음 예는 볼륨이 있는 단일 Docker Compose 서비스를 보여 줍니다.

```yaml
services:
  frontend:
    image: node:lts
    volumes:
      - myapp:/home/node/app
volumes:
  myapp:
```

`docker compose up`을 처음 실행하면 볼륨이 만들어집니다. 이후에 명령을 실행하면 Docker가 같은 볼륨을 재사용합니다.

`docker volume create`로 Compose 외부에서 직접 볼륨을 만든 다음 `compose.yaml` 안에서 다음과 같이 참조할 수 있습니다.

```yaml
services:
  frontend:
    image: node:lts
    volumes:
      - myapp:/home/node/app
volumes:
  myapp:
    external: true
```

Compose에서 볼륨을 사용하는 방법에 대한 자세한 내용은 Compose 명세의 [볼륨](../../reference/compose-file/volumes.md) 절을 참고하세요.

### 볼륨이 있는 서비스 시작하기

서비스를 시작하고 볼륨을 정의하면 각 서비스 컨테이너는 자체 로컬 볼륨을 사용합니다. `local` 볼륨 드라이버를 사용하면 어떤 컨테이너도 이 데이터를 공유할 수 없습니다. 하지만 일부 볼륨 드라이버는 공유 스토리지를 지원합니다.

다음 예는 네 개의 복제본이 있는 `nginx` 서비스를 시작하며, 각 복제본은 `myvol2`라는 로컬 볼륨을 사용합니다.

```console
$ docker service create -d \
  --replicas=4 \
  --name devtest-service \
  --mount source=myvol2,target=/app \
  nginx:latest
```

`docker service ps devtest-service`를 사용해 서비스가 실행 중인지 확인합니다.

```console
$ docker service ps devtest-service

ID                  NAME                IMAGE               NODE                DESIRED STATE       CURRENT STATE            ERROR               PORTS
4d7oz1j85wwn        devtest-service.1   nginx:latest        moby                Running             Running 14 seconds ago
```

서비스를 제거해 실행 중인 태스크를 중지할 수 있습니다.

```console
$ docker service rm devtest-service
```

서비스를 제거해도 서비스가 만든 볼륨은 제거되지 않습니다. 볼륨 제거는 별도의 단계입니다.

### 컨테이너로 볼륨 채우기

새 볼륨을 만드는 컨테이너를 시작할 때 컨테이너의 마운트할 디렉터리(예: `/app/`)에 파일이나 디렉터리가 있으면 Docker가 디렉터리의 내용을 볼륨으로 복사합니다. 그런 다음 컨테이너가 볼륨을 마운트해 사용하며, 볼륨을 사용하는 다른 컨테이너도 미리 채워진 콘텐츠에 접근할 수 있습니다.

이를 보여 주기 위해 다음 예는 `nginx` 컨테이너를 시작하고 새 볼륨 `nginx-vol`을 컨테이너의 `/usr/share/nginx/html` 디렉터리 내용으로 채웁니다. Nginx는 이곳에 기본 HTML 콘텐츠를 저장합니다.

`--mount`와 `-v` 예의 최종 결과는 같습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      --name=nginxtest \
      --mount source=nginx-vol,destination=/usr/share/nginx/html \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      --name=nginxtest \
      -v nginx-vol:/usr/share/nginx/html \
      nginx:latest
    ```

두 예 가운데 하나를 실행한 뒤 다음 명령을 실행해 컨테이너와 볼륨을 정리합니다. 볼륨 제거는 별도의 단계라는 점에 유의하세요.

```console
$ docker container stop nginxtest

$ docker container rm nginxtest

$ docker volume rm nginx-vol
```

## 읽기 전용 볼륨 사용하기

일부 애플리케이션에서는 컨테이너가 볼륨에 써야 합니다. 어떤 경우에는 컨테이너가 데이터를 읽기만 하면 됩니다. 여러 컨테이너가 같은 볼륨을 마운트할 수 있습니다. 하나의 볼륨을 일부 컨테이너에는 `read-write`로, 다른 컨테이너에는 `read-only`로 동시에 마운트할 수 있습니다.

다음 예는 앞의 예를 바꾼 것입니다. 컨테이너 안의 마운트 지점 뒤에 (기본적으로 비어 있는) 옵션 목록에 `ro`를 추가해 디렉터리를 읽기 전용 볼륨으로 마운트합니다. 옵션이 여러 개 있으면 쉼표로 구분할 수 있습니다.

`--mount`와 `-v` 예의 결과는 같습니다.

=== "`--mount`"

    ```console
    $ docker run -d \
      --name=nginxtest \
      --mount source=nginx-vol,destination=/usr/share/nginx/html,readonly \
      nginx:latest
    ```

=== "`-v`"

    ```console
    $ docker run -d \
      --name=nginxtest \
      -v nginx-vol:/usr/share/nginx/html:ro \
      nginx:latest
    ```

`docker inspect nginxtest`를 사용해 Docker가 읽기 전용 마운트를 올바르게 만들었는지 확인합니다. `Mounts` 섹션을 찾아보세요.

```json
"Mounts": [
    {
        "Type": "volume",
        "Name": "nginx-vol",
        "Source": "/var/lib/docker/volumes/nginx-vol/_data",
        "Destination": "/usr/share/nginx/html",
        "Driver": "local",
        "Mode": "",
        "RW": false,
        "Propagation": ""
    }
],
```

컨테이너를 중지하고 제거한 다음 볼륨을 제거합니다. 볼륨 제거는 별도의 단계입니다.

```console
$ docker container stop nginxtest

$ docker container rm nginxtest

$ docker volume rm nginx-vol
```

## 볼륨 하위 디렉터리 마운트하기

볼륨을 컨테이너에 마운트할 때 `--mount` 플래그의 `volume-subpath` 매개변수로 사용할 볼륨의 하위 디렉터리를 지정할 수 있습니다. 지정한 하위 디렉터리는 컨테이너에 마운트하기 전에 볼륨에 존재해야 하며, 존재하지 않으면 마운트가 실패합니다.

`volume-subpath` 지정은 볼륨의 특정 부분만 컨테이너와 공유하려는 경우에 유용합니다. 예를 들어 여러 컨테이너가 실행 중이고 각 컨테이너의 로그를 공유 볼륨에 저장하려 한다고 가정하겠습니다. 공유 볼륨에 컨테이너마다 하위 디렉터리를 만들고 그 하위 디렉터리를 컨테이너에 마운트할 수 있습니다.

다음 예는 `logs` 볼륨을 만들고 볼륨 안에 `app1`과 `app2` 하위 디렉터리를 초기화합니다. 그런 다음 두 컨테이너를 시작하고 `logs` 볼륨의 하위 디렉터리를 각 컨테이너에 하나씩 마운트합니다. 이 예는 컨테이너의 프로세스가 `/var/log/app1`과 `/var/log/app2`에 로그를 쓴다고 가정합니다.

```console
$ docker volume create logs
$ docker run --rm \
  --mount src=logs,dst=/logs \
  alpine mkdir -p /logs/app1 /logs/app2
$ docker run -d \
  --name=app1 \
  --mount src=logs,dst=/var/log/app1,volume-subpath=app1 \
  app1:latest
$ docker run -d \
  --name=app2 \
  --mount src=logs,dst=/var/log/app2,volume-subpath=app2 \
  app2:latest
```

이 설정을 사용하면 컨테이너는 `logs` 볼륨의 별도 하위 디렉터리에 로그를 씁니다. 컨테이너는 다른 컨테이너의 로그에 접근할 수 없습니다.

## 머신 간에 데이터 공유하기

내결함성을 갖춘 애플리케이션을 만들 때는 같은 서비스의 여러 복제본이 같은 파일에 접근하도록 구성해야 할 수 있습니다.

![공유 스토리지](../../../../docker/engine/storage/images/volumes-shared-storage.webp)

애플리케이션을 개발할 때 이를 달성하는 방법은 여러 가지입니다. 하나는 Amazon S3 같은 클라우드 객체 스토리지 시스템에 파일을 저장하는 로직을 애플리케이션에 추가하는 것입니다. 다른 하나는 NFS나 Amazon S3 같은 외부 스토리지 시스템에 파일을 쓰는 것을 지원하는 드라이버로 볼륨을 만드는 것입니다.

볼륨 드라이버를 사용하면 하위 스토리지 시스템을 애플리케이션 로직에서 추상화할 수 있습니다. 예를 들어 서비스가 NFS 드라이버를 사용하는 볼륨을 쓴다면, 애플리케이션 로직을 바꾸지 않고도 데이터를 클라우드에 저장하는 것처럼 다른 드라이버를 사용하도록 서비스를 업데이트할 수 있습니다.

## 볼륨 드라이버 사용하기

`docker volume create`로 볼륨을 만들거나 아직 만들어지지 않은 볼륨을 사용하는 컨테이너를 시작할 때 볼륨 드라이버를 지정할 수 있습니다. 다음 예에서는 먼저 독립 실행형 볼륨을 만들 때, 그다음 새 볼륨을 만드는 컨테이너를 시작할 때 `rclone/docker-volume-rclone` 볼륨 드라이버를 사용합니다.

!!! note "Note"

    볼륨 드라이버가 쉼표로 구분된 목록을 옵션으로 받는다면 바깥쪽 CSV 파서에서 값을 이스케이프해야 합니다. `volume-opt`를 이스케이프하려면 큰따옴표(`"`)로 감싸고 전체 mount 매개변수를 작은따옴표(`'`)로 감쌉니다.

    예를 들어 `local` 드라이버는 `o` 매개변수에 마운트 옵션을 쉼표로 구분된 목록으로 받습니다. 이 예는 목록을 이스케이프하는 올바른 방법을 보여 줍니다.

    ```console
    $ docker service create \
     --mount 'type=volume,src=<VOLUME-NAME>,dst=<CONTAINER-PATH>,volume-driver=local,volume-opt=type=nfs,volume-opt=device=<nfs-server>:<nfs-path>,"volume-opt=o=addr=<nfs-address>,vers=4,soft,timeo=180,bg,tcp,rw"'
     --name myservice \
     <IMAGE>
    ```

### 초기 설정

다음 예는 두 개의 노드가 있고, 첫 번째 노드는 Docker 호스트이며 SSH로 두 번째 노드에 연결할 수 있다고 가정합니다.

Docker 호스트에 `rclone/docker-volume-rclone` 플러그인을 설치합니다.

```console
$ docker plugin install --grant-all-permissions rclone/docker-volume-rclone --alias rclone
```

### 볼륨 드라이버로 볼륨 만들기

이 예는 호스트 `1.2.3.4`의 `/remote` 디렉터리를 `rclonevolume`이라는 볼륨에 마운트합니다. 각 볼륨 드라이버에는 구성할 수 있는 옵션이 0개 이상 있을 수 있으며, 각각 `-o` 플래그로 지정합니다.

```console
$ docker volume create \
  -d rclone \
  --name rclonevolume \
  -o type=sftp \
  -o path=remote \
  -o sftp-host=1.2.3.4 \
  -o sftp-user=user \
  -o "sftp-password=$(cat file_containing_password_for_remote_host)"
```

이제 이 볼륨을 컨테이너에 마운트할 수 있습니다.

### 볼륨 드라이버로 볼륨을 만드는 컨테이너 시작하기

!!! note "Note"

    볼륨 드라이버에 옵션을 전달해야 한다면 `-v`가 아니라 `--mount` 플래그로 볼륨을 마운트해야 합니다.

```console
$ docker run -d \
  --name rclone-container \
  --mount type=volume,volume-driver=rclone,src=rclonevolume,target=/app,volume-opt=type=sftp,volume-opt=path=remote, volume-opt=sftp-host=1.2.3.4,volume-opt=sftp-user=user,volume-opt=-o "sftp-password=$(cat file_containing_password_for_remote_host)" \
  nginx:latest
```

### NFS 볼륨을 만드는 서비스 만들기

다음 예는 서비스를 만들 때 NFS 볼륨을 만드는 방법을 보여 줍니다. NFS 서버로 `10.0.0.10`을, NFS 서버에서 내보낸 디렉터리로 `/var/docker-nfs`를 사용합니다. 지정한 볼륨 드라이버가 `local`이라는 점에 유의하세요.

#### NFSv3

```console
$ docker service create -d \
  --name nfs-service \
  --mount 'type=volume,source=nfsvolume,target=/app,volume-driver=local,volume-opt=type=nfs,volume-opt=device=:/var/docker-nfs,volume-opt=o=addr=10.0.0.10' \
  nginx:latest
```

#### NFSv4

```console
$ docker service create -d \
    --name nfs-service \
    --mount 'type=volume,source=nfsvolume,target=/app,volume-driver=local,volume-opt=type=nfs,volume-opt=device=:/var/docker-nfs,"volume-opt=o=addr=10.0.0.10,rw,nfsvers=4,async"' \
    nginx:latest
```

### CIFS/Samba 볼륨 만들기

호스트에 마운트 지점을 구성하지 않고 Docker에서 Samba 공유를 직접 마운트할 수 있습니다.

```console
$ docker volume create \
	--driver local \
	--opt type=cifs \
	--opt device=//uxxxxx.your-server.de/backup \
	--opt o=addr=uxxxxx.your-server.de,username=uxxxxxxx,password=*****,file_mode=0777,dir_mode=0777 \
	--name cifs-volume
```

IP 대신 호스트 이름을 지정하면 `addr` 옵션이 필요합니다. 이렇게 하면 Docker가 호스트 이름 조회를 수행할 수 있습니다.

### 블록 스토리지 장치

외장 드라이브나 드라이브 파티션 같은 블록 스토리지 장치를 컨테이너에 마운트할 수 있습니다. 다음 예는 파일을 만들어 블록 스토리지 장치로 사용하는 방법과 블록 장치를 컨테이너 볼륨으로 마운트하는 방법을 보여 줍니다.

!!! important "Important"

    다음 절차는 예일 뿐입니다. 여기서 보여 주는 방법은 일반적인 관행으로 권장되지 않습니다. 무엇을 하는지 확신하지 못한다면 이 방법을 시도하지 마세요.

#### 블록 장치 마운트의 동작 방식

내부적으로 `local` 스토리지 드라이버를 사용하는 `--mount` 플래그는 Linux `mount` 시스템 호출을 호출하고 전달받은 옵션을 변경 없이 넘깁니다. Docker는 Linux 커널이 지원하는 네이티브 마운트 기능 위에 추가 기능을 구현하지 않습니다.

[Linux `mount` 명령](https://man7.org/linux/man-pages/man8/mount.8.html)에 익숙하다면 `--mount` 옵션이 다음과 같은 방식으로 `mount` 명령에 전달된다고 생각할 수 있습니다.

```console
$ mount -t <mount.volume-opt.type> <mount.volume-opt.device> <mount.dst> -o <mount.volume-opts.o>
```

더 자세히 설명하기 위해 다음 `mount` 명령 예를 살펴보세요. 이 명령은 `/dev/loop5` 장치를 시스템의 `/external-drive` 경로에 마운트합니다.

```console
$ mount -t ext4 /dev/loop5 /external-drive
```

다음 `docker run` 명령은 실행되는 컨테이너의 관점에서 비슷한 결과를 냅니다. 이 `--mount` 옵션으로 컨테이너를 실행하면 앞의 예에 있는 `mount` 명령을 실행한 것과 같은 방식으로 마운트가 설정됩니다.

```console
$ docker run \
  --mount='type=volume,dst=/external-drive,volume-driver=local,volume-opt=device=/dev/loop5,volume-opt=type=ext4'
```

컨테이너는 `/dev/loop5` 장치에 접근할 수 없으므로 컨테이너 안에서 `mount` 명령을 직접 실행할 수 없습니다. 그래서 `docker run` 명령이 `--mount` 옵션을 사용합니다.

#### 예: 컨테이너에 블록 장치 마운트하기

다음 단계에서는 `ext4` 파일 시스템을 만들어 컨테이너에 마운트합니다. 시스템의 파일 시스템 지원은 사용하는 Linux 커널 버전에 따라 다릅니다.

1. 파일을 만들고 공간을 할당합니다.

    ```console
    $ fallocate -l 1G disk.raw
    ```

2. `disk.raw` 파일에 파일 시스템을 만듭니다.

    ```console
    $ mkfs.ext4 disk.raw
    ```

3. 루프 장치를 만듭니다.

    ```console
    $ losetup -f --show disk.raw
    /dev/loop5
    ```

    !!! note "Note"

        `losetup`은 시스템을 재부팅하면 제거되거나 `losetup -d`로 수동으로 제거할 수 있는 임시 루프 장치를 만듭니다.

4. 루프 장치를 볼륨으로 마운트하는 컨테이너를 실행합니다.

    ```console
    $ docker run -it --rm \
      --mount='type=volume,dst=/external-drive,volume-driver=local,volume-opt=device=/dev/loop5,volume-opt=type=ext4' \
      ubuntu bash
    ```

    컨테이너가 시작되면 `/external-drive` 경로가 호스트 파일 시스템의 `disk.raw` 파일을 블록 장치로 마운트합니다.

5. 작업이 끝나고 장치가 컨테이너에서 마운트 해제되면 루프 장치를 분리해 호스트 시스템에서 장치를 제거합니다.

    ```console
    $ losetup -d /dev/loop5
    ```

## 데이터 볼륨 백업, 복원, 마이그레이션

볼륨은 백업, 복원, 마이그레이션에 유용합니다. `--volumes-from` 플래그를 사용해 해당 볼륨을 마운트하는 새 컨테이너를 만드세요.

### 볼륨 백업하기

예를 들어 `dbstore`라는 새 컨테이너를 만듭니다.

```console
$ docker run -v /dbdata --name dbstore ubuntu /bin/bash
```

다음 명령에서는 다음과 같이 합니다.

- 새 컨테이너를 시작하고 `dbstore` 컨테이너의 볼륨을 마운트합니다.
- 로컬 호스트 디렉터리를 `/backup`으로 마운트합니다.
- `dbdata` 볼륨의 내용을 `/backup` 디렉터리 안의 `backup.tar` 파일로 묶는 명령을 전달합니다.

```console
$ docker run --rm --volumes-from dbstore -v $(pwd):/backup ubuntu tar cvf /backup/backup.tar /dbdata
```

명령이 완료되고 컨테이너가 중지되면 `dbdata` 볼륨의 백업이 만들어집니다.

### 백업에서 볼륨 복원하기

방금 만든 백업을 같은 컨테이너나 다른 곳에서 만든 다른 컨테이너에 복원할 수 있습니다.

예를 들어 `dbstore2`라는 새 컨테이너를 만듭니다.

```console
$ docker run -v /dbdata --name dbstore2 ubuntu /bin/bash
```

그런 다음 새 컨테이너의 데이터 볼륨에서 백업 파일의 압축을 풉니다.

```console
$ docker run --rm --volumes-from dbstore2 -v $(pwd):/backup ubuntu bash -c "cd /dbdata && tar xvf /backup/backup.tar --strip 1"
```

이 기법을 사용하면 선호하는 도구로 백업, 마이그레이션, 복원 테스트를 자동화할 수 있습니다.

## 볼륨 제거하기

Docker 데이터 볼륨은 컨테이너를 삭제한 뒤에도 유지됩니다. 고려해야 할 볼륨 유형은 두 가지입니다.

- 이름 있는 볼륨에는 특정한 이름이 있습니다. 예를 들어 `awesome:/bar`에서 `awesome`이 이름입니다.
- 익명 볼륨에는 특정한 이름이 없습니다. 따라서 컨테이너를 삭제할 때 Docker Engine 데몬에 익명 볼륨을 제거하도록 지시할 수 있습니다.

### 익명 볼륨 제거하기

익명 볼륨을 자동으로 제거하려면 `--rm` 옵션을 사용합니다. 예를 들어 이 명령은 익명 `/foo` 볼륨을 만듭니다. 컨테이너를 제거하면 Docker Engine은 `/foo` 볼륨은 제거하지만 `awesome` 볼륨은 제거하지 않습니다.

`--rm` 옵션은 포그라운드 컨테이너와 분리된(`-d`) 컨테이너 모두에서 동작합니다. 익명 볼륨은 컨테이너가 종료될 때 정리됩니다.

```console
$ docker run --rm -v /foo -v awesome:/bar busybox top
```

!!! note "Note"

    다른 컨테이너가 `--volumes-from`으로 볼륨을 바인딩하면 볼륨 정의가 _복사_되며, 첫 번째 컨테이너를 제거한 뒤에도 익명 볼륨이 남습니다.

### 모든 볼륨 제거하기

사용하지 않는 모든 볼륨을 제거하고 공간을 확보하려면 다음과 같이 합니다.

```console
$ docker volume prune
```

## 다음 단계

- [바인드 마운트](bind-mounts.md)에 대해 알아보세요.
- [tmpfs 마운트](tmpfs.md)에 대해 알아보세요.
- [이미지 마운트](image-mounts.md)에 대해 알아보세요.
- [스토리지 드라이버](drivers/index.md)에 대해 알아보세요.
- [서드파티 볼륨 드라이버 플러그인](https://docs.docker.com/engine/extend/legacy_plugins/)에 대해 알아보세요.
