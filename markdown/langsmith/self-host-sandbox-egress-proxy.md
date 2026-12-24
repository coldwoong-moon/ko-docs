<!-- 원문: https://docs.langchain.com/langsmith/self-host-sandbox-egress-proxy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 정방향 프록시로 셀프 호스팅 Sandbox 이그레스 라우팅하기

우회 목록, Basic 프록시 인증, 사용자 지정 CA 신뢰를 사용해 셀프 호스팅 LangSmith Sandbox의 아웃바운드 연결을 회사의 HTTP 또는 HTTPS 정방향 프록시로 보냅니다.

셀프 호스팅 `sandbox-host`는 대상에 직접 연결하는 대신 샌드박스의 모든 아웃바운드 연결을 회사의 정방향 프록시로 보낼 수 있습니다. 네트워크가 프록시를 통한 아웃바운드 트래픽만 허용하거나, 보안팀이 모든 샌드박스 트래픽이 프록시의 접근 정책과 로깅을 거치도록 요구하는 경우에 사용하세요.

샌드박스 트래픽이 microVM을 벗어나는 방식은 [Sandbox 아키텍처](self-host-sandbox-architecture.md)를 참고하세요. 설치는 [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 참고하세요.

## 프록시 이그레스 동작 방식 이해하기

샌드박스의 각 아웃바운드 TCP 연결은 먼저 호스트의 [샌드박스 인증 프록시](sandbox-auth-proxy.md)에 도달합니다. 호스트는 샌드박스의 허용 및 거부 목록과 인증 프록시 규칙을 적용한 다음, `HTTP_PROXY`와 `HTTPS_PROXY`로 구성된 클라이언트와 같은 방식으로 트래픽을 정방향 프록시로 보냅니다.

- **일반 HTTP**: `GET http://example.com/path` 같은 표준 프록시 요청으로 전송됩니다. 허용 목록에 있는 IP 주소로 가는 HTTP는 예외입니다. 이 경우 포트 80으로의 `CONNECT` 터널을 거치므로, 호스트는 `Host` 헤더가 아니라 샌드박스가 연결한 주소를 확인합니다.
- **HTTPS와 기타 TCP**: `CONNECT example.com:443`이나 `CONNECT github.com:22`처럼 대상 호스트와 포트로의 `CONNECT` 터널을 통해 전송됩니다.

호스트는 다음 규칙도 적용합니다.

- **직접 연결로 대체하지 않음**: 정방향 프록시가 요청을 거부하거나 터널을 열 수 없으면 요청이나 연결이 실패합니다. 호스트는 직접 연결로 다시 시도하지 않습니다.
- **우회 목록**: 호스트는 동일한 샌드박스 접근 검사를 적용하면서 `noProxy`의 대상에 직접 연결합니다.
- **LangSmith API**: 호스트는 샌드박스에서 LangSmith 설치의 API로 가는 HTTPS 요청을 정방향 프록시를 거치지 않고 직접 연결합니다.

프록시 처리는 샌드박스 외부의 호스트에서 이루어집니다. 샌드박스 안의 코드는 정방향 프록시 주소를 볼 수 없으며 `HTTP_PROXY`나 `HTTPS_PROXY`를 설정할 필요가 없습니다.

## 요구 사항 확인하기

프록시 이그레스에는 다음이 필요합니다.

- `sandbox-host` 이미지용 LangSmith. 0.17 릴리스 계열에서는 0.17.32 이상, 0.18 계열에서는 0.18.5rc1 이상.
- `sandboxes.authProxy.httpProxy.url`용 LangSmith Helm 차트. 0.17 릴리스 계열에서는 0.17.10 이상, 0.18 계열에서는 0.18.0-rc.21 이상. 이전 차트는 대신 `enabled`, `scheme`, `host`, `port`로 프록시를 구성하며 자격 증명을 전달할 수 없습니다.
- 표준 HTTP 프록시 요청과 포트 443으로의 `CONNECT`를 허용하는 정방향 프록시. 포트 22의 SSH를 통한 Git 같은 다른 TCP 서비스나 허용 목록에 있는 IP 주소의 HTTP에 연결하려면 프록시가 해당 포트로의 `CONNECT`도 허용해야 합니다.
- Sandbox 노드 풀에서 프록시로의 네트워크 연결. 프록시 주소는 사설 IP 주소이거나, LangSmith 0.17.36 이상에서는 `squid.proxy.svc.cluster.local` 같은 클러스터 내 Kubernetes Service 이름일 수 있습니다.

정방향 프록시는 Basic 인증을 요구할 수 있으며, 이를 사용하려면 0.17 릴리스 계열에서는 LangSmith 0.17.37 이상, 0.18 계열에서는 0.18.11rc1 이상이 필요합니다. `sandbox-host`는 NTLM, Negotiate(Kerberos), Digest 프록시 인증이나 클라이언트 인증서(mTLS)를 지원하지 않습니다. HTTPS 프록시는 호스트가 프록시의 서버 인증서를 신뢰하기만 하면 되는 경우에 동작합니다.

## 프록시 구성하기

!!! note

    샌드박스를 [별도의 클러스터](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster)에서 실행한다면 대신 `langsmith-sandbox` 차트에서 프록시를 구성하세요. `sandbox_egress_proxy_url` 키로 Secret에 URL을 추가하고, `authProxy.httpProxy.noProxy`를 설정하고, 사설 CA를 `config.customCa`에 추가하세요. 외부 런타임을 사용하면 `langsmith` 차트는 `sandboxes.authProxy.httpProxy`를 렌더링하지 못하고 실패합니다.

샌드박스 이그레스를 정방향 프록시로 라우팅하려면 다음과 같이 하세요.

1. **값에 프록시 설정 추가하기**

    LangSmith Helm 값에서 `sandboxes.authProxy.httpProxy`를 설정하세요.

    ```yaml
    sandboxes:
      authProxy:
        httpProxy:
          url: http://proxy.corp.internal:3128
          noProxy:
            - .corp.internal
    ```

    - **`url`**: 프록시 URL. `http://host:port`이며, 프록시 연결 자체가 TLS를 사용하면 `https://host:port`입니다. 호스트는 호스트 이름, IP 주소, 클러스터 내 Service 이름일 수 있습니다. 이그레스를 직접 보내려면 비워 두세요. URL에 자격 증명이 담길 수 있으므로(다음 단계 참고) 차트는 URL을 LangSmith 앱 Secret에 저장합니다. `config.existingSecretName`을 설정했다면 `url`을 비워 두고 대신 `sandbox_egress_proxy_url` 키로 해당 Secret에 URL을 추가하세요.
    - **`noProxy`**: 호스트가 프록시를 거치지 않고 직접 연결하는 대상. `NO_PROXY` 환경 변수와 같은 방식으로 대조합니다. `corp.internal` 같은 항목은 해당 호스트와 그 하위 도메인에 일치하고, `.corp.internal`처럼 앞에 점이 있는 항목은 하위 도메인에만 일치하며, `*`는 모든 호스트에 일치합니다. 항목은 IP 주소, `10.0.0.0/8` 같은 CIDR 범위, `host:port` 쌍일 수도 있습니다.

    `url`이 경로가 없는 `http://` 또는 `https://` URL이 아니거나, `url`을 `config.existingSecretName` 또는 `config.disableSecretCreation`과 함께 설정하면 차트 렌더링이 실패합니다. LangSmith 0.17.36 이상에서는 `sandbox-host`도 시작할 때 프록시 주소를 확인합니다. 루프백이나 클라우드 메타데이터 주소이면 샌드박스를 만들 때마다 실패하는 대신 `sandbox host config invalid`와 함께 파드가 중지됩니다.

2. **(선택 사항) 프록시에 인증하기**

    프록시에 사용자 이름과 비밀번호가 필요하면 URL에 추가하세요.

    ```text
    http://svc-sandboxes:p%40ssw0rd@proxy.corp.internal:3128
    ```

    사용자 이름과 비밀번호의 예약 문자는 `@`를 `%40`으로, `:`을 `%3A`로, `/`를 `%2F`로 바꾸는 것처럼 퍼센트 인코딩하세요. URL을 값의 `url`이나 `config.existingSecretName`의 `sandbox_egress_proxy_url` 키로 설정하세요.

    `sandbox-host`는 모든 `CONNECT`와 일반 HTTP 프록시 요청에서 자격 증명을 Basic `Proxy-Authorization` 헤더로 프록시에 보냅니다. 샌드박스는 자격 증명을 볼 수 없습니다. 호스트가 터널을 열고, 샌드박스의 코드가 보내는 `Proxy-Authorization` 헤더는 모두 제거합니다. Basic 자격 증명은 암호화되지 않으므로 Sandbox 노드와 프록시 사이의 네트워크를 신뢰할 수 없다면 `https` 프록시 URL을 사용하세요.

    프록시가 자격 증명을 거부하면 샌드박스의 연결이 실패하고 `sandbox-host` 로그에 `upstream proxy CONNECT rejected: 407`이 표시됩니다. 비밀번호를 교체한 뒤에는 Secret을 업데이트하고 `sandbox-host` Deployment를 다시 시작하세요. URL은 시작할 때만 읽습니다.

3. **(선택 사항) HTTPS 프록시용 사설 CA 신뢰하기**

    프록시 URL이 `https`를 사용하고 사설 CA가 프록시의 인증서를 발급한다면 해당 CA를 `config.customCa`의 번들에 추가하세요. `sandbox-host` 파드는 시스템 루트에 더해 다른 LangSmith 서비스와 같은 번들을 신뢰합니다. [TLS용 내부 CA 마운트하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요.

4. **변경 적용하기**

    Helm 릴리스를 업그레이드하세요. 이 설정을 변경하면 `sandbox-host` Deployment가 롤아웃되므로 각 호스트는 다시 시작하기 전에 실행 중인 샌드박스를 드레이닝합니다. [롤링 업그레이드 이해하기](https://docs.langchain.com/langsmith/self-host-sandbox-operations#understand-a-rolling-upgrade)를 참고하세요.

5. **이그레스 확인하기**

    샌드박스를 만들고 그 안에서 공개 URL을 요청하세요.

    ```bash
    curl -sS -o /dev/null -w '%{http_code}\n' https://www.langchain.com/
    ```

    명령은 `200`을 출력하고, 정방향 프록시는 Sandbox 노드에서 온 `CONNECT www.langchain.com:443` 요청을 기록합니다. `http://` URL에 대한 요청은 대신 프록시 로그에 `GET http://...` 요청으로 나타납니다.

## 사설 서비스에 직접 연결하기

기본적으로 `sandbox-host`는 사설 주소 연결을 거부하므로, `noProxy`가 연결을 직접 보내더라도 샌드박스는 내부 서비스에 연결할 수 없습니다. 셀프 호스팅 설치에서는 샌드박스의 `allow_list`가 해당 대상을 호스트 이름, `*.corp.internal` 같은 글롭, 정규식으로 허용하면 샌드박스가 사설 주소에 연결할 수 있습니다. 리터럴 IP 주소에는 IP 또는 CIDR 항목이 필요합니다. `deny_list`가 있거나 `access_control`이 없는 샌드박스는 사설 주소에 연결할 수 없습니다. [허용 목록과 거부 목록](sandbox-auth-proxy.md#allow-and-deny-lists)을 참고하세요.

예를 들어 내부 네트워크의 Git과 데이터베이스에 더해 정방향 프록시를 통한 공개 HTTP와 HTTPS가 필요한 샌드박스는 다음 `proxy_config`를 사용합니다.

```json
{
  "access_control": {
    "allow_list": ["*:80", "*:443", "git.corp.internal", "db.corp.internal:5432"]
  }
}
```

호스트는 호스트 이름을 확인한 뒤 연결하는 주소를 검사합니다. 루프백과 클라우드 메타데이터 주소는 목록에 있더라도 계속 차단됩니다. 이를 위한 Helm 설정은 필요하지 않습니다.

`allow_list`에 이름이 있으면 샌드박스는 `api.team.svc.cluster.local` 같은 Kubernetes 이름으로 클러스터의 Service에도 연결할 수 있습니다. 정방향 프록시는 클러스터 이름을 확인할 수 없으므로, 프록시를 사용한다면 `.svc.cluster.local`을 `noProxy`에 추가하세요.

!!! warning

    `*`와 `*:443`을 포함해 일치하는 모든 항목이 적용됩니다. 셀프 호스팅 설치에서 `["*:80", "*:443"]` 같은 `allow_list`는 해당 포트의 사설 대상도 엽니다. 샌드박스를 만들거나 업데이트할 수 있는 사람은 누구나 클러스터 내부 주소를 포함한 사설 주소를 허용 목록에 넣을 수 있으므로, 그에 맞게 샌드박스를 만들 수 있는 사람을 제한하세요.

## 프록시 보호하기

대상 호스트 이름은 호스트가 아니라 정방향 프록시가 확인합니다. 호스트는 호스트 이름을 샌드박스 접근 목록과 대조하고 기본적으로 리터럴 사설, 루프백, 클라우드 메타데이터 IP 주소를 차단하지만, 프록시가 호스트 이름을 어떤 주소로 확인하는지는 볼 수 없습니다. 내부 주소로 확인되는 호스트 이름을 요청하는 샌드박스는 프록시가 허용하면 그 주소에 연결됩니다.

내부 네트워크와 클라우드 메타데이터 엔드포인트처럼 샌드박스가 연결해서는 안 되는 대상을 차단하도록 프록시의 접근 정책을 구성하세요.

## 제한 사항 이해하기

- **사설 서비스에는 연결 경로가 필요합니다**: 정방향 프록시는 프록시 자체가 연결할 수 있는 대상에만 연결합니다. 사설 서비스에 대한 VPN이나 네트워크 피어링을 제공하지 않습니다.
- **TLS 검사 프록시**: 프록시가 터널 안의 HTTPS를 복호화하고 다시 암호화하면 클라이언트는 검사용 CA의 인증서를 보게 됩니다. 인증 프록시 규칙과 일치하는 호스트에서는 `sandbox-host`가 그 클라이언트이므로 CA를 `config.customCa`에 추가하세요. 다른 호스트에서는 샌드박스의 프로그램이 클라이언트이므로 CA를 Sandbox 이미지의 신뢰 저장소에 추가하세요. 또는 샌드박스 트래픽을 검사에서 제외하세요.

## 함께 보기

- [샌드박스 인증 프록시](sandbox-auth-proxy.md)
- [Sandbox 아키텍처](self-host-sandbox-architecture.md)
- [업그레이드와 운영](https://docs.langchain.com/langsmith/self-host-sandbox-operations)
- [사용자 지정 TLS 인증서 구성하기](self-host-custom-tls-certificates.md)
