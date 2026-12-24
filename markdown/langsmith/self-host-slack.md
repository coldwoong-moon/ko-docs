<!-- 원문: https://docs.langchain.com/langsmith/self-host-slack | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅과 BYOC LangSmith를 Slack에 연결하기

셀프 호스팅 LangSmith나 BYOC 데이터 플레인에서 Engine과 알림 통지를 위한 자체 Slack 앱을 구성합니다.

LangSmith는 직접 만든 Slack 앱을 통해 [Engine 알림](https://docs.langchain.com/langsmith/engine-notifications)과 [알림 통지](alerts.md)를 Slack으로 보냅니다. 셀프 호스팅 설치 또는 BYOC 데이터 플레인마다 이 설정을 한 번 완료하세요. 그러면 사용자가 앱 자격 증명을 직접 제공하지 않고 해당 앱으로 [Slack 워크스페이스를 연결](#connect-a-slack-workspace)합니다.

- **BYOC**: Organization Admin이 LangSmith UI에서 앱의 자격 증명을 저장합니다. [BYOC에서 Slack 앱 만들기](#create-your-slack-app-on-byoc)를 참고하세요.
- **셀프 호스팅**: 운영자가 배포에서 앱의 자격 증명을 구성합니다. [셀프 호스팅에서 Slack 앱 만들기](#create-your-slack-app-on-self-hosted)를 참고하세요.

<a id="configure-the-slack-app-on-byoc"></a>

## BYOC에서 Slack 앱 만들기

BYOC 데이터 플레인에서는 Slack 앱을 만들고 조직 설정에 자격 증명을 저장합니다. 환경 변수나 Helm 값은 설정하지 않습니다. 앱과 워크스페이스 연결은 선택한 데이터 플레인에만 적용됩니다. 다른 데이터 플레인과 LangSmith Cloud는 영향을 받지 않습니다.

앱을 구성하려면 데이터 플레인을 소유한 조직에서 `organization:manage` 권한이 필요합니다.

앱을 구성하려면 다음과 같이 하세요.

1. LangSmith에서 **Settings** > **Organization Integrations** > **Slack**으로 이동해 데이터 플레인을 선택하세요.
2. **Configure Slack App**을 클릭하세요. **Set up Slack App** 대화 상자가 열립니다.
3. **Callback URL**을 확인하세요. 기본값은 `https://<data-plane-host>/v1/platform/slack/callback`입니다. 데이터 플레인이 사용자 지정 인그레스를 사용한다면 매니페스트를 복사하기 전에 URL을 업데이트하세요. URL은 HTTPS를 사용해야 하며 쿼리 문자열이나 프래그먼트가 없어야 합니다.
4. **Copy Slack App manifest**를 클릭한 다음 **Create App in Slack**을 클릭하세요. Slack에서 **Create New App** > **From a manifest**를 선택하고, 매니페스트를 **JSON** 탭에 붙여 넣은 다음, 앱을 만들고 설치하세요. 매니페스트에는 이미 콜백 URL이 포함되어 있습니다.
5. 새 Slack 앱에서 **Basic Information** > **App Credentials**를 여세요. **Client ID**와 **Client Secret**을 대화 상자에 복사한 다음 저장하세요. App ID나 Signing Secret이 아니라 Client ID를 사용하세요.

LangSmith는 자격 증명을 암호화해 저장하며 다시 표시하지 않습니다. 나중에 변경하려면 **Edit or replace Slack App**을 클릭하세요. 제거하려면 **Delete configuration**을 클릭하세요.

앱을 저장한 후 [Slack 워크스페이스를 연결](#connect-a-slack-workspace)하세요. 워크스페이스를 연결하려면 `organization:read` 권한이 필요합니다.

<a id="create-your-slack-app"></a>

## 셀프 호스팅에서 Slack 앱 만들기

셀프 호스팅 LangSmith에서는 운영자가 Slack 앱을 만들고 배포에서 구성합니다. 운영자는 LangSmith 배포를 관리하는 사람입니다. 배포는 OAuth 코드를 교환하고 Slack으로 직접 알림을 보냅니다. LangSmith는 앱 자격 증명과 암호화된 워크스페이스 봇 토큰을 배포에 저장합니다.

인스턴스에 Slack이 구성되어 있지 않으면 운영자에게 문의하세요. 이 안내는 조직 설정과 각 에이전트 환경의 Engine **Notifications** 설정에 있는 **Slack** 탭에 나타납니다. 운영자는 아래의 설정 안내를 따릅니다.

!!! note

    이 연결에는 LangSmith 셀프 호스팅 v0.17 이상이 필요합니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- **배포 접근:** LangSmith 플랫폼 백엔드를 구성하고 재시작할 권한. Kubernetes의 경우 LangSmith가 실행되는 네임스페이스에 대한 접근 권한.
- **Slack 접근:** 알림을 받을 Slack 워크스페이스에서 앱을 만들고 설치할 권한. 워크스페이스가 앱 설치를 제한한다면 관리자 승인을 받으세요.
- **LangSmith 접근:** Slack 워크스페이스를 연결하려면 `organization:read` 권한, 연결을 해제하려면 `organization:integrations:manage` 권한. 운영자가 배포를 구성한 후에 연결하세요.
- **네트워크 접근:** 백엔드에서 Slack으로의 HTTPS 접근과 브라우저에서 배포의 HTTPS 콜백으로의 접근. [네트워크 접근 허용하기](#allow-network-access)를 참고하세요.

운영자는 배포용 Slack 앱 하나를 만듭니다. [앱 매니페스트](https://docs.slack.dev/reference/app-manifest/)는 봇을 만들고 권한을 설정하는 JSON 구성입니다. 사용자는 워크스페이스를 연결할 때 이 앱을 재사용하며, 사용자나 프로젝트마다 앱을 만들지 않습니다.

앱을 만들려면 다음과 같이 하세요.

1. 아래 JSON을 복사하고 `oauth_config.redirect_urls`의 URL을 바꾸세요. 표준 인그레스에서는 LangSmith를 열 때 사용하는 URL에 `/api/v1/platform/slack/callback`을 덧붙이세요. 예를 들어 `https://langsmith.example.com`은 `https://langsmith.example.com/api/v1/platform/slack/callback`이 됩니다. LangSmith가 `https://langsmith.example.com/langsmith`에서 실행된다면 `https://langsmith.example.com/langsmith/api/v1/platform/slack/callback`을 사용하세요. 사용자 지정 인그레스나 별도의 API 호스트를 사용한다면 배포의 Slack 콜백에 도달하는 HTTPS URL을 사용하세요.
2. [Your Apps](https://api.slack.com/apps)를 열고 **Create New App**을 선택하세요. **From a manifest**를 선택한 다음 **Continue**를 클릭하세요.
3. **JSON** 탭을 선택하고, 편집한 매니페스트를 붙여 넣고, Slack 워크스페이스를 선택하세요. **Next**를 클릭하세요.
4. 다섯 가지 권한을 검토하고 **Create and Install**을 클릭하세요. Slack 인증이나 관리자 승인 프롬프트가 있으면 완료하세요.
5. 새 앱의 **Basic Information** > **App Credentials**를 여세요. **Show**로 시크릿을 표시해 **Client ID**와 **Client Secret**을 복사하세요. 배포의 시크릿 관리자에 저장하세요. App ID나 Signing Secret이 아니라 Client ID를 사용하세요. 이 자격 증명은 LangChain에 보내지 않습니다.

```json
{
  "display_information": {
    "name": "LangSmith Notifications",
    "description": "Engine and alert notifications from your LangSmith deployment"
  },
  "features": {
    "bot_user": {
      "display_name": "LangSmith Notifications",
      "always_online": false
    }
  },
  "oauth_config": {
    "redirect_urls": [
      "https://langsmith.example.com/api/v1/platform/slack/callback"
    ],
    "scopes": {
      "bot": [
        "chat:write",
        "channels:read",
        "channels:join",
        "groups:read",
        "reactions:write"
      ]
    }
  },
  "settings": {
    "org_deploy_enabled": false,
    "socket_mode_enabled": false,
    "token_rotation_enabled": false
  }
}
```

매니페스트에는 자격 증명이 아니라 구성이 들어 있습니다. Slack은 앱을 만든 후 앱 자격 증명을 생성합니다. 매니페스트는 셀프 호스팅 LangSmith가 요청하는 다섯 가지 봇 스코프를 구성합니다.

- **`chat:write`**: 알림 메시지를 보냅니다.
- **`channels:read`**: 채널 선택기에 공개 채널을 나열합니다.
- **`channels:join`**: 필요한 경우 알림을 전달할 때 선택한 공개 채널에 참여합니다.
- **`groups:read`**: 봇이 초대된 비공개 채널을 나열합니다.
- **`reactions:write`**: 이모지 반응을 추가하고 제거합니다. 현재 알림 전달에는 이 권한을 사용하지 않습니다.

토큰 교체를 비활성화된 상태로 유지하세요. 통합은 봇 토큰을 저장하며 교체되는 토큰을 새로 고치지 않습니다. Socket Mode는 비활성화된 상태로 두세요. 알림 전달에는 Event Subscriptions와 앱 수준 토큰이 필요하지 않습니다.

Slack에서 앱을 만들거나 설치해도 LangSmith에 연결되지는 않습니다. [배포를 구성](#configure-your-deployment)한 후 [Slack 워크스페이스 연결하기](#connect-a-slack-workspace)를 완료하세요. LangSmith는 이 인증 흐름을 통해 워크스페이스 봇 토큰을 받아 저장하므로 봇 토큰을 배포에 복사하지 않습니다.

### 배포 구성하기

배포의 [환경 변수 구성](self-host-environment-variables.md)을 사용해 LangSmith 플랫폼 백엔드에서 다음 변수를 구성하세요.

| 변수 | 값 |
| --- | --- |
| `LANGSMITH_SLACK_CLIENT_ID` | Slack 앱의 Client ID. |
| `LANGSMITH_SLACK_CLIENT_SECRET` | 시크릿에서 제공되는 Slack 앱의 Client Secret. |
| `LANGSMITH_SLACK_REDIRECT_URI` | Slack에 저장된 정확한 HTTPS 콜백 URL. |
| `LANGSMITH_URL` | 배포의 브라우저용 URL. 알림 링크와 인증 후 복귀에 이 URL을 사용합니다. |

EKS 배포를 포함한 Helm 배포에서는 `platformBackend.deployment.extraEnv`를 통해 앱 자격 증명을 구성하세요.

먼저 LangSmith가 실행되는 네임스페이스에 Kubernetes Secret을 만드세요. 시크릿 오퍼레이터를 사용한다면 해당 오퍼레이터로 `client-id`와 `client-secret` 키가 있는 `slack-app-credentials`를 프로비저닝하세요. 수동으로 만들려면 다음을 `slack-app-secret.yaml`로 저장하고 자리표시자 세 개를 모두 바꾸세요. 자격 증명이 있는 파일은 버전 관리에 넣지 마세요.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: slack-app-credentials
  namespace: "<your-langsmith-namespace>"
type: Opaque
stringData:
  client-id: "<your-slack-client-id>"
  client-secret: "<your-slack-client-secret>"
```

Secret을 적용하세요.

```bash
kubectl apply -f slack-app-secret.yaml
```

다음으로 이 항목을 기존 Helm 값 파일에 병합하세요. 기존 `platformBackend.deployment.extraEnv` 항목은 유지하세요. 콜백 URL을 매니페스트에서 사용한 것과 같은 URL로 바꾸세요.

```yaml
platformBackend:
  deployment:
    extraEnv:
      - name: LANGSMITH_SLACK_CLIENT_ID
        valueFrom:
          secretKeyRef:
            name: slack-app-credentials
            key: client-id
      - name: LANGSMITH_SLACK_CLIENT_SECRET
        valueFrom:
          secretKeyRef:
            name: slack-app-credentials
            key: client-secret
      - name: LANGSMITH_SLACK_REDIRECT_URI
        value: "https://langsmith.example.com/api/v1/platform/slack/callback"
```

차트는 호스트 이름 구성에서 `LANGSMITH_URL`을 설정합니다. `config.hostname`을 구성하고, UI가 별도의 호스트를 사용하면 `config.frontendHostname`을, 필요에 따라 `config.basePath`를 구성하세요. `extraEnv`나 `commonEnv`를 통해 중복된 `LANGSMITH_URL`을 추가하지 마세요.

배포 절차에 따라 업데이트한 값을 적용하세요. Helm을 직접 관리한다면 기존 릴리스 이름, 네임스페이스, 차트 버전, 전체 값 파일을 사용하세요.

```bash
helm upgrade <release-name> langchain/langsmith \
  --namespace <your-langsmith-namespace> \
  --version <your-chart-version> \
  --values <path-to-your-existing-values-file> \
  --wait
```

지원되는 LangSmith 릴리스가 포함된 차트 버전을 사용하세요. 업그레이드 사전 요구 사항은 [셀프 호스팅 배포 업그레이드하기](self-host-upgrades.md)를 참고하세요.

기존 `API_KEY_SALT` 암호화 시크릿을 API와 알림 워커 간에 일관되게 유지하세요. 이들은 저장된 봇 토큰을 암호화하고 복호화하는 데 이 시크릿을 사용합니다. [기존 시크릿 사용하기](self-host-using-an-existing-secret.md)를 참고하세요.

플랫폼 백엔드 롤아웃이 완료될 때까지 기다린 다음 LangSmith를 새로 고치세요. Helm 값을 변경하지 않고 Secret을 변경했다면 새 자격 증명을 로드하도록 플랫폼 백엔드를 재시작하세요. 구성이 완료되면 조직의 **General** 설정에 있는 **Slack** 섹션에 **Connect Slack**이 표시됩니다.

백엔드는 앱 자격 증명이 있고 콜백 URL이 유효한지 확인합니다. Slack은 인증 중에 자격 증명을 검증합니다. 자격 증명이 잘못되어도 **Connect Slack**이 표시될 수 있으며, 연결하려고 할 때 실패합니다.

앱 자격 증명을 변경하거나 제거해도 저장된 워크스페이스 연결이나 알림 대상은 삭제되지 않습니다. 이전에 저장된 봇 토큰은 계속 알림을 전달할 수 있습니다. 전달을 중지하려면 워크스페이스 연결을 해제하거나 알림 대상을 삭제하세요.

### 네트워크 접근 허용하기

이 통합을 위해 다음 연결을 허용하세요.

- **백엔드:** OAuth 교환, 채널 조회, 알림을 위한 `slack.com`의 Slack Web API로의 아웃바운드 HTTPS.
- **브라우저:** Slack과 배포의 콜백 URL 및 UI에 대한 접근.

Slack은 브라우저를 콜백으로 리디렉션합니다. 알림 전달을 위해 Slack이 배포에 인바운드로 네트워크 접근할 필요는 없습니다.

## Slack 워크스페이스 연결하기

Slack 워크스페이스 연결은 LangSmith 조직에 속하므로 여러 에이전트 환경에서 재사용할 수 있습니다.

1. LangSmith 인스턴스를 열고 조직의 Slack 설정으로 이동하세요.

    - **BYOC**: **Settings** > **Organization Integrations** > **Slack**으로 이동해 데이터 플레인을 선택하세요.
    - **셀프 호스팅**: **Settings** > 조직의 **General** 설정으로 이동하세요.

2. **Slack** 아래에서 **Connect Slack**을 클릭하세요. Engine이나 알림 통지를 구성할 때 채널 선택기에서 연결할 수도 있습니다.
3. Slack 워크스페이스를 선택하고, 앱이 요청한 권한을 검토하고, **Allow**를 클릭하세요. 필요한 경우 관리자 승인을 완료하세요.
4. 브라우저가 LangSmith 인스턴스로 돌아오고 워크스페이스가 **Connected**로 표시되는지 확인하세요. 알림 설정에서 해당 워크스페이스와 채널을 선택하세요. 비공개 채널은 먼저 구성한 Slack 앱을 채널에 초대한 다음 선택기를 새로 고치세요. 필요한 경우 LangSmith는 첫 메시지를 전달할 때 선택한 공개 채널에 참여합니다.
5. 필요한 이벤트 유형과 최소 이슈 심각도로 대상을 저장하세요. [Engine 알림 구성하기](https://docs.langchain.com/langsmith/engine-notifications#notify-a-slack-channel) 또는 [알림 통지 구성하기](alerts.md#step-4-configure-notification-channel)를 참고하세요.

## 전달 확인하기

대상을 저장해도 테스트 메시지는 전송되지 않습니다. Engine 대상은 이벤트 유형과 최소 이슈 심각도에 맞는 새 이벤트에 대해 알림을 보냅니다. 대상을 저장해도 기존 이슈에서는 새 알림이 발생하지 않습니다.

Engine 대상을 확인하려면 다음과 같이 하세요.

1. 테스트 에이전트 환경에서 `issue.created`에 대한 Slack 대상을 저장하세요. **Notify when** 아래에서 **Issue created**를 선택하세요. 테스트하는 동안 **Minimum issue severity**를 **All severities**로 설정하세요.
2. [테스트 환경에서 Engine](https://docs.langchain.com/langsmith/engine-setup#turn-on-engine-on-self-hosted-langsmith-or-byoc)을 활성화하고 새 트레이스를 분석하게 하세요. Engine이 새 이슈를 만들 때까지 기다리세요. Engine이 새 이슈를 찾지 못하면 보낼 `issue.created` 알림이 없습니다.
3. 선택한 채널에 메시지가 도착하고 **View issue**가 셀프 호스팅 인스턴스를 여는지 확인하세요.

새 Engine 이슈를 기다리지 않고 Slack 전달을 확인하려면 테스트 에이전트 환경의 알림 설정에서 Slack 대상을 구성하세요. **Send Test Notification**을 클릭하고 선택한 채널을 확인하세요. [알림 통합 테스트하기](alerts.md#2-test-the-integration)를 참고하세요. 이 방법은 Engine의 이벤트 생성이 아니라 Slack 연결을 확인합니다.

Slack 알림은 배포 외부의 선택한 워크스페이스로 콘텐츠를 보냅니다. Engine 메시지에는 이슈 제목, 설명, 심각도, 에이전트 환경 정보, 링크, 반복 차트가 포함될 수 있습니다. 알림 메시지에는 알림과 워크스페이스 이름, 메트릭 값, 임계값, 링크가 포함됩니다. 해당 콘텐츠에 적합한 접근 권한이 있는 채널을 선택하세요. [Engine 알림 형식](https://docs.langchain.com/langsmith/engine-notifications#notify-a-slack-channel)과 [알림 통지 형식](alerts.md#notification-format)을 참고하세요.

## 연결 문제 해결하기

- **Slack이 구성되지 않음:** 운영자에게 문의하세요. 릴리스가 연결을 지원하고 세 Slack 환경 변수가 모두 설정되었는지 확인하세요. 백엔드를 재시작한 후 UI를 새로 고치세요.
- **Slack 구성을 사용할 수 없음:** UI가 백엔드의 구성을 로드하지 못했습니다. 페이지를 새로 고치고 운영자에게 백엔드를 확인하게 하세요. 이 메시지는 앱 자격 증명이 없다는 뜻이 아닙니다.
- **백엔드 파드가 시작되지 않음:** `slack-app-credentials`가 LangSmith와 같은 네임스페이스에 존재하고 `client-id`와 `client-secret`을 모두 포함하는지 확인하세요.
- **Slack이 앱 자격 증명을 거부함:** 같은 Slack 앱에서 Client ID와 Client Secret을 복사하세요. 배포 Secret을 업데이트하고, 플랫폼 백엔드를 재시작하고, **Connect Slack**을 다시 시작하세요.
- **인증을 시작할 수 없음:** 앱에 봇 사용자, 나열된 모든 스코프, 선택한 워크스페이스에 설치할 권한이 있는지 확인하세요.
- **Slack이 리디렉션 불일치를 보고함:** `LANGSMITH_SLACK_REDIRECT_URI`가 스킴, 호스트, 포트, 경로를 포함해 저장된 Slack Redirect URL과 일치하는지 확인하세요.
- **돌아온 후 인증이 실패함:** **Connect Slack**을 다시 시작하세요. 인증 상태는 10분 후 만료됩니다. 브라우저의 콜백 접근, 백엔드의 Slack 접근, 구성된 앱 자격 증명을 확인하세요. 토큰 교체를 비활성화된 상태로 유지하세요.
- **비공개 채널이 없음:** 구성한 Slack 앱을 채널에 초대한 다음 선택기를 새로 고치세요.
- **메시지가 도착하지 않음:** Slack Web API 접근, API와 워커의 암호화 시크릿 일치 여부, 대상의 이벤트 및 심각도 필터를 확인하세요. 누군가 Slack에서 앱을 제거했다면 워크스페이스를 다시 연결하세요.
- **링크가 잘못된 호스트를 엶:** 배포의 브라우저용 URL 구성을 수정하세요.

## 함께 보기

- [셀프 호스팅 LangSmith의 Engine](engine-self-hosted.md)
- [Engine 알림](https://docs.langchain.com/langsmith/engine-notifications)
- [알림](alerts.md)
- [이그레스 구성하기](self-host-egress.md)
