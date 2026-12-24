<!-- 원문: https://docs.docker.com/engine/security/protect-access/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 데몬 소켓 보호하기

기본적으로 Docker는 네트워크를 사용하지 않는 UNIX 소켓을 통해 실행됩니다. 선택적으로 SSH나 TLS(HTTPS) 소켓을 사용해 통신할 수도 있습니다.

## SSH로 Docker 데몬 소켓 보호하기

!!! note "Note"

    지정한 `USERNAME`은 원격 머신의 docker 소켓에 접근할 권한이 있어야 합니다. 루트가 아닌 사용자에게 docker 소켓에 대한 접근 권한을 부여하는 방법은 [루트가 아닌 사용자로 Docker 관리하기](../install/linux-postinstall.md#manage-docker-as-a-non-root-user)를 참고하세요.

다음 예는 SSH를 사용해 `host1.example.com`의 원격 `dockerd` 데몬에 원격 머신의 `docker-user` 사용자로 연결하는 [`docker context`](../manage-resources/contexts.md)를 만듭니다.

```console
$ docker context create \
    --docker host=ssh://docker-user@host1.example.com \
    --description="Remote engine" \
    my-remote-engine

my-remote-engine
Successfully created context "my-remote-engine"
```

컨텍스트를 만든 뒤 `docker context use`를 사용해 `docker` CLI가 이 컨텍스트를 사용하도록 전환하고 원격 엔진에 연결합니다.

```console
$ docker context use my-remote-engine
my-remote-engine
Current context is now "my-remote-engine"

$ docker info
<prints output of the remote engine>
```

`default` 컨텍스트를 사용해 기본 (로컬) 데몬으로 다시 전환합니다.

```console
$ docker context use default
default
Current context is now "default"
```

또는 `DOCKER_HOST` 환경 변수를 사용해 `docker` CLI가 SSH로 원격 호스트에 연결하도록 일시적으로 전환할 수 있습니다. 컨텍스트를 만들 필요가 없으며, 다른 엔진에 임시로 연결할 때 유용할 수 있습니다.

```console
$ export DOCKER_HOST=ssh://docker-user@host1.example.com
$ docker info
<prints output of the remote engine>
```

### SSH 팁

SSH를 가장 편리하게 사용하려면 `docker` CLI를 여러 번 호출할 때 SSH 연결을 재사용할 수 있도록 `~/.ssh/config`를 다음과 같이 구성합니다.

```text
ControlMaster     auto
ControlPath       ~/.ssh/control-%C
ControlPersist    yes
```

## TLS(HTTPS)로 Docker 데몬 소켓 보호하기

SSH가 아니라 HTTP를 통해 안전한 방식으로 Docker에 접근할 수 있어야 한다면, `tlsverify` 플래그를 지정하고 Docker의 `tlscacert` 플래그가 신뢰할 수 있는 CA 인증서를 가리키게 해 TLS(HTTPS)를 활성화할 수 있습니다.

데몬 모드에서는 해당 CA가 서명한 인증서로 인증된 클라이언트의 연결만 허용합니다. 클라이언트 모드에서는 해당 CA가 서명한 인증서가 있는 서버에만 연결합니다.

!!! important "Important"

    TLS 사용과 CA 관리는 고급 주제입니다. 프로덕션에서 사용하기 전에 OpenSSL, x509, TLS에 익숙해지세요.

### OpenSSL로 CA, 서버, 클라이언트 키 만들기

!!! note "Note"

    다음 예에서 모든 `$HOST`를 Docker 데몬 호스트의 DNS 이름으로 바꾸세요.

먼저 Docker 데몬의 호스트 머신에서 CA 개인 키와 공개 키를 생성합니다.

```console
$ openssl genrsa -aes256 -out ca-key.pem 4096
Generating RSA private key, 4096 bit long modulus
..............................................................................++
........++
e is 65537 (0x10001)
Enter pass phrase for ca-key.pem:
Verifying - Enter pass phrase for ca-key.pem:

$ openssl req -new -x509 -days 365 -key ca-key.pem -sha256 -out ca.pem
Enter pass phrase for ca-key.pem:
You are about to be asked to enter information that will be incorporated
into your certificate request.
What you are about to enter is what is called a Distinguished Name or a DN.
There are quite a few fields but you can leave some blank
For some fields there will be a default value,
If you enter '.', the field will be left blank.
-----
Country Name (2 letter code) [AU]:
State or Province Name (full name) [Some-State]:Queensland
Locality Name (eg, city) []:Brisbane
Organization Name (eg, company) [Internet Widgits Pty Ltd]:Docker Inc
Organizational Unit Name (eg, section) []:Sales
Common Name (e.g. server FQDN or YOUR name) []:$HOST
Email Address []:Sven@home.org.au
```

이제 CA가 있으므로 서버 키와 인증서 서명 요청(CSR)을 만들 수 있습니다. "Common Name"이 Docker에 연결할 때 사용하는 호스트 이름과 일치하는지 확인하세요.

!!! note "Note"

    다음 예에서 모든 `$HOST`를 Docker 데몬 호스트의 DNS 이름으로 바꾸세요.

```console
$ openssl genrsa -out server-key.pem 4096
Generating RSA private key, 4096 bit long modulus
.....................................................................++
.................................................................................................++
e is 65537 (0x10001)

$ openssl req -subj "/CN=$HOST" -sha256 -new -key server-key.pem -out server.csr
```

다음으로 CA로 공개 키에 서명합니다.

TLS 연결은 DNS 이름뿐 아니라 IP 주소로도 할 수 있으므로 인증서를 만들 때 IP 주소를 지정해야 합니다. 예를 들어 `10.10.10.20`과 `127.0.0.1`을 사용한 연결을 허용하려면 다음과 같이 합니다.

```console
$ echo subjectAltName = DNS:$HOST,IP:10.10.10.20,IP:127.0.0.1 >> extfile.cnf
```

Docker 데몬 키의 확장 용도 속성을 서버 인증에만 사용하도록 설정합니다.

```console
$ echo extendedKeyUsage = serverAuth >> extfile.cnf
```

이제 서명된 인증서를 생성합니다.

```console
$ openssl x509 -req -days 365 -sha256 -in server.csr -CA ca.pem -CAkey ca-key.pem \
  -CAcreateserial -out server-cert.pem -extfile extfile.cnf
Signature ok
subject=/CN=your.host.com
Getting CA Private Key
Enter pass phrase for ca-key.pem:
```

[인가 플러그인](https://docs.docker.com/engine/extend/plugins_authorization/)은 상호 TLS의 인증을 보완하는 더 세밀한 제어를 제공합니다. 위 문서에 설명된 다른 정보 외에도, Docker 데몬에서 실행되는 인가 플러그인은 연결하는 Docker 클라이언트의 인증서 정보를 받습니다.

클라이언트 인증을 위해 클라이언트 키와 인증서 서명 요청을 만듭니다.

!!! note "Note"

    다음 몇 단계를 단순하게 하기 위해 이 단계도 Docker 데몬의 호스트 머신에서 수행할 수 있습니다.

```console
$ openssl genrsa -out key.pem 4096
Generating RSA private key, 4096 bit long modulus
.........................................................++
................++
e is 65537 (0x10001)

$ openssl req -subj '/CN=client' -new -key key.pem -out client.csr
```

키를 클라이언트 인증에 적합하게 만들려면 새 확장 구성 파일을 만듭니다.

```console
$ echo extendedKeyUsage = clientAuth > extfile-client.cnf
```

이제 서명된 인증서를 생성합니다.

```console
$ openssl x509 -req -days 365 -sha256 -in client.csr -CA ca.pem -CAkey ca-key.pem \
  -CAcreateserial -out cert.pem -extfile extfile-client.cnf
Signature ok
subject=/CN=client
Getting CA Private Key
Enter pass phrase for ca-key.pem:
```

`cert.pem`과 `server-cert.pem`을 생성한 뒤에는 두 인증서 서명 요청과 확장 구성 파일을 안전하게 제거할 수 있습니다.

```console
$ rm -v client.csr server.csr extfile.cnf extfile-client.cnf
```

기본 `umask`인 022에서는 비밀 키를 *누구나 읽을 수 있고* 본인과 그룹이 쓸 수 있습니다.

실수로 키가 손상되지 않도록 쓰기 권한을 제거합니다. 본인만 읽을 수 있게 하려면 파일 모드를 다음과 같이 변경합니다.

```console
$ chmod -v 0400 ca-key.pem key.pem server-key.pem
```

인증서는 누구나 읽을 수 있어도 되지만, 실수로 손상되지 않도록 쓰기 권한을 제거하는 것이 좋을 수 있습니다.

```console
$ chmod -v 0444 ca.pem server-cert.pem cert.pem
```

이제 Docker 데몬이 CA가 신뢰하는 인증서를 제공하는 클라이언트의 연결만 받아들이게 할 수 있습니다.

```console
$ dockerd \
    --tlsverify \
    --tlscacert=ca.pem \
    --tlscert=server-cert.pem \
    --tlskey=server-key.pem \
    -H=0.0.0.0:2376
```

Docker에 연결하고 인증서를 검증하려면 클라이언트 키, 인증서, 신뢰할 수 있는 CA를 제공합니다.

!!! tip "Tip"

    이 단계는 Docker 클라이언트 머신에서 실행해야 합니다. 따라서 CA 인증서, 서버 인증서, 클라이언트 인증서를 그 머신에 복사해야 합니다.

!!! note "Note"

    다음 예에서 모든 `$HOST`를 Docker 데몬 호스트의 DNS 이름으로 바꾸세요.

```console
$ docker --tlsverify \
    --tlscacert=ca.pem \
    --tlscert=cert.pem \
    --tlskey=key.pem \
    -H=$HOST:2376 version
```

!!! note "Note"

    TLS를 통한 Docker는 TCP 포트 2376에서 실행해야 합니다.

!!! warning "Warning"

    위 예에서 볼 수 있듯이 인증서 인증을 사용하면 `sudo`나 `docker` 그룹으로 `docker` 클라이언트를 실행할 필요가 없습니다. 즉 키를 가진 사람은 누구나 Docker 데몬에 어떤 지시든 내릴 수 있으며, 데몬을 호스팅하는 머신에 대한 루트 접근 권한을 얻습니다. 이 키를 루트 비밀번호처럼 보호하세요!

### 기본적으로 안전하게

Docker 클라이언트 연결을 기본적으로 보호하려면 파일을 홈 디렉터리의 `.docker` 디렉터리로 옮기고, (호출할 때마다 `-H=tcp://$HOST:2376`과 `--tlsverify`를 전달하는 대신) `DOCKER_HOST`와 `DOCKER_TLS_VERIFY` 변수도 설정할 수 있습니다.

```console
$ mkdir -pv ~/.docker
$ cp -v {ca,cert,key}.pem ~/.docker

$ export DOCKER_HOST=tcp://$HOST:2376 DOCKER_TLS_VERIFY=1
```

이제 Docker가 기본적으로 안전하게 연결됩니다.

```text
$ docker ps
```

### 그 밖의 모드

완전한 양방향 인증을 원하지 않는다면 플래그를 조합해 다양한 다른 모드로 Docker를 실행할 수 있습니다.

#### 데몬 모드

- `tlsverify`, `tlscacert`, `tlscert`, `tlskey` 설정: 클라이언트를 인증합니다.
- `tls`, `tlscert`, `tlskey`: 클라이언트를 인증하지 않습니다.

#### 클라이언트 모드

- `tls`: 공용/기본 CA 풀을 기반으로 서버를 인증합니다.
- `tlsverify`, `tlscacert`: 지정한 CA를 기반으로 서버를 인증합니다.
- `tls`, `tlscert`, `tlskey`: 클라이언트 인증서로 인증하고, 지정한 CA를 기반으로 서버를 인증하지 않습니다.
- `tlsverify`, `tlscacert`, `tlscert`, `tlskey`: 클라이언트 인증서로 인증하고 지정한 CA를 기반으로 서버를 인증합니다.

클라이언트 인증서가 발견되면 클라이언트가 이를 보내므로 키를 `~/.docker/{ca,cert,key}.pem`에 넣기만 하면 됩니다. 또는 키를 다른 위치에 저장하려면 환경 변수 `DOCKER_CERT_PATH`로 그 위치를 지정할 수 있습니다.

```console
$ export DOCKER_CERT_PATH=~/.docker/zone1/
$ docker --tlsverify ps
```

#### `curl`로 보안 Docker 포트에 연결하기

`curl`을 사용해 테스트 API 요청을 보내려면 명령줄 플래그 세 개를 추가로 사용해야 합니다.

```console
$ curl https://$HOST:2376/images/json \
  --cert ~/.docker/cert.pem \
  --key ~/.docker/key.pem \
  --cacert ~/.docker/ca.pem
```

## 관련 정보

* [저장소 클라이언트 검증에 인증서 사용하기](certificates.md)
* [신뢰할 수 있는 이미지 사용하기](trust/index.md)
