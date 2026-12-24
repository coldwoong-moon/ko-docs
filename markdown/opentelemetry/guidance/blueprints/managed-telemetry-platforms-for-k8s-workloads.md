<!-- 원문: https://opentelemetry.io/docs/guidance/blueprints/managed-telemetry-platforms-for-k8s-workloads/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 쿠버네티스 워크로드를 위한 관리형 텔레메트리 플랫폼

## 요약 {#요약}

이 청사진은 플랫폼 엔지니어링 관행을 따라 엔지니어링 팀 전반에서 오픈텔레메트리 도구와 표준을 더 쉽게 도입하려는 조직에 전략적 지침을 제공한다. 여기에는 SDK, 계측 라이브러리, 구성 패턴, 컬렉터 아키텍처를 사용하여, 중앙에서 관리하는 텔레메트리 플랫폼과 "서비스형(as-a-service)"으로 소비하도록 설계된 셀프서비스 도구를 함께 제공하는 것이 포함된다.

대상은 클라우드와 쿠버네티스 환경에서 운영하면서, 자율성이 높은 제품 팀이 소유한 워크로드 전반에 일관되고 확장 가능하며 거버넌스가 적용된 텔레메트리 플랫폼을 제공하여 다음과 같은 성과를 얻고자 하는 조직이다.

- 일관된 SDK 및 계측 구성. 모든 워크로드에서 조직 고유의 표준을 쉽게 도입하게 하여 가치 실현 시간을 단축하고 제품 팀의 인지 부하를 줄인다.
- 응집력 있는 시맨틱 컨벤션. 클라이언트 측부터 인프라까지 시그널, 애플리케이션, 도메인 사이에서 텔레메트리를 상관시킬 수 있게 하여, 수동 또는 자동 분석에 활용할 고품질 텔레메트리를 제공한다.
- 컬렉터 구성 난립의 해소. 텔레메트리 파이프라인을 통합하여 운영상의 반복 작업(toil)을 줄인다.
- 단일 장애 지점을 피하는, 모든 텔레메트리 시그널을 위한 복원력 있고 확장 가능하며 신뢰할 수 있는 수집 파이프라인.
- 중앙 집중식 텔레메트리 거버넌스와 데이터 최적화. 텔레메트리 처리에 필요한 스토리지, 네트워크 전송, 컴퓨팅 요구 사항을 최소화하여 운영 비용과 탄소 배출을 줄인다.
- 미래에도 대비된 텔레메트리 파이프라인. 기반 관측 가능성 백엔드의 변경으로부터 제품 팀을 보호하고, 애플리케이션 계측이나 수집 인프라를 최소한으로 변경하면서 데이터 마이그레이션이나 다중 벤더 전략을 실행할 수 있게 한다.

## 배경 {#배경}

조직이 클라우드 네이티브 표준과 현대적인 소프트웨어 제공 관행의 도입 속도를 높이면서, 팀이나 사업 부문이 높은 자율성을 가지고 운영하며 소프트웨어 설계부터 프로덕션 운영까지 자신의 시스템에 대한 전체 소프트웨어 개발 수명 주기(SDLC)를 책임지는 연합형 모델을 채택하는 경우가 많다.

이러한 "만든 사람이 운영한다(you build, you run it)" 모델은 제품 제공 역량을 강화하도록 설계되었지만, 의도치 않게 파편화된 서비스 관리 관행과 어수선한 관측 가능성 환경을 만들어 오픈텔레메트리와 현대적인 관측 가능성 도구의 이점을 누리지 못하게 할 수 있다. 제품 팀은 텔레메트리 계측 같은 비기능 요구 사항(NFR)보다 기능 제공을 우선시하며, 이러한 작업을 제공 목표에 대한 부담으로 여긴다.

이를 해결하기 위해 조직들은 인지 부하를 줄이고 복잡성을 추상화하는 클라우드 네이티브 플랫폼 엔지니어링 모델을 널리 채택하고 있다. 관측 가능성을 잘 선별된 내부 [플랫폼 제품][1]으로 취급함으로써, 조직은 최소한의 마찰로 맥락이 풍부한 고품질 관측 가능성을 보장하는 포장된 길(paved road), 즉 골든 패스(golden path)를 제공할 수 있다. 동시에 팀은 기본 제공 텔레메트리로는 포착할 수 없는 도메인 고유 개념을 계측하는 데 계속 집중할 수 있다.

## 일반적인 과제 {#일반적인-과제}

이러한 연합형 분산 환경에서 운영하는 조직은 일반적으로 효과적인 관측 가능성과 클라우드 네이티브 성숙도를 저해하는 일련의 뚜렷한 과제에 직면한다.

### 1. 일관되지 않은 구성과 조직 표준의 낮은 도입률 {#challenge-1}

제품 팀이 자율적으로 운영되는 환경에서는 공유 컴퓨팅 계층 위에서 운영되면서도, 개별 애플리케이션과 서비스의 관측 가능성을 구성하는 서로 다른 방식이 공존할 수 있다. 여기에는 애플리케이션용 오픈텔레메트리 SDK를 설정하는 것, 계측 패키지와 라이브러리를 구성하는 것, 의존성과 주고받는 관측 가능성 컨텍스트의 전파 방식을 결정하는 것이 포함된다.

조직은 모든 엔지니어가 따르기를 바라는 문서화된 엔지니어링 표준을 갖추고 있을 수 있지만, 구성 및 코드 수준의 변경을 포함하여 각 팀이 이러한 표준을 수동으로 구현하는 데 의존하는 경우가 많다. 팀은 이를 소프트웨어 설계 과정의 일부가 아니라 나중에 덧붙이는 일로 취급하고, 전체 분산 시스템을 총체적으로 고려하지 않은 채 특정 애플리케이션에만 초점을 맞추는 경우가 많다.

```mermaid
---
title: "Figure 1: Silos due to lack of consistent semantic conventions and context propagation."
config:
  flowchart:
    curve: basis
---
flowchart LR
  subgraph K8sNode["Kubernetes Node"]
    direction TB
    AppA["📦 App A"]:::node
    AppB["📦 App B"]:::node
    Collector["🔀 Collector"]:::node
  end

  subgraph TracesDB["🧵️Traces Backend"]
    direction LR
    TraceX[("🧵 Trace X")]:::node
    TraceY[("🧵 Trace Y")]:::node
  end

  subgraph MetricsDB["📈 Metrics Backend"]
    Metrics[("📈 Container Metrics")]:::node
  end

  User["👤 User"]:::node

  User L_User_AppA@-- Inbound request --> AppA
  AppA L_AppA_AppB@-. "Dependency<br>(broken trace context)" .-x AppB
  TracesDB L_TracesDB_MetricsDB@x-. "Broken correlation<br>(missing k8s.* attributes)" .-x MetricsDB
  AppA L_AppA_TraceX@== Spans ==> TraceX
  AppB L_AppB_TraceY@== Spans ==> TraceY
  Collector L_Collector_MetricsDB@== "Metrics<br>(k8s.pod.name=app-...)" ==> MetricsDB

  classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
  style K8sNode fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  style TracesDB fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  style MetricsDB fill:#eef2ff, stroke:#818cf8, stroke-width:2px, color:#818cf8
  linkStyle 0 stroke:#7dd3fc, fill:none, stroke-width:3px
  linkStyle 1 stroke:#fca5a5, fill:none, stroke-width:3px
  linkStyle 2 stroke:#fca5a5, fill:none, stroke-width:3px
  linkStyle 3,4,5 stroke:#a3e635, fill:none, stroke-width:3px

  L_User_AppA@{ animation: slow }
  L_AppA_AppB@{ animation: slow }
  L_TracesDB_MetricsDB@{ animation: slow }
  L_AppA_TraceX@{ animation: fast }
  L_AppB_TraceY@{ animation: fast }
  L_Collector_MetricsDB@{ animation: fast }
```

이는 다음과 같은 결과로 이어진다.

- **일관되지 않은 [시맨틱 컨벤션][2]:** 텔레메트리에 공통 [리소스][3] 속성(예: `service.version`, `k8s.cluster.name`, `example.cost.center`)이 없어 서로 다른 시그널, 애플리케이션, 시스템 계층 사이의 상관관계가 끊어지고, 자동 분석에 대한 관측 가능성 데이터의 유용성이 제한된다.
- **컨텍스트 사일로:** 모든 SDK에 일관된 [컨텍스트 전파][4] (예: W3C Trace Context)가 내장되어 있지 않으면 분산 트레이스가 서비스 경계에서 끊어져, 백엔드 성능 저하를 고객이 체감하는 비즈니스 영향과 연결할 수 없게 된다.
- **SDK 버전 파편화**: 매우 다양한 버전의 오픈텔레메트리 SDK가 프로덕션에서 실행되어 유지 관리 및 보안 문제가 생긴다.
- **높은 인지 부하:** 개발자가 새로운 서비스마다 SDK와 계측 패키지를 수동으로 구성해야 하므로 반복 작업과 잘못된 구성의 위험이 늘어난다.
- **속도 저하:** 텔레메트리 계측과 관련된 엔지니어링 표준의 변경이나 데이터 또는 프로토콜 마이그레이션 같은 기반 관측 가능성 백엔드의 변경은 모두 마찰을 일으키고, 결국 수동 구현이 기술 도입을 가로막으므로 조직의 전반적인 속도를 떨어뜨린다.

### 2. 여러 클러스터에 걸친 컬렉터 구성의 난립 {#challenge-2}

오픈텔레메트리 도입이 확대되고 조직이 수십 또는 수백 개의 쿠버네티스 클러스터에 배포하게 되면, 이러한 환경 전반에서 개별 오픈텔레메트리 컬렉터 구성을 수동으로 관리하는 것은 유지 관리 부담이 된다. 서로 다른 컬렉터 배포를 서로 다른 팀이 담당하는 조직에서는 특히 어려운 문제다.

이는 다음과 같은 결과로 이어진다.

- **구성 드리프트:** 클러스터마다 파싱 규칙, 필터링 로직, 엔드포인트 구성이 달라져 텔레메트리의 동작을 예측할 수 없게 된다.
- **관심사 분리의 부재:** 컬렉터의 여러 계층에서 수행되는 서로 다른 유형의 텔레메트리 처리가 명확히 구분되지 않아(예: 어디에서 변환하고 어디에서 샘플링할지) 데이터가 일관되지 않거나 불완전해질 수 있다.
- **수동 반복 작업:** 플랫폼 팀이 확장 가능한 솔루션을 구축하는 대신 반복적인 구성 작업과 수동 업데이트에 지나치게 많은 시간을 쓴다.
- **신뢰할 수 없는 롤아웃:** 버전 관리되고 감사 가능한 배포가 없으면, 전체 플릿에 수정 사항이나 새로운 구성을 적용하는 일이 매우 위험하고 오류가 발생하기 쉬워진다.

### 3. 관측 가능성 데이터 요구 사항에 최적화되지 않은 데이터 파이프라인 {#challenge-3}

일부 레거시 계측 모델에서는 애플리케이션이나 계측 에이전트가 텔레메트리를 텔레메트리 백엔드로 직접 내보내는 경우가 많다. 이 모델에는 애플리케이션과 백엔드 사이에서 텔레메트리를 처리하고 변환할 방법이 없어 데이터 주권이 약해진다. 백엔드가 서드파티 벤더이거나 공용 트래픽 또는 인증이 필요한 엔드포인트인 경우에는 복잡성이 더해질 수도 있다. 수천 개의 애플리케이션에 걸쳐 자격 증명을 관리하는 것은 어려울 수 있으며, 단일 익스포터와 공용 엔드포인트 사이의 산발적인 네트워크 연결 문제가 서비스 중단을 일으킬 수 있다.

반대로 데이터 파이프라인이 중앙 집중화된 환경에서는 텔레메트리 데이터에 대한 요구 사항이 다른 유형의 데이터에 대한 요구 사항과 섞이는 경우가 많다. 그 결과 컨텍스트를 인식하는 변환과 지연 시간이 짧은 처리보다는 완전성(예: 감사 로깅, 재무 데이터 보고)에 최적화된 솔루션이 만들어질 수 있다. 이로 인해 데이터가 방출된 시점부터 신뢰할 수 있는 운영을 유지하는 데 필요한 실행 가능한 인사이트를 얻기까지의 시간이 길어진다.

이는 다음과 같은 결과로 이어진다.

- **단일 장애 지점:** 수백 개의 개별 애플리케이션에서 인터넷으로 직접 송신하면 조직은 중앙 네트워크 거버넌스와 부하 분산된 내보내기를 잃게 된다.
- **지연 시간과 운영상의 가치:** 결국 오래된 관측 가능성 데이터는 관측 가능성 데이터가 없는 것과 거의 다를 바 없다. 지나치게 복잡한 로깅 파이프라인은 상당한 지연을 유발하여, 중대한 사고가 발생했을 때 실시간 운영 알림을 쓸모없게 만들 수 있다.
- **중앙 제어의 부재:** 구성이 개별 애플리케이션 깊숙이 내장되어 있으면 플랫폼 팀이 데이터의 경로를 바꾸거나, 벤더를 변경하거나, 전역 네트워크 정책을 적용하기가 쉽지 않다.

!!! note "도움이 필요함"

    이 청사진의 범위는 플랫폼 팀이 짧은 지연 시간과 효율적인 리소스 사용에 최적화된 파이프라인을 제공하면서 겪는 일반적인 과제로 정의된다. 감사 로깅이나 비즈니스 보고가 필요한 경우 같은 특정 시나리오에서는 완전성이나 내구성 보장의 균형을 맞추는 것이 매우 중요하다. 이러한 과제는 이 청사진의 범위를 벗어나며 별도의 청사진에서 다룰 수 있다. 기여에 관심이 있다면 [지침][5]을 참고한다.


### 4. 텔레메트리 거버넌스의 부재와 낮은 ROI {#challenge-4}

중앙 집중식 거버넌스와 측정 가능한 관측 가능성 표준 도입이 없으면, 자율적인 팀이 가치가 낮은 데이터를 대량으로 생성하여 신호 대 잡음비를 떨어뜨릴 수 있다. 오픈텔레메트리 시그널이 본래 목적대로 사용되지 않는 경우가 많으며, 이는 결국 플랫폼 팀이 시그널 생성을 유지 관리하기 어렵게 만든다(예: 단순히 특정 서비스의 요청 수를 계산하기 위해 며칠 또는 몇 주 분량의 개별 로그를 빠르고 정확하게 쿼리할 수 있도록 보장해야 하는 경우). 트래픽이 늘고 텔레메트리 볼륨이 증가하면, 관측 가능성을 담당하는 팀에는 전체 환경의 데이터 품질을 보장할 확장 가능한 방법이 없다.

이는 다음과 같은 결과로 이어진다.

- **책임 소재를 알 수 없는 데이터 품질 문제**: 일관된 시맨틱 컨벤션이 강제되지 않으므로, 플랫폼 팀이 텔레메트리 지출이나 데이터 품질을 특정 사업 부문이나 엔지니어링 팀과 연관 지을 수 없다.
- **비효율적인 데이터 유형:** 원시 로그나 그 밖의 시그널을 본래 목적대로 사용하지 않으면 조직은 막대한 저장 및 인덱싱 비용을 부담하게 되고, 관측 가능성 데이터에서 추출한 인사이트의 전반적인 품질도 떨어진다.
- **불필요한 비용**: 시스템을 안정적으로 운영하는 데 필요한 인사이트를 항상 개선해 주지는 않는 데이터 때문에 데이터 저장, 네트워크 송신, 특정 백엔드로의 수집과 관련된 비용이 증가한다.
- **탄소 배출**: 가치가 낮은 데이터를 처리하는 것은 친환경 소프트웨어 목표를 달성하는 데 해로울 수 있다. 여기에는 관측 가능성 데이터를 빠르게 검색하는 데 필요한 장치(예: SSD)에 들어 있는 내재 탄소에서 비롯되는 스코프 3 배출이 포함된다.
- **높은 인지 부하**: 대량의 데이터는 불필요한 비용을 초래할 뿐만 아니라 잡음을 늘려, 사용자와 에이전트가 관련 텔레메트리를 찾기 위해 품질이 낮은 데이터를 걸러 내야 하게 만들 수도 있다.

!!! note "도움이 필요함"

    멀티테넌트 환경은 엄격한 규정 준수 요구 사항(GDPR, HIPAA, PCI)과 파이프라인 계층 간 인증 및 암호화 같은 보안 문제를 다루어야 하는 경우가 많다. 이러한 과제는 이 청사진의 범위를 벗어나며 별도의 청사진에서 다룰 수 있다. 기여에 관심이 있다면 [지침][5]을 참고한다.


### 5. SDK와 데이터 파이프라인의 낮은 관측 가능성 및 운영 효율성 {#challenge-5}

프로덕션에서 오픈텔레메트리 SDK와 컬렉터를 운영할 때의 과제 중 하나는 텔레메트리 데이터의 큐잉, 재시도, 배치 처리에 적용된 기본 구성이 특정 환경에 최적이 아닌지, 그리고 언제 그런지를 파악하는 것이다. 오픈텔레메트리의 합리적인 기본값은 리소스 활용을 더 간소하게 하려는 경우나 더 높은 신뢰성 보장이 필요한 경우에는 적합하지 않을 수 있다. 이는 사용 중인 아키텍처 패턴에 따라 달라질 수 있다. 예를 들어 로컬 클러스터 엔드포인트로 내보내는 경우에는 공용 인터넷 엔드포인트로 내보내는 경우보다 버퍼링이 덜 필요할 수 있다.

이는 다음과 같은 결과로 이어진다.

- **조용한 데이터 드롭과 내보내기 실패:** 백엔드나 컬렉터로 데이터를 내보내는 데 실패하여 결국 데이터가 드롭되지만, 그 오류가 관찰되거나 알림으로 전달되지 않는다.
- **불필요한 리소스 사용:** 운영자가 SDK와 컬렉터에 리소스를 과도하게 프로비저닝하여 리소스 사용량이 늘어나고, 성능 오버헤드와 비용에 영향을 줄 수 있다.

## 일반 지침 {#일반-지침}

### 1. SDK와 계측 패키지를 위한 확장 가능한 기본 구성을 중앙 집중화한다 {#guideline-1}

**해결하는 과제**: [1](#challenge-1), [4](#challenge-4) | **구현 작업**: [1](#action-1), [2](#action-2)

관측 가능성 도구를 담당하는 팀은 [SDK][6]와 [계측 라이브러리][7]를 위한 기본적이고 즉시 사용 가능한 구성을 제공하는 일련의 리소스([작업 1](#action-1) 참고)를 유지 관리하는 것이 좋다. 목표는 쿠버네티스 클러스터에 배포된 애플리케이션이 애플리케이션 소유자의 최소한의 입력만으로(예: 많아야 어노테이션을 추가하거나 공유 내부 라이브러리를 호출하는 정도) 기본 수준의 텔레메트리를 방출하고 의존성과 컨텍스트를 주고받으며 전파하도록 하는 것이다.

플랫폼 팀은 이 기본 구성이 계속 확장 가능하도록 하여, 애플리케이션 소유자가 자신의 애플리케이션 고유의 요구 사항에 맞게 SDK(예: 버퍼 크기, 익스포터 재시도)와 계측 라이브러리의 여러 측면을 제어할 수 있게 해야 한다.

이 지침을 구현하면 조직은 다음과 같은 효과를 기대할 수 있다.

- **응집력 있는 조직 표준:** 조직 고유의 표준(예: 리소스 속성, 익스포터 엔드포인트 등)이 스택 전체에 자동으로 적용된다.
- **일관된 컨텍스트 전파:** 호환되는 전파기 구성을 사용하여 서비스 간에 Trace Context가 전파된다.
- **인지 부하 감소:** 애플리케이션 소유자는 오픈텔레메트리 SDK 설정과 관련된 구성 같은 하위 수준 구성을 신경 쓰지 않아도 된다.
- **더 쉬운 유지 관리:** 내부 도구의 버전 업그레이드를 통해 새로운 표준을 배포할 수 있으므로, 관측 가능성의 엔지니어링 표준과 모범 사례를 도입하는 데 드는 노력이 최소화된다.

### 2. 텔레메트리 생성에 대한 공동 소유권을 확립한다 {#guideline-2}

**해결하는 과제**: [4](#challenge-4), [5](#challenge-5) | **구현 작업**: [1](#action-1), [2](#action-2), [5](#action-5)

거버넌스와 자율성의 균형을 맞추기 위해, 이 청사진에서 설명하는 환경에서 활동하는 플랫폼 팀은 계측을 "시프트 레프트(shift left)"하여 애플리케이션 소유자가 자신의 애플리케이션이 방출하는 텔레메트리를 완전히 제어하고 소유하도록 하는 것을 목표로 해야 한다. [지침 1](#guideline-1)에서 언급한 기본 구성은 기술적 속성(예: 클러스터, 디플로이먼트, 파드)과 조직 정보(예: 팀, 비즈니스 도메인)를 포함하여 데이터의 출처가 보장되도록 해야 하며, 텔레메트리의 출처와 소유 팀을 아주 쉽게 식별할 수 있게 하는 것을 목표로 한다.

오픈텔레메트리 [클라이언트 설계 원칙][8]은 기본적으로 아무 동작도 하지 않는(no-op) 구현인 API와, 등록되면 해당 API의 구현을 제공하는 SDK를 명확하게 분리한다. 이를 통해 책임이 명확히 분리되고, 애플리케이션 소유자는 오픈텔레메트리 API에만 의존하면서 일반적인 방법으로는 포착할 수 없는 도메인 고유의 컨텍스트(예: 비즈니스 트랜잭션, 사용자 ID)로 텔레메트리를 보강하는 데 노력을 집중할 수 있다. 동시에 별도 작업 없이 텔레메트리를 생성하는 일은 제공된 기본 구성에 맡길 수 있다.

```mermaid
---
title: "Figure 2: Shared ownership model between platform teams and application owners."
config:
  flowchart:
    curve: basis
---
flowchart TD
    subgraph User["Application Ownership"]
        Application["Application"]:::node
        Config["⚙️<br>Config"]:::node
    end

    subgraph Platform["Platform Ownership"]
        Collector[("🔀️<br>Collector<br>Pipelines")]:::node
        BaseConfig["⚙️<br>Base Config"]:::node
    end

    subgraph Application["Application"]
        AppCode["💼<br>Biz Logic"]:::node
        ThirdParty["👽<br>3rd-Party Libs"]:::node
        subgraph OTel["OpenTelemetry"]
            InstLibs["📦<br>Instrumentation"]:::node
            OTelSDK["📦<br>OTel SDK"]:::node
            OTelAPI["📦<br>OTel API"]:::node
        end
    end

    Sink[("🗄️ Observability Backend")]:::node

    AppCode L_AppCode_API@-- Uses --> OTelAPI
    ThirdParty L_ThirdParty_API@-- Uses --> OTelAPI
    InstLibs L_InstLibs_API@-- Uses --> OTelAPI
    OTelAPI L_SDK_API@-. Implemented By .-> OTelSDK

    Config L_Config_InstLibs@-.-> InstLibs
    Config L_Config_SDK@-.-> OTelSDK
    OTelSDK L_SDK_Collector@-- Exports --> Collector
    Collector L_Collector_Sink@--> Sink
    BaseConfig L_BaseConfig_Config@-- Extended By --> Config

    classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
    style User fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style Platform fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style Application fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style OTel fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    linkStyle 0,1,2 stroke:#7dd3fc, fill:none, stroke-width:3px
    linkStyle 3,4,5,8 stroke:#fde68a, fill:none, stroke-width:3px
    linkStyle 6,7 stroke:#a3e635, fill:none, stroke-width:3px

    L_AppCode_API@{ animation: fast }
    L_ThirdParty_API@{ animation: fast }
    L_InstLibs_API@{ animation: fast }
    L_SDK_API@{ animation: slow }
    L_Config_InstLibs@{ animation: slow }
    L_Config_SDK@{ animation: slow }
    L_SDK_Collector@{ animation: fast }
    L_Collector_Sink@{ animation: fast }
    L_BaseConfig_Config@{ animation: slow }
```

이 모델은 오픈텔레메트리의 API 설계에 의존해 구현 세부 사항을 추상화한다. 단순히 구현 세부 사항을 숨기는 것 이상의 가치를 제공하지 않는 한, 여러 시그널 API를 직접 사용하는 것을 고려하고 그 주위에 추가 추상화를 구축하지 않는 것이 좋다. 필요한 경우 SDK 기능(예: [메트릭 뷰][9] 또는 [스팬 프로세서][10])을 활용하여 애플리케이션 수준에서 텔레메트리를 변환할 수 있다([지침 4](#guideline-4) 참고).

!!! note "도움이 필요함"

    [Weaver][11]는 팀이 조직 고유의 시맨틱 컨벤션 레지스트리를 관리하고 그 준수 여부를 측정하고 검증하도록 도와, 설계 단계부터 계측 품질을 보장할 수 있게 한다. Weaver에 대한 자세한 내용은 [이 블로그 게시물][12]에서 알아본다. 시맨틱 컨벤션 거버넌스는 이 청사진의 범위를 벗어나며 향후 청사진에서 다룰 수 있다. 기여에 관심이 있다면 [지침][5]을 참고한다.


궁극적으로 애플리케이션 소유자는 자신의 애플리케이션이 (수동 계측과 자동 계측 모두를 통해) 방출하는 텔레메트리 데이터의 소유자로 남아야 하며, 그 품질과 복원력에 대한 책임을 져야 한다. 여기에는 이를 지원하는 언어에서 플랫폼 팀이 자동으로 구성한 [SDK 텔레메트리][13]를 모니터링하고 알림을 설정하는 것, 그리고 애플리케이션 고유의 요구에 따라 구성을 최적화하는 것이 포함된다. 이를 위해서는 `BatchSpanProcessor`나 `PeriodicMetricReader` 같은 SDK 컴포넌트를 조정하여, 텔레메트리 볼륨에 따라 필요한 대로 버퍼 크기, 재시도 큐, 카디널리티 제한, 타임아웃을 변경해야 한다.

이 지침을 구현하면 조직은 다음과 같은 효과를 기대할 수 있다.

- **비즈니스 성과와의 상관관계:** 애플리케이션이 방출하는 텔레메트리에는 사용자 경험을 기술 컴포넌트 및 인프라와 상관시키는 데 필요한 도메인 및 비즈니스 로직 컨텍스트가 담긴다.
- **명확한 소유권과 책임:** 데이터의 출처가 보장되어, 팀이 텔레메트리 품질을 측정하고 표준이 대규모로 도입되도록 할 수 있다.
- **텔레메트리 시그널의 활용 개선:** 애플리케이션 소유자가 조직 표준의 안내를 받아 오픈텔레메트리 시그널에 익숙해질수록 오픈텔레메트리 API를 더 최적으로 사용하게 된다.
- **신뢰할 수 있는 텔레메트리 생성:** 내부 SDK 메트릭을 모니터링하면 애플리케이션이나 플랫폼 소유자가 텔레메트리 데이터의 큐잉, 재시도, 배치 처리와 관련된 측면을 최적화하는 데 필요한 정보를 얻을 수 있다.

### 3. 중앙에서 관리하는 컬렉터 게이트웨이 집합을 유지한다 {#guideline-3}

**해결하는 과제**: [2](#challenge-2), [3](#challenge-3), [4](#challenge-4) | **구현 작업**: [1](#action-1), [3](#action-3), [5](#action-5)

이러한 유형의 쿠버네티스 환경에서는 텔레메트리가 오픈텔레메트리 [컬렉터 게이트웨이][14]로 배포된 중앙 집중식 계층으로 자동 수집되도록 하는 것이 좋다. [지침 1](#guideline-1)의 일부로 제공되는 기본 구성은 텔레메트리가 OTLP를 사용하여 이 계층으로 내보내지도록 해야 한다.

```mermaid
---
title: "Figure 3: General behaviour of an OpenTelemetry Collector Gateway."
config:
  flowchart:
    curve: basis
---
flowchart LR
    subgraph App["Application"]
        SDK["📦 OTel SDK"]:::node
    end

    LB["⚖️Load Balancer"]:::node

    subgraph OTelCol["Collector Gateway"]
        direction TB
        C1["🔀 Collector 1"]:::node
        C2["🔀 Collector 2"]:::node
        C3["🔀 Collector 3"]:::node
    end

    Backend[("🗄️ Backend")]:::node

    SDK L_SDK_LB@-- "OTLP" --> LB

    LB L_LB_C1@--> C1
    LB L_LB_C2@--> C2
    LB L_LB_C3@--> C3

    C1 L_C1_Backend@--> Backend
    C2 L_C2_Backend@--> Backend
    C3 L_C3_Backend@--> Backend

    classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
    style App fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style OTelCol fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    linkStyle 0,1,2,3,4,5,6 stroke:#a3e635, fill:none, stroke-width:3px

    L_SDK_LB@{ animation: fast }
    L_LB_C1@{ animation: fast }
    L_LB_C2@{ animation: fast }
    L_LB_C3@{ animation: fast }
    L_C1_Backend@{ animation: fast }
    L_C2_Backend@{ animation: fast }
    L_C3_Backend@{ animation: fast }
```

멀티테넌트 환경에서는 다양한 시나리오를 수용하기 위해 여러 컬렉터 게이트웨이를 연결해야 할 수도 있다. 예를 들어 클러스터마다 로컬 게이트웨이가 있고 테일 샘플링을 위한 전역 게이트웨이가 있는 다중 클러스터 설정([지침 4](#guideline-4) 참고)이나, 고도로 연합된 환경에서 독립적인 팀이 관리하는 네임스페이스 범위 게이트웨이가 클러스터 전체 게이트웨이로 데이터를 공급하는 설정이 있다.

이상적으로는 기본 SDK 구성이 애플리케이션 환경에서 사용할 수 있는 정보(예: 지역성 기반 트래픽 라우팅, 환경 이름에 따라 조건부로 서버 주소를 변경하는 것 등)에 따라 최적의 컬렉터 엔드포인트와 필요한 자격 증명을 자동으로 선택해야 한다.

마지막으로, 조직 고유의 조건에 따라 서로 다른 오픈텔레메트리 시그널에 서로 다른 비기능 요구 사항을 부여할 수 있다. 예를 들어 메트릭은 텔레메트리 볼륨이 안정적이고 중요한 알림에 사용되므로 스팬보다 더 높은 신뢰성 요구 사항을 부여하여, 메트릭에 영향을 주기 전에 스팬의 데이터를 먼저 드롭하도록 할 수 있다. 이러한 조건을 수용하기 위해 플랫폼 팀은 다음을 포함한 여러 옵션을 고려할 수 있다.

- **시그널별로 격리된 게이트웨이:** 로그, 메트릭, 스팬에 대해 별도의 게이트웨이를 배포한다. 격리된 배포는 시그널별 컴퓨팅 리소스 할당과 용량 계획을 단순하게 하지만, 공유 프로세서 구성을 게이트웨이마다 중복해야 한다. 이는 Kapitan, Kustomize 같은 외부 템플릿 도구로 관리하거나, 서로 재정의하는 여러 구성 [위치][61]를 사용하여 관리할 수 있다. 하지만 유지 관리를 위한 반복 작업이 늘어날 수 있다.
- **단일 게이트웨이의 여러 메모리 리미터:** 시그널별로 임계값이 다른 별도의 [memory_limiter][15] 구성을 정의한다. 이 방식은 `memory_limiter` 앞에 있는 OTLP 리시버가 텔레메트리가 거부될 때 OTLP 클라이언트(예: SDK 또는 다른 컬렉터)에 재시도 가능한 오류 코드를 반환하여 필요에 따라 백프레셔를 적용하는 것에 의존한다. 그러면 우선순위가 낮은 파이프라인에 더 낮은 메모리 리미터 임계값을 구성하여 백프레셔를 더 일찍 적용하고, 우선순위가 높은 파이프라인을 위한 메모리 여유 공간을 남겨 둘 수 있다.

플랫폼 엔지니어는 [컬렉터 내부 텔레메트리][16]를 활용하여 파이프라인이 수집하고 처리하고 내보내는 데이터의 신뢰성을 보장하고, 그에 따라 구성을 최적화해야 한다. 여기에는 `memory_limiter` 같은 컴포넌트나 `sending_queue`, `retry_on_failure` 같은 OTLP 옵션을 구성하는 것이 포함된다. 또한 이러한 메트릭을 사용하여 컬렉터 게이트웨이의 기본 CPU 기반 자동 확장을 피하고, 파이프라인 큐 깊이나 메모리 소비량을 기준으로 플릿을 확장하여 갑작스러운 텔레메트리 급증을 처리해야 한다.

이 지침을 구현하면 조직은 다음과 같은 효과를 기대할 수 있다.

- **관측 가능성 데이터 요구 사항에 최적화된 파이프라인:** OTLP 익스포터 및 리시버 구성을 부하 분산되고 신뢰할 수 있는 컬렉터 파이프라인과 결합하여, 팀이 시그널별로 신뢰성 요구 사항을 충족할 수 있다.
- **컴퓨팅 리소스의 효율적인 사용:** 이기종 멀티테넌트 환경에서는 수평으로 확장되는 중앙 집중식 게이트웨이가 노드별 데몬셋이나 파드별 사이드카보다 컴퓨팅 리소스를 더 효율적으로 활용한다. 데몬셋은 일반적으로 다양한 노드 크기(즉, 단일 노드가 애플리케이션 파드 4개를 서비스할 수도 있고 40개를 서비스할 수도 있음)와 시간에 따라 변동하는 파드별 텔레메트리 볼륨을 처리하기 위해 과도하게 프로비저닝해야 한다. 팀이 작은 노드에 워크로드를 스케줄링하는 데 어려움을 겪는 경우가 많으므로 노드별 점유량을 작게 유지하는 것이 중요하다. 중앙 게이트웨이 계층은 전체 텔레메트리 볼륨에 맞춘 크기로 독립적으로 확장된다.
- **통합된 컬렉터 구성:** [작업 3](#action-3)에서 설명하듯이, 이 모델을 사용하면 여러 계층에 걸쳐 컬렉터 구성을 통합하여 배포할 수 있어 유지 관리를 위한 반복 작업이 최소화되고 변경 실패의 위험이 줄어든다.

### 4. 여러 계층에서 텔레메트리를 효율적으로 집계, 처리, 샘플링한다 {#guideline-4}

**해결하는 과제**: [3](#challenge-3), [4](#challenge-4) | **구현 작업**: [2](#action-2), [4](#action-4)

애플리케이션 수준에서 오픈텔레메트리 클라이언트 설계는 계측 API와 그 SDK 구현을 분리한다. 이를 통해 계측 작성자(애플리케이션이나 라이브러리 소유자 포함)는 측정값이나 스팬, 로그가 메모리에서 어떻게 집계되고 처리되어 최종적으로 내보내질지 정의하지 않고도 API를 사용해 [측정값을 기록][17]하거나, [스팬을 생성][18]하거나, [로그 레코드를 방출][19]할 수 있다. 이 결정은 SDK 설정의 일부로 [미터][20], [트레이서][21], [로거][22] 프로바이더가 생성되는 시점으로 미룰 수 있다. 이러한 측면의 구성은 공동으로 담당해야 한다. 플랫폼 팀이 기본 구성 계층을 제공하고, 애플리케이션 소유자가 자신의 특정 사용 사례에 맞게 그 구성을 확장한다.

분산 시스템 수준에서는 여러 [트레이스 샘플링][23] 기법을 사용하여 가장 가치 있는 트레이스를 일관된 방식으로 효율적으로 저장할 수 있다. 이러한 기법에 대한 소개는 [부록 1](#appendix-1)을 참고한다.

트레이스 샘플링을 구현할 때는 시맨틱 컨벤션을 일관되게 사용하는 것이 매우 중요해진다. 메트릭은 [Exemplar][27]를 사용하여 특정 작업의 세밀한 트레이스 스팬과 상관관계를 맺으면서 텔레메트리에 대한 완전한(그러나 집계된) 뷰를 제공하며, 이는 다시 로그와 그 밖의 텔레메트리 시그널(예: 프로파일)로 연결될 수 있다. 표준 시맨틱 컨벤션과 일관된 *리소스* 속성을 사용하면 이러한 시그널 간의 상관관계도 강화되어, 운영자가 장기적으로 집계된 메트릭 스트림에서 매우 세밀하고 맥락이 풍부한 트레이스로 "확대해 들어갈" 수 있다.

다음 다이어그램은 테일 샘플링을 사용하는 다중 클러스터 시나리오에서 집계, 처리, 샘플링을 구성할 수 있는 여러 계층을 요약하여 보여 준다.

```mermaid
---
title: "Figure 4: Multi-tenant architecture with Trace ID based global load balancing and tail sampling."
config:
  flowchart:
    curve: basis
---
flowchart LR
    subgraph LocalA["Local Gateway"]
        direction LR
        LA1["🔀 Collector"]:::node ~~~ LA2["🔀 Collector"]:::node
    end
    subgraph ClusterA["Cluster A"]
        direction TB
        AppA["📦 OTel SDK"]:::node
        LocalA
    end

    subgraph LocalB["Local Gateway"]
        direction LR
        LB1["🔀 Collector"]:::node ~~~ LB2["🔀 Collector"]:::node
    end

    subgraph ClusterB["Cluster B"]
        direction TB
        AppB["📦 OTel SDK"]:::node
        LocalB
    end

    subgraph LB_Layer["Load Balancing Layer"]
        direction TD
        GLB1["🔀 Collector"]:::node ~~~ GLB2["🔀 Collector"]:::node ~~~ GLB3["🔀 Collector"]:::node
    end

    subgraph SamplingLayer["Tail Sampling Layer"]
        direction TD
        TS1["🔀 Collector"]:::node ~~~ TS2["🔀 Collector"]:::node ~~~ TS3["🔀 Collector"]:::node
    end

    subgraph GlobalTier["Unified Global Gateway"]
        direction LR
        LB_Layer
        SamplingLayer
    end

    ObsBackend[("🗄️ Observability Backend")]:::node

    AppA L_AppA_LocalA@-- OTLP --> LocalA
    AppB L_AppB_LocalB@-- OTLP --> LocalB

    LocalA L_LocalA_LBLayer@-- "OTLP (spans)" --> LB_Layer
    LocalB L_LocalB_LBLayer@-- "OTLP (spans)" --> LB_Layer
    LB_Layer L_LBLayer_Sampling@-- "Route by<br>Trace ID" --> SamplingLayer

    LocalA L_LocalA_Backend@-- "OTLP (metrics & logs)" --> ObsBackend
    LocalB L_LocalB_Backend@-- "OTLP (metrics & logs)" --> ObsBackend
    SamplingLayer L_Sampling_Backend@-- "OTLP (sampled spans)" --> ObsBackend

    AppB -.- n1["Head sampling, aggregation, limits, etc."]:::note
    LocalA -.- n2["Redaction, enrichment, OTTL, governance, etc."]:::note
    SamplingLayer -.- n4["Sample traces, post-processing"]:::note

    classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
    classDef note fill:#f9fafb, stroke:#c7d2fe, stroke-width:1px, color:#9ca3af
    style ClusterA fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style ClusterB fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style LocalA fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style LocalB fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style GlobalTier fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style LB_Layer fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style SamplingLayer fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    linkStyle 6,7 stroke:#7dd3fc, fill:none, stroke-width:3px
    linkStyle 8,9,10,13 stroke:#a3e635, fill:none, stroke-width:3px
    linkStyle 11,12 stroke:#fde68a, fill:none, stroke-width:3px
    linkStyle 14,15,16 stroke:#c7d2fe, fill:none, stroke-width:1px

    L_AppA_LocalA@{ animation: fast }
    L_AppB_LocalB@{ animation: fast }
    L_LocalA_LBLayer@{ animation: fast }
    L_LocalB_LBLayer@{ animation: fast }
    L_LBLayer_Sampling@{ animation: fast }
    L_LocalA_Backend@{ animation: fast }
    L_LocalB_Backend@{ animation: fast }
    L_Sampling_Backend@{ animation: fast }
```

일반적으로 텔레메트리 처리는 컴퓨팅 및 전송 비용을 피하기 위해 가능한 한 애플리케이션 계층에 가까운 곳에서 수행해야 한다. 하지만 유지 관리를 용이하게 하거나, 표준을 강제하거나, [OTTL][28]로 고급 필터링/변환을 수행하거나, 민감한 정보가 특정 백엔드에 절대 도달하지 않도록 [수정(redaction)][31] 규칙으로 파이프라인을 보호하는 것과 같은 특정 상황에서는 처리 결정을 다른 컬렉터 계층으로 미루는 것이 바람직할 수 있다.

지능적인 샘플링, 여러 계층에서의 메트릭 집계, 잡음이 많은 텔레메트리를 줄이는 중앙의 변환/필터 프로세서를 결합함으로써, 이 아키텍처는 엔지니어링 팀을 위한 운영 가시성을 유지하면서 전송 및 컴퓨팅 비용을 줄일 수 있다.

이 지침을 구현하면 조직은 다음과 같은 효과를 기대할 수 있다.

- **효율적인 텔레메트리 볼륨:** 오픈텔레메트리 시그널, 샘플링, 집계를 최적으로 사용하면 조직이 높은 세밀도, 비용, 관측 가능성 요구 사항 사이에서 균형을 맞출 수 있는 텔레메트리 볼륨을 얻을 수 있다.
- **컴퓨팅 리소스의 효율적인 사용:** 데이터 처리를 여러 수준에 배치하면 초기 단계에서 집계하거나 필터링할 수 있는 데이터와 관련된 데이터 전송 및 컴퓨팅 리소스가 제한된다.
- **중앙 거버넌스와 가드레일:** 플랫폼 팀이 데이터 방출을 제어하는 중앙 지점을 갖게 되어, 조직 표준을 따르지 않거나 데이터 볼륨 제한을 지키지 않는 텔레메트리를 필터링, 변환, 수정하거나 완전히 차단할 수 있고, 원하지 않는 데이터가 백엔드로 방출되지 않도록 조직을 보호할 수 있다.

## 구현 {#구현}

### 1. 애플리케이션 수준 구성에 오픈텔레메트리 오퍼레이터 또는 내부 공유 패키지를 사용한다 {#action-1}

**구현하는 지침:** [1](#guideline-1)

대상 환경이 지원되는 [쿠버네티스 버전][32]과 [계측 대상 언어][33]에 해당한다면, [자동 계측][35]에 [쿠버네티스용 오픈텔레메트리 오퍼레이터][34]를 우선적으로 사용하는 것이 좋다. 여기에는 다음 작업이 포함된다.

- 오픈텔레메트리 오퍼레이터를 설치한다.
- SDK와 계측을 구성하기 위한 관련 `Instrumentation` CR을 생성한다.
- 개별 파드 또는 네임스페이스에 어노테이션을 추가한다(네임스페이스의 모든 파드를 계측하려는 경우).

오픈텔레메트리 오퍼레이터를 배포할 수 없거나 호환되지 않는다면, 애플리케이션 소유자가 오픈텔레메트리 SDK와 계측 라이브러리를 쉽게 구성할 수 있도록 빌드 시점 리소스를 제공하는 것이 좋다. 이는 다음 두 가지 주요 모델에 따라 구현할 수 있다.

- [제로 코드 계측][36]이 지원되는 언어의 경우, 계측 에이전트/라이브러리를 다운로드하고, 기본 구성을 제공하고, 결과 컨테이너 이미지의 기본 `CMD`가 이러한 설정을 활용하도록 구성하는 기본 컨테이너 이미지를 제공하는 것이 좋다.
- 제로 코드 계측이 지원되지 않는 언어의 경우, 오픈텔레메트리 SDK와 계측 라이브러리를 프로그래밍 방식으로 구성하는 일을 처리하고, 해당 라이브러리의 사용자가 필요에 따라 이 구성을 확장할 수 있는 훅을 제공하는 공유 [언어별 라이브러리][37]를 제공하는 것이 좋다.

오퍼레이터를 사용하지 않는 이 모델에서는 애플리케이션 소유자가 자신의 코드베이스에서 이러한 기본 컨테이너 이미지나 공유 라이브러리를 사용할 책임을 진다. 처음에는 자동으로 연결되는 계측보다 더 많은 노력이 필요할 수 있지만, 플랫폼 팀은 이를 통해 애플리케이션 소유자가 코드를 추가로 변경하지 않아도 내부 라이브러리의 마이너 버전 업그레이드로 단계적 업그레이드나 구성 변경을 관리할 수 있다.

기본 컨테이너 이미지나 내부 라이브러리에서 중앙 집중식 구성을 관리할 때, 그리고 언어가 지원하는 경우에는 [선언적 구성][38]의 사용을 표준으로 삼는 것이 좋다. 현재 모든 언어가 완전히 지원하는 것은 아니지만, 이 YAML 기반 구성 모델은 SDK와 계측 구성에 일관성을 제공한다.

### 2. 확장 가능한 기본 애플리케이션 수준 구성에 조직 표준을 포함한다 {#action-2}

**구현하는 지침:** [1](#guideline-1), [2](#guideline-2), [4](#guideline-4)

[작업 1](#action-1)의 일부로 구성을 어떻게 전달하든 관계없이, 플랫폼 팀은 제공 항목의 일부로 다음과 같은 최소 기본 구성을 포함하는 것이 좋다.

- **익스포터:** 최적의 컬렉터(예: 같은 클러스터의 로컬 게이트웨이)로 내보내도록 구성된 OTLP HTTP/protobuf(기본값) 또는 OTLP gRPC. 표준 쿠버네티스 서비스와 함께 OTLP gRPC를 사용할 때의 부작용에 대한 자세한 내용은 [부록 2](#appendix-2)와 [작업 3](#action-3)을 참고한다.
    - **참고:** 백엔드/SaaS 엔드포인트나 API 키는 컬렉터 게이트웨이에서 처리하는 것이 좋으므로 애플리케이션 수준 구성에 포함하지 않아야 한다.
- **전파기:** 분산 트레이스가 서비스 경계에서 끊어지지 않도록 하는 W3C Trace Context(`tracecontext`). 필요한 경우 레거시 형식을 보조 옵션으로 포함한다(Propagators API는 구성된 순서대로 우선순위를 둔다).
- **리소스 탐지기:** 수동 입력 없이 일관성을 확보하기 위한, 기반 인프라(예: 클라우드 제공자, 쿠버네티스, OS, 컨테이너)의 자동 탐지기.
- **계측 라이브러리**: 최소한의 계측 라이브러리 집합이 기본적으로 구성되도록 한다. 자동 계측을 사용하는 경우 플랫폼 팀은 기본적으로 모든 계측 라이브러리를 활성화하지 말고, 클라이언트 및 서버 계측(예: gRPC, HTTP, 메시징, 데이터베이스)을 우선시하여 환경에 가장 중요한 라이브러리를 신중하게 선택해야 한다.
- **프로세서, 리더, 뷰**: 사용 중인 백엔드에 특화된 설정(예: 집계 시간성, 내보내기 간격, 속성 제한) 또는 조직 전체 표준(예: 스팬/메트릭 속성).
    - **참고:** 언어 구현에 따라 OTLP 익스포터는 HTTP `429`, `503` 또는 선택적 `RetryInfo`가 있는 gRPC `UNAVAILABLE` 같은 재시도 가능한 오류를 받으면 재시도할 수 있다. 하지만 이러한 익스포터는 전송 큐 측면에서 컬렉터와 같은 기능을 갖추고 있지 않으며, 성공하지 못하면 데이터 배치를 드롭한다. 플랫폼 팀은 이러한 버퍼 크기에 대한 합리적인 기본값을 관리하고, 텔레메트리를 가능한 한 빠르고 안정적으로 애플리케이션 프로세스 밖으로 옮기기 위해 로컬 컬렉터(예: 클러스터 로컬 게이트웨이)로 내보내는 것을 우선시해야 한다. 애플리케이션 소유자는 사용할 수 있는 경우 [SDK 텔레메트리][13]를 모니터링하고 그에 따라 대응해야 한다.

- **조직 고유의 리소스 속성:** 라우팅, 청구, 소유권에 매우 중요한 표준 규칙. 최소한 다음을 포함하는 것이 좋다.
    - `service.name`. 기존 환경 변수나 CI/CD 도구를 통해 주입된 레이블에서 추출하는 것이 이상적이다.
    - `service.version`. 블루/그린 배포나 점진적 롤아웃 중에 텔레메트리의 출처를 식별한다.
    - `service.namespace` 또는 `service.owner`. 리소스 소유권을 나타낸다.
    - `deployment.environment.name`(예: `production`, `staging`).
    - 애플리케이션 배포 템플릿 전반에서 표준화된 쿠버네티스 [Downward API][39] (즉, `valueFrom.fieldRef.fieldPath`)를 통해 환경 변수로 주입되는 그 밖의 속성.

플랫폼 팀은 애플리케이션 소유자가 이 기본 구성을 재정의하고 확장할 수 있는 방법을 반드시 제공해야 한다. 이를 위한 메커니즘은 OTel 구성을 제공하기 위해 [작업 1](#action-1)에서 정한 방법에 따라 달라진다. 가능한 옵션은 [부록 3](#appendix-3)에 문서화되어 있다.

### 3. 오픈텔레메트리 오퍼레이터 또는 Helm 차트를 사용하여 컬렉터 게이트웨이를 배포한다 {#action-3}

**구현하는 지침:** [3](#guideline-3)

중앙 집중식 게이트웨이 계층을 배포하려면 플랫폼 팀은 [오픈텔레메트리 오퍼레이터][34]나 공식 [오픈텔레메트리 Helm 차트][44] 중 하나를 표준으로 삼아야 한다. 둘 다 GitOps 워크플로를 지원하지만, 엔터프라이즈 워크로드에는 특정한 아키텍처 고려 사항이 필요하다.

- **오픈텔레메트리 오퍼레이터**: 애플리케이션 자동 계측([작업 1](#action-1))에 이미 오퍼레이터를 사용하고 있다면 이상적이다. `OpenTelemetryCollector` CR을 생성하고 (요구 사항에 따라) `mode: deployment` 또는 `mode: statefulset`을 설정하여 게이트웨이를 배포할 수 있다. 오퍼레이터는 쿠버네티스 보일러플레이트의 상당 부분을 추상화한다. 자동 확장을 활성화하는 방법에 대한 추가 지침은 오퍼레이터 [문서][45]를 참고한다.
- **공식 Helm 차트**: 인프라 팀이 CRD에 의존하지 않고 네이티브 쿠버네티스 매니페스트(예: 특정 `Ingress` 구성, `PodDisruptionBudgets`, 복잡한 어피니티 규칙)를 세밀하게 제어하기를 선호하는 경우 더 나은 옵션이다.

어떤 배포 도구를 선택하든 게이트웨이 계층은 매우 중요한 지점이므로, 소유자는 처음부터 복원력이 구성되도록 해야 한다.

- **[memory_limiter][15] 구성**: 모든 컬렉터 파이프라인의 첫 번째 프로세서로 구성하면, 메모리 사용량이 구성된 임계값에 도달했을 때 컬렉터가 데이터를 드롭하거나 백프레셔를 적용하도록 강제하여 대규모 텔레메트리 급증 시 메모리 부족(OOM)으로 인한 크래시를 방지한다. [지침 3](#guideline-3)에서 언급했듯이 시그널별로 서로 다른 `memory_limiter` 프로세서가 필요할 수 있다.
- **[otlp][46] 또는 [otlp_http][47] 익스포터 구성:** 큐와 재시도가 신뢰성과 리소스 소비 사이의 기대치에 맞게 조정되어, 데이터를 드롭하기 전에 일시적인 백엔드 장애를 처리하도록 한다. 특히 효율적인 네트워크 전송과 백프레셔 전파를 가능하게 하는 `batch`, 그리고 큐(영구 또는 메모리 내)가 가득 찼을 때 컬렉터가 데이터를 드롭할지 공간이 생길 때까지 기다릴지를 제어하는 `block_on_overflow` 같은 `sending_queue` 옵션을 고려한다.
- **[file_storage][48] 확장 고려**: 관측 가능성 백엔드의 서비스 중단이 길어질 때 데이터를 드롭하는 문제가 비즈니스 운영에 매우 중요하다면, [file_storage][48] 확장을 사용하여 OTLP 익스포터에 `sending_queue.storage`를 구성하는 것을 고려한다. 이 확장을 구성하면 백엔드를 사용할 수 없거나 백엔드가 내보내기의 속도를 제한하는 경우 컬렉터가 데이터를 디스크에 버퍼링하고 자동으로 재시도하여 데이터 손실을 방지한다. `file_storage` 확장 배포에 대한 참고 사항은 [부록 4](#appendix-4)를 참고한다.
- **gRPC 부하 분산**: OTLP/gRPC는 매우 효율적일 수 있지만, 표준 쿠버네티스 서비스 라우팅은 이를 비효율적으로 만들 수 있다. gRPC 부하 분산을 구현하려면 [부록 2](#appendix-2)를 참고하거나, OTLP/HTTP(대부분의 SDK에서 기본값)를 고려한다.
- **메모리와 내부 텔레메트리를 기준으로 확장:** 쿠버네티스 Horizontal Pod Autoscaler(HPA)를 사용자 정의 메트릭과 함께 활용한다([작업 5](#action-5) 참고). 메모리 사용률, 활성 연결 또는 파이프라인 큐 깊이를 기준으로 게이트웨이 레플리카를 확장하도록 클러스터를 구성한다.
- **코드형 구성(Configuration as code)**: Helm 값이나 오퍼레이터 CR을 중앙 Git 저장소에 저장하고 ArgoCD나 Flux 같은 도구를 사용하여 배포한다. 이는 감사 추적을 제공하고 단계적 롤아웃과 즉각적인 롤백을 가능하게 한다.

### 4. 효율적인 텔레메트리 볼륨을 위해 컬렉터 프로세서를 구성한다 {#action-4}

**구현하는 지침:** [4](#guideline-4)

인프라 컨텍스트로 텔레메트리를 보강하고, 가치가 낮은 텔레메트리 데이터의 전송 및 수집 비용을 줄이고, 데이터가 회사 네트워크를 떠나기 전에 규정 준수를 강제하기 위해, 플랫폼 팀은 컬렉터 게이트웨이의 파이프라인이 다음 처리 단계를 (순서대로) 실행하도록 구성하는 것을 고려해야 한다.

- [**k8s_attributes**][49] **프로세서:** 일부 쿠버네티스 리소스 세부 정보(파드 ID나 네임스페이스 이름 등)는 애플리케이션 수준에서 추가할 수 있지만([작업 2](#action-2) 참고), 플랫폼 팀은 관리되지 않는 워크로드에 대해서도 반드시 100% 준수를 보장해야 한다. 여기에는 Downward API를 통해 사용할 수 없는 필드가 포함된다. 들어오는 연결의 파드 IP를 기준으로 `k8s.deployment.name`, `k8s.statefulset.name` 등의 속성을 추출하고 추가하도록 이 프로세서를 구성한다. `k8s_attributes` 프로세서를 사용할 때 고려할 세부 사항은 [부록 5](#appendix-5)를 참고한다.
- **데이터를 필터링하고 변환하는 프로세서:** 컬렉터로 전송하기 전에 SDK 수준에서 이러한 설정을 적용할 수 없었던 애플리케이션에 대한 대비책으로, [attributes][50], [filter][51], [redaction][31], [resource][52], [transform][53] 같은 프로세서를 사용하여 다음을 위한 규칙을 정의한다.
    - 일상적인 엔드포인트(`/health`, `/metrics`, `/ready`)에 대한 단일 스팬 트레이스와 액세스 로그, 또는 조치할 수 없는 디버그 로그(`level=DEBUG` 또는 `level=TRACE`)를 드롭한다.
    - CI/CD 파이프라인에 이미 있는 속성이라서 쿠버네티스 환경에서는 유용성이 떨어질 수 있는, 잡음이 많은 특정 속성(예: `process.command_line`)을 제거한다.
    - 가치가 낮고 잡음이 많은 텔레메트리를 제거하는 그 밖의 모든 처리를 수행한다.
- [**tail_sampling**][25] **프로세서:** 엄격한 보존 정책을 정의한다. 예를 들어 오류가 포함되거나 지연 시간 임계값을 초과하는 트레이스는 100% 유지하고, 정상적인 소요 시간으로 성공한 요청은 작은 기준 비율(예: 5%)만 유지한다. [지침 4](#guideline-4)에 문서화된 대로 여기에는 두 계층의 컬렉터가 필요하며, 첫 번째 계층에서 [load_balancing][26] 익스포터를 사용하여 트레이스 ID를 기준으로 트레이스를 두 번째 계층으로 라우팅한다. 부하 분산 내보내기에 대한 자세한 내용은 [문서][26]를 참고한다.

이 목록이 전부는 아니며, 오픈텔레메트리 컬렉터에는 조직이 텔레메트리 데이터에서 더 많은 가치를 끌어낼 수 있게 하는 많은 [프로세서][54]와 [커넥터][55]가 있다.

### 5. SDK와 컬렉터를 모니터링하여 신뢰성 요구 사항을 보장한다 {#action-5}

**구현하는 지침:** [2](#guideline-2), [3](#guideline-3)

오픈텔레메트리 SDK와 컬렉터는 작동 중인 컴포넌트의 내부 상태를 설명하는 표준 텔레메트리를 내보낸다. 애플리케이션 소유자와 플랫폼 팀은 이러한 텔레메트리가 안정적으로 생성되고, 모니터링되고, 필요에 따라 조치되도록 해야 한다.

텔레메트리가 애플리케이션 프로세스를 떠나기도 전에 발생하는 데이터 손실(예: SDK의 내부 큐가 가득 찬 경우)을 식별하고 모니터링하려면 다음을 권장한다.

- 언어 생태계에서 지원하는 경우(예: Java는 `opentelemetry-sdk` 계측 라이브러리, Go는 `sdk/metric` 패키지) SDK 자체 메트릭을 활성화하여 내부 큐 용량, 드롭된 스팬, 익스포터 지연 시간을 노출한다. [오픈텔레메트리 SDK 시맨틱 컨벤션][56]은 SDK가 생성할 텔레메트리를 정의하지만, 지원 여부는 언어에 따라 다르다.
- 내부 텔레메트리에 대한 네이티브 SDK 메트릭 지원이 없는 언어도 다른 방식으로 내부 진단을 지원할 수 있다(예: .NET의 `EventSource`, Java의 `java.util.logging`, Node.js의 `diag`). 사용자는 자신의 특정 요구와 상세 수준에 맞게 구성하기 위해 해당 구현을 참고해야 한다.

집계 및 처리 계층의 상태를 모니터링하려면 플랫폼 팀이 반드시 [컬렉터 내부 텔레메트리][16]를 적극적으로 수집하고 알림을 설정해야 한다. 다음 단계를 따르는 것이 좋다.

- **OTLP를 통해 내부 텔레메트리 내보내기:** 회사 전체 표준에 따라 OTLP를 통해 관측 가능성 백엔드로 내부 메트릭을 방출하도록 `service.telemetry` 블록을 구성한다. 이러한 메트릭은 모니터링뿐만 아니라 자동 확장 결정을 위한 데이터 소스로도 사용해야 한다([작업 3](#action-3) 참고). 이 OTLP 구성은 컬렉터 파이프라인에 구성된 OTLP 익스포터와는 별개라는 점에 유의한다.
- **모니터링 및 문제 해결:** 컬렉터 문서의 [모니터링][16] 및 [문제 해결][57] 섹션에 있는 조언을 따르고, 개별 레플리카가 데이터를 드롭하기 전에 리소스 고갈과 수신/내보내기 실패를 감지하는 데 필요한 우선순위가 높은 알림을 만든다.

## 참조 구현 {#reference-implementations}

- [Adobe: 대규모 환경에서의 단순성을 위해 설계된 오픈텔레메트리 파이프라인][58]
- [Mastodon: 소규모 팀으로 프로덕션에서 오픈텔레메트리 컬렉터 운영하기][59]
- [Skyscanner: 24개 프로덕션 클러스터에 걸쳐 오픈텔레메트리 컬렉터 관리하기][60]

## 부록 {#appendix}

### 1. 분산 트레이스 샘플링 기법 {#appendix-1}

아주 개략적으로 보면 샘플링은 주로 두 개의 뚜렷한 계층에서 구성할 수 있다.

- **SDK:** SDK 수준에서 구성된 헤드 샘플링은 샘플링되지 않은 트레이스가 해당 애플리케이션에서 아예 기록되거나 내보내지지 않으므로 컴퓨팅 리소스를 효율적으로 사용한다. 하지만 샘플링 결정을 스팬 생성 시점에 내려야 하므로 일반적으로 확률적 샘플링이 되며, 중요한 트레이스(예: 오류가 포함된 트레이스)를 놓칠 수 있다.
- **컬렉터**: 컬렉터는 두 가지 주요 샘플링 기법을 지원한다.
    - [*확률적*][24] *샘플링:* 모든 컬렉터 계층에서 구성할 수 있으며, 같은 트레이스에 같은 알고리즘과 시드를 사용하는 한 컬렉터 간의 조율이 필요하지 않다.
    - [*테일*][25] *샘플링:* 결정을 내리기 전에 단일 컬렉터 레플리카가 특정 트레이스의 모든 스팬을 반드시 메모리에 저장해야 한다. 프로덕션 환경에서는 단일 레플리카 배포가 권장되지 않으므로, 이 모델에는 일반적으로 트레이스 ID에 따라 스팬을 [부하 분산][26]하는 컬렉터 계층 하나와 샘플링을 수행하는 또 다른 계층이 필요하다.

테일 샘플링은 운영하고 유지 관리하는 데 더 많은 리소스가 필요하다. 하지만 샘플링 정책을 더 풍부하게 정의하는 방법을 제공하므로, 조직이 서비스 운영에 매우 중요한 트레이스만 효율적으로 저장할 수 있다. 예를 들어 소요 시간이 특정 임계값보다 긴 트레이스나, 트레이스의 스팬 중 하나라도 오류가 포함된 트레이스가 이에 해당한다.

!!! note "도움이 필요함"

    분산 트레이스 샘플링은 모든 계층에 걸쳐 샘플링 아키텍처를 설계하는 일로, 그 자체로 복잡한 주제다. 이러한 과제는 이 청사진의 범위를 벗어나며 별도의 청사진에서 다룰 수 있다. 기여에 관심이 있다면 [지침][5]을 참고한다.


### 2. gRPC 부하 분산 {#appendix-2}

gRPC는 HTTP/2에 의존하며, 수명이 긴 단일 TCP 연결에 많은 요청을 다중화한다. 표준 쿠버네티스 서비스는 `kube-proxy`를 사용하여 4계층(TCP)에서 작동하므로, 개별 *요청*이 아니라 *연결*을 분산한다. SDK나 로컬 컬렉터 또는 애플리케이션이 표준 쿠버네티스 서비스를 통해 게이트웨이에 연결하면 하나의 TCP 연결을 설정하고 이를 무기한 열어 둔다. 그 결과 해당 에이전트의 텔레메트리가 100% 단일 게이트웨이 파드로 스트리밍된다.

처리량이 많은 환경에서는 새로 확장된 파드가 트래픽을 전혀 받지 못하므로 특정 게이트웨이 레플리카에 핫스팟이 생기고, 이는 수평 파드 자동 확장을 무력화하며 오래 실행된 파드에서 리소스가 고갈될 위험을 만든다.

텔레메트리를 고르게 분산하려면 플랫폼 팀은 다음 세 가지 패턴 중 하나를 고려해야 한다.

#### 클라이언트 측 부하 분산 {#client-side-load-balancing}

OTLP gRPC 익스포터는 클라이언트 측에서 부하 분산을 수행할 수 있다. 쿠버네티스 DNS를 쿼리하여 사용 가능한 모든 게이트웨이 파드의 IP를 찾고 라운드 로빈 방식으로 요청을 분산한다.

이렇게 하려면 DNS 쿼리가 단일 가상 IP가 아니라 파드 IP 목록을 반환하도록 게이트웨이 계층을 헤드리스 서비스(Headless Service)와 함께 배포해야 한다.

- **오픈텔레메트리 오퍼레이터:** `OpenTelemetryCollector` CR을 `statefulset` 모드로 배포하면 오퍼레이터가 `{collector-name}-collector-headless.{namespace}.svc.cluster.local`이라는 이름의 헤드리스 서비스를 자동으로 생성한다. `deployment`로 배포하면 `ClusterIP: None`을 사용하는 헤드리스 쿠버네티스 서비스를 수동으로 생성해야 한다.
- **Helm 차트:** 게이트웨이를 배포할 때 `service.clusterIP: None`을 설정한다.

데이터를 보내는 OTLP 익스포터는 DNS 리졸버와 라운드 로빈 밸런서를 사용하도록 구성해야 한다. 컬렉터에서 OTLP 익스포터를 구성할 때(예: 로컬 컬렉터에서 게이트웨이로) 다음과 같이 한다.

- **`endpoint`**는 gRPC 클라이언트가 지속적으로 DNS를 확인하도록 반드시 `dns:///`로 시작해야 한다.
- **`balancer_name`**은 `round_robin`으로 설정해야 한다(`v0.105.0`부터 컬렉터의 기본값).

특정 클라이언트 SDK는 gRPC 클라이언트를 다른 방식으로 구성할 수 있다. 클라이언트 측 gRPC 부하 분산을 구성하려면 개별 클라이언트 구현을 참고한다.

#### 7계층 프록시 / 서비스 메시 {#layer-7-proxy-service-mesh}

이 접근 방식에서는 HTTP/2를 인식하는 7계층 프록시를 OTLP gRPC 익스포터와 게이트웨이 계층 사이에 배치한다. 프록시는 7계층에서 작동하므로 HTTP/2 프레임을 이해한다. 수명이 긴 단일 TCP 연결을 받아들이고, 개별 gRPC 요청을 검사하여 모든 백엔드 게이트웨이 파드에 고르게 분산한다.

**구현 방법:**

- **서비스 메시(예: Istio, Linkerd):** 클러스터에서 이미 서비스 메시를 실행하고 있다면 gRPC 부하 분산이 자동으로 처리된다. 메시 사이드카(또는 이에 상응하는 것)가 에지 에이전트의 송신 트래픽을 가로채 게이트웨이 파드에 분산한다.
- **독립 실행형 프록시(예: Envoy, NGINX):** 게이트웨이 계층 바로 앞에 Envoy 또는 NGINX 프록시(`grpc_pass`로 구성됨)를 배포한다. 에지 에이전트는 프록시의 쿠버네티스 서비스를 가리키고, 프록시가 트래픽을 게이트웨이로 분산한다.
- **인그레스 컨트롤러:** SDK나 로컬 컬렉터가 클러스터 외부에서(또는 클러스터 간에) 텔레메트리를 보내는 경우, 인그레스 컨트롤러(예: NGINX Ingress, Traefik, AWS ALB)가 gRPC와 HTTP/2 백엔드 라우팅을 지원하도록 명시적으로 구성되어 있는지 확인한다.

#### 서버 측 연결 재활용 {#server-side-connection-recycling}

마지막으로, 게이트웨이의 OTLP gRPC 리시버가 `keepalive.server_parameters.max_connection_age`를 사용하여 정해진 기간이 지나면 수명이 긴 연결을 닫도록 구성할 수 있다. 연결이 이 수명에 도달하면 서버가 `GoAway` 프레임을 전송하여 클라이언트가 다시 연결하도록 강제한다. 다시 연결할 때 표준 쿠버네티스 서비스 라우팅이 사용 가능한 게이트웨이 파드에 클라이언트를 재분배한다.

이 옵션은 클라이언트 측을 전혀 변경할 필요가 없으며, 게이트웨이 리시버 구성만 업데이트하면 된다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        keepalive:
          server_parameters:
            max_connection_age: 60s
            max_connection_age_grace: 10s
```

이 접근 방식은 요청별 분산보다 정밀도가 떨어지고(트래픽이 요청별로가 아니라 다시 연결할 때만 재분배됨), 새로 확장된 파드는 기존 연결이 만료될 때까지 트래픽을 받지 못한다. 하지만 헤드리스 서비스, DNS 리졸버, L7 프록시가 필요하지 않으므로 가장 간단한 옵션이다.

#### 권장 사항 {#권장-사항}

조직에서 이미 서비스 메시를 실행하고 있다면 L7 프록시 옵션은 오픈텔레메트리 측에서 아무런 구성도 필요하지 않다. 서비스 메시가 없고 트래픽이 같은 클러스터 안에 머문다면 클라이언트 측 부하 분산이 가장 정밀한 분산을 제공한다. 둘 다 사용할 수 없을 때는 서버 측 연결 재활용이 가장 간단한 출발점이다. 또는 운영자가 수신 백엔드를 제어할 수 없는 경우(예: 공용 인터넷을 통해 라우팅되는 연결)를 포함하여, HTTP/1.1 또는 수명이 짧은 HTTP/2 연결에서 작동하며 같은 고정(pinning) 동작의 문제를 겪지 않는 OTLP/HTTP([작업 2](#action-2) 참고)를 사용하는 것을 고려한다.

### 3. SDK 구성 재정의 {#appendix-3}

OTel 구성을 제공하기 위해 [작업 1](#action-1)에서 정한 방법에 따라, 플랫폼 팀은 개발자가 기준 구성을 어떻게 상속하고 어떻게 확장할 수 있는지를 반드시 정확하게 문서화해야 한다.

- **오픈텔레메트리 오퍼레이터**: 플랫폼 팀이 클러스터에 중앙 `Instrumentation` CR을 프로비저닝한다. 애플리케이션 소유자는 파드/네임스페이스 어노테이션을 통해 사용 여부를 선택할 수 있다.
    - *기본 재정의:* 애플리케이션 소유자는 표준 [환경 변수][40]를 파드 스펙에 직접 주입하여 특정 기준 속성을 재정의할 수 있다. [준수 매트릭스][41]에는 언어별로 지원하는 환경 변수가 자세히 나와 있다. 또한 일부 언어 구현(예: [Java][42])은 라이브러리별 환경 변수를 통한 계측 라이브러리 구성을 지원한다.
    - *복잡한 재정의:* 팀이 `Instrumentation` CR 자체를 수정해야 하는 경우(예: 사용자 정의 샘플러나 특정 자동 계측 라이브러리 추가) 플랫폼 팀은 Helm이나 Kustomize를 통해 CR을 관리해야 한다. 이렇게 하면 플랫폼은 기본 템플릿을 유지하면서, 애플리케이션 소유자는 클러스터에 배포되기 전에 병합되는 로컬 재정의나 값 파일을 제공할 수 있다.
- **기본 컨테이너 이미지**: 위와 비슷하게, 팀은 기본 이미지에 설정된 기본값을 재정의하는 환경 변수를 통해 특정 측면을 재정의할 수 있다.
- **내부 라이브러리:** 내부 공유 라이브러리는 사용자가 필요에 따라 표준 구성 블록을 전달하는 데 필요한 훅을 제공해야 한다. 예를 들어 JavaScript에서 Node SDK를 설정하는 래퍼 라이브러리는 사용자가 `resource`나 `traceExporter` 같은 표준 [NodeSDKConfiguration][43] 구성을 제공할 수 있게 해야 한다.
- **선언적 구성**: 플랫폼 팀은 파일 기반 구성의 환경 변수 보간 기능을 활용하여 애플리케이션 소유자가 기본 YAML 파일이 읽는 로컬 환경 변수를 설정하게 할 수 있다. 또는 파일 기반 구성 표준이 성숙해지면 구성 병합을 사용하여 개발자가 제공한 `custom-otel.yaml`을 플랫폼의 `base-otel.yaml`과 결합할 수 있다.

### 4. `file_storage` 확장 배포 참고 사항 {#appendix-4}

[file_storage][48] 확장과 OTLP 익스포터의 `sending_queue.storage`를 사용하면 완전성 보장이 강화되지만, 상태 비저장 배포에서 벗어나게 되어 게이트웨이를 `PersistentVolumeClaims`가 있는 `StatefulSet`으로 배포해야 한다. OTLP 익스포터 설정과 마찬가지로 운영자는 데이터 드롭(이 경우 오래되었을 수 있는 데이터)의 중대성과 유지 관리를 위한 반복 작업 및 지원 비용(예: 디스크 압박 관리, 볼륨 크기 조정 등) 사이의 절충점을 반드시 고려해야 한다.

또한 영구 큐를 활성화하면 다운스트림 클라이언트로의 백프레셔 전파가 지연된다. 메모리 압박이 쌓이기 전에 데이터가 디스크에 버퍼링되므로 `memory_limiter`가 조기에 백프레셔를 유발하지 않는다. 영구 큐가 가득 차면 파이프라인이 차단되고 리시버가 클라이언트에 재시도 가능한 오류(예: `429`)를 반환하여 백프레셔를 알린다.

운영자는 반드시 영구 큐의 크기를 적절히 정하고 그에 따라 디스크 사용량을 모니터링해야 한다.

### 5. `k8s_attributes` 프로세서 배포 참고 사항 {#appendix-5}

텔레메트리를 방출하는 파드와 이를 처리하는 컬렉터 사이에 프록시를 배치하는 경우, 게이트웨이가 프록시의 IP가 아니라 애플리케이션의 원래 파드 IP를 볼 수 있도록 프록시에서 패스스루 모드가 활성화되어 있는지 확인한다. 또는 OTel SDK를 구성할 때 Downward API를 통해 사용할 수 있는 필드(예: `k8s.pod.uid`)를 리소스 속성으로 주입하고, 들어오는 리소스 속성을 해당 파드와 일치시키도록 `k8s_attributes` 파드 연결 규칙을 구성한다.

`k8s_attributes` 프로세서를 사용할 때는 컬렉터가 사용하는 `ServiceAccount`에 추출하려는 속성에 해당하는 쿠버네티스 리소스에 대한 RBAC `get`, `watch`, `list` 권한을 반드시 부여해야 한다. 예를 들어 `k8s.deployment.name`과 `k8s.deployment.uid`에는 `deployments`가 필요하다. 이 중 하나라도 누락되면 컬렉터가 해당 속성의 보강을 조용히 건너뛴다.

마지막으로, 이 프로세서를 게이트웨이에서 실행하면 각 컬렉터의 메모리 사용량이 높아지며, 이는 클러스터 크기에 따라 늘어난다. `k8s_attributes` 프로세서는 클러스터의 객체와 관련된 메타데이터를 메모리에 유지하므로, 캐싱할 객체가 많을수록 컬렉터가 더 많은 메모리를 소비한다.

게이트웨이로 실행하면 컬렉터 디플로이먼트 또는 스테이트풀셋의 각 파드가 전체 클러스터에 대한 모든 메타데이터를 기억해야 한다(파드가 자신의 노드에 대한 메타데이터만 알면 되는 데몬셋으로 실행하는 경우와 대조적이다). 컴포넌트 문서에 [배포 및 확장 고려 사항][62]에 대한 자세한 내용이 있다.


[1]: https://platformengineering.org/talks-library/platform-as-a-product
[2]: ../../concepts/semantic-conventions.md
[3]: ../../concepts/resources/index.md
[4]: ../../concepts/context-propagation/index.md
[5]: ../index.md
[6]: ../../languages/sdk-configuration/index.md
[7]: ../../concepts/instrumentation/libraries.md
[8]: https://opentelemetry.io/docs/specs/otel/library-guidelines/#opentelemetry-client-generic-design
[9]: https://opentelemetry.io/docs/specs/otel/metrics/sdk/#view
[10]: https://opentelemetry.io/docs/specs/otel/trace/sdk/#span-processor
[11]: https://github.com/open-telemetry/weaver
[12]: https://opentelemetry.io/blog/2025/otel-weaver/
[13]: https://opentelemetry.io/docs/specs/semconv/otel/sdk-metrics/
[14]: ../../collector/deploy/gateway.md
[15]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/processor/memorylimiterprocessor/README.md
[16]: ../../collector/internal-telemetry.md
[17]: https://opentelemetry.io/docs/specs/otel/metrics/#programming-model
[18]: https://opentelemetry.io/docs/specs/otel/trace/api/#span-creation
[19]: https://opentelemetry.io/docs/specs/otel/logs/api/#emit-a-logrecord
[20]: https://opentelemetry.io/docs/specs/otel/metrics/sdk/#meterprovider
[21]: https://opentelemetry.io/docs/specs/otel/trace/sdk/#tracer-provider
[22]: https://opentelemetry.io/docs/specs/otel/logs/sdk/#loggerprovider
[23]: ../../concepts/sampling/index.md
[24]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/probabilisticsamplerprocessor/README.md
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor/README.md
[26]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter/README.md
[27]: https://opentelemetry.io/docs/specs/otel/metrics/sdk/#exemplar
[28]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/pkg/ottl/README.md
[31]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/redactionprocessor/README.md
[32]: https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/getting-started/compatibility.md#compatibility-matrix
[33]: https://github.com/open-telemetry/opentelemetry-operator/blob/main/docs/auto-instrumentation/README.md
[34]: ../../platforms/kubernetes/operator/index.md
[35]: ../../platforms/kubernetes/operator/automatic.md
[36]: ../../zero-code/index.md
[37]: ../../languages/index.md
[38]: ../../languages/sdk-configuration/declarative-configuration.md
[39]: https://kubernetes.io/docs/concepts/workloads/pods/downward-api/
[40]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/
[41]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#environment-variables
[42]: https://opentelemetry.io/docs/zero-code/java/agent/configuration/
[43]: https://github.com/open-telemetry/opentelemetry-js/blob/main/experimental/packages/opentelemetry-sdk-node/src/types.ts
[44]: ../../platforms/kubernetes/helm/index.md
[45]: ../../platforms/kubernetes/operator/horizontal-pod-autoscaling.md
[46]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/exporter/otlpexporter/README.md
[47]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/otlphttpexporter/README.md
[48]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/storage/filestorage/README.md
[49]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor/README.md
[50]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/attributesprocessor/README.md
[51]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/filterprocessor/README.md
[52]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourceprocessor/README.md
[53]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor/README.md
[54]: ../../collector/components/processor.md
[55]: ../../collector/components/connector.md
[56]: https://opentelemetry.io/docs/specs/semconv/otel/
[57]: ../../collector/troubleshooting.md
[58]: ../reference-implementations/adobe/index.md
[59]: ../reference-implementations/mastodon/index.md
[60]: ../reference-implementations/skyscanner/index.md
[61]: ../../collector/configuration.md#location
[62]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/k8sattributesprocessor/README.md#production-deployment-guide
