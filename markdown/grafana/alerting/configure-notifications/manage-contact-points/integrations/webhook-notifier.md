<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/webhook-notifier/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# webhook 알림 설정하기

수신 지점에서 webhook 통합을 사용하여 webhook으로 경보 알림을 보냅니다.

webhook 통합은 경보를 시스템에 통합하는 유연한 방법입니다. 알림이 트리거되면 경보 세부 정보와 추가 데이터가 포함된 JSON 요청을 webhook 엔드포인트로 보냅니다.

## 수신 지점에 webhook 설정하기

webhook 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **Webhook**을 선택합니다.
1. **URL** 필드에 Webhook URL을 복사해 넣습니다.
1. (선택 사항) [추가 설정](#webhook-settings)을 지정합니다.
1. **Save contact point**를 클릭합니다.

수신 지점을 테스트하고 알림을 활성화하는 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

## Webhook 설정

| 옵션 | 설명 |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL | Webhook URL입니다. 이 필드는 Grafana Cloud에서 수정되지 않도록 [보호](../index.md)됩니다. |

!!! caution

    URL은 보안 필드가 아닙니다. 일반 텍스트로 저장되며 수신 지점을 다시 읽을 때 마스킹되지 않습니다. URL에 토큰이나 비밀번호 같은 비밀 정보를 포함할 때의 위험은 사용자가 감수해야 합니다.

    webhook 엔드포인트에 인증하려면 대신 [선택적 설정](#optional-settings)에 있는 기본 인증이나 Authorization 요청 헤더 같은 인가 필드를 사용하세요. 이러한 필드는 안전하게 저장되며 읽을 때 마스킹됩니다.

#### 선택적 설정

| 옵션 | 설명 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTP Method | 사용할 HTTP 메서드(`POST` 또는 `PUT`)를 지정합니다. |
| Basic Authentication Username | HTTP 기본 인증의 사용자 이름입니다. |
| Basic Authentication Password | HTTP 기본 인증의 비밀번호입니다. |
| Authentication Header Scheme | `Authorization` 요청 헤더의 스킴입니다. 기본값은 `Bearer`입니다. |
| Authentication Header Credentials | `Authorization` 요청 헤더의 자격 증명입니다. |
| Extra Headers | 요청에 포함할 추가 HTTP 헤더입니다. 기본 `Content-Type: application/json` 헤더를 재정의하여 요청 페이로드에 다른 콘텐츠 타입을 지정할 수도 있습니다. |
| Max Alerts | 알림에 포함할 최대 경보 수입니다. 이 제한을 초과하는 경보는 무시됩니다. `0`은 제한이 없음을 의미합니다. |
| TLS | CA 인증서, 클라이언트 인증서, 클라이언트 키를 포함한 TLS 설정 옵션입니다. |
| HMAC Signature | HMAC 서명 설정 옵션입니다. |
| OAuth2 | webhook 요청을 인증하기 위한 OAuth2 설정 옵션입니다. 자세한 내용은 [OAuth2 인증](#oauth2-authentication)을 참고하세요. |

!!! note

    HTTP 기본 인증 또는 Authorization 요청 헤더 중 하나를 설정할 수 있지만 둘 다 설정할 수는 없습니다.

#### HMAC 서명

HMAC 서명으로 요청의 진위와 무결성을 확인하여 webhook 알림을 보호할 수 있습니다. 활성화하면 Grafana는 HMAC-SHA256을 사용하여 공유 비밀 키로 webhook 페이로드에 서명합니다.

| 옵션 | 설명 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Secret | HMAC 서명을 생성하는 데 사용되는 공유 비밀 키입니다. |
| Header | 서명이 설정될 HTTP 헤더입니다. 기본값은 `X-Grafana-Alerting-Signature`입니다. |
| Timestamp Header | 서명 계산에 타임스탬프를 포함하기 위한 선택적 헤더입니다. 지정하면 Grafana는 이 헤더에 Unix 타임스탬프를 설정하고 HMAC 계산에 포함합니다. 이를 통해 재전송 공격을 방지할 수 있습니다. |

HMAC 서명이 설정되면 Grafana는 비밀 키로 HMAC-SHA256을 사용하여 서명을 생성합니다. 타임스탬프 헤더를 지정하면 Unix 타임스탬프가 서명 계산에 포함됩니다. 서명은 다음과 같이 계산됩니다.

```
HMAC(timestamp + ":" + body)
```

타임스탬프는 지정된 헤더로 전송됩니다. 타임스탬프 헤더를 지정하지 않으면 서명은 요청 본문만으로 계산됩니다. 서명은 지정된 서명 헤더에 16진수로 인코딩된 문자열로 전송됩니다.

##### 요청 검증하기

Grafana에서 들어오는 webhook 요청을 검증하려면 다음 단계를 따르세요.

1. 헤더(기본값 `X-Grafana-Alerting-Signature`)에서 서명을 추출합니다.
2. 타임스탬프 헤더를 설정했다면 타임스탬프 값을 추출하고 최근 값인지 확인하여 재전송 공격을 방지합니다.
3. 예상 서명을 계산합니다.
    - 공유 비밀 키를 사용하여 HMAC-SHA256 해시를 만듭니다
    - 타임스탬프를 사용하는 경우 요청 본문 앞에 타임스탬프와 콜론(`:`)을 차례로 포함합니다
    - 원시 요청 본문을 해시합니다
    - 결과를 16진수 문자열로 변환합니다
4. 계산된 서명을 요청 헤더의 서명과 비교합니다.

#### OAuth2 인증

OAuth2 클라이언트 자격 증명을 사용하여 webhook 요청을 인증할 수 있습니다. 설정하면 Grafana는 클라이언트 ID와 비밀 키를 사용하여 토큰 URL에서 액세스 토큰을 요청한 다음, webhook 요청의 `Authorization` 헤더에 베어러 토큰으로 포함합니다.

!!! note

    OAuth2 인증을 설정하면 webhook 요청에서 HTTP 기본 인증과 Authorization 요청 헤더보다 우선합니다.

| 옵션 | 설명 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token URL | OAuth2 토큰 엔드포인트의 URL입니다. 이 필드는 Grafana Cloud에서 수정되지 않도록 [보호](../index.md)됩니다. |
| Client ID | OAuth2 클라이언트 ID입니다. |
| Client Secret | OAuth2 클라이언트 비밀 키입니다. |
| Scopes | 액세스 토큰을 얻을 때 요청할 OAuth2 범위의 선택적 목록입니다. |
| Endpoint Parameters | 액세스 토큰 요청에 포함할 선택적 키-값 쌍입니다. |
| TLS | CA 인증서, 클라이언트 인증서, 클라이언트 키를 포함하여 OAuth2 토큰 요청에만 사용되는 선택적 TLS 설정입니다. |
| Proxy | OAuth2 토큰 요청에만 사용되는 선택적 HTTP 프록시 설정입니다. 프록시 URL은 Grafana Cloud에서 수정되지 않도록 [보호](../index.md)됩니다. |

#### 템플릿을 사용하는 선택적 설정

다음 설정을 사용하여 [JSON 페이로드](#body) 안에 사용자 지정 데이터를 포함합니다. 두 옵션 모두 [알림 템플릿](../../template-notifications/index.md) 사용을 지원합니다.

| 옵션 | 설명 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title | 값을 [JSON 페이로드](#body)의 `title` 필드에 문자열로 전송합니다. [알림 템플릿](../../template-notifications/index.md)을 지원합니다. |
| Message | 값을 [JSON 페이로드](#body)의 `message` 필드에 문자열로 전송합니다. [알림 템플릿](../../template-notifications/index.md)을 지원합니다. |
| [Custom Payload](#custom-payload) | 선택적으로 기본 페이로드 형식을 사용자 지정 템플릿으로 재정의합니다. |

#### 선택적 알림 설정

| 옵션 | 설명 |
| ------------------------ | ------------------------------------------------------------------- |
| Disable resolved message | 경보가 해결될 때 알림을 보내지 않으려면 이 옵션을 활성화합니다. |

## 기본 JSON 페이로드

다음 예제는 발생 중인 경보 두 개에 대한 정보가 포함된 webhook 알림의 페이로드를 보여 줍니다.

```json
{
  "receiver": "My Super Webhook",
  "status": "firing",
  "orgId": 1,
  "alerts": [
    {
      "status": "firing",
      "labels": {
        "alertname": "High memory usage",
        "team": "blue",
        "zone": "us-1"
      },
      "annotations": {
        "description": "The system has high memory usage",
        "runbook_url": "https://myrunbook.com/runbook/1234",
        "summary": "This alert was triggered for zone us-1"
      },
      "startsAt": "2021-10-12T09:51:03.157076+02:00",
      "endsAt": "0001-01-01T00:00:00Z",
      "generatorURL": "https://play.grafana.org/alerting/1afz29v7z/edit",
      "fingerprint": "c6eadffa33fcdf37",
      "silenceURL": "https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT2%2Cteam%3Dblue%2Czone%3Dus-1",
      "dashboardURL": "",
      "panelURL": "",
      "values": {
        "B": 44.23943737541908,
        "C": 1
      }
    },
    {
      "status": "firing",
      "labels": {
        "alertname": "High CPU usage",
        "team": "blue",
        "zone": "eu-1"
      },
      "annotations": {
        "description": "The system has high CPU usage",
        "runbook_url": "https://myrunbook.com/runbook/1234",
        "summary": "This alert was triggered for zone eu-1"
      },
      "startsAt": "2021-10-12T09:56:03.157076+02:00",
      "endsAt": "0001-01-01T00:00:00Z",
      "generatorURL": "https://play.grafana.org/alerting/d1rdpdv7k/edit",
      "fingerprint": "bc97ff14869b13e3",
      "silenceURL": "https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT1%2Cteam%3Dblue%2Czone%3Deu-1",
      "dashboardURL": "",
      "panelURL": "",
      "values": {
        "B": 44.23943737541908,
        "C": 1
      }
    }
  ],
  "groupLabels": {},
  "commonLabels": {
    "team": "blue"
  },
  "commonAnnotations": {},
  "externalURL": "https://play.grafana.org/",
  "version": "1",
  "groupKey": "{}:{}",
  "truncatedAlerts": 0,
  "title": "[FIRING:2]  (blue)",
  "state": "alerting",
  "message": "**Firing**\n\nLabels:\n - alertname = T2\n - team = blue\n - zone = us-1\nAnnotations:\n - description = This is the alert rule checking the second system\n - runbook_url = https://myrunbook.com\n - summary = This is my summary\nSource: https://play.grafana.org/alerting/1afz29v7z/edit\nSilence: https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT2%2Cteam%3Dblue%2Czone%3Dus-1\n\nLabels:\n - alertname = T1\n - team = blue\n - zone = eu-1\nAnnotations:\nSource: https://play.grafana.org/alerting/d1rdpdv7k/edit\nSilence: https://play.grafana.org/alerting/silence/new?alertmanager=grafana&matchers=alertname%3DT1%2Cteam%3Dblue%2Czone%3Deu-1\n"
}
```

### 본문

webhook 알림의 JSON 페이로드에는 다음 키-값 쌍이 포함됩니다.

| 키 | 타입 | 설명 |
| ------------------- | ------------------------- | -------------------------------------------------------------------------------- |
| `receiver` | string | 수신 지점의 이름. |
| `status` | string | 경보의 현재 상태로, `firing` 또는 `resolved`. |
| `orgId` | number | 페이로드와 관련된 조직의 ID. |
| `alerts` | [alerts](#alert) 배열 | 트리거된 경보. |
| `groupLabels` | object | 그룹화에 사용되는 레이블로, 문자열 키를 문자열 값에 매핑한 맵. |
| `commonLabels` | object | 모든 경보에 공통된 레이블로, 문자열 키를 문자열 값에 매핑한 맵. |
| `commonAnnotations` | object | 모든 경보에 공통된 어노테이션으로, 문자열 키를 문자열 값에 매핑한 맵. |
| `externalURL` | string | 이 webhook을 보내는 Grafana 인스턴스의 외부 URL. |
| `version` | string | 페이로드 구조의 버전. |
| `groupKey` | string | 그룹화에 사용되는 키. |
| `truncatedAlerts` | number | 잘린 경보의 수. |
| `state` | string | 경보 그룹의 상태(`alerting` 또는 `ok`). |

다음 키-값 쌍도 JSON 페이로드에 포함되며 [알림 템플릿을 사용하는 webhook 설정](#optional-settings-using-templates)에서 지정할 수 있습니다.

| 키 | 타입 | 설명 |
| --------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| `title` | string | 사용자 지정 제목. [알림 템플릿을 사용하는 webhook 설정](#optional-settings-using-templates)에서 지정할 수 있습니다. |
| `message` | string | 사용자 지정 메시지. [알림 템플릿을 사용하는 webhook 설정](#optional-settings-using-templates)에서 지정할 수 있습니다. |

### 경보

Alert 객체는 [`alerts` 필드](#body)에서 제공하는 대로 알림 그룹에 포함된 경보를 나타냅니다.

| 키 | 타입 | 설명 |
| -------------- | ------ | ----------------------------------------------------------------------------------- |
| `status` | string | 경보의 현재 상태로, `firing` 또는 `resolved`. |
| `labels` | object | 이 경보에 속한 레이블로, 문자열 키를 문자열 값에 매핑한 맵. |
| `annotations` | object | 이 경보에 속한 어노테이션으로, 문자열 키를 문자열 값에 매핑한 맵. |
| `startsAt` | string | 경보의 시작 시간. |
| `endsAt` | string | 경보의 종료 시간. 해결되지 않은 경우 기본값은 `0001-01-01T00:00:00Z`입니다. |
| `values` | object | 현재 상태를 트리거한 값. |
| `generatorURL` | string | Grafana UI에 있는 경보 규칙의 URL. |
| `fingerprint` | string | 레이블 핑거프린트. 레이블이 같은 경보는 핑거프린트도 같습니다. |
| `silenceURL` | string | Grafana UI에서 경보 규칙을 사일런스하는 URL. |
| `dashboardURL` | string | 경보에 Dashboard UID 어노테이션이 있는 경우 Grafana 대시보드에 대한 링크. |
| `panelURL` | string | 경보에 Panel ID 어노테이션이 있는 경우 패널에 대한 링크. |
| `imageURL` | string | 이 알림을 만든 규칙에 할당된 패널의 스크린샷 URL. |

## 사용자 지정 페이로드

`Custom Payload` 옵션을 사용하면 [템플릿](../../template-notifications/index.md)으로 webhook 페이로드를 완전히 사용자 지정할 수 있습니다. 이를 통해 webhook 요청의 구조와 내용을 완전히 제어할 수 있습니다.

알림 템플릿을 만들고 관리하는 방법에 대한 자세한 내용은 [알림 템플릿](../../template-notifications/index.md)을 참고하세요.

!!! note

    - Custom Payload를 사용하면 전체 페이로드 구조가 템플릿으로 결정되므로 [`Title`과 `Message` 필드](#optional-notification-settings)는 무시됩니다.
    - Custom Payload는 Grafana Cloud에서 아직 [정식 출시](https://grafana.com/docs/release-life-cycle/#general-availability)되지 않았습니다.

| 옵션 | 설명 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Payload Template | webhook 페이로드의 구조를 정의하는 [알림 템플릿](../../template-notifications/index.md)입니다. |
| Payload Variables | 템플릿에서 `.Vars.<variable_name>`으로 사용할 수 있는 추가 변수를 정의하는 키-값 쌍입니다. |

변수를 포함하는 사용자 지정 페이로드 템플릿의 예제:

```
{
  "alert_name": "{{ .CommonLabels.alertname }}",
  "status": "{{ .Status }}",
  "environment": "{{ .Vars.environment }}",
  "custom_field": "{{ .Vars.custom_field }}"
}
```

### JSON 템플릿 함수

사용자 지정 페이로드를 만들 때 유효한 JSON 구조를 생성하는 데 도움이 되는 여러 템플릿 함수를 사용할 수 있습니다. 여기에는 딕셔너리(`coll.Dict`)와 배열(`coll.Slice`, `coll.Append`)을 만들고 JSON 문자열과 객체 간에 변환(`data.ToJSON`, `data.JSON`)하는 함수가 포함됩니다.

이러한 함수와 기타 템플릿 함수에 대한 자세한 내용은 [알림 템플릿 함수](../../template-notifications/reference.md#namespaced-functions)를 참고하세요.

JSON 도우미 함수를 사용하는 예제:

```go
{- /* Generates a pretty-printed JSON payload with alert group info and individual alerts metadata. */ -}}
{{ define "webhook.custom.payload" -}}
  {{ coll.Dict
  "receiver" .Receiver
  "status" .Status
  "alerts" (tmpl.Exec "webhook.custom.simple_alerts" .Alerts | data.JSON)
  "groupLabels" .GroupLabels
  "commonLabels" .CommonLabels
  "commonAnnotations" .CommonAnnotations
  "externalURL" .ExternalURL
  "version" "1"
  "orgId"  (index .Alerts 0).OrgID
  "truncatedAlerts"  .TruncatedAlerts
  "groupKey" .GroupKey
  "state"  (tmpl.Inline "{{ if eq .Status \"resolved\" }}ok{{ else }}alerting{{ end }}" . )
  "allVariables"  .Vars
  "title" (tmpl.Exec "default.title" . )
  "message" (tmpl.Exec "default.message" . )
  | data.ToJSONPretty " "}}
{{- end }}

{{- /* Embed json templates in other json templates. */ -}}
{{ define "webhook.custom.simple_alerts" -}}
  {{- $alerts := coll.Slice -}}
  {{- range . -}}
    {{ $alerts = coll.Append (coll.Dict
    "status" .Status
    "labels" .Labels
    "startsAt" .StartsAt
    "endsAt" .EndsAt
    ) $alerts}}
  {{- end -}}
  {{- $alerts | data.ToJSON -}}
{{- end }}
```
