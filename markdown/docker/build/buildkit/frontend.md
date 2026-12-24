<!-- 원문: https://docs.docker.com/build/buildkit/frontend/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 Dockerfile 문법

## Dockerfile 프런트엔드

BuildKit은 컨테이너 이미지에서 프런트엔드를 동적으로 로드하는 것을 지원합니다. 외부 Dockerfile 프런트엔드를 사용하려면 [Dockerfile](../../reference/dockerfile.md)의 첫 줄에서 사용할 특정 이미지를 가리키는 [`syntax` 지시자](../../reference/dockerfile.md#syntax)를 설정해야 합니다.

```dockerfile
# syntax=[remote image reference]
```

예를 들면 다음과 같습니다.

```dockerfile
# syntax=docker/dockerfile:1
# syntax=docker.io/docker/dockerfile:1
# syntax=example.com/user/repo:tag@sha256:abcdef...
```

미리 정의된 `BUILDKIT_SYNTAX` 빌드 인수를 사용해 명령줄에서 프런트엔드 이미지 참조를 설정할 수도 있습니다.

```console
$ docker build --build-arg BUILDKIT_SYNTAX=docker/dockerfile:1 .
```

이는 Dockerfile을 빌드하는 데 사용할 Dockerfile 문법의 위치를 정의합니다. BuildKit 백엔드를 사용하면 Docker 이미지로 배포되고 컨테이너 샌드박스 환경 안에서 실행되는 외부 구현을 매끄럽게 사용할 수 있습니다.

사용자 지정 Dockerfile 구현을 사용하면 다음과 같은 일을 할 수 있습니다.

- Docker 데몬을 업데이트하지 않고 버그 수정을 자동으로 받기
- 모든 사용자가 같은 구현을 사용해 Dockerfile을 빌드하게 하기
- Docker 데몬을 업데이트하지 않고 최신 기능 사용하기
- Docker 데몬에 통합되기 전에 새 기능이나 서드파티 기능 시험해 보기
- [대체 빌드 정의를 사용하거나 직접 만들기](https://github.com/moby/buildkit#exploring-llb)
- 사용자 지정 기능이 있는 자체 Dockerfile 프런트엔드 빌드하기

!!! note "Note"

    BuildKit에는 내장 Dockerfile 프런트엔드가 포함되어 있지만, 모든 사용자가 빌더에서 같은 버전을 사용하게 하고 새 버전의 BuildKit이나 Docker Engine을 기다리지 않고 버그 수정을 자동으로 받으려면 외부 이미지를 사용하는 것이 좋습니다.

## 공식 릴리스

Docker는 Dockerfile을 빌드하는 데 사용할 수 있는 이미지의 공식 버전을 Docker Hub의 `docker/dockerfile` 저장소에서 배포합니다. 새 이미지는 `stable`과 `labs` 두 채널로 릴리스됩니다.

### Stable 채널

`stable` 채널은 [유의적 버전](https://semver.org)을 따릅니다. 예를 들면 다음과 같습니다.

- `docker/dockerfile:1`: 최신 `1.x.x` 마이너 _및_ 패치 릴리스로 계속 업데이트됩니다.
- `docker/dockerfile:1.2`: 최신 `1.2.x` 패치 릴리스로 계속 업데이트되며, 버전 `1.3.0`이 릴리스되면 업데이트를 더 이상 받지 않습니다.
- `docker/dockerfile:1.2.1`: 불변이며 절대 업데이트되지 않습니다.

항상 버전 1 문법의 최신 안정 릴리스를 가리키고 버전 1 릴리스 주기의 "마이너"와 "패치" 업데이트를 모두 받는 `docker/dockerfile:1`을 사용하는 것이 좋습니다. BuildKit은 빌드를 수행할 때 문법의 업데이트를 자동으로 확인해 가장 최신 버전을 사용하게 합니다.

`1.2`나 `1.2.1` 같은 특정 버전을 사용하면 버그 수정과 새 기능을 계속 받기 위해 Dockerfile을 수동으로 업데이트해야 합니다. 이전 버전의 Dockerfile은 새 버전의 빌더와 계속 호환됩니다.

### Labs 채널

`labs` 채널은 아직 `stable` 채널에서 사용할 수 없는 Dockerfile 기능에 대한 조기 접근을 제공합니다. `labs` 이미지는 안정 릴리스와 동시에 릴리스되고 같은 버전 패턴을 따르지만 `-labs` 접미사를 사용합니다. 예를 들면 다음과 같습니다.

- `docker/dockerfile:labs`: `labs` 채널의 최신 릴리스입니다.
- `docker/dockerfile:1-labs`: `dockerfile:1`과 같으며 실험적 기능이 활성화되어 있습니다.
- `docker/dockerfile:1.2-labs`: `dockerfile:1.2`와 같으며 실험적 기능이 활성화되어 있습니다.
- `docker/dockerfile:1.2.1-labs`: 불변이며 절대 업데이트되지 않습니다. `dockerfile:1.2.1`과 같으며 실험적 기능이 활성화되어 있습니다.

필요에 가장 맞는 채널을 선택하세요. 새 기능의 이점을 누리려면 `labs` 채널을 사용하세요. `labs` 채널의 이미지에는 `stable` 채널의 모든 기능과 조기 접근 기능이 들어 있습니다. `labs` 채널의 안정 기능은 [유의적 버전](https://semver.org)을 따르지만 조기 접근 기능은 그렇지 않으며, 새 릴리스가 하위 호환되지 않을 수 있습니다. 호환되지 않는 변경에 대처할 필요가 없도록 버전을 고정하세요.

## 기타 자료

`labs` 기능, master 빌드, 야간 기능 릴리스에 대한 문서는 [GitHub의 BuildKit 소스 저장소](https://github.com/moby/buildkit/blob/master/README.md)에 있는 설명을 참고하세요. 사용할 수 있는 이미지의 전체 목록은 [Docker Hub의 `docker/dockerfile` 저장소](https://hub.docker.com/r/docker/dockerfile)를, 개발 빌드는 [Docker Hub의 `docker/dockerfile-upstream` 저장소](https://hub.docker.com/r/docker/dockerfile-upstream)를 방문하세요.
