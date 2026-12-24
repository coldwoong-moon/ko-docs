<!-- 원문: https://prometheus.io/docs/alerting/latest/notification_examples/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 알림 템플릿 예제

다음은 모두 경보와 그에 해당하는 Alertmanager 설정 파일 구성(alertmanager.yml)의 서로 다른 예제입니다. 각각 [Go 템플릿](http://golang.org/pkg/text/template/) 시스템을 사용합니다.

## Slack 알림 사용자 지정

이 예제에서는 전송된 특정 경보에 대처하는 방법이 담긴 조직 위키의 URL을 보내도록 Slack 알림을 사용자 지정했습니다.

```
global:
  # Also possible to place this URL in a file.
  # Ex: `slack_api_url_file: '/etc/alertmanager/slack_url'`
  slack_api_url: '<slack_webhook_url>'

route:
  receiver: 'slack-notifications'
  group_by: [alertname, datacenter, app]

receivers:
- name: 'slack-notifications'
  slack_configs:
  - channel: '#alerts'
    text: 'https://internal.myorg.net/wiki/alerts/{{ .GroupLabels.app }}/{{ .GroupLabels.alertname }}'
```

## CommonAnnotations의 어노테이션 접근

이 예제에서는 Alertmanager가 보낸 데이터의 `CommonAnnotations`에 저장된 `summary`와 `description`에 접근하여, Slack 수신자에게 보내는 텍스트를 다시 사용자 지정합니다.

경보

```
groups:
- name: Instances
  rules:
  - alert: InstanceDown
    expr: up == 0
    for: 5m
    labels:
      severity: page
    # Prometheus templates apply here in the annotation and label fields of the alert.
    annotations:
      description: '{{ $labels.instance }} of job {{ $labels.job }} has been down for more than 5 minutes.'
      summary: 'Instance {{ $labels.instance }} down'
```

수신자

```
- name: 'team-x'
  slack_configs:
  - channel: '#alerts'
    # Alertmanager templates apply here.
    text: "<!channel> \nsummary: {{ .CommonAnnotations.summary }}\ndescription: {{ .CommonAnnotations.description }}"
```

## 받은 모든 경보 순회

마지막으로 이전 예제와 같은 경보를 가정하고, Alertmanager에서 받은 모든 경보를 순회하면서 각각의 어노테이션 요약과 설명을 새 줄에 출력하도록 수신자를 사용자 지정합니다.

수신자

```
- name: 'default-receiver'
  slack_configs:
  - channel: '#alerts'
    title: "{{ range .Alerts }}{{ .Annotations.summary }}\n{{ end }}"
    text: "{{ range .Alerts }}{{ .Annotations.description }}\n{{ end }}"
```

## 재사용할 수 있는 템플릿 정의하기

첫 번째 예제로 돌아가면, 여러 줄에 걸친 복잡한 템플릿을 피하기 위해 이름 있는 템플릿이 들어 있는 파일을 제공하고 Alertmanager가 이를 로드하게 할 수도 있습니다. `/alertmanager/template/myorg.tmpl` 아래에 파일을 만들고 그 안에 "slack.myorg.text"라는 템플릿을 만듭니다.

```
{{ define "slack.myorg.text" }}https://internal.myorg.net/wiki/alerts/{{ .GroupLabels.app }}/{{ .GroupLabels.alertname }}{{ end}}
```

이제 설정은 "text" 필드에 주어진 이름의 템플릿을 로드하며, 사용자 지정 템플릿 파일의 경로를 제공합니다.

```
global:
  slack_api_url: '<slack_webhook_url>'

route:
  receiver: 'slack-notifications'
  group_by: [alertname, datacenter, app]

receivers:
- name: 'slack-notifications'
  slack_configs:
  - channel: '#alerts'
    text: '{{ template "slack.myorg.text" . }}'

templates:
- '/etc/alertmanager/templates/myorg.tmpl'
```

이 예제는 이 [블로그 글](https://prometheus.io/blog/2016/03/03/custom-alertmanager-templates/)에서 더 자세히 설명합니다.

## 재사용 가능한 HTML 이메일 템플릿 정의

이메일 알림의 HTML 본문에는 외부 파일의 이름 있는 템플릿을 사용할 수 있습니다. 다음 내용으로 `/etc/alertmanager/templates/email.tmpl`을 만듭니다.

```html
{{ define "email.myorg.html" }}
<!DOCTYPE html>
<html>
  <body>
    <h1>{{ .Status | toUpper }}</h1>
    <table>
      <thead>
        <tr>
          <th>Alert</th>
          <th>Summary</th>
        </tr>
      </thead>
      <tbody>
        {{ range .Alerts }}
        <tr>
          <td>{{ index .Labels "alertname" }}</td>
          <td>{{ index .Annotations "summary" }}</td>
        </tr>
        {{ end }}
      </tbody>
    </table>
  </body>
</html>
{{ end }}
```

템플릿 파일을 로드하고 이메일 수신자의 `html` 필드에서 그 이름을 참조합니다.

```yaml
global:
  smtp_smarthost: 'smtp.example.org:587'
  smtp_from: 'alertmanager@example.org'

route:
  receiver: 'email-notifications'

receivers:
- name: 'email-notifications'
  email_configs:
  - to: 'oncall@example.org'
    html: '{{ template "email.myorg.html" . }}'

templates:
- '/etc/alertmanager/templates/*.tmpl'
```

SMTP 인증과 TLS 옵션은 [`<email_config>` 레퍼런스](configuration.md#email_config)를 참고하세요.

## 사용자 지정 웹훅 페이로드로 Gotify에 알림 보내기

[Gotify](https://gotify.net)에는 전용 Alertmanager 수신자가 없지만, 푸시 메시지 API가 단순한 JSON POST이므로 범용 [`webhook_config`](configuration.md#webhook_config)와 그 `payload` 필드로 직접 구동할 수 있습니다.

```yaml
receivers:
- name: gotify
  webhook_configs:
  - url: 'https://gotify.example.com/message'
    http_config:
      authorization:
        credentials_file: /etc/alertmanager/secrets/gotify-secret/token
    payload:
      title: '{{ .Status | toUpper }} {{ .CommonLabels.alertname }}'
      priority: '{{ if eq .Status "firing" }}5{{ else }}0{{ end }}'
      message: |
        {{ range .Alerts }}{{ .Annotations.summary }}
        {{ end }}
```

Markdown 형식과 발생 중인 경보 및 해결된 경보의 별도 섹션을 갖춘 이 예제의 더 완전한 버전은 [`examples/webhook/gotify.yml`](https://github.com/prometheus/alertmanager/blob/main/examples/webhook/gotify.yml)에서 볼 수 있습니다.
