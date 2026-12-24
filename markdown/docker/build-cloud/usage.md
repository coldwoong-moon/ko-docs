<!-- 원문: https://docs.docker.com/build-cloud/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Build Cloud로 빌드하기

Docker Build Cloud를 사용하여 빌드하려면 빌드 명령을 호출하고 `--builder` 플래그로 빌더 이름을 지정하세요.

```console
$ docker buildx build --builder cloud-<ORG>-<BUILDER_NAME> --tag <IMAGE> .
```

## 기본으로 사용하기

매번 `--builder` 플래그를 지정하지 않고 Docker Build Cloud를 사용하려면 클라우드 빌더를 기본 빌더로 설정하면 됩니다.

=== "CLI"

    다음 명령을 실행합니다.

    ```console
    $ docker buildx use cloud-<ORG>-<BUILDER_NAME> --global
    ```

=== "Docker Desktop"

    1. Docker Desktop 설정을 열고 **Builders** 탭으로 이동합니다.
    2. **Available builders** 아래에서 클라우드 빌더를 찾습니다.
    3. 드롭다운 메뉴를 열고 **Use**를 선택합니다.

`docker buildx use`로 기본 빌더를 변경하면 `docker buildx build` 명령의 기본 빌더만 변경됩니다. `docker build` 명령은 `--builder` 플래그를 명시적으로 지정하지 않는 한 계속 `default` 빌더를 사용합니다.

`make`와 같이 `docker build` 명령을 사용하는 빌드 스크립트를 사용한다면 빌드 명령을 `docker buildx build`로 바꾸세요. 또는 [`BUILDX_BUILDER` 환경 변수](../build/building/variables.md#buildx_builder)를 설정하여 `docker build`가 사용할 빌더를 지정할 수도 있습니다.

## Docker Compose와 함께 사용하기

`docker compose build`를 사용하여 Docker Build Cloud로 빌드하려면 먼저 클라우드 빌더를 선택된 빌더로 설정한 다음 빌드를 실행하세요.

!!! note "Note"

    Buildx 버전 0.37.0 이상이 설치되어 있는지 확인하세요. [사전 요구 사항](setup.md#prerequisites)을 참고하세요.

```console
$ docker buildx use cloud-<ORG>-<BUILDER_NAME>
$ docker compose build
```

`docker buildx use` 외에도 `docker compose build
--builder` 플래그나 [`BUILDX_BUILDER` 환경 변수](../build/building/variables.md#buildx_builder)를 사용하여 클라우드 빌더를 선택할 수 있습니다.

## 빌드 결과 로드하기

출력을 지정하지 않으면 Buildx는 태그가 없는 빌드 결과를 클라우드 빌드 캐시에 남겨 두고 Docker Engine으로 로드하지 않습니다. `--tag`를 사용하면, 빌드가 단일 플랫폼을 대상으로 하고 하나의 클라우드 노드에서 실행될 때 Buildx가 이미지를 자동으로 로드합니다. 명시적으로 로드를 요청하려면 `--load`를 사용하세요.

결과를 받는 Docker Engine 이미지 저장소는 대상 Docker 컨텍스트에 따라 결정됩니다. 로드 동작과 다른 출력 구성에 대한 자세한 내용은 [Docker Build Cloud에서 결과 로드하기](../build/exporters/index.md#load-results-from-docker-build-cloud)를 참고하세요.

멀티 플랫폼 이미지를 로드하는 대신 레지스트리로 푸시하려면 다음과 같이 합니다.

```console
$ docker buildx build --builder cloud-<ORG>-<BUILDER_NAME> \
  --platform linux/amd64,linux/arm64 \
  --tag <IMAGE> \
  --push .
```

태그가 지정된 결과를 Docker Engine으로 로드하는 대신 빌드 캐시에 유지하려면 `cacheonly` 내보내기 도구를 사용하세요.

```console
$ docker buildx build --builder cloud-<ORG>-<BUILDER_NAME> \
  --platform linux/amd64,linux/arm64 \
  --tag <IMAGE> \
  --output type=cacheonly .
```

## 다중 플랫폼 빌드

멀티 플랫폼 빌드를 실행하려면 `--platform` 플래그를 사용하여 빌드하려는 모든 플랫폼을 지정해야 합니다.

```console
$ docker buildx build --builder cloud-<ORG>-<BUILDER_NAME> \
  --platform linux/amd64,linux/arm64 \
  --tag <IMAGE> \
  --push .
```

플랫폼을 지정하지 않으면 클라우드 빌더는 로컬 환경과 일치하는 아키텍처용으로 자동으로 빌드합니다.

여러 플랫폼용 빌드에 대해 자세히 알아보려면 [멀티 플랫폼 빌드](../build/building/multi-platform.md)를 참고하세요.

## Docker Desktop의 클라우드 빌드

Docker Desktop [Builds 보기](../desktop/use-desktop/builds.md)는 별도의 설정 없이 Docker Build Cloud와 함께 작동합니다. 이 보기는 자신의 빌드뿐만 아니라 같은 빌더를 사용하는 팀 구성원이 시작한 빌드에 대한 정보도 표시할 수 있습니다.

공유 빌더를 사용하는 팀은 다음과 같은 정보를 볼 수 있습니다.

- 진행 중인 빌드와 완료된 빌드
- 빌드 구성, 통계, 의존성, 결과
- 빌드 소스(Dockerfile)
- 빌드 로그와 오류

따라서 서로 빌드 로그와 벤치마크를 주고받지 않고도 팀과 함께 문제를 해결하고 빌드 속도를 개선할 수 있습니다.

## Docker Build Cloud에서 시크릿 사용하기

인증용 자격 증명이나 토큰과 같은 빌드 시크릿을 Docker Build Cloud에서 사용하려면 `docker buildx` 명령에 `--secret`과 `--ssh` CLI 플래그를 사용하세요. 트래픽은 암호화되며 시크릿은 빌드 캐시에 절대 저장되지 않습니다.

!!! warning "Warning"

    빌드 인수를 잘못 사용하여 자격 증명, 인증 토큰, 기타 시크릿을 전달하고 있다면, 대신 [시크릿 마운트](../reference/cli/docker/buildx/build.md#secret)로 시크릿을 전달하도록 빌드를 리팩터링해야 합니다. 빌드 인수는 캐시에 저장되고 그 값은 증명을 통해 노출됩니다. 시크릿 마운트는 빌드 외부로 유출되지 않으며 증명에 절대 포함되지 않습니다.

자세한 내용은 다음을 참고하세요.

- [`docker buildx build --secret`](../reference/cli/docker/buildx/build.md#secret)
- [`docker buildx build --ssh`](../reference/cli/docker/buildx/build.md#ssh)

## 빌드 캐시 관리하기

Docker Build Cloud 캐시는 수동으로 관리할 필요가 없습니다. 시스템이 [가비지 컬렉션](../build/cache/garbage-collection.md)을 통해 대신 관리합니다.

스토리지 한도에 도달하면 오래된 캐시가 자동으로 제거됩니다. 현재 캐시 상태는 [`docker buildx du` 명령](../reference/cli/docker/buildx/du.md)으로 확인할 수 있습니다.

빌더의 캐시를 수동으로 지우려면 [`docker buildx prune` 명령](../reference/cli/docker/buildx/prune.md)을 사용하세요. 다른 빌더의 캐시를 정리할 때와 똑같이 작동합니다.

!!! warning "Warning"

    클라우드 빌더의 캐시를 정리하면 같은 빌더를 사용하는 다른 팀 구성원의 캐시도 제거됩니다.

## 기본 빌더에서 Docker Build Cloud 해제하기

클라우드 빌더를 기본 빌더로 설정했다가 기본 `docker` 빌더로 되돌리려면 다음 명령을 실행하세요.

```console
$ docker context use default
```

이 명령은 시스템에서 빌더를 제거하지 않습니다. 빌드를 실행할 때 자동으로 선택되는 빌더만 변경합니다.

## 내부 네트워크의 레지스트리

내부 네트워크에 있는 [비공개 레지스트리](builder-settings.md#private-resource-access)나 레지스트리 미러에서도 Docker Build Cloud를 사용할 수 있습니다.
