<!-- 원문: https://arize.com/docs/phoenix/self-hosting/security/network-security | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 네트워크 보안

아웃바운드 네트워크 요청을 이해하고 셀프 호스팅 Phoenix 배포를 보호하는 방법

## 개요

Phoenix의 플레이그라운드와 평가 기능은 프롬프트와 평가를 실행하기 위해 AI 제공자 API(OpenAI, Anthropic, Azure OpenAI 등)로 아웃바운드 HTTP 요청을 보냅니다. Phoenix를 셀프 호스팅할 때는 이 요청이 Phoenix 서버에서 시작되며 VPC나 배포 환경 외부의 리소스에 접근할 수 있다는 점을 이해하는 것이 중요합니다.

!!! warning

    사용자가 플레이그라운드에서 사용자 지정 기본 URL(예: Ollama, DeepSeek, 기타 OpenAI 호환 제공자)을 설정하면 Phoenix가 그 URL로 HTTP 요청을 보냅니다. 적절히 제한하지 않으면 내부 서비스에 접근하는 데 사용될 수 있습니다.

## 보안 고려 사항

### 서버 측 요청 위조(SSRF)

플레이그라운드에서는 사용자가 AI 제공자의 사용자 지정 기본 URL을 설정할 수 있습니다. 적절한 네트워크 제어가 없으면 다음 대상에 대한 요청이 허용될 수 있습니다.

- 네트워크 안의 내부 서비스
- 클라우드 제공자의 메타데이터 엔드포인트(예: `169.254.169.254`)
- 사설 IP 범위(`10.x.x.x`, `172.16.x.x`, `192.168.x.x`)

SSRF 위험을 줄이려면 다음 제어 중 하나 이상을 구현하세요.

## 아웃바운드 접근 제한하기

### 옵션 1: 네트워크 정책(권장)

가장 견고한 방법은 인프라 수준에서 아웃바운드 네트워크 접근을 제한하는 것입니다.

**Kubernetes 네트워크 정책**

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: phoenix-egress
  namespace: phoenix
spec:
  podSelector:
    matchLabels:
      app: phoenix
  policyTypes:
    - Egress
  egress:
    # Allow DNS to kube-system namespace
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
      ports:
        - protocol: UDP
          port: 53
    # Allow HTTPS to approved endpoints, block private IPs and metadata
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              # Block private networks
              - 10.0.0.0/8
              - 172.16.0.0/12
              - 192.168.0.0/16
              # Block link-local and metadata endpoints
              - 169.254.0.0/16
      ports:
        - protocol: TCP
          port: 443
```

!!! note

    네트워크 정책에는 이를 지원하는 CNI 플러그인(예: Calico, Cilium, Weave Net)이 필요합니다. Workload Identity가 활성화된 GKE에서는 `169.254.0.0/16` 범위에 더해 `169.254.169.252/32`도 차단해야 할 수 있습니다.

!!! info

    기본 거부 패턴, ID 기반 셀렉터, LLM 제공자용 FQDN 허용 목록, 바로 복사해 쓸 수 있는 Cilium 매니페스트 등 더 자세한 내용은 아래의 [네트워크 정책(Kubernetes)](#network-policies-kubernetes)을 참고하세요.

**AWS 보안 그룹**

알려진 AI 제공자 IP 범위로 가는 HTTPS 트래픽만 허용하도록 아웃바운드 규칙을 설정하거나, 라우팅이 제한된 NAT 게이트웨이를 통해 트래픽을 라우팅하세요.

**클라우드 제공자 방화벽**

대부분의 클라우드 제공자는 이그레스 트래픽을 제한할 수 있는 방화벽 규칙이나 네트워크 ACL을 제공합니다. 조직에서 사용하는 특정 엔드포인트만 허용하도록 설정하세요.

### 옵션 2: HTTP 프록시

Phoenix는 표준 HTTP 프록시 환경 변수를 따릅니다. URL 허용 목록을 시행하는 프록시 서버를 통해 모든 아웃바운드 HTTP 요청을 라우팅할 수 있습니다.

```bash
# Set proxy environment variables
export HTTP_PROXY=http://proxy.internal:8080
export HTTPS_PROXY=http://proxy.internal:8080
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

프록시 서버가 다음을 수행하도록 설정하세요.

1. 승인된 AI 제공자 도메인에 대한 요청만 허용
2. 사설 IP 범위에 대한 요청 차단
3. 감사를 위해 모든 아웃바운드 요청 기록

**예: Squid 프록시 허용 목록**

```
# /etc/squid/allowed_domains.txt
.openai.com
.anthropic.com
.azure.com
.googleapis.com
.aws.amazon.com
```

### 옵션 3: 사용할 수 있는 제공자 제한하기

`PHOENIX_ALLOWED_PROVIDERS` 환경 변수를 사용해 플레이그라운드 UI에 표시되는 AI 제공자를 제한하세요. 이렇게 하면 조직이 승인하지 않은 제공자를 사용자가 선택하지 못합니다.

```bash
# Only allow OpenAI and Anthropic
export PHOENIX_ALLOWED_PROVIDERS=OPENAI,ANTHROPIC

# Disable all providers (evaluation/playground features won't work)
export PHOENIX_ALLOWED_PROVIDERS=NONE
```

지원되는 값: `OPENAI`, `ANTHROPIC`, `AZURE_OPENAI`, `GOOGLE`, `DEEPSEEK`, `XAI`, `OLLAMA`, `AWS`, `CEREBRAS`, `FIREWORKS`, `GROQ`, `MOONSHOT`, `MINIMAX`, `PERPLEXITY`, `TOGETHER`, `ZAI`, `META`, `TYPESAFE`.

!!! info

    `PHOENIX_ALLOWED_PROVIDERS`는 UI에 표시되는 제공자를 제어하지만 모든 API 경로를 막지는 않습니다. 심층 방어를 위해 네트워크 정책과 함께 사용하세요.

### 옵션 4: 고정 엔드포인트가 있는 사용자 지정 제공자

사용자가 임의의 URL을 입력하게 하는 대신, 미리 승인된 엔드포인트로 [사용자 지정 제공자](../../settings/custom-ai-providers.md)를 설정하세요. 이렇게 하면 Phoenix가 접근할 수 있는 URL에 대한 제어가 중앙화됩니다.

1. 승인된 엔드포인트로 사용자 지정 제공자를 만듭니다
2. 자격 증명을 데이터베이스에 안전하게 저장합니다
3. 사용자는 URL을 입력하는 대신 미리 설정된 제공자 중에서 선택합니다

## CSRF 보호

Phoenix는 웹에서 접근할 수 있는 배포를 위해 사이트 간 요청 위조(CSRF) 보호를 지원합니다.

```bash
# Enable CSRF protection with trusted origins
export PHOENIX_CSRF_TRUSTED_ORIGINS=https://phoenix.example.com,https://app.example.com
```

`PHOENIX_CSRF_TRUSTED_ORIGINS`를 설정하면 다음과 같이 동작합니다.

- 요청에는 신뢰할 수 있는 출처와 일치하는 유효한 `Origin` 또는 `Referer` 헤더가 있어야 합니다
- 악성 웹사이트가 사용자를 대신해 인증된 요청을 보내는 것을 막습니다

!!! warning

    `PHOENIX_CSRF_TRUSTED_ORIGINS`가 설정되지 않았거나 비어 있으면 CSRF 보호가 활성화되지 않습니다. 공개 도메인 뒤에 Phoenix를 배포할 때, 특히 OAuth2나 비밀번호 기반 인증을 사용할 때 이 변수를 설정하세요.

## 에어갭 배포

외부 네트워크 접근이 없는 환경에서는 다음과 같이 합니다.

```bash
# Disable external resource loading
export PHOENIX_ALLOW_EXTERNAL_RESOURCES=false

# Disable telemetry
export PHOENIX_TELEMETRY_ENABLED=false

# Disable all AI providers (if not using Playground/evals)
export PHOENIX_ALLOWED_PROVIDERS=NONE
```

`PHOENIX_ALLOW_EXTERNAL_RESOURCES=false`이면 Phoenix는 스스로 공용 인터넷 요청을 하지 않습니다. 이 설정은 다음을 끕니다.

- 웹 인터페이스의 Google Fonts
- 텔레메트리
- PXI의 문서 조회, 웹 접근, GitHub 접근
- WebAssembly 샌드박스 런타임 다운로드
- 웹 인터페이스의 GitHub 스타 수와 업데이트 확인
- GitHub에서 매일 기본 제공 모델 가격 가져오기

LLM 제공자, OAuth2 또는 LDAP, 호스팅 샌드박스, PostgreSQL처럼 직접 설정한 서비스는 영향을 받지 않습니다. WebAssembly 샌드박스를 오프라인에서 사용하려면 `PHOENIX_WASM_BINARY_PATH`를 런타임의 로컬 사본으로 설정하세요. [샌드박스 백엔드](../features/sandbox-runtimes.md#non-container-deployments)를 참고하세요.

외부 리소스를 끄면 기본 제공 모델 가격은 Phoenix를 업그레이드할 때만 바뀝니다. [기본 제공 가격을 최신으로 유지하기](../../tracing/how-to-tracing/cost-tracking.md#keeping-built-in-prices-current)를 참고하세요.

에어갭 환경에서도 다음과 같이 플레이그라운드를 사용할 수 있습니다.

1. 네트워크 안에 로컬 LLM(예: Ollama)을 배포합니다
2. 로컬 엔드포인트를 가리키는 사용자 지정 제공자를 설정합니다
3. 네트워크 정책이 LLM 서비스로 가는 내부 트래픽을 허용하는지 확인합니다

## 네트워크 정책(Kubernetes)

네트워크 정책은 Kubernetes에 셀프 호스팅한 Phoenix 배포의 네트워크 범위를 제한합니다. 범위를 잘 정한 정책은 아래의 강화 원칙을 따릅니다. 이어서 바로 복사해 쓸 수 있는 [Cilium](https://cilium.io/) `CiliumNetworkPolicy` 매니페스트가 나오며, 자신의 클러스터에 맞게 조정할 수 있습니다.

네트워크 정책은 위에서 설명한 애플리케이션 수준의 제어(제공자 허용 목록, HTTP 프록시, CSRF 보호)를 보완하는 인프라 수준의 제어입니다.

### 네트워크 정책이 필요한 이유

Phoenix는 노출된 위치에 있습니다. 임의의 클라이언트에서 OpenTelemetry 트레이스를 받고, 평가, 플레이그라운드, 주석을 위해 LLM 제공자 API로 아웃바운드 HTTPS 호출을 합니다. 이그레스 제어가 없는 Phoenix 파드는 곧바로 피벗 지점이 될 수 있습니다. 의존성, 트레이스 안의 악성 페이로드, 서버 측 요청 위조(SSRF) 버그로 프로세스가 침해되면 공격자는 다음을 할 수 있습니다.

- 클라우드 메타데이터 엔드포인트(`169.254.169.254`)에 접근해 노드 자격 증명을 훔칩니다.
- 클러스터의 다른 파드와 데이터베이스로 측면 이동합니다.
- 트레이스 데이터를 임의의 호스트로 유출합니다.

네트워크 정책은 심층 방어입니다. 인증이나 이미지 위생을 대체하지 않으며, 그것이 실패했을 때 피해 범위를 억제합니다. 정책이 파드를 선택하면 Cilium은 정책이 명시적으로 허용하지 않는 모든 연결을 차단하므로, 파드는 Phoenix에 실제로 필요한 대상과만 통신할 수 있습니다.

### 참조 트래픽 모델

잠금 처리된 배포는 소수의 구성 요소 뒤에서 Phoenix를 실행하며, 각 구성 요소는 자체 `CiliumNetworkPolicy`로 선택됩니다. 트래픽 토폴로지는 다음과 같습니다.

```mermaid
graph LR;
  Client["Trace clients / users"];
  LB["Ingress / Load balancer"];
  Phoenix["Phoenix server"];
  DB["Postgres"];
  DNS["kube-dns"];
  LLM["LLM provider APIs"];
  OTEL["OTLP collector"];

  Client --> LB;
  LB -->|6006| Phoenix;
  Phoenix -->|5432| DB;
  Phoenix -->|53| DNS;
  Phoenix -->|443 FQDN allowlist| LLM;
  Phoenix -->|4317| OTEL;
```

이 구성의 핵심 특성은 **모든 파드가 정책에 의해 선택된다**는 것입니다. Cilium에서 어떤 정책도 선택하지 않는 파드는 모든 트래픽을 허용합니다. 하나 이상의 정책이 선택하는 파드는 허용 목록 모드로 전환되어 규칙에 명시되지 않은 모든 것을 차단합니다. Phoenix에 인접한 파드를 선택하지 않은 채로 두면 전체 모델이 조용히 무력화되므로, 배포를 강화할 때 첫 번째로 할 일은 Phoenix, 데이터베이스, 이그레스 프록시 등 각 파드가 모두 포함되는지 확인하는 것입니다.

### 강화 원칙

아래의 각 원칙은 자신의 매니페스트에 적용할 만한 규칙입니다.

#### 모든 파드를 선택해 기본 거부하기

Phoenix 파드용 `CiliumNetworkPolicy`와 데이터베이스용 정책을 하나씩 추가하세요. 정책의 `endpointSelector`가 파드와 일치하는 순간 그 파드는 허용 목록 모드가 됩니다. 따로 만들어야 하는 "기본 거부" 객체는 없습니다. 파드를 선택하는 것 *자체가* 기본 거부입니다.

#### IP가 아니라 ID로 선택하기

파드는 레이블(예: `app: phoenix`)로 일치시키고 파드 IP로는 절대 일치시키지 마세요. 파드 IP는 다시 스케줄링되거나 스케일링될 때마다 바뀌지만 레이블은 바뀌지 않습니다. 클러스터 안의 모든 것에는 레이블과 함께 `endpointSelector` / `fromEndpoints` / `toEndpoints`를 사용하고, CIDR 규칙은 실제로 외부인 대상에만 사용하세요.

#### Phoenix로 들어오는 인그레스 범위 정하기

Phoenix는 UI, REST/GraphQL API, HTTP 기반 OTLP를 모두 같은 포트(`6006`)에서 제공합니다. gRPC 기반 OTLP는 활성화하면 `4317`에 있습니다. `6006`(과 사용하는 경우 `4317`) 트래픽은 인그레스 컨트롤러나 게이트웨이에서 오는 것**만** 받아들이고, 메트릭 포트는 메트릭 수집기에서 오는 것**만** 허용하세요. 클러스터 전체에서 오는 인그레스를 허용하지 마세요.

#### 이그레스 DNS 범위 정하기

UDP/TCP `53`은 클러스터 리졸버(`kube-system`의 `kube-dns`)로만 허용하고 그보다 넓게 허용하지 마세요. 임의의 호스트로 나가는 DNS 이그레스는 흔한 유출 경로이므로 클러스터 리졸버로 고정해 두세요.

#### `toFQDNs`로 LLM 이그레스 허용 목록 만들기

인터넷에 `443`을 여는 대신, Phoenix가 호출할 수 있는 제공자 도메인을 정확히 나열해 `toFQDNs` 아래에 적으세요. Cilium은 이 이름을 확인해 그 결과로 얻은 IP만 허용합니다. 완전한 허용 목록은 보통 Phoenix가 지원하는 제공자, 즉 OpenAI, Azure OpenAI, Anthropic, Bedrock, Groq, Gemini(`generativelanguage.googleapis.com`), DeepSeek, xAI, Fireworks, OpenRouter, GitHub Models를 포함합니다. *자신의* 배포가 실제로 사용하는 제공자만 나열하고 나머지는 빼세요.

#### 사설 범위와 클라우드 메타데이터 차단하기

넓은 이그레스 규칙을 피할 수 없다면 공격자가 노릴 범위를 제외해야 합니다. `443`에 대한 `0.0.0.0/0` 규칙은 다음을 `except`로 지정해야 합니다.

- `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`: RFC1918 사설 공간(다른 워크로드, 내부 서비스)입니다.
- `100.64.0.0/10`: 통신사급 NAT 공간입니다.
- `169.254.0.0/16`: 링크 로컬이며 클라우드 메타데이터 엔드포인트 `169.254.169.254`가 여기에 포함됩니다.

중요한 것은 메타데이터 제외입니다. `169.254.169.254`에 접근할 수 있으면 침해된 파드가 노드의 서비스 계정 토큰과 클라우드 자격 증명을 읽을 수 있습니다. 이름이 지정된 FQDN 허용 목록을 넘어 이그레스를 여는 모든 규칙에는 이 `except` 블록이 필요합니다.

!!! note

    Workload Identity가 활성화된 GKE에서는 `169.254.0.0/16` 범위에 더해 `169.254.169.252/32`도 제외하세요.

#### 나머지 HTTPS를 이그레스 프록시로 라우팅하기

일부 배포에서는 모든 대상을 미리 나열할 수 없습니다. 자체 LLM 게이트웨이를 앞에 두거나 허용 목록에 없는 제공자를 사용할 수 있기 때문입니다. 이 경우 전용 이그레스 프록시 파드로 처리하세요. Phoenix는 그 프록시를 가리키는 `HTTPS_PROXY`로 설정하고, Phoenix 자체 정책은 그 프록시로 가는 이그레스만 허용하며, 프록시의 정책이 인터넷 이그레스를 여는 유일한 곳이 됩니다(위의 `except` 블록 포함). 그 결과 정확히 하나의 파드만 공용 인터넷과 통신하며 이를 감사할 수 있습니다.

#### 데이터베이스 격리하기

데이터베이스 파드는 자신의 포트(Postgres는 `5432`)를 사용하는 특정 앱 파드에서 오는 연결만 받아야 하고, 이그레스는 DNS만 있어야 합니다. 클러스터의 다른 어떤 것도 데이터베이스에 접근할 수 없습니다. Phoenix가 Postgres를 파드 로컬 사이드카로 실행한다면 그 트래픽은 파드 안의 루프백이므로 정책이 전혀 필요하지 않습니다. 하지만 독립된 데이터베이스 파드는 Phoenix 파드로만 제한해야 합니다.

#### Phoenix 파드에서 `kube-apiserver` 거부하기

Phoenix가 Kubernetes 컨트롤 플레인과 통신할 이유는 없으며, 컨트롤 플레인에 접근하는 것은 클러스터 장악으로 가는 단계입니다. 셀프 호스팅 Phoenix 파드에는 `toEntities: [kube-apiserver]` 이그레스 규칙이 절대 있어서는 안 됩니다.

### 바로 복사해 쓸 수 있는 정책 예

이 예는 Phoenix 파드 하나, Postgres 파드 하나, 선택적 이그레스 프록시로 이루어진 단일 셀프 호스팅 Phoenix를 위해 작성되었습니다. 레이블 셀렉터를 매니페스트에서 실제로 사용하는 레이블로 바꾸세요.

#### Phoenix 서버

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: phoenix-server-policy
spec:
  endpointSelector:
    matchLabels:
      app: phoenix
  ingress:
    # UI, API, and OTLP/HTTP — only from the ingress controller.
    - fromEndpoints:
        - matchLabels:
            app: ingress-nginx
      toPorts:
        - ports:
            - port: "6006"
              protocol: TCP
            # Uncomment if you accept OTLP over gRPC:
            # - port: "4317"
            #   protocol: TCP
    # Metrics — only from the Prometheus scraper.
    - fromEndpoints:
        - matchLabels:
            app: prometheus
      toPorts:
        - ports:
            - port: "9090"
              protocol: TCP
  egress:
    # DNS — cluster resolver only.
    - toEndpoints:
        - matchLabels:
            io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
            - port: "53"
              protocol: TCP
          rules:
            dns:
              - matchPattern: "*"
    # Database.
    - toEndpoints:
        - matchLabels:
            app: phoenix-postgres
      toPorts:
        - ports:
            - port: "5432"
              protocol: TCP
    # LLM provider APIs — enumerate only the providers you use.
    - toFQDNs:
        - matchPattern: "*.openai.com"
        - matchPattern: "*.openai.azure.com"
        - matchPattern: "*.anthropic.com"
        - matchPattern: "bedrock-runtime.*.amazonaws.com"
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP
    # OTLP export to a collector, if you forward Phoenix's own telemetry.
    - toEndpoints:
        - matchLabels:
            app: otel-collector
      toPorts:
        - ports:
            - port: "4317"
              protocol: TCP
```

`kube-apiserver` 규칙이 없다는 점에 유의하세요. Phoenix에는 컨트롤 플레인이 필요하지 않습니다.

#### Phoenix 데이터베이스

Postgres가 Phoenix 파드에서 사이드카로 실행된다면 이 부분을 건너뛰세요. 루프백 트래픽에는 네트워크 정책이 적용되지 않습니다.

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: phoenix-postgres-policy
spec:
  endpointSelector:
    matchLabels:
      app: phoenix-postgres
  ingress:
    # Postgres reachable only from the Phoenix pod.
    - fromEndpoints:
        - matchLabels:
            app: phoenix
      toPorts:
        - ports:
            - port: "5432"
              protocol: TCP
  egress:
    - toEndpoints:
        - matchLabels:
            io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
            - port: "53"
              protocol: TCP
          rules:
            dns:
              - matchPattern: "*"
```

#### 선택적 이그레스 프록시

모든 아웃바운드 대상을 FQDN으로 나열할 수 없을 때만 사용하세요. `HTTPS_PROXY`로 Phoenix가 이 프록시를 가리키게 하고, 위의 Phoenix `toFQDNs` 규칙을 프록시 포트의 `app: egress-proxy`로 가는 이그레스를 허용하는 `toEndpoints` 규칙으로 바꾸고, 이 정책이 인터넷 이그레스를 여는 유일한 곳이 되게 하세요.

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: egress-proxy-policy
spec:
  endpointSelector:
    matchLabels:
      app: egress-proxy
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: phoenix
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP
  egress:
    # Internet on 443 — everything except private space and cloud metadata.
    - toCIDRSet:
        - cidr: 0.0.0.0/0
          except:
            - 10.0.0.0/8        # RFC1918 Class A
            - 172.16.0.0/12     # RFC1918 Class B
            - 192.168.0.0/16    # RFC1918 Class C
            - 100.64.0.0/10     # carrier-grade NAT
            - 169.254.0.0/16    # link-local — cloud metadata endpoint
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP
    - toEndpoints:
        - matchLabels:
            io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
            - port: "53"
              protocol: TCP
          rules:
            dns:
              - matchPattern: "*"
```

### Cilium을 실행하지 않는 경우

`toFQDNs`는 Cilium 확장입니다. 기본 Kubernetes `NetworkPolicy`는 DNS를 볼 수 없으므로 도메인 이름으로 이그레스를 필터링할 수 없습니다. 대략적인 선호 순서에 따른 선택지는 다음과 같습니다.

- FQDN 이그레스를 지원하는 CNI(Cilium 또는 동등한 기능이 있는 다른 CNI)를 실행합니다. LLM 허용 목록을 제공하는 것이 바로 이 기능입니다.
- 이그레스 프록시 패턴을 유지합니다. 프록시는 일반 파드이므로 `ipBlock`과 같은 `except` 범위를 가진 평범한 `NetworkPolicy`로 제한할 수 있고, Phoenix 자체에는 프록시로 가는 이그레스만 필요합니다.
- 최소한 Phoenix와 Postgres 파드에 대해 기본 거부 `NetworkPolicy`를 작성하고(`podSelector: {}` 범위, 빈 `ingress`/`egress`) DNS, 데이터베이스, 알려진 대상의 CIDR 허용 목록만 다시 추가합니다.

FQDN 지원이 없으면 "OpenAI만 허용하고 다른 것은 차단"을 깔끔하게 구현할 수 없으므로 이그레스 프록시를 계획하세요.

### 정책 검증하기

정책을 적용한 뒤 Phoenix 파드에서 exec를 실행해 의도한 허용/거부 동작을 확인하세요.

```sh
kubectl exec -it deploy/phoenix -- sh

# DNS should resolve.
nslookup api.openai.com

# An allowed provider should connect.
curl -sS -o /dev/null -w '%{http_code}\n' https://api.openai.com/v1/models

# A destination not on the allowlist should hang and time out.
curl -sS --max-time 5 https://example.com

# The metadata endpoint must be unreachable.
curl -sS --max-time 5 http://169.254.169.254/
```

[Hubble](https://github.com/cilium/hubble)이 활성화되어 있다면 해당하는 차단을 지켜보세요.

```sh
hubble observe --pod phoenix --verdict DROPPED
```

### 참고 자료

- [Cilium 네트워크 정책](https://docs.cilium.io/en/stable/security/policy/): 업스트림 정책 레퍼런스입니다.
- [DNS 기반(FQDN) 정책](https://docs.cilium.io/en/stable/security/policy/language/#dns-based): `toFQDNs`가 도메인 허용 목록을 확인하고 시행하는 방식입니다.
- [editor.networkpolicy.io](https://editor.networkpolicy.io/): 네트워크 정책용 시각적 편집기입니다("Cilium Network Policy"를 선택하세요).

## 자주 묻는 질문

??? note "사용자가 플레이그라운드를 통해 내부 서비스에 접근할 수 있나요?"

    네트워크 제어가 없으면 그렇습니다. 플레이그라운드에서는 사용자 지정 기본 URL을 설정할 수 있고, 이 URL이 내부 서비스를 가리킬 수 있습니다. 이를 막으려면 네트워크 정책이나 프록시 규칙을 구현하세요.

??? note "Phoenix는 요청하기 전에 URL을 검증하나요?"

    현재 Phoenix는 애플리케이션 수준에서 URL을 검증하거나 제한하지 않습니다. URL 제한은 방화벽, 네트워크 정책, 프록시 서버를 사용해 네트워크 계층에서 구현해야 합니다.

??? note "특정 AI 제공자만 허용하려면 어떻게 하나요?"

    `PHOENIX_ALLOWED_PROVIDERS`를 승인된 제공자의 쉼표로 구분된 목록(예: `OPENAI,ANTHROPIC`)으로 설정하세요. 그러면 다른 제공자가 UI에서 숨겨지지만, 완전히 보호하려면 네트워크 제어와 함께 사용해야 합니다.

??? note "개발자 노트북에서 Phoenix를 실행하는 경우에는 어떤가요?"

    로컬 개발에서는 요청이 개발자의 컴퓨터에서 시작되므로 보안 위험이 더 낮습니다. 프로덕션이나 공유 환경에서는 위에서 설명한 네트워크 제어를 구현하세요.

??? note "HTTP_PROXY 설정은 모든 제공자에 적용되나요?"

    예, Phoenix의 HTTP 클라이언트는 표준 프록시 환경 변수를 따릅니다. AI 제공자에 대한 모든 아웃바운드 요청이 설정된 프록시를 거칩니다.

??? note "CSRF 공격으로부터 어떻게 보호하나요?"

    `PHOENIX_CSRF_TRUSTED_ORIGINS`를 Phoenix 배포 출처의 쉼표로 구분된 목록(예: `https://phoenix.example.com`)으로 설정하세요. 그러면 들어오는 요청에 대한 출처 검증이 활성화됩니다.

??? note "PHOENIX_ALLOWED_PROVIDERS와 네트워크 정책의 차이는 무엇인가요?"

    `PHOENIX_ALLOWED_PROVIDERS`는 UI, 즉 사용자가 선택할 수 있는 제공자를 제어합니다. 네트워크 정책은 실제 네트워크 접근, 즉 Phoenix가 접근할 수 있는 엔드포인트를 제어합니다. 심층 방어를 위해 둘 다 사용하세요. UI를 승인된 제공자로 제한하고, 동시에 승인되지 않은 네트워크 트래픽을 차단하세요.

??? note "Phoenix가 어떤 외부 URL에 접근하는지 감사할 수 있나요?"

    예, 요청을 기록하는 프록시 서버를 통해 트래픽을 라우팅하면 됩니다. 아웃바운드 HTTP 요청을 포괄적으로 감사하려면 로깅이 활성화된 네트워크 프록시나 서비스 메시를 사용하세요. 그러면 AI 제공자 API와 플레이그라운드에서 설정한 사용자 지정 URL에 대한 모든 요청이 기록됩니다.

## 요약

| 제어 | 목적 | 구현 |
| :------ | :------ | :------------- |
| 네트워크 정책 | 승인되지 않은 아웃바운드 트래픽 차단 | Kubernetes NetworkPolicy, 보안 그룹, 방화벽 |
| HTTP 프록시 | 아웃바운드 요청 라우팅과 필터링 | `HTTP_PROXY`, `HTTPS_PROXY` 환경 변수 |
| 제공자 제한 | UI에서 사용할 수 있는 제공자 제한 | `PHOENIX_ALLOWED_PROVIDERS` 환경 변수 |
| 사용자 지정 제공자 | 승인된 엔드포인트 미리 설정 | Phoenix Settings → AI Providers |
| CSRF 보호 | 사이트 간 요청 위조 방지 | `PHOENIX_CSRF_TRUSTED_ORIGINS` 환경 변수 |

프로덕션 배포에서는 여러 제어를 함께 사용하는 것이 좋습니다. UI에서 제공자를 제한하고, 인프라 수준에서 네트워크 정책을 구현하고, 웹에 노출된 배포에는 CSRF 보호를 활성화하세요.
