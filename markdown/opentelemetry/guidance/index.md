<!-- 원문: https://opentelemetry.io/docs/guidance/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 청사진과 참조 구현

대규모로 오픈텔레메트리를 도입하는 것은 단순히 개별 컴포넌트를 구성하는 문제가 아니다. 여러 팀과 시스템에 걸친 조율된 결정이 필요하다. 공식 프로젝트 문서는 오픈텔레메트리의 특정 부분이 어떻게 작동하는지 설명하지만, 많은 도입자는 이러한 부분들을 응집력 있고 프로덕션에 바로 사용할 수 있는 아키텍처로 연결하는 데 도움이 필요하다.

이 섹션은 실제 환경에서 오픈텔레메트리를 설계하고 운영하기 위한 개략적인 지침과 아키텍처 패턴을 제공한다. 조직이 직면하는 과제에 초점을 맞추고, 이러한 과제를 자신의 환경에 적용할 수 있는 검증된 접근 방식 및 모범 사례와 연결한다.

오픈텔레메트리를 배포하는 단 하나의 "올바른" 방법은 없으므로, 이 지침은 특정 구조를 강요하는 것이 아니라 모든 조직 구조를 다루는 것을 목표로 한다. 이러한 유연성을 염두에 두고, 이 섹션에서는 두 가지 유형의 참고 문서를 찾을 수 있다.

- **청사진**은 주어진 환경에서 흔히 겪는 도입 및 구현 과제를 해결하는, 계속 갱신되는 문서다. 각 청사진은 특정 과제를 다루도록 범위가 엄격하게 정해져 있으므로, 환경에 따라 여러 청사진을 참고해야 할 수도 있다.
- **참조 구현**은 실제 조직이 오픈텔레메트리를 사용하여 애플리케이션 텔레메트리를 관측 가능성 백엔드로 보내는 확장 가능하고 복원력 있는 파이프라인을 구축하는 방법을 보여 주는, 특정 시점의 스냅숏이다.

## 기여하는 방법 {#기여하는-방법}

조직에서 오픈텔레메트리를 구현했고 그 경험이 다른 사람들에게 도움이 될 것이라고 생각하거나, 새로운 환경에서 오픈텔레메트리를 도입하기 위한 모범 사례를 공유하는 청사진을 제안하고 싶다면 의견을 들려주기 바란다!

다음 이슈 템플릿을 사용하여 [최종 사용자 SIG 저장소](https://github.com/open-telemetry/sig-end-user)에 이슈를 등록하면 새로운 청사진이나 참조 구현을 제안할 수 있다.

- [청사진](https://github.com/open-telemetry/sig-end-user/issues/new?template=blueprint_proposal.yml)
- [참조 구현](https://github.com/open-telemetry/sig-end-user/issues/new?template=reference_implementation.yml)

최종 사용자 SIG 구성원이 [표준 템플릿](https://github.com/open-telemetry/sig-end-user/tree/main/architecture)에 따라 고품질 문서를 작성하도록 돕는 것부터 최종적으로 공식 문서에 기여하는 것까지 과정 전반을 안내한다.

!!! note

    먼저 [최종 사용자 SIG 저장소](https://github.com/open-telemetry/sig-end-user)에 제안 이슈를 제출하고, 검토와 승인을 기다린 다음 [opentelemetry.io 저장소](https://github.com/open-telemetry/opentelemetry.io)에 문서 풀 리퀘스트를 연다. 제안부터 게시까지의 전체 기여 워크플로는 [청사진과 참조 구현 기여 과정](https://github.com/open-telemetry/sig-end-user/blob/main/architecture/README.md)에 설명되어 있다.
