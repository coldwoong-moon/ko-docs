<!-- 원문: https://docs.langchain.com/langsmith/alerts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith의 알림

LangSmith의 실행 수, 오류, 비용, 지연 시간, 피드백 점수가 설정한 임계값을 넘으면 알림을 받습니다.

!!! note

    **셀프 호스팅 버전 요구 사항**: 알림을 사용하려면 Helm 차트 버전 **0.10.3** 이상이 필요합니다.

LLM 애플리케이션을 효과적으로 관측하려면 실패, 성능 저하, 회귀를 선제적으로 감지해야 합니다. LangSmith의 알림 기능은 다음과 같은 중요한 문제를 파악하는 데 도움이 됩니다.

- 모델 제공자의 API 속도 제한 위반.
- 애플리케이션의 지연 시간 증가.
- 최종 사용자 경험을 반영하는 피드백 점수에 영향을 주는 애플리케이션 변경.
- LLM 사용으로 인한 예상치 못한 비용 급증.

알림의 범위는 한 [에이전트](agent-registry.md#agent)의 한 [환경](agent-environments.md#select-an-environment)으로 지정되므로, 모니터링하는 환경마다 별도의 알림이 필요합니다. 따라서 환경이 이미 테스트 트래픽을 제외하므로, 프로덕션 동작에 대한 알림에 테스트 트래픽을 제외하는 필터가 필요하지 않습니다.

LLM Gateway나 **Evaluators** 페이지에서 만든 알림은 예외입니다. 게이트웨이 알림은 에이전트 환경 대신 게이트웨이를 통해 라우팅된 모든 트래픽을 감시하고, 평가자 알림은 워크스페이스 평가자의 실행을 감시합니다. 게이트웨이 알림에 대한 자세한 내용은 [게이트웨이 트래픽에 대한 알림](https://docs.langchain.com/langsmith/llm-gateway-monitoring#alert-on-gateway-traffic)을 참고하세요.

다음 단계를 따라 UI에서 알림을 설정하거나, 사용할 수 있는 경우 [Engine](https://docs.langchain.com/langsmith/ask-engine#set-up-alerts-follow-ups-and-scheduled-reports)에 요청해 LangSmith나 Slack에서 알림을 만들고 관리하세요.

## 1단계: 알림 작성기 열기

[UI](https://smith.langchain.com)의 다음 위치 어디에서든 알림을 만들 수 있습니다. 모두 같은 알림 작성기를 엽니다.

- **Tracing**: [에이전트 전환기](https://docs.langchain.com/langsmith/navigate-agents)에서 에이전트를 선택합니다. **Tracing**으로 이동해 알림을 설정할 환경을 선택합니다. **+ New** > **New Alert**를 클릭합니다. 환경의 기존 알림을 보려면 오른쪽 위의 **Alerts** 아이콘을 클릭하세요. 새 탭의 **Monitoring** 페이지에서 열립니다.
- **Monitoring**: **Monitoring**으로 이동해 **Alerts** 탭을 선택하고 **+ Alert**를 클릭합니다. 이 탭에는 에이전트의 모든 알림이 나열되며 환경별로 필터링할 수 있습니다.
- **LLM Gateway**: LLM Gateway에서 **Alerts** 탭을 선택하고 **+ Alert**를 클릭합니다. 이 알림은 항상 게이트웨이 트래픽을 대상으로 하므로 작성기가 에이전트나 환경을 묻지 않습니다.
- **Evaluators**: 왼쪽 사이드바에서 **Evaluators**로 이동해 **Alerts**를 클릭하고 **+ Alert**를 클릭합니다. 이 알림은 워크스페이스 [평가자](evaluators.md)의 실행을 대상으로 하며, 예를 들어 평가자 오류나 LLM-as-a-judge 비용 증가를 포착합니다. 평가자가 실행되기 전까지 **Alerts** 보기는 비어 있습니다.

## 2단계: 지표 유형 선택하기

LangSmith는 다음 지표에 대해 임계값 기반 알림을 제공합니다.

| 지표 유형 | 설명 | 사용 사례 |
| --- | --- | --- |
| **Run Count** | 시간 범위 동안의 총 [실행](observability-concepts.md#runs) 수를 추적합니다. | 파이프라인이 예상된 양의 실행을 만들고 있는지 모니터링하고 예기치 않게 줄어들면 알림을 받습니다. |
| **Cost** | 시간 범위 동안 실행의 총비용을 추적합니다. | LLM 지출을 모니터링해 비용이 예상 임계값을 넘으면 알림을 받습니다. [비용 추적](cost-tracking.md)이 설정되어 있어야 합니다. |
| **Errors** | 오류 상태인 실행을 추적합니다. 총 오류 수 또는 오류 비율(전체 실행 중 오류가 발생한 실행의 비율)로 알림을 설정합니다. | 애플리케이션의 실패를 모니터링하거나 오류율이 허용 임계값을 넘으면 알림을 받습니다. |
| **Feedback Score** | 평균 피드백 점수를 측정합니다. | [최종 사용자의 피드백](attach-user-feedback.md)이나 [온라인 평가 결과](online-evaluations-llm-as-judge.md)를 추적해 회귀가 발생하면 알림을 받습니다. |
| **Latency** | 평균 실행 시간을 측정합니다. | 애플리케이션의 지연 시간을 추적해 급증과 성능 병목이 발생하면 알림을 받습니다. |

**Run Count**, **Errors**, **Latency**에서는 **Filtered On** 아래의 필터 작성기를 사용해 지표가 집계할 실행을 좁힙니다. **Run Type**, **Tag**, **Error** 같은 필드에 조건을 쌓으세요. 예를 들어 **Run Type**이 `llm`이고 **Tag**가 `support_agent`이며 **Error**가 `RateLimitExceeded`와 일치하는 실행으로 오류 알림의 범위를 지정할 수 있습니다. **Errors** 알림은 이미 상태가 `error`인 실행만 집계하므로 **Status** 필터가 잠겨 있습니다.

알림 필터는 조건을 AND로만 결합합니다. 알림 규칙이 API를 통해 받는 필터 구문은 [알림 필터](trace-query-syntax.md#alert-filters)를 참고하세요.

!!! tip

    온라인 평가자 결과에 대한 알림을 받으려면, [`langchain-agent-monitoring`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-monitoring) 스킬이 코딩 에이전트가 평가자 피드백을 **Feedback Score** 알림으로 만들도록 도와줍니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 3단계: 알림 조건 정의하기

**Alert When** 아래의 조건은 2단계에서 선택한 지표에 따라 구성되는 문장으로 표시됩니다. 예를 들어 **Latency** 알림은 "The average trace latency is `>=` 60 seconds in the last 5 minutes."로 표시됩니다.

모든 조건에는 같은 세 가지 입력이 있습니다.

- **비교 연산자**: `>=`, `>`, `<=`, `<`.
- **임계값**: 알림을 트리거하는 값.
- **시간 범위**: 지표를 계산하는 최근 분 수로 1~60입니다. 기본값은 5입니다.

시간 범위에서 값을 집계하는 방식은 지표가 정하므로 대부분의 지표에서는 집계 방법을 선택하지 않습니다. **Run Count**, **Errors**, **Cost**는 합계를, **Latency**와 **Feedback Score**는 평균을 사용합니다. 두 지표에는 입력이 추가됩니다.

- **Errors**: 오류가 발생한 실행 수로 알림을 받으려면 **Count**를, 전체 실행 대비 오류가 발생한 실행의 백분율로 알림을 받으려면 **Percent**를 선택합니다.
- **Feedback Score**: 평균을 낼 피드백 키를 선택합니다.

과거 시간 범위에 대해 알림 동작을 미리 보고, 선택한 임계값에서 몇 개의 데이터 포인트가, 그리고 어떤 데이터 포인트가 알림을 트리거했을지(빨간색으로 표시) 파악할 수 있습니다. 예를 들어 프로젝트의 평균 지연 시간 임계값을 60초로 설정하면 다음 스크린샷처럼 잠재적인 알림을 시각화할 수 있습니다.

![알림 지표](../../langsmith/img/alert-preview.png.webp)

## 4단계: 알림 채널 설정하기

조건이 충족될 때마다 알림이 전송됩니다. **Notification Settings**에서 보낼 곳을 Slack, PagerDuty, Dynatrace 또는 웹훅을 통한 임의의 HTTP 엔드포인트 중에서 선택합니다. **Webhook** 탭에는 Microsoft Teams, 이메일, 셀프 호스팅 배포의 Slack, Google Chat(미들웨어 필요)을 위한 [예제 레시피](#example-recipes)가 있습니다.

=== "Slack"

    LangSmith의 네이티브 Slack 통합을 사용해 알림을 Slack 채널로 직접 보냅니다.

    !!! note

        네이티브 Slack 알림 유형은 LangSmith Cloud와 [Slack 앱이 설정된](https://docs.langchain.com/langsmith/self-host-slack) 셀프 호스팅 배포에서 사용할 수 있습니다. 셀프 호스팅 배포가 그 연결을 지원하지 않는다면 **Webhook** 탭의 [웹훅 Slack 레시피](#example-recipes)를 사용하세요.

    **사전 요구 사항**

    - LangSmith 조직에 연결된 Slack 워크스페이스. 아직 연결하지 않았다면 이 알림 유형을 설정할 때 LangSmith가 그 자리에서 연결하라는 메시지를 표시합니다.

    ### 1. Slack 알림 설정하기

    1. 알림 설정의 **Notification Settings** 구역에서 **Slack**을 선택합니다.
    1. 채널 선택기를 클릭합니다. 아직 연결된 Slack 워크스페이스가 없다면 **Connect Slack**을 클릭하고 OAuth 흐름을 완료해 설정된 Slack 앱을 승인합니다.
    1. 드롭다운에서 워크스페이스와 채널을 선택합니다. 채널이 바로 나타나지 않으면 새로 고침 아이콘을 클릭합니다.
    1. **Create Alert**를 클릭해 알림과 알림 전송 설정을 저장합니다.

    필요한 경우 LangSmith는 메시지를 처음 전달할 때 선택한 공개 채널에 참여합니다. 비공개 채널에 게시하려면 먼저 Slack에서 설정된 Slack 앱을 그 채널에 초대하세요.

    ### 2. 통합 테스트하기

    **Send Test Notification**을 클릭해 LangSmith가 채널에 도달할 수 있는지 확인합니다. 채널에서 테스트 메시지를 확인하세요.

    ### 알림 형식

    알림이 트리거되면 LangSmith가 다음을 포함하는 구조화된 Slack 메시지를 게시합니다.

    - **제목**: 알림 이름과 LangSmith 워크스페이스 이름.
    - **세부 정보 줄**: 지표 어트리뷰트, 트리거된 값, 비교 연산자, 설정된 임계값, 집계 방법, 시간 범위. 예: `Total Cost: $12.50 ≥ $5.00 · avg · 30 min`.
    - **작업 버튼**: **View Alert**(LangSmith의 알림 미리보기로 연결)와 **View Runs**(알림을 트리거한 필터링된 실행으로 연결).

=== "PagerDuty"

    PagerDuty의 [Events API v2](https://developer.pagerduty.com/docs/events-api-v2-overview)를 사용해 PagerDuty를 알림 채널로 설정합니다. 이 통합을 사용하면 중요한 LLM 애플리케이션 문제가 PagerDuty 인시던트를 트리거하므로, 기존의 인시던트 관리 워크플로를 통해 빠르게 대응할 수 있습니다.

    **사전 요구 사항**

    - 관리자 접근 권한이 있는 활성 PagerDuty 계정.
    - PagerDuty의 적절한 서비스 수준 권한.

    LangSmith의 사용자 지정 배포를 사용한다면 LangSmith 서비스의 송신 트래픽을 차단하는 방화벽 설정이 없는지 확인하세요.

    ### 1. PagerDuty에서 서비스 만들기

    1. PagerDuty 계정에 로그인합니다.
    2. **Services > Service Directory**로 이동합니다.
    3. **+ New Service**를 클릭합니다.
    4. 다음 필드를 작성합니다.

        - **Name**: 설명이 되는 이름을 입력합니다(예: "LangSmith Monitoring").
        - **Description**: 모니터링하는 애플리케이션에 대한 세부 정보를 추가합니다.
        - **Escalation Policy**: 적절한 팀 에스컬레이션 정책을 선택합니다.
        - **Integration Type**: "Events API V2"를 선택합니다.

    5. **Add Service**를 클릭해 서비스를 만듭니다.

    ### 2. 통합 키 얻기

    서비스를 만든 뒤 통합 키(Integration Key)를 가져옵니다.

    1. **Service Directory**에서 새로 만든 서비스를 찾아 클릭합니다.
    2. **Integrations** 탭을 선택합니다.
    3. "Events API V2" 통합을 찾습니다.
    4. **Integration Key**(32자리 영숫자 문자열)를 복사합니다.

    ![PagerDuty Integration Key 위치](../../langsmith/img/pager-duty.png.webp)

    ### 3. PagerDuty로 LangSmith 알림 설정하기

    !!! info

        알림이 트리거된 지 한 시간 이내에 같은 알림을 다시 받으려면 알림이 PagerDuty에 만든 활성 인시던트를 해결해야 합니다.

    ![PagerDuty 설정](../../langsmith/img/pagerduty-setup.png.webp)

    1. LangSmith의 알림 설정 중 알림 전송 구역에서 **PagerDuty**를 선택합니다.
    2. 열쇠 아이콘을 클릭해 Integration Key를 워크스페이스 비밀로 저장하거나 기존 워크스페이스 비밀을 선택합니다. 모범 사례로, Integration Key를 직접 추가하기보다 워크스페이스 비밀로 저장하는 것이 좋습니다. 그러면 워크스페이스의 여러 알림에서 같은 키를 재사용할 수 있습니다.
    3. 추가 알림 옵션을 설정합니다.

        - **Severity**: PagerDuty 인시던트 우선순위에 대응합니다.

    4. **Send Test Notification**을 클릭해 테스트 알림을 보냅니다.
    5. PagerDuty가 인시던트를 트리거했고 관련 LangSmith 알림 정보가 포함되어 있는지 확인합니다.

    ### 문제 해결

    PagerDuty에서 인시던트가 만들어지지 않으면 다음을 확인하세요.

    - Integration Key가 LangSmith에 올바르게 입력되었는지 확인합니다.
    - PagerDuty 서비스가 활성 상태이고 유지 관리 모드가 아닌지 확인합니다.
    - PagerDuty 계정에 Events API v2가 활성화되어 있는지 확인합니다.
    - PagerDuty에서 알림 트리거가 누락된 것처럼 보인다면, 예상한 트리거가 같은 알림 규칙의 이전 트리거로부터 한 시간 이내에 발생했는지, 이전 알림이 만든 인시던트가 아직 열려 있는지 확인합니다.
    - LangSmith 인스턴스가 방화벽 뒤에 있다면 네트워크 연결을 검토합니다.

    ### 추가 자료

    - [PagerDuty Events API v2 문서](https://developer.pagerduty.com/docs/events-api-v2/overview/)
    - [PagerDuty 통합 안내](https://support.pagerduty.com/docs/services-and-integrations)

=== "Dynatrace"

    Dynatrace의 [Events API v2](https://docs.dynatrace.com/docs/dynatrace-api/environment-api/events-v2/post-event)를 사용해 Dynatrace를 알림 채널로 설정합니다. 이 통합은 LangSmith 알림 이벤트를 Dynatrace 환경으로 보내 더 넓은 인프라 모니터링과 연관 지을 수 있게 합니다.

    **사전 요구 사항**

    - 활성 Dynatrace 환경(SaaS 또는 Managed).
    - `events.ingest` 범위가 있는 Dynatrace API 액세스 토큰.

    LangSmith의 사용자 지정 [배포](https://docs.langchain.com/langsmith/self-hosted)를 사용한다면 LangSmith 서비스의 송신 트래픽을 차단하는 방화벽 설정이 없는지 확인하세요.

    ### 1. Dynatrace에서 API 토큰 만들기

    1. Dynatrace 환경에 로그인합니다.
    1. **Access Tokens**로 이동합니다.
    1. **Generate new token**을 클릭합니다.
    1. 설명이 되는 이름을 입력합니다(예: "LangSmith Alerts").
    1. **Scopes**에서 `events.ingest`(Ingest events)를 검색해 활성화합니다.
    1. **Generate token**을 클릭합니다.
    1. 생성된 토큰을 복사해 안전하게 보관합니다. 토큰은 한 번만 표시됩니다.

    ### 2. Dynatrace 환경 URL 얻기

    Dynatrace 환경 URL은 다음 형식을 따릅니다.

    ```
    https://{your-environment-id}.live.dynatrace.com
    ```

    환경 ID는 Dynatrace에 로그인했을 때 브라우저 주소 표시줄에서 찾을 수 있습니다.

    ### 3. Dynatrace로 LangSmith 알림 설정하기

    1. LangSmith의 알림 설정에 있는 **Notifications Settings**에서 **Dynatrace**를 선택합니다.
    1. Dynatrace 환경 URL을 입력합니다.
    1. 열쇠 아이콘을 클릭해 API 토큰을 워크스페이스 비밀로 저장하거나 기존 워크스페이스 비밀을 선택합니다. 모범 사례로, API 토큰을 직접 추가하기보다 워크스페이스 비밀로 저장하세요. 그러면 워크스페이스의 여러 알림에서 같은 토큰을 재사용할 수 있습니다.
    1. 추가 알림 옵션을 설정합니다.

        - **Event Type**: Dynatrace 이벤트 유형을 선택합니다(예: `CUSTOM_ALERT`, `ERROR_EVENT`).

    1. **Send Test Notification**을 클릭해 테스트 알림을 보냅니다.
    1. 이벤트가 Dynatrace 환경에 나타나는지 확인합니다.

    ### 문제 해결

    Dynatrace에 이벤트가 나타나지 않으면 다음을 확인하세요.

    - API 토큰에 `events.ingest` 범위가 있고 만료되지 않았는지 확인합니다.
    - 환경 URL이 올바르고 환경 ID를 포함하는지 확인합니다.
    - `Authorization` 헤더 형식이 (`Bearer`가 아니라) `Api-Token`을 사용하는지 확인합니다.
    - Dynatrace 환경이 활성 상태이고 접근할 수 있는지 확인합니다.
    - LangSmith 인스턴스가 방화벽 뒤에 있다면 네트워크 연결을 검토합니다.

    ### 추가 자료

    - [Dynatrace Events API v2 문서](https://docs.dynatrace.com/docs/dynatrace-api/environment-api/events-v2/post-event)
    - [Dynatrace 액세스 토큰](https://docs.dynatrace.com/docs/manage/access-control/access-tokens)

=== "Webhook"

    웹훅은 알림 조건이 트리거될 때 HTTP POST 요청을 보내 사용자 지정 서비스 및 서드파티 플랫폼과 통합할 수 있게 합니다. 웹훅을 사용해 알림 데이터를 티켓 시스템, 채팅 애플리케이션, 사용자 지정 모니터링 솔루션으로 전달하세요.

    **사전 요구 사항**

    - HTTP POST 요청을 받을 수 있는 엔드포인트.
    - 수신 서비스에 맞는 인증 자격 증명(필요한 경우).

    ### 1. 수신 엔드포인트 준비하기

    LangSmith에서 웹훅을 설정하기 전에 수신 엔드포인트가 다음을 충족하는지 확인하세요.

    - HTTP POST 요청을 받습니다.
    - JSON 페이로드를 처리할 수 있습니다.
    - 외부 서비스에서 접근할 수 있습니다.
    - 적절한 인증 메커니즘이 있습니다(필요한 경우).

    LangSmith의 사용자 지정 배포를 사용한다면 LangSmith 서비스의 송신 트래픽을 차단하는 방화벽 설정이 없는지 확인하세요.

    ### 2. 웹훅 매개변수 설정하기

    [LangSmith UI](https://smith.langchain.com)의 **Monitoring** 구역에 있는 **Alerts** 탭에서 **+ Alert**를 클릭해 새 알림을 만듭니다.

    **Notification Settings** 구역에서 다음 매개변수로 웹훅 설정을 완료합니다.

    **필수 필드**

    - **URL**: 수신 엔드포인트의 전체 URL.

        - 예: `https://api.example.com/incident-webhook`

    **선택 필드**

    - **Headers**: 웹훅 요청과 함께 전송되는 JSON 키-값 쌍.

        - 일반적인 헤더는 다음과 같습니다.

            - `Authorization`: 인증 토큰용.
            - `Content-Type`: 보통 `application/json`으로 설정합니다(기본값).
            - `X-Source`: 출처가 LangSmith임을 식별하는 용도.

        - 헤더가 없으면 `{}`를 사용합니다.

    - **Request Body Template**: 엔드포인트로 전송되는 JSON 페이로드를 사용자 지정합니다.

        - 기본값: LangSmith는 정의된 페이로드에 다음 키-값 쌍을 추가로 덧붙여 보냅니다.

            - `project_name`: 알림의 범위인 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project).
            - `workspace_name`: LangSmith 워크스페이스의 이름.
            - `alert_rule_id`: LangSmith 알림을 식별하는 UUID. 웹훅 서비스에서 중복 제거 키로 사용할 수 있습니다.
            - `alert_rule_name`: 알림 규칙의 이름.
            - `alert_rule_description`: 알림 규칙의 설명(설정하지 않으면 빈 문자열).
            - `alert_rule_type`: 알림의 유형(2025년 4월 1일 기준 모든 알림의 유형은 `threshold`).
            - `alert_rule_attribute`: 알림 규칙이 추적하는 지표: `run_count`, `total_cost`, `error_count`, `feedback_score`, `latency`, `run_latency`.
            - `alert_rule_url`: LangSmith의 알림 규칙으로 바로 연결되는 링크.
            - `runs_url`: LangSmith에서 알림을 트리거한 실행으로 바로 연결되는 링크.
            - `triggered_metric_value`: 임계값이 트리거된 시점의 지표 값.
            - `triggered_threshold`: 알림을 트리거한 임계값.
            - `timestamp`: 알림을 트리거한 타임스탬프.

    !!! info

        LangSmith는 요청 본문에 템플릿 치환을 수행하지 않습니다. 위의 자동으로 채워지는 필드는 설정한 본문과 나란히 최상위 키로 발신 JSON에 병합됩니다. `{alert_rule_name}` 같은 자리표시자 구문은 수신 서비스로 그대로 전송됩니다. 수신자가 들어오는 JSON에서 스스로 필드를 추출할 수 있을 때만(예: Power Automate Workflow, AWS Lambda, 사용자 지정 HTTP 핸들러) 실제 값으로 해석됩니다.

    ### 3. 웹훅 테스트하기

    **Send Test Notification**을 클릭해 웹훅 알림을 보내고 의도대로 동작하는지 확인합니다.

    ### 문제 해결

    웹훅 알림이 전달되지 않으면 다음을 확인하세요.

    - 웹훅 URL이 올바르고 접근할 수 있는지 확인합니다.
    - 인증 헤더의 형식이 올바른지 확인합니다.
    - 수신 엔드포인트가 POST 요청을 받는지 확인합니다.
    - 엔드포인트의 로그에서 수신했지만 거부된 요청이 있는지 살펴봅니다.
    - 사용자 지정 페이로드 템플릿이 유효한 JSON 형식인지 확인합니다.

    !!! warning

        **Send Test Notification은 다운스트림 응답을 검증하지 않습니다.** 수신 엔드포인트가 오류(예: 400이나 422 거부)를 반환했더라도 UI는 **Your configuration is working correctly and the test notification was delivered.**라고 표시합니다. LangSmith의 성공 메시지에만 의존하지 말고 항상 수신 측에서 수신 여부를 확인하고, 엔드포인트의 로그나 대상 플랫폼의 메시지 기록을 확인하세요.

    ### 보안 고려 사항

    - 웹훅 엔드포인트에 HTTPS를 사용하세요.
    - 웹훅 엔드포인트에 인증을 구현하세요.
    - 웹훅 출처를 확인할 수 있도록 헤더에 공유 비밀을 추가하는 것을 고려하세요.
    - 들어오는 웹훅 요청을 처리하기 전에 유효성을 검사하세요.

    ### 예제 레시피

    ??? note "웹훅으로 Slack 알림 설정하기"

        다음은 [`chat.postMessage`](https://api.slack.com/methods/chat.postMessage) API를 사용해 Slack 채널로 알림을 보내도록 LangSmith 알림을 설정하는 예제입니다.

        **사전 요구 사항**

        - Slack 워크스페이스에 대한 접근 권한.
        - 알림을 설정할 LangSmith 에이전트 환경.
        - Slack 애플리케이션을 만들 권한.

        **1단계: Slack 앱 만들기**

        1. [Slack API Applications 페이지](https://api.slack.com/apps)를 방문합니다.
        2. **Create New App**을 클릭합니다.
        3. **From scratch**를 선택합니다.
        4. **App Name**을 입력합니다(예: "LangSmith Alerts").
        5. 앱을 설치할 워크스페이스를 선택합니다.
        6. **Create App**을 클릭합니다.

        **2단계: 봇 권한 설정하기**

        1. Slack 앱 설정의 왼쪽 사이드바에서 **OAuth & Permissions**를 클릭합니다.
        2. **Scopes** 아래의 **Bot Token Scopes**까지 스크롤해 **Add an OAuth Scope**를 클릭합니다.
        3. 다음 범위를 추가합니다.

            - `chat:write`(앱으로 메시지 보내기).
            - `chat:write.public`(앱이 참여하지 않은 공개 채널에 메시지 보내기).
            - `channels:read`(기본 채널 정보 보기).

        **3단계: 워크스페이스에 앱 설치하기**

        1. **OAuth & Permissions** 페이지의 맨 위로 스크롤합니다.
        2. **Install to Workspace**를 클릭합니다.
        3. 권한을 검토하고 **Allow**를 클릭합니다.
        4. 표시되는 **Bot User OAuth Token**(`xoxb-`로 시작)을 복사합니다.

        **4단계: Slack 채널에 봇 추가하기**

        비공개 채널로 알림을 보내려면 먼저 그 채널에 봇을 초대하세요. 봇을 추가하려면 채널에서 봇을 멘션합니다(예: `@botname`).

        LangSmith에서 웹훅 알림을 설정하려면 채널 ID도 필요합니다. 채널 세부 정보 > About을 열어 채널 ID를 찾을 수 있습니다.

        **5단계: LangSmith에서 웹훅 알림 설정하기**

        1. LangSmith에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 오른쪽 위의 **Alerts** 아이콘을 클릭하거나 **Monitoring** 페이지에서 **Alerts** 탭을 엽니다.
        2. **Alerts** 탭에서 **+ Alert**를 클릭합니다.
        3. 알림 지표와 조건을 정의합니다.
        4. 알림 전송 구역에서 **Webhook**을 선택합니다.
        5. 다음 설정으로 웹훅을 구성합니다.

        **웹훅 URL**

        ```json
        https://slack.com/api/chat.postMessage
        ```

        **헤더**

        !!! note

            `xoxb-your-token-here`를 봇의 User OAuth Token으로 바꾸세요

        ```json
        {
          "Content-Type": "application/json",
          "Authorization": "Bearer xoxb-your-token-here"
        }
        ```

        **요청 본문 템플릿**

        !!! note

            `{channel_id}`에는 4단계에서 찾은 값을 반드시 입력해야 합니다. <br /><br />나머지 필드인 `alert_name`, `project_name`, `project_url`은 선택적으로 알림 메시지에 맥락을 추가합니다. `project_url`은 브라우저의 주소 표시줄에서 찾을 수 있습니다. 쿼리 매개변수 앞까지의 부분을 복사하세요.

        ```json
        {
          "channel": "{channel_id}",
          "text": "{alert_name} triggered for {project_name}",
          "blocks": [
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": "🚨{alert_name} has been triggered"
              }
            },
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": "Please check the following link for more information:"
              }
            },
            {
              "type": "section",
              "text": {
                "type": "mrkdwn",
                "text": "<{project-url}|View in LangSmith>"
              }
            }
          ]
        }
        ```

        6. **Create Alert**를 클릭해 알림과 웹훅 설정을 저장합니다.

        **6단계: 통합 테스트하기**

        1. LangSmith 알림 설정에서 **Send Test Notification**을 클릭합니다.
        2. 지정한 Slack 채널에서 테스트 알림을 확인합니다.
        3. 메시지에 예상한 알림 정보가 포함되어 있는지 확인합니다.

        **(선택 사항) 7단계: 요청 본문에서 알림 미리보기로 연결하기**

        알림을 만든 뒤 선택적으로 웹훅의 요청 본문에 알림 미리보기 링크를 넣을 수 있습니다.

        ![알림 미리보기 창](../../langsmith/img/alert-preview-pane.png.webp)

        설정하려면 다음과 같이 합니다.

        1. 알림을 저장합니다.
        2. 알림 테이블에서 저장한 알림을 찾아 클릭합니다.
        3. 표시된 URL을 복사합니다.
        4. **Edit Alert**를 클릭합니다.
        5. 기존 프로젝트 URL을 복사한 알림 미리보기 URL로 바꿉니다.

    ??? note "웹훅으로 Microsoft Teams 알림 설정하기"

        다음은 [Workflows 앱](https://support.microsoft.com/en-us/office/create-incoming-webhooks-with-workflows-for-microsoft-teams-8ae491c7-0394-4861-ba59-055e33f75498)(Power Automate)을 사용해 Microsoft Teams 채널로 알림을 보내도록 LangSmith 알림을 설정하는 예제입니다. 이 방법은 흐름 안에서 들어오는 JSON의 필드를 추출하므로 자동으로 채워지는 LangSmith 알림 필드가 Teams 메시지에 올바르게 표시되어 권장됩니다.

        !!! note

            Microsoft의 레거시 Office 365 Incoming Webhook 커넥터는 지원이 종료되고 있습니다. 새 통합에는 Workflows 앱을 사용하세요.

        **사전 요구 사항**

        - Workflows를 추가할 권한이 있는 Microsoft Teams 워크스페이스에 대한 접근 권한.
        - 알림을 설정할 LangSmith 에이전트 환경.

        **1단계: Teams에서 Workflow 만들기**

        1. Microsoft Teams에서 알림을 받을 채널로 이동합니다.
        2. 채널 이름 옆의 **...**(More options) 메뉴를 클릭합니다.
        3. **Workflows**를 선택합니다.
        4. **Post to a channel when a webhook request is received** 템플릿을 검색해 선택합니다.
        5. 로그인해 연결을 확인한 다음 **Next**를 클릭합니다.
        6. 알림을 게시할 팀과 채널을 확인한 다음 **Add workflow**를 클릭합니다.
        7. 생성된 **HTTP POST URL**을 복사합니다. LangSmith에서 이 URL을 사용합니다.

        **2단계: Power Automate에서 메시지 사용자 지정하기(선택 사항)**

        기본 워크플로는 원시 JSON 본문을 카드로 게시합니다. 알림 세부 정보의 형식을 지정하려면 Power Automate에서 흐름을 편집하세요.

        1. [Power Automate 포털](https://make.powerautomate.com)을 열고 만든 워크플로를 편집합니다.
        2. **Post card in a chat or channel** 작업을 클릭합니다.
        3. **Adaptive Card** 필드에서 `triggerOutputs()?['body/alert_rule_name']`, `triggerOutputs()?['body/project_name']`, `triggerOutputs()?['body/triggered_metric_value']`, `triggerOutputs()?['body/triggered_threshold']`, `triggerOutputs()?['body/timestamp']`, `triggerOutputs()?['body/alert_rule_url']`을 사용해 들어오는 필드를 참조합니다.
        4. 흐름을 저장합니다.

        **3단계: LangSmith에서 웹훅 알림 설정하기**

        1. LangSmith에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 오른쪽 위의 **Alerts** 아이콘을 클릭하거나 **Monitoring** 페이지에서 **Alerts** 탭을 엽니다.
        2. **Alerts** 탭에서 **+ Alert**를 클릭합니다.
        3. 알림 지표와 조건을 정의합니다.
        4. 알림 전송 구역에서 **Webhook**을 선택합니다.
        5. 다음 설정으로 웹훅을 구성합니다.

        **웹훅 URL**

        Teams Workflow의 HTTP POST URL을 붙여 넣습니다.

        ```
        https://prod-XX.westus.logic.azure.com:443/workflows/.../triggers/manual/paths/invoke?...
        ```

        **헤더**

        ```json
        {
          "Content-Type": "application/json"
        }
        ```

        **요청 본문 템플릿**

        LangSmith는 자동으로 채워지는 알림 필드(`alert_rule_name`, `project_name`, `triggered_metric_value`, `triggered_threshold`, `timestamp`, `alert_rule_url` 등)를 최상위 JSON 키로 요청 본문에 자동으로 병합합니다. Power Automate는 들어오는 페이로드에서 이 필드를 직접 읽으므로 빈 본문으로 충분합니다.

        ```json
        {}
        ```

        6. **Create Alert**를 클릭해 알림과 웹훅 설정을 저장합니다.

        **4단계: 통합 테스트하기**

        1. LangSmith 알림 설정에서 **Send Test Notification**을 클릭합니다.
        2. 지정한 Teams 채널에서 테스트 알림을 확인합니다.
        3. 카드에 예상한 알림 정보가 포함되어 있는지 확인합니다.

        **참조 구현**

        LangSmith 웹훅 페이로드(임계값 알림, 실행 규칙, 일반 이벤트)를 형식이 지정된 Teams Adaptive Cards로 변환하는 동작 예제는 [langsmith-teams-webhook](https://github.com/langchain-samples/langsmith-teams-webhook) 샘플 저장소를 참고하세요. 이 샘플은 Teams Workflow URL 앞에서 작은 Python 서비스로 실행되므로 Power Automate 흐름 자체를 사용자 지정하지 않아도 됩니다.

    ??? note "웹훅으로 이메일 알림 설정하기"

        다음은 [SendGrid의 Mail Send API](https://docs.sendgrid.com/api-reference/mail-send/mail-send)를 사용해 이메일 알림을 보내도록 LangSmith 알림을 설정하는 예제입니다. HTTP API를 제공하는 어떤 트랜잭션 이메일 제공자든 사용할 수 있습니다(예: Mailgun, Amazon SES, Postmark).

        **사전 요구 사항**

        - 발신자 신원이 확인된 SendGrid 계정.
        - **Mail Send** 권한이 있는 SendGrid API 키.
        - 알림을 설정할 LangSmith 에이전트 환경.

        **1단계: SendGrid API 키 만들기**

        1. [SendGrid 대시보드](https://app.sendgrid.com)에 로그인합니다.
        2. **Settings > API Keys**로 이동합니다.
        3. **Create API Key**를 클릭합니다.
        4. **Restricted Access**를 선택하고 **Mail Send > Full Access**를 활성화합니다.
        5. **Create & View**를 클릭하고 키를 복사해 안전하게 보관합니다.

        **2단계: 발신자 이메일 확인하기**

        1. SendGrid에서 **Settings > Sender Authentication**으로 이동합니다.
        2. 보낼 주소에 대해 **Domain Authentication**(권장) 또는 **Single Sender Verification**을 완료합니다.

        **3단계: LangSmith에서 웹훅 알림 설정하기**

        1. LangSmith에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 오른쪽 위의 **Alerts** 아이콘을 클릭하거나 **Monitoring** 페이지에서 **Alerts** 탭을 엽니다.
        2. **Alerts** 탭에서 **+ Alert**를 클릭합니다.
        3. 알림 지표와 조건을 정의합니다.
        4. 알림 전송 구역에서 **Webhook**을 선택합니다.
        5. 다음 설정으로 웹훅을 구성합니다.

        **웹훅 URL**

        ```
        https://api.sendgrid.com/v3/mail/send
        ```

        **헤더**

        !!! note

            `SG.your-api-key-here`를 SendGrid API 키로 바꾸세요.

        ```json
        {
          "Content-Type": "application/json",
          "Authorization": "Bearer SG.your-api-key-here"
        }
        ```

        **요청 본문 템플릿**

        !!! note

            `alerts@your-company.com`을 확인된 발신자 주소로, `oncall@your-company.com`을 수신자 주소로 바꾸세요. SendGrid는 임의의 최상위 JSON 키에서 필드를 추출하지 않으므로 이 예제는 고정된 제목과 본문을 사용합니다. 이메일에 알림별 값을 포함하려면 들어오는 페이로드를 읽어 SendGrid 요청을 렌더링하는 미들웨어(Power Automate 흐름, AWS Lambda, Zapier 웹훅 등)를 거치도록 LangSmith 웹훅을 라우팅하세요.

        ```json
        {
          "personalizations": [
            {
              "to": [
                {
                  "email": "oncall@your-company.com"
                }
              ],
              "subject": "LangSmith alert triggered"
            }
          ],
          "from": {
            "email": "alerts@your-company.com",
            "name": "LangSmith Alerts"
          },
          "content": [
            {
              "type": "text/plain",
              "value": "A LangSmith alert was triggered. Open your LangSmith workspace to view the alert details, including the project, metric value, threshold, and timestamp."
            }
          ]
        }
        ```

        6. **Create Alert**를 클릭해 알림과 웹훅 설정을 저장합니다.

        **4단계: 통합 테스트하기**

        1. LangSmith 알림 설정에서 **Send Test Notification**을 클릭합니다.
        2. 수신자 받은 편지함에서 테스트 알림을 확인합니다.
        3. 이메일에 예상한 알림 정보가 포함되어 있는지 확인합니다.

        **다른 이메일 제공자 사용하기**

        정적 인증 헤더를 받는 다른 트랜잭션 이메일 API에서도 같은 방식이 동작합니다. 제공자에 맞게 **Webhook URL**과 **Headers**를 바꾸세요.

        | 제공자 | 웹훅 URL | 인증 헤더 형식 |
        |----------|-------------|--------------------|
        | Mailgun | `https://api.mailgun.net/v3/{your-domain}/messages` | `Authorization: Basic <base64(api:<key>)>` |
        | Postmark | `https://api.postmarkapp.com/email` | `X-Postmark-Server-Token: <token>` |

        각 제공자가 기대하는 페이로드 형식에 맞게 **Request Body Template**을 조정하세요. Amazon SES는 SES API가 요청별 AWS SigV4 서명을 요구하고 이를 정적 헤더로 표현할 수 없으므로 직접 호환되지 않습니다. SES를 사용하려면 미들웨어(예: HTTP 트리거가 있는 Lambda 함수)를 거치도록 라우팅하세요.

    ??? note "웹훅으로 Google Chat 알림 설정하기(미들웨어 필요)"

        Google Chat의 수신 웹훅 API(`spaces.messages.create`)는 최상위에서 `text` 필드만 받습니다. LangSmith는 12개의 알림 메타데이터 키를 모두 최상위 필드로 요청 본문에 병합하므로 Google Chat은 모든 요청을 400 오류로 거부합니다.

        ```
        Invalid JSON payload received. Unknown name "project_name" at 'message': Cannot find field.
        ```

        이를 피할 수 있는 Request Body Template은 없으며, `{"text": "hello", "project_name": "x"}` 같은 최소한의 본문도 실패합니다. [이메일 레시피](#alerts-in-langsmith)의 Amazon SES 참고 사항과 마찬가지로 **변환 계층(미들웨어)이 필요합니다**.

        **옵션 A: Cloud Run 또는 Cloud Functions 미들웨어(권장)**

        이 방법은 LangSmith 웹훅을 받아 관련 필드를 추출하고, 깔끔한 `{"text": "..."}` 페이로드를 Google Chat 스페이스 웹훅 URL로 전달하는 작은 HTTP 핸들러를 사용합니다.

        **사전 요구 사항**

        - 수신 웹훅이 설정된 Google Chat 스페이스. Google Chat에서 스페이스를 열고 **Apps & integrations** > **Add webhooks**로 이동해 웹훅을 만들고 URL을 복사합니다.
        - Cloud Run 또는 Cloud Functions가 활성화된 Google Cloud 프로젝트 또는 동등한 호스팅.

        **1단계: 핸들러 배포하기**

        다음 Python 함수를 Cloud Run 서비스나 Cloud Function으로 배포합니다.

        ```python
        import json
        import os
        import re
        import urllib.request
        from urllib.parse import urlparse

        ALLOWED_LINK_HOSTS = {"smith.langchain.com"}

        def build_text(payload):
            def safe(v):
                # Strip angle brackets to prevent <url|label> link injection
                return re.sub(r"[<>]", "", str(v if v is not None else ""))

            parsed = urlparse(str(payload.get("runs_url") or ""))
            trusted = parsed.scheme == "https" and parsed.hostname in ALLOWED_LINK_HOSTS
            return (
                f"*{safe(payload.get('alert_rule_name'))}* triggered for "
                f"`{safe(payload.get('project_name'))}`\n"
                f"{safe(payload.get('alert_rule_attribute'))}: "
                f"{safe(payload.get('triggered_metric_value'))} "
                f"(threshold {safe(payload.get('triggered_threshold'))})"
                + (f"\n<{parsed.geturl()}|View runs>" if trusted else "")
            )

        def handler(request):
            if request.headers.get("X-Webhook-Secret") != os.environ["LANGSMITH_SHARED_SECRET"]:
                return ("forbidden", 403)
            payload = request.get_json(silent=True) or {}
            urllib.request.urlopen(
                urllib.request.Request(
                    os.environ["GCHAT_WEBHOOK_URL"],
                    data=json.dumps({"text": build_text(payload)}).encode(),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                ),
                timeout=10,
            )
            return ("ok", 200)
        ```

        배포된 함수에 다음 환경 변수를 설정합니다.

        - `GCHAT_WEBHOOK_URL`: Google Chat 스페이스 웹훅 URL.
        - `LANGSMITH_SHARED_SECRET`: 직접 정하는 비밀 문자열(LangSmith에서 들어오는 요청을 인증하는 데 사용).

        **2단계: LangSmith에서 웹훅 알림 설정하기**

        LangSmith 웹훅이 배포된 핸들러의 URL을 가리키게 합니다.

        **웹훅 URL**

        ```
        https://<your-cloud-run-service-url>/
        ```

        **헤더**

        ```json
        {
          "Content-Type": "application/json",
          "X-Webhook-Secret": "<your-shared-secret>"
        }
        ```

        **요청 본문 템플릿**

        ```json
        {}
        ```

        메타데이터 필드(`alert_rule_name`, `project_name`, `runs_url` 등)는 여기에 무엇을 넣든 LangSmith가 본문에 병합하므로 빈 본문으로 충분합니다.

        !!! note

            핸들러에서 알림 필드 값의 `*`나 `_`를 제거하지 마세요. 이 문자는 Google Chat의 기본 텍스트 서식에도 사용되지만 LangSmith 식별자(`run_count` 등)에 나타납니다. 제거하면 메시지의 필드 이름이 손상됩니다.

        !!! note

            Google Chat은 스페이스에 쓰는 모든 웹훅이 공유하는 **스페이스당 초당 메시지 1개**의 쓰기 속도 제한을 적용합니다. 여러 LangSmith 알림이 같은 스페이스로 라우팅되고 동시에 발생하면 일부 메시지가 누락될 수 있습니다.

        **옵션 B: Google Apps Script(인프라 불필요)**

        Google Apps Script는 클라우드 인프라를 배포하지 않고 가벼운 미들웨어 역할을 할 수 있습니다.

        [script.google.com](https://script.google.com)에서 새 Apps Script 프로젝트를 만들고, 다음을 붙여 넣은 다음 웹 앱으로 배포합니다(본인으로 실행, 모든 사람에게 접근 허용).

        ```javascript
        function doPost(e) {
          var payload = JSON.parse(e.postData.contents);
          var secret = e.parameter.secret; // shared secret passed as query param
          if (secret !== PropertiesService.getScriptProperties().getProperty("LANGSMITH_SHARED_SECRET")) {
            return ContentService.createTextOutput("forbidden").setMimeType(ContentService.MimeType.TEXT);
          }
          var text =
            "*" + (payload.alert_rule_name || "") + "* triggered for `" + (payload.project_name || "") + "`\n" +
            (payload.alert_rule_attribute || "") + ": " + (payload.triggered_metric_value || "") +
            " (threshold " + (payload.triggered_threshold || "") + ")";
          UrlFetchApp.fetch(PropertiesService.getScriptProperties().getProperty("GCHAT_WEBHOOK_URL"), {
            method: "post",
            contentType: "application/json",
            payload: JSON.stringify({ text: text }),
          });
          return ContentService.createTextOutput("ok").setMimeType(ContentService.MimeType.TEXT);
        }
        ```

        **Project Settings > Script Properties**에서 `GCHAT_WEBHOOK_URL`과 `LANGSMITH_SHARED_SECRET`을 설정합니다.

        !!! warning

            Apps Script 웹 앱은 사용자 지정 HTTP 요청 헤더를 읽을 수 없으므로 공유 비밀을 헤더가 아니라 **쿼리 문자열 매개변수**(`?secret=...`)로 전달해야 합니다. Headers 필드가 아니라 LangSmith 웹훅 URL에 포함하세요.

    ### 추가 자료

    - [Slack chat.postMessage API 문서](https://api.slack.com/methods/chat.postMessage)
    - [Slack Block Kit Builder](https://app.slack.com/block-kit-builder/)
    - [Microsoft Teams용 Workflows로 수신 웹훅 만들기](https://support.microsoft.com/en-us/office/create-incoming-webhooks-with-workflows-for-microsoft-teams-8ae491c7-0394-4861-ba59-055e33f75498)
    - [Power Automate 문서](https://learn.microsoft.com/en-us/power-automate/)
    - [langsmith-teams-webhook 샘플 저장소](https://github.com/langchain-samples/langsmith-teams-webhook)
    - [SendGrid Mail Send API 문서](https://docs.sendgrid.com/api-reference/mail-send/mail-send)
    - [Google Chat 수신 웹훅](https://developers.google.com/chat/how-tos/webhooks)

## 모범 사례

너무 자주 발생하는 알림은 무시되고, 전혀 발생하지 않는 알림은 실제 문제를 놓칩니다. 애플리케이션이 바뀌어도 알림을 유용하게 유지하세요.

- 애플리케이션의 중요도에 따라 민감도를 조정하세요.
- 넓은 임계값으로 시작해 관찰된 패턴에 따라 다듬으세요.
- 알림 라우팅이 적절한 당직 담당자에게 도달하는지 확인하세요.
