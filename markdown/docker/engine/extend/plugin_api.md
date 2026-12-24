<!-- 원문: https://docs.docker.com/engine/extend/plugin_api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 플러그인 API

Docker 플러그인은 Docker Engine에 기능을 추가하는 프로세스 외부(out-of-process) 확장입니다.

이 문서는 Docker Engine 플러그인 API를 설명합니다. Docker Engine이 관리하는 플러그인에 대한 정보를 보려면 [Docker Engine 플러그인 시스템](index.md)을 참고하세요.

이 페이지는 자체 Docker 플러그인을 개발하려는 사람을 위한 것입니다. Docker 플러그인에 대해 알아보거나 사용하기만 하려면 [여기](https://docs.docker.com/engine/extend/legacy_plugins/)를 보세요.

## 플러그인이란 무엇인가

플러그인은 Docker 데몬과 같은 호스트나 다른 호스트에서 실행되는 프로세스로, [플러그인 검색](#plugin-discovery)에 설명된 플러그인 디렉터리 중 하나에서 데몬 호스트에 파일을 배치해 자신을 등록합니다.

플러그인에는 사람이 읽을 수 있는 이름이 있으며, 이는 짧은 소문자 문자열입니다. 예를 들면 `myplugin`입니다.

플러그인은 컨테이너 안이나 밖에서 실행할 수 있습니다. 현재는 컨테이너 밖에서 실행하는 것이 좋습니다.

## 플러그인 검색

Docker는 사용자나 컨테이너가 이름으로 플러그인을 사용하려고 할 때마다 플러그인 디렉터리를 살펴 플러그인을 찾습니다.

플러그인 디렉터리에 넣을 수 있는 파일에는 세 가지 유형이 있습니다.

* `.sock` 파일은 Unix 도메인 소켓입니다.
* `.spec` 파일은 `unix:///other.sock`이나 `tcp://localhost:8080` 같은 URL이 들어 있는 텍스트 파일입니다.
* `.json` 파일은 플러그인의 전체 json 사양이 들어 있는 텍스트 파일입니다.

Unix 도메인 소켓 파일을 사용하는 플러그인은 Docker 데몬과 같은 호스트에서 실행해야 합니다. `.spec`이나 `.json` 파일을 사용하는 플러그인은 원격 URL을 지정하면 다른 호스트에서 실행할 수 있습니다.

Unix 도메인 소켓 파일은 `/run/docker/plugins` 아래에 있어야 하지만, spec 파일은 `/etc/docker/plugins`나 `/usr/lib/docker/plugins` 아래에 있을 수 있습니다.

파일 이름(확장자 제외)이 플러그인 이름을 결정합니다.

예를 들어 `myplugin`이라는 플러그인은 `/run/docker/plugins/myplugin.sock`에 Unix 소켓을 만들 수 있습니다.

정의를 서로 격리하고 싶다면 각 플러그인을 별도의 하위 디렉터리에 정의할 수 있습니다. 예를 들어 `/run/docker/plugins/myplugin/myplugin.sock` 아래에 `myplugin` 소켓을 만들고 `myplugin` 컨테이너 안에는 `/run/docker/plugins/myplugin`만 마운트할 수 있습니다.

Docker는 항상 `/run/docker/plugins`에서 Unix 소켓을 먼저 검색합니다. 소켓이 없으면 `/etc/docker/plugins`와 `/usr/lib/docker/plugins` 아래에서 spec 또는 json 파일을 확인합니다. 주어진 이름의 첫 번째 플러그인 정의를 찾으면 디렉터리 검색을 바로 중지합니다.

### JSON 사양

플러그인의 JSON 형식은 다음과 같습니다.

```json
{
  "Name": "plugin-example",
  "Addr": "https://example.com/docker/plugin",
  "TLSConfig": {
    "InsecureSkipVerify": false,
    "CAFile": "/usr/shared/docker/certs/example-ca.pem",
    "CertFile": "/usr/shared/docker/certs/example-cert.pem",
    "KeyFile": "/usr/shared/docker/certs/example-key.pem"
  }
}
```

`TLSConfig` 필드는 선택 사항이며, 이 구성이 있는 경우에만 TLS를 검증합니다.

## 플러그인 수명 주기

플러그인은 Docker보다 먼저 시작하고 Docker보다 나중에 중지해야 합니다. 예를 들어 `systemd`를 지원하는 플랫폼용으로 플러그인을 패키징할 때는 [`systemd` 의존성](https://www.freedesktop.org/software/systemd/man/systemd.unit.html#Before=)을 사용해 시작 및 종료 순서를 관리할 수 있습니다.

플러그인을 업그레이드할 때는 먼저 Docker 데몬을 중지하고, 플러그인을 업그레이드한 다음, Docker를 다시 시작해야 합니다.

## 플러그인 활성화

플러그인이 처음 참조되면(사용자가 이름으로 참조하는 경우(예: `docker run --volume-driver=foo`)나 이미 플러그인을 사용하도록 구성된 컨테이너가 시작되는 경우) Docker는 플러그인 디렉터리에서 해당 이름의 플러그인을 찾아 핸드셰이크로 활성화합니다. 아래의 핸드셰이크 API를 참고하세요.

플러그인은 Docker 데몬이 시작될 때 자동으로 활성화되지 않습니다. 필요할 때만 지연 방식으로, 즉 온디맨드로 활성화됩니다.

## Systemd 소켓 활성화

플러그인은 `systemd`에 의해 소켓 활성화될 수도 있습니다. 공식 [플러그인 도우미](https://github.com/docker/go-plugins-helpers)는 기본적으로 소켓 활성화를 지원합니다. 플러그인을 소켓 활성화하려면 `service` 파일과 `socket` 파일이 필요합니다.

`service` 파일(예: `/lib/systemd/system/your-plugin.service`)은 다음과 같습니다.

```systemd
[Unit]
Description=Your plugin
Before=docker.service
After=network.target your-plugin.socket
Requires=your-plugin.socket docker.service

[Service]
ExecStart=/usr/lib/docker/your-plugin

[Install]
WantedBy=multi-user.target
```

`socket` 파일(예: `/lib/systemd/system/your-plugin.socket`)은 다음과 같습니다.

```systemd
[Unit]
Description=Your plugin

[Socket]
ListenStream=/run/docker/plugins/your-plugin.sock

[Install]
WantedBy=sockets.target
```

이렇게 하면 Docker 데몬이 플러그인이 수신 대기하는 소켓에 연결할 때(예: 데몬이 플러그인을 처음 사용하거나 플러그인 중 하나가 실수로 중단된 경우) 플러그인이 실제로 시작됩니다.

## API 설계

플러그인 API는 웹훅과 매우 비슷한, HTTP를 통한 RPC 스타일의 JSON입니다.

요청은 Docker 데몬에서 플러그인으로 흐릅니다. 플러그인은 HTTP 서버를 구현하고 이를 "플러그인 검색" 절에서 언급한 Unix 소켓에 바인딩해야 합니다.

모든 요청은 HTTP `POST` 요청입니다.

API의 버전은 Accept 헤더로 지정되며, 현재 이 헤더는 항상 `application/vnd.docker.plugins.v1+json`으로 설정됩니다.

## 핸드셰이크 API

플러그인은 다음 "핸드셰이크" API 호출을 통해 활성화됩니다.

### /Plugin.Activate

요청: 빈 본문

응답은 다음과 같습니다.

```json
{
    "Implements": ["VolumeDriver"]
}
```

이 플러그인이 구현하는 Docker 하위 시스템의 목록으로 응답합니다. 활성화된 후 플러그인은 이 하위 시스템의 이벤트를 받습니다.

가능한 값은 다음과 같습니다.

* [`authz`](https://docs.docker.com/engine/extend/plugins_authorization/)
* [`NetworkDriver`](plugins_network.md)
* [`VolumeDriver`](plugins_volume.md)

## 플러그인 재시도

플러그인의 메서드를 호출하려는 시도는 최대 30초 동안 지수 백오프로 재시도됩니다. 이는 플러그인을 컨테이너로 패키징할 때 도움이 될 수 있습니다. 플러그인 컨테이너에 의존하는 사용자 컨테이너가 실패하기 전에 플러그인 컨테이너가 시작될 기회를 주기 때문입니다.

## 플러그인 도우미

플러그인 개발을 쉽게 하기 위해, 현재 Docker가 지원하는 각 종류의 플러그인에 대한 `sdk`를 [docker/go-plugins-helpers](https://github.com/docker/go-plugins-helpers)에서 제공합니다.
