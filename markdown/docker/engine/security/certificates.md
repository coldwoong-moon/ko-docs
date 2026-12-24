<!-- 원문: https://docs.docker.com/engine/security/certificates/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인증서로 저장소 클라이언트 검증하기

[HTTPS로 Docker 실행하기](protect-access.md)에서 기본적으로 Docker는 네트워크로 연결되지 않은 Unix 소켓을 통해 실행되며, Docker 클라이언트와 데몬이 HTTPS로 안전하게 통신하려면 TLS를 활성화해야 한다는 것을 배웠습니다. TLS는 레지스트리 엔드포인트의 진위를 보장하고 레지스트리와 주고받는 트래픽이 암호화되도록 합니다.

이 문서에서는 인증서 기반 클라이언트-서버 인증을 사용해 Docker 레지스트리 서버와 Docker 데몬(레지스트리 서버의 클라이언트) 간의 트래픽을 암호화하고 적절하게 인증하는 방법을 보여 줍니다.

레지스트리의 인증 기관(CA) 루트 인증서를 설치하는 방법과 검증을 위한 클라이언트 TLS 인증서를 설정하는 방법을 보여 줍니다.

## 구성 이해하기

사용자 지정 인증서는 데몬의 인증서 루트 아래에 `localhost` 같은 레지스트리의 호스트 이름과 같은 이름의 디렉터리를 만들어 구성합니다. 모든 `*.crt` 파일은 이 디렉터리에 CA 루트로 추가됩니다.

인증서 루트의 위치는 플랫폼에 따라 다릅니다.

- 네이티브 Linux Engine: `/etc/docker/certs.d/`
- 루트리스 Linux: `/etc/docker/certs.d`가 아니라 `$XDG_CONFIG_HOME/docker/certs.d`(기본값은 `~/.config/docker/certs.d`)
- 네이티브 Windows Engine(Windows 컨테이너): `%PROGRAMDATA%\docker\certs.d`(일반적으로 `C:\ProgramData\docker\certs.d`). 레지스트리 주소에 포트가 포함되어 있으면 Windows 파일 이름에는 `:`이 들어갈 수 없으므로 디렉터리 이름에서 콜론을 제거합니다. 예를 들어 `registry.example.com:5000`은 `registry.example.com5000`이 됩니다.
- Linux 컨테이너를 사용하는 Docker Desktop: 호스트의 `~/.docker/certs.d`에 클라이언트 인증서를 넣습니다. Docker Desktop이 VM으로 복사하므로 VM 안의 `/etc/docker/certs.d`를 직접 구성하지 마세요. 신뢰할 수 있는 CA는 호스트 인증서 저장소(Windows에서는 Windows 인증서 저장소)에서 가져올 수도 있습니다.

!!! note "Note"

    Linux에서는 모든 루트 인증 기관이 호스트의 루트 CA 집합을 포함한 시스템 기본값과 병합됩니다. Windows Server에서 Docker를 실행하거나 Windows 컨테이너와 함께 Docker Desktop for Windows를 실행한다면, 사용자 지정 루트 인증서가 구성되지 않은 경우에만 시스템 기본 인증서가 사용됩니다.

하나 이상의 `<filename>.key/cert` 쌍이 있으면 원하는 저장소에 접근하는 데 사용자 지정 인증서가 필요하다는 것을 Docker에 나타냅니다.

!!! note "Note"

    인증서가 여러 개 있으면 알파벳 순서로 각각 시도합니다. 4xx 수준이나 5xx 수준의 인증 오류가 발생하면 Docker는 다음 인증서로 계속 시도합니다.

다음은 사용자 지정 인증서가 있는 구성을 보여 줍니다.

```text
    /etc/docker/certs.d/        <-- Certificate directory
    └── localhost:5000          <-- Hostname:port
       ├── client.cert          <-- Client certificate
       ├── client.key           <-- Client key
       └── ca.crt               <-- Root CA that signed
                                    the registry certificate, in PEM
```

앞의 예는 운영 체제에 따라 다르며 설명용일 뿐입니다. 운영 체제가 제공하는 번들 인증서 체인을 만드는 방법은 운영 체제 문서를 참고해야 합니다.

## 클라이언트 인증서 만들기

OpenSSL의 `genrsa`와 `req` 명령을 사용해 먼저 RSA 키를 생성한 다음 그 키로 인증서를 만듭니다.

```console
$ openssl genrsa -out client.key 4096
$ openssl req -new -x509 -text -key client.key -out client.cert
```

!!! note "Note"

    이 TLS 명령은 Linux에서만 동작하는 인증서 집합을 생성합니다. macOS의 OpenSSL 버전은 Docker에 필요한 인증서 유형과 호환되지 않습니다.

## 문제 해결 팁

Docker 데몬은 `.crt` 파일을 CA 인증서로, `.cert` 파일을 클라이언트 인증서로 해석합니다. CA 인증서에 올바른 `.crt` 확장자 대신 실수로 `.cert` 확장자를 지정하면 Docker 데몬은 다음 오류 메시지를 기록합니다.

```text
Missing key KEY_NAME for client certificate CERT_NAME. CA certificates should use the extension .crt.
```

포트 번호 없이 Docker 레지스트리에 접근한다면 디렉터리 이름에 포트를 추가하지 마세요. 다음은 `docker login my-https.registry.example.com`으로 접근하는 기본 포트 443의 레지스트리 구성을 보여 줍니다.

```text
    /etc/docker/certs.d/
    └── my-https.registry.example.com          <-- Hostname without port
       ├── client.cert
       ├── client.key
       └── ca.crt
```

## 관련 정보

* [신뢰할 수 있는 이미지 사용하기](trust/index.md)
* [Docker 데몬 소켓 보호하기](protect-access.md)
