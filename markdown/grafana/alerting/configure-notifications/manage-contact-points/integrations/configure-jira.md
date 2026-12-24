<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-jira/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Jira 설정하기

수신 지점에서 Jira 통합을 사용하면 경보가 발생할 때 Jira 인스턴스에 이슈를 만들 수 있습니다. 이 통합은 Jira Cloud와 Jira Server/Data Center 설치를 모두 지원합니다.

## 시작하기 전에

시작하기 전에 다음이 준비되었는지 확인하세요.

- Jira 인스턴스(Cloud, Server 또는 Data Center)
- Jira의 API 접근 자격 증명
- 대상 Jira 프로젝트에서 이슈를 만들 수 있는 적절한 권한

## 수신 지점에 Jira 설정하기

Jira 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
2. **+ Add contact point**를 클릭합니다.
3. 수신 지점의 이름을 입력합니다.
4. **Integration** 목록에서 **Jira**를 선택합니다.
5. Jira 구성에 필요한 [설정](#required-settings)을 지정합니다.
6. **Save contact point**를 클릭합니다.

테스트 방법과 알림 활성화 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

### 필수 설정

| 키 | 설명 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL | Jira 인스턴스의 REST API URL입니다. 지원되는 버전은 `2`와 `3`입니다(예: `https://your-domain.atlassian.net/rest/api/3`). 이 필드는 Grafana Cloud에서 수정되지 않도록 [보호](../index.md)됩니다. |
| Basic Auth User | 인증에 사용할 사용자 이름입니다. Jira Cloud의 경우 이메일 주소를 사용합니다. |
| Basic Auth Password | 비밀번호 또는 개인 토큰입니다. Jira Cloud의 경우 [여기](https://id.atlassian.com/manage-profile/security/api-tokens)에서 개인 토큰을 발급받아 비밀번호로 사용해야 합니다. |
| API Token | 기본 인증의 대안으로, API 요청을 인가하는 데 베어러 토큰을 사용합니다. 자세한 내용은 [Jira 문서](https://confluence.atlassian.com/enterprise/using-personal-access-tokens-1026032365.html)를 참고하세요. |
| Project Key | 이슈가 생성될 프로젝트를 식별하는 프로젝트 키입니다. 프로젝트 키는 프로젝트의 고유 식별자입니다. |
| Issue Type | 생성할 이슈의 유형입니다(예: `Task`, `Bug`, `Incident`). 프로젝트에서 사용할 수 있는 유형을 지정해야 합니다. |

### 선택적 설정

| 키 | 설명 |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Summary | 이슈 제목입니다. 템플릿을 지원합니다. 최대 길이는 255자입니다. |
| Description | 이슈의 설명입니다. API 버전에 따라 텍스트, Markdown 또는 JSON(v3 API만 해당)일 수 있습니다. 필드의 최대 크기는 32kb입니다.<br>**참고:** JSON은 클라이언트에서 제한하지 않으며, 크기를 초과하면 API가 요청을 거부할 가능성이 높습니다. |
| Labels | Jira에서 생성된 이슈를 정리하고 필터링하기 위해 사용자 지정 레이블을 추가할 수 있습니다. 템플릿을 지원하므로 경보 데이터를 기반으로 동적 레이블을 생성할 수 있습니다. |
| Priority | 이슈의 우선순위 수준입니다(예: `Low`, `Medium`, `High`, `Critical`). <br>우선순위 값이 Jira 인스턴스에서 사용할 수 있는 옵션과 일치하는지 확인하세요. Jira에서 우선순위 수준은 [여기](https://support.atlassian.com/jira-cloud-administration/docs/configure-priorities/)에서 사용자 지정할 수 있습니다. |
| Resolve Transition | 경보가 해결될 때 이슈를 해결된 상태로 옮기는 전환의 이름입니다. 지정된 이슈 유형에 대해 Jira 워크플로에서 사용할 수 있는 유효한 전환과 값이 일치하는지 확인하세요. 이 필드가 비어 있으면 이슈가 Done으로 전환되지 않습니다. |
| Reopen Transition | 경보가 다시 발생할 때 이슈를 다시 열린 상태로 옮기는 전환의 이름입니다. 지정된 이슈 유형에 대해 Jira 워크플로에서 사용할 수 있는 유효한 전환과 값이 일치하는지 확인하세요. 이 필드가 비어 있으면 이슈가 다시 열리지 않습니다. |
| Reopen Duration | 이 기간 안에 닫힌 이슈를 다시 열지 또는 새 이슈를 만들지를 제어하는 시간(분)입니다. 지정하지 않으면 중복 제거 키와 일치하는 가장 최근 이슈가 업데이트되고 다시 열립니다(다시 열기 전환이 지정된 경우). |
| "Won't fix" Transition | 기존 이슈를 검색할 때 무시해야 하는 해결 상태를 지정합니다. 예를 들어 이 해결 상태의 이슈는 이후 경보로 인해 다시 열리거나 업데이트되지 않습니다. |
| Deduplication Key Field | 중복 제거 키를 저장할 사용자 지정 필드입니다. 텍스트 필드여야 합니다. <br> 지정하지 않으면 중복 제거 키가 `ALERT(hash sum)` 형식으로 레이블에 추가됩니다. 사용자 지정 필드를 만드는 방법은 [Jira 문서](https://support.atlassian.com/jira-cloud-administration/docs/create-a-custom-field/)를 참고하세요. |
| Fields | 표준 필드와 사용자 지정 필드를 포함한 추가 Jira 이슈 필드입니다. 사용자 지정 필드의 경우 `customfield_<FIELD_ID>`를 사용하며, 여기서 `<FIELD_ID>`는 Jira 인스턴스의 숫자 필드 ID입니다. JSON 파싱과 템플릿 동작에 대해서는 [사용자 지정 필드 데이터](#custom-field-data)를 참고하세요. |

### 사용자 지정 필드 데이터

Grafana는 수신 지점을 로드할 때 각 문자열 필드 값을 JSON으로 파싱하려고 시도합니다. Grafana는 객체나 배열로 파싱된 값을 `{"value": "High"}`와 같은 구조화된 JSON으로 전송하지만 그 안의 템플릿은 평가하지 않습니다. Grafana는 문자열로 남아 있는 값을 알림 템플릿으로 평가하지만 렌더링된 출력을 JSON으로 파싱하지는 않습니다. 따라서 템플릿으로는 Jira 선택 목록 필드에 필요한 것과 같은 동적 객체나 배열 필드 값을 생성할 수 없습니다.

경보마다 다른 구조화된 값을 설정하려면 정적 값마다 Jira 수신 지점을 만들고 [알림 정책](../../create-notification-policy.md)으로 경보를 라우팅하세요. 또는 [사용자 지정 페이로드가 있는 Webhook 수신 지점](webhook-notifier.md#custom-payload)을 사용하여 경보 데이터가 포함된 구조화된 JSON을 전송하세요.
