<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/air-gapped-containers/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에어갭 컨테이너

**구독:** Business<br>
**대상:** 관리자

에어갭 컨테이너(air-gapped container)를 사용하면 컨테이너가 데이터를 보내고 받을 수 있는 위치를 제어하여 컨테이너의 네트워크 접근을 제한할 수 있습니다. 이 기능은 컨테이너 네트워크 트래픽에 사용자 지정 프록시 규칙을 적용하므로, 컨테이너에 제한 없는 인터넷 접근을 허용해서는 안 되는 환경을 보호하는 데 도움이 됩니다.

Docker Desktop은 컨테이너 네트워크 트래픽이 연결을 허용하거나, 거부하거나, HTTP 또는 SOCKS 프록시를 통해 터널링하도록 구성할 수 있습니다. 정책을 적용할 TCP 포트와, 단일 프록시를 사용할지 아니면 프록시 자동 구성(Proxy Auto-Configuration, PAC) 파일을 통해 대상별 정책을 사용할지를 제어할 수 있습니다.

## 에어갭 컨테이너를 사용해야 하는 경우

다음과 같은 경우 에어갭 컨테이너를 사용하세요.

- 조직에서 컨테이너가 승인된 내부 서비스와만 통신하도록 요구하는 경우
- 네트워크 격리를 의무화하는 규정 준수 표준(SOC 2, ISO 27001, PCI DSS 등)을 충족해야 하는 경우
- 빌드 또는 런타임 중에 컨테이너가 데이터를 유출하거나 승인되지 않은 외부 엔드포인트에 접근하지 못하게 하려는 경우

## 에어갭 컨테이너의 작동 방식

`containersProxy`는 서로 다른 두 가지 트래픽 경로를 제어합니다.

- 이미지 풀(항상 강제): Docker Desktop은 VM이 시작될 때 `daemon.json`에 데몬의 프록시로 `http.docker.internal:3128`을 고정하므로, 모든 `docker pull` 및 Compose 풀 작업은 PAC 파일 규칙을 포함하여 항상 `containersProxy`를 거칩니다.
- 실행 중인 컨테이너의 아웃바운드 트래픽(명시적으로 활성화): Docker Desktop은 컨테이너의 TCP 연결을 가로채고 `transparentPorts`에 나열된 포트에만 프록시 규칙을 적용합니다. 이 설정이 없으면 실행 중인 컨테이너의 트래픽은 `containersProxy`를 완전히 우회합니다.

!!! important "Important"

    `containersProxy` 아래에 PAC 파일을 구성하는 경우, PAC 파일은 이미지가 호스팅되는 레지스트리에 연결할 수 있는 적절한 프록시 서버를 반환해야 합니다.

기타 고려 사항은 다음과 같습니다.

- PAC 파일 다운로드에 실패하면 컨테이너는 대상 URL에 대한 요청을 차단합니다.
- 포트 80과 443에서는 호스트 이름을 사용할 수 있지만, 다른 포트에서는 IP 주소만 사용할 수 있습니다.

## 사전 요구 사항

에어갭 컨테이너를 구성하기 전에 다음이 필요합니다.

- 사용자가 조직으로 인증하도록 [로그인 강제](../enforce-sign-in/index.md) 활성화
- Docker Business 구독
- 조직 정책을 관리하기 위해 `admin-settings.json` 파일로 구성한 [Settings Management](settings-management/index.md)

## 에어갭 컨테이너 구성하기

[`admin-settings.json` 파일](settings-management/configure-json-file.md)에 컨테이너 프록시를 추가합니다. 예를 들면 다음과 같습니다.

```json
{
  "configurationFileVersion": 2,
  "containersProxy": {
    "locked": true,
    "mode": "manual",
    "http": "",
    "https": "",
    "exclude": [],
    "pac": "http://192.168.1.16:62039/proxy.pac",
    "transparentPorts": "*"
  }
}
```

### 구성 매개변수

`containersProxy` 설정은 `docker image pull`에 적용되는 네트워크 정책을 제어하며, `transparentPorts`가 구성된 경우 실행 중인 컨테이너의 아웃바운드 트래픽에 적용되는 네트워크 정책도 제어합니다.

| 매개변수 | 설명 | 값 |
|-----------|-------------|-------|
| `locked` | 개발자가 설정을 재정의하지 못하게 함 | `true`(잠금), `false`(기본값) |
| `mode` | 프록시 구성 방법 | `system`(시스템 프록시 사용), `manual`(사용자 지정) |
| `http` | HTTP 프록시 서버 | URL(예: `"http://proxy.company.com:8080"`) |
| `https` | HTTPS 프록시 서버 | URL(예: `"https://proxy.company.com:8080"`) |
| `exclude` | 이 주소에 대해 프록시 우회 | 호스트 이름/IP 배열 |
| `pac` | 프록시 자동 구성 파일 URL | PAC 파일의 URL |
| `embeddedPac` | 인라인으로 작성한 프록시 자동 구성 스크립트로, `pac`보다 우선함 | PAC 스크립트 내용 |
| `transparentPorts` | 프록시 규칙이 적용되는 포트 | 쉼표로 구분한 포트 또는 와일드카드(`"*"`) |

### 구성 예시

이미지 풀을 포함한 모든 외부 접근을 차단합니다.

```json
"containersProxy": {
  "locked": true,
  "mode": "manual",
  "http": "",
  "https": "",
  "exclude": [],
  "embeddedPac": "function FindProxyForURL(url, host) { return \"PROXY reject.docker.internal:1234\"; }",
  "transparentPorts": "*"
}
```

PAC 스크립트가 없고 프록시도 설정되지 않으면 연결이 바로 외부로 나가므로, `http`와 `https` 값을 비워 두어도 아무것도 차단되지 않습니다. 이 예시의 PAC 스크립트는 모든 요청을 거부합니다.

특정 내부 서비스를 허용합니다.

```json
"containersProxy": {
  "locked": true,
  "mode": "manual",
  "http": "",
  "https": "",
  "exclude": [],
  "embeddedPac": "function FindProxyForURL(url, host) { if (dnsDomainIs(host, 'internal.company.com') || isInNet(host, '10.0.0.0', '255.0.0.0')) { return 'DIRECT'; } return 'PROXY reject.docker.internal:1234'; }",
  "transparentPorts": "80,443"
}
```

PAC 스크립트는 내부 도메인과 `10.0.0.0/8` 주소를 허용하고 그 밖의 모든 것을 거부합니다. 호스트 이름을 일치시킬 때는 `dnsDomainIs`를, IP 주소를 일치시킬 때는 `isInNet`을 사용하세요. `exclude` 설정은 PAC 스크립트가 거부하는 요청을 허용할 수 없으므로 비워 두세요.

회사 프록시를 통해 라우팅합니다.

```json
"containersProxy": {
  "locked": true,
  "mode": "manual",
  "http": "http://corporate-proxy.company.com:8080",
  "https": "http://corporate-proxy.company.com:8080",
  "exclude": ["localhost", "*.company.local"],
  "transparentPorts": "*"
}
```

## 프록시 자동 구성(PAC) 파일

PAC 파일은 대상별로 규칙을 정의하여 컨테이너의 네트워크 접근을 세밀하게 제어합니다.

### 기본 PAC 파일 구조

```javascript
function FindProxyForURL(url, host) {
	if (localHostOrDomainIs(host, 'internal.corp')) {
		return "PROXY 10.0.0.1:3128";
	}
	if (isInNet(host, "192.168.0.0", "255.255.255.0")) {
	    return "DIRECT";
	}
    return "PROXY reject.docker.internal:1234";
}
```

### 일반 고려 사항

- `FindProxyForURL` 함수의 URL 매개변수 형식은 `http://host_or_ip:port` 또는 `https://host_or_ip:port`입니다.
- 내부 컨테이너가 `https://docs.docker.com//desktop/enterprise/hardened-desktop/air-gapped-containers`에 접근하려고 하면 Docker 프록시 서비스는 `FindProxyForURL`에 host 값으로 docs.docker.com을, URL 값으로 <https://docs.docker.com:443>을 제출합니다. PAC 파일에서 다음과 같이 `shExpMatch` 함수를 사용하는 경우:

    ```console
    if(shExpMatch(url, "https://docs.docker.com:443//desktop/enterprise/hardened-desktop/*")) return "DIRECT";
    ```

    `shExpMatch` 함수는 실패합니다. 대신 다음을 사용하세요.

    ```console
    if (host == docs.docker.com && url.indexOf(":443") > 0) return "DIRECT";
    ```

### PAC 파일 반환값

| 반환값 | 동작 |
|--------------|--------|
| `PROXY host:port` | 지정된 호스트와 포트의 HTTP 프록시를 통해 라우팅 |
| `SOCKS5 host:port` | 지정된 호스트와 포트의 SOCKS5 프록시를 통해 라우팅 |
| `DIRECT` | 프록시 없이 직접 연결 허용 |
| `PROXY reject.docker.internal:any_port` | 요청을 완전히 차단 |

### 고급 PAC 파일 예시

```javascript
function FindProxyForURL(url, host) {
  // Allow access to Docker Hub for approved base images
  if (dnsDomainIs(host, ".docker.io") || host === "docker.io") {
    return "PROXY corporate-proxy.company.com:8080";
  }

  // Allow internal package repositories
  if (localHostOrDomainIs(host, 'nexus.company.com') ||
      localHostOrDomainIs(host, 'artifactory.company.com')) {
    return "DIRECT";
  }

  // Allow development tools on specific ports
  if (url.indexOf(":3000") > 0 || url.indexOf(":8080") > 0) {
    if (isInNet(host, "10.0.0.0", "255.0.0.0")) {
      return "DIRECT";
    }
  }

  // Block access to developer's localhost
  if (host === "host.docker.internal" || host === "localhost") {
    return "PROXY reject.docker.internal:1234";
  }

  // Block all other external access
  return "PROXY reject.docker.internal:1234";
}
```

## 에어갭 컨테이너 구성 확인하기

구성을 적용한 후 컨테이너 네트워크 제한이 작동하는지 테스트합니다.

차단된 접근을 테스트합니다.

```console
$ docker run --rm alpine wget -O- https://www.google.com
# Should fail or timeout based on your proxy rules
```

허용된 접근을 테스트합니다.

```console
$ docker run --rm alpine wget -O- https://internal.company.com
# Should succeed if internal.company.com is in your exclude list or PAC rules
```

프록시 라우팅을 테스트합니다.

```console
$ docker run --rm alpine wget -O- https://docker.io
# Should succeed if routed through approved proxy
```

## 보안 고려 사항

- 네트워크 정책 강제: 에어갭 컨테이너는 Docker Desktop 수준에서 작동합니다. 고급 사용자는 다양한 방법으로 제한을 우회할 수 있으므로, 높은 보안이 필요한 환경에서는 추가적인 네트워크 수준 제어를 고려하세요.
- 개발 워크플로에 미치는 영향: 지나치게 제한적인 정책은 정상적인 개발 워크플로를 방해할 수 있습니다. 충분히 테스트하고 필요한 서비스에 대해 명확한 예외를 제공하세요.
- PAC 파일 관리: 안정적인 내부 인프라에 PAC 파일을 호스팅하세요. PAC 다운로드에 실패하면 컨테이너의 네트워크 접근이 차단됩니다.
- 성능 고려 사항: 규칙이 많은 복잡한 PAC 파일은 컨테이너 네트워크 성능에 영향을 줄 수 있습니다. 규칙을 단순하고 효율적으로 유지하세요.

## 다음 단계

- [Enhanced Container Isolation을 살펴보고](enhanced-container-isolation/index.md) 런타임에 컨테이너가 수행할 수 있는 작업을 더욱 제한하세요.
- [Docker Desktop이 호스트와 컨테이너 네트워킹을 처리하는 방법을 이해하세요](../../features/networking/index.md).
