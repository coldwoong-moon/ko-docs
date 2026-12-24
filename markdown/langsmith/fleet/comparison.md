<!-- 원문: https://docs.langchain.com/langsmith/fleet/comparison | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 플랫폼 비교

LangSmith Fleet을 Claude Cowork, Amazon Quick, Google Workspace Studio, Microsoft Copilot과 비교하여 팀에 적합한 엔터프라이즈 에이전트 플랫폼을 선택하세요

[**LangSmith Fleet**](index.md)은 조직 전체에서 에이전트를 만들고, 공유하고, 관리하기 위한 엔터프라이즈 에이전트 플랫폼입니다. 이 페이지에서는 팀에 적합한 플랫폼을 선택할 수 있도록 Fleet을 유사한 플랫폼과 비교합니다.

| **플랫폼** | **다음과 같은 경우 선택** |
| ------------ | ---------------- |
| [LangSmith Fleet](index.md) | 목적에 맞게 만든 에이전트를 조직 전체에서 만들고 공유하며, 제공자가 아니라 작업에 따라 모델 등급을 선택하고, LangSmith를 통해 완전한 관측 가능성을 유지하려는 경우. **Fleet**은 셀프 호스팅 배포 경로와 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 통해 에이전트를 코드로 내보내는 기능을 갖춘 유일한 선택지입니다. |
| Claude Cowork | 개인 지식 업무를 위해 데스크톱에서 개방형 작업을 Claude에 위임하려 하고, 기기 내 데이터 저장이 개인정보 보호 요구 사항을 충족하는 경우. |
| Amazon Quick | 이미 AWS를 사용하고 있으며 AWS 데이터 소스와 엔터프라이즈 통합에 직접 접근할 수 있는 AI 어시스턴트를 원하는 경우. |
| Google Workspace Studio | 조직이 Google Workspace를 기반으로 운영되고, Google 생태계를 벗어나지 않고 Gmail, Drive, Sheets 안에서 기본적으로 작동하는 노코드 에이전트를 원하는 경우. |
| Microsoft Copilot | 조직이 Microsoft 365를 기반으로 운영되고, Teams와 Microsoft 365 Copilot에 기본적으로 게시되며 Power Platform 관리 센터를 통해 관리되는 로우코드 에이전트(Copilot Studio 사용)를 원하는 경우. |

## 기능 비교하기

- ❌ 사용할 수 없음
- ⚠️ 부분적이거나 제한적임
- ❓ 공개 문서에서 확인되지 않음.

| **항목** | **LangSmith Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| - | ------------------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| **주요 사용 사례** | 노코드 제작과 사용자 지정 배포를 위한 코드 내보내기를 활용하여 조직 전체에 공유할 목적별 에이전트를 만드는 팀, 모든 작업에 범용 채팅 에이전트를 사용하는 개인 | 개인의 데스크톱 지식 업무 | AWS 데이터 통합을 갖춘 엔터프라이즈 AI | Google Workspace용 노코드 에이전트 | Microsoft 365용 로우코드 에이전트 |
| **모델 지원** | 세 가지 [관리형 등급](essentials.md#models)(Fast, Pro, Max), 엔터프라이즈 배포용 사용자 지정 모델 | Claude만 | ❓ | Gemini 3 | 엄선된 OpenAI + Anthropic 모델, Microsoft Foundry를 통한 자체 모델 사용 |
| **인터페이스** | 웹 앱, Slack 앱, Teams 앱, API | 데스크톱, 모바일, Slack, M365 커넥터 | 웹, 데스크톱, 브라우저 확장 프로그램, Slack, Teams | 웹 앱, Gmail 및 Chat 사이드바 | Teams, M365 앱, 웹, 모바일, Windows, Copilot Studio |
| **배포** | 클라우드(LangSmith) 또는 셀프 호스팅 | 기본적으로 로컬, 원격은 Anthropic 클라우드 | 클라우드(AWS) | 클라우드(Google) | 클라우드(Microsoft) |
| **셀프 호스팅** | ✅ [Enterprise 플랜](../enable-self-hosted-fleet.md) | ❌ | ❌ | ❌ | ❌ |
| **코드 내보내기** | ✅ [Deep Agents로 내보내기](code.md) | ❌ | ❌ | ❌ | ❌ |
| **관측 가능성** | 대규모 LangSmith 추적 및 평가 | SIEM으로 보내는 OpenTelemetry | CloudTrail + 실행 로그 | 활동 탭 + 감사 로그 | App Insights + Purview |
| **플랫폼 라이선스** | 독점 | 독점 | 독점 | 독점 | 독점 |
| **코드 내보내기 라이선스** | MIT([Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)) | 해당 없음 | 해당 없음 | 해당 없음 | 해당 없음 |

### 대상 사용자

**Fleet**은 조직 전체 사용 사례와 개인 사용 사례를 모두 지원합니다. 팀은 조직 전체에 공유할 목적별 에이전트를 만들 수 있고(예: 전체 운영 조직을 지원하는 공급업체 접수 에이전트, 월요일 아침마다 모든 어카운트 매니저의 시간을 30분씩 절약해 주는 주간 보고서 에이전트), 모든 사용자는 Fleet의 범용 기본 채팅을 통해 어떤 도구로든 어떤 작업에서든 도움을 받을 수 있습니다. 다른 플랫폼은 개인 생산성이나 특정 생태계의 자동화, 또는 둘 다에 초점을 맞추지만, 노코드 에이전트 제작과 조직 전체 공유 및 코드 내보내기를 결합한 플랫폼은 없습니다.

**Fleet**에서는 도구 수준의 승인 요구 사항도 설정할 수 있어, 에이전트가 민감한 단계를 실행하기 전에 확인을 요청합니다. [중앙 집중식 받은편지함](https://smith.langchain.com/agents/inbox)에서 작업을 검토하고, 편집하고, 승인할 수 있습니다. 이 비교에 포함된 다른 플랫폼 중 모든 에이전트를 아우르는 단일 중앙 집중식 승인 받은편지함을 제공하는 곳은 없습니다.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| 범용 채팅 에이전트 | ✅ [Fleet 채팅](https://smith.langchain.com/agents) | ✅ | ✅ | ❌ | ✅ |
| 노코드 에이전트 빌더 | ✅ | ❌ | ✅ | ✅ | ✅ |
| Slack 네이티브 통합 | ✅ [네이티브 Slack 앱](slack-app.md) | ✅ | ✅ | ⚠️ | ⚠️ (Azure Bot Service 사용) |
| Microsoft Teams 통합 | ✅ [Teams 앱](teams-app.md) | ✅ | ✅ | ❌ | ✅ |
| 예약 실행 | ✅ [스케줄](schedules.md) | ✅ | ✅ | ✅ | ✅ |
| 하위 에이전트 | ✅ [하위 에이전트](essentials.md#sub-agents) | ✅ | ✅ | ❌ | ✅ |
| 스킬 시스템 | ✅ [스킬](skills.md) | ✅ | ❌ | ❌ | ✅ (프리뷰) |
| 휴먼 인 더 루프 | ✅ [중앙 승인 받은편지함](essentials.md#human-in-the-loop) | ✅ | ✅ | ⚠️ | ⚠️ |
| MCP 클라이언트 | ✅ [원격 MCP 서버](remote-mcp-servers.md) | ✅ | ✅ | ❌ | ✅ |
| MCP와 A2A로 에이전트 호출 | ✅ [MCP와 A2A로 호출하기](mcp-a2a-endpoints.md) | ❓ | ❓ | ❓ | ✅ (프리뷰) |
| 웹 검색 | ✅ (Exa, Tavily 사용) | ✅ | ✅ | ✅ | ✅ |

### 엔터프라이즈 제어 및 접근

**Fleet**은 RBAC, 어트리뷰트 기반 접근 제어, 에이전트별 공유 권한(Clone, Run, Edit)을 제공합니다. 여기서 비교한 플랫폼 중 MCP 서버별 어트리뷰트 기반 접근 제어를 문서화한 것은 Fleet뿐입니다. 모든 플랫폼이 어떤 형태로든 RBAC를 제공하지만 세분화 수준은 서로 다릅니다.

**Fleet**에서는 워크스페이스 관리자가 워크스페이스의 모든 에이전트와 모든 사용자에 대해 주간 지출 한도를 설정하고, 개별 에이전트나 사용자에 대해 그 한도를 재정의할 수 있습니다. 엔터프라이즈 결제 옵션은 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| 역할 기반 접근 제어 | ✅ [도구별 권한을 갖춘 RBAC](../rbac.md) | ✅ | ✅ | ✅ | ✅ |
| 어트리뷰트 기반 접근 제어 | ✅ [MCP 서버 및 통합별](access-and-oversight.md#attribute-based-access-control) | ❌ | ❌ | ❌ | — |
| 에이전트별 공유 및 권한 | ✅ [에이전트별 Clone, Run, Edit 접근 권한](access-and-oversight.md#permissions-and-sharing) | ⚠️ | ✅ | ⚠️ | ✅ |
| 자격 증명 모델(고정 또는 사용자별) | ✅ [에이전트별로 구성 가능](access-and-oversight.md#agent-identity-and-credentials) | ✅ | ✅ | ✅ | ✅ |
| 지출 한도 | ✅ [에이전트별 및 사용자별 주간 한도](workspace-admin.md#set-spend-limits) | ✅ | ⚠️ | ⚠️ | ✅ |
| SCIM 프로비저닝 | ✅ | ✅ | ✅ | — | ✅ |
| 감사 추적 | ✅ [구조화된 LangSmith 트레이스](access-and-oversight.md#observability-and-audit-trail) | ✅ | ✅ | ✅ | ✅ |

### 모델 유연성

**Fleet**은 세 가지 관리형 모델 등급인 Fast, Pro, Max에서 에이전트를 실행합니다. 각 등급에 사용되는 모델은 LangChain이 선택하고 유지 관리하므로, 제공자가 아니라 에이전트가 하는 작업에 따라 등급을 선택합니다. 엔터프라이즈 배포에서는 [사용자 지정 모델](essentials.md#custom-models)도 사용할 수 있습니다. 셀프 호스팅 제공자를 포함하여 OpenAI 또는 Anthropic 채팅 명세를 통한 모든 LLM을 생태계 종속 없이 사용할 수 있습니다. Microsoft Copilot은 엄선된 여러 공급업체의 모델과 Microsoft Foundry를 통한 자체 모델 사용 경로를 제공하지만, 완전한 유연성을 얻으려면 Azure 인프라가 필요합니다. Google Workspace Studio와 Amazon Quick은 각자의 공급업체 생태계에 더 제한됩니다.

여기서 비교한 플랫폼 중 Fleet만이 엔터프라이즈 배포의 사용자 지정 모델을 통해 클라우드 제공자와 관계없이 모든 OpenAI 또는 Anthropic 호환 API 엔드포인트와 함께 작동할 수 있습니다.

### 메모리, 자체 업데이트, 학습

**Fleet** 에이전트는 전용 메모리 시스템을 사용하여 여러 대화에 걸쳐 컨텍스트를 유지할 수 있으며, 상호작용에서 학습하면서 자체 지침을 업데이트하고 도구를 추가하거나 제거할 수 있습니다. 여기서 비교한 플랫폼 중 런타임에 에이전트가 스스로를 수정하는 기능을 문서화한 것은 Fleet뿐입니다.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| 장기 메모리 | ✅ [세션 간에 유지되는 메모리 파일](essentials.md#memory) | ✅ | ✅ | ❌ | ✅ |
| 스레드 범위 컨텍스트 | ✅ | ✅ | ✅ | ✅ | ✅ |
| 스스로 업데이트하는 에이전트 | ✅ [에이전트가 도구를 추가하고, 제거하고, 자체 지침을 업데이트할 수 있음](essentials.md#self-updates) | ❌ | ❌ | ❌ | ❌ |
| 메모리 쓰기 승인 게이트 | ✅ [에이전트별로 구성 가능](manage-agent-settings.md) | ❌ | ❌ | ❌ | — |

### 관측 가능성과 거버넌스

**Fleet의** 가장 분명한 장점은 LangSmith와 기본적으로 연결된다는 점입니다. 모든 에이전트 실행이 LangSmith에 추적되므로 성능을 디버깅하고 대규모로 평가를 실행하기 쉽습니다. 다른 플랫폼은 기본적인 로깅과 감사 추적을 제공하지만, 전용 관측 가능성 플랫폼을 통한 Fleet의 LLM 인식 추적, 평가, 디버깅의 깊이에 견줄 만한 것은 없습니다.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| 네이티브 추적 | ✅ [모든 실행에 대한 LangSmith 트레이스](../observability.md) | ✅ | ⚠️ | ⚠️ | ⚠️ |
| 평가 | ✅ [LangSmith 평가](../evaluation-concepts.md) | ❌ | ❌ | ❌ | ⚠️ |

### 코드 내보내기와 호스팅

**Fleet**에서는 Fleet이 실행되는 오픈 소스 에이전트 런타임인 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview)를 통해, 만든 모든 에이전트를 코드로 내보낼 수 있습니다. 내보낸 에이전트에는 MIT 라이선스가 적용되며, Fleet과 별개로 배포하거나, 코드에서 수정하거나, [API](code.md)를 통해 자체 애플리케이션에 직접 통합할 수 있습니다. 이 비교에 포함된 다른 플랫폼은 모두 코드 내보내기 경로를 제공하지 않습니다.

**Fleet**은 이 비교에서 셀프 호스팅 배포 옵션을 갖춘 유일한 플랫폼입니다. 규정 준수 요구 사항이 있는 팀은 셀프 호스팅 및 BYOC(자체 클라우드 사용, bring your own cloud) 구성을 통해 Fleet을 전적으로 자체 인프라 안에서 실행할 수 있습니다. 다른 모든 플랫폼은 클라우드 전용 관리형 서비스입니다.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| 클라우드 호스팅 | ✅ | ⚠️ | ✅ | ✅ | ✅ |
| 셀프 호스팅 | ✅ [Enterprise 플랜](../enable-self-hosted-fleet.md) | ❌ | ❌ | ❌ | ❌ |
| 사용자 지정 모델 | ⚠️ [Enterprise 전용](essentials.md#custom-models) | ❌ | ❌ | ⚠️ | ⚠️ |
| 앱에서 에이전트 호출 | ✅ [API 접근](code.md) | ✅ | ⚠️ | ❌ | ✅ |
| 코드로 내보내기 | ✅ [Deep Agents로 내보내기](code.md) | ❌ | ❌ | ❌ | ❌ |

### 통합과 도구

✅는 통합을 사용할 수 있음을 나타냅니다. 지원되는 작업과 깊이는 플랫폼마다 다릅니다. Fleet의 기본 제공 통합 전체 목록과 각 통합으로 할 수 있는 일은 [Fleet 도구 통합](tools.md)을 참고하세요.

| 기능 | **Fleet** | **Claude Cowork** | **Amazon Quick** | **Google Workspace Studio** | **Microsoft Copilot** |
| ------- | --------- | ----------------- | ---------------- | --------------------------- | --------------------- |
| Google Workspace(Gmail, Drive, Sheets, Docs) | ✅ | ✅ | ⚠️ | ✅ | ⚠️ |
| Microsoft 365(Outlook, Teams, SharePoint, Excel) | ✅ | ✅ | ✅ | ❌ | ✅ |
| GitHub | ✅ | ✅ | ✅ | — | — |
| Slack | ✅ [네이티브](slack-app.md) | ✅ | ✅ | ⚠️ | ❌ |
| CRM(Salesforce, HubSpot) | ✅ | — | ✅ | ⚠️ | ✅ |
| 프로젝트 관리(Linear, Jira, Notion) | ✅ | ✅ | ✅ | ⚠️ | ⚠️ |
| MCP를 통한 사용자 지정 도구 | ✅ | ✅ | ✅ | ❌ | ✅ |
| 웹훅 | ✅ [웹훅](webhooks.md) | ❌ | ❌ | ⚠️ | ✅ |

가격과 SLA 정보는 [영업팀에 문의](https://www.langchain.com/contact-sales)하세요.

!!! note

    최종 업데이트: 2026년 12월 1일. 이 제품들은 빠르게 발전합니다. 변경된 내용이 있다면 이 페이지를 최신 상태로 유지할 수 있도록 [이슈를 등록](https://github.com/langchain-ai/docs/issues)해 주세요.
