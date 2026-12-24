<!-- 원문: https://docs.docker.com/reference/cli/docker/context/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context create

| 설명 | 컨텍스트 생성 |
| - | - |
| **사용법** | `docker context create [OPTIONS] CONTEXT` |

## 설명

새 `context`를 만듭니다. 이를 사용하면 `docker` CLI가 연결하는 데몬을 전환할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--description` |  | 컨텍스트의 설명 |
| [`--docker`](#docker) |  | docker 엔드포인트 설정 |
| [`--from`](#from) |  | 이름을 지정한 컨텍스트에서 컨텍스트 생성 |

## 예제

### Docker 엔드포인트로 컨텍스트 만들기(--docker) {#docker}

`--docker` 플래그를 사용해 사용자 지정 엔드포인트가 있는 컨텍스트를 만듭니다. 다음 예제는 docker 엔드포인트가 `/var/run/docker.sock`인 `my-context`라는 컨텍스트를 만듭니다.

```console
$ docker context create \
    --docker host=unix:///var/run/docker.sock \
    my-context
```

### 기존 컨텍스트를 기반으로 컨텍스트 만들기(--from) {#from}

`--from=<context-name>` 옵션을 사용해 기존 컨텍스트에서 새 컨텍스트를 만듭니다. 아래 예제는 기존 컨텍스트 `existing-context`에서 `my-context`라는 새 컨텍스트를 만듭니다.

```console
$ docker context create --from existing-context my-context
```

`--from` 옵션을 설정하지 않으면 현재 컨텍스트에서 `context`를 만듭니다.

```console
$ docker context create my-context
```

이 방법으로 기존의 `DOCKER_HOST` 기반 스크립트에서 컨텍스트를 만들 수 있습니다.

```console
$ source my-setup-script.sh
$ docker context create my-context
```

기존 컨텍스트에서 `docker` 엔드포인트 구성을 가져오려면 `--docker from=<context-name>` 옵션을 사용합니다. 아래 예제는 기존 컨텍스트 `existing-context`의 docker 엔드포인트 구성을 사용해 `my-context`라는 새 컨텍스트를 만듭니다.

```console
$ docker context create \
    --docker from=existing-context \
    my-context
```

Docker 엔드포인트 구성과 설명은 `docker context update`로 수정할 수 있습니다.

자세한 내용은 [`docker context update` 레퍼런스](update.md)를 참고하세요.
