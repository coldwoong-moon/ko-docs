<!-- 원문: https://docs.docker.com/engine/cli/proxy/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker CLI에서 프록시 서버 사용하기

이 페이지에서는 컨테이너의 환경 변수를 통해 프록시를 사용하도록 Docker CLI를 구성하는 방법을 설명합니다.

이 페이지에서는 Docker Desktop의 프록시를 구성하는 방법을 설명하지 않습니다. 안내는 [HTTP/HTTPS 프록시를 사용하도록 Docker Desktop 구성하기](https://docs.docker.com/desktop/settings-and-maintenance/settings/#proxies)를 참고하세요.

Docker Desktop 없이 Docker Engine을 실행한다면 [프록시를 사용하도록 Docker 데몬 구성하기](../daemon/proxy.md)를 참고해 Docker 데몬(`dockerd`) 자체의 프록시 서버를 구성하는 방법을 알아보세요.

컨테이너가 HTTP, HTTPS, FTP 프록시 서버를 사용해야 한다면 여러 방법으로 구성할 수 있습니다.

- [Docker 클라이언트 구성하기](#configure-the-docker-client)
- [CLI를 사용해 프록시 설정하기](#set-proxy-using-the-cli)

!!! note "Note"

    안타깝게도 웹 클라이언트가 프록시 환경 변수를 어떻게 처리해야 하는지, 또는 어떤 형식으로 정의해야 하는지를 정하는 표준은 없습니다.

    이런 변수의 역사에 관심이 있다면 이 주제에 대한 GitLab 팀의 블로그 글 [We need to talk: Can we standardize NO_PROXY?](https://about.gitlab.com/blog/2021/01/27/we-need-to-talk-no-proxy/)를 확인해 보세요.

## Docker 클라이언트 구성하기

`~/.docker/config.json`에 있는 JSON 구성 파일을 사용해 Docker 클라이언트의 프록시 구성을 추가할 수 있습니다. 빌드와 컨테이너는 이 파일에 지정된 구성을 사용합니다.

```json
{
 "proxies": {
   "default": {
     "httpProxy": "http://proxy.example.com:3128",
     "httpsProxy": "https://proxy.example.com:3129",
     "noProxy": "*.test.example.com,.example.org,127.0.0.0/8"
   }
 }
}
```

!!! warning "Warning"

    프록시 설정에는 민감한 정보가 포함될 수 있습니다. 예를 들어 일부 프록시 서버는 URL에 인증 정보를 포함해야 하거나, 주소가 회사 환경의 IP 주소나 호스트 이름을 노출할 수 있습니다.

    환경 변수는 컨테이너의 구성에 일반 텍스트로 저장되므로 원격 API를 통해 검사하거나 `docker commit`을 사용할 때 이미지에 커밋될 수 있습니다.

구성은 파일을 저장하면 활성화되며 Docker를 다시 시작할 필요가 없습니다. 하지만 구성은 새 컨테이너와 빌드에만 적용되고 기존 컨테이너에는 영향을 주지 않습니다.

다음 표는 사용할 수 있는 구성 매개변수를 설명합니다.

| 속성         | 설명                                                                                |
| :----------- | :---------------------------------------------------------------------------------- |
| `httpProxy`  | `HTTP_PROXY`와 `http_proxy` 환경 변수와 빌드 인수를 설정합니다.                     |
| `httpsProxy` | `HTTPS_PROXY`와 `https_proxy` 환경 변수와 빌드 인수를 설정합니다.                   |
| `ftpProxy`   | `FTP_PROXY`와 `ftp_proxy` 환경 변수와 빌드 인수를 설정합니다.                       |
| `noProxy`    | `NO_PROXY`와 `no_proxy` 환경 변수와 빌드 인수를 설정합니다.                         |
| `allProxy`   | `ALL_PROXY`와 `all_proxy` 환경 변수와 빌드 인수를 설정합니다.                       |

이 설정은 컨테이너의 프록시 환경 변수를 구성하는 데만 사용되며, Docker CLI나 Docker Engine 자체의 프록시 설정으로는 사용되지 않습니다. CLI와 데몬의 프록시 설정을 구성하는 방법은 [환경 변수](https://docs.docker.com/reference/cli/docker/#environment-variables)와 [프록시 서버를 사용하도록 Docker 데몬 구성하기](../daemon/proxy.md) 절을 참고하세요.

### 프록시 구성으로 컨테이너 실행하기

컨테이너를 시작하면 프록시 관련 환경 변수가 `~/.docker/config.json`의 프록시 구성을 반영하도록 설정됩니다.

예를 들어 [앞 절](#configure-the-docker-client)에 나온 예와 같은 프록시 구성이 있다고 가정하면, 실행하는 컨테이너의 환경 변수는 다음과 같이 설정됩니다.

```console
$ docker run --rm alpine sh -c 'env | grep -i  _PROXY'
https_proxy=http://proxy.example.com:3129
HTTPS_PROXY=http://proxy.example.com:3129
http_proxy=http://proxy.example.com:3128
HTTP_PROXY=http://proxy.example.com:3128
no_proxy=*.test.example.com,.example.org,127.0.0.0/8
NO_PROXY=*.test.example.com,.example.org,127.0.0.0/8
```

### 프록시 구성으로 빌드하기

빌드를 호출하면 Docker 클라이언트 구성 파일의 프록시 설정에 따라 프록시 관련 빌드 인수가 자동으로 미리 채워집니다.

[앞 절](#configure-the-docker-client)에 나온 예와 같은 프록시 구성이 있다고 가정하면, 빌드 중에 환경은 다음과 같이 설정됩니다.

```console
$ docker build \
  --no-cache \
  --progress=plain \
  - <<EOF
FROM alpine
RUN env | grep -i _PROXY
EOF
```

```console
#5 [2/2] RUN env | grep -i _PROXY
#5 0.100 HTTPS_PROXY=https://proxy.example.com:3129
#5 0.100 no_proxy=*.test.example.com,.example.org,127.0.0.0/8
#5 0.100 NO_PROXY=*.test.example.com,.example.org,127.0.0.0/8
#5 0.100 https_proxy=https://proxy.example.com:3129
#5 0.100 http_proxy=http://proxy.example.com:3128
#5 0.100 HTTP_PROXY=http://proxy.example.com:3128
#5 DONE 0.1s
```

### 데몬별로 프록시 설정 구성하기

`~/.docker/config.json`의 `proxies` 아래에 있는 `default` 키는 클라이언트가 연결하는 모든 데몬의 프록시 설정을 구성합니다. 개별 데몬의 프록시를 구성하려면 `default` 키 대신 데몬의 주소를 사용합니다.

다음 예는 기본 프록시 구성과 `tcp://docker-daemon1.example.com` 주소의 Docker 데몬에 대한 no-proxy 재정의를 모두 구성합니다.

```json
{
 "proxies": {
   "default": {
     "httpProxy": "http://proxy.example.com:3128",
     "httpsProxy": "https://proxy.example.com:3129",
     "noProxy": "*.test.example.com,.example.org,127.0.0.0/8"
   },
   "tcp://docker-daemon1.example.com": {
     "noProxy": "*.internal.example.net"
   }
 }
}
```

## CLI를 사용해 프록시 설정하기

[Docker 클라이언트를 구성](#configure-the-docker-client)하는 대신 `docker build`와 `docker run` 명령을 호출할 때 명령줄에서 프록시 구성을 지정할 수 있습니다.

명령줄의 프록시 구성은 빌드에는 `--build-arg` 플래그를, 프록시로 컨테이너를 실행하려는 경우에는 `--env` 플래그를 사용합니다.

```console
$ docker build --build-arg HTTP_PROXY="http://proxy.example.com:3128" .
$ docker run --env HTTP_PROXY="http://proxy.example.com:3128" redis
```

`docker build` 명령에서 사용할 수 있는 모든 프록시 관련 빌드 인수의 목록은 [미리 정의된 ARG](../../reference/dockerfile.md#predefined-args)를 참고하세요. 이런 프록시 값은 빌드 컨테이너에서만 사용할 수 있습니다. 빌드 출력에는 포함되지 않습니다.

## 빌드에 환경 변수로 프록시 사용하기

빌드의 프록시 설정을 지정하는 데 `ENV` Dockerfile 지시어를 사용하지 마세요. 대신 빌드 인수를 사용하세요.

프록시에 환경 변수를 사용하면 구성이 이미지에 포함됩니다. 프록시가 내부 프록시이면 그 이미지로 만든 컨테이너에서 접근하지 못할 수 있습니다.

값에 민감한 정보가 포함될 수 있으므로 이미지에 프록시 설정을 포함하면 보안 위험도 생깁니다.
