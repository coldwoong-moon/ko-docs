<!-- 원문: https://docs.docker.com/reference/cli/docker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker

| 설명 | Docker CLI의 기본 명령입니다. |
| - | - |

## 설명

Docker 시스템 구성에 따라 각 `docker` 명령 앞에 `sudo`를 붙여야 할 수 있습니다. `docker` 명령에 `sudo`를 사용하지 않으려면 시스템 관리자가 `docker`라는 Unix 그룹을 만들고 사용자를 추가하면 됩니다.

Docker 설치 또는 `sudo` 구성에 대한 자세한 내용은 사용 중인 운영 체제의 [설치](https://docs.docker.com/get-docker/) 안내를 참고하세요.

### 도움말 텍스트 표시

명령의 도움말을 표시하려면 명령 뒤에 `--help` 옵션을 붙여 실행하면 됩니다.

```console
$ docker run --help

Usage: docker run [OPTIONS] IMAGE [COMMAND] [ARG...]

Create and run a new container from an image

Options:
      --add-host value             Add a custom host-to-IP mapping (host:ip) (default [])
  -a, --attach value               Attach to STDIN, STDOUT or STDERR (default [])
<...>
```

### 환경 변수

다음 환경 변수는 `docker` 명령줄 클라이언트의 동작을 제어합니다.

| 변수 | 설명 |
| :---------------------------- |:------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `DOCKER_API_VERSION` | 디버깅에 사용할 협상된 API 버전을 재정의합니다(예: `1.19`). |
| `DOCKER_CERT_PATH` | 인증 키의 위치입니다. 이 변수는 `docker` CLI와 [`dockerd` 데몬](../dockerd.md)에서 모두 사용됩니다. |
| `DOCKER_CONFIG` | 클라이언트 구성 파일의 위치입니다. |
| `DOCKER_CONTEXT` | 사용할 `docker context`의 이름입니다(`DOCKER_HOST` 환경 변수와 `docker context use`로 설정한 기본 컨텍스트를 재정의함). |
| `DOCKER_CUSTOM_HEADERS` | (실험적) 클라이언트가 보낼 [사용자 지정 HTTP 헤더](#custom-http-headers)를 구성합니다. 헤더는 쉼표로 구분된 `name=value` 쌍의 목록으로 제공해야 합니다. 구성 파일의 `HttpHeaders` 필드와 동등합니다. |
| `DOCKER_DEFAULT_PLATFORM` | `--platform` 플래그를 받는 명령의 기본 플랫폼입니다. |
| `DOCKER_HIDE_LEGACY_COMMANDS` | 설정하면 Docker가 `docker help` 출력에서 "레거시" 최상위 명령(`docker rm`, `docker pull` 등)을 숨기고, 객체 유형별 `Management commands`(예: `docker container`)만 출력합니다. 향후 릴리스에서 기본값이 될 수 있습니다. |
| `DOCKER_HOST` | 연결할 데몬 소켓입니다. |
| `DOCKER_TLS` | `docker` CLI의 연결에 TLS를 활성화합니다(`--tls` 명령줄 옵션과 동등함). TLS를 활성화하려면 비어 있지 않은 값으로 설정합니다. 다른 TLS 옵션이 하나라도 설정되어 있으면 TLS가 자동으로 활성화됩니다. |
| `DOCKER_TLS_VERIFY` | 설정하면 Docker가 TLS를 사용하고 원격을 검증합니다. 이 변수는 `docker` CLI와 [`dockerd` 데몬](../dockerd.md)에서 모두 사용됩니다. |
| `BUILDKIT_PROGRESS` | [BuildKit 백엔드](../../../build/buildkit/index.md)로 [빌드](image/build.md)할 때 진행 상황 출력의 유형(`auto`, `plain`, `tty`, `rawjson`)을 설정합니다. 컨테이너 출력을 표시하려면 plain을 사용합니다(기본값 `auto`). |
| `NO_COLOR` | <https://no-color.org/>에 따라 출력에서 모든 ANSI 이스케이프 코드를 비활성화합니다.
|

Docker는 Go를 사용하여 개발되므로 Go 런타임에서 사용하는 모든 환경 변수도 사용할 수 있습니다. 특히 다음 변수가 유용할 수 있습니다.

| 변수 | 설명 |
|:--------------|:-------------------------------------------------------------------------------|
| `HTTP_PROXY` | NoProxy로 재정의되지 않는 한 HTTP 요청에 사용할 프록시 URL입니다. |
| `HTTPS_PROXY` | NoProxy로 재정의되지 않는 한 HTTPS 요청에 사용할 프록시 URL입니다. |
| `NO_PROXY` | 프록시에서 제외할 호스트를 지정하는 쉼표로 구분된 값입니다. |

이러한 변수에 대한 자세한 내용은 [Go 사양](https://pkg.go.dev/golang.org/x/net/http/httpproxy#Config)을 참고하세요.

### 옵션 유형

단일 문자 명령줄 옵션은 결합할 수 있으므로, `docker run -i -t --name test busybox sh`를 입력하는 대신 `docker run -it --name test busybox sh`로 쓸 수 있습니다.

#### 불리언

불리언 옵션은 `-d=false` 형식을 취합니다. 도움말 텍스트에 표시되는 값은 해당 플래그를 지정하지 **않을** 때 설정되는 기본값입니다. 값 없이 불리언 플래그를 지정하면 기본값과 관계없이 플래그가 `true`로 설정됩니다.

예를 들어 `docker run -d`를 실행하면 값이 `true`로 설정되므로 컨테이너가 백그라운드에서 "분리(detached)" 모드로 **실행됩니다**.

기본값이 `true`인 옵션(예: `docker build --rm=true`)은 명시적으로 `false`로 설정해야만 기본값이 아닌 값으로 설정할 수 있습니다.

```console
$ docker build --rm=false .
```

#### 다중

`-a=[]`와 같은 옵션은 단일 명령줄에서 여러 번 지정할 수 있습니다. 예를 들어 다음 명령에서와 같습니다.

```console
$ docker run -a stdin -a stdout -i -t ubuntu /bin/bash

$ docker run -a stdin -a stdout -a stderr ubuntu /bin/ls
```

때로는 `-v`처럼 다중 옵션에 더 복잡한 값 문자열이 필요할 수 있습니다.

```console
$ docker run -v /host:/container example/mysql
```

!!! note "Note"

    `pty` 구현의 제한으로 인해 `-t`와 `-a stderr` 옵션을 함께 사용하지 마세요. `pty` 모드의 모든 `stderr`는 단순히 `stdout`으로 전달됩니다.

#### 문자열 및 정수

`--name=""`과 같은 옵션은 문자열을 받으며 한 번만 지정할 수 있습니다. `-c=0`과 같은 옵션은 정수를 받으며 한 번만 지정할 수 있습니다.

### 구성 파일

기본적으로 Docker 명령줄은 구성 파일을 `$HOME` 디렉터리 안의 `.docker`라는 디렉터리에 저장합니다.

구성 디렉터리에 있는 대부분의 파일은 Docker가 관리하므로 수정하지 않아야 합니다. 그러나 `config.json` 파일을 수정하여 `docker` 명령이 동작하는 방식의 일부 측면을 제어할 수 있습니다.

환경 변수나 명령줄 옵션을 사용하여 `docker` 명령의 동작을 수정할 수 있습니다. `config.json` 안의 옵션을 사용하여 동일한 동작 중 일부를 수정할 수도 있습니다. 환경 변수와 `--config` 플래그가 모두 설정되어 있으면 플래그가 환경 변수보다 우선합니다. 명령줄 옵션은 환경 변수를 재정의하고, 환경 변수는 `config.json` 파일에 지정한 속성을 재정의합니다.

#### `.docker` 디렉터리 변경

다른 디렉터리를 지정하려면 `DOCKER_CONFIG` 환경 변수 또는 `--config` 명령줄 옵션을 사용합니다. 둘 다 지정하면 `--config` 옵션이 `DOCKER_CONFIG` 환경 변수를 재정의합니다. 아래 예는 `~/testconfigs/` 디렉터리에 있는 `config.json` 파일을 사용하여 `docker ps` 명령을 재정의합니다.

```console
$ docker --config ~/testconfigs/ ps
```

이 플래그는 실행 중인 명령에만 적용됩니다. 구성을 영구적으로 적용하려면 셸(예: `~/.profile` 또는 `~/.bashrc`)에서 `DOCKER_CONFIG` 환경 변수를 설정할 수 있습니다. 아래 예는 새 디렉터리를 `HOME/newdir/.docker`로 설정합니다.

```console
$ echo export DOCKER_CONFIG=$HOME/newdir/.docker > ~/.profile
```

### Docker CLI 구성 파일(`config.json`) 속성

<a name="configjson-properties"><!-- included for deep-links to old section --></a>

Docker CLI 구성을 사용하여 `docker` CLI의 설정을 사용자 지정할 수 있습니다. 구성 파일은 JSON 형식을 사용하며 속성은 다음과 같습니다.

기본적으로 구성 파일은 `~/.docker/config.json`에 저장됩니다. 다른 위치를 사용하려면 [`.docker` 디렉터리 변경](#change-the-docker-directory) 절을 참고하세요.

!!! warning "Warning"

    구성 파일과 `~/.docker` 구성 디렉터리 안의 다른 파일에는 프록시의 인증 정보나, 자격 증명 저장소에 따라 이미지 레지스트리의 자격 증명과 같은 민감한 정보가 포함될 수 있습니다. 다른 사람과 공유하기 전에 구성 파일의 내용을 검토하고, 파일을 버전 관리에 커밋하지 않도록 하세요.

#### 명령의 기본 출력 형식 사용자 지정

이 필드들을 사용하면 `--format` 플래그가 제공되지 않은 경우 일부 명령의 기본 출력 형식을 사용자 지정할 수 있습니다.

| 속성 | 설명 |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configFormat` | `docker config ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker config ls`](config/ls.md#format)를 참고하세요. |
| `imagesFormat` | `docker images` / `docker image ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker images`](image/ls.md#format)를 참고하세요. |
| `networksFormat` | `docker network ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker network ls`](network/ls.md#format)를 참고하세요. |
| `nodesFormat` | `docker node ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker node ls`](node/ls.md#format)를 참고하세요. |
| `pluginsFormat` | `docker plugin ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker plugin ls`](plugin/ls.md#format)를 참고하세요. |
| `psFormat` | `docker ps` / `docker container ps` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker ps`](container/ls.md#format)를 참고하세요. |
| `secretFormat` | `docker secret ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker secret ls`](secret/ls.md#format)를 참고하세요. |
| `serviceInspectFormat` | `docker service inspect` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker service inspect`](service/inspect.md#format)를 참고하세요. |
| `servicesFormat` | `docker service ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker service ls`](service/ls.md#format)를 참고하세요. |
| `statsFormat` | `docker stats` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker stats`](container/stats.md#format)를 참고하세요. |
| `tasksFormat` | `docker stack ps` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker stack ps`](stack/ps.md#format)를 참고하세요. |
| `volumesFormat` | `docker volume ls` 출력의 사용자 지정 기본 형식입니다. 지원되는 형식 지시자의 목록은 [`docker volume ls`](volume/ls.md#format)를 참고하세요. |

#### 사용자 지정 HTTP 헤더

`HttpHeaders` 속성은 Docker 클라이언트에서 데몬으로 보내는 모든 메시지에 포함할 헤더 집합을 지정합니다. Docker는 이러한 헤더를 해석하거나 이해하려고 하지 않으며, 단순히 메시지에 넣습니다. Docker는 이러한 헤더가 Docker 자체에서 설정하는 헤더를 변경하는 것을 허용하지 않습니다.

또는 v27.1 이상에서 사용할 수 있는 `DOCKER_CUSTOM_HEADERS` [환경 변수](#environment-variables)를 사용하세요. 이 환경 변수는 실험적이며 정확한 동작은 변경될 수 있습니다.

#### 자격 증명 저장소 옵션

`credsStore` 속성은 기본 자격 증명 저장소로 사용할 외부 바이너리를 지정합니다. 이 속성을 설정하면 `docker login`은 `$PATH`에서 찾을 수 있는 `docker-credential-<value>`로 지정된 바이너리에 자격 증명을 저장하려고 시도합니다. 이 속성을 설정하지 않으면 자격 증명은 CLI 구성 파일의 `auths` 속성에 저장됩니다. 자세한 내용은 [`docker login` 문서의 **자격 증명 저장소** 절](login.md#credential-stores)을 참고하세요.

`credHelpers` 속성은 특정 레지스트리의 자격 증명을 저장하고 가져올 때 `credsStore` 또는 `auths`보다 우선하여 사용할 자격 증명 헬퍼 집합을 지정합니다. 이 속성을 설정하면 특정 레지스트리의 자격 증명을 저장하거나 가져올 때 `docker-credential-<value>` 바이너리가 사용됩니다. 자세한 내용은 [`docker login` 문서의 **자격 증명 헬퍼** 절](login.md#credential-helpers)을 참고하세요.

#### 컨테이너의 자동 프록시 구성

`proxies` 속성은 컨테이너에 자동으로 설정되고 `docker build` 중에 사용되는 컨테이너에 `--build-arg`로 설정될 프록시 환경 변수를 지정합니다. `"default"` 프록시 집합을 구성하여 클라이언트가 연결하는 모든 Docker 데몬에 사용하거나, `https://docker-daemon1.example.com`과 같이 호스트(Docker 데몬)별로 구성할 수 있습니다. 각 환경에 대해 다음 속성을 설정할 수 있습니다.

| 속성 | 설명 |
|:---------------|:--------------------------------------------------------------------------------------------------------|
| `httpProxy` | 컨테이너의 `HTTP_PROXY` 및 `http_proxy` 기본값이며, `docker build`에서는 `--build-arg`로 사용됩니다. |
| `httpsProxy` | 컨테이너의 `HTTPS_PROXY` 및 `https_proxy` 기본값이며, `docker build`에서는 `--build-arg`로 사용됩니다. |
| `ftpProxy` | 컨테이너의 `FTP_PROXY` 및 `ftp_proxy` 기본값이며, `docker build`에서는 `--build-arg`로 사용됩니다. |
| `noProxy` | 컨테이너의 `NO_PROXY` 및 `no_proxy` 기본값이며, `docker build`에서는 `--build-arg`로 사용됩니다. |
| `allProxy` | 컨테이너의 `ALL_PROXY` 및 `all_proxy` 기본값이며, `docker build`에서는 `--build-arg`로 사용됩니다. |

이러한 설정은 컨테이너의 프록시 설정을 구성하는 데만 사용되며 `docker` CLI나 `dockerd` 데몬의 프록시 설정으로는 사용되지 않습니다. CLI와 데몬의 프록시 설정을 구성하려면 [환경 변수](#environment-variables) 절과 [데몬 프록시 구성](../../../engine/daemon/proxy.md) 가이드를 참고하세요.

!!! warning "Warning"

    프록시 설정에는 민감한 정보가 포함될 수 있습니다(예: 프록시에 인증이 필요한 경우). 환경 변수는 컨테이너의 구성에 일반 텍스트로 저장되므로 원격 API를 통해 검사하거나 `docker commit`을 사용할 때 이미지에 커밋될 수 있습니다.

#### 컨테이너에서 분리하는 기본 키 시퀀스

컨테이너에 연결한 후 `CTRL-p CTRL-q` 키 시퀀스를 사용하면 컨테이너를 실행 상태로 둔 채 분리할 수 있습니다. 이 분리 키 시퀀스는 `detachKeys` 속성을 사용하여 사용자 지정할 수 있습니다. 속성에 `<sequence>` 값을 지정하세요. `<sequence>`의 형식은 문자 [a-Z] 또는 다음 중 하나와 결합된 `ctrl-`을 쉼표로 구분한 목록입니다.

* `a-z`(소문자 알파벳 한 글자)
* `@`(at 기호)
* `[`(왼쪽 대괄호)
* `\\`(백슬래시 두 개)
* `_`(밑줄)
* `^`(캐럿)

사용자 지정은 Docker 클라이언트로 시작한 모든 컨테이너에 적용됩니다. 컨테이너별로 사용자 지정 키 시퀀스나 기본 키 시퀀스를 재정의할 수 있습니다. 이렇게 하려면 `docker attach`, `docker exec`, `docker run` 또는 `docker start` 명령에 `--detach-keys` 플래그를 지정합니다.

#### CLI 플러그인 옵션

`plugins` 속성에는 CLI 플러그인별 설정이 들어 있습니다. 키는 플러그인 이름이고, 값은 해당 플러그인에 특정한 옵션의 맵입니다.

#### 샘플 구성 파일

다음은 다양한 필드에 사용되는 형식을 보여 주는 샘플 `config.json` 파일입니다.

```json
{
  "HttpHeaders": {
    "MyHeader": "MyValue"
  },
  "psFormat": "table {{.ID}}\\t{{.Image}}\\t{{.Command}}\\t{{.Labels}}",
  "imagesFormat": "table {{.ID}}\\t{{.Repository}}\\t{{.Tag}}\\t{{.CreatedAt}}",
  "pluginsFormat": "table {{.ID}}\t{{.Name}}\t{{.Enabled}}",
  "statsFormat": "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}",
  "servicesFormat": "table {{.ID}}\t{{.Name}}\t{{.Mode}}",
  "secretFormat": "table {{.ID}}\t{{.Name}}\t{{.CreatedAt}}\t{{.UpdatedAt}}",
  "configFormat": "table {{.ID}}\t{{.Name}}\t{{.CreatedAt}}\t{{.UpdatedAt}}",
  "serviceInspectFormat": "pretty",
  "nodesFormat": "table {{.ID}}\t{{.Hostname}}\t{{.Availability}}",
  "detachKeys": "ctrl-e,e",
  "credsStore": "secretservice",
  "credHelpers": {
    "awesomereg.example.org": "hip-star",
    "unicorn.example.com": "vcbait"
  },
  "plugins": {
    "plugin1": {
      "option": "value"
    },
    "plugin2": {
      "anotheroption": "anothervalue",
      "athirdoption": "athirdvalue"
    }
  },
  "proxies": {
    "default": {
      "httpProxy":  "http://user:pass@example.com:3128",
      "httpsProxy": "https://my-proxy.example.com:3129",
      "noProxy":    "intra.mycorp.example.com",
      "ftpProxy":   "http://user:pass@example.com:3128",
      "allProxy":   "socks://example.com:1234"
    },
    "https://manager1.mycorp.example.com:2377": {
      "httpProxy":  "http://user:pass@example.com:3128",
      "httpsProxy": "https://my-proxy.example.com:3129"
    }
  }
}
```

#### 실험적 기능

실험적 기능은 향후 제품 기능을 미리 사용해 볼 수 있게 해 줍니다. 이러한 기능은 테스트와 피드백을 위한 것이며, 릴리스 간에 경고 없이 변경되거나 향후 릴리스에서 제거될 수 있습니다.

Docker 20.10부터 실험적 CLI 기능은 기본적으로 활성화되며, 활성화하기 위한 구성이 필요하지 않습니다.

#### Notary

자체 notary 서버와 자체 서명 인증서 또는 내부 인증 기관을 사용하는 경우, 인증서를 Docker 구성 디렉터리의 `tls/<registry_url>/ca.crt`에 배치해야 합니다.

또는 시스템의 루트 인증 기관 목록에 인증서를 추가하여 전역적으로 신뢰할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--config` | `/root/.docker` | 클라이언트 구성 파일의 위치 |
| `-c, --context` |  | 데몬에 연결할 때 사용할 컨텍스트의 이름(DOCKER_HOST 환경 변수와 `docker context use`로 설정한 기본 컨텍스트를 재정의함) |
| `-D, --debug` |  | 디버그 모드 활성화 |
| [`-H, --host`](#host) |  | 연결할 데몬 소켓 |
| `-l, --log-level` | `info` | 로깅 수준 설정(`debug`, `info`, `warn`, `error`, `fatal`) |
| `--tls` |  | TLS 사용. --tlsverify를 지정하면 자동으로 적용됨 |
| `--tlscacert` | `/root/.docker/ca.pem` | 이 CA가 서명한 인증서만 신뢰 |
| `--tlscert` | `/root/.docker/cert.pem` | TLS 인증서 파일의 경로 |
| `--tlskey` | `/root/.docker/key.pem` | TLS 키 파일의 경로 |
| `--tlsverify` |  | TLS를 사용하고 원격을 검증 |

## 예제

### 데몬 호스트 지정(-H, --host) {#host}

`-H`, `--host` 플래그를 사용하여 `docker` 명령을 호출할 때 사용할 소켓을 지정할 수 있습니다. 다음 프로토콜을 사용할 수 있습니다.

| 스킴 | 설명 | 예 |
|----------------------------------------|---------------------------|----------------------------------|
| `unix://[<path>]` | Unix 소켓 | `unix:///var/run/docker.sock` |
| `tcp://[<IP or host>[:port]]` | TCP 연결 | `tcp://174.17.0.1:2376` |
| `ssh://[username@]<IP or host>[:port]` | SSH 연결 | `ssh://user@192.168.64.5` |
| `npipe://[<name>]` | 명명된 파이프(Windows 전용) | `npipe:////./pipe/docker_engine` |

`-H` 플래그를 지정하지 않고 사용자 지정 [컨텍스트](../../../engine/manage-resources/contexts.md)도 사용하지 않으면, 명령은 다음 기본 소켓을 사용합니다.

- macOS와 Linux에서는 `unix:///var/run/docker.sock`
- Windows에서는 `npipe:////./pipe/docker_engine`

모든 명령에 `-H` 플래그를 지정하지 않고 비슷한 효과를 얻으려면 [컨텍스트를 생성](context/create.md)하거나, 또는 [`DOCKER_HOST` 환경 변수](#environment-variables)를 사용할 수도 있습니다.

`-H` 플래그에 대한 자세한 내용은 [데몬 소켓 옵션](../dockerd.md#daemon-socket-option)을 참고하세요.

#### TCP 소켓 사용

다음 예는 TCP를 통해 IP 주소가 `174.17.0.1`이고 포트 `2376`에서 수신 대기하는 원격 데몬에 `docker ps`를 호출하는 방법을 보여 줍니다.

```console
$ docker -H tcp://174.17.0.1:2376 ps
```

!!! note "Note"

    관례적으로 Docker 데몬은 안전한 TLS 연결에 포트 `2376`을, 안전하지 않은 비 TLS 연결에 포트 `2375`를 사용합니다.

#### SSH 소켓 사용

SSH를 사용하여 원격 데몬에서 명령을 호출하면 요청이 SSH 호스트의 `/var/run/docker.sock` Unix 소켓으로 전달됩니다.

```console
$ docker -H ssh://user@192.168.64.5 ps
```

SSH 주소 끝에 경로 구성 요소를 추가하여 소켓의 위치를 선택적으로 지정할 수 있습니다.

```console
$ docker -H ssh://user@192.168.64.5/var/run/docker.sock ps
```

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker builder`](builder/index.md) | 빌드 관리 |
| [`docker buildx`](buildx/index.md) | Docker Buildx |
| [`docker checkpoint`](checkpoint/index.md) | 체크포인트 관리 |
| [`docker compose`](compose/index.md) | Docker Compose |
| [`docker config`](config/index.md) | Swarm config 관리 |
| [`docker container`](container/index.md) | 컨테이너 관리 |
| [`docker context`](context/index.md) | 컨텍스트 관리 |
| [`docker debug`](debug.md) | 모든 컨테이너 또는 이미지에 셸로 접속. `docker exec`를 사용한 디버깅의 대안 |
| [`docker desktop`](desktop/index.md) | Docker Desktop |
| [`docker dhi`](dhi/index.md) | Docker Hardened Images 관리용 CLI |
| [`docker image`](image/index.md) | 이미지 관리 |
| [`docker init`](init.md) | 프로젝트용 Docker 관련 시작 파일 생성 |
| [`docker inspect`](inspect.md) | Docker 객체에 대한 저수준 정보 반환 |
| [`docker login`](login.md) | 레지스트리에 인증 |
| [`docker logout`](logout.md) | 레지스트리에서 로그아웃 |
| [`docker manifest`](manifest/index.md) | Docker 이미지 매니페스트 및 매니페스트 목록 관리 |
| [`docker mcp`](mcp/index.md) | MCP 서버 및 클라이언트 관리 |
| [`docker model`](model/index.md) | Docker Model Runner |
| [`docker network`](network/index.md) | 네트워크 관리 |
| [`docker node`](node/index.md) | Swarm 노드 관리 |
| [`docker offload`](offload/index.md) | CLI에서 Docker Offload 제어 |
| [`docker pass`](pass/index.md) | 로컬 OS 키체인 시크릿 관리 |
| [`docker plugin`](plugin/index.md) | 플러그인 관리 |
| [`docker scout`](scout/index.md) | Docker Scout용 명령줄 도구 |
| [`docker search`](search.md) | Docker Hub에서 이미지 검색 |
| [`docker secret`](secret/index.md) | Swarm 시크릿 관리 |
| [`docker service`](service/index.md) | Swarm 서비스 관리 |
| [`docker stack`](stack/index.md) | Swarm 스택 관리 |
| [`docker swarm`](swarm/index.md) | Swarm 관리 |
| [`docker system`](system/index.md) | Docker 관리 |
| [`docker trust`](trust/index.md) | Docker 이미지의 신뢰 관리 |
| [`docker version`](version.md) | Docker 버전 정보 표시 |
| [`docker volume`](volume/index.md) | 볼륨 관리 |
