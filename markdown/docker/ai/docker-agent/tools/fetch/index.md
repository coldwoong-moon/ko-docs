<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/fetch/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Fetch 도구

_HTTP/HTTPS URL에서 콘텐츠를 읽습니다._

## 개요

fetch 도구를 사용하면 에이전트가 하나 이상의 HTTP/HTTPS URL에서 콘텐츠를 가져올 수 있습니다. 이 도구는 **읽기 전용**으로, `GET` 요청만 지원합니다. `robots.txt`를 준수하고, 응답 크기를 제한하며(URL당 1 MB), 콘텐츠를 일반 텍스트, Markdown(HTML에서 변환), 원시 HTML로 반환할 수 있습니다.

!!! note "Note"

    **GET 전용**

    fetch 도구는 `POST`, `PUT`, `DELETE`나 다른 메서드를 지원하지 **않으며**, 요청 본문이나 호출별 사용자 지정 헤더를 노출하지 않습니다(도구 세트는 여전히 모든 요청에 정적 [자격 증명 헤더](#custom-headers)를 첨부할 수 있습니다). 다른 메서드로 REST 엔드포인트를 호출하려면 [API 도구](../api/index.md)나 [OpenAPI 도구 세트](../openapi/index.md)를 사용하세요.

## 구성

```yaml
toolsets:
  - type: fetch
```

### 옵션

| 속성                | 타입          | 기본값  | 설명                                                                                                                                                                                                                                                                                                             |
| ------------------- | ------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `timeout`           | int           | `30`    | 기본 요청 타임아웃(초)입니다(도구 호출별로 재정의 가능). |
| `escape_html`       | boolean       | `false` | 여러 URL의 JSON 결과에서 `<`, `>`, `&`에 대한 기존 HTML 이스케이프를 복원합니다. 디코딩된 콘텐츠는 동일하며 단일 URL 결과는 영향을 받지 않습니다. [JSON 출력 호환성](#json-output-compatibility)을 참고하세요. |
| `allowed_domains`   | array[string] | _없음_  | 도구가 가져올 수 있는 호스트의 허용 목록입니다. 설정하면 호스트가 목록에 **없는** 모든 URL은 네트워크 호출이 이루어지기 전에 거부됩니다. `blocked_domains`와 함께 사용할 수 없습니다. |
| `blocked_domains`   | array[string] | _없음_  | 도구가 가져와서는 안 되는 호스트의 거부 목록입니다. 호스트가 이 패턴 중 하나와 일치하는 URL은 네트워크 호출(`robots.txt` 포함)이 이루어지기 전에 거부됩니다. `allowed_domains`와 함께 사용할 수 없습니다. |
| `allow_private_ips` | boolean       | `false` | **공개되지 않은** IP 주소(루프백, RFC1918, 링크 로컬(`169.254.169.254`의 클라우드 메타데이터 엔드포인트 포함), 멀티캐스트, 미지정 주소)에 대한 연결을 허용합니다. `localhost`나 내부 서비스에 접근하려면 필요합니다. 아래의 [SSRF 보호](#ssrf-protection-and-reaching-localhost)를 참고하세요. |
| `headers`           | map[string]string | _없음_ | 도구 세트가 보내는 **모든** 요청(`robots.txt` 포함)에 첨부되는 정적 HTTP 헤더입니다. 값은 시크릿을 위해 `${env.VAR}`를 지원합니다. 호출자가 제공한 항목은 기본 `User-Agent`와 형식에 따라 정해지는 `Accept` 헤더를 재정의합니다. 자격 증명이 타사 호스트로 절대 유출되지 않도록 다른 호스트로 리디렉션될 때는 헤더가 제거됩니다. 아래의 [사용자 지정 헤더](#custom-headers)를 참고하세요. |

### 도메인 일치

`allowed_domains`와 `blocked_domains`의 도메인 패턴은 다음 규칙을 사용합니다(대소문자 구분 안 함).

- **단순 도메인**: `example.com`은 호스트 `example.com`*뿐 아니라* `docs.example.com` 같은 모든 하위 도메인에도 일치합니다. 접미사만 같은 관련 없는 호스트(예: `badexample.com`)와는 일치하지 **않습니다**.
- **앞에 오는 점**: `.example.com`은 엄밀한 하위 도메인(`docs.example.com`, `a.b.example.com`)**에만** 일치하고 최상위 도메인 `example.com`과는 일치하지 않습니다.
- **와일드카드 glob**: `*.example.com`은 앞에 점이 오는 형식의 별칭이며, 최상위 도메인은 제외됩니다. `*`는 맨 앞의 `*.` 토큰으로만 유효합니다(`foo.*`, `*.*.example.com`, 단독 `*` 같은 항목은 구성을 로드할 때 거부됩니다).
- **IP 리터럴**: IP 주소는 정확히 일치해야 합니다(`169.254.169.254`).
- **CIDR 범위**: `169.254.0.0/16`, `10.0.0.0/8`, `::1/128`, `fc00::/7`. URL의 호스트가 해당 네트워크 안의 IP로 파싱되면 일치합니다. 호스트 이름은 CIDR 패턴과 절대 일치하지 않습니다. 형식이 잘못된 CIDR은 구성을 로드할 때 거부됩니다.
- FQDN 형식 URL(`http://example.com./`)의 **끝에 오는 점**은 일치 여부를 확인하기 전에 제거되므로 거부 목록 항목을 우회할 수 없습니다.

두 목록은 함께 사용할 수 없습니다. 하나의 fetch 도구 세트에는 `allowed_domains`나 `blocked_domains` 중 하나만 설정할 수 있습니다.

목록이 구성되어 있으면 모든 리디렉션 대상이 같은 목록에 대해 다시 검사됩니다. 허용된 출처에 대한 요청이 금지된 호스트로 리디렉션되면 리디렉션에서 데이터를 읽기 전에 거부됩니다.

!!! warning "Warning"

    **제한 사항**

    일치 여부는 URL 호스트의 문자열만으로 판단합니다. DNS 확인을 수행하지 **않으며**, 대체 IP 인코딩(10진수 `2852039166`, 16진수 `0xa9.0xfe.0xa9.0xfe`, 8진수 등)을 정규화하지 **않습니다**. 단, IPv4 매핑 IPv6 주소는 IPv4 형식으로 정규화됩니다. 특정 IP에 대한 접근을 거부해야 하면 대체 인코딩도 나열하거나 네트워크 계층에서 차단하세요.

### 사용자 지정 타임아웃

```yaml
toolsets:
  - type: fetch
    timeout: 60
```

### JSON 출력 호환성

여러 URL을 호출하면 JSON 배열이 반환됩니다. 기본적으로 `<`, `>`, `&`는 토큰 사용량을 줄이기 위해 이스케이프하지 않습니다. 도구의 원래 JSON 출력과 바이트 단위로 호환되어야 하는 사용처에서는 `escape_html: true`로 설정해 이전 인코딩(`\u003c`, `\u003e`, `\u0026`)을 복원하세요.

```yaml
toolsets:
  - type: fetch
    escape_html: true
```

두 인코딩 모두 유효한 JSON이며 디코딩된 콘텐츠와 메타데이터는 동일합니다. 이 설정은 JSON 직렬화만 변경하며 요청, HTML에서 Markdown/텍스트로의 변환, 단일 URL 출력은 변경하지 않습니다. 이는 도구 세트 설정이며 모델에 노출되는 도구 매개변수가 아닙니다. 원시 HTML은 여전히 `format: html`로 별도로 선택합니다.

### 사용자 지정 헤더

모든 요청에 정적 헤더(보통 자격 증명)를 첨부합니다. 값은 `${env.VAR}` 보간을 지원하므로 시크릿을 YAML에 넣지 않아도 되며, 다른 호스트로 리디렉션될 때는 헤더가 제거되므로 리디렉션 체인이 헤더를 타사 호스트로 유출할 수 없습니다.

```yaml
toolsets:
  - type: fetch
    allowed_domains:
      - docs.internal.example.com
    headers:
      Authorization: "Bearer ${env.INTERNAL_DOCS_TOKEN}"
      X-Internal-Client: "docker-agent"
```

!!! warning "Warning"

    **자격 증명 헤더는 허용 목록과 함께 사용하기**

    `headers`에 자격 증명(예: `Authorization`)이 있으면 이를 받아야 하는 특정 호스트를 `allowed_domains`에 설정하세요. 표준 라이브러리는 도메인 간 리디렉션에서 이미 소수의 허용 목록(`Authorization`, `Cookie`, `WWW-Authenticate`)을 제거하고, fetch 도구는 추가로 호스트 간 리디렉션에서 운영자가 제공한 모든 헤더를 제거합니다. 하지만 실수로 인한 유출을 막는 가장 강력한 보장은 허용 목록입니다.

### 특정 도메인으로 제한하기

```yaml
toolsets:
  - type: fetch
    allowed_domains:
      - docker.com          # docker.com and *.docker.com
      - github.com          # github.com and *.github.com
      - .githubusercontent.com  # only subdomains, e.g. raw.githubusercontent.com
```

### 민감한 호스트 차단하기

```yaml
toolsets:
  - type: fetch
    blocked_domains:
      - 169.254.169.254       # cloud metadata endpoint (literal IP)
      - 169.254.0.0/16        # entire link-local range (CIDR)
      - 10.0.0.0/8            # RFC1918 private range
      - "*.internal.example.com"  # any subdomain (wildcard)
      - internal.example.com  # internal corporate hostname
```

!!! note "Note"

    **기본적으로 이미 차단됨**

    fetch 도구의 SSRF 보호 직접 경로를 보호하기 위해 루프백, RFC1918, 링크 로컬(`169.254.169.254` 포함), 멀티캐스트, 미지정 주소를 `blocked_domains`에 추가할 필요는 **없습니다**. 이 경로는 연결 시점에 이러한 주소로 확인된 연결을 거부합니다. 조건에 맞는 요청이 Docker Desktop의 PAC 프록시를 통해 라우팅되면 해당 프록시가 자체 대상 정책을 선택하고 적용합니다. 위 예제는 네트워크 호출 _전에_ 해당 호스트를 거부하고 싶을 때(그리고 에이전트에 더 명확한 오류 메시지를 표시하고 싶을 때), 또는 `allow_private_ips: true`로 설정했지만 특정 하위 집합은 거부하고 싶을 때 유용합니다.

### Docker Desktop 프록시

Docker Desktop이 실행 중이면 원격 HTTP(S) 에이전트 구성 소스와 내장 HTTP 도구 세트는 일반적인 환경 프록시 라우팅 전에 조건에 맞는 공개 대상을 Docker Desktop의 PAC 프록시를 통해 보냅니다. PAC 결과가 `DIRECT`이면 Docker Desktop의 직접 이그레스가 선택됩니다. `NO_PROXY`는 Desktop PAC 선택을 우회하지 않습니다. 요청별로 Desktop 어댑터만 우회하고 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅을 복원하려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)로 설정하세요. 루프백은 항상 직접 연결을 유지합니다.

보호되는 클라이언트의 경우 Docker Desktop PAC 라우팅은 Docker 소유 호스트 이름(docker.com 및 docker.io 계열)으로 제한되며, 다른 모든 호스트는 Desktop 상태와 관계없이 SSRF 보호 직접 경로를 사용합니다. 허용된 집합 안에서도 Docker Desktop이 선택되려면 먼저 로컬 DNS 사전 점검에서 하나 이상의 공개 주소가 나와야 합니다. 조회에는 제한 시간(2초)이 있으며, 요청 자체의 컨텍스트가 아직 유효한 상태에서 타임아웃되면 무한정 차단되는 대신 Docker Desktop 라우팅으로 넘어갑니다. NXDOMAIN, 빈 결과, 그 밖의 리졸버 오류, 비공개 또는 혼합 응답은 여전히 SSRF 보호 직접 경로에 남습니다. 이 사전 점검은 PAC가 프록시를 선택하든 `DIRECT`를 선택하든 Docker Desktop이 선택한 이그레스를 검증하지 않습니다. `allow_private_ips: true`는 신뢰할 수 있는 내부 서비스를 위해 직접 경로의 주소 보호를 제거하지만, 조건에 맞는 루프백이 아닌 대상에는 여전히 Desktop PAC가 우선합니다.

Docker Desktop 프록시 구성은 [Docker Desktop 프록시 설정](../../../../desktop/settings-and-maintenance/settings.md#proxies)을 참고하세요. Docker의 [PAC 파일](../../../../desktop/enterprise/hardened-desktop/air-gapped-containers.md#proxy-auto-configuration-pac-files) 문서는 관리되는 컨테이너 및 이미지 풀 트래픽에 대한 `containersProxy` 설정을 설명하며, Docker Agent의 호스트 프록시 어댑터 경로를 설명하지는 않습니다.

### SSRF 보호와 localhost 접근

기본적으로 fetch 도구의 **직접 경로**는 **공개되지 않은 IP 주소**에 대한 연결을 거부합니다. 공개 호스트의 DNS가 이러한 주소로 확인되는 경우에도 마찬가지입니다(따라서 DNS 리바인딩도 차단됩니다). 이 연결 시점 검사는 Docker Desktop을 사용할 수 없거나 우회했을 때 적용됩니다. Docker Agent는 PAC를 평가하지 않으므로, 프록시를 통하든 PAC `DIRECT`로든 Docker Desktop이 선택한 이그레스는 이 로컬 연결 시점 적용 범위 밖에 있습니다. 이 검사는 다음을 거부합니다.

- **루프백**: `127.0.0.0/8`, `::1`(`http://localhost/...`와 `http://127.0.0.1/...`를 차단하는 것이 바로 이 항목입니다)
- **RFC1918 사설 범위**: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`
- **링크 로컬**: `169.254.0.0/16`(IPv4, 클라우드 메타데이터 엔드포인트 `169.254.169.254` 포함) 및 `fe80::/10`(IPv6)
- **멀티캐스트** 및 **미지정** 주소(`0.0.0.0`, `::`)
- **IPv4 매핑 IPv6**: `::ffff:127.0.0.1`이나 `::ffff:169.254.169.254` 같은 주소는 IPv4 형식으로 정규화되어 그에 따라 차단됩니다.

이것이 기본값인 이유는 LLM이 주도하는 fetch가 전형적인 서버 측 요청 위조(SSRF, Server-Side Request Forgery) 경로이기 때문입니다. 그렇지 않으면 프롬프트 주입된 URL이 에이전트를 실행하는 호스트의 내부 서비스, 클라우드 메타데이터, 관리 인터페이스에 접근할 수 있습니다.

에이전트가 정당하게 **localhost**나 **내부 서비스**를 호출해야 하면 `allow_private_ips: true`로 허용하세요.

```yaml
toolsets:
  - type: fetch
    allow_private_ips: true
    allowed_domains:
      - localhost
      - 127.0.0.1
      - 10.0.0.0/8            # internal corporate range
```

!!! warning "Warning"

    **허용 목록과 함께 사용하기**

    `allow_private_ips: true`만 설정하면 SSRF 공격 표면이 다시 노출됩니다. 에이전트에 실제로 필요한 특정 내부 호스트나 CIDR(예: `localhost`, `127.0.0.1` 또는 내부 CIDR)로 도구를 제한하는 `allowed_domains` 항목과 함께 사용할 것을 강력히 권장합니다.

    **참고:** `allowed_domains`는 DNS 확인 _전에_ (호스트 이름의 문자열을 기준으로) 검사되고, SSRF 검사는 DNS 확인 _후에_ (확인된 IP를 기준으로) 이루어집니다. 즉, `allowed_domains`와 `blocked_domains`는 `allow_private_ips`와 독립적으로 평가되며 계속 적용됩니다. `allowed_domains`에 있는 공개 호스트 이름이 사설 IP로 확인되면 `allow_private_ips: true`를 설정하지 않는 한 여전히 차단됩니다.

## 도구 인터페이스

이 도구 세트는 다음 매개변수를 갖는 단일 도구 `fetch`를 노출합니다.

| 매개변수  | 타입           | 필수     | 설명                                                                                                        |
| --------- | -------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `urls`    | array[string]  | ✓        | 가져올 하나 이상의 HTTP/HTTPS URL입니다(모두 `GET` 사용).                                                   |
| `format`  | string         | ✓        | 출력 형식: `text`, `markdown`, `html`. 요청하면 HTML 응답이 text/markdown으로 변환됩니다.                   |
| `timeout` | integer        | ✗        | 호출별 요청 타임아웃(초)입니다. 도구 세트 기본값을 재정의합니다. 유효 범위: `1`~`300`.                      |

응답은 URL당 **1 MB**로 제한됩니다. `robots.txt`로 에이전트의 user-agent를 허용하지 않는 호스트는 명확한 오류와 함께 건너뜁니다.

!!! tip "Tip"

    **Fetch와 API 도구 비교**

    에이전트가 런타임에 임의의 공개 URL을 읽어야 하면 `fetch`를 사용하세요. 특정한 구조화된 HTTP 엔드포인트(`GET`이 아닌 메서드 포함)를 이름 있는 도구로 노출하려면 [API 도구](../api/index.md)를 사용하세요.

## 도메인 필터링

`allowed_domains`, `blocked_domains`, `allow_private_ips` 옵션으로 fetch 도구가 접근할 수 있는 호스트를 제어할 수 있습니다. 전체 레퍼런스는 위의 [옵션](#options) 표와 [도메인 일치](#domain-matching) 섹션에 있습니다.

**핵심 사항:**

- `allowed_domains`: 허용 목록입니다. 나열된 호스트(단순 도메인 항목의 경우 하위 도메인 포함)에만 접근할 수 있습니다.
- `blocked_domains`: 거부 목록입니다. `allowed_domains`와 함께 사용할 수 없습니다(둘 다 설정하면 구성 오류가 발생합니다).
- `allow_private_ips`: 기본값은 `false`입니다. 루프백 / RFC-1918 / 링크 로컬 주소에 접근하려면 `true`로 설정하세요.
- 같은 `allow_private_ips` 플래그가 `api`, `openapi`, `a2a`, 원격 `mcp` 도구 세트에서도 지원됩니다.

전체 필터링 예제는 [`examples/fetch_domain_filtering.yaml`](https://github.com/docker/docker-agent/blob/main/examples/fetch_domain_filtering.yaml)을, 원격 MCP 도구 세트에서의 동등한 패턴은 [`examples/remote_mcp_allow_private_ips.yaml`](https://github.com/docker/docker-agent/blob/main/examples/remote_mcp_allow_private_ips.yaml)을 참고하세요.
