<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 템플릿 예제

알림 템플릿을 사용하면 기본 알림 메시지를 변경할 수 있습니다.

알림 메시지의 내용과 형식을 수정할 수 있습니다. 예를 들어 특정 정보만 표시하도록 내용을 사용자 지정하거나, Slack이나 이메일 같은 특정 수신 지점에 맞게 형식을 조정할 수 있습니다.

!!! note

    알림 템플릿에 경보 인스턴스에 대한 추가 정보를 넣지 마세요. 이 정보는 알림 메시지에서만 볼 수 있습니다.

    대신 [어노테이션이나 레이블을 사용](../../alerting-rules/templates/index.md)하여 경보에 직접 정보를 추가해야 합니다. 그러면 Grafana 안의 경보 상태와 경보 이력에서도 정보를 볼 수 있습니다. 그런 다음 알림 템플릿에서 새 경보 어노테이션이나 레이블을 출력할 수 있습니다.

이 페이지에서는 일반적인 알림 메시지를 템플릿으로 만드는 방법을 보여 주는 다양한 예제를 제공합니다. 알림 템플릿에 대한 자세한 내용은 다음을 참고하세요.

- [알림을 템플릿으로 만들기](index.md)
- [알림 템플릿 선택, 생성, 미리보기](manage-notification-templates.md)
- [알림 템플릿 레퍼런스](reference.md)

## 기본 예제

알림 템플릿은 점(`.`)을 사용하여 [알림 데이터](reference.md#notification-data)에 접근할 수 있습니다. 다음 예제에서는 [템플릿 언어](language.md)의 몇 가지 기본적인 사용법을 보여 줍니다.

### 텍스트 형식 지정 예제

알림 템플릿의 텍스트 형식 지정은 수신 지점 유형에 따라 다릅니다. 플랫폼마다 고유한 형식 지정 구문이 있습니다.

#### Slack 형식 지정

Slack 수신 지점에서는 다음을 사용할 수 있습니다.

```go
{{ define "slack_formatted_message" -}}
*This text will be bold in Slack*
_This text will be italic in Slack_
Regular text without formatting
{{ end }}
```

템플릿을 실행합니다.

```go
{{ template "slack_formatted_message" . }}
```

```template_output
*This text will be bold in Slack*
_This text will be italic in Slack_
Regular text without formatting
```

#### 추가 수신 지점 유형

!!! note

    각 수신 지점 유형에는 고유한 형식 지정 요구 사항이 있습니다.

    - 일부는 Markdown 방식의 형식 지정을 지원합니다
    - 다른 일부는 HTML 태그를 사용합니다
    - 일부는 형식 지정을 전혀 지원하지 않을 수 있습니다

    지원되는 형식 지정 구문은 해당 수신 지점의 문서를 확인하세요.

## 템플릿 로직 예제

텍스트 형식 지정 외에도 템플릿 로직을 사용하여 동적 알림 내용을 만들 수 있습니다. 다음 예제에서는 기본적인 템플릿 작업을 보여 줍니다.

### 조건부 로직

알림에 있는 모든 경보에 공통 레이블(`.CommonLabels`)이 있는지 확인하려면 `if`를 사용합니다.

```go
{{ define "custom_message" -}}
{{ if .CommonLabels }}
Alerts have common labels
{{ else }}
There are no common labels
{{ end }}
{{ end }}
```

### 경보 반복하기

알림의 경보를 반복하면서 특정 레이블을 출력하려면 `range`와 `index`를 사용합니다.

```go
{{ define "custom_message" -}}
{{ range .Alerts }}
The name of the alert is {{ index .Labels "alertname" }}
{{ end }}
{{ end }}
```

또는 `.` 표기법을 사용하여 키의 값을 출력할 수 있습니다.

```go
{{ define "custom_message" -}}
{{ range .Alerts }}
The name of the alert is {{ .Labels.alertname }}
{{ end }}
{{ end }}
```

그런 다음 [알림 데이터(점 `.`)](reference.md#notification-data)를 전달하여 템플릿을 사용할 수 있습니다.

```go
{{ template "custom_message" . }}
```

```template_output
The name of the alert is InstanceDown

The name of the alert is CpuOverload
```

## 요약과 설명이 있는 경보 출력하기

다음은 알림에 있는 각 경보의 summary와 description 어노테이션을 표시하는 예제입니다.

```go
{{ define "custom.alerts" -}}
{{ len .Alerts }} alert(s)
{{ range .Alerts -}}
  {{ template "alert.summary_and_description" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.summary_and_description" }}
  Summary: {{.Annotations.summary}}
  Status: {{ .Status }}
  Description: {{.Annotations.description}}
{{ end -}}
```

이 예제에서는 다음과 같습니다.

- 하나의 [경보](reference.md#alert)에 대한 `summary`, `status`, `description`을 출력하는 템플릿(`alert.summary_and_description`)이 정의됩니다.
- 주 템플릿 `custom.alerts`는 [알림 데이터](reference.md#notification-data)의 경보 목록(`.Alerts`)을 반복하면서 `alert.summary_and_description` 템플릿을 실행하여 각 경보의 세부 정보를 출력합니다.

점(`.`)을 전달하여 템플릿을 실행합니다.

```go
{{ template "custom.alerts" . }}
```

```template_output
2 alert(s)

  Summary: The database server db1 has exceeded 75% of available disk space.
  Status: firing
  Description: This alert fires when a database server is at risk of running out of disk space. You should take measures to increase the maximum available disk space as soon as possible to avoid possible corruption.

  Summary: The web server web1 has been responding to 5% of HTTP requests with 5xx errors for the last 5 minutes.
  Status: resolved
  Description: This alert fires when a web server responds with more 5xx errors than expected. This could be an issue with the web server or a backend service.
```

## 발생 중인 경보와 해결된 경보 출력하기

다음 예제는 앞의 예제와 비슷하지만 발생 중인 경보와 해결된 경보를 구분합니다.

```go
{{ define "custom.firing_and_resolved_alerts" -}}
{{ len .Alerts.Resolved }} resolved alert(s)
{{ range .Alerts.Resolved -}}
  {{ template "alert.summary_and_description" . -}}
{{ end }}
{{ len .Alerts.Firing }} firing alert(s)
{{ range .Alerts.Firing -}}
  {{ template "alert.summary_and_description" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.summary_and_description" }}
  Summary: {{.Annotations.summary}}
  Status: {{ .Status }}
  Description: {{.Annotations.description}}
{{ end -}}
```

템플릿은 `.Alerts` 대신 `.Alerts.Firing`과 `.Alerts.Resolved`에 각각 접근하여 각 경보의 세부 정보를 출력합니다.

점(`.`)을 전달하여 템플릿을 실행합니다.

```go
{{ template "custom.firing_and_resolved_alerts" . }}
```

```template_output
1 resolved alert(s)

  Summary: The database server db1 has exceeded 75% of available disk space.
  Status: resolved
  Description: This alert fires when a database server is at risk of running out of disk space. You should take measures to increase the maximum available disk space as soon as possible to avoid possible corruption.

1 firing alert(s)

  Summary: The web server web1 has been responding to 5% of HTTP requests with 5xx errors for the last 5 minutes.
  Status: firing
  Description: This alert fires when a web server responds with more 5xx errors than expected. This could be an issue with the web server or a backend service.
```

## 공통 레이블과 어노테이션 출력하기

이 예제에서는 알림의 모든 경보에 공통된 레이블과 어노테이션만 표시합니다.

```go
{{ define "custom.common_labels_and_annotations" -}}
{{ len .Alerts.Resolved }} resolved alert(s)
{{ len .Alerts.Firing }} firing alert(s)
Common labels: {{ len .CommonLabels.SortedPairs }}
{{ range .CommonLabels.SortedPairs -}}
- {{ .Name }} = {{ .Value }}
{{ end }}
Common annotations: {{ len .CommonAnnotations.SortedPairs }}
{{ range .CommonAnnotations.SortedPairs }}
- {{ .Name }} = {{ .Value }}
{{ end }}
{{ end -}}
```

`.CommonAnnotations`와 `.CommonLabels`는 [알림 데이터](reference.md#notification-data)의 일부입니다.

점(`.`)을 인수로 전달하여 템플릿을 실행합니다.

```go
{{ template "custom.common_labels_and_annotations" . }}
```

```template_output
1 resolved alert(s)
1 firing alert(s)
Common labels: 2
- grafana_folder = server_alerts
- team = server_admin

Common annotations: 0
```

## 개별 레이블과 어노테이션 출력하기

이 예제에서는 알림에 있는 각 [경보](reference.md#alert)의 모든 레이블과 어노테이션을 표시합니다.

```go
{{ define "custom.alert_labels_and_annotations" -}}
{{ len .Alerts.Resolved }} resolved alert(s)
{{ range .Alerts.Resolved -}}
  {{ template "alert.labels_and_annotations" . -}}
{{ end }}
{{ len .Alerts.Firing }} firing alert(s)
{{ range .Alerts.Firing -}}
  {{ template "alert.labels_and_annotations" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.labels_and_annotations" }}
Alert labels: {{ len .Labels.SortedPairs }}
{{ range .Labels.SortedPairs -}}
- {{ .Name }} = {{ .Value }}
{{ end -}}
Alert annotations: {{ len .Annotations.SortedPairs }}
{{ range .Annotations.SortedPairs -}}
- {{ .Name }} = {{ .Value }}
{{ end -}}
{{ end -}}
```

이 예제에서는 다음과 같습니다.

- `custom.alert_labels_and_annotations` 템플릿은 앞의 예제와 비슷하게 해결된 경보와 발생 중인 경보의 목록을 반복합니다. 그런 다음 각 경보에 대해 `alert.labels_and_annotations`를 실행합니다.
- `alert.labels_and_annotations` 템플릿은 `.Labels.SortedPairs`와 `.Annotations.SortedPairs`에 접근하여 모든 경보 레이블과 어노테이션을 출력합니다.

점(`.`)을 전달하여 템플릿을 실행합니다.

```go
{{ template "custom.alert_labels_and_annotations" . }}
```

```template_output
1 resolved alert(s)

Alert labels: 4
- alertname = db_server_disk_space
- grafana_folder = server_alerts
- server = db1
- team = server_admin

Alert annotations: 2
- summary = The database server db1 has exceeded 75% of available disk space.
- description = This alert fires when a database server is at risk of running out of disk space. You should take measures to increase the maximum available disk space as soon as possible to avoid possible corruption.

1 firing alert(s)

Alert labels: 4
- alertname = web_server_http_errors
- grafana_folder = server_alerts
- server = web1
- team = server_admin

Alert annotations: 2
- summary = The web server web1 has been responding to 5% of HTTP requests with 5xx errors for the last 5 minutes.
- description = This alert fires when a web server responds with more 5xx errors than expected. This could be an issue with the web server or a backend service.
```

## Grafana의 런북과 경보 데이터 URL 출력하기

다음 예제는 Grafana 관리형 경보에서만 작동합니다. Grafana 관리형 경보에만 있는 `DashboardURL`, `PanelURL`, `SilenceURL` 같은 일부 [경보 데이터](reference.md#alert)를 표시합니다.

```go
{{ define "custom.alert_additional_details" -}}
{{ len .Alerts.Resolved }} resolved alert(s)
{{ range .Alerts.Resolved -}}
  {{ template "alert.additional_details" . -}}
{{ end }}
{{ len .Alerts.Firing }} firing alert(s)
{{ range .Alerts.Firing -}}
  {{ template "alert.additional_details" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.additional_details" }}
- Dashboard: {{ .DashboardURL }}
- Panel: {{ .PanelURL }}
- AlertGenerator: {{ .GeneratorURL }}
- Silence: {{ .SilenceURL }}
- RunbookURL: {{ .Annotations.runbook_url}}
{{ end -}}
```

점(`.`)을 전달하여 템플릿을 실행합니다.

```go
{{ template "custom.alert_additional_details" . }}
```

```template_output
1 resolved alert(s)

- Dashboard: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395
- Panel: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395&viewPanel=31
- AlertGenerator: ?orgId=1
- Silence: https://example.com/alerting/silence/new
- RunbookURL: https://example.com/on-call/db_server_disk_space

1 firing alert(s)

- Dashboard: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395
- Panel: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395&viewPanel=31
- AlertGenerator: ?orgId=1
- Silence: https://example.com/alerting/silence/new
- RunbookURL: https://example.com/on-call/web_server_http_errors
```

## 알림 제목 출력하기

제목은 알림 내용을 한 줄로 요약합니다.

다음은 알림에 있는 발생 중인 경보와 해결된 경보의 수를 표시하는 기본 예제입니다.

```go
{{ define "custom_title" -}}
{{ if gt (.Alerts.Firing | len) 0 }}🚨 {{ .Alerts.Firing | len }} firing alerts. {{ end }}{{ if gt (.Alerts.Resolved | len) 0 }}✅ {{ .Alerts.Resolved | len }} resolved alerts.{{ end }}
{{ end -}}
```

점(`.`)을 인수로 전달하여 템플릿을 실행합니다.

```go
{{ template "custom_title" . }}
```

```template_output
🚨 1 firing alerts. ✅ 1 resolved alerts.
```

다음 예제는 Grafana에서 사용되는 기본 제목 템플릿의 사본입니다.

```go
{{ define "copy_of_default_title" -}}
[{{ .Status | toUpper }}{{ if eq .Status "firing" }}:{{ .Alerts.Firing | len }}{{ if gt (.Alerts.Resolved | len) 0 }}, RESOLVED:{{ .Alerts.Resolved | len }}{{ end }}{{ end }}] {{ .GroupLabels.SortedPairs.Values | join " " }} {{ if gt (len .CommonLabels) (len .GroupLabels) }}({{ with .CommonLabels.Remove .GroupLabels.Names }}{{ .Values | join " " }}{{ end }}){{ end }}
{{ end }}
```

이는 더 고급 예제입니다.

- 알림에 있는 발생 중인 경보와 해결된 경보의 수를 출력합니다.
- [여러 경보를 하나의 알림으로 그룹화](../../fundamentals/notifications/group-alert-notifications.md)하는 데 사용되는 레이블인 `.GroupLabels`를 출력합니다.
- `.GroupLabels`에 있는 레이블을 제외한 `CommonLabels`를 출력합니다.

점(`.`)을 전달하여 템플릿을 실행합니다.

```go
{{ template "copy_of_default_title" . }}
```

```template_output
[FIRING:1, RESOLVED:1] api warning (sql_db)
```

## 시간 범위가 있는 대시보드 링크 출력하기

경보 알림에 대시보드나 패널에 대한 링크를 포함할 수 있습니다. 이는 경보 규칙이 대시보드 패널에서 만들어졌거나 기존 대시보드에 시각화된 대상을 모니터링할 때 유용합니다.

알림에 대시보드 링크를 포함하면 대응 담당자가 조사를 위한 관련 컨텍스트로 빠르게 이동하는 데 도움이 됩니다.

다음 방법 중 하나를 사용하여 경보 알림에 올바른 시간 범위가 있는 대시보드 링크를 포함하세요.

1. [경보 규칙을 패널에 연결](../../alerting-rules/link-alert-rules-to-panels.md)할 수 있습니다. 그러면 `{{.Alert.DashboardURL}}`과 `{{.Alert.PanelURL}}`을 통해 대시보드와 패널 URL이 포함됩니다.

    ```go
    {{ define "custom.link_to_dashboard" -}}
    {{ range .Alerts -}}
      Dashboard: {{.DashboardURL}}
      Panel: {{ .PanelURL }}
    {{ end -}}
    {{ end -}}
    ```

    다음을 사용하여 템플릿을 실행합니다.

    ```go
    {{ template "custom.link_to_dashboard" . }}
    ```

    ```template_output
    Dashboard: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395
    Panel: https://example.com/d/uiyahbsdaubsd?from=1740070380000&orgId=1&to=1740074106395&viewPanel=31
    ```

    이러한 URL에는 경보의 시간에 따른 시간 범위가 포함됩니다.

    - `from`: 경보가 시작되기 1시간 전.
    - `to`: 경보가 발생 중이면 현재 시간, 해결되었으면 경보의 종료 시간.

1. 또는 사용자 지정 어노테이션을 사용하여 대시보드 URL을 설정하고, `{{.Alert.StartsAt}}`과 `{{.Alert.EndsAt}}`에서 도출한 `from`과 `to` 쿼리 매개변수로 전체 URL을 만들 수 있습니다.

    ```go
    {{ define "custom.my_dashboard_url_annotation" -}}
    {{ range .Alerts -}}

      {{/* StartsAt - 1h */}}
      {{- $from := (.StartsAt.Add -3600000000000).UnixMilli }}

      {{- $to := "" }}
      {{- if eq .Status "resolved" }}
         {{- $to = (.EndsAt).UnixMilli }}
      {{- else -}}
        {{/* Use current time if alert is firing */}}
        {{- $to = (time.Now).UnixMilli }}
      {{- end -}}

      Dashboard: {{.Annotations.MyDashboardURL}}?from={{$from}}&to={{$to}}
    {{ end }}
    {{ end }}
    ```

    이 템플릿을 사용하려면 `from`과 `to` 매개변수 없이 기본 대시보드 URL이 들어 있는 `MyDashboardURL`이라는 사용자 지정 어노테이션을 정의하세요. 예: `http://localhost:3000/d/uiyahbsdaubsd`.

    다음을 사용하여 템플릿을 실행합니다.

    ```go
    {{ template "custom.my_dashboard_url_annotation" . }}
    ```

    ```template_output
    Dashboard: http://localhost:3000/d/uiyahbsdaubsd?from=1740070380000&to=1740071880000
    ```

## 사용자 지정 JSON 페이로드

webhook 수신 지점의 [사용자 지정 페이로드 옵션](../manage-contact-points/integrations/webhook-notifier.md#custom-payload)을 사용하면 사용자 지정 템플릿으로 webhook 알림의 페이로드를 사용자 지정할 수 있습니다.

다음 예제는 `tmpl.Exec`로 다른 템플릿을 실행하고 `coll.Dict`와 `data.ToJSON` 같은 함수로 JSON 데이터를 처리하고 형식을 지정하여 사용자 지정 JSON 페이로드를 생성합니다.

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

```template_output
{
 "alerts": [
  {
   "endsAt": "0001-01-01T00:00:00Z",
   "labels": {
    "alertname": "InstanceDown",
    "grafana_folder": "Test Folder",
    "instance": "instance1"
   },
   "startsAt": "2025-04-21T10:19:46.179Z",
   "status": "firing"
  },
  {
   "endsAt": "2025-04-22T10:19:46.179Z",
   "labels": {
    "alertname": "CpuUsage",
    "grafana_folder": "Test Folder",
    "instance": "instance1"
   },
   "startsAt": "2025-04-22T06:19:46.179Z",
   "status": "resolved"
  }
 ],
 "allVariables": {},
 "commonAnnotations": {},
 "commonLabels": {
  "grafana_folder": "Test Folder",
  "instance": "instance1"
 },
 "externalURL": "http://localhost:3000/",
 "groupKey": "",
 "groupLabels": {
  "group_label": "group_label_value"
 },
 "message": "**Firing**\n\nValue: B=22, C=1\nLabels:\n - alertname = InstanceDown\n - grafana_folder = Test Folder\n - instance = instance1\nAnnotations:\n - summary = Instance instance1 has been down for more than 5 minutes\nSource: http://grafana.com/alerting/grafana/cdeqmlhvflz40f/view?orgId=1\nSilence: http://localhost:3000/alerting/silence/new?alertmanager=grafana\u0026matcher=alertname%3DInstanceDown\u0026matcher=grafana_folder%3DTest+Folder\u0026matcher=instance%3Dinstance1\u0026orgId=1\nDashboard: http://localhost:3000/d/dashboard_uid?from=1745227186179\u0026orgId=1\u0026to=1745317189058\nPanel: http://localhost:3000/d/dashboard_uid?from=1745227186179\u0026orgId=1\u0026to=1745317189058\u0026viewPanel=1\n\n\n**Resolved**\n\nValue: B=22, C=1\nLabels:\n - alertname = CpuUsage\n - grafana_folder = Test Folder\n - instance = instance1\nAnnotations:\n - summary = CPU usage above 90%\nSource: http://grafana.com/alerting/grafana/oZSMdGj7z/view?orgId=1\nSilence: http://localhost:3000/alerting/silence/new?alertmanager=grafana\u0026matcher=alertname%3DCpuUsage\u0026matcher=grafana_folder%3DTest+Folder\u0026matcher=instance%3Dinstance1\u0026orgId=1\nDashboard: http://localhost:3000/d/dashboard_uid?from=1745299186179\u0026orgId=1\u0026to=1745317186179\nPanel: http://localhost:3000/d/dashboard_uid?from=1745299186179\u0026orgId=1\u0026to=1745317186179\u0026viewPanel=1\n",
 "orgId": 1,
 "receiver": "TestReceiver",
 "state": "alerting",
 "status": "firing",
 "title": "[FIRING:1, RESOLVED:1] group_label_value (Test Folder instance1)",
 "truncatedAlerts": null,
 "version": "1"
}
```
