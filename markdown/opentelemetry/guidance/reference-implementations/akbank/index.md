<!-- 원문: https://opentelemetry.io/docs/guidance/reference-implementations/akbank/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Akbank: 온프레미스 뱅킹 플랫폼 전반의 오픈텔레메트리

작성: [Cenk Çil](https://github.com/cilcenk) (Akbank), [Emrullah Cirit](https://github.com/emrullahcirit) (Akbank), [Atıl Sensalduz](https://github.com/atilsensalduz) (Akbank) | 2026년 12월 13일

Akbank는 튀르키예 최대 규모의 민영 은행 중 하나이다. 이 은행의 디지털 채널(모바일 및 인터넷 뱅킹, 지점 시스템, 대출 및 결제)은 여러 리전에 있는 여러 온프레미스 Red Hat OpenShift 및 쿠버네티스 클러스터에서 1,000개가 넘는 개별 서비스로 운영된다. 전체 환경에는 JBoss EAP / WildFly와 Spring 기반의 Java BFF(backend-for-frontend) 서비스, .NET Core와 Python 같은 다른 언어로 작성된 서비스, 그리고 은행이 코드를 변경하거나 다시 빌드할 수 없는 서드파티 벤더에게서 구매한 애플리케이션이 섞여 있다.

현재 이러한 서비스를 실행하는 **20,000개 이상의 프로덕션 파드**가 오픈텔레메트리로 계측되어 있다.

은행 규제는 관측 가능성에 관한 모든 결정에 영향을 미친다. 텔레메트리에 고객 및 거래 컨텍스트가 포함되므로 플랫폼은 온프레미스의 **단절된 환경**에서 실행된다. 클러스터는 인터넷에 접근할 수 없으며, 수집부터 저장과 분석까지 모든 컴포넌트가 은행 자체 네트워크 안에서 실행된다.

## 조직 구조 {#조직-구조}

Akbank에는 약 2,000명의 개발자가 있다. 관측 가능성은 SRE 팀이 중앙에서 소유한다. 이 팀은 오픈텔레메트리 오퍼레이터, 컬렉터 계층, 자체 개발 백엔드를 운영하고 계측 기본값을 소유한다. 애플리케이션 팀은 코드를 변경하지 않고 트레이스, 메트릭, 상관관계가 있는 로그를 얻는다. 벤더, .NET, 기타 언어 워크로드는 파드 어노테이션으로 온보딩한다.

## 환경과 규모 {#환경과-규모}

| 항목 | 세부 사항 |
| --- | --- |
| 인프라 | 온프레미스이며 단절됨(인터넷 접근 없음): 여러 리전에 걸친 수십 개의 Red Hat OpenShift 및 쿠버네티스 클러스터 |
| 계측된 언어 | Java BFF 서비스(JBoss EAP / WildFly, Spring), 기타 언어(.NET Core, Python 등), 서드파티 벤더 애플리케이션 |
| 서비스 수 | 1,000개가 넘는 개별 서비스: Java BFF 서비스, 기타 언어(.NET Core, Python 등), 벤더 제품 |
| 계측된 파드 | 오픈텔레메트리로 계측된 20,000개 이상의 프로덕션 파드 |
| 규모 | 테일 샘플링 후에도 하루 수십억 개의 스팬 |
| 컬렉터 플릿 | 모든 클러스터의 모든 노드에 있는 데몬셋 에이전트, 중앙 클러스터에 있는 로드 밸런싱 파드 약 20개와 게이트웨이 파드 약 30개 |
| 관측 가능성 백엔드 | 트레이스 백엔드, 메트릭 백엔드, 로그 백엔드, 그리고 트레이스, 메트릭, 로그를 위해 내부에서 개발한 백엔드 |

## 오픈텔레메트리를 선택한 이유 {#오픈텔레메트리를-선택한-이유}

오픈텔레메트리 이전에는 은행의 텔레메트리가 식별자를 공유하지 않는 여러 도구에 나뉘어 있었다. 애플리케이션 로그는 한 시스템에, 메트릭은 별도 스택에 있었고, 트레이싱은 제한된 수의 호스트에만 라이선스가 있는 상용 APM 제품에서 나왔다. 일부 파드에서만 해당 에이전트를 실행했기 때문에, 모니터링되지 않는 호스트를 거친 요청은 모두 트레이스를 잃었고 어떤 거래도 처음부터 끝까지 추적할 수 없었다. 장애 대응 회의는 "무엇이 고장 났는가?"가 아니라 "어느 시스템에 데이터가 있는가?"로 시작하는 경우가 많았다. 또한 각 도구에는 자체 에이전트와 라이선스 조건이 딸려 있어서 백엔드를 바꾸려면 애플리케이션을 다시 계측해야 했다.

SRE 팀은 세 가지를 원했다.

- 수천 개 애플리케이션의 계측이 어느 하나의 백엔드에 묶이지 않도록, 트레이스, 메트릭, 로그를 위한 하나의 와이어 형식.
- 레거시 애플리케이션 서버, 벤더 애플리케이션, Oracle 애플리케이션 오류 테이블처럼 은행이 빠르게 변경할 수 없는 곳을 포함해 모든 곳에 있는 트레이스 컨텍스트.
- 모두 인터넷 접근 없이 온프레미스에서 실행할 수 있는 컴포넌트.

앞의 두 가지는 오픈텔레메트리가 제로 코드 계측과 OTLP를 통해 제공했고, 세 번째는 모든 컴포넌트가 은행 자체 클러스터 안에서 실행되므로 충족되었다. 계측이 더 이상 호스트별 라이선스에 의존하지 않으므로 모든 서비스가 계측되어 있다. 1,000개가 넘는 개별 서비스에 걸친 20,000개 이상의 프로덕션 파드가 OTLP로 텔레메트리를 보내며, 트레이스는 API 게이트웨이부터 데이터베이스, 메인프레임, 메시지 큐까지 완전하게 이어진다.

## 사용 중인 오픈텔레메트리 컴포넌트 {#사용-중인-오픈텔레메트리-컴포넌트}

### SDK와 계측 {#sdk와-계측}

계측은 제로 코드 자동 계측과 수동 계측을 조합한 것이다.

- **Java(BFF 서비스):** JBoss EAP / WildFly 및 Spring 애플리케이션에 [오픈텔레메트리 Java 에이전트](https://opentelemetry.io/docs/zero-code/java/agent/)를 사용하며, 첫 단계에서는 코드 변경이 없다. 에이전트 JAR를 애플리케이션 이미지에 추가하고 `-javaagent` JVM 플래그로 활성화한다. 은행의 Java 애플리케이션은 이렇게 트레이스와 메트릭을 보내기 시작했다. HTTP 서버와 클라이언트, JDBC, JMS, Kafka는 에이전트의 계측이 지원한다.
- **.NET, 기타 언어, 벤더 애플리케이션:** `Instrumentation` 리소스와 네임스페이스 또는 디플로이먼트 수준의 어노테이션을 통해 오픈텔레메트리 오퍼레이터가 제로 코드 [자동 계측을 주입](../../../platforms/kubernetes/operator/automatic.md)한다. 오퍼레이터는 init 컨테이너를 통해 계측 라이브러리를 추가한다. 덕분에 팀은 모든 벤더에게 코드 변경을 요청하지 않고도 다시 빌드할 수 없는 애플리케이션까지 지원할 수 있었다.
- **진입점:** 클라이언트 요청이 은행 시스템에 처음 들어오는 API 게이트웨이도 계측되어 있다. 따라서 트레이스는 게이트웨이에서 시작해 BFF 서비스와 그 뒤의 마이크로서비스를 거쳐 데이터베이스, 메인프레임, 메시지 큐 호출까지 이어진다.
- **수동 계측:** 배치 작업, 메시지 컨슈머, 긴 트랜잭션의 내부 단계처럼 자동 계측에 비즈니스 흐름이 보이지 않는 곳에서는 팀이 에이전트 위에 오픈텔레메트리 API로 스팬과 속성을 추가한다.
- **리소스 속성:** `service.name`, `service.namespace`, `service.version`, `deployment.environment.name`과 `k8s.*` 속성을 일관되게 설정하므로 모든 시그널을 팀, 클러스터, 릴리스에 귀속시킬 수 있다.
- **로그 상관관계:** Java 에이전트가 로깅 컨텍스트에 `trace_id`와 `span_id`를 주입하므로, 트레이스 자체가 샘플링되지 않은 경우에도 모든 로그 줄을 해당 트레이스와 연결할 수 있다.

### 오픈텔레메트리 컬렉터 {#오픈텔레메트리-컬렉터}

컬렉터는 세 계층으로 실행된다. 모든 클러스터에 있는 [에이전트](../../../collector/deploy/agent.md)와, 중앙 클러스터에 있는 로드 밸런싱 계층 및 [게이트웨이](../../../collector/deploy/gateway.md) 계층이다.

1. **에이전트:** 모든 클러스터의 모든 노드에 있는 데몬셋이다. 애플리케이션은 노드 로컬 엔드포인트로 OTLP를 보낸다. 에이전트는 소스 가까이에서 처리하는 것이 가장 저렴한 작업을 수행한다.
    - 노이즈 스팬(health, readiness, liveness 검사, actuator, 메트릭 스크레이프, Swagger, favicon)이 네트워크를 건너기 전에 삭제한다.
    - [`k8sattributes`](../../../platforms/kubernetes/collector/components.md#kubernetes-attributes-processor)로 쿠버네티스 메타데이터(파드, 노드, 네임스페이스, 디플로이먼트, 컨테이너 이미지와 태그)를 추가하고, 두 개의 **팀 소유권 파드 레이블**(개발 팀과 SRE 팀)을 모든 스팬에 복사한다. 이렇게 해서 모든 트레이스를 팀에 귀속시킨다.
    - 비밀 정보가 담길 수 있는 `process.command_line` / `process.command_args`를 삭제한다.
    - Kafka 메시지 키에서 비즈니스 코드(기능 코드, 채널 코드)를 추출해 스팬 속성에 넣는다.
2. **로드 밸런싱 계층:** 중앙 클러스터에서 `routing_key: traceID`와 게이트웨이의 헤드리스 서비스에 대한 `k8s` 리졸버로 [`loadbalancing` 익스포터][lb-exporter]를 실행하는 디플로이먼트이다. 따라서 어느 클러스터, 노드, 서비스가 생성했든 한 트레이스의 모든 스팬이 같은 게이트웨이 파드에 도달한다.
3. **게이트웨이:** 각 트레이스를 완전한 형태로 보는, 중앙 클러스터의 디플로이먼트이다. 스팬 메트릭을 도출하고, 백엔드별로 테일 샘플링을 적용하고, 카디널리티가 높은 속성을 삭제한 뒤 내보낸다.

트레이스를 인식하는 라우팅은 트레이스에만 필요하므로, 메트릭은 에이전트에서 게이트웨이 계층으로 곧바로 간다. 로그는 컬렉터를 거치지 않는다. 로그는 기존 로그 파이프라인을 통해 계속 로그 백엔드로 직접 흐르며, Java 에이전트가 모든 로그 줄에 넣는 `trace_id`가 로그와 트레이스를 연결한다.

애플리케이션은 자신의 노드 로컬 엔드포인트만 알고 있으므로, 샘플링, 처리, 내보내기 설정은 수천 개의 배포를 건드리지 않고 한곳에서 변경된다.

### 오픈텔레메트리 오퍼레이터 {#오픈텔레메트리-오퍼레이터}

[오퍼레이터](../../../platforms/kubernetes/operator/index.md)는 해당 Helm 차트로 설치한다(OpenShift에서는 OperatorHub도 선택할 수 있다). 오퍼레이터는 .NET, 기타 언어, 벤더 워크로드에 대한 자동 계측 주입을 관리한다. 컬렉터 자체는 [오픈텔레메트리 컬렉터 Helm 차트](../../../platforms/kubernetes/helm/collector.md)로 배포한다.

### 기타 컴포넌트 {#기타-컴포넌트}

은행은 트레이스, 메트릭, 로그를 위해 내부에서 개발한 백엔드도 운영한다. 이는 게이트웨이 계층 뒤에 있는 관측 가능성 백엔드 중 하나로, OTLP로 트레이스를 수신하고 메트릭 백엔드에서 메트릭을 읽는다. 여기서 연 트레이스에는 Trace, Logs, Metrics 탭이 있어, 같은 요청에 속한 로그와 파드 메트릭이 해당 스팬 옆에 놓인다. 아래 스크린샷은 합성 데이터를 사용한 데모 환경에서 이 화면을 보여 준다.

![자체 개발 백엔드의 트레이스 화면: 9개 서비스에 걸친 송금 요청이 워터폴로 표시되고 Trace, Logs, Metrics 탭이 있음](../../../../../opentelemetry/guidance/reference-implementations/akbank/trace-view.png.webp)

## 아키텍처 {#아키텍처}

```mermaid
---
config:
  flowchart:
    curve: basis
---
flowchart LR
  subgraph Workloads["Workloads"]
    direction TB
    GW["fa:fa-door-open<br/>API gateway<br/>client entry point"]:::node
    J["fab:fa-java<br/>Java BFF services<br/>OTel Java agent"]:::node
    N["fa:fa-cubes<br/>.NET, other languages<br/>and vendor apps<br/>Operator-injected"]:::node
  end
  subgraph edge["Every cluster, per node"]
    A["fa:fa-shuffle<br/>Agent Collector<br/>DaemonSet"]:::node
  end
  subgraph central["Central cluster"]
    direction TB
    LB["fa:fa-scale-balanced<br/>Load-balancing Collectors<br/>route by trace ID"]:::node
    G["fa:fa-filter<br/>Gateway Collectors<br/>span metrics +<br/>per-backend tail sampling"]:::node
  end
  T[("fa:fa-diagram-project<br/>Trace backend")]:::store
  C[("fa:fa-magnifying-glass<br/>In-house backend")]:::store
  M[("fa:fa-chart-line<br/>Metrics backend")]:::store
  E[("fa:fa-file-lines<br/>Log backend<br/>logs, keyed by trace_id")]:::store

  J L_J_A@== OTLP ==> A
  N L_N_A@== OTLP ==> A
  A L_A_LB@== traces ==> LB
  LB L_LB_G@== traces ==> G
  A L_A_G@== metrics ==> G
  G L_G_T@== traces ==> T
  G L_G_C@== traces ==> C
  G L_G_M@== metrics ==> M
  M L_M_C@-. "metrics via PromQL" .-> C
  J L_J_E@-. "logs with trace_id" .-> E
  N L_N_E@-.-> E
  T L_T_C@-. "trace fallback" .-> C
  E L_E_C@-. "logs by trace_id" .-> C
  GW L_GW_A@== OTLP ==> A
  GW -- requests --> J

  classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
  classDef store fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
  style Workloads fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  style edge fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  style central fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  linkStyle 0,1,13 stroke:#94a3b8, fill:none, stroke-width:3px
  linkStyle 2,3,5,6 stroke:#a3e635, fill:none, stroke-width:3px
  linkStyle 4,7 stroke:#7dd3fc, fill:none, stroke-width:3px
  linkStyle 9,10 stroke:#fbbf24, fill:none, stroke-width:3px
  linkStyle 8,11,12 stroke:#c4b5fd, fill:none, stroke-width:3px
  linkStyle 14 stroke:#64748b, fill:none, stroke-width:1.5px

  L_J_A@{ animation: fast }
  L_N_A@{ animation: fast }
  L_A_LB@{ animation: fast }
  L_LB_G@{ animation: fast }
  L_A_G@{ animation: fast }
  L_G_T@{ animation: fast }
  L_G_C@{ animation: fast }
  L_G_M@{ animation: fast }
  L_M_C@{ animation: slow }
  L_J_E@{ animation: slow }
  L_N_E@{ animation: slow }
  L_T_C@{ animation: slow }
  L_E_C@{ animation: slow }
  L_GW_A@{ animation: fast }
```

가는 회색 화살표는 API 게이트웨이에서 BFF 서비스로 가는 요청 경로를 나타낸다. 색이 있고 움직이는 화살표는 텔레메트리를 나타낸다. 워크로드에서 나오는 OTLP는 회색, 트레이스는 녹색, 메트릭은 파란색, 로그는 노란색, 자체 개발 백엔드의 읽기는 보라색이다.

각 트레이스 백엔드는 자체적으로 샘플링된 스트림을 수신한다(아래 참고).

### 배포와 수명 주기 관리 {#배포와-수명-주기-관리}

SRE 팀은 Argo CD를 사용한 GitOps를 통해 Helm 차트로 오픈텔레메트리 오퍼레이터와 세 컬렉터 계층을 모두 배포한다. 오퍼레이터와 에이전트 계층은 모든 클러스터에, 로드 밸런싱 계층과 게이트웨이 계층은 중앙 클러스터에 배포한다. 샘플링, 처리, 내보내기의 변경은 GitOps 저장소에 대한 풀 리퀘스트이다. Argo CD가 이를 클러스터별로 적용하며, 애플리케이션 배포는 전혀 건드리지 않는다. 컬렉터와 에이전트 버전은 같은 GitOps 흐름을 통해 매월 업그레이드한다. 새 이미지 태그가 풀 리퀘스트이고, Argo CD가 이를 클러스터별로 롤아웃한다.

### 샘플링과 데이터 거버넌스 {#샘플링과-데이터-거버넌스}

샘플링은 [테일 기반](../../../concepts/sampling/index.md#tail-sampling)이며 게이트웨이 계층에서만 이루어진다. 로드 밸런싱 계층이 트레이스 ID로 라우팅하므로, 보관할지 삭제할지에 대한 결정은 조각별로 이루어지는 일 없이 완전한 트레이스마다 한 번씩 이루어진다.

백엔드마다 필요한 데이터의 비율이 다르므로 게이트웨이는 샘플링을 한 번만 하지 않는다. 들어오는 트레이스는 `forward` 커넥터로 끝나는 단일 파이프라인에 들어가고, 거기서 백엔드별로 하나씩 있는 파이프라인으로 팬아웃된다. 각 파이프라인에는 자체 [`tail_sampling` 프로세서][tailsample-processor]가 있다.

- **자체 개발 백엔드:** 오류가 있는 트레이스는 항상 보관하고, 여기에 5%의 확률적 비율을 더한다. 노이즈가 많다고 알려진 서비스 하나는 삭제한다.
- **트레이스 백엔드:** 대부분의 서비스는 100%, 볼륨이 가장 큰 모바일 경로 서비스는 10%와 모든 오류를 보관한다. 한 배치 서비스군은 쓰기를 할 때만(`db.operation = UPDATE`) 보관한다. 노이즈가 많은 외부 호스트 그룹에서 온 오류 없는 트레이스는 삭제한다.

**샘플링 전 스팬 메트릭.** 같은 `forward` 커넥터는 [`spanmetrics` 커넥터][spanmetrics-connector]에도 데이터를 공급한다. 이 커넥터들은 샘플링 결정이 이루어지기 전에 **모든** 스팬에서 요청 비율, 오류, 지속 시간 히스토그램(`http.request.method`, `http.response.status_code`, `http.route`, `server.address`)을 계산한다. 따라서 트레이스의 일부만 저장되더라도 대시보드와 알림은 정확하게 유지된다. 커넥터는 exemplar도 첨부하므로 각 지속 시간 히스토그램에는 샘플 요청의 트레이스 ID가 담긴다. 메트릭은 샘플링 전에 계산되므로 exemplar가 보관되지 않은 트레이스를 가리킬 수도 있다. 추가 차원이 필요한 팀에는 자체 차원을 갖춘 별도의 `spanmetrics` 인스턴스를 제공하며(예: 한 도메인을 위한 `db.name`), 필터 프로세서를 사용해 각 인스턴스의 입력을 작게 유지한다.

**카디널리티와 볼륨.** 게이트웨이는 내보내기 전에 `service.instance.id`, `messaging.kafka.message.offset`, `thread.id`를 제거하고, `routing` 커넥터가 `service.name`을 기준으로 메트릭을 올바른 메트릭 백엔드로 보낸다. 모든 계층은 `batch` 앞에 `memory_limiter`를 실행한다.

샘플링되지 않은 트레이스가 남기는 공백은 두 가지가 메운다.

- **트레이스 ID를 키로 하는 로그.** 로그 줄은 트레이스가 보관되었는지와 관계없이 `trace_id`를 담고 있으므로, 먼저 트레이스 ID로 로그를 조회하고 스팬의 존재는 선택 사항으로 취급한다.
- **Oracle 애플리케이션 오류 테이블.** 많은 애플리케이션이 비즈니스 오류와 기술 오류를 Oracle 테이블에 기록한다. 이 행에 트레이스 ID를 추가하자 오류 코드에서 정확한 요청, 그 스팬, 그 로그까지 추적할 수 있게 되었다.

## 구성 {#구성}

### SDK 구성 {#sdk-구성}

각 애플리케이션 네임스페이스에는 오퍼레이터가 계측을 주입하는 .NET, 기타 언어, 벤더 워크로드를 위한 `Instrumentation` 리소스가 있다. 아래 발췌문은 프로덕션 매니페스트를 줄인 것이다. 이미지는 내부 레지스트리로 미러링되며, Go, Node.js, Python, Apache HTTPD, NGINX 섹션은 생략했다. Java BFF 서비스는 같은 익스포터 엔드포인트, 프로토콜, 전파기로 오픈텔레메트리 Java 에이전트를 사용한다.

샘플링 결정은 나중에 게이트웨이에서 전체 트레이스가 보일 때 이루어지므로 SDK는 모든 트레이스를 보관한다(`parentbased_always_on`). 로그는 기존 로그 파이프라인을 통해 계속 흐르고 `trace_id`로 트레이스와 연결되므로 SDK 로그 익스포터는 꺼져 있다(`OTEL_LOGS_EXPORTER=none`).

```yaml
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: <namespace>-instrumentation
  namespace: <namespace>
spec:
  exporter:
    endpoint: http://$(OTEL_NODE_IP):4317 # node-local agent Collector
  propagators: [tracecontext, baggage]
  sampler:
    type: parentbased_always_on # sampling happens at the gateway
  java:
    image: registry.example.internal/open-telemetry/opentelemetry-operator/autoinstrumentation-java:2.20.0
    env:
      - { name: OTEL_EXPORTER_OTLP_PROTOCOL, value: grpc }
      - { name: OTEL_LOGS_EXPORTER, value: none } # logs use the existing pipeline
    resources:
      limits: { cpu: 500m, memory: 256Mi }
      requests: { cpu: 50m, memory: 64Mi }
  dotnet:
    image: registry.example.internal/open-telemetry/opentelemetry-operator/autoinstrumentation-dotnet:1.8.0
    env:
      - { name: OTEL_EXPORTER_OTLP_PROTOCOL, value: grpc }
      - { name: OTEL_LOGS_EXPORTER, value: none }
    resourceRequirements:
      limits: { cpu: 500m, memory: 256Mi }
      requests: { cpu: 50m, memory: 128Mi }
```

### 컬렉터 구성 {#컬렉터-구성}

아래 발췌문은 프로덕션 Helm 값을 줄인 것이다. 엔드포인트와 서비스 이름은 플레이스홀더로 바꾸었고, `health_check`, 자체 텔레메트리, 중복 파이프라인은 생략했다. OTelBin 링크는 Helm `mode` 키를 뺀 같은 구성을 보여 주므로 일반 컬렉터 구성으로 유효성 검사를 통과한다.

#### 에이전트(데몬셋) {#에이전트데몬셋}

이 파이프라인은 [OTelBin][agent-otelbin]에서도 볼 수 있다.

<details>
<summary>에이전트 컬렉터 구성(축약)</summary>

```yaml
mode: daemonset
config:
  receivers:
    otlp:
      protocols:
        grpc: { endpoint: 0.0.0.0:4317 }
        http: { endpoint: 0.0.0.0:4318 }
  processors:
    memory_limiter:
      { check_interval: 5s, limit_percentage: 80, spike_limit_percentage: 25 }
    filter/noise: # drop health / scrape noise at the node
      error_mode: ignore
      traces:
        span:
          - IsMatch(attributes["http.route"], ".*(health|actuator|metrics).*")
          - IsMatch(attributes["url.path"],
            ".*(actuator|metrics|prometheus|swagger|favicon).*")
    resource/delete: # command lines can carry secrets
      attributes:
        - { key: process.command_line, action: delete }
        - { key: process.command_args, action: delete }
    attributes/kafka_key: # business codes from the Kafka message key
      actions:
        - key: messaging.kafka.message.key
          pattern: ^(?P<function_code>[^|]+)
          action: extract
    k8sattributes:
      extract:
        metadata:
          [
            k8s.pod.name,
            k8s.node.name,
            k8s.namespace.name,
            k8s.deployment.name,
            container.image.name,
            container.image.tag,
          ]
        labels: # team ownership on every span
          - { tag_name: dev-team, key: dev-team, from: pod }
          - { tag_name: sre-team, key: sre-team, from: pod }
    batch: { send_batch_size: 4096, send_batch_max_size: 32768, timeout: 5s }
  exporters:
    otlphttp/lb: # traces -> load-balancing tier
      endpoint: ${env:LB_COLLECTOR_ENDPOINT}
      sending_queue: { enabled: true, num_consumers: 10, queue_size: 500000 }
    otlphttp/gateway: # metrics -> gateway directly
      endpoint: ${env:GATEWAY_COLLECTOR_ENDPOINT}
      sending_queue: { enabled: true, num_consumers: 10, queue_size: 500000 }
  service:
    pipelines:
      traces:
        receivers: [otlp]
        processors:
          [
            memory_limiter,
            filter/noise,
            resource/delete,
            attributes/kafka_key,
            k8sattributes,
            batch,
          ]
        exporters: [otlphttp/lb]
      metrics:
        receivers: [otlp]
        processors: [memory_limiter, resource/delete, batch]
        exporters: [otlphttp/gateway]
```

</details>

#### 로드 밸런싱 계층(디플로이먼트) {#로드-밸런싱-계층디플로이먼트}

이 파이프라인은 [OTelBin][lb-otelbin]에서도 볼 수 있다.

<details>
<summary>로드 밸런싱 컬렉터 구성(축약)</summary>

```yaml
mode: deployment
config:
  receivers:
    otlp:
      protocols:
        grpc: { endpoint: 0.0.0.0:4317 }
        http: { endpoint: 0.0.0.0:4318 }
  exporters:
    loadbalancing/traces:
      routing_key: traceID # all spans of a trace -> same gateway pod
      protocol:
        otlp:
          tls: { insecure: true }
          timeout: 15s
          sending_queue: { enabled: true, num_consumers: 20, queue_size: 3000 }
          retry_on_failure:
            {
              enabled: true,
              initial_interval: 5s,
              max_interval: 30s,
              max_elapsed_time: 60s,
            }
      resolver:
        k8s:
          service: otel-gateway-collector-headless
          ports: [4317]
  processors:
    memory_limiter:
      { check_interval: 1s, limit_percentage: 85, spike_limit_percentage: 25 }
    batch: { send_batch_size: 2048, send_batch_max_size: 4096, timeout: 5s }
  service:
    pipelines:
      traces:
        receivers: [otlp]
        processors: [memory_limiter, batch]
        exporters: [loadbalancing/traces]
```

</details>

#### 게이트웨이(디플로이먼트) {#게이트웨이디플로이먼트}

이 파이프라인은 [OTelBin][gateway-otelbin]에서도 볼 수 있다.

<details>
<summary>게이트웨이 컬렉터 구성(축약)</summary>

```yaml
mode: deployment
config:
  receivers:
    otlp:
      protocols:
        grpc: { endpoint: 0.0.0.0:4317 }
        http: { endpoint: 0.0.0.0:4318 }
  connectors:
    forward/traces: {} # one input, fan-out to per-backend pipelines
    spanmetrics: # RED metrics from every span, before sampling
      histogram:
        explicit:
          { buckets: [5ms, 10ms, 50ms, 100ms, 250ms, 500ms, 1s, 2s, 5s, 10s] }
        unit: s
      dimensions:
        - { name: http.request.method, default: GET }
        - name: http.response.status_code
        - name: http.route
        - name: server.address
      exemplars: { enabled: true }
      metrics_flush_interval: 60s
      metrics_expiration: 15m
  processors:
    memory_limiter:
      { check_interval: 5s, limit_percentage: 80, spike_limit_percentage: 25 }
    resource/drop:
      { attributes: [{ key: service.instance.id, action: delete }] }
    attributes/drop:
      actions:
        - { key: messaging.kafka.message.offset, action: delete }
        - { key: thread.id, action: delete }
    tail_sampling/inhouse:
      decision_wait: 15s
      num_traces: 200000
      policies:
        - {
            name: errors,
            type: status_code,
            status_code: { status_codes: [ERROR] },
          }
        - {
            name: baseline,
            type: probabilistic,
            probabilistic: { sampling_percentage: 5 },
          }
    tail_sampling/trace-backend:
      decision_wait: 15s
      num_traces: 200000
      policies:
        - name: hot-path-10pct # highest-volume mobile-path services
          type: and
          and:
            and_sub_policy:
              - {
                  name: hot-path,
                  type: string_attribute,
                  string_attribute:
                    {
                      key: service.name,
                      values: ['mobile-.*'],
                      enabled_regex_matching: true,
                    },
                }
              - {
                  name: ten-pct,
                  type: probabilistic,
                  probabilistic: { sampling_percentage: 10 },
                }
        - name: hot-path-errors
          type: and
          and:
            and_sub_policy:
              - {
                  name: hot-path,
                  type: string_attribute,
                  string_attribute:
                    {
                      key: service.name,
                      values: ['mobile-.*'],
                      enabled_regex_matching: true,
                    },
                }
              - {
                  name: errors,
                  type: status_code,
                  status_code: { status_codes: [ERROR] },
                }
        - name: everything-else # all other services, kept in full
          type: string_attribute
          string_attribute:
            {
              key: service.name,
              values: ['mobile-.*'],
              enabled_regex_matching: true,
              invert_match: true,
            }
    batch: { send_batch_size: 8192, send_batch_max_size: 16384, timeout: 10s }
  exporters:
    otlp/inhouse:
      endpoint: dns:///inhouse-ingest-headless.example.internal:4317
      balancer_name: round_robin # client-side gRPC balancing across ingest pods
      tls: { insecure: true }
    otlp/trace-backend:
      endpoint: trace-backend.example.internal:4317
      sending_queue: { enabled: true, num_consumers: 10, queue_size: 500000 }
      tls: { insecure: true }
    otlphttp/metrics-backend:
      metrics_endpoint: https://metrics-backend.example.internal/v1/metrics
  service:
    pipelines:
      traces/in:
        receivers: [otlp]
        processors: [memory_limiter]
        exporters: [forward/traces]
      traces/inhouse:
        receivers: [forward/traces]
        processors:
          [tail_sampling/inhouse, resource/drop, attributes/drop, batch]
        exporters: [otlp/inhouse]
      traces/trace-backend:
        receivers: [forward/traces]
        processors:
          [tail_sampling/trace-backend, resource/drop, attributes/drop, batch]
        exporters: [otlp/trace-backend]
      traces/spanmetrics:
        receivers: [forward/traces]
        exporters: [spanmetrics]
      metrics/spanmetrics:
        receivers: [spanmetrics]
        processors: [memory_limiter, resource/drop, batch]
        exporters: [otlphttp/metrics-backend]
      metrics:
        receivers: [otlp]
        processors: [memory_limiter, resource/drop, batch]
        exporters: [otlphttp/metrics-backend]
```

</details>

## 교훈과 어려움 {#교훈과-어려움}

- **샘플링 전에 스팬 메트릭을 계산한다.** 트레이스를 백엔드별로 샘플링하고 나면 샘플링 후에 도출한 RED 메트릭은 잘못된 값이 된다. `forward` 커넥터 뒤의 샘플링되지 않은 스트림에서 `spanmetrics`를 실행해 대시보드와 알림을 정확하게 유지했다.
- **하나의 샘플링 정책이 모든 백엔드에 맞지는 않는다.** 백엔드별 파이프라인을 하나씩 둔 `forward` 커넥터 덕분에 각 저장소가 필요한 비율만 보관할 수 있었다. 트레이스 백엔드에는 전체 트레이스를, 다른 곳에는 오류와 작은 기준 비율을 보관한다.
- **테일 샘플링에는 트레이스를 인식하는 로드 밸런싱이 필요하다.** 한 트레이스의 스팬은 여러 노드와 클러스터의 여러 서비스에서 온다. 트레이스 ID로 라우팅하지 않으면 스팬이 서로 다른 게이트웨이 파드에 도착하고, 각 파드가 조각을 보고 결정하게 된다.
- **샘플링은 엔지니어에게 보여야 한다.** 사람들은 트레이스가 보관되지 않은 경우를 알아야 하며, 트레이스 ID를 키로 하는 로그와 오류 테이블이 그 공백을 메운다.
- **시맨틱 컨벤션 마이그레이션은 대시보드에 영향을 준다.** `http.server.duration`에서 `http.server.request.duration`으로 옮기면서 기존 뷰가 사용하는 메트릭 이름이 바뀌었다. 팀은 마이그레이션 기간에 두 이름을 모두 처리했다.

- **공유된 트레이스는 장애 대응 회의를 바꾼다.** BFF, 그 뒤의 마이크로서비스, 벤더 제품이 하나의 트레이스에 나타나면 논의는 누구의 컴포넌트가 느린가에서 트레이스가 무엇을 보여 주는가로 옮겨 간다.

## 다른 조직을 위한 조언 {#다른-조직을-위한-조언}

Akbank의 경험에서 특히 두드러지는 교훈은 다음과 같다.

- 제로 코드 계측으로 시작하고, 비즈니스 흐름이 보이지 않는 곳(배치 작업, 메시지 컨슈머)에만 수동 스팬을 추가한다.
- 직접 소유하지 않은 코드에는 오퍼레이터를 사용한다. 벤더, .NET, 기타 언어 애플리케이션은 자체 코드 변경 없이 은행의 Java BFF 서비스와 같은 트레이스에 합류했다.
- 애플리케이션과 백엔드 사이에 게이트웨이를 두어, 모든 처리나 내보내기 변경이 애플리케이션 배포가 아니라 컬렉터 구성에서 이루어지게 한다.
- 리소스 속성에 일찍 합의한다. `service.name` 규칙과 `deployment.environment.name`은 어떤 대시보드보다 많은 시간을 절약해 주었다.
- 노이즈(상태 검사, 스크레이프 엔드포인트)와 비밀 정보가 담긴 속성은 네트워크, 메모리, 스토리지 비용이 발생하기 전에 노드 에이전트에서 삭제한다.
- `k8sattributes`로 파드 레이블의 팀 소유권을 모든 스팬에 넣는다. 그러면 팀에 코드 변경을 요청하지 않고도 팀별 뷰를 만들 수 있다.
- 트레이스 컨텍스트를 트레이싱 백엔드뿐 아니라 엔지니어가 살펴보는 모든 곳(로그와 오류 테이블)에 전파한다.

## 향후 계획 {#향후-계획}

- **모바일 관측 가능성.** 대부분의 고객은 모바일 앱을 통해 은행을 이용한다. 목표는 앱에서의 탭과 그로 인해 발생하는 백엔드 트레이스를 하나의 종단 간 화면으로 보는 것이다.
- **프로파일링.** 팀은 오픈텔레메트리 프로파일링 시그널을 도입할 계획이다. 그러면 CPU 및 메모리 프로파일이 트레이스와 같은 리소스 속성을 갖고 느린 스팬에서 프로파일을 열 수 있다.
- **업스트림 기여.** 팀은 프로젝트에 다시 기여하기 시작했다. [컬렉터 Helm 차트][helm-pr]의 템플릿 수정과 [Elasticsearch 익스포터][es-pr]의 sum temporality 지원으로, 둘 다 KubeCon NA 2026 ContribFest에서 나온 것이다. 앞으로도 빈틈이 드러날 때마다 업스트림에 수정 사항을 계속 보낼 계획이다.

[helm-pr]: https://github.com/open-telemetry/opentelemetry-helm-charts/pull/2551
[es-pr]: https://github.com/open-telemetry/opentelemetry-collector-contrib/pull/52989
[lb-exporter]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter
[tailsample-processor]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor
[spanmetrics-connector]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/connector/spanmetricsconnector
[agent-otelbin]: https://www.otelbin.io/#config=receivers%3A*N__otlp%3A*N____protocols%3A*N______grpc%3A_%7B_endpoint%3A_0.0.0.0%3A4317_%7D*N______http%3A_%7B_endpoint%3A_0.0.0.0%3A4318_%7D*Nprocessors%3A*N__memory*_limiter%3A*N____%7B_check*_interval%3A_5s%2C_limit*_percentage%3A_80%2C_spike*_limit*_percentage%3A_25_%7D*N__filter/noise%3A_*H_drop_health_/_scrape_noise_at_the_node*N____error*_mode%3A_ignore*N____traces%3A*N______span%3A*N________-_IsMatch*Cattributes%5B%22http.route%22%5D%2C_%22.***Chealth%7Cactuator%7Cmetrics*D.**%22*D*N________-_IsMatch*Cattributes%5B%22url.path%22%5D%2C*N__________%22.***Cactuator%7Cmetrics%7Cprometheus%7Cswagger%7Cfavicon*D.**%22*D*N__resource/delete%3A_*H_command_lines_can_carry_secrets*N____attributes%3A*N______-_%7B_key%3A_process.command*_line%2C_action%3A_delete_%7D*N______-_%7B_key%3A_process.command*_args%2C_action%3A_delete_%7D*N__attributes/kafka*_key%3A_*H_business_codes_from_the_Kafka_message_key*N____actions%3A*N______-_key%3A_messaging.kafka.message.key*N________pattern%3A_%5E*C%3FP%3Cfunction*_code%3E%5B%5E%7C%5D%2B*D*N________action%3A_extract*N__k8sattributes%3A*N____extract%3A*N______metadata%3A*N________%5B*N__________k8s.pod.name%2C*N__________k8s.node.name%2C*N__________k8s.namespace.name%2C*N__________k8s.deployment.name%2C*N__________container.image.name%2C*N__________container.image.tag%2C*N________%5D*N______labels%3A_*H_team_ownership_on_every_span*N________-_%7B_tag*_name%3A_dev-team%2C_key%3A_dev-team%2C_from%3A_pod_%7D*N________-_%7B_tag*_name%3A_sre-team%2C_key%3A_sre-team%2C_from%3A_pod_%7D*N__batch%3A_%7B_send*_batch*_size%3A_4096%2C_send*_batch*_max*_size%3A_32768%2C_timeout%3A_5s_%7D*Nexporters%3A*N__otlphttp/lb%3A_*H_traces_-%3E_load-balancing_tier*N____endpoint%3A_*S%7Benv%3ALB*_COLLECTOR*_ENDPOINT%7D*N____sending*_queue%3A_%7B_enabled%3A_true%2C_num*_consumers%3A_10%2C_queue*_size%3A_500000_%7D*N__otlphttp/gateway%3A_*H_metrics_-%3E_gateway_directly*N____endpoint%3A_*S%7Benv%3AGATEWAY*_COLLECTOR*_ENDPOINT%7D*N____sending*_queue%3A_%7B_enabled%3A_true%2C_num*_consumers%3A_10%2C_queue*_size%3A_500000_%7D*Nservice%3A*N__pipelines%3A*N____traces%3A*N______receivers%3A_%5Botlp%5D*N______processors%3A*N________%5B*N__________memory*_limiter%2C*N__________filter/noise%2C*N__________resource/delete%2C*N__________attributes/kafka*_key%2C*N__________k8sattributes%2C*N__________batch%2C*N________%5D*N______exporters%3A_%5Botlphttp/lb%5D*N____metrics%3A*N______receivers%3A_%5Botlp%5D*N______processors%3A_%5Bmemory*_limiter%2C_resource/delete%2C_batch%5D*N______exporters%3A_%5Botlphttp/gateway%5D
[lb-otelbin]: https://www.otelbin.io/#config=receivers%3A*N__otlp%3A*N____protocols%3A*N______grpc%3A_%7B_endpoint%3A_0.0.0.0%3A4317_%7D*N______http%3A_%7B_endpoint%3A_0.0.0.0%3A4318_%7D*Nexporters%3A*N__loadbalancing/traces%3A*N____routing*_key%3A_traceID_*H_all_spans_of_a_trace_-%3E_same_gateway_pod*N____protocol%3A*N______otlp%3A*N________tls%3A_%7B_insecure%3A_true_%7D*N________timeout%3A_15s*N________sending*_queue%3A_%7B_enabled%3A_true%2C_num*_consumers%3A_20%2C_queue*_size%3A_3000_%7D*N________retry*_on*_failure%3A*N__________%7B*N____________enabled%3A_true%2C*N____________initial*_interval%3A_5s%2C*N____________max*_interval%3A_30s%2C*N____________max*_elapsed*_time%3A_60s%2C*N__________%7D*N____resolver%3A*N______k8s%3A*N________service%3A_otel-gateway-collector-headless*N________ports%3A_%5B4317%5D*Nprocessors%3A*N__memory*_limiter%3A*N____%7B_check*_interval%3A_1s%2C_limit*_percentage%3A_85%2C_spike*_limit*_percentage%3A_25_%7D*N__batch%3A_%7B_send*_batch*_size%3A_2048%2C_send*_batch*_max*_size%3A_4096%2C_timeout%3A_5s_%7D*Nservice%3A*N__pipelines%3A*N____traces%3A*N______receivers%3A_%5Botlp%5D*N______processors%3A_%5Bmemory*_limiter%2C_batch%5D*N______exporters%3A_%5Bloadbalancing/traces%5D
[gateway-otelbin]: https://www.otelbin.io/#config=receivers%3A*N__otlp%3A*N____protocols%3A*N______grpc%3A_%7B_endpoint%3A_0.0.0.0%3A4317_%7D*N______http%3A_%7B_endpoint%3A_0.0.0.0%3A4318_%7D*Nconnectors%3A*N__forward/traces%3A_%7B%7D_*H_one_input%2C_fan-out_to_per-backend_pipelines*N__spanmetrics%3A_*H_RED_metrics_from_every_span%2C_before_sampling*N____histogram%3A*N______explicit%3A*N________%7B_buckets%3A_%5B5ms%2C_10ms%2C_50ms%2C_100ms%2C_250ms%2C_500ms%2C_1s%2C_2s%2C_5s%2C_10s%5D_%7D*N______unit%3A_s*N____dimensions%3A*N______-_%7B_name%3A_http.request.method%2C_default%3A_GET_%7D*N______-_name%3A_http.response.status*_code*N______-_name%3A_http.route*N______-_name%3A_server.address*N____exemplars%3A_%7B_enabled%3A_true_%7D*N____metrics*_flush*_interval%3A_60s*N____metrics*_expiration%3A_15m*Nprocessors%3A*N__memory*_limiter%3A*N____%7B_check*_interval%3A_5s%2C_limit*_percentage%3A_80%2C_spike*_limit*_percentage%3A_25_%7D*N__resource/drop%3A*N____%7B_attributes%3A_%5B%7B_key%3A_service.instance.id%2C_action%3A_delete_%7D%5D_%7D*N__attributes/drop%3A*N____actions%3A*N______-_%7B_key%3A_messaging.kafka.message.offset%2C_action%3A_delete_%7D*N______-_%7B_key%3A_thread.id%2C_action%3A_delete_%7D*N__tail*_sampling/inhouse%3A*N____decision*_wait%3A_15s*N____num*_traces%3A_200000*N____policies%3A*N______-_%7B*N__________name%3A_errors%2C*N__________type%3A_status*_code%2C*N__________status*_code%3A_%7B_status*_codes%3A_%5BERROR%5D_%7D%2C*N________%7D*N______-_%7B*N__________name%3A_baseline%2C*N__________type%3A_probabilistic%2C*N__________probabilistic%3A_%7B_sampling*_percentage%3A_5_%7D%2C*N________%7D*N__tail*_sampling/trace-backend%3A*N____decision*_wait%3A_15s*N____num*_traces%3A_200000*N____policies%3A*N______-_name%3A_hot-path-10pct_*H_highest-volume_mobile-path_services*N________type%3A_and*N________and%3A*N__________and*_sub*_policy%3A*N____________-_%7B*N________________name%3A_hot-path%2C*N________________type%3A_string*_attribute%2C*N________________string*_attribute%3A*N__________________%7B*N____________________key%3A_service.name%2C*N____________________values%3A_%5B%27mobile-.**%27%5D%2C*N____________________enabled*_regex*_matching%3A_true%2C*N__________________%7D%2C*N______________%7D*N____________-_%7B*N________________name%3A_ten-pct%2C*N________________type%3A_probabilistic%2C*N________________probabilistic%3A_%7B_sampling*_percentage%3A_10_%7D%2C*N______________%7D*N______-_name%3A_hot-path-errors*N________type%3A_and*N________and%3A*N__________and*_sub*_policy%3A*N____________-_%7B*N________________name%3A_hot-path%2C*N________________type%3A_string*_attribute%2C*N________________string*_attribute%3A*N__________________%7B*N____________________key%3A_service.name%2C*N____________________values%3A_%5B%27mobile-.**%27%5D%2C*N____________________enabled*_regex*_matching%3A_true%2C*N__________________%7D%2C*N______________%7D*N____________-_%7B*N________________name%3A_errors%2C*N________________type%3A_status*_code%2C*N________________status*_code%3A_%7B_status*_codes%3A_%5BERROR%5D_%7D%2C*N______________%7D*N______-_name%3A_everything-else_*H_all_other_services%2C_kept_in_full*N________type%3A_string*_attribute*N________string*_attribute%3A*N__________%7B*N____________key%3A_service.name%2C*N____________values%3A_%5B%27mobile-.**%27%5D%2C*N____________enabled*_regex*_matching%3A_true%2C*N____________invert*_match%3A_true%2C*N__________%7D*N__batch%3A_%7B_send*_batch*_size%3A_8192%2C_send*_batch*_max*_size%3A_16384%2C_timeout%3A_10s_%7D*Nexporters%3A*N__otlp/inhouse%3A*N____endpoint%3A_dns%3A///inhouse-ingest-headless.example.internal%3A4317*N____balancer*_name%3A_round*_robin_*H_client-side_gRPC_balancing_across_ingest_pods*N____tls%3A_%7B_insecure%3A_true_%7D*N__otlp/trace-backend%3A*N____endpoint%3A_trace-backend.example.internal%3A4317*N____sending*_queue%3A_%7B_enabled%3A_true%2C_num*_consumers%3A_10%2C_queue*_size%3A_500000_%7D*N____tls%3A_%7B_insecure%3A_true_%7D*N__otlphttp/metrics-backend%3A*N____metrics*_endpoint%3A_https%3A//metrics-backend.example.internal/v1/metrics*Nservice%3A*N__pipelines%3A*N____traces/in%3A*N______receivers%3A_%5Botlp%5D*N______processors%3A_%5Bmemory*_limiter%5D*N______exporters%3A_%5Bforward/traces%5D*N____traces/inhouse%3A*N______receivers%3A_%5Bforward/traces%5D*N______processors%3A*N________%5Btail*_sampling/inhouse%2C_resource/drop%2C_attributes/drop%2C_batch%5D*N______exporters%3A_%5Botlp/inhouse%5D*N____traces/trace-backend%3A*N______receivers%3A_%5Bforward/traces%5D*N______processors%3A*N________%5Btail*_sampling/trace-backend%2C_resource/drop%2C_attributes/drop%2C_batch%5D*N______exporters%3A_%5Botlp/trace-backend%5D*N____traces/spanmetrics%3A*N______receivers%3A_%5Bforward/traces%5D*N______exporters%3A_%5Bspanmetrics%5D*N____metrics/spanmetrics%3A*N______receivers%3A_%5Bspanmetrics%5D*N______processors%3A_%5Bmemory*_limiter%2C_resource/drop%2C_batch%5D*N______exporters%3A_%5Botlphttp/metrics-backend%5D*N____metrics%3A*N______receivers%3A_%5Botlp%5D*N______processors%3A_%5Bmemory*_limiter%2C_resource/drop%2C_batch%5D*N______exporters%3A_%5Botlphttp/metrics-backend%5D
