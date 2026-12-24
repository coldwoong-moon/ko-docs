<!-- 원문: https://docs.langchain.com/langsmith/byoc-migration | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# BYOC로 마이그레이션하기

기존 LangSmith 인스턴스의 사용자, 데이터셋, 프롬프트, 실험, Fleet 리소스, 기타 데이터를 BYOC 데이터 플레인으로 복사합니다.

[LangSmith 데이터 마이그레이션 도구](https://github.com/langchain-ai/langsmith-data-migration-tool)는 기존 LangSmith 클라우드 조직이나 [셀프 호스팅](self-hosted.md) 인스턴스의 데이터를 BYOC 데이터 플레인으로 복사합니다. 이 도구는 데이터를 옮기는 것이 아니라 복사하므로, 원본 인스턴스는 바뀌지 않으며 이전하는 동안 계속 사용할 수 있습니다.

데이터 플레인이 활성화되고 연결할 수 있게 된 뒤에 마이그레이션을 실행하세요. 데이터 플레인을 만들려면 [시작하기](byoc.md#get-started)에서 사용하는 클라우드의 온보딩 가이드를 따르세요. 트레이스 마이그레이션은 AWS에서만 사용할 수 있습니다. LangChain 팀에 문의해 일정을 잡고, 도구와 함께 진행할 [수동 단계](#move-data-the-tool-does-not-migrate)도 계획하세요.

## 지원되는 리소스

도구는 원본 인스턴스와 대상 데이터 플레인 사이에서 다음 리소스를 마이그레이션합니다.

| 리소스 | 세부 정보 |
|----------|---------|
| 사용자와 역할 | 사용자 지정 역할, 조직 구성원, 워크스페이스 멤버십. |
| 데이터셋 | 예제와 첨부 파일을 포함한 데이터셋. |
| 실험 | 데이터셋과 함께 마이그레이션되는 실험, 실험 실행, 피드백. |
| 주석 대기열 | 대기열 구성과 설정. 마이그레이션된 대기열은 빈 상태로 시작합니다. |
| 자동화 규칙 | 대상 프로젝트에 매핑된 프로젝트 자동화 규칙. |
| 프롬프트 | 전체 커밋 기록을 포함한 프롬프트. |
| 차트 | 모니터링 차트와 대시보드. |
| 사용자 지정 모델 요금 | 워크스페이스에서 사용자 지정한 모델 가격 항목. |
| Engine 이슈 | 에이전트 환경별 Engine 구성과 탐지된 이슈. 이슈는 제안된 수정을 포함한 메타데이터로 마이그레이션되며, 연결된 트레이스나 풀 리퀘스트는 포함되지 않습니다. |
| Fleet | 에이전트, 공유 스킬, MCP 서버, 통합, 인증 제공자, 일정, 트리거, 웹훅, 사용량 한도, 샌드박스 정책, 워크스페이스 시크릿. |
| Context Hub | 파일, 저장소 메타데이터, 커밋 기록, 커밋 태그를 포함한 Context Hub 에이전트와 스킬. |

리소스 유형마다 자체 명령, 플래그, 주의 사항이 있습니다. 명령 레퍼런스는 [도구 README](https://github.com/langchain-ai/langsmith-data-migration-tool/blob/main/README.md)를 참고하세요.

## 도구로 마이그레이션하기

1. **도구 설치하기**

    `uv`, `uvx`, `pip` 중 하나로 최신 릴리스를 설치합니다. 현재 설치 명령은 [설치](https://github.com/langchain-ai/langsmith-data-migration-tool#installation)를 참고하세요.

    설치를 확인합니다.

    ```bash
    langsmith-migrator --help
    ```

2. **대상 워크스페이스 만들기**

    워크스페이스 ID는 인스턴스마다 다르므로 먼저 데이터 플레인에 대상 워크스페이스를 만듭니다. 각 워크스페이스를 만들 때 데이터 플레인을 선택하세요. 생성한 뒤에는 워크스페이스를 다른 데이터 플레인으로 옮길 수 없습니다. [조직, 데이터 플레인, 워크스페이스](byoc-usage.md#organizations-data-planes-and-workspaces)를 참고하세요.

    마이그레이션 명령은 워크스페이스 쌍마다 실행됩니다. 쌍마다 반복하세요.

3. **대상 에이전트 환경 만들기**

    자동화 규칙, 차트, Engine 이슈를 마이그레이션하기 전에 필요한 [에이전트 환경](agent-environments.md)을 대상 워크스페이스에 만듭니다. 각 환경의 트레이서 세션 이름은 LangSmith가 할당하므로, 도구가 원본 프로젝트를 이름으로 환경과 짝지을 수 없습니다. 이후 단계에서 명시적으로 매핑하세요.

4. **연결 정보 구성하기**

    원본과 대상의 자격 증명과 엔드포인트를 설정합니다.

    ```bash
    export LANGSMITH_OLD_API_KEY="<source_instance_key>"
    export LANGSMITH_NEW_API_KEY="<data_plane_key>"
    export LANGSMITH_OLD_BASE_URL="<source_instance_api_url>"
    export LANGSMITH_NEW_BASE_URL="https://<data_plane_host>"
    export LANGSMITH_VERIFY_SSL=true
    ```

    !!! note

        `OLD`는 현재 LangSmith 배포를, `NEW`는 대상 BYOC 데이터 플레인을 가리킵니다.

        - **`LANGSMITH_OLD_API_KEY`**: 마이그레이션할 모든 리소스를 읽을 권한이 있는 현재 배포의 API 키입니다. [smith.langchain.com](https://smith.langchain.com)의 LangSmith 클라우드에서는 **Settings > API Keys**에서 만듭니다. 다른 클라우드 리전이나 셀프 호스팅 인스턴스에서는 그 배포의 UI를 사용합니다.
        - **`LANGSMITH_NEW_API_KEY`**: BYOC 조직을 호스팅하는 LangSmith UI의 **Settings > API Keys**에서 만든 API 키입니다. 클라우드별 URL은 [리전과 클라우드 제공자](byoc.md#regions-and-cloud-providers)를 참고하세요. 범위를 대상 BYOC 데이터 플레인의 워크스페이스로 지정합니다. [API 키 만들기](create-account-api-key.md#api-keys)를 참고하세요.
        - **`LANGSMITH_OLD_BASE_URL`**: 현재 배포의 API URL입니다. GCP US의 LangSmith 클라우드에서는 `https://api.smith.langchain.com`을 사용합니다. 다른 클라우드 리전에서는 그 [리전 API URL](create-account-api-key.md#configure-the-sdk)을 사용합니다. 셀프 호스팅 LangSmith에서는 인스턴스의 API URL을 사용합니다.
        - **`LANGSMITH_NEW_BASE_URL`**: `https://`를 포함한 대상 BYOC 데이터 플레인의 API URL입니다. **Settings > Data Planes**에서 찾을 수 있습니다. [데이터 플레인 엔드포인트 찾기](byoc-usage.md#find-your-data-plane-endpoint)를 참고하세요.

    !!! warning

        대상 키는 대상 데이터 플레인의 워크스페이스로 범위가 지정되어야 합니다. 조직 범위 키는 동작하지 않습니다.

        소유자가 있는 Fleet 에이전트를 마이그레이션하려면 개인 액세스 토큰(`lsv2_pt_*`)을 대상 키로 사용하세요. 워크스페이스 API 키에는 사용자 ID가 없으므로 이 키로 만든 에이전트에는 소유자가 없습니다.

5. **두 연결 모두 테스트하기**

    ```bash
    langsmith-migrator test
    ```

6. **원본 프로젝트를 에이전트 환경에 매핑하기**

    자동화 규칙, 차트, Engine 이슈는 프로젝트를 ID로 참조하는데, ID는 인스턴스마다 다릅니다. 매핑이 없으면 도구는 이름으로 프로젝트를 짝짓고, 짝지을 수 없는 원본 프로젝트에 대해서는 에이전트 환경을 사용하는 대신 새 대상 프로젝트를 만듭니다.

    프로젝트를 환경에 매핑하려면 다음을 수행합니다.

    1. 원본 프로젝트 ID를 나열합니다.

        ```bash
        langsmith-migrator list-projects --source
        ```

    1. 각 대상 에이전트 환경에 대해 [에이전트 환경을 조회](resolve-an-agent.md#resolve-an-agent-and-query-its-runs)하고 반환된 `session_id`를 복사합니다. 이 값이 환경의 `tracer_session_id`입니다.
    1. 각 원본 프로젝트 ID를 키로, 대상 환경의 `tracer_session_id`를 값으로 하는 매핑을 JSON 파일에 저장합니다.

        ```json
        {
          "<source-project-id>": "<environment-tracer-session-id>"
        }
        ```

    마이그레이션을 실행할 때 `--project-mapping`으로 파일을 전달합니다. `migrate-all`, `rules`, `charts`, `issues` 명령이 이를 받습니다. 대신 대화형으로 프로젝트를 매핑하려면 `--map-projects`를 사용하세요.

7. **마이그레이션 실행하기**

    모든 리소스 유형을 차례로 진행하려면 대화형 마법사를 사용합니다.

    ```bash
    langsmith-migrator migrate-all --project-mapping mapping.json
    ```

    리소스 유형을 하나씩 마이그레이션하려면 대신 `datasets`, `prompts`, `fleet` 같은 해당 명령을 실행합니다. 쓰지 않고 단계를 미리 보려면 `--dry-run`을, 자세한 출력을 보려면 `-v`를 추가합니다. 이전 세션에서 대기 중이거나 실패한 항목을 다시 시도하려면 `langsmith-migrator resume`을 사용합니다.

    명령별 플래그, 워크스페이스 매핑, 프로젝트 매핑은 [도구 README](https://github.com/langchain-ai/langsmith-data-migration-tool/blob/main/README.md)를 참고하세요.

## Fleet 수동 단계 완료하기

[Fleet](fleet/index.md) 리소스는 `fleet` 명령으로 마이그레이션되지만 일부 값은 인스턴스를 넘어갈 수 없습니다. 마이그레이션한 뒤 대상 워크스페이스에서 다음을 완료하세요.

- **시크릿 값 다시 입력하기**: Fleet API는 시크릿 값을 반환하지 않습니다. 도구는 워크스페이스 시크릿과 인증 제공자 클라이언트 시크릿을 빈 자리 표시자로 만듭니다.
- **OAuth 연결 다시 인증하기**: Gmail, Slack, GitHub 같은 사용자별 에이전트 연결은 개별 사용자 토큰에 묶여 있습니다. 각 사용자가 다시 연결해야 합니다.
- **에이전트 다시 공유하기**: 사용자별 접근 목록에는 대상에 존재하는 사용자 ID만 유지됩니다. 도구가 제거한 사용자를 보고합니다.
- **에이전트 모델 확인하기**: 대상 카탈로그에 원본 모델이 없으면 도구가 다른 모델로 대체합니다. 대체한 내역은 모두 로그에 남깁니다.
- **인프라 수준 설정 구성하기**: OAuth 제공자, GitHub App, Slack 앱은 `Settings > Oauth Providers`와 `Fleet > Integrations` UI에서 다시 만들 수 있습니다.

Fleet 마이그레이터는 대상에 이미 있는 리소스를 덮어쓰지 않으므로 `fleet`을 다시 실행해도 안전합니다.

## Engine 수동 단계 완료하기

[Engine](engine.md) 이슈는 `issues` 명령으로 마이그레이션됩니다. `--project-mapping`을 전달하면 명령이 프로젝트 매핑을 사용합니다. 전달하지 않으면 Engine 데이터가 있지만 이름으로 짝지을 수 없는 원본 프로젝트마다 대상 프로젝트를 만듭니다. 이슈는 메타데이터로만 마이그레이션되며, 대상에 이미 있는 이슈와 프로젝트 구성은 건너뜁니다.

데이터 플레인에서 Engine을 실행하려면 다음 단계를 순서대로 완료하세요.

1. **데이터 플레인에 Engine 활성화하기**: LangChain 운영자가 데이터 플레인에 Engine을 활성화합니다. LangChain 계정 팀에 문의해 요청하세요.
2. **Engine 켜기**: 조직 관리자가 **Settings** > **Engine**으로 이동해 데이터 플레인을 선택하고 Engine을 켭니다.
3. **모델 제공자 설정하기**: 대상 데이터 플레인에서 조직 관리자가 제공자 자격 증명을 추가하거나 구성된 클라우드 ID를 사용합니다. 자격 증명은 마이그레이션되지 않습니다. **Test connection**을 실행한 다음 통과한 제공자를 하나 이상 켭니다. [BYOC의 Engine](engine-byoc.md)을 참고하세요.
4. **GitHub 다시 연결하기**: 대상에서 GitHub App을 구성한 다음 Engine을 사용하는 각 에이전트 환경에서 저장소를 다시 연결합니다. 저장소 설정은 마이그레이션되지만 대상에 GitHub 연결이 있어야 동작합니다. [BYOC의 Engine용 GitHub 구성하기](engine-self-hosted-github.md#configure-the-app-on-byoc)를 참고하세요.
5. **알림 대상 다시 만들기**: Slack 앱을 연결하고 Slack, Jira, 웹훅 대상을 다시 추가합니다. [Engine 알림](engine-notifications.md)을 참고하세요.
6. **Engine이 트레이스를 다시 탐지하게 하기**: 마이그레이션된 이슈에는 연결된 트레이스, 풀 리퀘스트, 제안된 조치가 없습니다. Engine은 데이터 플레인의 트레이스를 분석하면서 새 트레이스를 이슈에 연결합니다.

## 도구가 마이그레이션하지 않는 데이터 옮기기

### 트레이스(Traces)

트레이스 마이그레이션은 AWS에서만 사용할 수 있습니다. AWS에서는 LangChain 팀에 문의해 BYOC 데이터 플레인으로의 트레이스 마이그레이션 일정을 잡으세요. 데이터 마이그레이션 도구는 트레이스를 마이그레이션하지 않습니다.

과거 트레이스의 별도 사본을 보관하려면 S3 호환 버킷으로 [대량 내보내기](data-export.md)를 하세요.

추적되는 에이전트를 옮기려면 데이터 플레인의 워크스페이스로 범위를 지정한 API 키를 만든 다음, 각 에이전트가 가리키는 대상을 바꿉니다.

- **한 번에 전환하기**: `LANGSMITH_ENDPOINT`를 데이터 플레인 엔드포인트로, `LANGSMITH_API_KEY`를 새 키로 설정합니다. [데이터 플레인으로 추적하기](byoc-usage.md#trace-to-a-data-plane)를 참고하세요.
- **이중 추적하기**: 전환하는 동안 이전 인스턴스와 데이터 플레인 양쪽에 씁니다. [여러 엔드포인트로 추적하기](byoc-usage.md#trace-to-multiple-endpoints)를 참고하세요.

### 배포된 에이전트

기존 인스턴스에서 실행되는 에이전트를 데이터 플레인의 워크스페이스에 다시 배포합니다. LangSmith UI나 API를 사용하세요. 데이터 플레인 클러스터에서 서비스 계정, 이미지 풀 시크릿, 기타 리소스를 다시 만들어야 할 수도 있습니다.

에이전트 데이터베이스와 캐시는 다음 중 하나를 선택합니다.

- 데이터 플레인에 새 인스턴스를 만들고 다시 배포한 에이전트가 이를 가리키게 합니다. 빈 상태로 시작하거나 이전 인스턴스의 백업에서 복원합니다.
- 다시 배포한 에이전트가 기존 데이터베이스 인스턴스를 가리키게 하고, 네트워크 피어링이나 클라우드의 비공개 엔드포인트 서비스(AWS PrivateLink, GCP Private Service Connect, Azure Private Link) 같은 비공개 연결로 데이터 플레인 클러스터에서 연결합니다.

자세한 내용은 [에이전트 배포하기](deploy-overview.md)를 참고하세요.

### Insights 보고서

[Insights](insights.md) 보고서는 인스턴스 간에 마이그레이션되지 않습니다. 보고서를 보관하려면 LangSmith UI에서 세부 정보를 열고 **Download**를 선택하세요.

## 함께 보기

- [BYOC 개요](byoc.md)
- [BYOC 사용하기](byoc-usage.md)
- [트레이스 데이터 대량 내보내기](data-export.md)
