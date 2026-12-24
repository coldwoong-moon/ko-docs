<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/management/security/encryption/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# TLS

Redis TLS 지원

Redis는 버전 6부터 컴파일 시점에 활성화해야 하는 선택적 기능으로 SSL/TLS를 지원합니다.

## 시작하기

### 빌드

TLS를 지원하도록 빌드하려면 OpenSSL 개발 라이브러리(예: Debian/Ubuntu의 `libssl-dev`)가 필요합니다.

다음 명령으로 Redis를 빌드하세요.

```sh
make BUILD_TLS=yes
```

### 테스트

TLS로 Redis 테스트 스위트를 실행하려면 TCL용 TLS 지원(즉, Debian/Ubuntu의 `tcl-tls` 패키지)이 필요합니다.

1. `./utils/gen-test-certs.sh`를 실행하여 루트 CA와 서버 인증서를 생성하세요.

2. `./runtest --tls` 또는 `./runtest-cluster --tls`를 실행하여 TLS 모드에서 Redis 및 Redis 클러스터 테스트를 실행하세요.

### 수동으로 실행하기

TLS 모드로 Redis 서버를 수동으로 실행하려면 다음과 같이 하세요(`gen-test-certs.sh`를 호출하여 샘플 인증서/키를 사용할 수 있다고 가정합니다).

```
./src/redis-server --tls-port 6379 --port 0 \
    --tls-cert-file ./tests/tls/redis.crt \
    --tls-key-file ./tests/tls/redis.key \
    --tls-ca-cert-file ./tests/tls/ca.crt
```

`redis-cli`로 이 Redis 서버에 연결하려면 다음과 같이 하세요.

```
./src/redis-cli --tls \
    --cert ./tests/tls/redis.crt \
    --key ./tests/tls/redis.key \
    --cacert ./tests/tls/ca.crt
```

### 인증서 구성

TLS를 지원하려면 X.509 인증서와 개인 키로 Redis를 구성해야 합니다. 또한 인증서를 검증할 때 신뢰할 수 있는 루트로 사용할 CA 인증서 번들 파일이나 경로를 지정해야 합니다. DH 기반 암호를 지원하기 위해 DH 매개변수 파일도 구성할 수 있습니다. 예를 들면 다음과 같습니다.

```
tls-cert-file /path/to/redis.crt
tls-key-file /path/to/redis.key
tls-ca-cert-file /path/to/ca.crt
tls-dh-params-file /path/to/redis.dh
```

### TLS 수신 포트

`tls-port` 구성 지시문은 지정된 포트에서 SSL/TLS 연결을 받도록 활성화합니다. 이는 TCP 연결을 위해 `port`에서 수신하는 것에 **추가로** 이루어지므로, TLS 연결과 비 TLS 연결을 동시에 사용하여 서로 다른 포트에서 Redis에 접근할 수 있습니다.

`port 0`을 지정하여 비 TLS 포트를 완전히 비활성화할 수 있습니다. 기본 Redis 포트에서 TLS만 활성화하려면 다음을 사용하세요.

```
port 0
tls-port 6379
```

### 클라이언트 인증서 인증

기본적으로 Redis는 상호 TLS를 사용하며, 클라이언트가 유효한 인증서(`ca-cert-file` 또는 `ca-cert-dir`로 지정한 신뢰할 수 있는 루트 CA에 대해 인증됨)로 인증하도록 요구합니다.

`tls-auth-clients no`를 사용하여 클라이언트 인증을 비활성화할 수 있습니다.

### 복제

Redis 마스터 서버는 연결하는 클라이언트와 복제본 서버를 같은 방식으로 처리하므로, 위의 `tls-port` 및 `tls-auth-clients` 지시문은 복제 링크에도 적용됩니다.

복제본 서버 쪽에서는 마스터로 나가는 연결에 TLS를 사용하도록 `tls-replication yes`를 지정해야 합니다.

### 클러스터

Redis 클러스터를 사용할 때는 클러스터 버스와 노드 간 연결에 TLS를 활성화하기 위해 `tls-cluster yes`를 사용하세요.

### Sentinel

Sentinel은 공통 Redis 구성에서 네트워킹 구성을 물려받으므로, 위의 모든 내용이 Sentinel에도 적용됩니다.

마스터 서버에 연결할 때 Sentinel은 `tls-replication` 지시문을 사용하여 TLS 연결이 필요한지 비 TLS 연결이 필요한지 결정합니다.

또한 바로 그 `tls-replication` 지시문이 다른 Sentinel의 연결을 받는 Sentinel 포트도 TLS를 지원할지 결정합니다. 즉, `tls-replication`이 활성화된 경우에만 Sentinel이 `tls-port`로 구성됩니다.

### TLS 그룹

Redis 8.12부터 `tls-groups` 구성 지시문은 TLS 핸드셰이크 중에 Redis가 제공하고 받아들이는 명명된 그룹(타원 곡선과 같은 키 교환 그룹)을 제어합니다. 우선순위가 가장 높은 것부터 가장 낮은 것 순으로 콜론으로 구분한 목록으로 설정하세요.

```
tls-groups X25519:prime256v1
```

Redis는 값을 변경하지 않고 OpenSSL에 전달하므로, 링크된 OpenSSL 빌드가 받아들이는 모든 그룹 이름이 유효합니다. 구문은 `SSL_CTX_set1_groups_list(3ssl)` 맨페이지를 참고하세요.
`tls-groups`를 설정하지 않으면 OpenSSL은 기본 목록을 사용합니다.

이 설정은 들어오는 클라이언트 연결과, Redis가 복제, 클러스터 및 그 밖의 서버 간 링크를 위해 만드는 나가는 연결에 적용됩니다. 연결의 양쪽은 최소 하나의 그룹을 공유해야 하며, 그렇지 않으면 핸드셰이크가 실패합니다.

실행 중에 `CONFIG SET`으로 `tls-groups`를 변경할 수 있습니다. TLS가 활성화된 상태에서 OpenSSL이 그룹 이름을 거부하면 명령이 실패하고 이전 설정이 계속 적용됩니다. OpenSSL 기본값으로 돌아가려면 빈 문자열로 설정하세요.

`redis-cli`와 `redis-benchmark`는 `--tls-groups` 옵션으로 같은 목록을 받습니다.

#### 빌드 요구 사항

`tls-groups`에는 OpenSSL 1.0.2 이상이 필요합니다. 더 오래된 OpenSSL에서 `BUILD_TLS=yes`로 빌드하면 컴파일 시점에 실패합니다. 이 옵션 없이 TLS 지원을 빌드하려면 `TLS_NO_GROUPS`를 정의하세요.

```sh
make BUILD_TLS=yes CFLAGS=-DTLS_NO_GROUPS
```

이러한 빌드에서 `tls-groups`를 설정하면 무시되는 대신 TLS 구성이 실패하며, `redis-cli`와 `redis-benchmark`는 `--tls-groups`를 받지 않습니다.

### 추가 구성

TLS 프로토콜 버전, 암호, 암호 스위트, 명명된 그룹 등의 선택을 제어하기 위한 추가 TLS 구성을 사용할 수 있습니다. 자세한 내용은 자체적으로 문서화된 `redis.conf`를 참고하세요.

### 성능 고려 사항

TLS는 SSL 연결에 대한 쓰기/읽기, 암호화/복호화 및 무결성 검사로 인한 오버헤드가 있는 계층을 통신 스택에 추가합니다. 따라서 TLS를 사용하면 Redis 인스턴스당 달성 가능한 처리량이 감소합니다(자세한 내용은 이 [토론](https://github.com/redis/redis/issues/7595) 참고).

### 제한 사항

버전 8.0부터 Redis는 TLS에서 I/O 스레딩을 지원합니다.
