<!-- 원문: https://docs.docker.com/build/builders/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌더

빌더는 빌드를 실행하는 데 사용할 수 있는 BuildKit 데몬입니다. BuildKit은 Dockerfile의 빌드 단계를 처리해 컨테이너 이미지나 다른 아티팩트를 만드는 빌드 엔진입니다.

빌더를 만들고 관리하고 검사할 수 있으며, 원격에서 실행되는 빌더에 연결할 수도 있습니다. 빌더와는 Docker CLI를 사용해 상호 작용합니다.

## 기본 빌더

Docker Engine은 빌드의 기본 백엔드가 되는 빌더를 자동으로 만듭니다. 이 빌더는 데몬에 번들된 BuildKit 라이브러리를 사용합니다. 이 빌더에는 구성이 필요하지 않습니다.

기본 빌더는 Docker 데몬과 그 [컨텍스트](../../engine/manage-resources/contexts.md)에 직접 연결됩니다. Docker 컨텍스트를 변경하면 `default` 빌더는 새 Docker 컨텍스트를 참조합니다.

## 빌드 드라이버

Buildx는 서로 다른 빌더 구성을 가리키는 [빌드 드라이버](drivers/index.md) 개념을 구현합니다. 데몬이 만든 기본 빌더는 [`docker` 드라이버](drivers/docker.md)를 사용합니다.

Buildx는 다음 빌드 드라이버를 지원합니다.

- `docker`: Docker 데몬에 번들된 BuildKit 라이브러리를 사용합니다.
- `docker-container`: Docker를 사용해 전용 BuildKit 컨테이너를 만듭니다.
- `kubernetes`: Kubernetes 클러스터에 BuildKit 파드를 만듭니다.
- `remote`: 수동으로 관리하는 BuildKit 데몬에 직접 연결합니다.

## 선택된 빌더

선택된 빌더는 빌드 명령을 실행할 때 기본적으로 사용되는 빌더를 가리킵니다.

빌드를 실행하거나 CLI를 사용해 어떤 방식으로든 빌더와 상호 작용할 때, 선택 사항인 `--builder` 플래그나 `BUILDX_BUILDER` [환경 변수](../building/variables.md#buildx_builder)를 사용해 이름으로 빌더를 지정할 수 있습니다. 빌더를 지정하지 않으면 선택된 빌더가 사용됩니다.

사용할 수 있는 빌더 인스턴스를 보려면 `docker buildx ls` 명령을 사용합니다. 빌더 이름 옆의 별표(`*`)는 선택된 빌더를 나타냅니다.

```console
$ docker buildx ls
NAME/NODE       DRIVER/ENDPOINT      STATUS   BUILDKIT PLATFORMS
default *       docker
  default       default              running  v0.11.6  linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
my_builder      docker-container
  my_builder0   default              running  v0.11.6  linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
```

### 다른 빌더 선택하기

빌더를 전환하려면 `docker buildx use <name>` 명령을 사용합니다.

이 명령을 실행한 뒤에는 빌드를 호출할 때 지정한 빌더가 자동으로 선택됩니다.

### `docker build`와 `docker buildx build`의 차이

`docker build`는 `docker buildx build`의 별칭이지만 두 명령 사이에는 미묘한 차이가 있습니다. Buildx에서는 빌드 클라이언트와 데몬(BuildKit)이 분리되어 있습니다. 즉 단일 클라이언트에서 여러 빌더, 심지어 원격 빌더도 사용할 수 있습니다.

`docker build` 명령은 이전 버전의 Docker CLI와의 하위 호환성을 보장하기 위해 항상 Docker Engine에 번들된 기본 빌더를 기본값으로 사용합니다. 반면 `docker buildx build` 명령은 빌드를 BuildKit에 보내기 전에 다른 빌더를 기본 빌더로 설정했는지 확인합니다.

기본이 아닌 빌더로 `docker build` 명령을 사용하려면 다음 가운데 하나로 빌더를 명시적으로 지정해야 합니다.

- `--builder` 플래그 사용:

    ```console
    $ docker build --builder my_builder .
    ```

- 또는 `BUILDX_BUILDER` 환경 변수 사용:

    ```console
    $ BUILDX_BUILDER=my_builder docker build .
    ```

일반적으로 사용자 지정 빌더를 사용하려면 `docker buildx build` 명령을 사용하는 것이 좋습니다. 그러면 [선택된 빌더](#selected-builder) 구성이 올바르게 해석됩니다.

## 추가 정보

- 빌더와 상호 작용하고 관리하는 방법은 [빌더 관리하기](manage.md)를 참고하세요.
- 여러 유형의 빌더에 대해 알아보려면 [빌드 드라이버](drivers/index.md)를 참고하세요.
