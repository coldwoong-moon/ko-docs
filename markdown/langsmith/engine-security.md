<!-- 원문: https://docs.langchain.com/langsmith/engine-security | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Engine 보안

LangSmith Engine이 데이터를 처리하는 방식, 접근을 통제하는 GitHub, GitLab, 모델 하위 처리자 제어, 규정 준수 현황을 설명합니다.

[LangSmith Engine](engine.md)은 이미 LangSmith에 있는 트레이스 데이터를 검토하고, 이슈를 드러내 우선순위를 매기고, 제안하는 수정, 프롬프트 변경 제안, 평가를 담은 풀 리퀘스트를 엽니다.

Engine은 직접 선택해야 켜지고, 조언만 제공하며, 고객의 데이터로 학습하지 않습니다. 또한 LangSmith의 SOC 2 Type II와 ISO 27001 통제 아래 실행됩니다. 이 페이지는 LangSmith 클라우드의 Engine을 기준으로 Engine이 데이터를 처리하는 방식, GitHub, GitLab, 모델 접근을 통제하는 제어, 규정 준수 현황을 설명합니다. 셀프 호스팅 배포에서 Engine이 실행되는 방식은 [셀프 호스팅의 Engine](engine-self-hosted.md)을 참고하세요.

Engine은 LangSmith의 일부로 제공되며 LangSmith의 보안과 규정 준수 현황을 그대로 이어받고, 다음 섹션에서 설명하는 AI 추론 계층에 대한 추가 제어를 갖습니다. Engine은 기본적으로 켜지는 일이 없으며, 모든 요금제의 조직에서 [조직 관리자](rbac.md#organization-admin)만 활성화할 수 있습니다. 데이터 암호화와 리전별 처리를 포함한 LangSmith의 플랫폼 수준 제어는 [리전 FAQ](regions-faq.md)와 [LangChain Trust Center](https://trust.langchain.com/)를 참고하세요.

## Engine이 사용하는 데이터

LangSmith 클라우드에서 Engine은 고객이 이미 LangChain과 공유하기로 선택한 데이터를 대상으로 동작합니다. LangSmith로 보내는 트레이스 데이터와, 이와 별도로 LangChain이 관리하는 GitHub App으로 권한을 부여한 GitHub 저장소 콘텐츠([GitHub 통합](#github-integration) 참고), 또는 연결된 GitLab 계정이 접근할 수 있는 GitLab 프로젝트([GitLab 통합](#gitlab-integration) 참고)입니다. Engine을 활성화해도 다른 고객 데이터 소스는 추가되지 않습니다. 다음 표는 Engine이 무엇을 읽고, 그 데이터가 어디에 있으며, 무엇을 가능하게 하는지 요약합니다.

| **데이터 소스** | **Engine이 읽는 항목** | **저장과 보존** | **가능한 작업** |
|---|---|---|---|
| LangSmith 워크스페이스 콘텐츠 | 트레이스 데이터와, 프롬프트나 평가자처럼 LangSmith에 저장한 다른 워크스페이스 콘텐츠. | 고객의 LangSmith 테넌트 안. [트레이스 보존](usage-and-billing.md#retention-periods)은 프로젝트별로 기본 또는 확장을 선택합니다. | 이슈 탐지, 우선순위 지정, 평가 제안. |
| GitHub 저장소 | 연결한 저장소의 소스 코드와 저장소 컨텍스트([GitHub 통합](#github-integration) 참고). | 분석 실행마다 LangChain이 관리하는 격리된 샌드박스 안에서 실행 기간 동안만 처리된 뒤 폐기됩니다. | 코드 수정을 제안하는 풀 리퀘스트 작성. |
| GitLab 프로젝트 | 연결된 GitLab 계정이 접근할 수 있는 프로젝트의 소스 코드와 프로젝트 컨텍스트([GitLab 통합](#gitlab-integration) 참고). | 분석 실행마다 LangChain이 관리하는 격리된 샌드박스 안에서 실행 기간 동안만 처리된 뒤 폐기됩니다. 액세스 토큰은 LangSmith에 암호화되어 저장됩니다. | 코드 수정을 제안하는 머지 리퀘스트 작성. |
| 모델 제공자(추론) | 각 분석 작업에 필요한 콘텐츠만. | 각 Engine 모델 제공자와 데이터 무보존으로 구성됩니다([모델 하위 처리자](#model-subprocessors) 참고). | Engine의 추론과 생성. |

!!! note

    Engine이 읽는 범위는 시간이 지나면서 넓어질 수 있습니다. 중대한 변경은 이 페이지에 반영합니다. 마지막 검토일은 2026년 9월 16일입니다.

Engine으로 보내는 트레이스 콘텐츠에는 사용자 메시지, 도구 출력, PII가 포함될 수 있으며, 이 콘텐츠는 분석 작업마다 데이터 무보존 조건으로 모델 하위 처리자에게 전송됩니다. 트레이스가 LangSmith에 도달하기 전에 민감한 필드를 제거하려면 [클라이언트 측 마스킹](mask-inputs-outputs.md)을 사용하세요.

Engine의 출력은 조언입니다. 이슈를 드러내고 추적하며, 풀 리퀘스트를 제안하고, 오프라인 평가용 데이터셋 예제를 추천합니다. 무엇을 출시할지는 고객의 엔지니어와 브랜치 보호 및 검토 정책이 결정합니다.

## GitHub 통합

LangSmith 클라우드에서 Engine은 LangChain이 관리하는 GitHub App으로 GitHub.com에 연결합니다. 셀프 호스팅 배포는 [GitHub 환경에 맞춰 운영자가 관리하는 App](engine-self-hosted-github.md)을 사용합니다. [BYOC](byoc.md) 배포는 고객이 등록하고 [LangSmith UI에서 구성](engine-self-hosted-github.md#configure-the-app-on-byoc)하는 App을 사용합니다. GitLab은 [GitLab 통합](#gitlab-integration)을 참고하세요. Bitbucket과 다른 버전 관리 제공자는 아직 지원되지 않습니다.

App의 범위는 다음과 같습니다.

- 설치할 때 선택한 저장소에 대한 **읽기 접근**.
- App이 만든 새 브랜치에서 풀 리퀘스트를 열기 위한 **쓰기 접근**. 기존 브랜치로의 푸시는 고객의 브랜치 보호 규칙이 통제합니다.

접근에는 GitHub의 표준 App 모델을 사용합니다. 모든 작업은 한 시간 뒤 만료되는 단기 설치 토큰으로 실행되고, 설치할 때 부여한 권한을 넘을 수 없으며, 선택하지 않은 저장소에는 접근할 수 없습니다. 토큰은 상시 자격 증명으로 보관되지 않고 분석 실행마다 발급됩니다.

소스 코드는 Engine의 자동 분석만 읽으며, 정상 운영에서 LangChain 직원이 열람하지 않습니다. 실행마다 선택한 저장소를 네트워크가 제한된 격리 샌드박스에 복제해 그 실행에만 사용하고, 실행이 끝나면 삭제합니다(실행이 중단된 경우에도 최대 한 시간 안에 삭제). 분석에 대한 Engine 자체의 운영 트레이스는 기본적으로 마스킹됩니다.

GitHub 조직에서 App을 제거하면 언제든지 GitHub에 대한 Engine의 접근을 철회할 수 있습니다.

## GitLab 통합

LangSmith 클라우드에서 Engine은 워크스페이스 관리자가 LangSmith에 저장한 개인 액세스 토큰으로 GitLab.com이나 자체 관리형 GitLab 인스턴스에 연결합니다. 토큰은 보통 전용 [서비스 계정](engine-repositories.md#prepare-a-service-account)의 것입니다. 토큰에는 `api` 범위가 필요합니다. `workspaces:manage` 권한이 있는 사용자만 GitLab을 연결하거나 연결 해제할 수 있습니다. [셀프 호스팅 LangSmith](self-hosted.md)와 [BYOC](byoc.md)에서는 연결과 토큰이 고객의 배포에 저장됩니다.

토큰은 해당 GitLab 계정으로 동작합니다.

- **접근 범위**: Engine은 계정이 구성원으로 속한 그룹과 프로젝트에만 접근할 수 있습니다. 코드를 읽고, 수정 브랜치를 푸시하고, 머지 리퀘스트를 열려면 Engine에 최소한 Developer 역할이 필요합니다. 머지 리퀘스트 웹훅을 등록하려면 LangSmith에 Maintainer 역할이 필요합니다.
- **쓰기 범위**: GitHub App 설치 토큰과 달리 GitLab 액세스 토큰은 선택한 프로젝트나 읽기 전용 접근으로 좁힐 수 없습니다. Engine은 자체 수정 브랜치만 푸시하지만, 토큰이 무엇을 바꿀 수 있는지는 계정의 역할과 브랜치 보호 규칙이 결정합니다. Engine에 필요한 프로젝트에만 계정을 추가하고, Engine이 푸시하면 안 되는 브랜치는 보호하세요.

토큰을 저장하면 LangSmith가 토큰을 맡아 보관합니다. 토큰을 즉시 교체하므로 관리자가 붙여 넣은 값은 더 이상 동작하지 않고, 유일하게 유효한 사본은 LangSmith가 저장 시 암호화된 상태로 보관합니다. LangSmith는 각 유효 기간의 절반이 지나면 한 번에 최대 1년까지 토큰을 갱신하며, 관리자가 GitLab 연결을 해제하면 토큰을 폐기합니다. 워크스페이스를 삭제하면 연결은 삭제되지만 토큰은 폐기되지 않고 이후 스스로 만료됩니다.

Engine은 실행마다 추적하는 GitLab 프로젝트를 GitHub 저장소에 사용하는 것과 같은, 네트워크가 제한된 격리 샌드박스에 복제합니다. 샌드박스 밖의 프록시가 그 프로젝트에 대한 Git 요청에만 토큰을 추가하므로, 샌드박스 안의 코드는 토큰을 읽거나 GitLab API 호출에 사용할 수 없습니다. 레드팀 테스트 실행은 읽기 전용 저장소 자격 증명을 사용합니다. GitLab 액세스 토큰은 읽기 접근으로 제한할 수 없으므로, 레드팀 테스트 실행은 이 토큰을 받지 않으며 GitLab 프로젝트를 사용하지 않습니다.

각 워크스페이스의 머지 리퀘스트 웹훅에는 자체 URL과 시크릿이 있습니다. LangSmith는 전달마다 시크릿을 확인하며, 하나의 전달은 그 워크스페이스의 이슈만 업데이트할 수 있습니다.

GitLab 연결과 연결 해제는 [감사 로그](https://docs.langchain.com/langsmith/audit-logs)에 `upsert_gitlab_connection`과 `delete_gitlab_connection`으로 기록됩니다.

**Settings** > **Integrations** > **GitLab**에서 GitLab 연결을 해제하거나, GitLab에서 토큰을 폐기하거나 계정을 제거하면 언제든지 GitLab에 대한 Engine의 접근을 철회할 수 있습니다.

## 모델 하위 처리자

LangSmith 클라우드에서 Engine의 모델 하위 처리자(현재 OpenAI, Anthropic, Fireworks, Baseten)는 데이터 무보존으로 구성되며, LangChain과의 계약에 따라 고객 데이터를 모델 학습이나 미세 조정에 사용할 수 없습니다. 공식 하위 처리자 목록은 [LangChain Trust Center](https://trust.langchain.com/)에 게시됩니다.

셀프 호스팅 배포에서는 각 조직이 Engine이 모델을 실행하는 방식을 선택합니다.

- **LangSmith Intelligence(LSI):** Engine은 이 페이지의 약속에 따라 LSI를 통해 Amazon Bedrock을 사용합니다.
- **자체 모델 제공자:** Engine은 고객의 자격 증명으로 Anthropic, OpenAI, Amazon Bedrock, Google Vertex AI, Azure AI Foundry를 호출합니다. 해당 제공자는 고객과 맺은 계약에 따라 Engine의 요청을 처리하며, LangChain은 사용량 메타데이터만 받습니다.

[BYOC](byoc.md) 배포에서 Engine은 고객의 모델 제공자에서만 실행됩니다.

[Engine이 모델을 실행하는 방식 선택하기](engine-self-hosted.md#choose-how-engine-runs-its-models)를 참고하세요.

## 주요 보안 제어

LangSmith 클라우드에서 Engine은 LangSmith의 기준선에 다음 제어를 더합니다.

- **명시적 선택**: Engine은 기본적으로 켜지는 일이 없으며 조직 관리자만 활성화할 수 있습니다.
- **조언으로서의 출력, 결정은 사람이**: Engine은 자동으로 병합하거나 배포하지 않으며 고객의 시스템에 파괴적인 작업을 하지 않습니다. 제안된 모든 변경은 고객의 브랜치 보호, 검토, 병합 정책을 따르는 풀 리퀘스트입니다. 제안된 프롬프트 변경은 LangSmith의 별도 제안 레코드에 기록되며, 권한이 있는 사용자가 명시적으로 적용할 때까지 어떤 프롬프트도 수정하지 않습니다. 두 경로 모두 무엇을 출시할지는 사람이 결정합니다.
- **각 Engine 모델 제공자와 데이터 무보존 구성**: 추론 공급업체는 요청이 끝난 뒤 프롬프트와 완성 결과를 보관하지 않습니다.
- **모델 학습이나 미세 조정에 고객 데이터 미사용**: 각 제공자는 고객 콘텐츠를 학습에 사용하지 않도록 계약으로 구속됩니다.
- **논리적 테넌트 격리**: Engine의 데이터 접근 범위는 고객의 LangSmith 테넌트로 제한됩니다. 테넌트 간 접근은 LangSmith 클라우드의 테넌시 모델에 맞춰 애플리케이션 수준 제어로 차단됩니다. 각 분석 실행은 자체 격리 샌드박스 안에서 실행됩니다.
- **감사 가능성**: Engine은 작업을 GitHub 풀 리퀘스트나 GitLab 머지 리퀘스트로 드러내며, 이를 뒷받침하는 컨텍스트는 [Engine 탭](engine-recommendations.md)의 이슈 목록에 있습니다. 코드 변경은 고객의 브랜치 보호, 검토, 자동 빌드 제어를 거치므로, 무엇이 출시되는지에 대한 공식 기록은 여전히 고객의 소프트웨어 개발 수명 주기입니다.
- **클라이언트 측 PII 제거**: LangSmith의 [클라이언트 라이브러리](mask-inputs-outputs.md)는 트레이스를 LangSmith로 보내기 전에 민감한 콘텐츠를 제거할 수 있습니다. 규제 대상 데이터를 다루는 고객에게 권장합니다.
- **LangChain이 관리하는 모델 선택**: LangChain은 이 하위 처리자들 중에서 각 Engine 작업에 사용할 특정 모델을 선택하며, 그 범위 안에서는 별도 통지 없이 선택을 바꿀 수 있습니다. 새 하위 처리자를 추가할 때는 표준 하위 처리자 변경 통지 절차를 따릅니다.
- **철회와 삭제**: App을 제거해 언제든지 GitHub 접근을 철회하고, GitLab 연결을 해제해 GitLab 접근을 철회하고, [Engine 설정](engine-setup.md#pause-engine-or-delete-its-recommendations)의 **Delete all issues**로 Engine이 발견한 내용을 제거할 수 있습니다. 트레이스 데이터는 LangSmith의 [보존과 제거](data-purging-compliance.md) 설정을 따릅니다.

## 규정 준수 현황

Engine은 LangSmith의 통제 환경에서 운영되며, 이 환경은 매년 SOC 2 Type II 감사를 받고 ISO 27001 인증을 받았습니다. Engine의 모델 하위 처리자는 조달과 데이터 보호 영향 평가의 공식 출처인 [LangChain Trust Center](https://trust.langchain.com/)에 나와 있습니다.

## AI에 내재된 위험과 완화 방법

다음 위험은 AI 지원 코드 생성에 내재된 것입니다. LangChain은 제품 안에서 각각을 완화하며, 고객의 코드 검토 워크플로가 두 번째 방어 계층이 됩니다.

- **부정확하거나 환각인 제안**: Engine의 모든 출력은 코드가 반영되기 전에 고객의 일반적인 풀 리퀘스트 검토와 자동 검사를 거칩니다.
- **트레이스 콘텐츠를 통한 프롬프트 인젝션**: 트레이스 데이터에는 웹 도구 출력처럼 외부 소스에서 반영된 적대적 콘텐츠가 포함될 수 있습니다. 그런 트레이스에서 나온 Engine의 제안도 코드가 반영되기 전에 사람의 풀 리퀘스트 검토를 거칩니다. 신뢰할 수 없는 소스의 트레이스는 주의해서 다루세요.
- **범위를 벗어난 결정**: Engine은 트레이스와 연결된 저장소만 바탕으로 추론합니다. 티켓 시스템에 있는 비즈니스 규칙 변경처럼 Engine이 볼 수 없는 컨텍스트에 의존하는 이슈는 여전히 사람의 책임입니다.

## 함께 보기

- [LangSmith Engine](engine.md)
- [Engine 설정하기](engine-setup.md)
- [셀프 호스팅 LangSmith의 Engine](engine-self-hosted.md)
- [BYOC의 Engine](engine-byoc.md)
- [Engine 알림](engine-notifications.md)
- [트레이스에 민감한 데이터가 기록되지 않게 하기](mask-inputs-outputs.md)
- [규정 준수를 위한 데이터 제거](data-purging-compliance.md)
- [감사 로그](https://docs.langchain.com/langsmith/audit-logs)
- [리전 FAQ](regions-faq.md)
- [LangChain Trust Center](https://trust.langchain.com/)

## 문의

보안 관련 문의는 [trust@langchain.dev](mailto:trust@langchain.dev)로 연락하세요.
