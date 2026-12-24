<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/file-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 설정 파일을 사용하여 경보 리소스 프로비저닝하기

버전 관리할 수 있는 설정 파일을 사용하여 경보 리소스를 관리합니다. Grafana가 시작되면 설정 파일에 정의된 리소스를 프로비저닝합니다. [프로비저닝](../../../../administration/provisioning/index.md)은 Grafana 인스턴스에서 기존 리소스를 만들거나 업데이트하거나 삭제할 수 있습니다.

이 가이드에서는 YAML 파일을 사용하여 경보 리소스를 프로비저닝하는 단계와 참고 자료를 개괄적으로 설명합니다. 실용적인 데모는 [이 Grafana OSS와 Docker Compose 사용 예제](https://github.com/grafana/provisioning-alerting-examples/tree/main/config-files)를 복제하여 사용해 볼 수 있습니다.

!!! note

    - 설정 파일을 사용한 [Grafana 프로비저닝](../../../../administration/provisioning/index.md)은 Grafana Cloud에서 사용할 수 없습니다.

    - 파일에서 프로비저닝된 리소스는 Grafana에서 편집할 수 없습니다. 프로비저닝 파일을 변경하고 Grafana를 다시 시작하거나 핫 리로드를 수행해야만 리소스 프로퍼티를 변경할 수 있습니다. 이렇게 하면 파일이 다시 프로비저닝되거나 핫 리로드가 수행될 때 덮어쓰일 변경을 리소스에 하지 못하게 됩니다.

    - 설정 파일을 사용한 프로비저닝은 Grafana 시스템의 초기 설정 중에 이루어지지만, [Grafana Admin API](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 사용하여 언제든지 다시 실행할 수 있습니다.

    - 기존 경보 리소스를 가져오면 충돌이 발생합니다. 가져오려는 리소스가 있으면 먼저 제거하세요.

프로비저닝하는 리소스에 따라 파일을 설정하는 방법과 각 객체에 필요한 필드에 대한 세부 정보가 아래에 나열되어 있습니다.

## 경보 규칙 가져오기

Grafana 인스턴스에서 프로비저닝 파일을 사용하여 경보 규칙을 만들거나 삭제합니다.

1. Grafana에서 경보 규칙 그룹을 찾습니다.
1. 경보 규칙의 프로비저닝 파일을 [내보내고](../export-alerting-resources/index.md#export-alert-rules) 다운로드합니다.
1. 내용을 YAML 또는 JSON 설정 파일에 복사하고, 경보 리소스를 가져올 Grafana 인스턴스의 `provisioning/alerting` 디렉터리에 추가합니다.

    설정 파일의 예는 아래에서 찾을 수 있습니다.

1. Grafana 인스턴스를 다시 시작합니다(또는 Admin API를 사용하여 프로비저닝된 파일을 다시 로드합니다).

다음은 경보 규칙을 만드는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of rule groups to import or update
groups:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the rule group
    name: my_rule_group
    # <string, required> name of the folder the rule group will be stored in
    folder: my_first_folder
    # <duration, required> interval that the rule group should be evaluated at
    interval: 60s
    # <list, required> list of rules that are part of the rule group
    rules:
      # <string, required> unique identifier for the rule. Should not exceed 40 symbols. Only letters, numbers, - (hyphen), and _ (underscore) allowed.
      - uid: my_id_1
        # <string, required> title of the rule that will be displayed in the UI
        title: my_first_rule
        # <string, required> which query should be used for the condition
        condition: A
        # <list, required> list of query objects that should be executed on each
        #                  evaluation - should be obtained through the API
        data:
          - refId: A
            datasourceUid: '__expr__'
            model:
              conditions:
                - evaluator:
                    params:
                      - 3
                    type: gt
                  operator:
                    type: and
                  query:
                    params:
                      - A
                  reducer:
                    type: last
                  type: query
              datasource:
                type: __expr__
                uid: '__expr__'
              expression: 1==0
              intervalMs: 1000
              maxDataPoints: 43200
              refId: A
              type: math
        # <string> UID of a dashboard that the alert rule should be linked to
        dashboardUid: my_dashboard
        # <int> ID of the panel that the alert rule should be linked to
        panelId: 123
        # <string> the state the alert rule will have when no data is returned
        #          possible values: "NoData", "Alerting", "OK", default = NoData
        noDataState: Alerting
        # <string> the state the alert rule will have when the query execution
        #          failed - possible values: "Error", "Alerting", "OK"
        #          default = Alerting
        execErrState: Alerting
        # <duration, required> for how long should the alert fire before alerting
        for: 60s
        # <map<string, string>> a map of strings to pass around any data
        annotations:
          some_key: some_value
        # <map<string, string> a map of strings that can be used to filter and
        #                      route alerts
        labels:
          team: sre_team_1
```

다음은 경보 규칙을 삭제하는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of alert rule UIDs that should be deleted
deleteRules:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> unique identifier for the rule
    uid: my_id_1
```

## 수신 지점 가져오기

Grafana 인스턴스에서 프로비저닝 파일을 사용하여 수신 지점을 만들거나 삭제합니다.

1. Grafana에서 수신 지점을 찾습니다.
1. 수신 지점의 프로비저닝 파일을 [내보내고](../export-alerting-resources/index.md#export-contact-points) 다운로드합니다.
1. 내용을 YAML 또는 JSON 설정 파일에 복사하고, 경보 리소스를 가져올 Grafana 인스턴스의 `provisioning/alerting` 디렉터리에 추가합니다.

    설정 파일의 예는 아래에서 찾을 수 있습니다.

1. Grafana 인스턴스를 다시 시작합니다(또는 Admin API를 사용하여 프로비저닝된 파일을 다시 로드합니다).

다음은 수신 지점을 만드는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of contact points to import or update
contactPoints:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the contact point
    name: cp_1
    receivers:
      # <string, required> unique identifier for the receiver. Should not exceed 40 symbols. Only letters, numbers, - (hyphen), and _ (underscore) allowed.
      - uid: first_uid
        # <string, required> type of the receiver
        type: prometheus-alertmanager
        # <bool, optional> Disable the additional [Incident Resolved] follow-up alert, default = false
        disableResolveMessage: false
        # <object, required> settings for the specific receiver type
        settings:
          url: http://test:9000
```

다음은 수신 지점을 삭제하는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of receivers that should be deleted
deleteContactPoints:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> unique identifier for the receiver
    uid: first_uid
```

### 설정

다음은 여러 수신 지점 통합에 사용할 수 있는
설정의 몇 가지 예입니다.

??? note "Alertmanager"

    #### Alertmanager

    ```yaml
    type: prometheus-alertmanager
    settings:
      # <string, required>
      url: http://localhost:9093
      # <string>
      basicAuthUser: abc
      # <string>
      basicAuthPassword: abc123
    ```

??? note "DingDing"

    #### DingDing

    ```yaml
    type: dingding
    settings:
      # <string, required>
      url: https://oapi.dingtalk.com/robot/send?access_token=xxxxxxxxx
      # <string> options: link, actionCard
      msgType: link
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "Discord"

    #### Discord

    ```yaml
    type: discord
    settings:
      # <string, required>
      url: https://discord/webhook
      # <string>
      avatar_url: https://my_avatar
      # <bool>
      use_discord_username: false
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "E-Mail"

    #### E-Mail

    ```yaml
    type: email
    settings:
      # <string, required>
      addresses: me@example.com;you@example.com
      # <bool>
      singleEmail: false
      # <string>
      message: my optional message to include
      # <string>
      subject: |
        {{ template "default.title" . }}
    ```

??? note "Google Chat"

    #### Google Chat

    ```yaml
    type: googlechat
    settings:
      # <string, required>
      url: https://google/webhook
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "Kafka"

    #### Kafka

    ```yaml
    type: kafka
    settings:
      # <string, required>
      kafkaRestProxy: http://localhost:8082
      # <string, required>
      kafkaTopic: topic1
    ```

??? note "LINE"

    #### LINE

    ```yaml
    type: line
    settings:
      # <string, required>
      token: xxx
    ```

??? note "MQTT"

    #### MQTT

    ```yaml
    type: mqtt
    settings:
      # <string, required>
      brokerUrl: tcp://127.0.0.1:1883
      # <string>
      clientId: grafana
      # <string, required>
      topic: grafana/alerts
      # <string>
      messageFormat: json
      # <string>
      username: grafana
      # <string>
      password: password1
      # <string>
      qos: 0
      # <bool>
      retain: false
      # <map>
      tlsConfig:
        # <bool>
        insecureSkipVerify: false
        # <string>
        clientCertificate: certificate in PEM format
        # <string>
        clientKey: key in PEM format
        # <string>
        caCertificate: CA certificate in PEM format
    ```

??? note "Microsoft Teams"

    #### Microsoft Teams

    ```yaml
    type: teams
    settings:
      # <string, required>
      url: https://ms_teams_url
      # <string>
      title: |
        {{ template "default.title" . }}
      # <string>
      sectiontitle: ''
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "OpsGenie"

    #### OpsGenie

    ```yaml
    type: opsgenie
    settings:
      # <string, required>
      apiKey: xxx
      # <string, required>
      apiUrl: https://api.opsgenie.com/v2/alerts
      # <string>
      message: |
        {{ template "default.title" . }}
      # <string>
      description: some descriptive description
      # <bool>
      autoClose: false
      # <bool>
      overridePriority: false
      # <string> options: tags, details, both
      sendTagsAs: both
    ```

??? note "PagerDuty"

    #### PagerDuty

    ```yaml
    type: pagerduty
    settings:
      # <string, required> the 32-character Events API key https://support.pagerduty.com/docs/api-access-keys#events-api-keys
      integrationKey: XXX
      # <string> options: critical, error, warning, info
      severity: critical
      # <string>
      class: ping failure
      # <string>
      component: Grafana
      # <string>
      group: app-stack
      # <string>
      summary: |
        {{ template "default.message" . }}
    ```

??? note "Pushover"

    #### Pushover

    ```yaml
    type: pushover
    settings:
      # <string, required>
      apiToken: XXX
      # <string, required>
      userKey: user1,user2
      # <string>
      device: device1,device2
      # <string> options (high to low): 2,1,0,-1,-2
      priority: '2'
      # <string>
      retry: '30'
      # <string>
      expire: '120'
      # <string> the number of seconds before a message expires and is deleted automatically. Examples: 10s, 5m30s, 8h.
      ttl:
      # <string>
      sound: siren
      # <string>
      okSound: magic
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "Slack"

    #### Slack

    ```yaml
    type: slack
    settings:
      # <string, required>
      recipient: alerting-dev
      # <string, required>
      token: xxx
      # <string>
      username: grafana_bot
      # <string>
      icon_emoji: heart
      # <string>
      icon_url: https://icon_url
      # <string>
      mentionUsers: user_1,user_2
      # <string>
      mentionGroups: group_1,group_2
      # <string> options: here, channel
      mentionChannel: here
      # <string> Optionally provide a Slack incoming webhook URL for sending messages, in this case the token isn't necessary
      url: https://some_webhook_url
      # <string>
      endpointUrl: https://custom_url/api/chat.postMessage
      # <string>
      color: {{ if eq .Status "firing" }}#D63232{{ else }}#36a64f{{ end }}
      # <string>
      title: |
        {{ template "slack.default.title" . }}
      text: |
        {{ template "slack.default.text" . }}
    ```

??? note "Sensu Go"

    #### Sensu Go

    ```yaml
    type: sensugo
    settings:
      # <string, required>
      url: http://sensu-api.local:8080
      # <string, required>
      apikey: xxx
      # <string>
      entity: default
      # <string>
      check: default
      # <string>
      handler: some_handler
      # <string>
      namespace: default
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "Telegram"

    #### Telegram

    ```yaml
    type: telegram
    settings:
      # <string, required>
      bottoken: xxx
      # <string, required>
      chatid: some_chat_id
      # <string>
      message: |
        {{ template "default.message" . }}
    ```

??? note "Threema Gateway"

    #### Threema Gateway

    ```yaml
    type: threema
    settings:
      # <string, required>
      api_secret: xxx
      # <string, required>
      gateway_id: A5K94S9
      # <string, required>
      recipient_id: A9R4KL4S
    ```

??? note "VictorOps"

    #### VictorOps

    ```yaml
    type: victorops
    settings:
      # <string, required>
      url: XXX
      # <string> options: CRITICAL, WARNING
      messageType: CRITICAL
    ```

??? note "Webhook"

    #### Webhook

    ```yaml
    type: webhook
    settings:
      # <string, required>
      url: https://endpoint_url
      # <string> options: POST, PUT
      httpMethod: POST
      # <string>
      username: abc
      # <string>
      password: abc123
      # <string>
      authorization_scheme: Bearer
      # <string>
      authorization_credentials: abc123
      # <string>
      maxAlerts: '10'
      # <map>
      tlsConfig:
        # <bool>
        insecureSkipVerify: false
        # <string>
        clientCertificate: certificate in PEM format
        # <string>
        clientKey: key in PEM format
        # <string>
        caCertificate: CA certificate in PEM format
      hmacConfig:
        #<string>
        secret: secret-key
        #<string>
        header: X-Grafana-Alerting-Signature
        #<string>
        timestampHeader: X-Grafana-Alerting-Signature-Timestamp
    ```

??? note "WeCom"

    #### WeCom

    ```yaml
    type: wecom
    settings:
      # <string, required>
      url: https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=xxxxxxxx
      # <string>
      message: |
        {{ template "default.message" . }}
      # <string>
      title: |
        {{ template "default.title" . }}
    ```

## 알림 템플릿 그룹 가져오기

Grafana 인스턴스에서 프로비저닝 파일을 사용하여 알림 템플릿 그룹을 만들거나 삭제합니다.

1. Grafana에서 알림 템플릿 그룹을 찾습니다.
1. 템플릿 내용과 이름을 복사하여 템플릿 그룹을 [내보냅니다](../export-alerting-resources/index.md#export-notification-template-groups).
1. 내용을 YAML 또는 JSON 설정 파일에 복사하고, 경보 리소스를 가져올 Grafana 인스턴스의 `provisioning/alerting` 디렉터리에 추가합니다.

    설정 파일의 예는 아래에서 찾을 수 있습니다.

1. Grafana 인스턴스를 다시 시작합니다(또는 Admin API를 사용하여 프로비저닝된 파일을 다시 로드합니다).

다음은 알림 템플릿 그룹을 만드는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of templates to import or update
templates:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the template group, must be unique
    name: my_first_template
    # <string, required> content of the template group
    template: |
      {{ define "my_first_template" }}
        Custom notification message
      {{ end }}
```

다음은 알림 템플릿 그룹을 삭제하는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of alert rule UIDs that should be deleted
deleteTemplates:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the template group, must be unique
    name: my_first_template
```

## 알림 정책 가져오기

Grafana 인스턴스에서 프로비저닝 파일을 사용하여 알림 정책 트리를 만들거나 재설정합니다.

Grafana에서는 전체 알림 정책 트리를 하나의 큰 리소스로 간주합니다. 새로운 특정 정책은 루트 정책 아래에 하위 정책으로 추가하세요. 특정 정책은 서로 의존할 수 있으므로 정책 트리의 일부만 프로비저닝할 수 없으며, 전체 트리를 한곳에서 정의해야 합니다.

!!! warning

    정책 트리는 단일 리소스이므로 프로비저닝하면 알림 정책 트리의 모든 정책을 덮어씁니다. 그러나 경보 규칙이 수신 지점을 직접 선택할 때 만들어지는 내부 정책에는 영향을 주지 않습니다.

1. Grafana에서 알림 정책 트리를 찾습니다.
1. 알림 정책 트리의 프로비저닝 파일을 [내보내고](../export-alerting-resources/index.md#export-the-notification-policy-tree) 다운로드합니다.
1. 내용을 YAML 또는 JSON 설정 파일에 복사하고, 경보 리소스를 가져올 Grafana 인스턴스의 `provisioning/alerting` 디렉터리에 추가합니다.

    설정 파일의 예는 아래에서 찾을 수 있습니다.

1. Grafana 인스턴스를 다시 시작합니다(또는 Admin API를 사용하여 프로비저닝된 파일을 다시 로드합니다).

다음은 알림 정책을 만드는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of notification policies
policies:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string> name of the contact point that should be used for this route
    receiver: grafana-default
    # <list> The labels by which incoming alerts are grouped together. For example,
    #        multiple alerts coming in for cluster=A and alertname=LatencyHigh would
    #        be batched into a single group.
    #
    #        To aggregate by all possible labels use the special value '...' as
    #        the sole label name, for example:
    #        group_by: ['...']
    #        This effectively disables aggregation entirely, passing through all
    #        alerts as-is. This is unlikely to be what you want, unless you have
    #        a very low alert volume or your upstream notification system performs
    #        its own grouping.
    group_by: ['...']
    # <list> a list of prometheus-like matchers that an alert rule has to fulfill to match the node (allowed chars
    #        [a-zA-Z_:])
    matchers:
      - alertname = Watchdog
      - service_id_X = serviceX
      - severity =~ "warning|critical"
    # <list> a list of grafana-like matchers that an alert rule has to fulfill to match the node
    object_matchers:
      - ['alertname', '=', 'CPUUsage']
      - ['service_id-X', '=', 'serviceX']
      - ['severity', '=~', 'warning|critical']
    # <list> Times when the route should be muted. These must match the name of a
    #        mute time interval.
    #        Additionally, the root node cannot have any mute times.
    #        When a route is muted it will not send any notifications, but
    #        otherwise acts normally (including ending the route-matching process
    #        if the `continue` option is not set)
    mute_time_intervals:
      - abc
    # <duration> How long to initially wait to send a notification for a group
    #            of alerts. Allows to collect more initial alerts for the same group.
    #            (Usually ~0s to few minutes), default = 30s
    group_wait: 30s
    # <duration> How long to wait before sending a notification about new alerts that
    #            are added to a group of alerts for which an initial notification has
    #            already been sent. (Usually ~5m or more), default = 5m
    group_interval: 5m
    # <duration>  How long to wait before sending a notification again if it has already
    #             been sent successfully for an alert. (Usually ~3h or more), default = 4h
    repeat_interval: 4h
    # <list> Zero or more child policies. The schema is the same as the root policy.
    # routes:
    #   # Another recursively nested policy...
    #   - receiver: another-receiver
    #     matchers:
    #       - ...
    #     ...
```

다음은 정책 트리를 기본값으로 재설정하는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of orgIds that should be reset to the default policy
resetPolicies:
  - 1
```

## 음소거 시간 가져오기

Grafana 인스턴스에서 프로비저닝 파일을 사용하여 음소거 시간을 만들거나 삭제합니다.

1. Grafana에서 음소거 시간을 찾습니다.
1. 음소거 시간의 프로비저닝 파일을 [내보내고](../export-alerting-resources/index.md#export-mute-timings) 다운로드합니다.
1. 내용을 YAML 또는 JSON 설정 파일에 복사하고, 경보 리소스를 가져올 Grafana 인스턴스의 `provisioning/alerting` 디렉터리에 추가합니다.

    설정 파일의 예는 아래에서 찾을 수 있습니다.

1. Grafana 인스턴스를 다시 시작합니다(또는 Admin API를 사용하여 프로비저닝된 파일을 다시 로드합니다).

다음은 음소거 시간을 만드는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of mute time intervals to import or update
muteTimes:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the mute time interval, must be unique
    name: mti_1
    # <list> time intervals that should trigger the muting
    #        refer to https://prometheus.io/docs/alerting/latest/configuration/#time_interval-0
    time_intervals:
      - times:
          - start_time: '06:00'
            end_time: '23:59'
        location: 'UTC'
        weekdays: ['monday:wednesday', 'saturday', 'sunday']
        months: ['1:3', 'may:august', 'december']
        years: ['2020:2022', '2030']
        days_of_month: ['1:5', '-3:-1']
```

다음은 음소거 시간을 삭제하는 설정 파일의 예입니다.

```yaml
# config file version
apiVersion: 1

# List of mute time intervals that should be deleted
deleteMuteTimes:
  # <int> organization ID, default = 1
  - orgId: 1
    # <string, required> name of the mute time interval, must be unique
    name: mti_1
```

## 템플릿 변수 보간

프로비저닝은 `$variable` 구문을 사용하여 환경 변수를 보간합니다.

```yaml
contactPoints:
  - orgId: 1
    name: My Contact Email Point
    receivers:
      - uid: 1
        type: email
        settings:
          addresses: $EMAIL
```

이 예제에서 프로비저닝은 `$EMAIL`을 `EMAIL` 환경 변수의 값으로 바꾸고, 환경 변수가 없으면 빈 문자열로 바꿉니다. 자세한 내용은 [프로비저닝 문서의 환경 변수 사용하기](../../../../administration/provisioning/index.md#using-environment-variables)를 참고하세요.

경보 리소스에서 대부분의 프로퍼티는 템플릿 변수 보간을 지원하지만 몇 가지 예외가 있습니다.

- 경보 규칙 어노테이션: `groups[].rules[].annotations`
- 경보 규칙 시간 범위: `groups[].rules[].relativeTimeRange`
- 경보 규칙 쿼리 모델: `groups[].rules[].data.model`
- 음소거 시간 이름: `muteTimes[].name`
- 음소거 시간의 시간 간격: `muteTimes[].time_intervals[]`
- 알림 템플릿 그룹 이름: `templates[].name`
- 알림 템플릿 그룹 내용: `templates[].template`

보간을 지원하는 프로퍼티의 경우 의도하지 않게 템플릿 변수가 치환될 수 있다는 점에 유의하세요. 이를 방지하려면 `$variable`을 `$$variable`로 이스케이프할 수 있습니다.

예를 들어 `$labels` 변수를 사용하려는 `contactPoints.receivers.settings` 객체에서 `subject` 프로퍼티를 프로비저닝하는 경우입니다.

1. `subject: '{{ $labels }}'`는 보간되어 제목이 `subject: '{{ }}'`로 잘못 정의됩니다.
1. `subject: '{{ $$labels }}'`는 보간되지 않아 제목이 `subject: '{{ $labels }}'`로 올바르게 정의됩니다.

## 추가 예제

이 가이드의 개념에 대한 더 많은 예제는 다음과 같습니다.

- [Docker Compose](https://github.com/grafana/provisioning-alerting-examples/tree/main/config-files)나 [Kubernetes 배포](https://github.com/grafana/provisioning-alerting-examples/tree/main/kubernetes)를 사용하는 데모 프로젝트를 통해 Grafana OSS에서 YAML 파일로 경보 리소스를 프로비저닝해 봅니다.
- [Grafana 프로비저닝 문서](../../../../administration/provisioning/index.md)에서 Grafana가 리소스를 프로비저닝하는 방법에 대한 여러 옵션을 살펴봅니다.
- Helm 지원에 대해서는 [Grafana Helm 차트 문서](https://github.com/grafana/helm-charts/blob/main/charts/grafana/README.md)에서 경보 리소스를 프로비저닝하는 예제를 살펴봅니다.
