<!-- 원문: https://docs.docker.com/engine/manage-resources/contexts/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 컨텍스트

## 소개

이 가이드에서는 컨텍스트를 사용해 단일 클라이언트에서 여러 Docker 데몬을 관리하는 방법을 보여 줍니다.

각 컨텍스트에는 데몬의 자원을 관리하는 데 필요한 모든 정보가 들어 있습니다. `docker context` 명령을 사용하면 이런 컨텍스트를 쉽게 구성하고 전환할 수 있습니다.

예를 들어 단일 Docker 클라이언트를 두 개의 컨텍스트로 구성할 수 있습니다.

- 로컬에서 실행되는 기본 컨텍스트
- 원격 공유 컨텍스트

컨텍스트를 구성하고 나면 `docker context use <context-name>` 명령을 사용해 전환할 수 있습니다.

## 사전 요구 사항

이 가이드의 예를 따라 하려면 다음이 필요합니다.

- 최상위 `context` 명령을 지원하는 Docker 클라이언트

`docker context`를 실행해 Docker 클라이언트가 컨텍스트를 지원하는지 확인합니다.

## 컨텍스트의 구조

컨텍스트는 여러 속성의 조합입니다. 속성은 다음과 같습니다.

- 이름과 설명
- 엔드포인트 구성
- TLS 정보

사용할 수 있는 컨텍스트를 나열하려면 `docker context ls` 명령을 사용합니다.

```console
$ docker context ls
NAME        DESCRIPTION                               DOCKER ENDPOINT               ERROR
default *                                             unix:///var/run/docker.sock
```

"default"라는 컨텍스트 하나가 표시됩니다. 로컬 `/var/run/docker.sock` Unix 소켓을 통해 데몬과 통신하도록 구성되어 있습니다.

`NAME` 열의 별표는 활성 컨텍스트임을 나타냅니다. 즉 `DOCKER_HOST`와 `DOCKER_CONTEXT` 같은 환경 변수나 명령줄의 `--context`와 `--host` 플래그로 재정의하지 않는 한 모든 `docker` 명령은 이 컨텍스트에 대해 실행됩니다.

`docker context inspect`로 좀 더 자세히 살펴보세요. 다음 예는 `default`라는 컨텍스트를 검사하는 방법을 보여 줍니다.

```console
$ docker context inspect default
[
    {
        "Name": "default",
        "Metadata": {},
        "Endpoints": {
            "docker": {
                "Host": "unix:///var/run/docker.sock",
                "SkipTLSVerify": false
            }
        },
        "TLSMaterial": {},
        "Storage": {
            "MetadataPath": "\u003cIN MEMORY\u003e",
            "TLSPath": "\u003cIN MEMORY\u003e"
        }
    }
]
```

### 새 컨텍스트 만들기

`docker context create` 명령으로 새 컨텍스트를 만들 수 있습니다.

다음 예는 `docker-test`라는 새 컨텍스트를 만들고 컨텍스트의 호스트 엔드포인트를 TCP 소켓 `tcp://docker:2375`로 지정합니다.

```console
$ docker context create docker-test --docker host=tcp://docker:2375
docker-test
Successfully created context "docker-test"
```

새 컨텍스트는 `~/.docker/contexts/` 아래의 `meta.json` 파일에 저장됩니다. 새로 만드는 컨텍스트마다 `~/.docker/contexts/`의 전용 하위 디렉터리에 저장되는 자체 `meta.json`을 가집니다.

`docker context ls`와 `docker context inspect <context-name>`으로 새 컨텍스트를 볼 수 있습니다.

```console
$ docker context ls
NAME          DESCRIPTION                             DOCKER ENDPOINT               ERROR
default *                                             unix:///var/run/docker.sock
docker-test                                           tcp://docker:2375
```

현재 컨텍스트는 별표("\*")로 표시됩니다.

## 다른 컨텍스트 사용하기

`docker context use`를 사용해 컨텍스트를 전환할 수 있습니다.

다음 명령은 `docker` CLI가 `docker-test` 컨텍스트를 사용하도록 전환합니다.

```console
$ docker context use docker-test
docker-test
Current context is now "docker-test"
```

모든 컨텍스트를 나열하고 별표("\*")가 `docker-test` 컨텍스트 옆에 있는지 확인해 작업을 검증합니다.

```console
$ docker context ls
NAME            DESCRIPTION                           DOCKER ENDPOINT               ERROR
default                                               unix:///var/run/docker.sock
docker-test *                                         tcp://docker:2375
```

이제 `docker` 명령은 `docker-test` 컨텍스트에 정의된 엔드포인트를 대상으로 합니다.

`DOCKER_CONTEXT` 환경 변수로 현재 컨텍스트를 설정할 수도 있습니다. 환경 변수는 `docker context use`로 설정한 컨텍스트를 재정의합니다.

아래에서 적절한 명령을 사용해 환경 변수로 컨텍스트를 `docker-test`로 설정합니다.

=== "PowerShell"

    ```ps
    > $env:DOCKER_CONTEXT='docker-test'
    ```

=== "Bash"

    ```console
    $ export DOCKER_CONTEXT=docker-test
    ```

`docker context ls`를 실행해 `docker-test` 컨텍스트가 이제 활성 컨텍스트인지 확인합니다.

전역 `--context` 플래그를 사용해 컨텍스트를 재정의할 수도 있습니다. 다음 명령은 `production`이라는 컨텍스트를 사용합니다.

```console
$ docker --context production container ls
```

## Docker 컨텍스트 내보내고 가져오기

`docker context export`와 `docker context import` 명령을 사용해 서로 다른 호스트에서 컨텍스트를 내보내고 가져올 수 있습니다.

`docker context export` 명령은 기존 컨텍스트를 파일로 내보냅니다. 이 파일은 `docker` 클라이언트가 설치된 모든 호스트에서 가져올 수 있습니다.

### 컨텍스트 내보내고 가져오기

다음 예는 `docker-test`라는 기존 컨텍스트를 내보냅니다. `docker-test.dockercontext`라는 파일에 기록됩니다.

```console
$ docker context export docker-test
Written file "docker-test.dockercontext"
```

내보낸 파일의 내용을 확인합니다.

```console
$ cat docker-test.dockercontext
```

다른 호스트에서 `docker context import`를 사용해 이 파일을 가져와 같은 구성의 컨텍스트를 만듭니다.

```console
$ docker context import docker-test docker-test.dockercontext
docker-test
Successfully imported context "docker-test"
```

`docker context ls`로 컨텍스트를 가져왔는지 확인할 수 있습니다.

가져오기 명령의 형식은 `docker context import <context-name> <context-file>`입니다.

## 컨텍스트 업데이트하기

`docker context update`를 사용해 기존 컨텍스트의 필드를 업데이트할 수 있습니다.

다음 예는 기존 `docker-test` 컨텍스트의 설명 필드를 업데이트합니다.

```console
$ docker context update docker-test --description "Test context"
docker-test
Successfully updated context "docker-test"
```
