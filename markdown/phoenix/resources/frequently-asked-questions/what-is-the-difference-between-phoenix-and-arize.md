<!-- 원문: https://arize.com/docs/phoenix/resources/frequently-asked-questions/what-is-the-difference-between-phoenix-and-arize | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Arize Phoenix 또는 Arize AX

오픈 소스 Phoenix 플랫폼과 상용 Arize AX 플랫폼의 차이, 그리고 둘 중에서 선택하는 방법입니다.

[Arize](https://arize.com/?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize)는 두 제품을 만든 회사입니다. 세계의 AI가 제대로 동작하게 만드는 것이 사명이며, 상용 제품인 Arize AX와 오픈 소스인 Phoenix라는 두 플랫폼으로 그 사명을 추구합니다. 둘은 유료 장벽으로 나뉜 경쟁자가 아닙니다. 서로 보완하는 관측성 및 평가 도구이며, 선택은 팀이 선호하는 운영 방식에 달려 있습니다. 관리형 상용 플랫폼을 쓸지, 직접 호스팅하고 확장하는 오픈 소스 소프트웨어를 쓸지의 문제입니다.

## 나란히 살펴보는 두 플랫폼

**Phoenix**는 에이전트 개발과 평가를 위한 Arize의 오픈 소스 플랫폼입니다. 셀프 호스팅하고, 무료로 사용할 수 있으며, 처음부터 끝까지 완전히 공개되어 있습니다. Phoenix 자체에는 비공개 핵심도 유료 등급도 없습니다. 상용 제품 때문에 제한되는 Phoenix 기능은 없으며, Arize AX가 제공한다는 이유로 Phoenix가 어떤 기능의 개발을 거부하는 일도 없습니다. 전담 핵심 메인테이너 팀이 있지만 커뮤니티 프로젝트로 운영되며, 오픈 소스 도구로 에이전트 관측성을 키우려는 개발자와 팀을 위해 만들어졌습니다.

**[Arize AX](https://arize.com/products/ax?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize)**는 프로덕션에서 에이전트를 관찰하고, 평가하고, 개선하기 위한 Arize의 관리형 올인원 AI 엔지니어링 플랫폼입니다. 대규모 관리형 배포가 필요한 팀을 대상으로 합니다. 관리형에서는 인프라, 확장, 운영 부담을 사용자가 아니라 Arize가 맡습니다.

|                | Phoenix                                                                 | Arize AX                                                                       |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 정의 | 오픈 소스 에이전트 개발 및 평가 플랫폼 | 관리형 올인원 AI 엔지니어링 플랫폼 |
| 실행 방식 | 셀프 호스팅: 노트북, 자체 클라우드, 망 분리 네트워크 | 완전 관리형 SaaS(상용 라이선스로 셀프 호스팅 가능) |
| 비용 | 무료 | 상용, 무료 등급 제공([가격](https://arize.com/pricing?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize) 참고) |
| 확장 | 팀이 배포를 프로비저닝하고 확장 | Arize가 관리하는 인프라가 자동으로 확장 |
| 지원 | 커뮤니티 지원 | 엔터프라이즈급 지원 및 SLA |

두 플랫폼은 같은 DNA와 핵심을 공유합니다. 둘 다 같은 개방형 표준인 [OpenTelemetry](https://opentelemetry.io/)와 [OpenInference](https://openinf.dev/)를 기반으로 하고 같은 핵심 추적 및 평가 워크플로를 사용하므로, 모든 규모의 팀과 회사에 상호 보완적인 도구가 됩니다. 한쪽에 맞춰 계측한 애플리케이션은 다시 계측하지 않고도 같은 데이터를 다른 쪽으로 보낼 수 있습니다. 트레이스가 다른 대상을 가리키게 하거나, 필요하면 둘 다 가리키게 하면 됩니다.

## 어떻게 선택하나요?

어느 플랫폼으로든 시작할 수 있으며, 한쪽으로 시작한다고 다른 쪽의 문이 닫히지는 않습니다. 선택은 팀이 무엇을 중요하게 여기는지에 달려 있습니다.

* 오픈 소스에 깊은 열정이 있고, 읽고, 확장하고, 다시 기여할 수 있으며 로드맵을 함께 만들어 갈 수 있는 플랫폼을 원한다면 **Phoenix를 선택하세요**. Phoenix는 프라이버시도 매우 중시합니다. 규제가 가장 엄격한 망 분리 환경에서 실행되며 데이터*와* 인프라를 모두 온전히 직접 통제할 수 있습니다. 상용 제품을 사실상 고려할 수 없는 상황에서는 Phoenix가 선호되는 선택인 경우가 많고, 때로는 유일하게 가능한 선택입니다. 팀이 배포, 업그레이드, 확장을 맡고 커뮤니티가 지원합니다.
* SaaS 경험을 선호한다면 **Arize AX를 선택하세요**. 전담 지원, SLA, 그리고 플랫폼 팀에 티켓을 하나도 내지 않고 자동으로 확장되는 인프라를 갖추어 바로 엔터프라이즈에서 사용할 수 있습니다. 관측성 및 평가 플랫폼을 B2B 구매로 조달하려 한다면 Arize AX로 시작하세요. 자체 환경에서 [Arize AX를 셀프 호스팅할 수도 있지만](https://arize.com/docs/ax?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize) 상용 라이선스가 필요합니다.

## Phoenix에는 없고 Arize AX에는 있는 것은 무엇인가요?

Arize AX는 ADB(Arize 데이터베이스)와 [Signal](https://arize.com/docs/ax/observe/signal?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize)처럼 오픈 소스 프로젝트의 범위를 넘어서는 인프라를 만드는 업계 최고 수준의 엔지니어링 팀이 뒷받침하며, 팀이 에이전트를 확장할수록 더 가치 있는 관리형 서비스를 제공합니다.

* **무거운 워크로드를 위한 관리형 컴퓨팅.** 대규모 평가 작업과, 일정에 따라 트레이스를 훑어 반복되는 실패 패턴을 이슈로 묶는 내장 작업자인 [Signal](https://arize.com/docs/ax/observe/signal?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize) 같은 기능이 Arize AX가 대신 관리하는 인프라에서 실행됩니다. Phoenix에서도 Phoenix API로 같은 워크플로를 만들 수 있지만, 그 뒤의 컴퓨팅은 자체 인프라 팀이 프로비저닝하고 운영합니다.
* **대규모 AI 엔지니어링 팀을 위한 설계.** 전용 워크스페이스와 조직이 많은 팀과 프로젝트를 정돈하고, 강력한 감사 기능이 누가 무엇을 했는지 추적하며, 평가 인프라는 거대한 프로덕션 워크로드에서 실행되도록 설계되었습니다.
* **모니터와 사용자 지정 대시보드.** 프로덕션 모니터링, 알림, 그리고 개발자가 아닌 이해관계자에게 맞춘 대시보드.
* **규정 준수 인증.** 관리형 SaaS인 Arize AX는 HIPAA와 SOC 2를 비롯해 엔터프라이즈가 기대하는 인증을 갖추고 있습니다. Phoenix가 덜 안전한 것은 아닙니다. 그러한 인증이 같은 방식으로 적용되지 않을 뿐입니다. Phoenix는 셀프 호스팅되므로 데이터가 전적으로 자체 환경에 있고 Arize의 인프라에 닿지 않습니다. 따라서 규정 준수는 벤더의 인증이 아니라 자체 환경에 따라 결정됩니다.
* **엔터프라이즈급 지원.** 커뮤니티 지원이 아닌 전담 지원과 SLA.

Arize AX의 요금제와 기능에 대한 전체 내역은 [arize.com/pricing](https://arize.com/pricing?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=what-is-the-difference-between-phoenix-and-arize)을 참고하세요.

## Phoenix를 프로덕션에서 실행할 수 있나요?

예. 오늘날 Phoenix는 소규모 팀부터 프로덕션에서 수십 개의 Phoenix 인스턴스로 확장한 대기업까지 모든 규모의 회사에서 프로덕션으로 실행되고 있습니다. 진짜 질문은 Phoenix가 프로덕션 워크로드를 처리할 수 있는지(처리할 수 있습니다)가 아니라, 누가 플랫폼을 운영하고 어떤 수준의 지원이 뒷받침하는지입니다.

## 하나만 골라야 하나요?

아니요. 가장 뛰어난 팀은 하나만 고르지 않는 경우가 많습니다. 두 플랫폼은 같은 개방형 표준을 사용하므로 한쪽을 도입해도 다른 쪽을 쓰지 못하게 되는 일이 없으며, 함께 잘 동작합니다.

* **Phoenix로 시작해 Arize AX로 성장하기.** 팀은 흔히 개발과 초기 프로덕션에 Phoenix로 시작한 다음, 지원 요구 사항, SLA, 더 폭넓은 이해관계자를 위한 모니터링 같은 엔터프라이즈 제약이 생기면 Arize AX로 옮깁니다. 계측은 변경 없이 그대로 이어집니다.
* **Arize AX를 사용하면서 원하는 워크로드에는 Phoenix 유지하기.** Arize AX를 쓰는 팀도 로컬의 독립된 인스턴스가 가장 알맞은 곳에는 여전히 Phoenix를 사용합니다. 로컬 실험, CI 파이프라인, 비공식 실험 프로젝트, 내부 에이전트 관측성, 격리되고 규제되는 환경 등입니다.

무엇을 먼저 고르든 필요할 때 다른 하나가 항상 있습니다. 직접 만들어 갈 수 있는 개방형 플랫폼, 대신 확장해 주는 관리형 플랫폼, 그리고 둘 다에서 동작하는 하나의 계측입니다.

## 다음 단계

- [Arize AX로 마이그레이션하기](../phoenix-to-arize-ax-migration.md): Phoenix 데이터를 Arize AX로 옮깁니다.
- [Phoenix 시작하기](../../get-started.md): 로컬, 컨테이너, 또는 자체 인프라에서 Phoenix를 실행합니다.
