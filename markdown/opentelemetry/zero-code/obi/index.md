<!-- 원문: https://opentelemetry.io/docs/zero-code/obi/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# OpenTelemetry eBPF Instrumentation

오픈텔레메트리 라이브러리는 널리 쓰이는 프로그래밍 언어와 프레임워크에 대한 텔레메트리 수집을 제공한다. 그러나 분산 트레이싱을 시작하는 것은 복잡할 수 있다. Go나 Rust 같은 일부 컴파일 언어에서는 코드에 트레이스포인트를 수동으로 추가해야 한다.

OpenTelemetry eBPF Instrumentation(OBI)은 애플리케이션 관측 가능성을 쉽게 시작하기 위한 자동 계측 도구다. OBI는 eBPF를 사용하여 애플리케이션 실행 파일과 OS 네트워킹 계층을 자동으로 검사하고, 지원되는 Linux 워크로드의 트레이스 스팬, RED(Rate Errors Duration) 메트릭, 런타임 메트릭, 애플리케이션 및 네트워크 관계를 수집한다. 모든 데이터 수집은 애플리케이션 코드나 구성을 전혀 수정하지 않고 이루어진다.

OBI는 다음 기능을 제공한다.

- **폭넓은 언어 지원**: Java(JDK 8 이상), .NET, Go, Python, Ruby, Node.js, C, C++, Rust
- **경량**: 코드 변경 불필요, 설치할 라이브러리 없음, 재시작 불필요
- **효율적인 계측**: 최소한의 오버헤드로 eBPF 프로브가 트레이스와 메트릭을 수집
- **분산 트레이싱**: 분산 트레이스 스팬을 수집하여 컬렉터에 보고
- **로그 보강**: 상관관계 분석을 위해 JSON 로그와 일반 텍스트 로그를 트레이스 컨텍스트로 보강
- **쿠버네티스 네이티브**: 쿠버네티스 애플리케이션에 구성이 필요 없는 자동 계측을 제공
- **암호화된 통신에 대한 가시성**: 복호화 없이 TLS/SSL을 통한 트랜잭션을 수집
- **컨텍스트 전파**: 서비스 간에 트레이스 컨텍스트를 자동으로 전파
- **프로토콜 지원(클라이언트와 서버)**: HTTP/S, HTTP/2, gRPC, Kafka, NATS, MQTT, Memcached, SunRPC(NFS 포함), JSON-RPC
- **프로토콜 지원(클라이언트만)**: AMQP 1.0과 DNS 쿼리
- **데이터베이스 계측(클라이언트와 서버)**: PostgreSQL(pgx 드라이버 포함), MySQL, MSSQL, Redis
- **데이터베이스 계측(클라이언트만)**: MongoDB, Couchbase(N1QL/SQL++와 KV 프로토콜), Aerospike, Elasticsearch, OpenSearch
- **HTTP 페이로드 계측**: 서버 측 GraphQL과 클라이언트 측 Elasticsearch, OpenSearch, AWS S3, SQS, SNS, 그리고 클라이언트와 서버 모두에서 JSON-RPC를 통한 MCP
- **GenAI 계측**: OpenAI, OpenAI 호환 게이트웨이, Ollama, Anthropic Claude, Google AI Studio(Gemini), AWS Bedrock, Qwen(DashScope), JSON-RPC를 통한 MCP, 임베딩 및 재순위화(rerank) API, 벡터 검색 시스템에 대한 트레이스와 메트릭
- **런타임 메트릭**: SDK 변경 없이 Go, JVM, .NET, Node.js, Python 런타임 메트릭을 수집
- **GPU 계측**: Linux에서 지원되는 CUDA 런타임 작업을 수집
- **스팬 및 서비스 그래프 메트릭**: 애플리케이션 스팬 메트릭과 서비스 간 관계를 내보냄
- **낮은 카디널리티 메트릭**: 비용 절감을 위한 낮은 카디널리티의 Prometheus 호환 메트릭
- **네트워크 관측 가능성**: 바이트 및 패킷 카운터, TCP RTT, 재전송, 연결, 소켓 I/O 메트릭으로 서비스 간 네트워크 흐름을 수집
- **향상된 서비스 디스커버리**: DNS 확인을 통한 개선된 서비스 이름 조회
- **컬렉터 통합**: OBI를 오픈텔레메트리 컬렉터 리시버 컴포넌트로 실행

## 안정성 {#안정성}

OBI v1.0.0은 첫 번째 안정 릴리스다. 다음에 대한 호환성을 보장한다.

- [`go.opentelemetry.io/obi`](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/blob/v1.0.0/VERSIONING.md#go-module-api)의 공개 Go API.
- Config v2와 그로부터 생성된 스키마, 그리고 지원되는 오픈텔레메트리 선언적 구성의 하위 집합.
- 문서화된 CLI 플래그, 환경 변수, 릴리스 바이너리, 컨테이너 이미지 동작.
- OTLP와 내장 Prometheus 출력 모두에서 `stable`로 분류된 텔레메트리.
- 지원되는 환경과 문서화된 업그레이드 및 사용 중단 규칙.

이러한 보장을 깨는 변경에는 새로운 메이저 버전이 필요하다. 마이너 릴리스는 호환되는 기능을 추가할 수 있고, 패치 릴리스는 호환성을 유지한다. [릴리스 노트](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/releases/tag/v1.0.0)와 [버전 관리 정책](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/blob/v1.0.0/VERSIONING.md#compatibility-and-release-rules-after-v1)을 참고한다.

[컬렉터 리시버](https://opentelemetry.io/docs/zero-code/obi/configure/collector-receiver/)는 v0 릴리스 라인에서 별도로 버전이 관리된다. `stable`로 표시되지 않은 텔레메트리와 속성은 여전히 변경될 수 있으며, 시맨틱 컨벤션을 맞추는 동안 네트워크 흐름 속성 이름도 변경될 수 있다. [텔레메트리 안정성](https://opentelemetry.io/docs/zero-code/obi/metrics/#stability)을 참고한다.

## v1.0.0으로 업그레이드하기 {#v100으로-업그레이드하기}

- [Config v2](https://opentelemetry.io/docs/zero-code/obi/configure/config-v2/)를 사용한다. Config v1은 계속 지원되지만 버그 수정이나 새 기능은 제공되지 않는다. [마이그레이션 가이드](https://opentelemetry.io/docs/zero-code/obi/configure/migrate-to-config-v2/)를 따르고, 전체에 배포하기 전에 인스턴스 하나에서 마이그레이션된 구성을 테스트한다.
- 컬렉터 리시버는 `v0.15.2`로 유지된다. 핵심 버전 `v1.0.0`은 별도로 선택한다. [컬렉터 리시버 설정](https://opentelemetry.io/docs/zero-code/obi/configure/collector-receiver/)을 참고한다.
- 텔레메트리 스키마 URL이 `0.15.2`에서 `1.0.0`으로 변경된다. 이 스키마는 이전 변환을 유지하며 새로운 이름 변경은 추가하지 않는다. 스키마의 제한 사항은 [텔레메트리 안정성](https://opentelemetry.io/docs/zero-code/obi/metrics/#stability)을 참고한다.

v1.0.0-rc.1 또는 v0.15.2 이전 릴리스에서 업그레이드하는 경우, 스팬 이름, 기본 메트릭 속성, Prometheus 레이블, Go 구성 API의 변경 사항을 [v0.15.2 릴리스 노트](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/releases/tag/v0.15.2)에서 검토한다. v0.14.0 이전 릴리스에서 업그레이드하는 경우에는 [v0.14.0 릴리스 노트](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/releases/tag/v0.14.0)도 검토한다. 배포하는 동안 [알려진 운영상의 제한 사항](#limitations)을 확인한다.

업스트림 예제를 살펴보려면 [NGINX 둘러보기](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/tree/v1.0.0/examples/nginx)와 [Apache 둘러보기](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/tree/v1.0.0/examples/apache)를 참고한다.

## OBI의 작동 방식 {#obi의-작동-방식}

다음 다이어그램은 OBI의 개략적인 아키텍처와 eBPF 계측이 텔레메트리 파이프라인에서 어디에 위치하는지 보여준다.

![OBI eBPF 아키텍처](../../../../opentelemetry/zero-code/obi/ebpf-arch.svg)

## 호환성 {#호환성}

OBI는 다음 요구 사항을 충족하는 Linux 환경을 지원한다.

| 요구 사항 | 지원 |
| :--- | :--- |
| CPU 아키텍처 | `amd64`, `arm64` |
| Linux 커널 | `5.8+`, 또는 필요한 eBPF 백포트가 있는 RHEL 계열 Linux `4.18+` |
| 커널 기능 | BTF |
| 권한 | 루트, 또는 활성화된 OBI 기능에 필요한 Linux 권한(capability) |

OBI는 다음과 같은 지원되는 릴리스 아티팩트를 게시한다.

| 아티팩트 | 지원되는 플랫폼 |
| :--- | :--- |
| `obi` 바이너리 아카이브 | Linux `amd64`, Linux `arm64` |
| `otel/ebpf-instrument` 컨테이너 이미지 | Linux `amd64`, Linux `arm64` |
| `otel/opentelemetry-ebpf-k8s-cache` 컨테이너 이미지 | Linux `amd64`, Linux `arm64` |

환경이 위의 요구 사항을 충족하면 OBI를 독립형 Linux 호스트, 컨테이너, 쿠버네티스에 배포할 수 있다.

[지원 매트릭스](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/blob/v1.0.0/SUPPORT_MATRIX.md)는 지원되는 환경과 기능별 요구 사항을 정의한다.

OBI는 Linux가 아닌 운영 체제, `amd64`와 `arm64` 이외의 Linux 아키텍처, BTF가 없는 Linux 환경, 또는 문서화된 RHEL 계열 `4.18+` 예외를 벗어난 Linux `5.8` 이전 커널 버전을 지원하지 않는다.

기능별 지원 세부 정보는 다음 가이드에 문서화되어 있다.

- [분산 트레이스](https://opentelemetry.io/docs/zero-code/obi/distributed-traces/): 컨텍스트 전파 지원, 런타임별 요구 사항, 분산 트레이싱의 제한 사항
- [트레이스 컨텍스트 연결](https://opentelemetry.io/docs/zero-code/obi/context-propagation/): 비동기 및 스레드 기반 요청 처리에 대한 부모-자식 연결 지원
- [데이터 내보내기](https://opentelemetry.io/docs/zero-code/obi/configure/export-data/): 프로토콜, 데이터베이스, 메시징, GenAI, GPU, Go 라이브러리 계측 지원

## 제한 사항 {#제한-사항}

OBI는 코드 변경 없이 애플리케이션과 프로토콜의 관측 가능성을 제공하지만, 모든 시나리오에서 언어 수준의 계측을 대체하지는 않는다. 사용자 정의 스팬, 애플리케이션별 속성, 비즈니스 이벤트 또는 eBPF 기반 계측이 자동으로 도출할 수 없는 그 밖의 프로세스 내 텔레메트리가 필요하면 언어 에이전트나 수동 계측을 사용한다.

OBI는 네트워크와 프로토콜 활동을 자동으로 수집할 수 있지만, eBPF 관찰 지점에서 보이지 않는 애플리케이션별 세부 정보를 항상 복원할 수 있는 것은 아니다.

일부 기능에는 핵심 플랫폼 요구 사항보다 추가적인 주의 사항이 있거나 지원 범위가 더 좁다. 자세한 내용은 [분산 트레이스](https://opentelemetry.io/docs/zero-code/obi/distributed-traces/)와 [내보내는 계측](https://opentelemetry.io/docs/zero-code/obi/configure/export-data/)에 대한 기능별 문서를 참고한다.

알려진 제한 사항과 해결되지 않은 보고는 다음과 같다.

- 쿠버네티스 파드가 시작되거나 다시 시작된 후 애플리케이션 메트릭이 계속 누락될 수 있다. OBI를 다시 시작하면 복원될 수 있다. [누락된 애플리케이션 메트릭](https://opentelemetry.io/docs/zero-code/obi/troubleshooting/#missing-application-metrics-after-a-pod-restart)을 참고한다.
- 한 사용자가 OpenShift 4.16에서 OBI v0.9.0/v0.10.0을 사용할 때 [자식 스팬의 타임스탬프가 부모의 타임스탬프보다 이르다고 보고](https://github.com/open-telemetry/opentelemetry-ebpf-instrumentation/issues/2568)했다. [보고된 조건](https://opentelemetry.io/docs/zero-code/obi/troubleshooting/#reported-span-timestamp-anomalies)을 참고한다.
- OBI가 서비스의 메타데이터를 확인할 수 없으면 서비스 그래프에 `outgoing` 대상이 표시되거나, 같은 서비스에 대해 쿠버네티스 이름과 오픈텔레메트리 이름이 따로 표시될 수 있다. [서비스 그래프의 제한 사항](https://opentelemetry.io/docs/zero-code/obi/metrics/#service-graph-limitations)을 참고한다.

OBI에 필요한 권한(capability)의 전체 목록은 [보안, 권한 및 capability](https://opentelemetry.io/docs/zero-code/obi/security/)를 참고한다.

## OBI 시작하기 {#obi-시작하기}

- [설정](https://opentelemetry.io/docs/zero-code/obi/setup/) 문서에 따라 도커 또는 쿠버네티스에서 OBI를 시작한다.
- 트레이스를 애플리케이션 로그와 연결하고 JSON 로그를 트레이스 컨텍스트로 보강하는 [트레이스-로그 상관관계](https://opentelemetry.io/docs/zero-code/obi/trace-log-correlation/)에 대해 알아본다.
- 중앙 집중식 텔레메트리 처리를 위해 [OBI를 컬렉터 리시버로](https://opentelemetry.io/docs/zero-code/obi/configure/collector-receiver/) 실행하는 방법을 알아본다.

## 문제 해결 {#문제-해결}

- 일반적인 문제에 대한 도움말은 [문제 해결](https://opentelemetry.io/docs/zero-code/obi/troubleshooting) 가이드를 참고한다.
