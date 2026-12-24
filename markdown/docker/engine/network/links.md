<!-- 원문: https://docs.docker.com/engine/network/links/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레거시 컨테이너 링크

!!! warning "Warning"

    기본 `bridge` 네트워크의 링크는 사용 중단되었으며 Docker Engine 30.0에서 제거될 예정입니다. Docker Engine 29.6부터 이런 링크로 컨테이너를 만들면 Docker가 사용 중단 경고를 표시합니다. 기본이 아닌 네트워크의 링크는 계속 지원됩니다. 가능하면 레거시 `--link` 플래그 대신 사용자 정의 네트워크를 사용하세요.

    `--link`를 사용하는 대신 선택할 수 있는 몇 가지 대안은 [사용자 정의 브리지와 기본 브리지의 차이점](drivers/bridge.md#differences-between-user-defined-bridges-and-the-default-bridge)을 참고하세요.

이 절의 정보는 Docker를 설치할 때 자동으로 만들어지는 Docker 기본 `bridge` 네트워크 안의 레거시 컨테이너 링크를 설명합니다.

[Docker 네트워크 기능](index.md)이 나오기 전에는 Docker 링크 기능을 사용해 컨테이너가 서로를 발견하고 한 컨테이너의 정보를 다른 컨테이너로 안전하게 전송할 수 있었습니다. Docker 네트워크 기능이 도입된 뒤에도 여전히 링크를 만들 수 있지만, 기본 `bridge` 네트워크와 [사용자 정의 네트워크](drivers/bridge.md#differences-between-user-defined-bridges-and-the-default-bridge)에서 다르게 동작합니다.

이 절에서는 네트워크 포트를 통한 연결을 간략히 설명한 다음 기본 `bridge` 네트워크에서의 컨테이너 연결을 자세히 다룹니다.

## 네트워크 포트 매핑을 사용해 연결하기

`-p`나 `-P`로 포트를 게시하는 것은 컨테이너 연결이 아닙니다. 이는 컨테이너 포트를 호스트에 노출합니다. 현재 레퍼런스는 [게시된 포트](port-publishing.md)를 참고하세요.

다음 명령을 사용해 간단한 Python Flask 애플리케이션을 실행했다고 가정하겠습니다.

```console
$ docker run -d -P training/webapp python app.py
```

컨테이너를 만들 때 `-P` 플래그를 사용해 컨테이너 안의 모든 네트워크 포트를 Docker 호스트의 *임시 포트 범위* 안에 있는 임의의 높은 포트에 자동으로 매핑했습니다. 다음으로 `docker ps`를 실행했을 때 컨테이너의 5000번 포트가 호스트의 49155번 포트에 바인딩된 것을 확인했습니다.

```console
$ docker ps nostalgic_morse

CONTAINER ID  IMAGE                   COMMAND       CREATED        STATUS        PORTS                    NAMES
bc533791f3f5  training/webapp:latest  python app.py 5 seconds ago  Up 2 seconds  0.0.0.0:49155->5000/tcp  nostalgic_morse
```

`-p` 플래그를 사용해 컨테이너의 포트를 특정 포트에 바인딩하는 방법도 살펴봤습니다. 여기서는 호스트의 80번 포트가 컨테이너의 5000번 포트에 매핑됩니다.

```console
$ docker run -d -p 80:5000 training/webapp python app.py
```

그리고 이 방법은 해당 포트에서 컨테이너를 하나만 사용할 수 있게 제한하므로 그다지 좋은 생각이 아닌 이유도 살펴봤습니다.

대신 컨테이너 포트를 바인딩할, 기본 *임시 포트 범위*와 다른 호스트 포트 범위를 지정할 수 있습니다.

```console
$ docker run -d -p 8000-9000:5000 training/webapp python app.py
```

이렇게 하면 컨테이너의 5000번 포트가 호스트의 8000번에서 9000번 사이에서 임의로 사용 가능한 포트에 바인딩됩니다.

`-p` 플래그를 구성하는 다른 방법도 몇 가지 있습니다. 기본적으로 `-p` 플래그는 지정된 포트를 호스트 머신의 모든 인터페이스에 바인딩합니다. 하지만 `localhost`처럼 특정 인터페이스에만 바인딩하도록 지정할 수도 있습니다.

```console
$ docker run -d -p 127.0.0.1:80:5000 training/webapp python app.py
```

이렇게 하면 컨테이너 안의 5000번 포트가 호스트 머신의 `localhost` 또는 `127.0.0.1` 인터페이스의 80번 포트에 바인딩됩니다.

또는 컨테이너의 5000번 포트를 동적 포트에 바인딩하되 `localhost`에만 바인딩하려면 다음을 사용할 수 있습니다.

```console
$ docker run -d -p 127.0.0.1::5000 training/webapp python app.py
```

뒤에 `/udp`나 `/sctp`를 추가해 UDP와 SCTP(일반적으로 SIGTRAN, Diameter, S1AP/X2AP 같은 통신 프로토콜에서 사용) 포트를 바인딩할 수도 있습니다. 예는 다음과 같습니다.

```console
$ docker run -d -p 127.0.0.1:80:5000/udp training/webapp python app.py
```

현재 포트 바인딩을 보여 주는 유용한 단축 명령 `docker port`도 배웠습니다. 이 명령은 특정 포트 구성을 확인할 때도 유용합니다. 예를 들어 컨테이너 포트를 호스트 머신의 `localhost`에 바인딩했다면 `docker port` 출력에 이 내용이 반영됩니다.

```console
$ docker port nostalgic_morse 5000

127.0.0.1:49155
```

!!! note "Note"

    `-p` 플래그를 여러 번 사용해 여러 포트를 구성할 수 있습니다.

## 링크 시스템으로 연결하기

!!! note "Note"

    이 절에서는 기본 `bridge` 네트워크의 레거시 링크 기능을 다룹니다. 사용자 정의 네트워크의 링크에 대한 자세한 내용은 [사용자 정의 브리지와 기본 브리지의 차이점](drivers/bridge.md#differences-between-user-defined-bridges-and-the-default-bridge)을 참고하세요.

Docker 컨테이너를 서로 연결하는 방법이 네트워크 포트 매핑만 있는 것은 아닙니다. Docker에는 여러 컨테이너를 서로 연결하고 한 컨테이너에서 다른 컨테이너로 연결 정보를 보낼 수 있는 링크 시스템도 있습니다. 컨테이너가 연결되면 소스 컨테이너에 관한 정보를 수신 컨테이너로 보낼 수 있습니다. 이를 통해 수신 컨테이너는 소스 컨테이너의 여러 측면을 설명하는 선택된 데이터를 볼 수 있습니다.

### 이름 지정의 중요성

링크를 설정할 때 Docker는 컨테이너 이름에 의존합니다. 만드는 각 컨테이너에 이름이 자동으로 지정된다는 것은 이미 살펴봤습니다. 실제로 이 가이드를 진행하면서 우리의 오랜 친구 `nostalgic_morse`에 익숙해졌을 것입니다. 컨테이너 이름을 직접 지정할 수도 있습니다. 이렇게 이름을 지정하면 두 가지 유용한 기능을 제공합니다.

1. 특정 기능을 수행하는 컨테이너에 기억하기 쉬운 이름을 지정하면 유용할 수 있습니다. 예를 들어 웹 애플리케이션이 들어 있는 컨테이너의 이름을 `web`으로 지정합니다.

2. Docker가 다른 컨테이너를 참조할 수 있는 기준점을 제공합니다. 예를 들어 컨테이너 `web`을 컨테이너 `db`에 연결하도록 지정할 수 있습니다.

`--name` 플래그를 사용해 컨테이너 이름을 지정할 수 있습니다. 예는 다음과 같습니다.

```console
$ docker run -d -P --name web training/webapp python app.py
```

이 명령은 새 컨테이너를 실행하고 `--name` 플래그를 사용해 컨테이너 이름을 `web`으로 지정합니다. `docker ps` 명령을 사용해 컨테이너 이름을 볼 수 있습니다.

```console
$ docker ps -l

CONTAINER ID  IMAGE                  COMMAND        CREATED       STATUS       PORTS                    NAMES
aed84ee21bde  training/webapp:latest python app.py  12 hours ago  Up 2 seconds 0.0.0.0:49154->5000/tcp  web
```

`docker inspect`를 사용해 컨테이너 이름을 반환할 수도 있습니다.

!!! note "Note"

    컨테이너 이름은 고유해야 합니다. 즉 컨테이너 하나에만 `web`이라는 이름을 사용할 수 있습니다. 컨테이너 이름을 재사용하려면 같은 이름으로 새 컨테이너를 만들기 전에 이전 컨테이너를 삭제해야 합니다(`docker container rm` 사용). 대안으로 `docker run` 명령에 `--rm` 플래그를 사용할 수 있습니다. 이 플래그는 컨테이너가 중지된 직후 컨테이너를 삭제합니다.

## 링크를 통한 통신

링크를 사용하면 컨테이너가 서로를 발견하고 한 컨테이너의 정보를 다른 컨테이너로 안전하게 전송할 수 있습니다. 링크를 설정하면 소스 컨테이너와 수신 컨테이너 사이에 통로가 만들어집니다. 그러면 수신 컨테이너는 소스 컨테이너의 선택된 데이터에 접근할 수 있습니다. 링크를 만들려면 `--link` 플래그를 사용합니다. 먼저 새 컨테이너를 만듭니다. 이번에는 데이터베이스가 들어 있는 컨테이너입니다.

```console
$ docker run -d --name db training/postgres
```

이 명령은 PostgreSQL 데이터베이스가 들어 있는 `training/postgres` 이미지로 `db`라는 새 컨테이너를 만듭니다.

이제 이전에 만든 `web` 컨테이너를 연결된 컨테이너로 교체할 수 있도록 삭제해야 합니다.

```console
$ docker container rm -f web
```

이제 새 `web` 컨테이너를 만들고 `db` 컨테이너와 연결합니다.

```console
$ docker run -d -P --name web --link db:db training/webapp python app.py
```

이 명령은 새 `web` 컨테이너를 앞서 만든 `db` 컨테이너와 연결합니다. `--link` 플래그의 형식은 다음과 같습니다.

```text
--link <name or id>:alias
```

여기서 `name`은 연결하려는 컨테이너의 이름이고 `alias`는 링크 이름의 별칭입니다. 이 별칭은 곧 사용합니다. `--link` 플래그는 다음과 같은 형식으로도 사용할 수 있습니다.

```text
--link <name or id>
```

이 경우 별칭은 이름과 같습니다. 앞의 예는 다음과 같이 쓸 수도 있습니다.

```console
$ docker run -d -P --name web --link db training/webapp python app.py
```

다음으로 `docker inspect`를 사용해 연결된 컨테이너를 검사합니다.

```console
$ docker inspect -f "{{ .HostConfig.Links }}" web

[/db:/web/db]
```

이제 `web` 컨테이너가 `db` 컨테이너와 `web/db`로 연결된 것을 볼 수 있습니다. 이를 통해 `db` 컨테이너에 관한 정보에 접근할 수 있습니다.

그렇다면 컨테이너를 연결하면 실제로 무슨 일이 일어날까요? 링크를 사용하면 소스 컨테이너가 자신에 관한 정보를 수신 컨테이너에 제공할 수 있다는 것을 배웠습니다. 이 예에서 수신 컨테이너인 `web`은 소스인 `db`에 관한 정보에 접근할 수 있습니다. 이를 위해 Docker는 컨테이너의 포트를 외부에 노출할 필요가 없는 안전한 터널을 컨테이너 사이에 만듭니다. `db` 컨테이너를 시작할 때 `-P`나 `-p` 플래그를 사용하지 않았습니다. 이것이 연결의 큰 장점입니다. 소스 컨테이너(여기서는 PostgreSQL 데이터베이스)를 네트워크에 노출할 필요가 없습니다.

Docker는 두 가지 방법으로 소스 컨테이너의 연결 정보를 수신 컨테이너에 노출합니다.

* 환경 변수
* `/etc/hosts` 파일 업데이트

### 환경 변수

!!! warning "Warning"

    레거시 링크 환경 변수는 Docker Engine 28.4에서 사용 중단되었고, Docker Engine 29.0에서 기본적으로 비활성화되었으며, Docker Engine 30.0에서 제거될 예정입니다. Docker Engine 29.x에서는 `dockerd` 프로세스 환경에 `DOCKER_KEEP_DEPRECATED_LEGACY_LINKS_ENV_VARS=1`을 설정하고 데몬을 다시 시작하면 일시적으로 다시 활성화할 수 있습니다.

컨테이너를 연결하면 Docker는 여러 환경 변수를 만듭니다. Docker는 `--link` 매개변수를 기반으로 대상 컨테이너에 환경 변수를 자동으로 만듭니다. 또한 소스 컨테이너에서 Docker로부터 비롯된 모든 환경 변수를 노출합니다. 여기에는 다음에서 온 변수가 포함됩니다.

* 소스 컨테이너의 Dockerfile에 있는 `ENV` 명령
* 소스 컨테이너를 시작할 때 `docker run` 명령에 사용한 `-e`, `--env`, `--env-file` 옵션

이 환경 변수를 사용하면 대상 컨테이너 안에서 소스 컨테이너와 관련된 정보를 프로그래밍 방식으로 발견할 수 있습니다.

!!! warning "Warning"

    컨테이너 안에서 Docker로부터 비롯된 모든 환경 변수가 그 컨테이너에 연결되는 모든 컨테이너에 제공된다는 점을 이해하는 것이 중요합니다. 민감한 데이터가 환경 변수에 저장되어 있으면 심각한 보안 문제가 될 수 있습니다.

Docker는 `--link` 매개변수에 나열된 각 대상 컨테이너에 대해 `<alias>_NAME` 환경 변수를 설정합니다. 예를 들어 `web`이라는 새 컨테이너가 `--link db:webdb`를 통해 `db`라는 데이터베이스 컨테이너에 연결되면 Docker는 `web` 컨테이너에 `WEBDB_NAME=/web/webdb` 변수를 만듭니다.

Docker는 소스 컨테이너가 노출한 각 포트에 대한 환경 변수 집합도 정의합니다. 각 변수에는 `<name>_PORT_<port>_<protocol>` 형식의 고유한 접두사가 있습니다.

이 접두사의 구성 요소는 다음과 같습니다.

* `--link` 매개변수에 지정한 별칭 `<name>`(예: `webdb`)
* 노출된 `<port>` 번호
* TCP 또는 UDP인 `<protocol>`

Docker는 이 접두사 형식을 사용해 서로 다른 세 가지 환경 변수를 정의합니다.

* `prefix_ADDR` 변수에는 URL의 IP 주소가 들어 있습니다(예: `WEBDB_PORT_5432_TCP_ADDR=172.17.0.82`).
* `prefix_PORT` 변수에는 URL의 포트 번호만 들어 있습니다(예: `WEBDB_PORT_5432_TCP_PORT=5432`).
* `prefix_PROTO` 변수에는 URL의 프로토콜만 들어 있습니다(예: `WEBDB_PORT_5432_TCP_PROTO=tcp`).

컨테이너가 여러 포트를 노출하면 포트마다 환경 변수 집합이 정의됩니다. 예를 들어 컨테이너가 포트 4개를 노출하면 Docker는 포트마다 3개씩 환경 변수 12개를 만듭니다.

또한 Docker는 `<alias>_PORT`라는 환경 변수를 만듭니다. 이 변수에는 소스 컨테이너가 노출한 첫 번째 포트의 URL이 들어 있습니다. '첫 번째' 포트는 노출된 포트 가운데 번호가 가장 낮은 포트로 정의됩니다. 예를 들어 `WEBDB_PORT=tcp://172.17.0.82:5432` 변수를 생각해 보세요. 이 포트가 tcp와 udp 모두에 사용되면 tcp가 지정됩니다.

마지막으로 Docker는 소스 컨테이너에서 Docker로부터 비롯된 각 환경 변수를 대상의 환경 변수로도 노출합니다. 각 변수에 대해 Docker는 대상 컨테이너에 `<alias>_ENV_<name>` 변수를 만듭니다. 변수의 값은 Docker가 소스 컨테이너를 시작할 때 사용한 값으로 설정됩니다.

데이터베이스 예로 돌아가서, `env` 명령을 실행해 지정한 컨테이너의 환경 변수를 나열할 수 있습니다.

```console
$ docker run --rm --name web2 --link db:db training/webapp env

<...>
DB_NAME=/web2/db
DB_PORT=tcp://172.17.0.5:5432
DB_PORT_5432_TCP=tcp://172.17.0.5:5432
DB_PORT_5432_TCP_PROTO=tcp
DB_PORT_5432_TCP_PORT=5432
DB_PORT_5432_TCP_ADDR=172.17.0.5
<...>
```

Docker가 소스 `db` 컨테이너에 관한 유용한 정보가 담긴 일련의 환경 변수를 만든 것을 볼 수 있습니다. 각 변수에는 위에서 지정한 `alias`로 채워진 접두사 `DB_`가 붙습니다. `alias`가 `db1`이면 변수에는 접두사 `DB1_`이 붙습니다. 이 환경 변수를 사용해 애플리케이션이 `db` 컨테이너의 데이터베이스에 연결하도록 구성할 수 있습니다. 연결은 안전하고 비공개이며, 연결된 `web` 컨테이너만 `db` 컨테이너와 통신할 수 있습니다.

### Docker 환경 변수에 관한 중요 참고 사항

[`/etc/hosts` 파일](#updating-the-etchosts-file)의 호스트 항목과 달리, 소스 컨테이너가 다시 시작되어도 환경 변수에 저장된 IP 주소는 자동으로 업데이트되지 않습니다. 연결된 컨테이너의 IP 주소를 확인하려면 `/etc/hosts`의 호스트 항목을 사용하는 것이 좋습니다.

이 환경 변수는 컨테이너의 첫 번째 프로세스에만 설정됩니다. `sshd` 같은 일부 데몬은 연결을 위해 셸을 생성할 때 이런 변수를 제거합니다.

### `/etc/hosts` 파일 업데이트하기

환경 변수 외에도 Docker는 소스 컨테이너의 호스트 항목을 `/etc/hosts` 파일에 추가합니다. 다음은 `web` 컨테이너의 항목입니다.

```console
$ docker run -t -i --rm --link db:webdb training/webapp /bin/bash

root@aed84ee21bde:/opt/webapp# cat /etc/hosts
172.17.0.7  aed84ee21bde
<...>
172.17.0.5  webdb 6e5cdeb2d300 db
```

관련 호스트 항목 두 개를 볼 수 있습니다. 첫 번째는 컨테이너 ID를 호스트 이름으로 사용하는 `web` 컨테이너의 항목입니다. 두 번째 항목은 링크 별칭을 사용해 `db` 컨테이너의 IP 주소를 참조합니다. 제공한 별칭 외에, 연결된 컨테이너의 이름이 `--link` 매개변수에 제공한 별칭과 다르면 그 이름과 연결된 컨테이너의 호스트 이름도 연결된 컨테이너의 IP 주소에 대해 `/etc/hosts`에 추가됩니다. 다음 항목 중 어느 것으로든 그 호스트를 ping할 수 있습니다.

```console
root@aed84ee21bde:/opt/webapp# apt-get install -yqq inetutils-ping
root@aed84ee21bde:/opt/webapp# ping webdb

PING webdb (172.17.0.5): 48 data bytes
56 bytes from 172.17.0.5: icmp_seq=0 ttl=64 time=0.267 ms
56 bytes from 172.17.0.5: icmp_seq=1 ttl=64 time=0.250 ms
56 bytes from 172.17.0.5: icmp_seq=2 ttl=64 time=0.256 ms
```

!!! note "Note"

    이 예에서는 컨테이너에 처음부터 포함되어 있지 않은 `ping`을 설치해야 했습니다.

여기서는 `ping` 명령을 사용해 `172.17.0.5`로 확인되는 호스트 항목으로 `db` 컨테이너를 ping했습니다. 이 호스트 항목을 사용해 애플리케이션이 `db` 컨테이너를 사용하도록 구성할 수 있습니다.

!!! note "Note"

    단일 소스에 여러 수신 컨테이너를 연결할 수 있습니다. 예를 들어 (이름이 서로 다른) 여러 웹 컨테이너를 `db` 컨테이너에 연결할 수 있습니다.

소스 컨테이너를 다시 시작하면 연결된 컨테이너의 `/etc/hosts` 파일이 소스 컨테이너의 새 IP 주소로 자동 업데이트되므로 연결된 통신을 계속할 수 있습니다.

```console
$ docker restart db
db

$ docker run -t -i --rm --link db:db training/webapp /bin/bash

root@aed84ee21bde:/opt/webapp# cat /etc/hosts
172.17.0.7  aed84ee21bde
<...>
172.17.0.9  db
```
