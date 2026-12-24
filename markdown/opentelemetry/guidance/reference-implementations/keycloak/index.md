<!-- 원문: https://opentelemetry.io/docs/guidance/reference-implementations/keycloak/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Keycloak: 프로젝트 메인테이너 관점에서 본 네이티브 오픈텔레메트리 지원

작성: [Marcin "Perk" Stożek](https://github.com/perk) (Elastic), [Martin Bartoš](https://github.com/mabartos) (IBM), [Juliano Costa](https://github.com/julianocosta89) (Dash0), [Johanna Öjeling](https://github.com/johannaojeling) (커뮤니티), [Fabrizia Rossano](https://github.com/frossano-grafana) (Grafana Labs), [Alexander Schwartz](https://github.com/ahus1) (IBM) | 2026년 11월 2일

이 참조 구현은 CNCF 프로젝트이자 널리 사용되는 커뮤니티 주도의 오픈 소스 신원 및 접근 관리(Identity and Access Management, IAM) 시스템인 [Keycloak](https://www.keycloak.org/)을 다룬다. Keycloak은 OpenID Connect(OIDC), OAuth 2.0, SAML 같은 업계 표준 프로토콜을 통해 사람 사용자와 사람이 아닌 사용자를 모두 인증하여 애플리케이션을 보호한다. 다른 참조 구현은 조직이 오픈텔레메트리를 배포하는 방법을 설명하는 반면, 이 페이지는 자신이 제공하는 소프트웨어에 네이티브 오픈텔레메트리 지원을 추가하는 프로젝트 메인테이너의 관점에서 작성되었다.

Keycloak 팀의 [Martin Bartoš](https://github.com/mabartos)와 [Alexander Schwartz](https://github.com/ahus1)는 시스템의 프로덕션 준비 수준을 개선하는 일에 착수하면서 "모든 것이 갖춰진(batteries-included)" 관측 가능성 경험을 구상했다. [Quarkus](https://quarkus.io/) Java 프레임워크를 기반으로, 이들의 목표는 중요도가 높은 인증 흐름에서 사용자가 신뢰할 수 있는 네이티브 텔레메트리였다. 하지만 매끄러운 오픈텔레메트리 통합으로 가는 길은, 메인테이너의 여정이 새로운 신호를 구현하는 일인 동시에 그에 못지않게 아키텍처상의 절충에 관한 일일 때가 많다는 점을 드러냈다.

## 네이티브가 에이전트보다 나을 때: Java 세계에서 얻은 교훈 {#네이티브가-에이전트보다-나을-때-java-세계에서-얻은-교훈}

가장 먼저 떠오르는 선택은 [오픈텔레메트리 Java 에이전트](https://opentelemetry.io/docs/zero-code/java/agent/)였다. 이는 시작 시 연결되어 바이트코드를 즉석에서 다시 작성함으로써 어떤 JVM 앱에든 트레이싱을 넣을 수 있는 제로 코드 방식이다. 덕분에 팀은 오픈텔레메트리의 기능을 빠르게 살펴볼 수 있었지만, 그 비용은 곧바로 드러났다. Keycloak의 경우 에이전트를 사용하지 않으면 거의 즉시 끝나는 시작 과정에 에이전트가 수십 초를 더했다. 이는 Keycloak에만 해당하는 문제가 아니다. 에이전트는 애플리케이션이 로드하는 모든 클래스를 검사하고 경우에 따라 변환해야 하며, 에이전트 메인테이너들은 [이러한 시작 오버헤드가 이 접근 방식에 내재된 것임을 확인했다](https://github.com/open-telemetry/opentelemetry-java-instrumentation/issues/8629). 사용자들은 시작 시간이 대략 3분의 1가량 늘어난다고 보고했다.

> Alexander Schwartz는 인터뷰에서 이렇게 말했다. "오픈텔레메트리 Java 에이전트 덕분에 기능을 살펴볼 수 있었지만, Keycloak의 시작은 매우 느려졌습니다. 즉각적인 성능과 빠른 확장이 매우 중요한 보안에 민감한 애플리케이션에서 시작 시간에 수십 초를 더하는 것은 우리가 지원하고 싶은 일이 결코 아니었습니다."

팀은 네이티브 Quarkus 통합으로 방향을 바꾸었고, 이를 통해 필요한 텔레메트리를 유지하면서 빠른 시작을 보존했다. 이와 비슷하게 성능에 민감한 애플리케이션의 메인테이너라면 범용 에이전트보다 네이티브 프레임워크 지원을 우선할 가치가 있다.

## 신호 통합하기: 메트릭과 트레이스 {#신호-통합하기-메트릭과-트레이스}

Keycloak의 관측 가능성 여정은 즉각적인 가치를 제공한 메트릭에서 시작되었지만, 팀은 곧 심층적인 근본 원인 분석에는 트레이싱이 빠진 고리였다는 것을 깨달았다. 데이터베이스나 LDAP 병목이 관련된 복잡한 흐름에서 트레이싱은 요청이 정확히 어디에서 지연되고 있는지 짚어내는 데 필요한 컨텍스트를 제공했다. 이러한 신호를 연결하는 것의 위력은 이그젬플러(exemplar)에서 가장 분명하게 드러났다. 개발자는 이그젬플러를 통해 메트릭이 급증한 지점에서 대표적인 트레이스로 바로 이동할 수 있어, 99번째 백분위수 지연 시간의 문제를 해결하는 데 걸리는 시간이 크게 줄었다.

파편화된 아키텍처의 어려움을 돌아보며 Martin Bartoš는 다음과 같이 말했다.

> "밋업과 콘퍼런스에서 커뮤니티 메인테이너들에게 파편화된 관측 가능성 스택을 설정하는 일이 매우 혼란스럽다는 이야기를 자주 듣습니다. Keycloak에서 우리의 목표는 사용자가 서로 단절된 Prometheus 엔드포인트, 별도의 트레이싱 확장, 독립적인 로그 집계기를 동시에 다루도록 강요하는 것이 아니라, 이 경험을 하나의 네이티브 패러다임 아래 완전히 통합하는 것입니다."

## Keycloak에서 트레이싱 활성화하기 {#keycloak에서-트레이싱-활성화하기}

트레이싱은 Keycloak 자체의 구성을 통해 활성화한다. 오픈텔레메트리 지원은 기본적으로 켜져 있지만, 실제로 사용하려면 트레이싱 같은 컴포넌트를 하나 이상 활성화해야 한다. 다음 구성을 사용하면 Keycloak이 트레이스를 내보내기 시작한다.

```sh
bin/kc.sh start --tracing-enabled=true ...
```

또는 오퍼레이터를 사용해 쿠버네티스에 Keycloak을 배포할 때는 다음과 같이 한다.

```yaml
apiVersion: k8s.keycloak.org/v2alpha1
kind: Keycloak
metadata:
  name: example-kc
spec:
  telemetry:
    endpoint: http://localhost:4317 # default option
    serviceName: keycloak # default option
    protocol: grpc # default option
  tracing:
    enabled: true
```

이러한 기능을 설정하는 전체 안내는 [텔레메트리](https://www.keycloak.org/observability/telemetry)와 [트레이싱](https://www.keycloak.org/observability/tracing)에 대한 공식 Keycloak 문서를 참고한다.

![HTTP 요청, 인증 흐름, 데이터베이스 쿼리의 스팬이 있는 Keycloak 트레이스를 보여 주는 Jaeger UI](../../../../../opentelemetry/guidance/reference-implementations/keycloak/jaeger-tracing.png.webp)

*이미지 출처: [Keycloak 트레이싱 안내](https://www.keycloak.org/observability/tracing).*

## "신뢰"의 절충: 푸시 모델과 풀 모델 {#신뢰의-절충-푸시-모델과-풀-모델}

오픈텔레메트리로의 전환은 데이터 신뢰에 관한 근본적인 논쟁도 수면 위로 드러냈다. Prometheus 같은 전통적인 풀 기반 모델은 스크레이퍼가 알려져 있고 신뢰할 수 있는 엔드포인트에 연결하므로 높은 수준의 확신을 준다. Alexander Schwartz는 우려를 다음과 같이 설명했다.

> "전통적인 Prometheus 배경을 가진 사람으로서 저는 풀 기반 시스템에 내장된 배압과 신뢰할 수 있는 기준점을 높이 평가합니다. 아키텍처가 개방된 TCP 소켓을 통한 푸시 기반 텔레메트리에 전적으로 의존하면 플랫폼 운영자에게 복잡한 경계 보안 문제가 생깁니다. 그 메트릭 주장이 어느 파드에서 나온 것인지 정말로 검증할 수 있을까요? 아니면 침해된 파드가 가짜 신호로 인프라를 압도할 수 있을까요?"

푸시 기반 신호에 내장된 배압이 없다는 점은 메인테이너의 핵심적인 우려로 남아 있다. 메인테이너는 관측 가능성 스택 자체가 부담이 될 수 있는 과부하로부터 애플리케이션 환경을 보호해야 하기 때문이다.

## 교훈과 어려운 점 {#교훈과-어려운-점}

앞으로를 내다보면 더 많은 표준화와 더 나은 도구에 대한 요구가 분명하다. Keycloak의 경우 신원 공급자를 위한 표준화된 [시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/)이 없기 때문에 사용자 정의 접두사에 의존해야 하며, 이는 생태계 전반의 일관성을 기대하는 사용자에게 마찰을 일으킨다.

Martin Bartoš는 비전문가에게는 진입 장벽이 여전히 높다고 강조했다.

> "대부분의 개발자는 오픈텔레메트리 전문가가 아니라 비즈니스 규정 준수 요구 사항을 구현하는 입문자입니다. 이 길은 가파른 학습으로 시작됩니다. 그래서 생태계에는 명확한 모범 사례 안내서와, 배포 전에 호환성을 깨는 변경을 방지하는 자동화된 검증 도구가 시급히 필요합니다."

또한 팀은 오픈텔레메트리를 도입하려는 메인테이너에게 [Weaver](https://github.com/open-telemetry/weaver) 같은 더 나은 검증 도구와, 입문자가 통합 과정을 헤쳐 나가는 데 도움이 되는 포괄적인 안내서가 유익할 것이라고 언급했다.

## 다른 사람들을 위한 조언 {#다른-사람들을-위한-조언}

자신의 프로젝트에 오픈텔레메트리 지원을 추가하는 메인테이너를 위한 Keycloak 팀의 조언은, 에이전트를 채택하기로 확정하기 전에 그 비용을 측정하는 것에서 시작한다. Keycloak은 빠르게 시작하고 확장되어야 하며, 네이티브 프레임워크 지원이 더 적합한 것으로 드러났다. 또한 팀은 가장 먼저 효과를 내는 신호부터 시작할 것을 권하며, 이 팀에게는 그것이 메트릭이었다. 다음 단계는 사용자가 파편화된 스택을 직접 조립하지 않아도 되도록 모든 신호를 하나의 네이티브 구성을 통해 노출하는 것이다.

텔레메트리를 푸시하면 메인테이너가 보호해야 하는 대상도 달라진다. 수신 측에 데이터의 출처를 검증할 방법이 필요하기 때문이다. 그리고 시맨틱 컨벤션이 아직 프로젝트의 도메인을 다루지 않는다면, 팀은 속성 이름을 신중하게 선택하고 업스트림 컨벤션이 생기면 그것으로 옮길 계획을 세울 것을 조언한다.
