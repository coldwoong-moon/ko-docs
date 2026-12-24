<!-- 원문: https://docs.langchain.com/langsmith/engine-byoc | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC의 LangSmith Engine

제공자, 저장소, 알림 구성을 포함해 BYOC 데이터 플레인에 LangSmith Engine을 설정합니다.

[BYOC](byoc.md) 데이터 플레인에서 [LangSmith Engine](engine.md)은 트레이스를 분석해 반복되는 이슈를 찾고 수정을 권장합니다. Engine은 LangChain이 설치합니다. Helm 값을 편집할 필요가 없습니다.

!!! note

    [레드팀 테스트](engine-red-teaming.md), [자동 수정 검증](engine-fix-validation.md), [목표](engine-goals.md)는 LangSmith 클라우드에서만 사용할 수 있습니다.

데이터 플레인에 Engine을 설정하려면 다음을 수행합니다.

1. LangChain 계정 팀에 문의해 데이터 플레인에 Engine을 활성화합니다.
2. 조직 관리자로 **Settings** > **Engine**으로 이동해 데이터 플레인을 선택하고 Engine을 켭니다. 그 데이터 플레인에 있는 워크스페이스에 대한 접근 권한이 필요합니다. 이 설정은 선택한 플레인의 모든 워크스페이스에 적용됩니다.
3. **Engine Model Providers**에서 [제공자를 구성하고 테스트](engine-self-hosted-model-providers.md#choose-model-providers)한 다음 **Test connection**을 통과한 제공자를 하나 이상 켭니다. 제공자를 편집하려면 조직의 `organization:manage-model-secrets`와 선택한 워크스페이스의 `issues:read`가 필요합니다. BYOC는 추론에 LangSmith Intelligence를 사용하지 않습니다.

    데이터 플레인에 Amazon Bedrock용 클라우드 ID가 구성되어 있다면 저장된 자격 증명 대신 사용할 수 있습니다. [Bedrock 리전과 모델 접근 요구 사항](engine-self-hosted-model-providers.md#choose-model-providers)을 확인하세요.

4. 워크스페이스 관리자, 워크스페이스 편집자, 또는 워크스페이스와 환경의 프로젝트에 `issues:read`와 `issues:create`를 부여하는 사용자 지정 [역할](rbac.md)을 가진 사용자로 [에이전트 환경에 Engine을 켭니다](engine-setup.md#turn-on-engine-on-self-hosted-langsmith-or-byoc).
5. (선택 사항) 첫 분석에서 Engine이 소스 코드를 사용하게 하려면 **Start analyzing**을 클릭하기 전에 소스 코드를 연결합니다. GitHub에서는 조직 관리자가 [GitHub App을 구성](engine-self-hosted-github.md#configure-the-app-on-byoc)하고 워크스페이스 사용자가 저장소를 연결합니다. GitLab에서는 워크스페이스 관리자가 [GitLab을 연결](engine-repositories.md#connect-gitlab)하고 워크스페이스 사용자가 프로젝트를 추가합니다.
6. (선택 사항) 조직 관리자로 데이터 플레인의 **Settings** > **Organization Integrations** > **Slack**에서 [Slack 앱을 구성](self-host-slack.md#create-your-slack-app-on-byoc)합니다. 그런 다음 [Slack 워크스페이스를 연결](self-host-slack.md#connect-a-slack-workspace)하고 나서 [알림 대상](engine-notifications.md#notify-a-slack-channel)을 추가합니다.

LangSmith 클라우드나 셀프 호스팅 LangSmith의 Engine 이슈를 데이터 플레인으로 옮기려면 [BYOC로 마이그레이션하기](byoc-migration.md#complete-the-engine-manual-steps)를 참고하세요.

## 함께 보기

- [셀프 호스팅의 LangSmith Engine](engine-self-hosted.md)
- [셀프 호스팅과 BYOC의 Engine용 모델 제공자 구성하기](engine-self-hosted-model-providers.md)
- [셀프 호스팅과 BYOC의 Engine용 GitHub 구성하기](engine-self-hosted-github.md)
