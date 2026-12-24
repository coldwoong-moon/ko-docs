<!-- 원문: https://docs.langchain.com/langsmith/engine-notifications | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Engine 알림

LangSmith Engine 알림을 Slack, Jira Automation, 웹훅 엔드포인트로 보냅니다.

[LangSmith Engine](engine.md)은 새 권장 사항을 만들거나, 기존 권장 사항에 새 트레이스를 연결하거나, 실행을 완료하지 못했을 때 알려 줄 수 있습니다. 알림은 Engine이 발견한 내용을 팀이 이미 지켜보는 도구로 가져오므로, 누군가 **Engine** 페이지를 열 때까지 기다리지 않고 새 권장 사항이 나타나는 대로 분류할 수 있습니다. 알림은 **Slack 채널**, **Jira Automation 수신 웹훅**, **HTTP 웹훅 엔드포인트**로 전달할 수 있습니다. 대상마다 이벤트 유형과 최소 우선순위가 따로 있으므로, 긴급한 권장 사항은 호출용 웹훅으로 보내면서 모든 권장 사항은 Slack 채널로 보낼 수 있습니다.

## 대상 추가하기

알림 대상은 에이전트 환경별로 구성합니다. 에이전트의 **Engine** 페이지에서 페이지 상단의 환경 전환기로 환경을 선택한 다음 **Configure Engine**을 클릭합니다. **Notifications**에서 **Add**를 클릭합니다. 대상이 없으면 편집기가 자동으로 열립니다. 대상마다 다음을 선택합니다.

- **대상 유형**: **Slack**, **Jira**, **Webhook** 탭 중 하나를 선택합니다. [Slack 채널에 알리기](#notify-a-slack-channel), [Jira 작업 항목 만들기](#create-jira-work-items), [웹훅으로 보내기](#send-to-a-webhook)를 참고하세요.
- **Notify when**: 알림을 트리거하는 [이벤트 유형](#event-types)입니다.
- **Minimum issue severity**: 어떤 알림을 보낼지 결정하는 [심각도 필터](#severity-filtering)입니다.

[나중을 위해 저장](engine-recommendations.md#save-a-recommendation-for-later)한 권장 사항에 새 트레이스가 연결될 때 Slack 메시지를 받으려면, 권장 사항에서 **Alert Slack on new traces to this issue**를 클릭한 다음 채널을 선택합니다.

## 이벤트 유형

| **Notify when** 옵션 | 보내는 시점 | 웹훅 이벤트 유형 |
| --- | --- | --- |
| **Issue created** | Engine이 새 권장 사항을 만듭니다. | [`issue.created`](#issuecreated) |
| **New traces linked to issue** | Engine이 기존 권장 사항에 새 트레이스를 연결합니다. | [`issue.trace.added`](#issuetraceadded) |
| **Engine failed to complete a run** | Engine 실행이 완료되지 못합니다. | [`issue.agent_run.failed`](#issueagent_runfailed) |

새 대상의 **Notify when** 선택기는 **Issue created**와 **New traces linked to issue**를 제공합니다. **Engine failed to complete a run**이 선택기에서 제거되기 전에 만든 대상은 계속 이 이벤트를 받을 수 있습니다. 이벤트 유형 목록을 명시하지 않고 만든 대상은 **Issue created**만 받습니다.

웹훅 페이로드는 마지막 열에 표시된 이벤트 유형으로 각 이벤트를 식별합니다. [웹훅 페이로드 레퍼런스](#webhook-payload-reference)를 참고하세요.

## 심각도 필터링

**Minimum issue severity** 설정은 `0`부터 `3`까지의 `severity_threshold`로 저장됩니다. 권장 사항 이벤트의 경우 권장 사항의 `severity`가 임곗값보다 작거나 같을 때만 알림이 전달됩니다. 숫자가 작을수록 더 긴급합니다.

| 심각도 | 의미 |
| --- | --- |
| `0` | 긴급 |
| `1` | 높음 |
| `2` | 중간 |
| `3` | 낮음 |

선택기는 **High severity only**(`1`), **Medium and high severity**(`2`), **All severities**(`3`)를 제공합니다. 예를 들어 `severity_threshold: 1`인 대상은 `URGENT`(0)와 `HIGH`(1) 권장 사항의 이벤트만 받습니다.

실행 실패 이벤트는 특정 권장 사항이 아니라 Engine 세션에 속하므로 [`issue.agent_run.failed`](#issueagent_runfailed)에는 심각도 임곗값이 적용되지 않습니다.

## Slack 채널에 알리기

셀프 호스팅 인스턴스에 Slack이 구성되어 있지 않으면 **Slack** 탭에 **Contact your operator to enable Slack notifications**가 표시됩니다. 운영자가 [Slack 앱을 만들고 자격 증명을 구성](self-host-slack.md)합니다. [BYOC](byoc.md) 데이터 플레인에서는 조직 관리자가 선택한 데이터 플레인의 [Slack 앱을 구성](self-host-slack.md#create-your-slack-app-on-byoc)합니다. 그런 다음 그 플레인에 대해 [Slack 워크스페이스를 승인](self-host-slack.md#connect-a-slack-workspace)합니다.

Slack 대상을 추가하려면 다음을 수행합니다.

1. **Slack 워크스페이스 연결하기**

    Slack 워크스페이스 연결은 에이전트 환경마다 하는 것이 아니라 한 번만 수행하는 조직 수준 작업입니다. 워크스페이스를 연결하려면 `organization:read`가, 연결을 해제하려면 `organization:integrations:manage`가 필요합니다. BYOC에서는 **Settings** > **Organization Integrations** > **Slack**으로 이동한 다음 데이터 플레인을 선택합니다. 그 외에는 조직의 **General** 설정을 엽니다. **Slack**에서 **Connect Slack**을 클릭합니다. Slack에서 구성된 앱을 승인합니다. 한 조직에 Slack 워크스페이스를 여러 개 연결할 수 있습니다.

2. **Slack 대상 추가하기**

    에이전트의 **Engine** 페이지에서 페이지 상단의 환경 전환기로 환경을 선택한 다음 **Configure Engine**을 클릭합니다. 편집기가 아직 열려 있지 않으면 **Notifications**에서 **Add**를 클릭합니다. **Slack** 탭을 선택한 다음 채널 선택기로 워크스페이스와 채널을 선택합니다. 연결된 워크스페이스가 없으면 채널 선택기에서 **Connect Slack**을 클릭하고 승인을 완료합니다.

3. **이벤트와 심각도 선택하기**

    **Notify when**에서 채널에 메시지를 게시할 [이벤트 유형](#event-types)을 선택합니다. **Minimum issue severity**에서 알림을 트리거할 심각도를 선택합니다. **Add**를 클릭해 저장합니다.

LangSmith는 메시지를 처음 전달할 때 필요하면 선택한 공개 채널에 참여합니다. 비공개 채널에 게시하려면 먼저 Slack에서 구성된 Slack 앱을 그 채널에 초대한 다음 채널 선택기를 새로 고칩니다.

각 Slack 메시지에는 권장 사항의 제목, 설명, 심각도, LangSmith로 돌아가는 **View issue** 링크, 그리고 (권장 사항 이벤트의 경우) 권장 사항의 패턴이 시간에 따라 얼마나 자주 반복되는지 보여 주는 차트가 포함됩니다. 예를 들어 Slack에서 앱이 제거되어 워크스페이스의 연결이 유효하지 않게 되면, 조직의 **General** 설정에서 다시 연결할 때까지 그 대상은 전달을 중단합니다.

Slack 대상은 구성된 Slack 앱으로 메시지를 게시합니다. [웹훅 페이로드](#webhook-payload-reference)를 보내지 않으므로 웹훅 서명 시크릿과 사용자 지정 헤더는 적용되지 않습니다.

### 코딩 에이전트 멘션하기

Slack 대상은 Engine 알림의 스레드에서 [Open SWE](https://github.com/langchain-ai/open-swe) 같은 코딩 에이전트의 Slack 봇을 멘션할 수 있습니다. 멘션은 에이전트에 권장 사항에 대한 Engine의 수정 프롬프트를 제공하므로, 에이전트가 Slack에서 수정 작업을 할 수 있습니다.

코딩 에이전트를 멘션하려면 다음을 수행합니다.

1. Slack에서 에이전트의 봇을 대상의 채널에 추가합니다.
2. Slack 대상의 설정에 있는 **Mention agent on new issues**에서 봇을 선택합니다. 목록에 없는 봇을 사용하려면 Slack 사용자 ID를 입력합니다. 에이전트 멘션을 중지하려면 **None**을 선택합니다.
3. (선택 사항) **Message to the agent**에 최대 1,000자의 지시를 입력합니다. 비어 있으면 멘션은 `Investigate this issue and open a fix if needed.`를 사용합니다.
4. 대상을 저장합니다.

에이전트는 각 **Issue created** 메시지의 스레드에서 멘션됩니다. 대상이 **Fix PR ready**에 대해 알리는 경우에는 대신 **Fix PR ready** 메시지 아래에 권장 사항마다 한 번씩 멘션이 나타납니다.

멘션에는 권장 사항 마커 ``가 포함됩니다. 에이전트가 [Engine에 연결된](engine-repositories.md) GitHub 저장소에 여는 풀 리퀘스트의 본문에 마커를 포함하면, Engine이 풀 리퀘스트를 권장 사항에 연결합니다. Engine은 풀 리퀘스트가 열릴 때만 마커를 확인하므로 나중에 추가해도 효과가 없습니다. GitLab 머지 리퀘스트는 이 방식으로 연결하지 않습니다.

## Jira 작업 항목 만들기

**Jira** 대상은 Engine 이벤트를 Jira Automation 수신 웹훅으로 보냅니다. 새 Engine 권장 사항을 Jira 작업 항목으로 바꾸도록 Jira 규칙을 구성하세요. LangSmith는 `X-Automation-Webhook-Token` 헤더와 함께 [웹훅 페이로드](#webhook-payload-reference)를 보냅니다. Jira 대상은 이 토큰을 인증에 사용하며 HMAC 서명 시크릿이 없습니다.

최종 수신 웹훅 URL을 사용하세요. Jira 전달은 같은 호스트의 리디렉션을 포함해 어떤 리디렉션도 따르지 않습니다. `3xx` 응답은 영구적인 전달 오류이며 재시도하지 않습니다. 이렇게 하면 토큰과 페이로드가 구성된 엔드포인트에만 전달됩니다.

Jira 자동화 규칙을 관리할 권한과, 규칙이 작업 항목을 만들 수 있는 프로젝트가 필요합니다. Jira Cloud는 Atlassian의 인프라에서 수신 웹훅을 호스팅합니다. Jira Data Center의 경우 설치된 버전의 엔드포인트가 필요한 토큰 헤더를 받는지 확인하세요. Jira Cloud와 Data Center 중 무엇을 사용할지는 LangSmith의 배포 유형과 관계가 없습니다.

새 Engine 권장 사항마다 작업 항목을 만들려면 다음을 수행합니다.

1. **Jira에서 수신 웹훅 구성하기**

    **Incoming webhook** 트리거가 있는 Jira Automation 규칙을 만듭니다. Jira가 URL을 생성하기 위해 저장된 규칙을 요구하면 먼저 활성화하지 않은 채로 저장합니다.

    **No work items from the webhook**을 선택합니다. 이전 인터페이스에서는 **No issues from the webhook**이라고 합니다. Engine은 Jira 이슈 키가 아니라 자체 이벤트 페이로드를 보냅니다.

    트리거의 시크릿/토큰을 생성합니다. 저장하기 전에 웹훅 URL과 토큰을 복사합니다. 토큰을 URL에 넣지 마세요. LangSmith가 인증 헤더로 보냅니다.

2. **Jira 생성 작업 추가하기**

    규칙을 의도한 프로젝트로 제한합니다. **Create work item** 작업을 추가합니다. 이전 인터페이스에서는 **Create issue**라고 합니다. 기존 프로젝트와 이슈 유형을 선택하고 Jira가 요구하는 필드를 구성합니다.

    Jira Cloud에서는 **Summary**를 `{{webhookData.object.name}}`으로 설정합니다. **Description**은 다음으로 설정합니다.

    ```text
    {{webhookData.object.description}}

    Severity: {{webhookData.object.severity}}
    LangSmith recommendation: {{webhookData.object.url}}
    ```

    Jira Cloud는 봉투의 `data` 멤버를 `webhookData`로 노출합니다. 권장 사항 필드에는 `webhookData.object.*`를 사용하세요. `webhookData.data.object.name`처럼 `.data`를 더 넣으면 요약이 비게 됩니다. Jira Data Center에서 이 매핑을 사용하기 전에 설치된 버전의 페이로드 처리 방식을 확인하세요.

3. **LangSmith에 Jira 대상 추가하기**

    에이전트의 **Engine** 페이지에서 페이지 상단의 환경 전환기로 환경을 선택한 다음 **Configure Engine**을 클릭합니다. **Notifications**에서 **Add**를 클릭하고 **Jira**를 선택합니다. 트리거에서 복사한 **Jira Webhook URL**과 **Jira webhook token**을 입력합니다.

    이 생성 규칙에서는 **Notify when**에서 **Issue created**만 선택합니다. **Minimum issue severity**를 선택한 다음 **Add**를 클릭합니다. Jira에서 규칙을 활성화합니다.

4. **Jira가 작업 항목을 만들었는지 확인하기**

    Engine이 심각도 필터와 일치하는 권장 사항을 만들면 Jira의 자동화 감사 로그를 확인합니다. 규칙이 성공하고 예상한 요약, 설명, 심각도, LangSmith 권장 사항 링크가 있는 작업 항목을 만드는지 확인합니다.

    HTTP 성공은 Jira가 웹훅을 받아들였다는 뜻이지 작업 항목을 만들었다는 뜻이 아닙니다. 규칙 조건, 필수 필드, 실행 주체의 권한, 자동화 사용 한도 때문에 생성되지 않을 수 있습니다.

LangSmith는 Jira 토큰을 저장하며 다시 표시하지 않습니다. 교체하려면 새 토큰을 입력하세요. 웹훅 URL을 변경할 때도 새 URL용 토큰을 입력해야 합니다. 토큰을 잃어버렸다면 Jira에서 교체하고 LangSmith 대상을 업데이트하세요.

### 비공개 Jira 엔드포인트에 연결하기

비공개 Jira 엔드포인트에는 LangSmith 배포에서의 네트워크 접근이 필요합니다. 셀프 호스팅 배포와 하이브리드 배포에서는 웹훅 전달이 고객의 데이터 플레인에서 실행됩니다. 대상을 추가하기 전에 다음을 구성하세요.

- **네트워크 접근**: LangSmith API 프로세스와 웹훅 전달 프로세스 모두에서 Jira로의 DNS 확인과 아웃바운드 연결을 허용합니다. Jira의 방화벽에서 이들의 소스 주소를 허용합니다.
- **비공개 주소**: 엔드포인트가 비공개 IP로 확인된다면 두 프로세스 모두에 `SSRF_ALLOW_PRIVATE_IPS_WEBHOOKS=true`를 설정합니다. Kubernetes 내부 호스트 이름에는 `SSRF_ALLOW_K8S_INTERNAL=true`도 필요합니다. 다른 웹훅 URL 보호 기능은 계속 활성화됩니다. 구성 방법은 [셀프 호스팅 환경 변수 설정하기](self-host-environment-variables.md)를 참고하세요.
- **TLS 신뢰**: Jira가 비공개 인증 기관을 사용한다면 웹훅 전달 프로세스의 신뢰할 수 있는 루트에 그 CA를 추가합니다. 시스템 루트나 `SSL_CERT_FILE`을 사용하고, 다른 필수 루트를 유지하며, TLS 검증을 활성화된 상태로 두세요.

## 웹훅으로 보내기

Engine 이벤트를 자체 인시던트 관리, 호출, 채팅 도구로 전달합니다. 대상을 추가하고 **Webhook** 탭을 선택합니다. URL과, 선택적으로 [사용자 지정 헤더](#custom-headers)를 입력합니다. 각 전달은 [서명](#signing-secret)되므로 진위를 확인할 수 있습니다.

### 전달

LangSmith는 JSON 본문이 있는 `POST` 요청을 웹훅 URL로 보냅니다. 요청은 `Content-Type: application/json`을 사용하며 대상에 추가한 사용자 지정 헤더를 포함합니다.

| 속성 | 값 |
| --- | --- |
| 메서드 | `POST` |
| 본문 | JSON, 아래의 [공통 봉투](#event-envelope) |
| 스킴 | `http://`와 `https://`를 받습니다. `https://`를 강력히 권장합니다 |
| 서명 | `X-LangSmith-Signature` 헤더이며 대상의 서명 시크릿으로 서명합니다 |
| 타임아웃 | 시도마다 20초 |
| 시도 | 전송 오류, HTTP `408`, `425`, `429`, 모든 HTTP `5xx`에서 최대 4회 시도(최초 1회와 지수 백오프를 사용한 재시도 3회). 그 밖의 `4xx` 응답은 영구적인 것으로 처리하며 재시도하지 않습니다 |
| 응답 | 성공 여부는 상태 코드만으로 결정됩니다. 응답 본문은 무시됩니다. |

!!! note

    재시도는 같은 `id`를 포함해 바이트 단위로 동일한 페이로드를 전달합니다. 재시도된 전달이 다운스트림에서 중복 효과를 일으키지 않도록 `id`로 중복을 제거하세요.

### 사용자 지정 헤더

엔드포인트에서 호출자를 인증하기 위해 각 대상에 임의의 헤더(예: `Authorization: Bearer …`)를 추가할 수 있습니다. `Content-Type`은 항상 LangSmith가 설정하며 재정의할 수 없습니다.

### 서명 시크릿

각 **Webhook** 대상에는 서명 시크릿이 있습니다. LangSmith는 이 시크릿으로 원시 웹훅 요청 본문에 서명하고 결과를 `X-LangSmith-Signature` 헤더로 보냅니다. Jira 대상은 대신 토큰 헤더를 사용합니다.

헤더 값의 형식은 다음과 같습니다.

```text
sha256=<hex-encoded HMAC-SHA256 digest>
```

페이로드를 파싱하거나 처리하기 전에 서명을 검증하세요. HMAC 입력은 정확한 원시 요청 본문 바이트이고, HMAC 키는 대상의 서명 시크릿입니다. 검증하기 전에 JSON 본문을 파싱하고 다시 직렬화하지 마세요.

=== "Python"

    ```python
    import hashlib
    import hmac
    from typing import Optional

    def verify_langsmith_signature(
        *,
        body: bytes,
        signing_secret: str,
        signature_header: Optional[str],
    ) -> bool:
        if not signature_header or not signature_header.startswith("sha256="):
            return False

        expected = "sha256=" + hmac.new(
            signing_secret.encode("utf-8"),
            body,
            hashlib.sha256,
        ).hexdigest()

        return hmac.compare_digest(expected, signature_header)
    ```

### 서명 시크릿 교체하기

서명 시크릿이 노출되었을 수 있거나 조직의 자격 증명 교체 정책에 따라 새 시크릿이 필요할 때 서명 시크릿을 교체하세요.

시크릿을 교체하려면 **Engine settings** 패널에서 대상 행을 열고 **Roll signing secret**을 클릭한 다음 확인합니다. LangSmith는 새 서명 시크릿을 생성하고 이후의 웹훅 전달에 즉시 사용합니다. 교체가 완료되는 즉시 이전 시크릿은 전달에 서명하는 데 쓰이지 않습니다.

시크릿을 교체한 뒤 `X-LangSmith-Signature`를 검증하는 모든 소비자를 새 값으로 업데이트하세요.

### 엔드포인트 테스트하기

실제 대상이 엔드포인트를 가리키게 하기 전에 샘플 페이로드를 보내, 엔드포인트가 20초 타임아웃 안에 받아들이고 확인 응답하는지 검증하세요.

```bash
curl -X POST https://your-endpoint.example.com/webhook \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $WEBHOOK_SECRET" \
  -d @sample-issue-created.json
```

[`issue.created`](#issuecreated)의 예제 본문을 `sample-issue-created.json`으로 사용합니다. 다음을 확인합니다.

- 사용자 지정 `Authorization` 헤더가 도착하고 대상에 구성한 시크릿과 일치합니다.
- 핸들러가 이벤트를 `id`를 키로 영구 저장해 재시도의 중복을 제거합니다.
- 핸들러가 느린 다운스트림 작업을 시작하기 전에 `2xx`를 반환합니다.

### 보안

- 웹훅 URL은 대상을 만들 때와 전달할 때 다시 검증됩니다. SaaS에서는 비공개 IP 범위와 메타데이터 IP 범위가 차단됩니다. `http://`와 `https://`를 모두 받지만, 페이로드와 사용자 지정 헤더가 평문으로 전송되지 않도록 `https://`를 사용하세요.
- LangSmith는 대상의 서명 시크릿으로 웹훅 본문에 서명합니다. 페이로드를 처리하기 전에 `X-LangSmith-Signature`를 검증하세요.
- 라우팅이나 엔드포인트에서의 추가 인증을 위해 `Authorization: Bearer …` 같은 사용자 지정 헤더를 대상에 설정할 수도 있습니다.
- 재시도된 전달이 중복 알림을 일으키지 않도록 이벤트 `id`로 중복을 제거하세요.

### 모범 사례

- **빠르게 확인 응답하세요.** 이벤트를 영구 저장하는 즉시 `2xx`로 응답하세요. 핸들러가 20초 타임아웃 안에 끝나도록 느린 작업(팬아웃, 호출, 다운스트림 API 호출)은 큐로 옮기세요.
- **알 수 없는 이벤트 유형을 허용하세요.** 핸들러가 인식하지 못하는 `type` 값은 무시하세요. 새 이벤트 유형이 예고 없이 추가될 수 있습니다.
- **새 필드를 허용하세요.** 관대한 스키마로 페이로드를 파싱하세요. 기존 이벤트 유형에 새 필드가 예고 없이 추가될 수 있습니다.

## 웹훅 페이로드 레퍼런스

웹훅 대상과 Jira 대상은 아래의 JSON 페이로드를 받습니다. Slack 대상은 받지 않습니다.

### 이벤트 봉투

엔드포인트로 전달되는 모든 이벤트는 같은 바깥쪽 JSON 구조를 사용합니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | UUID | 이 전달의 고유 식별자입니다. 재시도해도 바뀌지 않습니다. 중복 제거에 사용하세요. |
| `type` | string | 이벤트 유형입니다. [`issue.created`](#issuecreated), [`issue.trace.added`](#issuetraceadded), [`issue.agent_run.failed`](#issueagent_runfailed) 중 하나입니다. |
| `created` | integer | 이벤트가 큐에 들어간 시점의 Unix 초(UTC)입니다. |
| `request_id` | UUID | 같은 업스트림 작업에서 발생한 모든 이벤트가 공유합니다. [일괄 병합](#batch-coalescing)을 참고하세요. |
| `data` | object | 이벤트 페이로드입니다. 항상 `data.object`를 포함합니다. [`data.trace`](#datatrace)는 [`issue.trace.added`](#issuetraceadded) 이벤트에만 포함됩니다. |

### 권장 사항 `data.object`

[`issue.created`](#issuecreated)와 [`issue.trace.added`](#issuetraceadded)에서 `data.object`는 권장 사항의 스냅샷입니다. 이벤트가 생성된 시점의 권장 사항에 대한 권위 있는 상태로 취급하세요.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | UUID | 권장 사항 ID입니다. |
| `name` | string | 권장 사항의 짧은 제목입니다. |
| `description` | string | 사람이 읽을 수 있는 설명입니다. |
| `severity` | integer | `0`(긴급)부터 `3`(낮음)까지입니다. [심각도 필터링](#severity-filtering)을 참고하세요. |
| `tenant_id` | UUID | 권장 사항이 속한 워크스페이스입니다. |
| `tenant_name` | string | 워크스페이스 표시 이름입니다. |
| `session_id` | UUID | 권장 사항이 속한 에이전트 환경의 `tracer_session_id`입니다. |
| `session_name` | string | 에이전트 환경의 `tracer_session_name`입니다. |
| `url` | string | LangSmith UI에서 권장 사항으로 바로 가는 링크입니다. |

### 실행 실패 `data.object`

[`issue.agent_run.failed`](#issueagent_runfailed)에서 `data.object`는 실패한 Engine 실행을 설명합니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `tenant_id` | UUID | 실행이 속한 워크스페이스입니다. |
| `tenant_name` | string | 워크스페이스 표시 이름입니다. |
| `session_id` | UUID | 실행이 속한 에이전트 환경의 `tracer_session_id`입니다. |
| `session_name` | string | 에이전트 환경의 `tracer_session_name`입니다. |
| `url` | string | UI에서 에이전트 환경으로 바로 가는 링크입니다. |
| `thread_id` | string | Engine 스레드 ID입니다. |
| `run_id` | string | Engine 실행 ID입니다. 사용할 수 없으면 생략됩니다. |
| `status` | string | 최종 실행 상태입니다. |
| `error_message` | string | 실패한 실행의 오류 텍스트입니다. 사용할 수 없으면 생략됩니다. |
| `occurred_at` | string | 실패가 발생한 시점의 RFC 3339 타임스탬프입니다. |

### `data.trace`

`data.trace`는 [`issue.trace.added`](#issuetraceadded) 이벤트에만 포함됩니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `run_id` | UUID | 권장 사항에 연결된 실행의 ID입니다. |
| `trace_id` | UUID | 실행이 들어 있는 트레이스의 ID입니다. |
| `start_time` | string | 실행이 시작된 시점의 RFC 3339 타임스탬프입니다. |
| `comment` | string \| null | 트레이스를 연결할 때 기록된 선택적 메모입니다. 비어 있으면 생략됩니다. |

### 일괄 병합

하나의 업스트림 작업이 여러 웹훅 이벤트를 만들 수 있습니다. Engine이 새 권장 사항을 만들고 트레이스 5개를 연결하면, 모두 같은 `request_id`를 공유하는 [`issue.created`](#issuecreated) 이벤트 1개와 [`issue.trace.added`](#issuetraceadded) 이벤트 5개를 받습니다. `request_id`를 사용해 이를 하나의 다운스트림 알림으로 묶으세요.

### `issue.created`

LangSmith Engine이 새 권장 사항을 만들 때 보냅니다. `data.trace`는 생략됩니다.

```json
{
  "id": "b91c1f0e-7c4a-4f53-9d3e-9f1c8e7a2b10",
  "type": "issue.created",
  "created": 1747238400,
  "request_id": "0d2f4f6a-2a3a-4b6e-9b87-5d5b6e8c9a01",
  "data": {
    "object": {
      "id": "9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d",
      "name": "Tool selection inconsistency",
      "description": "Agent repeatedly calls the search tool with identical arguments before terminating.",
      "severity": 1,
      "tenant_id": "11111111-2222-3333-4444-555555555555",
      "tenant_name": "Acme Workspace",
      "session_id": "66666666-7777-8888-9999-aaaaaaaaaaaa",
      "session_name": "prod-api",
      "url": "https://smith.langchain.com/o/11111111-2222-3333-4444-555555555555/projects/p/66666666-7777-8888-9999-aaaaaaaaaaaa?tab=5&issue=9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d"
    }
  }
}
```

### `issue.trace.added`

기존 권장 사항에 새 트레이스가 연결될 때 보냅니다. `data.trace`는 연결된 트레이스를 설명합니다.

```json
{
  "id": "c02e3a4b-5c6d-7e8f-9a0b-1c2d3e4f5a6b",
  "type": "issue.trace.added",
  "created": 1747238410,
  "request_id": "0d2f4f6a-2a3a-4b6e-9b87-5d5b6e8c9a01",
  "data": {
    "object": {
      "id": "9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d",
      "name": "Tool selection inconsistency",
      "description": "Agent repeatedly calls the search tool with identical arguments before terminating.",
      "severity": 1,
      "tenant_id": "11111111-2222-3333-4444-555555555555",
      "tenant_name": "Acme Workspace",
      "session_id": "66666666-7777-8888-9999-aaaaaaaaaaaa",
      "session_name": "prod-api",
      "url": "https://smith.langchain.com/o/11111111-2222-3333-4444-555555555555/projects/p/66666666-7777-8888-9999-aaaaaaaaaaaa?tab=5&issue=9a8b7c6d-5e4f-3a2b-1c0d-9e8f7a6b5c4d"
    },
    "trace": {
      "run_id": "f1e2d3c4-b5a6-9788-6655-44332211ffee",
      "trace_id": "abcdefab-1234-5678-9abc-def012345678",
      "start_time": "2026-05-14T12:30:00Z",
      "comment": "Reproduces the same tool-loop pattern."
    }
  }
}
```

### `issue.agent_run.failed`

LangSmith Engine이 실행을 완료하지 못할 때 보냅니다. 이 이벤트는 세션 범위이므로 `data.trace`를 포함하지 않으며 심각도 필터링을 사용하지 않습니다.

```json
{
  "id": "4d0e8db2-81e6-4491-b8e5-b13a8f5afc0d",
  "type": "issue.agent_run.failed",
  "created": 1747238500,
  "request_id": "f6bbd48a-0386-403d-9344-31051264b45f",
  "data": {
    "object": {
      "tenant_id": "11111111-2222-3333-4444-555555555555",
      "tenant_name": "Acme Workspace",
      "session_id": "66666666-7777-8888-9999-aaaaaaaaaaaa",
      "session_name": "prod-api",
      "url": "https://smith.langchain.com/o/11111111-2222-3333-4444-555555555555/projects/p/66666666-7777-8888-9999-aaaaaaaaaaaa",
      "thread_id": "thread-123",
      "run_id": "run-456",
      "status": "error",
      "error_message": "RuntimeError: missing API key",
      "occurred_at": "2026-05-14T12:45:00Z"
    }
  }
}
```
