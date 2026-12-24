<!-- 원문: https://docs.langchain.com/langsmith/security-overview | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 보안 개요

LangSmith의 규정 준수 인증, 배포 모델, 그리고 ID, 접근, API 키, 감사, 데이터 보호, 에이전트 거버넌스에 대한 보안 제어를 살펴봅니다.

LangSmith는 에이전트를 테스트, 배포, 모니터링, 개선하기 위한 플랫폼입니다. 에이전트 보안은 누가 조직에 접근할 수 있는지, 트레이스가 어떻게 처리되는지, 에이전트가 어떤 모델과 도구를 사용할 수 있는지를 다룹니다. LangChain은 SOC 2 Type II 증명과 ISO/IEC 27001 및 42001 인증으로 이 플랫폼을 뒷받침합니다.

LangSmith를 안전하게 지키는 책임은 LangChain과 사용자의 조직이 함께 지며, 책임이 나뉘는 방식은 [배포 모델](#deployment-models)에 따라 다릅니다. 각 업무를 누가 맡는지는 [Cloud](shared-responsibility-model.md), [BYOC](byoc-shared-responsibility.md), [셀프 호스팅](self-hosted-shared-responsibility.md)의 공동 책임 모델에 정의되어 있습니다.

!!! tip

    LangSmith 데이터가 어디에 있고 누가 접근할 수 있는지를 검토자 관점에서 설명한 자료가 필요하면 [LangChain Trust Center](https://trust.langchain.com/resources)의 LangSmith Security Overview부터 읽어 보세요.

## 규정 준수와 인증

LangChain은 매년 감사를 받는 SOC 2 Type II 증명을 유지하며, ISO/IEC 27001:2022와 ISO/IEC 42001:2023 인증을 보유하고 있습니다. LangChain은 GDPR, CCPA, HIPAA를 준수합니다.

[LangChain Trust Center](https://trust.langchain.com)는 LangChain의 보안 보고서와 정책을 게시하고, LangChain의 하위 처리자와 그 처리 위치를 나열합니다. 이곳에서 다음 문서에 대한 접근을 요청할 수 있습니다.

- SOC 2 Type II 감사 보고서와 브리지 레터(bridge letter)
- ISO/IEC 27001:2022 인증서와 적용성 보고서(Statement of Applicability)
- ISO/IEC 42001:2023 인증서와 적용성 보고서(Statement of Applicability)
- 침투 테스트 요약 보고서
- Consensus Assessments Initiative Questionnaire (CAIQ)
- 보안 정책

보안 관련 질문이나 보고서 요청은 [trust@langchain.dev](mailto:trust@langchain.dev)로 문의하세요. 보안 사고를 신고하려면 [security@langchain.dev](mailto:security@langchain.dev)로 연락하세요. LangSmith 취약점을 신고하려면 Intigriti의 [LangChain VDP](https://app.intigriti.com/researcher/programs/langchain/langchain-vdp)를 이용하세요. 그 밖의 보안 우려 사항은 [보안 정책](https://docs.langchain.com/oss/python/security-policy)을 참고하세요.

## 배포 모델

배포 모델은 LangSmith의 각 계층을 누가 운영하는지, 따라서 이 페이지의 각 제어를 누가 구성하고 보호하는지를 결정합니다.

| 모델 | 컨트롤 플레인 | 데이터 플레인 | 데이터 위치 |
|-------|---------------|------------|------------------|
| [Cloud](cloud.md) | LangChain | LangChain | 가입할 때 선택한 [리전](cloud-regions.md): GCP 미국, EU, APAC, AWS 미국 또는 Azure 미국. |
| [BYOC](byoc.md) | LangChain | LangChain(사용자의 클라우드 계정 안에서) | 선택한 리전의 사용자 클라우드 계정. |
| [셀프 호스팅](self-hosted.md) | 사용자 | 사용자 | 사용자가 운영하는 임의의 리전에 있는 사용자 환경. |

[하이브리드](hybrid.md)는 Agent Server가 실행되는 위치만 바꿉니다. 사용자가 Agent Server를 호스팅하고, Agent Server는 LangSmith Cloud 또는 셀프 호스팅 인스턴스로 트레이스를 보냅니다. 따라서 트레이스 데이터는 그 인스턴스가 실행되는 곳에 있습니다.

BYOC는 AWS에서 정식 출시(GA)되었으며, GCP와 Azure에서는 베타입니다. 셀프 호스팅 LangSmith와 BYOC에는 [Enterprise 플랜](https://docs.langchain.com/langsmith/pricing-plans)이 필요합니다.

Cloud는 가입한 리전에 조직의 데이터를 저장합니다. 조직을 다른 리전으로 옮길 수는 없습니다. 인증 데이터와 청구 데이터처럼 해당 리전 밖에 저장되는 데이터는 [리전별 저장](cloud-regions.md#regional-storage)과 [리전 FAQ](regions-faq.md)를 참고하세요.

## ID와 접근

### 인증

싱글 사인온(SSO)을 사용하면 사용자가 자체 ID 제공자(IdP)를 통해 인증할 수 있으며, 모든 로그인에 SSO를 요구할 수 있습니다.

- **Cloud와 BYOC**: Okta나 Microsoft Entra ID 같은 모든 SAML 2.0 IdP와 함께 [SAML SSO](user-management.md#set-up-saml-sso-for-your-organization)를 사용하거나, [OIDC SSO](user-management.md#set-up-oidc-sso-for-your-organization)를 사용합니다. SAML SSO와 OIDC SSO에는 Enterprise 플랜이 필요하며, OIDC SSO는 요청 시 제공됩니다.
- **셀프 호스팅**: [OAuth 2.0과 OIDC를 사용하는 SSO](self-host-sso.md)를 사용합니다.

모든 로그인 옵션은 [인증 방법](authentication-methods.md)을 참고하세요.

### 권한 부여

[조직](administration-overview.md#organizations)에는 하나 이상의 [워크스페이스](administration-overview.md#workspaces)가 있습니다. 에이전트, 데이터셋, 프롬프트 같은 리소스는 워크스페이스에 속하며, 사용자는 참여하는 워크스페이스마다 역할을 받습니다. 사업부, 팀, 사용 사례를 격리하려면 별도의 워크스페이스를 사용하세요. 패턴은 [워크로드 격리](workload-isolation.md)를 참고하세요.

워크스페이스 RBAC, 사용자 지정 역할, 역할 제한, ABAC, 사용자 그룹에는 Enterprise 플랜이 필요합니다. 다른 플랜에서는 모든 사용자에게 Admin 워크스페이스 역할이 부여됩니다.

- **[역할 기반 접근 제어(RBAC)](rbac.md)**: 기본 제공되는 Admin, Editor, Viewer 워크스페이스 역할을 할당하거나, 세분화된 권한으로 사용자 지정 역할을 만듭니다. [민감한 역할을 제한된 역할로 표시](rbac.md#restrict-roles)하면 Workspace Admin처럼 제한된 역할을 할당할 수 있는 구성원만 그 역할을 할당할 수 있습니다.
- **[어트리뷰트 기반 접근 제어(ABAC)](abac.md)**: 리소스 태그나 루트 실행 메타데이터에 기반한 접근 정책으로 워크스페이스 안의 접근 범위를 좁힙니다.
- **[사용자 그룹](user-groups.md)**: 워크스페이스 멤버십과 역할을 사용자마다 할당하는 대신 사용자 그룹에 할당합니다.

### 사용자 프로비저닝

프로비저닝은 LangSmith를 IdP에 연결하여 접근 권한이 직원의 입사부터 퇴사까지의 수명 주기를 따르게 합니다.

- **[SCIM](user-management.md#set-up-scim-for-your-organization)**: IdP에서 사용자와 그 역할을 추가, 업데이트, 제거합니다. Cloud에서 SCIM을 사용하려면 SAML 또는 OIDC SSO가 필요합니다.
- **[SSO Groups Sync](user-management.md#sso-groups-sync-alternative)**: SCIM의 대안으로, 로그인할 때마다 SSO 토큰에서 그룹 멤버십을 읽습니다.
- **[JIT 프로비저닝](jit-invite-sso.md)**: 사용자가 SSO로 처음 로그인할 때 조직과 조직의 기본 워크스페이스에 추가합니다.

## API 키

API 키는 애플리케이션과 스크립트를 LangSmith에 인증합니다. 세 가지 유형이 있습니다.

- **[개인 액세스 토큰(PAT)](administration-overview.md#personal-access-tokens-pats)**: 토큰을 만든 사용자의 권한을 상속합니다. PAT는 개인 스크립트와 도구에 사용하세요.
- **[서비스 키](administration-overview.md#service-keys)**: 사용자와 관계없이 특정 워크스페이스나 조직 전체로 범위를 지정합니다. 서비스 키는 에이전트, CI, 프로덕션 서비스에 사용하세요.
- **[추적 키](create-account-api-key.md#tracing-keys)**: 추적 수집 API를 통해 트레이스를 제출하기만 합니다. 추적 키는 트레이스만 보내면 되는 에이전트를 계측할 때 사용하세요.

키의 유효 기간과 키로 접근할 수 있는 범위를 제어할 수 있습니다.

- **만료**: 모든 키에 만료일을 지정할 수 있습니다. 자격을 갖춘 Enterprise 조직에서는 관리자가 [새 키의 최대 수명을 설정](create-account-api-key.md#set-organization-wide-key-expiry-limits)할 수 있습니다. 만료된 키는 다시 활성화할 수 없습니다.
- **취소**: 언제든지 모든 키를 삭제할 수 있습니다. Organization Admin과 Organization Operator는 모든 구성원의 PAT를 비활성화, 재활성화, 삭제할 수 있습니다.
- **범위**: 서비스 키에 [조직 역할](rbac.md#organization-roles)을 할당하고, Enterprise 플랜에서는 사용자 지정 역할을 포함한 [워크스페이스 역할](administration-overview.md#workspace-roles)도 할당하여 통합에 필요한 권한만 갖게 합니다.

키를 만들고 관리하려면 [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요.

## 감사 로깅

[감사 로그](audit-logs.md)는 멤버십과 역할 변경, API 키 변경, SSO 구성처럼 조직에서 이루어진 관리 및 구성 작업을 기록합니다. 각 이벤트는 시간, 행위자, 작업, 영향을 받은 리소스, 결과를 기록합니다. LangSmith는 감사 로그를 최대 400일 동안 보존합니다.

감사 로그에는 Enterprise 플랜이 필요합니다. 셀프 호스팅 LangSmith에는 Helm 차트 버전 0.12.33 이상이 필요합니다.

감사 로그 API는 [OCSF](https://schema.ocsf.io/) v1.7.0 API Activity 형식으로 이벤트를 반환합니다. Splunk나 다른 보안 정보 및 이벤트 관리(SIEM) 도구로 이벤트를 가져오려면 [감사 로그를 SIEM으로 보내기](audit-logs-siem.md)를 참고하세요.

## 데이터 보호

### 전송 중 데이터와 저장 데이터

애플리케이션은 SDK, REST API 또는 [OpenTelemetry](trace-with-opentelemetry.md)를 통해 LangSmith로 트레이스를 보냅니다. 추적은 직접 켜야 작동하는 옵트인 방식이며, 각 트레이스에 무엇을 담을지는 사용자가 결정합니다. BYOC와 셀프 호스팅 배포에서는 트레이스 수집이 사용자의 데이터 플레인에서 끝납니다.

LangSmith Cloud는 저장 데이터를 AES-256으로, 전송 중 데이터를 TLS 1.2 이상으로 암호화합니다. 데이터 플레인을 직접 실행하는 곳에서는 자체 키를 사용할 수도 있습니다.

- **AWS의 BYOC**: 자체 AWS KMS 키로 데이터 플레인을 암호화합니다. [자체 키 사용하기(CMK)](byoc-byok-aws.md)를 참고하세요.
- **Agent Server**: 기본 제공되는 AES 암호화나 자체 암호화 핸들러로 체크포인트 같은 에이전트 데이터를 암호화합니다. [저장 시 암호화](https://docs.langchain.com/langsmith/encryption)를 참고하세요.

### 데이터 보존과 삭제

기본으로 적용되는 트레이스 보존 기간은 플랜이 아니라 배포 모델에 따라 다릅니다. 트레이스에는 기본(base) 보존 등급이나 확장(extended) 보존 등급을 선택합니다. Cloud에서 기본 보존은 14일이고 확장 보존은 180일입니다. BYOC와 셀프 호스팅의 기본값은 [보존 기간](usage-and-billing.md#retention-periods)을 참고하세요.

Enterprise 플랜에서는 워크스페이스마다 [확장 보존 기간을 설정](data-purging-compliance.md#customize-extended-retention-policy)할 수 있으며, Cloud에서는 30일에서 180일까지 지정할 수 있습니다. Organization Admin과 Operator는 조직 전체나 개별 워크스페이스의 [확장 보존을 끌](data-purging-compliance.md#disable-extended-trace-retention) 수도 있습니다. 트레이스와 데이터셋 예제는 언제든지 API로 삭제할 수 있습니다. [규정 준수를 위한 데이터 삭제](data-purging-compliance.md)를 참고하세요.

데이터셋은 원본 트레이스가 만료된 후에도 삭제할 때까지 유지됩니다.

### 트레이스의 민감한 데이터

LangSmith는 민감한 데이터가 노출되지 않도록 트레이스 수명의 각 단계에서 제어 기능을 제공합니다.

- **데이터가 환경을 떠나기 전**: SDK에서 [트레이스 입력과 출력을 마스킹하거나 숨기고](mask-inputs-outputs.md), API 키와 토큰 같은 [비밀 값을 가리거나](redact-secrets.md), 직접 실행하는 [OpenTelemetry 수집기로 가립니다](otel-gateway-trace-redaction.md).
- **LangSmith 안에서**: `runs:read-inputs`와 `runs:read-outputs` [권한](rbac.md)으로 트레이스 입력과 출력을 읽을 수 있는 사용자를 제한하고, [접근 정책](abac.md#control-access-to-run-inputs-and-outputs)으로 특정 프로젝트에서 입력과 출력을 숨깁니다. 이 권한이 없는 사용자도 실행 트리, 지연 시간, 비용, 메타데이터는 볼 수 있습니다. 프로젝트 안에서 사용자가 읽을 수 있는 트레이스를 제한하려면 [루트 실행 메타데이터 정책](abac.md#control-trace-access-with-root-run-metadata)을 사용하세요.
- **공유할 때**: 트레이스는 누군가 공개 링크를 만들기 전까지 워크스페이스 안에서만 볼 수 있습니다. **Settings** > **Shared URLs**에서 모든 공개 링크를 검토하고, 더 이상 필요하지 않은 링크는 공유를 해제하세요. [트레이스 공유하기](manage-trace.md#share-a-trace)를 참고하세요.

입력, 출력, 트레이스 수준 접근 제어를 단계별로 살펴보려면 LangChain 블로그의 [트레이스의 민감한 데이터 보호하기](https://www.langchain.com/blog/protect-sensitive-data-in-your-traces-new-controls-in-langsmith)를 읽어 보세요.

### 평가 및 검토 기능의 데이터

평가 및 검토 기능은 트레이스 데이터의 사본으로 작동하며, 일부 기능은 사용자가 선택한 시스템으로 데이터를 보냅니다.

- **[데이터셋](manage-datasets.md)**: 예제로 추가한 트레이스 입력과 출력의 사본을 저장합니다. 데이터셋은 원본 트레이스가 만료된 후에도 유지됩니다.
- **[LLM-as-judge 평가자](llm-as-judge.md)**: 평가자가 점수를 매기는 실행 데이터를 해당 평가자에 선택한 모델 제공자로 보냅니다. 프로덕션 트레이스에 대한 [온라인 평가자](online-evaluations-llm-as-judge.md)에도 적용됩니다.
- **[자동화 규칙](rules.md)**: 일치하는 트레이스를 데이터셋이나 주석 대기열에 추가하거나, 보존 기간을 연장하거나, 선택한 [웹훅](webhooks.md) 엔드포인트로 보냅니다.
- **[주석 대기열](annotation-queues.md)**: 대기열에 있는 실행을 워크스페이스의 검토자에게 보여 줍니다. 대기열과 검토자가 작업하는 데이터셋을 누가 읽을 수 있는지는 워크스페이스 역할과 [접근 정책](abac.md)이 결정합니다.

BYOC와 셀프 호스팅 배포에서는 데이터셋, 실험, 주석 대기열이 사용자의 데이터 플레인에 남습니다.

## 에이전트와 모델 거버넌스

이 제어 기능들은 에이전트가 사용하는 모델과 도구를 관리하고, 제공자 자격 증명이 최종 사용자에게 노출되지 않게 합니다.

- **[모델 설정](model-configurations.md)**: Playground와 평가자 같은 LangSmith 기능 전반에서 사용할 수 있는 모델 제공자와 모델을 선택합니다. LangSmith는 제공자 비밀 값을 서버 측에 저장합니다.
- **[LLM Gateway](llm-gateway.md)**(베타): 모델 호출을 LangSmith를 거치도록 라우팅하여 [지출 정책](llm-gateway-spend-policies.md)과 민감한 데이터를 가리는 [데이터 정책](llm-gateway-data-policy.md)을 적용합니다.
- **[Tool Gateway](tool-gateway.md)**(베타): MCP 서버 자격 증명을 LangSmith에 저장하고, 도구 호출을 차단하거나 승인을 요구하는 [정책](tool-gateway-policies.md)을 설정합니다.
- **[Agent Auth](tool-gateway-connect-accounts.md)**(베타): 에이전트가 외부 서비스를 호출하는 데 사용하는 OAuth 토큰과 API 키를 저장합니다.
- **[Sandboxes](sandboxes.md)**: 에이전트가 생성한 코드를 격리된 환경에서 실행합니다.
- **[LLM 인증 프록시](llm-auth-proxy-self-hosted.md)**: 모든 모델 호출을 인증하는 Envoy 기반 프록시를 사용자의 환경에서 실행하여 제공자 자격 증명이 최종 사용자에게 절대 노출되지 않게 합니다. LLM 인증 프록시에는 Enterprise 플랜이 필요합니다.

프로덕션에서 민감하거나 안전하지 않은 콘텐츠를 표시하려면 실시간 트레이스에 [온라인 평가자](online-evaluations-llm-as-judge.md)를 실행하고, [자동화 규칙](rules.md)을 사용해 일치하는 트레이스를 주석 대기열이나 웹훅으로 보내세요.

[Fleet](fleet/access-and-oversight.md)과 [Engine](engine-security.md)은 동일한 워크스페이스 권한, 보존, 마스킹 제어를 기반으로 합니다. 각각 별도의 보안 페이지가 있습니다.

## 데이터 처리와 모델 학습

LangChain이 모델을 관리하는 AI 기능의 경우, 추론은 데이터 무보존(ZDR)으로 구성된 모델 제공자를 통해 실행됩니다. 이들 제공자가 LangChain과 맺은 계약은 고객 데이터를 사용한 학습을 금지합니다. 자체 모델 제공자를 사용할 때는 해당 제공자의 데이터 약관이 적용됩니다.

LangChain은 LangSmith가 데이터를 처리하는 방식에 대해 계약상 약속이 필요한 고객을 위해 Enterprise 계약, 즉 [Enterprise 서비스 약관](https://www.langchain.com/terms-of-service)과 [Enterprise DPA](https://www.langchain.com/enterprise-data-processing-addendum)를 제공합니다. 이 약관에 따라 LangChain은 고객 데이터를 모델을 포함한 자사 제품의 학습, 개발, 개선에 사용하지 않습니다. 자세히 알아보려면 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

## 보안 모범 사례

조직에 LangSmith를 도입할 때 이 체크리스트를 사용하세요. SSO, 사용자 지정 역할, 최대 키 만료 기간, 감사 로그, 보존 설정에는 Enterprise 플랜이 필요합니다.

- **SSO 요구하기**: SSO 전용 로그인을 강제하고, SCIM이나 SSO Groups Sync로 사용자를 프로비저닝하여 누군가 IdP에서 제거되면 접근 권한도 종료되게 합니다.
- **최소 권한 부여하기**: 사용자에게 필요한 가장 낮은 역할을 부여합니다. 좁은 범위의 업무에는 사용자 지정 역할을 사용하고, 관리자 수준 역할은 제한된 역할로 표시합니다.
- **워크스페이스 경계를 신중하게 선택하기**: 사업부마다 워크스페이스 하나를 권장하는 [워크로드 격리](workload-isolation.md) 패턴을 따릅니다. 환경과 고객마다 워크스페이스를 만들면 수백 개로 늘어날 수 있으므로, 그렇게 하지 말고 같은 워크스페이스에 두세요.
- **민감한 입력과 출력 숨기기**: 성능 디버깅만 필요한 역할에서 `runs:read-inputs`와 `runs:read-outputs`를 제거하고, 접근 정책으로 프로젝트별로 다시 부여합니다.
- **서비스마다 서비스 키 하나 사용하기**: 서비스 간에 키를 공유하지 말고, 프로덕션 서비스에 PAT를 사용하지 마세요. 각 서비스 키에는 필요한 역할만 부여하세요.
- **키 만료를 설정하고 키 교체하기**: 모든 키에 만료일을 지정합니다. 조직에서 [키 만료 한도](create-account-api-key.md#set-organization-wide-key-expiry-limits)를 지원하면 개인 액세스 토큰, 서비스 키, 추적 키에 한도를 설정하세요. 키는 환경 변수나 비밀 관리자에 저장하고, 소스 코드에는 절대 저장하지 마세요. 키가 노출된 것으로 의심되면 삭제하고 새 키를 만드세요.
- **원천에서 가리기**: 트레이스가 환경을 떠나기 전에 SDK나 OpenTelemetry 수집기에서 PII와 비밀 값을 마스킹합니다. 결제 카드 데이터 같은 금지된 데이터는 보내지 마세요.
- **공개 공유를 비활성화하거나 검토하기**: **Settings** > **Security Policies** > **Public Sharing**에서, 또는 [조직 API](manage-organization-by-api.md#security-settings)의 `disable_public_sharing` 필드로 조직 전체의 공개 공유를 끕니다. 공유를 켜 둔다면 **Settings** > **Shared URLs**를 정기적으로 감사하세요. 어느 경우든 LangChain 지원팀을 포함해 누구에게든 트레이스를 공유하기 전에 민감한 콘텐츠를 가리세요.
- **감사 로그 모니터링하기**: 감사 로그를 SIEM으로 전달하고, 역할 변경, 키 생성, SSO 구성 변경에 대해 알림을 설정합니다.
- **보존 기간을 정책에 맞추기**: Enterprise 플랜에서는 확장 보존 기간을 사용 사례가 허용하는 가장 짧은 기간으로 설정합니다. 모든 플랜에서 더 이상 필요하지 않은 데이터셋 예제를 삭제하세요.

## 함께 보기

- [Cloud 공동 책임 모델](shared-responsibility-model.md)
- [BYOC 공동 책임 모델](byoc-shared-responsibility.md)
- [셀프 호스팅 공동 책임 모델](self-hosted-shared-responsibility.md)
- [확장성과 복원력](scalability-and-resilience.md)
- [LangChain Trust Center](https://trust.langchain.com)
