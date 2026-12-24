<!-- 원문: https://docs.docker.com/engine/manage-resources/pruning/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용하지 않는 Docker 객체 정리하기

Docker는 이미지, 컨테이너, 볼륨, 네트워크, 빌드 캐시 같은 사용하지 않는 객체를 정리하는 것(흔히 "가비지 컬렉션"이라고 함)에 보수적인 방식을 취합니다. 이런 객체는 일반적으로 Docker에 명시적으로 요청하지 않는 한 제거되지 않습니다. 그래서 Docker가 추가 디스크 공간을 사용할 수 있습니다. Docker는 객체 유형마다 `prune` 명령을 제공합니다. 또한 `docker system prune`을 사용해 (사용하지 않는 빌드 캐시를 포함한) 여러 유형의 객체를 한 번에 정리할 수 있습니다. 이 주제에서는 이런 `prune` 명령을 사용하는 방법을 보여 줍니다.

## 이미지 정리하기

`docker image prune` 명령을 사용하면 사용하지 않는 이미지를 정리할 수 있습니다. 기본적으로 `docker image prune`은 _dangling_ 이미지만 정리합니다. dangling 이미지는 태그가 없고 어떤 컨테이너도 참조하지 않는 이미지입니다. dangling 이미지를 제거하려면 다음과 같이 합니다.

```console
$ docker image prune

WARNING! This will remove all dangling images.
Are you sure you want to continue? [y/N] y
```

기존 컨테이너가 사용하지 않는 모든 이미지를 제거하려면 `-a` 플래그를 사용합니다.

```console
$ docker image prune -a

WARNING! This will remove all images without at least one container associated to them.
Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

`--filter` 플래그의 필터링 표현식을 사용해 정리할 이미지를 제한할 수 있습니다. 예를 들어 만든 지 24시간이 넘은 이미지만 대상으로 하려면 다음과 같이 합니다.

```console
$ docker image prune -a --filter "until=24h"
```

다른 필터링 표현식도 사용할 수 있습니다. 더 많은 예는 [`docker image prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/image/prune/)를 참고하세요.

## 컨테이너 정리하기

컨테이너를 중지해도 `--rm` 플래그로 시작하지 않았다면 자동으로 제거되지 않습니다. 중지된 컨테이너를 포함해 Docker 호스트의 모든 컨테이너를 보려면 `docker ps -a`를 사용합니다. 특히 개발 시스템에서는 컨테이너가 얼마나 많은지 놀랄 수 있습니다! 중지된 컨테이너의 쓰기 가능 레이어는 여전히 디스크 공간을 차지합니다. 정리하려면 `docker container prune` 명령을 사용할 수 있습니다.

```console
$ docker container prune

WARNING! This will remove all stopped containers.
Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

기본적으로 중지된 모든 컨테이너가 제거됩니다. `--filter` 플래그를 사용해 범위를 제한할 수 있습니다. 예를 들어 다음 명령은 24시간이 넘은 중지된 컨테이너만 제거합니다.

```console
$ docker container prune --filter "until=24h"
```

다른 필터링 표현식도 사용할 수 있습니다. 더 많은 예는 [`docker container prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/container/prune/)를 참고하세요.

## 볼륨 정리하기

볼륨은 하나 이상의 컨테이너가 사용할 수 있으며 Docker 호스트의 공간을 차지합니다. 볼륨을 자동으로 제거하면 데이터가 파괴될 수 있으므로 절대 자동으로 제거되지 않습니다.

```console
$ docker volume prune

WARNING! This will remove anonymous local volumes not used by at least one container.
Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

기본적으로 사용하지 않는 **익명** 볼륨만 제거됩니다. 컨테이너에 연결되지 않은 이름 있는 볼륨은 `--all` / `-a`를 전달하지 않는 한 그대로 둡니다. `--filter` 플래그로 범위를 제한할 수도 있습니다. 예를 들어 다음 명령은 `keep` 레이블이 지정되지 않은 볼륨만 제거합니다.

```console
$ docker volume prune --filter "label!=keep"
```

다른 필터링 표현식도 사용할 수 있습니다. 더 많은 예는 [`docker volume prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/volume/prune/)를 참고하세요.

## 네트워크 정리하기

Docker 네트워크는 디스크 공간을 많이 차지하지 않지만 `iptables` 규칙, 브리지 네트워크 장치, 라우팅 테이블 항목을 만듭니다. 이를 정리하려면 `docker network prune`을 사용해 어떤 컨테이너도 사용하지 않는 네트워크를 정리할 수 있습니다.

```console
$ docker network prune

WARNING! This will remove all networks not used by at least one container.
Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

기본적으로 사용하지 않는 모든 네트워크가 제거됩니다. `--filter` 플래그를 사용해 범위를 제한할 수 있습니다. 예를 들어 다음 명령은 24시간이 넘은 네트워크만 제거합니다.

```console
$ docker network prune --filter "until=24h"
```

다른 필터링 표현식도 사용할 수 있습니다. 더 많은 예는 [`docker network prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/network/prune/)를 참고하세요.

## 빌드 캐시 정리하기

`docker buildx prune`은 현재 선택된 빌더의 빌드 캐시를 제거합니다. 여러 빌더를 사용한다면 각 빌더가 자체 캐시를 유지하므로 `--builder` 플래그를 사용해 특정 빌더 인스턴스를 대상으로 지정하세요.

```console
$ docker buildx prune

WARNING! This will remove all dangling build cache.
Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

내부 이미지와 프런트엔드 이미지까지 제거하는 `--all`을 포함한 모든 옵션은 [`docker buildx prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/prune/)를 참고하세요.

## 모두 정리하기

`docker system prune` 명령은 이미지, 컨테이너, 네트워크, 사용하지 않는 빌드 캐시(BuildKit 캐시 마운트 포함)를 정리하는 단축 명령입니다. 볼륨은 기본적으로 정리되지 않습니다. 사용하지 않는 **익명** 볼륨도 제거하려면 `--volumes`를 추가하세요. 사용하지 않는 이름 있는 볼륨은 그대로 둡니다. 이것도 삭제하려면 `docker volume prune --all`을 사용하세요.

```console
$ docker system prune

WARNING! This will remove:
        - all stopped containers
        - all networks not used by at least one container
        - all dangling images
        - unused build cache

Are you sure you want to continue? [y/N] y
```

사용하지 않는 익명 볼륨도 정리하려면 `--volumes` 플래그를 추가합니다.

```console
$ docker system prune --volumes

WARNING! This will remove:
        - all stopped containers
        - all networks not used by at least one container
        - all anonymous volumes not used by at least one container
        - all dangling images
        - unused build cache

Are you sure you want to continue? [y/N] y
```

기본적으로 계속할지 묻는 프롬프트가 표시됩니다. 프롬프트를 건너뛰려면 `-f`나 `--force` 플래그를 사용합니다.

기본적으로 사용하지 않는 컨테이너와 네트워크가 dangling 이미지와 함께 제거됩니다. 사용하지 않는 태그된 이미지는 `-a` / `--all`도 전달하지 않는 한 유지됩니다. `--filter` 플래그로 범위를 더 제한할 수 있습니다. 예를 들어 다음 명령은 24시간이 넘은 항목을 제거합니다.

```console
$ docker system prune --filter "until=24h"
```

다른 필터링 표현식도 사용할 수 있습니다. 더 많은 예는 [`docker system prune` 레퍼런스](https://docs.docker.com/reference/cli/docker/system/prune/)를 참고하세요.
