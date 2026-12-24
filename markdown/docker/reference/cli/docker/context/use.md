<!-- 원문: https://docs.docker.com/reference/cli/docker/context/use/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context use

| 설명 | 기본 docker 컨텍스트 설정 |
| - | - |
| **사용법** | `docker context use CONTEXT` |

## 설명

`docker context use` 명령은 Docker CLI의 기본 컨텍스트를 설정합니다.

`docker context use` 명령은 CLI 구성(`~/.docker/config.json`)을 업데이트해 Docker CLI의 기본 컨텍스트를 설정합니다. 이 변경은 영구적이며, 현재 터미널뿐 아니라 해당 구성을 공유하는 모든 셸과 세션에 영향을 줍니다.

일회성 명령이나 셸별로 사용하려면 대신 `--context`나 `DOCKER_CONTEXT` 환경 변수를 사용합니다.

## 예제

### 기본(고정) 컨텍스트 설정하기

다음 명령은 CLI 구성을 업데이트하며 새 터미널 세션에 적용됩니다.

```bash
$ docker context use my-context
my-context

$ docker context show
my-context
```

### 단일 명령에 컨텍스트 사용하기

기본값을 변경하지 않으려면 전역 `--context` 플래그를 사용합니다.

```bash
$ docker --context my-context ps
```

### 현재 셸 세션에 컨텍스트 사용하기

현재 셸에서 구성된 기본값을 재정의하려면 `DOCKER_CONTEXT`를 설정합니다.

```bash
$ export DOCKER_CONTEXT=my-context
$ docker context show
my-context
```

재정의를 중단하려면 다음과 같이 합니다.

```bash
$ unset DOCKER_CONTEXT
```

### 기본 컨텍스트로 다시 전환하기

```bash
$ docker context use default
default
```
