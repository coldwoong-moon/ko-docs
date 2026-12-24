<!-- 원문: https://docs.langchain.com/langsmith/sandbox-auth-proxy | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 인증 프록시

나가는 요청에 자격 증명이나 공개 어트리뷰션 헤더를 주입하고, 샌드박스가 접근할 수 있는 대상을 제어합니다.

인증 프록시를 사용하면 샌드박스 코드가 자격 증명을 하드코딩하지 않고 외부 API(OpenAI, Anthropic, GitHub 등)를 호출할 수 있습니다. 샌드박스에 구성하면, 샌드박스 밖에서 실행되는 이그레스 프록시가 워크스페이스 비밀이나 프록시 구성에 제공한 쓰기 전용 자격 증명을 사용해 일치하는 나가는 요청에 인증 헤더를 자동으로 주입합니다.

!!! warning

    비밀(예: `OPENAI_API_KEY`)을 참조하는 샌드박스를 만들기 전에 LangSmith [워크스페이스](administration-overview.md#workspaces) 설정에서 그 비밀을 구성해야 합니다.

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

## LangSmith 접근 위임하기

접근 위임을 사용하면 샌드박스 코드가 샌드박스 안에 API 키 없이도 LangSmith API를 호출할 수 있습니다. 인증 프록시가 LangSmith API 호스트로 가는 요청에 자격 증명을 주입합니다.

`POST /v2/sandboxes/boxes`로 샌드박스를 만들 때 최상위 요청 본문에 `access_delegation`을 설정합니다.

- **`INHERIT`**: 호출자의 현재 위임 가능한 권한을 상속하려면 `{"mode": "INHERIT"}`를 설정하세요. `permissions`를 포함하지 마세요.
- **`EXPLICIT`**: 보유한 특정 권한으로 접근을 제한하려면 `{"mode": "EXPLICIT", "permissions": ["sandboxes:read"]}`를 설정하세요. 목록은 비어 있으면 안 됩니다.

두 모드 모두 요청마다 호출자의 현재 권한을 상한으로 합니다. 워크스페이스 관리 권한과 조직 관리 권한은 위임할 수 없습니다. 워크스페이스 서비스 키도 접근을 위임할 수 있습니다. 키의 역할을 좁히면 샌드박스의 접근 범위도 좁아지고, 키를 삭제하면 접근이 취소됩니다.

샌드박스 안에서는 자체 자격 증명을 제공하지 않고 HTTPS LangSmith API 엔드포인트를 호출하세요. 위임된 권한으로 동작하는 샌드박스는 다른 샌드박스에 접근 권한을 부여할 수 없습니다.

## 이그레스와 네트워크 접근 제어

자격 증명을 주입하는 것과 같은 `proxy_config`가 샌드박스가 접근할 수 있는 대상도 제어합니다. 접근 제어는 샌드박스 호스트에서 연결마다 시행되므로 `access_control` 변경은 즉시 적용됩니다.

### 이그레스 동작 방식

- **접근 제어는 HTTP 여부와 관계없이 모든 나가는 TCP 연결에 적용됩니다**.
- **규칙이나 콜백과 일치하는 호스트로 가는 HTTPS는 프록시가 복호화합니다**. 헤더를 주입하기 위해서이며, 샌드박스는 프록시의 CA를 신뢰합니다. 활성 [어트리뷰션 규칙이나 콜백](#add-public-attribution-headers)도 프록시가 처리하는 모든 HTTPS 대상에 대해 가로채기를 트리거합니다. 어트리뷰션이 없으면 일치하지 않는 호스트로 가는 HTTPS는 변경 없이 통과합니다. PostgreSQL, SSH, Redis를 포함한 직접적인 비HTTP 연결은 일반 포트에서 변경 없이 통과합니다. 포트 80과 443은 HTTP와 TLS용으로 예약되어 있으며, 두 포트에서 비HTTP 프로토콜은 동작하지 않습니다.
- **직접 연결에는 기본적으로 호스트 이름을 사용하세요.** 공용 리터럴 IP로의 원시 TCP에는 `allow_list`에 명시적으로 일치하는 IP 또는 CIDR 항목이 필요하며 거부 목록 모드에서는 사용할 수 없습니다. 프록시는 TLS 핸드셰이크에 호스트 이름이 필요하므로 리터럴 IP로의 HTTPS는 차단됩니다. 포트 80의 평문 HTTP는 리터럴 IP를 사용할 수 있습니다.
- **TCP만 샌드박스를 나갑니다.** UDP(QUIC 포함)와 ICMP는 차단됩니다.

### 기본 이그레스 상태

`access_control`이 없으면 조직이 [제한된 이그레스](#organization-level-restricted-egress)를 사용하지 않는 한 **모든 TCP 포트에서 모든 호스트 이름에 접근할 수 있습니다**. 유일한 예외는 사설, 루프백, 클라우드 메타데이터 주소로 해석되는 호스트이며, 프록시는 이런 호스트로의 연결을 거부합니다. `access_delegation`으로 만든 샌드박스에서는 LangSmith API 호스트가 사설 주소 검사에서 제외되므로, 내부 로드 밸런서처럼 호스트 이름이 사설 주소로 해석되는 셀프 호스팅 설치에서도 위임된 요청을 처리할 수 있습니다. 다른 사설 대상은 열리지 않으며, 루프백 주소와 클라우드 메타데이터 주소는 계속 차단됩니다. 셀프 호스팅 설치에서는 사설 대상과 일치하는 `allow_list` 항목도 그 대상을 엽니다. [사설 서비스에 직접 접근하기](https://docs.langchain.com/langsmith/self-host-sandbox-egress-proxy#reach-private-services-directly)를 참고하세요. 이를 제한하려면 `access_control`을 추가하세요.

- **모든 호스트 이름으로의 HTTP와 HTTPS(포트 80과 443)가 허용됩니다.** 나가는 HTTP(S)는 투명하게 프록시를 거치며, 여기서 `rules`와 `callbacks`가 자격 증명을 주입합니다.
- **호스트 이름으로의 원시 TCP가 허용됩니다.** 데이터베이스(5432의 `psql` 또는 `dbt`), SSH(22), Redis(6379) 같은 비HTTP 포트로의 연결은 프로토콜 가로채기 없이 통과합니다.
- **리터럴 공용 IP 주소로의 원시 TCP에는 `allow_list`에 명시적인 IP 또는 CIDR 항목이 필요합니다.** 사설, 예약, 루프백, 링크 로컬, 클라우드 메타데이터 대상에는 계속 SSRF 보호가 적용됩니다. 위의 셀프 호스팅 예외와 위임 예외를 참고하세요.

모든 호스트로의 HTTP와 HTTPS를 허용하면서 다른 모든 포트를 차단하려면 포트를 지정한 허용 목록을 사용하세요. `*`는 모든 호스트 이름과 일치합니다.

```json
{
  "access_control": {
    "allow_list": ["*:80", "*:443"]
  }
}
```

여기에 더해 `db.example.com:5432`처럼 특정 원시 TCP 대상을 열려면 `host:PORT` 항목을 추가하세요.

셀프 호스팅 설치에서 이 목록은 샌드박스가 포트 80과 443의 사설 대상에도 접근하게 합니다. 샌드박스가 내부 네트워크에 접근하면 안 된다면 대신 특정 공용 호스트를 나열하세요.

### 허용 목록과 거부 목록

`proxy_config`에 `allow_list` **또는** `deny_list` 중 **하나**가 있는 `access_control` 객체를 추가합니다(둘 다는 안 되며, 둘 다 설정하면 요청이 거부됩니다).

| 모드 | 동작 |
|------|----------|
| `allow_list` | **기본 거부.** 프로토콜과 관계없이 나열된 대상에만 접근할 수 있습니다. `rules`와 `callbacks`가 대상으로 하는 HTTP(S) 호스트를 포함해 샌드박스에 필요한 모든 호스트를 나열하세요. |
| `deny_list` | **호스트 이름 기본 허용.** 일치하는 항목이 차단하는 경우를 제외하면 호스트 이름 기반 HTTP, HTTPS, 원시 TCP에 계속 접근할 수 있습니다. 거부 목록 모드에서는 대상 IP가 거부 목록 항목과 일치하지 않더라도 직접 IP 연결을 사용할 수 없습니다. |

!!! note

    리터럴 공용 IP 주소로의 원시 TCP를 활성화하려면 허용 목록 모드를 사용하고 `8.8.8.8`이나 `8.8.8.8:53`처럼 모든 포트 또는 특정 포트에서 IP를 허용하세요. IP를 포함하는 CIDR도 그 범위의 모든 포트를 허용합니다. 호스트 이름, glob, 정규식 항목은 리터럴 IP 주소로 연결하는 애플리케이션을 허용하지 않습니다.

접근 제어 항목은 HTTP, HTTPS, 호스트 이름으로의 원시 TCP 연결에 똑같이 평가됩니다. 항목을 한 포트로 제한하려면 포트 접미사를 사용하세요. 직접 IP 연결에는 허용 목록 모드와 명시적인 IP 또는 CIDR 항목이 필요합니다.

!!! warning

    `deny_list`는 나열한 호스트 이름만 차단합니다. `{"deny_list": ["example.com"]}`은 모든 포트에서 `example.com`을 차단하고, DNS, SSH, 데이터베이스 포트를 포함한 모든 포트에서 다른 모든 호스트 이름에 접근할 수 있게 둡니다. 원시 TCP를 어디서나 끄려면 `["*:80", "*:443"]` 같은 `allow_list`를 사용하세요.

### 패턴 구문

각 `allow_list`/`deny_list` 항목은 다음 형식을 사용합니다.

| 패턴 | 의미 |
|---------|---------|
| `host` | 모든 포트의 단독 호스트. |
| `host:PORT` | 정확히 `PORT`의 호스트. `:22`는 22만 허용하고 80이나 443은 허용하지 않습니다. 다른 포트가 필요하면 호스트를 따로 나열하세요. |
| `*.example.com` | glob(RFC 1034 방식). 정점 도메인(`example.com`)은 포함되지 **않습니다**. 포트를 지정할 수 있습니다. |
| `~regex` | 호스트 이름과 대조하는 정규식이며 모든 포트에 적용됩니다. 포트 접미사는 파싱되지 않습니다. |
| `1.2.3.4` / `1.2.3.4:443` / `[::1]` / `[::1]:22` | 리터럴 IP. 선택적으로 포트를 지정할 수 있습니다. |
| `10.0.0.0/8` | CIDR. 포트를 지정할 수 없습니다. 사설 대상과 예약된 대상은 SSRF 보호로 계속 차단됩니다. |

대조는 샌드박스가 지정한 그대로의 대상에 대해 이루어집니다. 호스트 이름 항목은 그 호스트 이름으로 보낸 요청과 일치하고, IP 또는 CIDR 항목은 리터럴 IP 주소로 보낸 요청과 일치합니다. 둘 다 이름 해석을 하지 않습니다. `deny_list: ["203.0.113.0/24"]`는 `foo.example.com`이 그 범위로 해석되더라도 차단하지 않으며, `allow_list: ["203.0.113.7"]`도 이를 허용하지 않습니다. 허용 목록 모드에서 IP 또는 CIDR 항목은 일치하는 공용 리터럴 IP로의 원시 TCP도 허용합니다. 거부 목록 모드에서는 직접 IP 연결을 사용할 수 없고, 프록시는 TLS 핸드셰이크에 호스트 이름이 필요하므로 리터럴 IP로의 HTTPS는 차단됩니다. 포트 80의 평문 HTTP는 활성 접근 제어가 허용하면 리터럴 IP를 사용할 수 있습니다.

`example.com:abc`, `example.com:99999`, 포트가 있는 CIDR처럼 파싱되지 않는 항목은 샌드박스를 만들거나 업데이트할 때 거부됩니다.

### 조직 수준의 제한된 이그레스

제한된 이그레스는 샌드박스 연결을 LangSmith가 관리하는 호스트와 포트의 허용 목록으로 제한합니다. 기본적으로 Enterprise가 아닌 조직과, 이를 요청한 조직에 적용됩니다. 승인된 예외가 있는 조직은 제한 없는 이그레스를 사용할 수 있습니다.

허용 목록은 패키지 설치, 소스 저장소 접근, 모델 API 호출을 포함한 일반적인 개발 작업을 지원합니다. PyPI, npm, GitHub, OpenAI, Anthropic, LangSmith가 포함되며 주로 포트 443의 HTTPS를 사용합니다. 일부 패키지 저장소는 포트 80의 HTTP도 허용합니다.

조직에 제한된 이그레스가 활성화되면 LangSmith는 이 허용 목록 밖의 대상을 차단합니다. 조직 정책은 호출자가 제공한 `access_control` 설정을 대체하고 `no_proxy` 우회를 비활성화합니다. 샌드박스의 `allow_list`에 대상을 추가하거나 그 대상의 자격 증명을 구성해도 조직 정책을 넘어서는 접근 권한은 부여되지 않습니다.

조직 정책을 변경해도 기존 샌드박스가 자동으로 업데이트되지 않습니다. 기존 샌드박스를 시작하거나 깨우면 저장된 네트워크 구성이 재사용됩니다.

### 제한 없는 접근 요청하기

샌드박스에 관리형 허용 목록 밖의 대상이 필요하면 [지원 티켓을 제출](https://support.langchain.com)해 조직에 대한 제한 없는 이그레스를 요청하세요. 다음 세부 정보를 포함하세요.

- **조직**: 조직 또는 워크스페이스 ID와 배포 리전.
- **네트워크 요구 사항**: 대상 호스트 이름, 포트, 사용 사례 설명.
- **영향을 받는 샌드박스**: 기존 샌드박스의 경우 ID와 연결 오류.

승인된 예외는 조직에서 관리하는 허용 목록 요구 사항을 제거합니다. 샌드박스 자체의 접근 제어와, 사설 또는 예약된 IP 주소에 대한 접근을 막는 플랫폼 보호는 계속 적용됩니다. 예외가 승인되어도 기존 샌드박스 구성은 자동으로 변경되지 않습니다.

### 데이터베이스에 연결하기(원시 TCP)

조직에 제한된 이그레스가 적용되어 있다면 관리형 허용 목록 밖의 데이터베이스에 연결하기 전에 [제한 없는 접근을 요청](#request-unrestricted-access)하세요.

샌드박스 코드가 `psql`, `dbt` 또는 임의의 드라이버로 외부 PostgreSQL 데이터베이스에 접근하게 하려면 해당 포트의 호스트를 허용 목록에 추가하세요. `allow_list`는 기본 거부이므로 샌드박스에 필요한 HTTP(S) 호스트도 나열하세요. 다른 포트도 필요하지 않다면 `:443`으로 고정하세요.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "db-sandbox",
    "proxy_config": {
      "access_control": {
        "allow_list": [
          "db.example.com:5432",
          "api.openai.com:443"
        ]
      }
    }
  }'
```

`db.example.com:5432`로의 연결은 가로채기 없이 TCP 계층에서 그대로 통과하므로, PostgreSQL 와이어 프로토콜과 그 위의 TLS, 호스트 키 확인, 기타 종단 간 프로토콜이 변경 없이 동작합니다.

!!! note

    샌드박스를 만들면 부팅되고 `ready`가 보고되면 반환하므로 추가할 대기 단계가 없습니다. 나중에 다시 확인해야 하면 `GET /api/v2/sandboxes/boxes/{name}/status`가 현재 상태를 보고합니다.

### SDK로 구성하기

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    sandboxes.create_sandbox(
        name="db-sandbox",
        proxy_config={
            "access_control": {
                "allow_list": ["db.example.com:5432", "api.openai.com:443"]
            }
        },
    )
    ```

## 인증 프록시 규칙 구성하기

샌드박스를 만들 때 `proxy_config`를 추가하거나, 기존 샌드박스의 `proxy_config`를 패치해 업데이트하세요. `proxy_config`에는 다음이 있습니다.

| 필드 | 설명 |
|-------|-------------|
| `rules` | 헤더 주입, 제공자 인증, 릴레이, 어트리뷰션 규칙. 활성화된 헤더 규칙은 목록 순서대로 대조해 처음 일치하는 것이 적용됩니다. `aws` 규칙과 `gcp` 규칙은 위치와 관계없이 해당 제공자의 호스트와 일치합니다. 어트리뷰션은 일반 규칙 대조와 독립적으로 공개 헤더를 추가합니다 |
| `callbacks` | 동적 자격 증명 또는 선택한 어트리뷰션 헤더. [콜백 자격 증명 예제](#callback-credential-example)와 [콜백 어트리뷰션](#refresh-attribution-through-a-callback)을 참고하세요 |
| `access_control` | `allow_list` 또는 `deny_list`. [허용 목록과 거부 목록](#allow-and-deny-lists)을 참고하세요 |
| `no_proxy` | 프록시 처리를 우회하는 대상. 어트리뷰션이 활성화된 동안에는 비어 있어야 합니다. 조직 수준의 제한된 이그레스는 이 우회를 비활성화합니다 |
| `description` | 선택 사항, 최대 1024자. 에이전트에 전달하기 위한, 이 구성으로 샌드박스가 접근할 수 있는 대상에 대한 설명 |

각 규칙은 다음을 지정합니다.

| 필드 | 설명 |
|-------|-------------|
| `name` | 필수. 규칙의 식별자 |
| `type` | 헤더 주입이면 생략합니다. 제공자 인증은 `aws` 또는 `gcp`, 일치하는 연결을 [릴레이](https://docs.langchain.com/langsmith/relays)로 보내려면 `relay`, 공개 메타데이터는 `attribution`입니다 |
| `match_hosts` | 헤더 규칙에서 필수이며 어트리뷰션 규칙에서는 지원되지 않습니다. `aws` 규칙과 `gcp` 규칙에서는 선택 사항이며 기본 호스트 집합을 좁힙니다. 항목은 `aws` 규칙에서는 `amazonaws.com`, `gcp` 규칙에서는 `googleapis.com` 안에 있어야 합니다. GCS 마운트를 인증하는 GCP 워크로드 ID 규칙은 [리전별 엔드포인트 사용하기](sandbox-mounts.md#use-a-regional-endpoint)를 참고하세요. 단독 호스트 이름, 또는 등록 가능한 도메인 앞에 붙는 `*.` 와일드카드를 사용합니다(`*.com`이나 `*`가 아니라 `*.github.com`). 스킴, 경로, 포트는 사용할 수 없습니다. 와일드카드는 정점 도메인과 일치하지 않습니다 |
| `match_paths` | 대조할 경로(비어 있으면 모든 경로). 헤더 규칙 전용. 패턴은 쿼리 문자열을 제외한 요청 경로와 대조합니다. [경로나 헤더로 규칙 대조하기](#match-rules-by-path-or-header)를 참고하세요 |
| `match_headers` | 모두 있어야 하는 요청 헤더. 각각 소문자 이름과 정확한 값을 사용해 `"name: value"`로 씁니다. 헤더 규칙 전용. [경로나 헤더로 규칙 대조하기](#match-rules-by-path-or-header)를 참고하세요 |
| `headers` | 주입할 헤더. 각각 `name`, `type`, `value`가 있습니다. 헤더 규칙과 어트리뷰션 규칙 전용이며, 어트리뷰션에는 `plaintext`가 필요합니다 |
| `aws` / `gcp` | 제공자 자격 증명. [AWS 요청 인증하기](#authenticate-aws-requests)와 [GCP 요청 인증하기](#authenticate-gcp-requests)를 참고하세요 |
| `env_vars` | 규칙이 활성화된 동안 샌드박스에 설정할 환경 변수. 어트리뷰션 규칙에서는 지원되지 않습니다 |
| `enabled` | 기본값은 `true`입니다 |
| `description` | 선택 사항, 최대 1024자. 이 규칙으로 샌드박스가 접근할 수 있는 대상 |

### 헤더 유형

각 헤더에는 값이 저장되고 표시되는 방식을 제어하는 필수 `type`이 있습니다.

| 유형 | 설명 |
|------|-------------|
| `workspace_secret` | `{KEY}` 구문으로 워크스페이스 비밀을 참조합니다. 프록시 구성이 적용될 때 해석됩니다. |
| `plaintext` | 값이 그대로 저장되고 반환됩니다. 민감하지 않은 헤더에 사용하세요. |
| `opaque` | 쓰기 전용. 값은 저장 시 암호화되며 API로 절대 반환되지 않습니다. |

### 워크스페이스 비밀을 보내는 위치 제한하기

LangSmith Cloud에서 [워크스페이스 비밀](https://docs.langchain.com/langsmith/workspace-secrets)을 참조하는 활성화된 헤더 규칙은 HTTPS 요청에만 비밀을 주입합니다. 일반 HTTP 요청은 비밀을 받지 않습니다. 모든 `match_hosts` 항목은 비밀의 허용된 호스트에 포함되어야 합니다. 이 확인은 샌드박스의 네트워크 접근 제어를 대신하지 않습니다.

`OPENAI_API_KEY` 같은 알려진 제공자 비밀에는 기본 제공되는 허용된 호스트가 있습니다. 사용자 지정 비밀의 경우 워크스페이스 관리자에게 [비밀을 편집](https://docs.langchain.com/langsmith/workspace-secrets#edit-or-delete-a-secret)해 **Allowed hosts**에 대상을 추가해 달라고 요청하세요. 기존 규칙의 호스트는 이미 기록되어 있을 수 있습니다. 와일드카드보다 정확한 호스트 이름을 우선 사용하세요.

LangSmith는 샌드박스가 시작될 때를 포함해 구성을 적용할 때 활성화된 규칙을 확인합니다. 활성화된 규칙의 비밀에 허용된 호스트가 없거나, 규칙이 허용 목록 밖의 호스트를 지정하면 `422`를 반환할 수 있습니다. 오류 메시지에는 `rule "<rule-name>": workspace secret '<secret-name>' has no allowed hosts`처럼 규칙 이름과 비밀 이름이 포함되며 비밀 값은 포함되지 않습니다. `match_hosts`를 수정하거나 워크스페이스 관리자에게 비밀의 허용된 호스트를 업데이트해 달라고 요청한 다음 다시 시도하세요.

### 경로나 헤더로 규칙 대조하기

`match_hosts`만 사용하면 한 호스트로 가는 모든 요청이 하나의 규칙을 거칩니다. 같은 호스트로 가는 요청마다 다른 자격 증명을 제공하려면 `match_paths`나 `match_headers`를 추가하세요. 프록시는 활성화된 헤더 규칙을 목록 순서대로 확인하고 호스트, 경로, 헤더가 모두 일치하는 첫 번째 규칙을 적용하므로 더 구체적인 규칙을 먼저 두세요.

`match_paths` 패턴은 쿼리 문자열이 아니라 요청 경로와 비교합니다.

| 패턴 | 일치 대상 |
|---------|---------|
| `/v1/runs` | 정확히 `/v1/runs` |
| `/v1/*` 또는 `/v1/**` | `/v1`로 시작하는 모든 경로. `/*` 앞의 텍스트로 대조하므로 `/v1/*`는 `/v10`과도 일치합니다 |
| `*/runs` | 슬래시 뒤의 텍스트인 `runs`로 끝나는 모든 경로. `/v1/xruns`와도 일치합니다 |
| `*` 또는 `**` | 모든 경로 |

`/v1/*/runs`처럼 경로 중간에 와일드카드를 넣을 수는 없습니다.

같은 호스트에서 라우트마다 다른 자격 증명을 사용할 수 있습니다. 이 예제는 `/ingest` 아래의 요청에 한 비밀을, `/query` 아래의 요청에 다른 비밀을 보냅니다. 이 규칙을 적용하기 전에 `INGEST_API_KEY`와 `QUERY_API_KEY`의 **Allowed hosts**에 `api.example.com`을 추가하세요.

```json
{
  "rules": [
    {
      "name": "ingest",
      "match_hosts": ["api.example.com"],
      "match_paths": ["/ingest/*"],
      "headers": [
        {"name": "x-api-key", "type": "workspace_secret", "value": "{INGEST_API_KEY}"}
      ]
    },
    {
      "name": "query",
      "match_hosts": ["api.example.com"],
      "match_paths": ["/query/*"],
      "headers": [
        {"name": "x-api-key", "type": "workspace_secret", "value": "{QUERY_API_KEY}"}
      ]
    }
  ]
}
```

라우트가 경로를 공유하거나, 코드가 어떤 계정을 대신해 동작하는지에 따라 자격 증명이 달라진다면 대신 요청 헤더로 전환하세요. 각 `match_headers` 항목은 소문자 이름과 정확한 값을 사용한 `"name: value"`이며, 요청에 나열된 헤더가 모두 있을 때만 규칙이 일치합니다. 샌드박스가 자리 표시자를 보내게 하면 규칙이 이를 실제 자격 증명으로 바꿉니다. `ACCOUNT_A_TOKEN`과 `ACCOUNT_B_TOKEN`의 **Allowed hosts**에 `api.example.com`을 추가하세요.

```json
{
  "rules": [
    {
      "name": "account-a",
      "match_hosts": ["api.example.com"],
      "match_headers": ["authorization: Bearer account-a"],
      "headers": [
        {"name": "Authorization", "type": "workspace_secret", "value": "Bearer {ACCOUNT_A_TOKEN}"}
      ]
    },
    {
      "name": "account-b",
      "match_hosts": ["api.example.com"],
      "match_headers": ["authorization: Bearer account-b"],
      "headers": [
        {"name": "Authorization", "type": "workspace_secret", "value": "Bearer {ACCOUNT_B_TOKEN}"}
      ]
    }
  ]
}
```

`match_paths`와 `match_headers`는 헤더 규칙에서만 허용됩니다. `aws`, `gcp`, `relay` 규칙은 둘 다 거부합니다.

### 규칙에서 환경 변수 설정하기

규칙의 `env_vars`는 해당 규칙이 활성화된 동안 샌드박스의 모든 명령에 설정되는 평문 환경 변수입니다. 프록시가 전송 과정에서 실제 자격 증명을 주입하는데도 자격 증명 변수가 없으면 실행을 거부하는 도구에 사용하세요. 명령이 시작되도록 변수에 자리 표시자 값을 지정하면 프록시가 실제 자격 증명을 제공합니다.

값은 평문이며 API로 반환되므로 `env_vars`에 비밀을 절대 넣지 마세요. 대신 `workspace_secret` 유형이나 `opaque` 유형의 헤더를 사용하세요.

환경 변수는 우선순위가 낮은 것부터 높은 것까지 다음 순서로 해석됩니다.

1. **스냅샷 이미지의 `ENV`**: 샌드박스가 `apply_image_config`를 선택한 경우.
2. **활성화된 프록시 규칙**: 활성화된 두 규칙이 같은 이름을 선언하면 `rules`에서 뒤에 있는 규칙이 우선합니다.
3. **샌드박스 자체의 `env_vars`**: 샌드박스별 명시적 값이 규칙의 값을 재정의합니다.

활성화된 AWS 또는 GCP 인증 규칙이 관리하는 변수(`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_EC2_METADATA_DISABLED`, `AWS_CA_BUNDLE`, 그리고 `CLOUDSDK_AUTH_ACCESS_TOKEN`, `CLOUDSDK_CORE_CUSTOM_CA_CERTS_FILE`)는 이 순서에 포함되지 않습니다. 해당 인증 규칙이 활성화된 동안 규칙이나 샌드박스 `env_vars` 항목이 이 중 하나를 선언하면 거부됩니다.

모든 샌드박스에는 프록시의 CA가 포함된 시스템 신뢰 저장소를 가리키는 일반적인 CA 번들 환경 변수도 있으므로, 자체 번들을 고정하는 도구도 프록시가 주입한 호스트를 검증할 수 있습니다. 재정의하려면 해당 변수를 직접 설정하세요.

```json
{
  "name": "github-api",
  "match_hosts": ["api.github.com"],
  "headers": [
    {"name": "Authorization", "type": "opaque", "value": "Bearer <github-token>"}
  ],
  "env_vars": {"GH_TOKEN": "proxy-injected"}
}
```

## 공개 어트리뷰션 헤더 추가하기

어트리뷰션 규칙은 프록시가 처리하는 모든 나가는 HTTP(S) 요청에 `X-Agent-ID`나 `X-Cost-Center` 같은 공개 메타데이터를 추가합니다. 이그레스 게이트웨이나 대상이 어떤 에이전트가 요청을 보냈는지 식별해야 할 때 사용하세요. 어트리뷰션은 대상별 자격 증명과 함께 동작합니다.

!!! note

    셀프 호스팅의 리터럴 어트리뷰션과 콜백 어트리뷰션에는 LangSmith API와 sandbox-host 버전 0.18.26rc1 이상이 필요합니다. 이 릴리스를 기본으로 사용하는 첫 번째 차트는 LangSmith Helm 차트 0.18.0-rc.72입니다. 별도의 샌드박스 클러스터에는 `appVersion`이 LangSmith 차트와 일치하는 `langsmith-sandbox` 차트 0.18.0-rc.7 이상을 사용하세요.

    이 최소 버전은 정식 릴리스가 아니라 릴리스 후보입니다. 0.17 릴리스 라인은 어트리뷰션을 지원하지 않습니다. 이미지 태그를 재정의한다면 API 이미지와 sandbox-host 이미지가 모두 버전 요구 사항을 충족하는지 확인하세요.

    셀프 호스팅 배포나 BYOC 배포에서는 어트리뷰션을 활성화하기 전에 모든 샌드박스 호스트를 업그레이드하세요. 이전 호스트는 활성 어트리뷰션 규칙을 거부하며, 자격 증명과 접근 제어를 포함한 프록시 구성 전체를 거부할 수 있습니다. API는 비활성화되었거나 비어 있는 어트리뷰션 규칙을 호스트로 보내지 않습니다.

!!! warning

    서드파티 서비스를 포함해 프록시를 거치는 모든 대상이 이 값을 받습니다. 구성은 저장 시 암호화되지만 API는 값을 그대로 반환합니다. 토큰, 개인 데이터, 기타 민감한 값을 사용하지 마세요. API는 JWT처럼 토큰 형태의 문자열을 거부하지 않습니다. 어트리뷰션 레이블은 인증된 ID가 아니며 이그레스 정책을 시행하지 않습니다.

샌드박스를 만들거나 업데이트할 때 `proxy_config.rules`에 어트리뷰션 규칙을 추가합니다.

```json
{
  "proxy_config": {
    "rules": [
      {
        "name": "agent-attribution",
        "type": "attribution",
        "headers": [
          {"name": "X-Agent-ID", "type": "plaintext", "value": "agent_123"}
        ]
      }
    ]
  }
}
```

규칙의 기본값은 `enabled: true`입니다. 레이블을 주입하지 않고 보관하려면 `enabled: false`로 설정하세요. 규칙을 제거하거나 `headers: []`로 설정해도 어트리뷰션이 비활성화됩니다.

어트리뷰션은 와일드카드 자격 증명 규칙이 아니라 추가 방식으로 동작합니다. 일반 헤더 규칙은 여전히 처음 일치하는 것이 적용됩니다. 프록시는 정적 헤더와 콜백 헤더 다음에, 그리고 제공자 서명 전에 어트리뷰션을 적용하며, 대소문자와 관계없이 이름이 같은 헤더를 교체합니다.

`proxy_config`를 업데이트하면 전체 구성이 교체됩니다. 규칙이 추가되는 것이 아닙니다. 교체할 구성에 기존 규칙, `access_control`, `callbacks`, 기타 설정을 유지하세요.

[CLI](sandbox-cli.md#proxy-configuration)에서는 내부 `proxy_config` 객체를 파일로 저장하고 `--proxy-config @proxy.json`을 전달하세요.

### 어트리뷰션 설정 검증하기

어트리뷰션 규칙에는 비활성화된 경우에도 다음 제약이 있습니다.

- **규칙 수**: 비활성화된 규칙을 포함해 구성마다 어트리뷰션 규칙은 최대 하나입니다.
- **헤더 수**: 최대 16개 헤더.
- **헤더 이름**: `X-`로 시작하는 3~128자의 ASCII 문자. 문자, 숫자, 하이픈만 사용하세요. 이름은 대소문자를 무시하고 고유해야 합니다.
- **헤더 값**: 최대 1024바이트의 리터럴 `plaintext` 값. 빈 값도 허용됩니다. 값에 줄바꿈, 중괄호, 비밀 템플릿을 포함할 수 없습니다. 워크스페이스 비밀 참조와 opaque 값은 지원되지 않습니다.
- **대조와 자격 증명**: 어트리뷰션 규칙 자체에 `match_hosts`, `match_paths`, `match_headers`, `env_vars`나 제공자, 릴레이, 다시 쓰기 설정을 지정하지 마세요. 자격 증명 규칙은 별도로 유지하세요.

예약된 이름 확인은 대소문자를 구분하지 않습니다. 정확한 이름 `X-Sandbox-ID`를 제외하고, 다음 조건 중 하나라도 충족하는 헤더 이름은 거부됩니다.

- 이름의 어디에든 `auth`, `token`, `secret`, `credential`, `cookie`, `session`, `signature`, `apikey`, `csrf`, `xsrf`가 포함됩니다.
- `X-Api-Key`처럼 하이픈으로 구분된 세그먼트 중 `key`와 같은 것이 있습니다.
- 다음 표의 예약된 접두사로 시작합니다. 각 접두사는 하이픈으로 끝나는지 여부를 포함해 문자 그대로입니다.

| 범주 | 예약된 접두사 |
|----------|-------------------|
| 라우팅과 프로토콜 | `X-Forward`, `X-Real-`, `X-Envoy-`, `X-Original-`, `X-Rewrite-`, `X-Http-`, `X-Method-`, `X-Proxy-`, `X-Upstream-`, `X-Ingress-`, `X-Remote-`, `X-Client-Cert`, `X-Ssl-`, `X-Host`, `X-Url` |
| 제공자 | `X-Amz-`, `X-Aws-`, `X-Goog-`, `X-Gcp-`, `X-Ms-`, `X-Azure-` |
| 플랫폼 | `X-LangSmith-`, `X-LangChain-`, `X-Ls-`, `X-Sandbox-`, `X-Tenant-`, `X-Organization-`, `X-User-` |

예를 들어 `X-Session-ID`와 `X-Tenant-ID`는 거부됩니다. 대신 `X-Agent-ID`나 `X-Cost-Center` 같은 공개 레이블을 사용하세요.

비어 있지 않은 헤더가 있는 활성화된 어트리뷰션 규칙은 비어 있지 않은 `no_proxy` 목록이나 활성화된 릴레이 규칙과 함께 사용할 수 없습니다. 충돌을 제거하거나 어트리뷰션을 비활성화하세요. 비활성화된 어트리뷰션과 빈 헤더 목록에는 이러한 충돌이 없습니다.

### 콜백으로 어트리뷰션 갱신하기

`attribution_headers`가 있는 콜백은 프록시가 처리하는 모든 HTTP(S) 요청에 선택한 헤더를 제공합니다. 리터럴 구성을 반복해서 업데이트하는 대신, 만료되는 민감하지 않은 메타데이터에 이 모드를 사용하세요. 일반 규칙이 일치하지 않을 때만이 아니라 대상 자격 증명과 함께 동작합니다.

!!! note

    콜백 어트리뷰션의 버전 요구 사항은 리터럴 어트리뷰션과 같습니다. 이 모드를 활성화하기 전에 호스트를 업그레이드하세요. 이전 호스트는 구성을 거부하며, 실시간 업데이트가 실패하면 이전 구성이 활성 상태로 남습니다. 어트리뷰션에 의존하기 전에 성공적으로 전파되었는지 확인하세요.

콜백 어트리뷰션을 구성하려면 `proxy_config.callbacks`에 콜백을 추가합니다.

```json
{
  "proxy_config": {
    "callbacks": [{
      "url": "https://callback.example.com/attribution",
      "ttl_seconds": 240,
      "request_headers": [{"name": "Authorization", "type": "opaque", "value": "callback-verification-secret"}],
      "attribution_headers": ["X-Agent-ID"]
    }]
  }
}
```

콜백에서 `match_hosts`와 `full_request`를 생략해야 합니다. 일반 자격 증명 콜백에는 여전히 범위가 지정된 호스트 패턴이 필요하며, 단독 `*`는 계속 유효하지 않습니다. 어트리뷰션 콜백은 최대 하나만 구성하고, 콜백과 활성 리터럴을 합친 헤더 이름은 최대 16개로 하세요. 이름은 대소문자를 무시하고 고유해야 합니다. 콜백 어트리뷰션도 `no_proxy` 및 활성 릴레이 규칙과 충돌합니다. 비활성화하려면 콜백을 제거하세요.

선택한 이름에는 리터럴 이름과 같은 제한이 적용됩니다. API와 프록시는 대소문자 변형을 포함해 `X-LangSmith-Agent-Access-Token`을 거부합니다. 인증 헤더에는 대상별 자격 증명 콜백을 사용하세요.

콜백 응답에는 정확히 선택한 헤더와 그중 가장 이른 절대 만료 시각이 있어야 합니다.

```json
{
  "headers": {"X-Agent-ID": "build-runner"},
  "expires_at": "2026-11-10T12:05:00Z"
}
```

프록시는 다음 응답 제약을 시행합니다.

- **값**: 비어 있지 않은 유효한 HTTP 필드 값, 각각 최대 8192바이트.
- **응답 크기**: 최대 64KiB. 누락되거나, 추가되거나, 대소문자만 다르게 중복된 헤더 이름이 없어야 합니다.
- **만료**: 30초보다 더 미래인 RFC 3339 `expires_at`.
- **캐싱**: 샌드박스, 콜백 구성, 대상 호스트, 포트별로 캐시합니다. 항목은 `ttl_seconds` 후 또는 `expires_at` 30초 전 중 먼저 오는 시점에 만료됩니다.
- **실패**: 콜백 오류, 유효하지 않은 응답, 실패한 갱신은 해당 요청을 차단합니다. 프록시는 오래된 값을 재사용하거나 필수 어트리뷰션 없이 요청을 전달하지 않습니다.

갱신은 백그라운드가 아니라 캐시가 만료된 뒤 다음 요청에서 일어납니다. 반환된 값은 API로 읽을 수 있는 리터럴 구성이 되지 않고 프록시 메모리에 남습니다. 콜백은 요청 헤더나 본문 미리 보기가 아니라 대상 호스트와 포트, 그리고 서명된 샌드박스 ID를 받습니다. 값을 발급하기 전에 콜백 요청의 서명, 대상(audience), 본문, 샌드박스 ID를 확인하세요.

!!! warning

    이 헤더는 바깥쪽 `CONNECT` 요청이 아니라 원본 서버로 가는 HTTP 요청 안에 담겨 이동합니다. 해당 대상은 이 헤더를 샌드박스 코드로 다시 돌려보낼 수 있습니다. 이름 제한으로는 허용된 메타데이터 이름에 넣은 비밀을 감지할 수 없습니다. 어트리뷰션 헤더에 비밀을 반환하지 마세요. 어트리뷰션은 게이트웨이 라우팅을 강제하거나 대상에 도달하기 전에 헤더를 제거하지 않습니다.

API나 CLI JSON 구성으로 어트리뷰션 콜백을 만들거나 업데이트하세요.

샌드박스 호스트를 다운그레이드하기 전에 리터럴 어트리뷰션과 어트리뷰션 콜백을 모두 제거하세요. 다운그레이드하기 전에 업데이트된 구성이 영향을 받는 모든 샌드박스로 성공적으로 전파되었는지 확인하세요. 실시간 업데이트가 거부되면 이전 구성이 활성 상태로 남습니다.

### 연결 적용 범위 이해하기

어트리뷰션은 포트 80의 투명 HTTP와 포트 443의 호스트 이름 기반 HTTPS에 적용됩니다. 비표준 포트의 HTTPS `CONNECT` 요청을 포함해 명시적 프록시를 통한 HTTP와 HTTPS에도 적용됩니다.

HTTP/1.1 요청과 HTTP/2 요청에 적용됩니다. 웹소켓의 경우 어트리뷰션은 이후의 웹소켓 프레임이 아니라 HTTP/1.1 업그레이드 핸드셰이크에 적용됩니다. 구성된 어트리뷰션 이름을 트레일러로 선언하는 요청은 `400 Bad Request`로 거부됩니다.

HTTPS 가로채기를 하려면 클라이언트가 프록시 CA를 신뢰하고 프록시 호스트가 대상 인증서를 신뢰해야 합니다. 샌드박스 안에서만 신뢰하는 사설 CA로는 호스트 측 신뢰가 성립하지 않습니다. 인증서를 고정한 클라이언트는 실패할 수 있습니다. 어트리뷰션이 활성화된 동안에는 SSH나 PostgreSQL처럼 명시적 `CONNECT`를 통한 비TLS 프로토콜이 지원되지 않습니다. 가로채기에 실패해도 프록시는 태그가 없는 터널로 대체하지 않습니다.

어트리뷰션은 원시 TCP, 직접 샌드박스 링크, 다른 포트의 투명 연결처럼 HTTP(S) 처리를 우회하는 트래픽에 태그를 지정하지 않습니다. 샌드박스 대상으로 다시 쓰인 HTTP 프록시 요청에는 인가 확인 후에도 계속 적용됩니다. 어트리뷰션은 네트워크 정책이 허용하는 프로토콜이나 대상을 확장하지 않습니다. 어트리뷰션을 활성화한 뒤에는 기존의 불투명 터널을 다시 연결하거나 샌드박스를 다시 시작하세요.

## AWS 요청 인증하기

샌드박스 코드가 AWS SDK나 CLI로 AWS 서비스를 호출해야 할 때 AWS 인증 규칙을 사용하세요. 프록시는 실제 AWS 자격 증명을 샌드박스 밖에 두고, `*.amazonaws.com` 엔드포인트로 나가는 HTTPS 요청을 AWS SigV4로 서명합니다.

에이전트 코드가 수명이 긴 AWS 액세스 키를 샌드박스 파일, 환경 변수, 셸 기록, 로그에 노출하지 않고 S3 객체를 검사하거나, Bedrock을 호출하거나, 다른 AWS 엔드포인트를 사용해야 할 때 유용합니다. SDK 자격 증명 감지가 동작하도록 샌드박스는 자리 표시자 `AWS_ACCESS_KEY_ID` 값과 `AWS_SECRET_ACCESS_KEY` 값(그리고 `AWS_EC2_METADATA_DISABLED=true`와 `AWS_CA_BUNDLE`)을 받고, 프록시는 요청에 담긴 내용을 실제 SigV4 서명으로 바꿉니다. `service.region.amazonaws.com` 호스트, S3 가상 호스팅 방식 및 경로 방식 호스트, 그리고 `iam`, `sts`, `s3` 같은 몇 가지 글로벌 엔드포인트만 서명됩니다. 일치하는 AWS 호스트로의 평문 HTTP는 `403`으로 거부됩니다.

!!! warning

    실제 AWS 액세스 키를 샌드박스 환경 변수로 설정하지 마세요. `workspace_secret` 또는 `opaque` 프록시 값으로 구성하세요. 평문 AWS 자격 증명 값은 거부됩니다.

AWS 인증 규칙은 헤더 주입 규칙과 다릅니다.

- `type`을 `aws`로 설정합니다.
- 자격 증명을 `aws` 객체 아래에 넣습니다.
- 프록시가 처리하는 AWS 호스트를 좁히려면 `match_hosts`를 설정합니다. S3 마운트를 인증하는 좁혀진 규칙에는 `<bucket>.s3.<region>.amazonaws.com` 같은 버킷의 호스트가 포함되어야 합니다. 경로 방식 마운트에는 대신 엔드포인트 호스트를 포함하세요. 규칙에 마운트의 호스트가 포함되지 않으면 LangSmith는 샌드박스 생성을 거부합니다.
- `match_paths`나 `headers`를 설정하지 않습니다.
- 샌드박스마다 AWS 인증 규칙은 최대 하나만 구성합니다. 비활성화된 것을 포함해 모든 AWS 규칙이 이 제한에 포함됩니다.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "aws-sandbox",
    "proxy_config": {
      "rules": [
        {
          "name": "aws",
          "type": "aws",
          "enabled": true,
          "aws": {
            "access_key_id": {
              "type": "workspace_secret",
              "value": "{AWS_ACCESS_KEY_ID}"
            },
            "secret_access_key": {
              "type": "workspace_secret",
              "value": "{AWS_SECRET_ACCESS_KEY}"
            }
          }
        }
      ]
    }
  }'
```

### SDK로 AWS 인증 구성하기

=== "Python"

    ```python
    from langsmith.sandbox import (
        Sandboxes,
        aws_auth,
        proxy_config,
        workspace_secret,
    )

    sandboxes = Sandboxes()

    sandboxes.create_sandbox(
        name="aws-sandbox",
        proxy_config=proxy_config(
            rules=[
                aws_auth(
                    access_key_id=workspace_secret("AWS_ACCESS_KEY_ID"),
                    secret_access_key=workspace_secret("AWS_SECRET_ACCESS_KEY"),
                )
            ]
        ),
    )
    ```

샌드박스가 준비되면 샌드박스 안에서 AWS SDK나 CLI를 평소처럼 사용하세요. SDK나 CLI는 자리 표시자 AWS 환경 변수를 찾고, 프록시는 나가는 AWS 요청에 실제 SigV4 서명을 적용합니다. 프록시는 리전을 설정하지 않습니다. 샌드박스의 `env_vars`나 규칙의 `env_vars`로 `AWS_REGION`을 설정하세요. 그러지 않으면 대부분의 SDK 호출과 CLI 호출이 프록시에 도달하기 전에 실패합니다.

!!! note

    정적 AWS 인증은 액세스 키 ID와 비밀 액세스 키를 받지만 호출자가 제공한 세션 토큰은 받지 않습니다. AWS 프록시 역할 인증이 활성화된 배포는 아래에 설명된 대로 IAM 역할도 지원합니다.

### IAM 역할로 인증하기

AWS 프록시 역할을 사용하면 LangSmith가 고객 IAM 역할을 맡아 지원되는 AWS HTTPS 요청을 갱신 가능한 임시 자격 증명으로 서명할 수 있습니다. [S3 마운트](sandbox-mounts.md#authenticate-with-an-iam-role)가 있든 없든 동작하며, 샌드박스 코드에 실제 자격 증명을 노출하지 않습니다.

이 옵션을 사용하려면 배포가 AWS 프록시 역할 인증을 지원해야 합니다. ECR 레지스트리 역할 인증은 별개의 기능입니다. **Create sandbox > Network**에서 AWS 인증을 활성화하고 **AWS IAM role**을 선택하세요. 양식에 고객 역할이 신뢰해야 하는 정확한 LangSmith 주체와 워크스페이스 External ID가 표시됩니다. 연결된 설정 안내에 따라 신뢰 정책과 권한 정책을 구성한 다음 **AWS role ARN**에 고객 역할을 입력하세요.

!!! note

    아래 SDK 예제에는 Python의 `aws_auth(role_arn=...)` 또는 TypeScript의 `awsAuth({ roleArn })`을 지원하는 릴리스가 필요합니다. 백엔드가 지원한다고 해서 이전 SDK 릴리스에 이 도우미가 추가되지는 않습니다.

마운트 없이 역할을 구성하려면 프록시 구성에 전달하세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes, aws_auth, proxy_config

    sandboxes = Sandboxes()

    sandbox = sandboxes.create_sandbox(
        name="aws-role-sandbox",
        proxy_config=proxy_config(
            rules=[
                aws_auth(role_arn="arn:aws:iam::123456789012:role/LangSmithSandbox")
            ]
        ),
    )
    ```

HTTP API에서는 정적 자격 증명 필드 대신 `aws.role_arn`을 제공하세요.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "aws-role-sandbox",
    "proxy_config": {
      "rules": [
        {
          "name": "aws",
          "type": "aws",
          "enabled": true,
          "aws": {
            "role_arn": "arn:aws:iam::123456789012:role/LangSmithSandbox"
          }
        }
      ]
    }
  }'
```

예시 ARN을 구성한 고객 역할로 바꾸세요. 규칙이 하나라는 제한은 여전히 적용됩니다. 역할 인증은 생성 시 구성됩니다. 업데이트로 기존 역할을 유지할 수는 있지만 추가, 제거, 변경, 비활성화할 수는 없습니다. 역할 인증을 변경하려면 새 샌드박스를 만드세요.

역할의 유효 AWS 권한은 지원되는 모든 요청에 적용됩니다. LangSmith는 이 규칙에 마운트에서 도출한 세션 정책을 추가하지 않습니다. 읽기 전용 S3 마운트는 파일 시스템 쓰기를 차단할 뿐, IAM이 허용하는 직접적인 S3 API 쓰기는 차단하지 않습니다. 고객 역할을 샌드박스에 필요한 서비스, 리소스, 작업으로 제한하세요.

LangSmith는 필요할 때 임시 자격 증명을 갱신하고 중지/시작 후 다시 얻습니다. 갱신을 일시적으로 사용할 수 없으면 캐시된 자격 증명은 만료될 때까지만 사용할 수 있습니다. 인가가 거부되거나 만료되면 정적 키로 대체하지 않고 차단된 상태로 실패합니다.

## GCP 요청 인증하기

샌드박스 코드가 Google SDK나 CLI로 Google API를 호출해야 할 때 GCP 인증 규칙을 사용하세요. 프록시는 서비스 계정 JSON을 샌드박스 밖에 두고, `googleapis.com`과 그 하위 도메인으로 나가는 HTTPS 요청을 인증합니다.

에이전트 코드가 서비스 계정 JSON을 샌드박스 파일, 환경 변수, 셸 기록, 로그에 노출하지 않고 GCS 객체를 검사하거나 다른 Google API를 호출해야 할 때 유용합니다. `gcloud`가 실행되도록 샌드박스는 자리 표시자 `CLOUDSDK_AUTH_ACCESS_TOKEN`(그리고 `CLOUDSDK_CORE_CUSTOM_CA_CERTS_FILE`)을 받고, 프록시는 요청에 담긴 인가 정보를 구성된 서비스 계정으로 발급한 토큰으로 바꿉니다. 애플리케이션 기본 자격 증명(ADC)으로 자격 증명을 찾는 Google 클라이언트 라이브러리는 이 변수를 읽지 않으므로 자격 증명을 찾지 못합니다. `gcloud`와 직접 HTTPS 호출만 지원됩니다.

!!! warning

    실제 서비스 계정 JSON을 샌드박스 환경 변수로 설정하지 마세요. `workspace_secret` 또는 `opaque` 프록시 값으로 구성하세요. 평문 GCP 자격 증명 값은 거부됩니다.

서비스 계정 키를 사용하는 GCP 프록시 규칙을 구성하려면 다음과 같이 합니다.

- `type`을 `gcp`로 설정합니다.
- 자격 증명을 `gcp.service_account_json` 아래에 넣습니다.
- `gcp.scopes`를 비어 있지 않은 OAuth 범위 목록으로 설정합니다.
- 기본적으로 프록시는 `googleapis.com`과 그 하위 도메인을 대조합니다. 이 집합을 좁히려면 `match_hosts`를 설정하세요. `google.com` 아래의 호스트는 일치하지 않습니다. 일치하는 호스트로의 평문 HTTP는 `403`으로 거부됩니다.
- 샌드박스마다 GCP 인증 규칙은 최대 하나만 구성합니다. 비활성화된 것을 포함해 모든 GCP 규칙이 이 제한에 포함됩니다.

SDK의 `gcp_auth` 도우미와 `gcpAuth` 도우미가 이와 같은 형태의 규칙을 만듭니다.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "gcp-sandbox",
    "proxy_config": {
      "rules": [
        {
          "name": "gcp",
          "type": "gcp",
          "enabled": true,
          "gcp": {
            "service_account_json": {
              "type": "workspace_secret",
              "value": "{GCP_SERVICE_ACCOUNT_JSON}"
            },
            "scopes": [
              "https://www.googleapis.com/auth/devstorage.read_only"
            ]
          }
        }
      ]
    }
  }'
```

### SDK로 GCP 인증 구성하기

=== "Python"

    ```python
    from langsmith.sandbox import (
        Sandboxes,
        gcp_auth,
        proxy_config,
        workspace_secret,
    )

    sandboxes = Sandboxes()

    sandboxes.create_sandbox(
        name="gcp-sandbox",
        proxy_config=proxy_config(
            rules=[
                gcp_auth(
                    service_account_json=workspace_secret("GCP_SERVICE_ACCOUNT_JSON"),
                    scopes=["https://www.googleapis.com/auth/devstorage.read_only"],
                )
            ]
        ),
    )
    ```

샌드박스가 준비되면 샌드박스 안에서 `gcloud`나 `googleapis.com` 호스트로의 직접 HTTPS 호출을 평소처럼 사용하세요. 프록시는 샌드박스 안에 서비스 계정 JSON을 노출하지 않고 실제 GCP 인증을 적용합니다.

### 워크로드 ID로 GCS 마운트 인증하기

GCP 프록시 자격 증명을 GCS 마운트와 공유하려면 [샌드박스 생성 API](https://docs.langchain.com/langsmith/smith-api/sandboxes/create-a-sandbox)에서 `gcp.workload_identity_provider`가 있는 활성화된 `gcp` 규칙을 구성하세요. 서비스 계정 JSON을 사용하는 GCP 프록시 규칙은 마운트를 인증하지 않습니다.

규칙의 OAuth 범위는 마운트의 접근 모드를 허용해야 합니다. 기본 `https://www.googleapis.com/auth/cloud-platform` 범위는 읽기 전용 마운트와 쓰기 가능한 마운트를 모두 포함합니다. `https://www.googleapis.com/auth/devstorage.read_only`만 있는 규칙은 읽기 전용 마운트만 포함합니다.

## 단일 API 예제

나가는 요청에 OpenAI API 키를 자동으로 주입하는 샌드박스를 만듭니다.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "openai-sandbox",
    "proxy_config": {
      "rules": [
        {
          "name": "openai-api",
          "match_hosts": ["api.openai.com"],
          "headers": [
            {
              "name": "Authorization",
              "type": "workspace_secret",
              "value": "Bearer {OPENAI_API_KEY}"
            }
          ]
        }
      ]
    }
  }'
```

이제 `api.openai.com`으로 가는 요청을 프록시가 인증하며, 샌드박스에는 실제 키가 저장되지 않습니다. API 키 없이는 시작을 거부하는 SDK에는 여전히 자리 표시자가 필요합니다. [GitHub 예제](#github-example)처럼 규칙의 `env_vars`로 설정하세요.

## 여러 API 예제

여러 서비스에 한 번에 인증하려면 여러 규칙을 추가하세요. 이 규칙을 적용하기 전에 `GITHUB_TOKEN`의 **Allowed hosts**에 `api.github.com`을 추가하세요.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "multi-api-sandbox",
    "proxy_config": {
      "rules": [
        {
          "name": "openai-api",
          "match_hosts": ["api.openai.com"],
          "headers": [
            {
              "name": "Authorization",
              "type": "workspace_secret",
              "value": "Bearer {OPENAI_API_KEY}"
            }
          ]
        },
        {
          "name": "anthropic-api",
          "match_hosts": ["api.anthropic.com"],
          "headers": [
            {
              "name": "x-api-key",
              "type": "workspace_secret",
              "value": "{ANTHROPIC_API_KEY}"
            },
            {
              "name": "anthropic-version",
              "type": "plaintext",
              "value": "2023-06-01"
            }
          ]
        },
        {
          "name": "github-api",
          "match_hosts": ["api.github.com"],
          "match_paths": ["/repos/*", "/user"],
          "headers": [
            {
              "name": "Authorization",
              "type": "workspace_secret",
              "value": "Bearer {GITHUB_TOKEN}"
            }
          ]
        }
      ]
    }
  }'
```

## GitHub 예제

[Open SWE](https://github.com/langchain-ai/open-swe/blob/main/openswe/sandboxes/providers/langsmith.py)는 샌드박스 밖에서 수명이 짧은 GitHub App 설치 토큰을 발급한 다음, 쓰기 전용 `opaque` 프록시 규칙으로 샌드박스를 패치해 GitHub 접근을 인증합니다. 이렇게 하면 수명이 짧은 GitHub 액세스 토큰이 샌드박스 파일 시스템과 배포 환경 변수에 남지 않습니다.

두 가지 규칙을 구성합니다.

| 호스트 | 헤더 |
|------|--------|
| `api.github.com` | `gh` 호출과 REST API 호출용 `Authorization: Bearer <github-token>` |
| `github.com`, `*.github.com` | clone, fetch, push 같은 HTTPS 기반 Git 작업용 `Authorization: Basic <base64("x-access-token:<github-token>")>` |

```python title="Python"
import base64
import os
from typing import Any

import httpx

def github_proxy_rules(github_token: str) -> list[dict[str, Any]]:
    basic_auth = base64.b64encode(
        f"x-access-token:{github_token}".encode()
    ).decode()

    return [
        {
            "name": "github-api",
            "match_hosts": ["api.github.com"],
            "headers": [
                {
                    "name": "Authorization",
                    "type": "opaque",
                    "value": f"Bearer {github_token}",
                }
            ],
            "env_vars": {"GH_TOKEN": "proxy-injected"},
        },
        {
            "name": "github",
            "match_hosts": ["github.com", "*.github.com"],
            "headers": [
                {
                    "name": "Authorization",
                    "type": "opaque",
                    "value": f"Basic {basic_auth}",
                }
            ],
        },
    ]

def configure_github_proxy(sandbox_name: str, github_token: str) -> None:
    endpoint = os.environ.get(
        "LANGSMITH_ENDPOINT", "https://api.smith.langchain.com"
    )
    response = httpx.patch(
        f"{endpoint}/v2/sandboxes/boxes/{sandbox_name}",
        headers={"x-api-key": os.environ["LANGSMITH_API_KEY"]},
        json={"proxy_config": {"rules": github_proxy_rules(github_token)}},
        timeout=180.0,
    )
    response.raise_for_status()
```

샌드박스를 만들거나 다시 연결한 뒤 `configure_github_proxy`를 호출하세요. GitHub App 설치 토큰은 만료되므로 새 실행에 샌드박스를 재사용할 때마다 프록시 구성을 갱신하세요.

!!! warning

    `PATCH`는 저장된 `proxy_config`를 통째로 교체합니다. 샌드박스가 `access_control`이나 `callbacks`도 사용한다면 모든 업데이트에 포함하세요. 그러지 않으면 제거됩니다. 비워 둔 opaque 헤더 값은 현재 구성에서 이어집니다.

`github-api` 규칙은 `GH_TOKEN`을 비밀이 아닌 자리 표시자로 설정해 `gh` CLI의 로컬 자격 증명 확인을 통과시킵니다. 그러면 명령마다 접두사를 붙이지 않아도 실행됩니다.

```bash
gh repo view langchain-ai/langchain
gh pr list --repo langchain-ai/langchain
gh repo clone langchain-ai/langchain
```

자리 표시자는 샌드박스를 절대 벗어나지 않습니다. 프록시가 나가는 요청에 실제 `Authorization` 헤더를 주입합니다.

## SDK로 구성하기

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    sandboxes.create_sandbox(
        name="openai-sandbox",
        proxy_config={
            "rules": [
                {
                    "name": "openai-api",
                    "match_hosts": ["api.openai.com"],
                    "headers": [
                        {
                            "name": "Authorization",
                            "type": "workspace_secret",
                            "value": "Bearer {OPENAI_API_KEY}",
                        }
                    ],
                }
            ]
        },
    )
    ```

## 콜백 자격 증명 예제

정적 `workspace_secret` 규칙은 프록시 구성이 적용될 때 워크스페이스에서 자격 증명을 가져오고, `opaque` 규칙은 애플리케이션이 [GitHub 토큰 예제](#github-example) 같은 수명이 짧은 자격 증명을 패치하게 합니다. 프록시 시점에 자체 서비스가 해석해야 하는 자격 증명에는 **콜백**을 사용하세요. 프록시가 제공한 URL로 POST 요청을 보내면 엔드포인트가 주입할 헤더를 반환하고, 프록시가 결과를 캐시합니다.

콜백은 `proxy_config` 아래에 규칙과 함께 구성합니다.

| 필드 | 설명 |
|-------|-------------|
| `match_hosts` | 자격 증명 콜백에서 필수. 가로챌 호스트(규칙과 같은 구문이며 `*.github.com` 같은 glob 지원). 어트리뷰션 콜백에서는 생략하세요. |
| `url` | 콜백 엔드포인트. 공용 주소로 해석되는 `http://` 또는 `https://` URL이어야 합니다. 사설, 루프백, Kubernetes 내부, 클라우드 메타데이터 대상은 거부됩니다. |
| `request_headers` | 프록시 → 콜백 요청에 첨부하는 헤더. 예: 엔드포인트가 요청을 확인하는 데 사용하는 HMAC이나 공유 비밀. `plaintext` 유형과 `opaque` 유형만 허용됩니다(`workspace_secret` 불가). |
| `ttl_seconds` | 필수. 콜백을 다시 호출하기 전에 해석된 헤더를 캐시하는 시간. 60~3600이어야 합니다. |
| `attribution_headers` | 일치하는 호스트의 자격 증명 대신, 프록시가 처리하는 모든 HTTP(S) 요청에 대해 해석할 헤더 이름. 별도의 규칙과 응답 규약은 [콜백으로 어트리뷰션 갱신하기](#refresh-attribution-through-a-callback)를 참고하세요. |
| `full_request` | `true`이면 일치하는 호스트로 가는 모든 요청이 콜백을 호출하며(아무것도 캐시되지 않음), 본문에 `request` 스냅샷이 포함됩니다: `method`, `url`, `scheme`, `host`, `path`, `query`, `headers`, 그리고 `body_base64`로 담긴 최대 1MiB의 본문(`body_truncated`가 잘렸음을 표시). |

**정적 규칙이 우선합니다.** 자격 증명 콜백의 경우, 활성화된 헤더 주입 규칙이 호스트와 경로 모두와 일치하면 그 요청에서 콜백을 건너뜁니다. 규칙 안에서는 처음 일치하는 것이 적용되며, 여러 자격 증명 콜백이 일치할 때도 마찬가지입니다. 어트리뷰션 콜백은 이렇게 건너뛰지 않으며 대상 자격 증명과 함께 실행됩니다.

### 콜백 규약

이 규약은 자격 증명 콜백을 다룹니다. 어트리뷰션 콜백은 같은 요청을 받지만 정확히 선택한 헤더와 `expires_at`을 반환해야 합니다. [콜백으로 어트리뷰션 갱신하기](#refresh-attribution-through-a-callback)를 참고하세요.

프록시는 캐시에 없어서 일치하는 호스트의 자격 증명을 해석해야 할 때마다 다음 요청을 보냅니다.

```
POST <callback.url>
Content-Type: application/json
X-LangSmith-Signature-JWT: <signature>
<request_headers from your config, attached verbatim except Content-Type and X-LangSmith-Signature-JWT, which the proxy always sets>

{
  "host": "api.example.com",
  "port": 443,
  "identity": {
    "tenant_id": "<workspace-uuid>",
    "sandbox_id": "<sandbox-uuid>",
    "organization_id": "<organization-uuid>",
    "ls_user_id": "<creator-uuid>"
  }
}
```

`identity`는 어떤 샌드박스가 요청하는지 엔드포인트에 알려 주므로, 콜백 URL 하나로 여러 샌드박스를 처리하고 샌드박스별 또는 사용자별 자격 증명을 발급할 수 있습니다. `ls_user_id`는 샌드박스를 만든 사용자이며, 워크스페이스 키나 서비스 키로 만든 샌드박스에서는 생략됩니다. 인식하지 못하는 필드와 헤더는 무시하세요. 프록시가 더 추가할 수 있습니다.

엔드포인트는 JSON 본문과 함께 `2xx`로 응답해야 합니다.

```json
{
  "headers": {
    "Authorization": "Bearer <token>",
    "X-Org-Id": "..."
  }
}
```

프록시는 응답의 모든 헤더를 샌드박스의 나가는 요청에 주입하고 `ttl_seconds` 동안 응답을 캐시합니다. 2xx가 아닌 응답, 전송 오류, 형식이 잘못된 JSON은 모두 차단된 상태로 실패합니다. 샌드박스의 요청은 `502 callback resolution failed`로 거부됩니다(헤더가 주입되지 않고 응답이 캐시되지 않음). 리디렉션은 따라가지 않으며 실패로 간주합니다.

### 콜백 요청 확인하기

`request_headers`를 사용하면 엔드포인트가 직접 선택한 공유 비밀을 확인할 수 있습니다. 요청이 LangSmith에서 왔고 전송 중에 변경되지 않았는지 확인하려면 `X-LangSmith-Signature-JWT` 헤더를 확인하세요. 이는 Ed25519 키로 서명된 JWT(`alg: EdDSA`)이며, 공개 키는 샌드박스 콜백 JWKS에 게시되고 토큰의 `kid`로 선택됩니다. LangSmith는 LangSmith API 호스트의 `/api/v2/sandboxes/jwks.json`에서 인증 없이 샌드박스 콜백 JWKS를 제공합니다. 예: `https://api.smith.langchain.com/api/v2/sandboxes/jwks.json`. 여기에는 샌드박스 콜백에 서명하는 키만 나열됩니다.

v0.19 이전의 셀프 호스팅 LangSmith 버전은 샌드박스 콜백 JWKS를 제공하지 않으며, 이를 요청하면 HTTP 401, 403 또는 404가 반환됩니다. 이러한 버전에서는 같은 호스트의 `/.well-known/jwks.json`에 있는 플랫폼 JWKS에서 콜백 키를 읽으세요. 모든 버전에서 동작하게 하려면 먼저 샌드박스 콜백 JWKS를 요청하고, 그 요청이 이 상태 중 하나를 반환할 때만 플랫폼 JWKS를 읽으세요. SDK 검증기가 이렇게 동작합니다.

!!! warning

    샌드박스 콜백 키는 LangSmith 로그인과 사용자 토큰에 서명하는 키를 나열하는 `/.well-known/jwks.json`의 플랫폼 JWKS에서 제거될 예정입니다.

    - **클라우드**: 플랫폼 JWKS는 빨라도 2026년 12월 10일 16:00 UTC 이후에 샌드박스 콜백 키를 더 이상 나열하지 않습니다. 그 이후에는 플랫폼 JWKS로 확인하는 콜백 서명이 실패합니다.
    - **셀프 호스팅**: LangSmith v0.19부터 플랫폼 JWKS는 샌드박스 콜백 키를 나열하지 않습니다. [v0.19에 맞게 콜백 검증기 업데이트하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#update-callback-verifiers-for-v0-19)를 참고하세요.

    이 변경이 적용되기 전에 샌드박스 콜백 JWKS에서 콜백 키를 읽거나, `SandboxTokenVerifier`가 그렇게 하는 SDK 버전으로 업그레이드하세요. LangSmith 로그인이나 사용자 토큰을 검증할 때는 샌드박스 콜백 JWKS의 키를 절대 받아들이지 마세요.

| 클레임 | 예상 값 |
|-------|----------------|
| `iss` | LangSmith 엔드포인트 출처. 예: `https://api.smith.langchain.com` |
| `sub` | `langsmith-sandbox-callback` |
| `aud` | 구성한 그대로의 콜백 URL |
| `exp` | 발급 5분 후. 만료된 토큰은 거부하세요 |
| `body_sha256` | 원시 요청 본문의 16진수 SHA-256 |

샌드박스 콜백 JWKS로 서명을 검증하고, 위의 모든 클레임을 확인하고, 받은 본문을 해시해 `body_sha256`과 비교하세요. 그런 다음 본문의 `identity`를 신뢰하세요.

LangSmith SDK는 `SandboxTokenVerifier`로 이 확인을 실행합니다. Python에서는 `verify_callback`(`langsmith[sandbox-auth]` 설치), JavaScript에서는 `verifyCallback`, Go에서는 `VerifyCallback`입니다. Python SDK `langsmith` 0.16.8 이상, JavaScript SDK `langsmith` 0.14.5 이상, Go SDK `langsmith-go` v0.35.0 이상은 샌드박스 콜백 JWKS에서 콜백 키를 읽습니다.

- **URL**: API URL(기본적으로 `LANGSMITH_ENDPOINT`)에서 도출합니다. 경로가 `/.well-known/jwks.json`인 플랫폼 JWKS URL만 전달하면 검증기는 같은 출처를 사용합니다. URL을 직접 설정하려면 Python에서는 `callback_jwks_url`, JavaScript에서는 `callbackJwksUrl`, Go에서는 `CallbackJWKSURL`을 전달하세요.
- **이전 LangSmith 버전**: 샌드박스 콜백 JWKS를 제공하지 않는 LangSmith 버전에서 검증기는 대신 플랫폼 JWKS에서 콜백 키를 읽습니다.
- **사용자 토큰**: `verify_user_token`, `verifyUserToken`, `VerifyUserToken`은 `kid`가 샌드박스 콜백 JWKS에 나열된 토큰을 거부합니다.

### 예제

자체 서비스가 필요할 때 OAuth 토큰을 발급한다면 콜백을 사용하세요.

```bash
curl -X POST "$LANGSMITH_ENDPOINT/v2/sandboxes/boxes" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "snapshot_id": "<snapshot-uuid>",
    "name": "callback-sandbox",
    "proxy_config": {
      "callbacks": [
        {
          "match_hosts": ["api.github.com", "*.githubusercontent.com"],
          "url": "https://auth.your-app.example.com/sandbox-credentials",
          "request_headers": [
            {
              "name": "X-Integrator-Secret",
              "type": "opaque",
              "value": "<shared-secret-your-endpoint-verifies>"
            }
          ],
          "ttl_seconds": 300
        }
      ]
    }
  }'
```

### SDK로 구성하기

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes

    sandboxes = Sandboxes()

    sandboxes.create_sandbox(
        name="callback-sandbox",
        proxy_config={
            "callbacks": [
                {
                    "match_hosts": ["api.github.com", "*.githubusercontent.com"],
                    "url": "https://auth.your-app.example.com/sandbox-credentials",
                    "request_headers": [
                        {
                            "name": "X-Integrator-Secret",
                            "type": "opaque",
                            "value": "<shared-secret-your-endpoint-verifies>",
                        }
                    ],
                    "ttl_seconds": 300,
                }
            ]
        },
    )
    ```
