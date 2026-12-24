<!-- 원문: https://arize.com/docs/phoenix/resources/frequently-asked-questions/braintrust-open-source-alternative-llm-evaluation-platform-comparison | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Braintrust의 오픈 소스 대안? LLM 평가 플랫폼 비교

Braintrust는 Arize Phoenix의 대안이 되는 평가 플랫폼입니다. 두 플랫폼 모두 AI 애플리케이션 평가, 프롬프트 관리, 실행 추적, 실험 같은 AI 애플리케이션의 핵심 요구를 지원합니다. 하지만 몇 가지 큰 차이가 있습니다.

## Arize Phoenix가 Braintrust의 인기 있는 오픈 소스 대안인 이유는?

Braintrust는 독점 LLM 관측성 플랫폼으로, AI 엔지니어에게 공개된 코드, 마찰 없는 셀프 호스팅, 또는 에이전트 추적이나 온라인 평가 같은 기능이 필요할 때 자주 걸림돌에 부딪힙니다. Arize Phoenix는 어디서나 무료로 실행할 수 있으면서 그 공백을 메우는 완전한 오픈 소스 대안입니다.

**주요 차이(요약)**

|                                                 | Arize Phoenix               | Braintrust             |
| :---------------------------------------------- | :-------------------------- | ---------------------- |
| 소스 | 오픈 소스 | 비공개 소스 |
| [클릭 한 번으로 셀프 호스팅](https://arize.com/docs/phoenix/self-hosting) | 단일 Docker | Enterprise 전용 하이브리드 |
| LLM 평가 라이브러리 | OSS 파이프라인 라이브러리와 UI | UI 중심 워크플로 |

### BrainTrust, Arize Phoenix, Arize AX 비교: 기능 비교

| 기능                                                                                                    | Arize Phoenix | Arize AX   | BrainTrust    |
| :---------------------------------------------------------------------------------------------------------- | :------------ | :--------- | :------------ |
| 명령 하나로 셀프 호스팅                                                                                         | ✅             | ✅          | ➖             |
| 무료                                                                                                      | ✅             | 무료 등급  | 무료 등급     |
| [추적 및 그래프](../../tracing/llm-traces.md)                                                        | ✅             | ✅          | ✅             |
| [다중 에이전트 그래프](../../integrations.md)                                                            | ✅             | ✅          | ➖             |
| [세션 지원](../../tracing/llm-traces/sessions.md)                                                | ✅             | ✅          | ✅             |
| [토큰/비용 추적](https://arize.com/docs/ax/observe/dashboards/token-counting?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                        | ✅             | ✅          | ➖             |
| [자동 계측](../../get-started/get-started-tracing.md)                                                  | ✅             | ✅          | ➖             |
| [멀티모달 지원](../../tracing/how-to-tracing/advanced/multimodal-tracing.md)                     | ✅             | ✅          | ✅             |
| [사용자 지정 메트릭 빌더](https://arize.com/docs/ax/observe/projects/custom-metrics-api?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                              | ✅             | ✅          | ➖             |
| [사용자 지정 대시보드](https://arize.com/docs/ax/observe/dashboards?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                                           | 🔸 내장   | ✅ 고급 | ➖             |
| [모니터링 및 알림](https://arize.com/docs/ax/observe/production-monitoring?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                            | ➖             | ✅ 전체     | ➖             |
| [오프라인 평가](https://arize.com/docs/ax/evaluate/run-evals-on-experiments?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                                        | ✅             | ✅          | ✅             |
| [프로젝트 평가자(온라인 평가)](../../evaluation/project-evaluators/overview.md)                | ✅             | ✅          | ⚠️ 제한적    |
| [플레이그라운드의 평가자](https://arize.com/docs/ax/evaluate/create-evaluators?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                             | ✅             | ✅          | ✅             |
| [주석 대기열](https://arize.com/docs/ax/evaluate/human-review?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison#labeling-queues)                        | ➖             | ✅          | ➖             |
| AI 기반 검색 및 분석                                                                               | ✅             | ✅          | ➖             |
| [AI Copilot](https://arize.com/docs/ax/alyx?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison) (Phoenix의 [PXI](../../pxi.md))                                                            | ✅             | ✅          | ✅             |
| [엔터프라이즈 SSO 및 RBAC](https://arize.com/trust-center/)                                                    | ✅             | ✅          | ⚠️ SOC-2만 |
| HIPAA / [온프레미스](https://arize.com/docs/ax/selfhosting/info/on-premise-overview?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=braintrust-open-source-alternative-llm-evaluation-platform-comparison)                           | –             | ✅          | ➖             |

## 주요 차이점

### 완전한 소유권과 벤더 종속

Phoenix는 다음과 같습니다.

- 100% 오픈 소스
- 영구 무료 셀프 호스팅, 기능 제한이나 제약 없음
- 단일 Docker 컨테이너로 배포, 필요한 것이 모두 포함됨
- 첫날부터 데이터가 자체 인프라에 유지됨

Braintrust는 다음과 같습니다.

- 독점 비공개 소스 플랫폼
- 셀프 호스팅은 유료 Enterprise 등급에서만 가능(맞춤 가격)
- 크게 제한된 무료 등급: 14일 보관, 최대 사용자 5명, 저장 공간 1GB
- 의미 있게 사용하려면 최소 월 \$249(한도 초과 시 점수 1,000개당 \$1.50)

### 개발자 우선 경험

Phoenix는 다음과 같습니다.

- 프레임워크에 구애받지 않음: LangChain, LlamaIndex, DSPy, 사용자 지정 에이전트 등 무엇과도 동작
- OpenTelemetry/OpenInference 표준 기반, 독점 종속 없음
- 여러 생태계에서 바로 동작하는 자동 계측
- 어디에나 배포: Docker, Kubernetes, AWS, 노트북 중 원하는 대로 선택

Braintrust는 다음과 같습니다.

- 플랫폼에 의존하는 접근 방식
- 고유한 API와 워크플로를 배워야 함
- 무료/Pro 등급에서 제한된 배포 유연성
- 자체 생태계와 가격 모델을 강제함

### 평가와 관측성

Phoenix는 다음과 같습니다.

- 무제한 평가: 필요한 만큼 실행
- 미리 만들어진 평가자: 환각 감지, 유해성, 관련성, 질의응답 정확성
- 코드나 자연어를 사용하는 사용자 지정 평가자
- 내장된 사람 주석 기능
- LLM 애플리케이션을 완전히 들여다볼 수 있는 실시간 추적

Braintrust는 다음과 같습니다.

- 무료 등급에서 점수 10,000개(추가 1,000개당 \$1.50)
- Pro에서 점수 50,000개(월 \$249), 비용이 빠르게 커질 수 있음
- 평가 기능은 좋지만 사용량 기반 모델이 비용 불안을 만듦
- 맞춤 가격 뒤에 묶여 있는 엔터프라이즈 기능

### 셀프 호스팅: 편의성과 비용

Phoenix는 Docker 명령 하나로 배포되며 온프레미스나 클라우드에서 무료로 무제한 실행할 수 있습니다. Braintrust의 셀프 호스팅은 유료 엔터프라이즈 요금제에만 제공되며 하이브리드 모델을 사용합니다. 컨트롤 플레인(UI, 메타데이터 DB)은 Braintrust의 클라우드에 남고, API와 저장 서비스(Brainstore)는 추가 인프라 연결과 함께 직접 실행해야 합니다(참고: 이 경우에도 좌석/평가/보관 요금을 내며, 무료 등급은 스팬 100만 개, 점수 1만 개, 14일 보관으로 제한됩니다).

### 계측과 에이전트 추적

Phoenix는 모든 프롬프트, 도구 호출, 에이전트 단계를 1초 미만의 지연 시간으로 캡처하는 OTel 호환 자동 계측 계층인 OpenInference를 제공합니다. Braintrust는 5개의 계측 옵션을 지원하는 반면 Arize AX와 Phoenix는 50개가 넘는 계측을 지원합니다.

Arize AX와 Phoenix는 에이전트 추적 솔루션의 선두 주자입니다. Braintrust는 현재 에이전트를 추적하지 않습니다. Braintrust는 OTel 스팬을 받지만 자동 계측기나 시맨틱 컨벤션이 없습니다. 대부분의 팀은 SDK나 프록시를 코드에 넣으며, 이는 개발 노력과 잠재적인 지연 시간을 더합니다.

### 평가(오프라인 및 온라인)

Phoenix는 내장 및 사용자 지정 평가자, '골든' 데이터셋, 그리고 샘플링, 로그, 실패 디버깅을 갖춘 대규모 평가 점수 매기기(하루 수백만 건)를 제공합니다. Braintrust의 UI는 프롬프트를 시험하기에 훌륭하지만 레이블이 있는 데이터에 대한 벤치마킹이 없고 온라인 평가 디버깅이 약합니다.

Phoenix 평가 라이브러리는 공개 데이터셋으로 테스트되며 커뮤니티의 지원을 받습니다. 수백만 번 다운로드된, 충분히 검증된 오픈 소스 라이브러리입니다. 수만 개의 최상위 엔터프라이즈 조직이 2년 넘게 프로덕션에서 실행해 왔습니다.

### 사람 참여형(Human-in-the-Loop)

Arize AX에는 검토자가 모든 트레이스나 데이터셋에 레이블을 지정할 수 있는 주석 대기열이 있습니다. Phoenix는 UI와 API에서 스팬, 트레이스, 세션에 대한 사람 주석을 지원합니다. Braintrust의 사람 검토를 사용하면 팀이 검토 작업을 할당하고 추적할 수 있으며, 검토 점수가 실험과 데이터셋에 반영됩니다.

### 에이전트 평가

Phoenix와 AX는 경로 평가, 수렴 평가, 세션 수준 평가를 포함한 광범위한 에이전트 평가를 출시했습니다. 연구, 자료, 기술에 대한 투자는 Arize 팀의 1년이 넘는 작업에 걸쳐 있습니다. Arize는 에이전트 평가를 고민하고 작업하는 선도 기업입니다.

<iframe src="https://www.youtube.com/embed/Qvp9vw4jJQ8" title="Break It 'Til You Make It: Building the Self-Improving Stack for AI Agents - Aparna Dhinakaran"></iframe>

- **[에이전트 평가](https://arize.com/ai-agents/agent-evaluation/)**

    Arize AI

*에이전트 평가에 대해 자세히 알아보기*

### 오픈 소스와 독점 소프트웨어

가장 근본적인 차이 중 하나는 Phoenix의 오픈 소스 성격과 Braintrust의 독점 방식입니다. Phoenix는 완전한 오픈 소스이므로 팀이 라이선스 비용 없이 코드를 살펴보고, 플랫폼을 사용자 지정하고, 자체 인프라에서 셀프 호스팅할 수 있습니다. 이러한 개방성은 많은 조직이 중요하게 여기는 투명성과 통제권을 제공합니다. 반면 Braintrust는 비공개 소스 플랫폼이므로 사용자가 이를 사용자 지정하거나 확장하는 데 제한이 있습니다.

또한 Phoenix는 트레이스 계측에 OpenTelemetry와 OpenInference 같은 개방형 표준을 사용합니다. Phoenix와 Arize AX는 첫날부터 개방형 표준을 받아들여 다양한 도구와의 호환성을 보장하고 벤더 종속을 막아 왔습니다. Braintrust는 로깅에 자체 SDK/프록시 방식을 사용하며 같은 정도의 개방형 확장성을 제공하지 않습니다. 독점 설계이므로 앱에 통합할 수는 있지만 Braintrust의 운영 방식에 묶이게 됩니다(그리고 일부 팀이 잠재적인 지연 시간이나 위험 지점으로 보는 로깅용 LLM 프록시 계층이 도입될 수 있습니다).

투명성, 커뮤니티 주도 개발, 장기적인 유연성을 우선하는 팀은 Phoenix 같은 개방형 솔루션을 선호하는 경우가 많습니다.

### 선택 방법

- 빠르게 프로토타입을 만들고 반복하나요? → Phoenix(개방형, 무료, 무제한 계측 및 평가).
- 규모, 거버넌스, 규정 준수가 필요한가요? → Arize AX(역시 무료로 시작, 페타바이트급 저장소, 99.9 % SLA, HIPAA, RBAC, AI 기반 분석).

## 다음 단계

- [Phoenix 시작하기](../../get-started.md): 로컬, 컨테이너, 또는 자체 인프라에서 Phoenix를 실행합니다.
