<!-- 원문: https://docs.docker.com/build/ci/github-actions/configure-builder/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions 빌더 구성하기

이 페이지에는 [Setup Buildx Action](https://github.com/docker/setup-buildx-action)을 사용할 때 BuildKit 인스턴스를 구성하는 방법이 있습니다.

## 버전 고정하기

기본적으로 이 액션은 GitHub Runner에서 사용할 수 있는 최신 버전의 [Buildx](https://github.com/docker/buildx)(빌드 클라이언트)와 최신 릴리스의 [BuildKit](https://github.com/moby/buildkit)(빌드 서버)을 사용하려고 시도합니다.

Buildx의 특정 버전으로 고정하려면 `version` 입력을 사용합니다. 예를 들어 Buildx v0.10.0으로 고정하려면 다음과 같이 합니다.

```yaml
- name: Set up Docker Buildx
  uses: docker/setup-buildx-action@v4
  with:
    version: v0.10.0
```

BuildKit의 특정 버전으로 고정하려면 `driver-opts` 입력에 `image` 옵션을 사용합니다. 예를 들어 BuildKit v0.11.0으로 고정하려면 다음과 같이 합니다.

```yaml
- name: Set up Docker Buildx
  uses: docker/setup-buildx-action@v4
  with:
    driver-opts: image=moby/buildkit:v0.11.0
```

## BuildKit 컨테이너 로그

`docker-container` 드라이버를 사용할 때 BuildKit 컨테이너 로그를 표시하려면 [단계 디버그 로깅을 활성화](https://docs.github.com/en/actions/monitoring-and-troubleshooting-workflows/enabling-debug-logging#enabling-step-debug-logging)하거나, [Docker Setup Buildx](https://github.com/marketplace/actions/docker-setup-buildx) 액션에서 buildkitd의 `--debug` 플래그를 설정해야 합니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          buildkitd-flags: --debug
      
      - name: Build
        uses: docker/build-push-action@v7
```

로그는 작업이 끝날 때 볼 수 있습니다.

![BuildKit 컨테이너 로그](../../../../../docker/build/ci/github-actions/images/buildkit-container-logs.png)

## BuildKit 데몬 구성

[`docker-container` 드라이버](../../builders/drivers/docker-container.md)(기본값)를 사용한다면 `config`나 `buildkitd-config-inline` 입력으로 빌더에 [BuildKit 구성](../../buildkit/toml-configuration.md)을 제공할 수 있습니다.

### 레지스트리 미러

`buildkitd-config-inline` 입력을 사용해 워크플로 안에서 인라인 블록으로 레지스트리 미러를 직접 구성할 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          buildkitd-config-inline: |
            [registry."docker.io"]
              mirrors = ["mirror.gcr.io"]
```

레지스트리 미러 사용에 대한 자세한 내용은 [레지스트리 미러](../../buildkit/configure.md#registry-mirror)를 참고하세요.

### 최대 병렬 처리

BuildKit 솔버의 병렬 처리를 제한할 수 있으며, 이는 저전력 머신에 특히 유용합니다.

앞의 예처럼 `buildkitd-config-inline` 입력을 사용할 수도 있고, 원한다면 `config` 입력으로 저장소에 있는 전용 BuildKit 구성 파일을 사용할 수도 있습니다.

```toml
# .github/buildkitd.toml
[worker.oci]
  max-parallelism = 4
```

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          config: .github/buildkitd.toml
```

## 빌더에 노드 추가하기

Buildx는 여러 머신에서 빌드를 실행하는 것을 지원합니다. QEMU로 처리할 수 없는 더 복잡한 경우에 네이티브 노드에서 [다중 플랫폼 이미지](../../building/multi-platform.md)를 빌드할 때 유용합니다. 네이티브 노드에서 빌드하면 일반적으로 성능이 더 좋고, 빌드를 여러 머신에 분산할 수 있습니다.

`append` 옵션을 사용해 만들고 있는 빌더에 노드를 추가할 수 있습니다. 입력 필드에 문자열만 사용할 수 있는 GitHub Actions 고유의 제한을 없애기 위해 YAML 문자열 문서 형태로 입력을 받습니다.

| 이름              | 유형   | 설명 |
| ----------------- | ------ | ---- |
| `name`            | String | [노드 이름](https://docs.docker.com/reference/cli/docker/buildx/create/#node)입니다. 비어 있으면 노드가 속한 빌더의 이름에 인덱스 번호 접미사를 붙인 이름이 됩니다. 워크플로의 이후 단계에서 노드를 수정하거나 제거하려면 설정해 두는 것이 유용합니다. |
| `endpoint`        | String | 빌더에 추가할 노드의 [Docker 컨텍스트 또는 엔드포인트](https://docs.docker.com/reference/cli/docker/buildx/create/#description) |
| `driver-opts`     | List   | 추가 [드라이버별 옵션](https://docs.docker.com/reference/cli/docker/buildx/create/#driver-opt) 목록 |
| `buildkitd-flags` | String | [buildkitd](https://docs.docker.com/reference/cli/docker/buildx/create/#buildkitd-flags) 데몬의 플래그 |
| `platforms`       | String | 노드의 고정 [플랫폼](https://docs.docker.com/reference/cli/docker/buildx/create/#platform)입니다. 비어 있지 않으면 감지된 값보다 우선합니다. |

다음은 [`remote` 드라이버](../../builders/drivers/remote.md)와 [TLS 인증](#tls-authentication)으로 원격 노드를 사용하는 예입니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          driver: remote
          endpoint: tcp://oneprovider:1234
          append: |
            - endpoint: tcp://graviton2:1234
              platforms: linux/arm64
            - endpoint: tcp://linuxone:1234
              platforms: linux/s390x
        env:
          BUILDER_NODE_0_AUTH_TLS_CACERT: ${{ secrets.ONEPROVIDER_CA }}
          BUILDER_NODE_0_AUTH_TLS_CERT: ${{ secrets.ONEPROVIDER_CERT }}
          BUILDER_NODE_0_AUTH_TLS_KEY: ${{ secrets.ONEPROVIDER_KEY }}
          BUILDER_NODE_1_AUTH_TLS_CACERT: ${{ secrets.GRAVITON2_CA }}
          BUILDER_NODE_1_AUTH_TLS_CERT: ${{ secrets.GRAVITON2_CERT }}
          BUILDER_NODE_1_AUTH_TLS_KEY: ${{ secrets.GRAVITON2_KEY }}
          BUILDER_NODE_2_AUTH_TLS_CACERT: ${{ secrets.LINUXONE_CA }}
          BUILDER_NODE_2_AUTH_TLS_CERT: ${{ secrets.LINUXONE_CERT }}
          BUILDER_NODE_2_AUTH_TLS_KEY: ${{ secrets.LINUXONE_KEY }}
```

## 원격 빌더 인증

다음 예는 SSH나 TLS를 사용해 원격 빌더의 인증을 처리하는 방법을 보여 줍니다.

### SSH 인증

[`docker-container` 드라이버](../../builders/drivers/docker-container.md)로 SSH 엔드포인트에 연결하려면 GitHub Runner에 SSH 개인 키와 구성을 설정해야 합니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up SSH
        uses: MrSquaare/ssh-setup-action@2d028b70b5e397cf8314c6eaea229a6c3e34977a # v3.1.0
        with:
          host: graviton2
          private-key: ${{ secrets.SSH_PRIVATE_KEY }}
          private-key-name: aws_graviton2
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          endpoint: ssh://me@graviton2
```

### TLS 인증

remote 드라이버를 사용해 [원격 BuildKit 인스턴스를 설정](../../builders/drivers/remote.md#example-remote-buildkit-in-docker-container)할 수도 있습니다. 워크플로에 쉽게 통합하려면 `tcp://`에 BuildKit 클라이언트 인증서를 사용해 인증을 설정하는 환경 변수를 사용할 수 있습니다.

- `BUILDER_NODE_<idx>_AUTH_TLS_CACERT`
- `BUILDER_NODE_<idx>_AUTH_TLS_CERT`
- `BUILDER_NODE_<idx>_AUTH_TLS_KEY`

`<idx>` 자리 표시자는 노드 목록에서 노드의 위치입니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          driver: remote
          endpoint: tcp://graviton2:1234
        env:
          BUILDER_NODE_0_AUTH_TLS_CACERT: ${{ secrets.GRAVITON2_CA }}
          BUILDER_NODE_0_AUTH_TLS_CERT: ${{ secrets.GRAVITON2_CERT }}
          BUILDER_NODE_0_AUTH_TLS_KEY: ${{ secrets.GRAVITON2_KEY }}
```

## 독립 실행 모드

GitHub Runner에 Docker CLI가 설치되어 있지 않으면 Buildx 바이너리가 Docker CLI 플러그인으로 호출되지 않고 직접 호출됩니다. 자체 호스팅 러너에서 `kubernetes` 드라이버를 사용하려는 경우에 유용할 수 있습니다.

```yaml
name: ci

on:
  push:

jobs:
  buildx:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v4
        with:
          driver: kubernetes
      
      - name: Build
        run: |
          buildx build .
```

## 격리된 빌더

다음 예는 작업마다 다른 빌더를 선택하는 방법을 보여 줍니다.

이 방법은 모노레포를 사용하면서 패키지마다 특정 빌더를 지정하고 싶은 시나리오에 유용할 수 있습니다. 예를 들어 일부 패키지는 빌드에 특히 많은 자원이 들어 더 큰 컴퓨팅 성능이 필요할 수 있습니다. 또는 특정 기능이나 하드웨어를 갖춘 빌더가 필요할 수도 있습니다.

원격 빌더에 대한 자세한 내용은 [`remote` 드라이버](../../builders/drivers/remote.md)와 [빌더 노드 추가 예](#append-additional-nodes-to-the-builder)를 참고하세요.

```yaml
name: ci

on:
  push:

jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - name: Set up builder1
        uses: docker/setup-buildx-action@v4
        id: builder1
      
      - name: Set up builder2
        uses: docker/setup-buildx-action@v4
        id: builder2
      
      - name: Build against builder1
        uses: docker/build-push-action@v7
        with:
          builder: ${{ steps.builder1.outputs.name }}
          target: mytarget1
      
      - name: Build against builder2
        uses: docker/build-push-action@v7
        with:
          builder: ${{ steps.builder2.outputs.name }}
          target: mytarget2
```
