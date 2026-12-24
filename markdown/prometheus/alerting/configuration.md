<!-- 원문: https://prometheus.io/docs/alerting/latest/configuration/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설정

[Alertmanager](https://github.com/prometheus/alertmanager)는 명령줄 플래그와 설정 파일로 설정합니다. 명령줄 플래그는 변경할 수 없는 시스템 매개변수를 설정하고, 설정 파일은 억제 규칙, 알림 라우팅, 알림 수신자를 정의합니다.

[시각적 편집기](https://www.prometheus.io/webtools/alerting/routing-tree-editor)는 라우팅 트리를 만드는 데 도움이 됩니다.

사용 가능한 모든 명령줄 플래그를 보려면 `alertmanager -h`를 실행합니다.

Alertmanager는 런타임에 설정을 다시 로드할 수 있습니다. 새 설정의 형식이 올바르지 않으면 변경 사항이 적용되지 않고 오류가 로그로 남습니다. 설정 다시 로드는 프로세스에 `SIGHUP`을 보내거나 `/-/reload` 엔드포인트에 HTTP POST 요청을 보내 트리거합니다.

## 제한

Alertmanager는 명령줄 플래그를 통해 설정 가능한 여러 제한을 지원합니다.

만료된 것을 포함한 사일런스의 최대 개수를 제한하려면 `--silences.max-silences` 플래그를 사용합니다. 개별 사일런스의 최대 크기는 `--silences.max-silence-size-bytes`로 제한할 수 있으며, 단위는 바이트입니다.

두 제한 모두 기본적으로 비활성화되어 있습니다.

## 설정 파일 소개

불러올 설정 파일을 지정하려면 `--config.file` 플래그를 사용합니다.

```bash
./alertmanager --config.file=alertmanager.yml
```

파일은 아래에서 설명하는 스킴으로 정의된 [YAML 형식](http://en.wikipedia.org/wiki/YAML)으로 작성합니다. 대괄호는 매개변수가 선택 사항임을 나타냅니다. 목록이 아닌 매개변수의 경우 값은 지정된 기본값으로 설정됩니다.

일반적인 자리표시자는 다음과 같이 정의됩니다.

* `<duration>`: 정규식 `((([0-9]+)y)?(([0-9]+)w)?(([0-9]+)d)?(([0-9]+)h)?(([0-9]+)m)?(([0-9]+)s)?(([0-9]+)ms)?|0)`와 일치하는 기간. 예: `1d`, `1h30m`, `5m`, `10s`
* `<labelname>`: 정규식 `[a-zA-Z_][a-zA-Z0-9_]*`와 일치하는 문자열
* `<labelvalue>`: 유니코드 문자의 문자열
* `<filepath>`: 현재 작업 디렉터리의 유효한 경로
* `<boolean>`: `true` 또는 `false` 값을 가질 수 있는 불리언
* `<string>`: 일반 문자열
* `<secret>`: 비밀번호처럼 비밀인 일반 문자열
* `<tmpl_string>`: 사용하기 전에 템플릿이 확장되는 문자열
* `<tmpl_secret>`: 사용하기 전에 템플릿이 확장되는, 비밀인 문자열
* `<int>`: 정수 값
* `<regex>`: 유효한 [RE2 정규식](https://github.com/google/re2/wiki/Syntax)(정규식은 양끝이 고정됩니다. 고정을 해제하려면 `.*<regex>.*`를 사용하세요.)

그 밖의 자리표시자는 따로 지정합니다.

제공된 [유효한 예제 파일](https://github.com/prometheus/alertmanager/blob/main/doc/examples/simple.yml)은 맥락 속에서의 사용법을 보여 줍니다.

## 파일 구성과 전역 설정

전역 설정은 다른 모든 설정 컨텍스트에서 유효한 매개변수를 지정합니다. 또한 다른 설정 섹션의 기본값 역할을 합니다. 다른 최상위 섹션은 이 페이지의 아래에 문서화되어 있습니다.

```yaml
global:
  # The default SMTP From header field.
  [ smtp_from: <tmpl_string> ]
  # The default SMTP smarthost used for sending emails, including port number.
  # Port number usually is 25, or 587 for SMTP over TLS (sometimes referred to as STARTTLS).
  # Example: smtp.example.org:587
  [ smtp_smarthost: <string> ]
  # The default hostname to identify to the SMTP server.
  [ smtp_hello: <string> | default = "localhost" ]
  # SMTP Auth using CRAM-MD5, LOGIN and PLAIN. If empty, Alertmanager doesn't authenticate to the SMTP server.
  # PLAIN is only supported when using TLS.
  [ smtp_auth_username: <string> ]
  # SMTP Auth using LOGIN and PLAIN.
  [ smtp_auth_password: <secret> ]
  # SMTP Auth using LOGIN and PLAIN.
  [ smtp_auth_password_file: <string> ]
  # SMTP Auth using PLAIN.
  [ smtp_auth_identity: <string> ]
  # SMTP Auth using CRAM-MD5.
  [ smtp_auth_secret: <secret> ]
  # SMTP Auth using CRAM-MD5.
  [ smtp_auth_secret_file: <string> ]
  # The default SMTP TLS requirement.
  # Note that Go does not support unencrypted connections to remote SMTP endpoints.
  [ smtp_require_tls: <bool> | default = true ]
  # The default TLS configuration for SMTP receivers
  [ smtp_tls_config: <tls_config> ]
  # Force implicit TLS regardless of SMTP port
  [ smtp_force_implicit_tls: <bool>]

  # Default settings for the JIRA integration.
  [ jira_api_url: <string> ]

  # The API URL to use for Slack notifications.
  [ slack_api_url: <secret> ]
  [ slack_api_url_file: <filepath> ]
  [ slack_app_token: <secret> ]
  [ slack_app_token_file: <filepath> ]
  [ slack_app_url: <string> ]

  # The default API key to use when talking to the Splunk On-Call API.
  # It is mutually exclusive with `victorops_api_key_file`.
  [ victorops_api_key: <secret> ]
  # Reads the default API key to use when talking to the Splunk On-Call API from a file.
  # It is mutually exclusive with `victorops_api_key`.
  [ victorops_api_key_file: <filepath> ]
  [ victorops_api_url: <string> | default = "https://alert.victorops.com/integrations/generic/20131114/alert/" ]
  [ pagerduty_url: <string> | default = "https://events.pagerduty.com/v2/enqueue" ]
  [ opsgenie_api_key: <secret> ]
  [ opsgenie_api_key_file: <filepath> ]
  [ opsgenie_api_url: <string> | default = "https://api.opsgenie.com/" ]
  [ rocketchat_api_url: <string> | default = "https://open.rocket.chat/" ]
  # The default Rocketchat sender token. It is mutually exclusive with `rocketchat_token_file`.
  [ rocketchat_token: <secret> ]
  # Read the default Rocketchat sender token from a file. It is mutually exclusive with `rocketchat_token`.
  [ rocketchat_token_file: <filepath> ]
  # The default Rocketchat sender token ID. It is mutually exclusive with `rocketchat_token_id_file`.
  [ rocketchat_token_id: <secret> ]
  # Read the default Rocketchat sender token ID from a file. It is mutually exclusive with `rocketchat_token_id`.
  [ rocketchat_token_id_file: <filepath> ]
  [ wechat_api_url: <string> | default = "https://qyapi.weixin.qq.com/cgi-bin/" ]
  [ wechat_api_secret: <secret> ]
  [ wechat_api_secret_file: <string> ]
  [ wechat_api_corp_id: <string> ]
  [ telegram_api_url: <string> | default = "https://api.telegram.org" ]
  # The default Telegram bot token. It is mutually exclusive with `telegram_bot_token_file`.
  [ telegram_bot_token: <secret> ]
  # The default configuration to read the Telegram bot token from a file. It is mutually exclusive with `telegram_bot_token`.
  [ telegram_bot_token_file: <string> ]
  [ webex_api_url: <string> | default = "https://webexapis.com/v1/messages" ]
  [ mattermost_webhook_url: <secret> ]
  [ mattermost_webhook_url_file: <string> ]
  # The default HTTP client configuration
  [ http_config: <http_config> ]

  # ResolveTimeout is the default value used by alertmanager if the alert does
  # not include EndsAt, after this time passes it can declare the alert as resolved if it has not been updated.
  # This has no impact on alerts from Prometheus, as they always include EndsAt.
  [ resolve_timeout: <duration> | default = 5m ]

# Files from which custom notification template definitions are read.
# The last component may use a wildcard matcher, e.g. 'templates/*.tmpl'.
templates:
  [ - <filepath> ... ]

# The root node of the routing tree.
route: <route>

# A list of notification receivers.
receivers:
  - <receiver> ...

# A list of inhibition rules.
inhibit_rules:
  [ - <inhibit_rule> ... ]

# DEPRECATED: use time_intervals below.
# A list of mute time intervals for muting routes.
mute_time_intervals:
  [ - <time_interval> ... ]

# A list of time intervals for muting/activating routes.
time_intervals:
  [ - <time_interval> ... ]

# Optional event recorder configuration.  Captures significant
# Alertmanager events (startup/shutdown, alert lifecycle, silences,
# notifications) and ships them to one or more outputs (file, webhook,
# Kafka, stdout). Recording is gated behind the
# `event-recorder` feature flag;
# pass `--enable-feature=event-recorder` on the command line to
# activate it.  See the Event Recorder section below.
[ event_recorder: <event_recorder_config> ]

# Optional tracing configuration.  Configures distributed tracing for Alertmanager.
[ tracing: <tracing_config> ]
```

## 라우트 관련 설정

라우팅 관련 설정을 사용하면 경보를 라우팅, 집계, 스로틀링하고 시간을 기준으로 음소거하는 방법을 설정할 수 있습니다.

### `<route>`

라우트 블록은 라우팅 트리의 노드와 그 자식을 정의합니다. 대부분의 선택적 설정 매개변수(`receiver`, `group_by`, `group_wait`, `group_interval`, `repeat_interval`)는 설정하지 않으면 부모 노드에서 상속됩니다. `labels`는 대체되지 않고 부모에서 자식으로 병합됩니다(아래 참고). `mute_time_intervals`와 `active_time_intervals`는 전혀 상속되지 않습니다. 이를 생략한 라우트에는 부모가 무엇을 지정하든 이 값이 없습니다(아래 참고).

모든 경보는 설정된 최상위 라우트에서 라우팅 트리로 들어오며, 최상위 라우트는 모든 경보와 일치해야 합니다(즉, 설정된 매처가 없어야 함). 그런 다음 자식 노드를 순회합니다. `continue`가 false로 설정되어 있으면 첫 번째로 일치하는 자식 다음에 멈춥니다. 일치하는 노드에서 `continue`가 true이면 경보는 이후의 형제 노드와 계속 매칭됩니다. 경보가 노드의 어떤 자식과도 일치하지 않으면(일치하는 자식 노드가 없거나 자식이 없으면), 경보는 현재 노드의 설정 매개변수에 따라 처리됩니다.

그룹화에 대한 자세한 내용은 [Alertmanager 개념](alertmanager.md#grouping)을 참고하세요.

```yaml
[ receiver: <string> ]
# The labels by which incoming alerts are grouped together. For example,
# multiple alerts coming in for cluster=A and alertname=LatencyHigh would
# be batched into a single group.
#
# To aggregate by all possible labels use the special value '...' as the sole label name, for example:
# group_by: ['...']
# This effectively disables aggregation entirely, passing through all
# alerts as-is. This is unlikely to be what you want, unless you have
# a very low alert volume or your upstream notification system performs
# its own grouping.
[ group_by: '[' <labelname>, ... ']' ]

# Whether an alert should continue matching subsequent sibling nodes.
[ continue: <boolean> | default = false ]

# DEPRECATED: Use matchers below.
# A set of equality matchers an alert has to fulfill to match the node.
match:
  [ <labelname>: <labelvalue>, ... ]

# DEPRECATED: Use matchers below.
# A set of regex-matchers an alert has to fulfill to match the node.
match_re:
  [ <labelname>: <regex>, ... ]

# A list of matchers that an alert has to fulfill to match the node.
matchers:
  [ - <matcher> ... ]

# A set of labels that are attached to the route and made available to
# notification templates via the `routeLabels` template function (and to the
# `routeLabels` field of the `/api/v2/alerts/groups` API response). Route labels
# are merged from parent to child routes: a child route inherits its parent's
# route labels and may override individual labels by redefining them. Unlike
# group_by, route labels do not affect how alerts are grouped.
#
# Label values may themselves be templates that are rendered against the
# notification data of each alert group (so they can reference group labels,
# other route labels, etc.).
#
# Route labels are rendered per alert group, independently of any individual
# notification (they are also exposed via the API, where there is no
# notification at all). Fields that are only meaningful for a specific
# notification are therefore not available: in particular `.NotificationReason`
# is always "unknown" in route label templates. Use notification templates for
# reason-dependent content.
labels:
  [ <labelname>: <tmpl_string>, ... ]
# Example: `description` is composed once from a `reason` sub-label. A sub-route
# overrides only `reason`, computing it from the labels that branch matched on,
# and the inherited description picks it up automatically:
#   route:
#     labels:
#       reason: '{{ .GroupLabels.alertname }}'
#       description: '{{ .GroupLabels.alertname }} firing ({{ routeLabels "reason" }})'
#     routes:
#       - matchers: [ service="database" ]
#         group_by: [ alertname, database ]
#         labels:
#           reason: 'database {{ .GroupLabels.database }}'

# How long to wait before sending the first notification for a new group of
# alerts. Allows to wait for alerts to arrive from other rule groups or
# Prometheus servers, and for one or more inhibiting alerts to arrive and mute
# any target alerts before the first notification.
#
# A short group_wait will reduce the time to wait before sending the first
# notification for a new group of alerts. However, if group_wait is too short
# then the first notification might not contain the complete set of expected
# alerts, and alerts that should be inhibited might not be inhibited if the
# inhibiting alerts have not arrived in time.
#
# A long group_wait will increase the time to wait before sending the first
# notification for a new group of alerts. However, if group_wait is too long
# then notifications for firing alerts might not be sent within a reasonable
# time.
#
# If an alert is resolved before group_wait has elapsed, no notification will
# be sent for that alert. This reduces noise of flapping alerts.

# A notification for any alerts that missed the initial group_wait will be
# sent at the next group_interval instead.
#
# If omitted, child routes inherit the group_wait of the parent route.
[ group_wait: <duration> | default = 30s ]

# How long to wait before sending subsequent notifications for an existing
# group of alerts after group_wait.
#
# The group_interval is a recurring timer that starts as soon as group_wait
# has elapsed. At each group_interval, Alertmanager checks if any new alerts
# have fired or any firing alerts have resolved since the last group_interval,
# and if they have a notification is sent. If they haven't, Alertmanager checks
# if the repeat_interval has elapsed instead.
#
# Note: group_interval also sets the context timeout for the notification
# pipeline for each send. So if sending a notification takes longer than the
# group_interval, the notification will get canceled. This can happen with
# small group_interval values and slow notification receivers.
#
# If omitted, child routes inherit the group_interval of the parent route.
[ group_interval: <duration> | default = 5m ]

# How long to wait before repeating the last notification. Notifications are
# not repeated if any new alerts have fired or any firing alerts have resolved
# since the last group_interval.
#
# Since the repeat_interval is checked after each group_interval, it should
# be a multiple of the group_interval. If it's not, the repeat_interval
# is rounded up to the next multiple of the group_interval.
#
# In addition, if repeat_interval is longer then `--data.retention`, the
# notification will be repeated at the end of the data retention period
# instead.
#
# If omitted, child routes inherit the repeat_interval of the parent route.
[ repeat_interval: <duration> | default = 4h ]

# Times when the route should be muted. These must match the name of a
# time interval defined in the time_intervals section.
# Additionally, the root node cannot have any mute times.
# When a route is muted it will not send any notifications, but
# otherwise acts normally (including ending the route-matching process
# if the `continue` option is not set.)
#
# mute_time_intervals is not inherited from the parent route. If omitted,
# the route has no mute time intervals, even if the parent specifies some.
mute_time_intervals:
  [ - <string> ...]

# Times when the route should be active. These must match the name of a
# time interval defined in the time_intervals section. An empty value
# means that the route is always active.
# Additionally, the root node cannot have any active times.
# The route will send notifications only when active, but otherwise
# acts normally (including ending the route-matching process
# if the `continue` option is not set).
#
# active_time_intervals is not inherited from the parent route either. If
# omitted, the route has no active time intervals restricting it, even if
# the parent specifies some.
active_time_intervals:
  [ - <string> ...]

# Zero or more child routes.
routes:
  [ - <route> ... ]
```

#### 예제

```yaml
# The root route with all parameters, which are inherited by the child
# routes if they are not overwritten.
route:
  receiver: 'default-receiver'
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  group_by: [cluster, alertname]
  # All alerts that do not match the following child routes
  # will remain at the root node and be dispatched to 'default-receiver'.
  routes:
  # All alerts with service=mysql or service=cassandra
  # are dispatched to the database pager.
  - receiver: 'database-pager'
    group_wait: 10s
    matchers:
    - service=~"mysql|cassandra"
  # All alerts with the team=frontend label match this sub-route.
  # They are grouped by product and environment rather than cluster
  # and alertname.
  - receiver: 'frontend-pager'
    group_by: [product, environment]
    matchers:
    - team="frontend"

  # All alerts with the service=inhouse-service label match this sub-route.
  # the route will be muted during offhours and holidays time intervals.
  # even if it matches, it will continue to the next sub-route
  - receiver: 'dev-pager'
    matchers:
      - service="inhouse-service"
    mute_time_intervals:
      - offhours
      - holidays
    continue: true

    # All alerts with the service=inhouse-service label match this sub-route
    # the route will be active only during offhours and holidays time intervals.
  - receiver: 'on-call-pager'
    matchers:
      - service="inhouse-service"
    active_time_intervals:
      - offhours
      - holidays
```

### `<time_interval>`

`time_interval`은 하루 중 특정 시간에 특정 라우트를 음소거/활성화하기 위해 라우팅 트리에서 참조할 수 있는 이름 있는 시간 구간을 지정합니다.

```yaml
name: <string>
time_intervals:
  [ - <time_interval_spec> ... ]
```

#### `<time_interval_spec>`

`time_interval_spec`에는 시간 구간의 실제 정의가 들어 있습니다. 문법은 다음 필드를 지원합니다.

```yaml
- times:
  [ - <time_range> ...]
  weekdays:
  [ - <weekday_range> ...]
  days_of_month:
  [ - <days_of_month_range> ...]
  months:
  [ - <month_range> ...]
  years:
  [ - <year_range> ...]
  location: <string>
```

모든 필드는 목록입니다. 비어 있지 않은 각 목록에서 필드가 일치하려면 하나 이상의 요소가 충족되어야 합니다. 필드를 지정하지 않으면 어떤 값이든 그 필드와 일치합니다. 어떤 시점이 전체 시간 구간과 일치하려면 모든 필드가 일치해야 합니다. 일부 필드는 범위와 음수 인덱스를 지원하며, 아래에서 자세히 설명합니다. 시간대를 지정하지 않으면 시간은 UTC로 간주됩니다.

`time_range`: 정시에 시작하거나 끝나는 시간을 쉽게 나타낼 수 있도록 시작 시간은 포함하고 종료 시간은 제외하는 범위입니다. 예를 들어 `start_time: '17:00'`과 `end_time: '24:00'`은 17:00에 시작하여 24:00 직전에 끝납니다. 다음과 같이 지정합니다.

```yaml
times:
- start_time: HH:MM
  end_time: HH:MM
```

`weekday_range`: 요일 목록이며, 한 주는 일요일에 시작해 토요일에 끝납니다. 요일은 이름으로 지정해야 합니다(예: 'Sunday'). 편의를 위해 `<start_day>:<end_day>` 형식의 범위도 허용되며 양끝이 포함됩니다. 예: `['monday:wednesday','saturday', 'sunday']` 범위는 주말을 넘어 이어질 수도 있습니다. 예를 들어 `friday:monday`는 금요일, 토요일, 일요일, 월요일을 포괄합니다.

`days_of_month_range`: 숫자로 나타낸 월의 날짜 목록입니다. 날짜는 1부터 시작합니다. 월말부터 시작하는 음수 값도 허용됩니다. 예를 들어 1월의 -1은 1월 31일을 나타냅니다. 예: `['1:5', '-3:-1']`. 월의 시작이나 끝을 넘으면 그 안으로 제한됩니다. 예를 들어 2월에 `['1:31']`을 지정하면 윤년에 따라 실제 종료 날짜가 28 또는 29로 제한됩니다. 양끝이 포함됩니다.

`month_range`: 대소문자를 구분하지 않는 이름(예: 'January') 또는 1월 = 1인 숫자로 식별하는 달력 월의 목록입니다. 범위도 허용됩니다. 예: `['1:3', 'may:august', 'december']`. 양끝이 포함됩니다.

`year_range`: 숫자로 나타낸 연도 목록입니다. 범위가 허용됩니다. 예: `['2020:2022', '2030']`. 양끝이 포함됩니다.

`location`: IANA 시간대 데이터베이스의 위치와 일치하는 문자열입니다. 예: `'Australia/Sydney'`. 위치는 시간 구간의 시간대를 제공합니다. 예를 들어 위치가 `'Australia/Sydney'`이고 다음과 같은 내용이 들어 있는 시간 구간은,

```yaml
times:
- start_time: 09:00
  end_time: 17:00
weekdays: ['monday:friday']
```

호주 시드니의 현지 시간으로 월요일부터 금요일까지 오전 9:00와 오후 5:00 사이에 속하는 모든 시간을 포함합니다.

Alertmanager가 실행 중인 머신의 로컬 시간을 사용하려면 위치로 `'Local'`을, UTC 시간을 사용하려면 `'UTC'`를 사용할 수도 있습니다. 시간대를 제공하지 않으면 시간 구간은 UTC 시간으로 간주됩니다. **참고:** Windows에서는 `ZONEINFO` 환경 변수를 사용해 사용자 지정 시간대 데이터베이스를 제공하지 않는 한 `Local` 또는 `UTC`만 지원됩니다.

## 억제 관련 설정

억제를 사용하면 다른 경보 집합의 존재 여부를 기준으로 경보 집합을 음소거할 수 있습니다. 이를 통해 시스템이나 서비스 사이의 의존성을 설정하여, 장애 중에 서로 연결된 경보 집합 중 가장 관련 있는 것만 전송되게 할 수 있습니다.

억제에 대한 자세한 내용은 [Alertmanager 개념](alertmanager.md#inhibition)을 참고하세요.

### `<inhibit_rule>`

억제 규칙은 한 매처 집합과 일치하는 경보(소스)가 존재할 때, 다른 매처 집합과 일치하는 경보(타깃)를 음소거합니다. 타깃 경보와 소스 경보는 `equal` 목록에 있는 레이블 이름에 대해 같은 레이블 값을 가져야 합니다.

의미상 누락된 레이블과 빈 값을 가진 레이블은 같은 것입니다. 따라서 `equal`에 나열된 모든 레이블 이름이 소스 경보와 타깃 경보 모두에 없으면 억제 규칙이 적용됩니다.

경보가 스스로를 억제하는 것을 막기 위해, 규칙의 타깃 쪽과 소스 쪽 *모두*와 일치하는 경보는 마찬가지로 양쪽 모두와 일치하는 경보(자기 자신 포함)에 의해 억제될 수 없습니다. 그러나 경보가 양쪽 모두와 일치하는 일이 없도록 타깃 매처와 소스 매처를 선택하는 것이 좋습니다. 그편이 훨씬 이해하기 쉽고 이 특수한 경우를 일으키지 않습니다.

```yaml
# Optional name of the inhibition rule.
# Duplicate names are allowed but will affect the per-rule metrics.
name: <string>

# DEPRECATED: Use target_matchers below.
# Matchers that have to be fulfilled in the alerts to be muted.
target_match:
  [ <labelname>: <labelvalue>, ... ]
# DEPRECATED: Use target_matchers below.
target_match_re:
  [ <labelname>: <regex>, ... ]

# A list of matchers that have to be fulfilled by the target
# alerts to be muted.
target_matchers:
  [ - <matcher> ... ]

# DEPRECATED: Use source_matchers below.
# Matchers for which one or more alerts have to exist for the
# inhibition to take effect.
source_match:
  [ <labelname>: <labelvalue>, ... ]
# DEPRECATED: Use source_matchers below.
source_match_re:
  [ <labelname>: <regex>, ... ]

# A list of matchers for which one or more alerts have
# to exist for the inhibition to take effect.
source_matchers:
  [ - <matcher> ... ]

# Labels that must have an equal value in the source and target
# alert for the inhibition to take effect.
[ equal: '[' <labelname>, ... ']' ]
```

## 레이블 매처

레이블 매처는 경보를 라우트, 사일런스, 억제 규칙과 매칭합니다.

**중요**: Prometheus는 레이블과 메트릭에 UTF-8 지원을 추가하고 있습니다. Alertmanager에서도 UTF-8을 지원하기 위해, Alertmanager 버전 0.27 이상에는 이전 버전과 호환되지 않는 여러 변경 사항이 있는 새로운 매처 파서가 있습니다. 대부분의 매처는 향후 버전과 호환되지만 일부는 그렇지 않습니다. Alertmanager는 UTF-8 매처와 클래식 매처를 모두 지원하는 전환 기간을 운영 중이며, 전환을 준비하는 데 도움이 되는 여러 도구를 제공합니다.

새로운 Alertmanager 설치라면 Alertmanager 설정 파일을 만들기 전에 UTF-8 엄격 모드를 활성화하는 것을 권장합니다. UTF-8 엄격 모드를 활성화하는 방법은 [여기](#utf-8-strict-mode)에서 볼 수 있습니다.

기존 Alertmanager 설치라면 UTF-8 엄격 모드를 활성화하기 전에 대체 모드라는 기본 모드로 Alertmanager를 실행하는 것을 권장합니다. 이 모드에서는 UTF-8 엄격 모드를 활성화하기 전에 설정 파일을 변경해야 하는 경우 Alertmanager가 경고를 로그로 남깁니다. Alertmanager는 다음 두 버전 안에 UTF-8 엄격 모드를 기본값으로 만들 예정이므로 가능한 한 빨리 전환하는 것이 중요합니다.

Alertmanager 설치가 새로운 설치인지 기존 설치인지와 관계없이, Alertmanager 서버에서 UTF-8 엄격 모드를 활성화하기 전에 `amtool`을 사용해 Alertmanager 설정 파일이 이 모드와 호환되는지 유효성을 검사할 수도 있습니다. 이를 위해 실행 중인 Alertmanager 서버가 필요하지는 않습니다. `amtool`을 사용해 Alertmanager 설정 파일의 유효성을 검사하는 방법은 [여기](#verification)에서 볼 수 있습니다.

### Alertmanager 서버 운영 모드

전환 기간 동안 Alertmanager는 세 가지 운영 모드를 지원합니다. 이는 대체 모드, UTF-8 엄격 모드, 클래식 모드입니다. 대체 모드가 기본 모드입니다.

Alertmanager 서버 운영자는 전환 기간이 끝나기 전에 UTF-8 엄격 모드로 전환해야 합니다. Alertmanager는 다음 두 버전 안에 UTF-8 엄격 모드를 기본값으로 만들 예정이므로 가능한 한 빨리 전환하는 것이 중요합니다.

#### 대체 모드

Alertmanager는 기본 모드로 대체 모드라는 특수 모드에서 실행됩니다. 운영자는 라우트, 사일런스, 억제 규칙이 작동하는 방식에서 어떤 차이도 느끼지 못할 것입니다.

대체 모드에서 설정은 먼저 UTF-8 매처로 파싱되며, UTF-8 파서와 호환되지 않으면 클래식 매처로 파싱됩니다. Alertmanager 설정에 UTF-8 파서와 호환되지 않는 매처가 있으면 Alertmanager는 이를 클래식 매처로 파싱하고 경고를 로그로 남깁니다. 이 경고에는 매처를 클래식 매처에서 UTF-8 매처로 변경하는 방법에 대한 제안도 포함됩니다. 예를 들면 다음과 같습니다.

```
ts=2024-02-11T10:00:00Z caller=parse.go:176 level=warn msg="Alertmanager is moving to a new parser for labels and matchers, and this input is incompatible. Alertmanager has instead parsed the input using the classic matchers parser as a fallback. To make this input compatible with the UTF-8 matchers parser please make sure all regular expressions and values are double-quoted and backslashes are escaped. If you are still seeing this message please open an issue." input="foo=" origin=config err="end of input: expected label value" suggestion="foo=\"\""
```

여기서 매처 `foo=`는 표현식의 오른쪽을 큰따옴표로 묶어 `foo=""`로 만들면 유효한 UTF-8 매처가 됩니다. 이 두 매처는 동등하지만, UTF-8 매처에서는 매처의 오른쪽이 필수 필드입니다.

드물게 설정이 UTF-8 파서와 클래식 파서 사이에 불일치를 일으킬 수 있습니다. 이는 매처가 두 파서에서 모두 유효하지만, 추가된 UTF-8 지원 때문에 어떤 파서를 사용하느냐에 따라 파싱 결과가 달라지는 경우에 발생합니다. Alertmanager 설정에 불일치가 있으면 Alertmanager는 클래식 파서를 사용하고 경고를 로그로 남깁니다. 예를 들면 다음과 같습니다.

```
ts=2024-02-11T10:00:00Z caller=parse.go:183 level=warn msg="Matchers input has disagreement" input="qux=\"\\xf0\\x9f\\x99\\x82\"\n" origin=config
```

불일치의 성격에 따라 UTF-8 엄격 모드를 활성화하기 전에 설정을 업데이트할 필요가 없을 수도 있으므로, 불일치가 발생하면 사례별로 살펴봐야 합니다. 예를 들어 `\xf0\x9f\x99\x82`는 🙂 이모지의 바이트 시퀀스입니다. 리터럴 🙂 이모지와 매칭하려는 의도라면 변경할 필요가 없습니다. 그러나 리터럴 `\xf0\x9f\x99\x82`와 매칭하려는 의도라면 매처를 `qux="\\xf0\\x9f\\x99\\x82"`로 변경해야 합니다.

#### UTF-8 엄격 모드

UTF-8 엄격 모드에서 Alertmanager는 클래식 매처에 대한 지원을 비활성화합니다.

```bash
alertmanager --config.file=config.yml --enable-feature="utf8-strict-mode"
```

이 모드는 새로운 Alertmanager 설치와, 호환되지 않는 매처에 대한 모든 경고가 해결된 기존 Alertmanager 설치에서 활성화해야 합니다. 호환되지 않는 매처에 대한 모든 경고가 해결될 때까지 Alertmanager는 UTF-8 엄격 모드로 시작되지 않습니다.

```
ts=2024-02-11T10:00:00Z caller=coordinator.go:118 level=error component=configuration msg="Loading configuration file failed" file=config.yml err="end of input: expected label value"
```

전환 기간이 끝나면 UTF-8 엄격 모드가 Alertmanager의 기본 모드가 됩니다.

#### 클래식 모드

클래식 모드는 Alertmanager 버전 0.26.0 이하와 동등합니다.

```bash
alertmanager --config.file=config.yml --enable-feature="classic-mode"
```

대체 모드나 UTF-8 엄격 모드에 문제가 있다고 의심되면 이 모드를 사용할 수 있습니다. 그런 경우 가능한 한 많은 정보를 담아 GitHub에 이슈를 열어 주세요.

### 검증

Alertmanager 서버에서 UTF-8 엄격 모드를 활성화하기 전에 `amtool`을 사용해 Alertmanager 설정 파일이 이 모드와 호환되는지 유효성을 검사할 수 있습니다. 이를 위해 실행 중인 Alertmanager 서버가 필요하지는 않습니다.

Alertmanager 서버와 마찬가지로, `amtool`은 설정이 호환되지 않거나 불일치가 있으면 경고를 로그로 남깁니다.

```
amtool check-config config.yml
Checking 'config.yml'
level=warn msg="Alertmanager is moving to a new parser for labels and matchers, and this input is incompatible. Alertmanager has instead parsed the input using the classic matchers parser as a fallback. To make this input compatible with the UTF-8 matchers parser please make sure all regular expressions and values are double-quoted and backslashes are escaped. If you are still seeing this message please open an issue." input="foo=" origin=config err="end of input: expected label value" suggestion="foo=\"\""
level=warn msg="Matchers input has disagreement" input="qux=\"\\xf0\\x9f\\x99\\x82\"\n" origin=config
  SUCCESS
Found:
 - global config
 - route
 - 2 inhibit rules
 - 2 receivers
 - 0 templates
```

`amtool`에서 경고가 로그로 남지 않으면 설정이 UTF-8 엄격 모드와 호환되는 것입니다.

```
amtool check-config config.yml
Checking 'config.yml'  SUCCESS
Found:
 - global config
 - route
 - 2 inhibit rules
 - 2 receivers
 - 0 templates
```

추가 검증 수준으로 `amtool`을 UTF-8 엄격 모드로 사용할 수도 있습니다. 설정이 유효하지 않으면 명령이 실패하므로 알 수 있습니다.

```
amtool check-config config.yml --enable-feature="utf8-strict-mode"
level=warn msg="UTF-8 mode enabled"
Checking 'config.yml'  FAILED: end of input: expected label value

amtool: error: failed to validate 1 file(s)
```

설정이 유효하면 명령이 성공하므로 알 수 있습니다.

```
amtool check-config config.yml --enable-feature="utf8-strict-mode"
level=warn msg="UTF-8 mode enabled"
Checking 'config.yml'  SUCCESS
Found:
 - global config
 - route
 - 2 inhibit rules
 - 2 receivers
 - 0 templates
```

### `<matcher>`(공유)

#### UTF-8 매처

UTF-8 매처는 세 개의 토큰으로 이루어집니다.

- 레이블 이름을 나타내는 따옴표 없는 리터럴 또는 큰따옴표로 묶은 문자열.
- `=`, `!=`, `=~`, `!~` 중 하나. `=`는 같음, `!=`는 같지 않음, `=~`는 정규식과 일치함, `!~`는 정규식과 일치하지 않음을 뜻합니다.
- 정규식 또는 레이블 값을 나타내는 따옴표 없는 리터럴 또는 큰따옴표로 묶은 문자열.

따옴표 없는 리터럴에는 예약 문자를 제외한 모든 UTF-8 문자가 들어갈 수 있습니다. 예약 문자에는 공백과 ``` { } ! = ~ , \ " ' ` ```의 모든 문자가 포함됩니다. 예를 들어 `foo`, `[a-zA-Z]+`, `Προμηθεύς`(그리스어로 Prometheus)는 모두 유효한 따옴표 없는 리터럴입니다. 그러나 `!`는 예약 문자이므로 `foo!`는 유효한 리터럴이 아닙니다.

큰따옴표로 묶은 문자열에는 모든 UTF-8 문자가 들어갈 수 있습니다. 따옴표 없는 리터럴과 달리 예약 문자가 없습니다. 그러나 리터럴 큰따옴표와 백슬래시는 백슬래시 하나로 이스케이프해야 합니다. 예를 들어 정규식 `\d+`와 매칭하려면 백슬래시를 이스케이프하여 `"\\d+"`로 써야 합니다. 이는 큰따옴표로 묶은 문자열이 Go의 [문자열 리터럴](https://go.dev/ref/spec#String_literals)과 같은 규칙을 따르기 때문입니다. 큰따옴표로 묶은 문자열은 UTF-8 코드 포인트도 지원합니다. 예: `"foo!"`, `"bar,baz"`, `"\"baz qux\""`, `"\xf0\x9f\x99\x82"`.

> **참고: YAML 따옴표와 매처 토큰 따옴표**
>
> `matchers:` 목록의 각 항목은 YAML 파일이 처리된 뒤 Alertmanager가 파싱하는 단일 YAML 문자열입니다. YAML 따옴표는 매처 문자열 *전체*에 적용되며, 그 안의 개별 토큰을 파싱하거나 보호하지 않습니다. 위에서 설명한 큰따옴표 처리는 YAML이 이미 입력을 처리한 뒤 Alertmanager 자체의 파서가 수행합니다.
>
> - **[일반 스타일](https://yaml.org/spec/1.2.2/#plain-style)**(둘러싸는 따옴표 없음): 매처에 YAML 특수 문자(`{`, `}`, `[`, `]`, `,`, `#`, `|`, `>`, `:`)가 없을 때 작동합니다.
>   예: `env !~ preprod`
> - **[작은따옴표 스타일](https://yaml.org/spec/1.2.2/#single-quoted-style)**: 모든 YAML 특수 문자로부터 보호하고 매처 안에 리터럴 큰따옴표를 허용합니다.
>   예: `'env =~ "prod|staging"'`
> - **[큰따옴표 스타일](https://yaml.org/spec/1.2.2/#double-quoted-style)**: YAML 이스케이프 시퀀스를 지원합니다. 값 안의 리터럴 큰따옴표는 `\"`로 이스케이프해야 합니다.
>   예: `"env !~ \"uat\""`
>
> 둘러싸는 YAML 따옴표 없이 `env =~ "prod"`라고 쓰는 것은 유효한 일반 스타일 YAML입니다. 안쪽의 큰따옴표는 Alertmanager의 파서가 제거하며, YAML 특수 문자에 대한 보호를 **전혀** 제공하지 않습니다. 값에 특수 문자가 포함될 수 있으면 항상 YAML 수준에서 매처 전체를 따옴표로 묶으세요.

#### 클래식 매처

클래식 매처는 PromQL과 OpenMetrics에서 영감을 받은 문법을 가진 문자열입니다. 클래식 매처의 문법은 세 개의 토큰으로 이루어집니다.

- 유효한 Prometheus 레이블 이름.
- `=`, `!=`, `=~`, `!~` 중 하나. `=`는 같음, `!=`는 문자열이 같지 않음을 뜻하고, `=~`는 정규식 표현식의 일치에, `!~`는 정규식 표현식의 불일치에 사용합니다. 의미는 PromQL 셀렉터에서와 같습니다.
- 큰따옴표로 묶을 수 있는 UTF-8 문자열. 각 토큰의 앞이나 뒤에는 공백이 얼마든지 있을 수 있습니다.

세 번째 토큰은 빈 문자열일 수 있습니다. 세 번째 토큰 안에서는 OpenMetrics 이스케이프 규칙이 적용됩니다. 큰따옴표는 `\"`, 줄바꿈은 `\n`, 리터럴 백슬래시는 `\\`입니다. 이스케이프하지 않은 `"`는 세 번째 토큰 안에 나타날 수 없습니다(첫 문자나 마지막 문자로만 가능). 그러나 리터럴 줄바꿈 문자는 허용되며, 뒤에 `\`, `n`, `"`가 오지 않는 단일 `\` 문자도 허용됩니다. 이 경우 리터럴 백슬래시로 작동합니다.

#### 매처 조합

매처를 조합하여 복잡한 매칭 표현식을 만들 수 있습니다. 조합하면 전체 표현식이 일치하려면 모든 매처가 일치해야 합니다. 예를 들어 표현식 `{alertname="Watchdog", severity=~"warning|critical"}`은 레이블이 `alertname=Watchdog, severity=critical`인 경보와 일치하지만, 레이블이 `alertname=Watchdog, severity=none`인 경보와는 일치하지 않습니다. alertname은 Watchdog이지만 severity가 warning도 critical도 아니기 때문입니다.

YAML 목록으로 매처를 표현식으로 조합할 수 있습니다.

```yaml
matchers:
  - alertname = Watchdog
  - severity =~ "warning|critical"
```

또는 각 매처를 쉼표로 구분한 PromQL에서 영감을 받은 표현식으로 조합할 수 있습니다.

```
{alertname="Watchdog", severity=~"warning|critical"}
```

끝에 쉼표 하나가 있는 것은 허용됩니다.

```
{alertname="Watchdog", severity=~"warning|critical",}
```

여는 `{` 중괄호와 닫는 `}` 중괄호는 선택 사항입니다.

```
alertname="Watchdog", severity=~"warning|critical"
```

그러나 둘 다 있거나 둘 다 생략해야 합니다. 여는 중괄호나 닫는 중괄호가 불완전하면 안 됩니다.

```
{alertname="Watchdog", severity=~"warning|critical"
```

```
alertname="Watchdog", severity=~"warning|critical"}
```

여는 중괄호나 닫는 중괄호가 중복되어도 안 됩니다.

```
{{alertname="Watchdog", severity=~"warning|critical",}}
```

공백(스페이스, 탭, 줄바꿈)은 큰따옴표 밖에서 허용되며 매처 자체에는 영향을 주지 않습니다. 예를 들어 다음은

```
{
   alertname = "Watchdog",
   severity =~ "warning|critical",
}
```

다음과 동등합니다.

```
{alertname="Watchdog",severity=~"warning|critical"}
```

#### 추가 예제

다음은 몇 가지 추가 예제입니다.

1. YAML 목록으로 조합한 두 개의 동등 매처:

    ```yaml
    matchers:
      - foo = bar
      - dings != bums
    ```

2. 짧은 형식의 YAML 목록으로 조합한 두 개의 매처:

    ```yaml
    matchers: [ foo = bar, dings != bums ]
    ```

    아래와 같이 짧은 형식에서는 쉼표 같은 특수 문자로 인한 문제를 피하기 위해 큰따옴표를 사용하는 편이 더 좋습니다.

    ```yaml
    matchers: [ "foo = \"bar,baz\"", "dings != bums" ]
    ```

3. 두 매처를 하나의 PromQL 비슷한 문자열에 넣을 수도 있습니다. 여기에는 작은따옴표가 가장 잘 맞습니다.

    ```yaml
    matchers: [ '{foo="bar", dings!="bums"}' ]
    ```

4. YAML의 이스케이프 및 따옴표 규칙 문제를 피하기 위해 YAML 블록을 사용할 수도 있습니다.

    ```yaml
    matchers:
      - |
          {quote=~"She said: \"Hi, all!( How're you…)?\""}
    ```

## 일반 수신자 관련 설정

이 수신자 설정을 사용하면 알림 대상(수신자)과 HTTP 기반 수신자의 HTTP 클라이언트 옵션을 설정할 수 있습니다.

### `<receiver>`

수신자는 하나 이상의 알림 통합에 대한 이름 있는 설정입니다.

참고: 과거 새 수신자에 대한 추가 중단 조치를 해제하면서, 기존 요구 사항에 더해 새 알림 통합에는 푸시 권한이 있는 헌신적인 유지 관리자가 있어야 한다고 합의했습니다.

```yaml
# The unique name of the receiver.
name: <string>

# Labels attached to this receiver for querying and filtering.
labels:
  [ <labelname>: <labelvalue>, ... ]

# Configurations for several notification integrations.
discord_configs:
  [ - <discord_config>, ... ]
email_configs:
  [ - <email_config>, ... ]
mattermost_configs:
  [ - <mattermost_config>, ... ]
msteams_configs:
  [ - <msteams_config>, ... ]
msteamsv2_configs:
  [ - <msteamsv2_config>, ... ]
jira_configs:
  [ - <jira_config>, ... ]
opsgenie_configs:
  [ - <opsgenie_config>, ... ]
pagerduty_configs:
  [ - <pagerduty_config>, ... ]
incidentio_configs:
  [ - <incidentio_config>, ... ]
pushover_configs:
  [ - <pushover_config>, ... ]
rocketchat_configs:
  [ - <rocketchat_config>, ... ]
slack_configs:
  [ - <slack_config>, ... ]
sns_configs:
  [ - <sns_config>, ... ]
telegram_configs:
  [ - <telegram_config>, ... ]
victorops_configs:
  [ - <victorops_config>, ... ]
webex_configs:
  [ - <webex_config>, ... ]
webhook_configs:
  [ - <webhook_config>, ... ]
wechat_configs:
  [ - <wechat_config>, ... ]
```

### `<http_config>`(공유)

`http_config`를 사용하면 수신자가 HTTP 기반 API 서비스와 통신하는 데 사용하는 HTTP 클라이언트를 설정할 수 있습니다.

```yaml
# Note that `basic_auth` and `authorization` options are mutually exclusive.

# Sets the `Authorization` header with the configured username and password.
# password and password_file are mutually exclusive.
basic_auth:
  [ username: <string> ]
  [ password: <secret> ]
  [ password_file: <string> ]

# Optional the `Authorization` header configuration.
authorization:
  # Sets the authentication type.
  [ type: <string> | default: Bearer ]
  # Sets the credentials. It is mutually exclusive with
  # `credentials_file`.
  [ credentials: <secret> ]
  # Sets the credentials with the credentials read from the configured file.
  # It is mutually exclusive with `credentials`.
  [ credentials_file: <filename> ]

# Optional OAuth 2.0 configuration.
# Cannot be used at the same time as basic_auth or authorization.
oauth2:
  [ <oauth2> ]

# Whether to enable HTTP2.
[ enable_http2: <bool> | default: true ]

# Optional proxy URL.
[ proxy_url: <string> ]
# Comma-separated string that can contain IPs, CIDR notation, domain names
# that should be excluded from proxying. IP and domain names can
# contain port numbers.
[ no_proxy: <string> ]
# Use proxy URL indicated by environment variables (HTTP_PROXY, http_proxy, HTTPS_PROXY, https_proxy, NO_PROXY, and no_proxy)
[ proxy_from_environment: <boolean> | default: false ]
# Specifies headers to send to proxies during CONNECT requests.
[ proxy_connect_header:
  [ <string>: [<secret>, ...] ] ]

# Configure whether HTTP requests follow HTTP 3xx redirects.
[ follow_redirects: <bool> | default = true ]

# Configures the TLS settings.
tls_config:
  [ <tls_config> ]

# Custom HTTP headers to be sent along with each request.
# Headers that are set by Prometheus itself can't be overwritten.
http_headers:
  [ <http_header> ]
```

#### `<http_header>`(공유)

```yaml
# Header name.
<string>:
    # Header values.
    [ values: [<string>, ...] ]
    # Headers values. Hidden in configuration page.
    [ secrets: [<secret>, ...] ]
    # Files to read header values from.
    [ files: [<string>, ...] ]
```

#### `<oauth2>`(공유)

클라이언트 자격 증명 그랜트 타입을 사용하는 OAuth 2.0 인증입니다. Alertmanager는 주어진 클라이언트 액세스 키와 비밀 키로 지정된 엔드포인트에서 액세스 토큰을 가져옵니다.

```yaml
client_id: <string>
[ client_secret: <secret> ]

# Read the client secret from a file.
# It is mutually exclusive with `client_secret`.
[ client_secret_file: <filename> ]

# Scopes for the token request.
scopes:
  [ - <string> ... ]

# The URL to fetch the token from.
token_url: <string>

# Optional parameters to append to the token URL.
endpoint_params:
  [ <string>: <string> ... ]

# Configures the token request's TLS settings.
tls_config:
  [ <tls_config> ]

# Optional proxy URL.
[ proxy_url: <string> ]
# Comma-separated string that can contain IPs, CIDR notation, domain names
# that should be excluded from proxying. IP and domain names can
# contain port numbers.
[ no_proxy: <string> ]
# Use proxy URL indicated by environment variables (HTTP_PROXY, https_proxy, HTTPs_PROXY, https_proxy, and no_proxy)
[ proxy_from_environment: <boolean> | default: false ]
# Specifies headers to send to proxies during CONNECT requests.
[ proxy_connect_header:
  [ <string>: [<secret>, ...] ] ]
```

#### `<tls_config>`(공유)

`tls_config`로 TLS 연결을 설정할 수 있습니다.

```yaml
# CA certificate to validate the server certificate with.
[ ca_file: <filepath> ]

# Certificate and key files for client cert authentication to the server.
[ cert_file: <filepath> ]
[ key_file: <filepath> ]

# ServerName extension to indicate the name of the server.
# http://tools.ietf.org/html/rfc4366#section-3.1
[ server_name: <string> ]

# Disable validation of the server certificate.
[ insecure_skip_verify: <boolean> | default = false]

# Minimum acceptable TLS version. Accepted values: TLS10 (TLS 1.0), TLS11 (TLS
# 1.1), TLS12 (TLS 1.2), TLS13 (TLS 1.3).
# If unset, Prometheus will use Go default minimum version, which is TLS 1.2.
# See MinVersion in https://pkg.go.dev/crypto/tls#Config.
[ min_version: <string> ]
# Maximum acceptable TLS version. Accepted values: TLS10 (TLS 1.0), TLS11 (TLS
# 1.1), TLS12 (TLS 1.2), TLS13 (TLS 1.3).
# If unset, Prometheus will use Go default maximum version, which is TLS 1.3.
# See MaxVersion in https://pkg.go.dev/crypto/tls#Config.
[ max_version: <string> ]
```

## 수신자 통합 설정

이 설정을 사용하면 특정 수신자 통합을 설정할 수 있습니다.

### `<discord_config>`

Discord 알림은 [Discord 웹훅 API](https://discord.com/developers/docs/resources/webhook)를 통해 전송됩니다. 채널에 대한 웹훅 통합을 설정하는 방법은 Discord의 ["웹훅 소개" 글](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)을 참고하세요.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The Discord webhook URL.
# webhook_url and webhook_url_file are mutually exclusive.
webhook_url: <secret>
webhook_url_file: <filepath>

# Message title template.
[ title: <tmpl_string> | default = '{{ template "discord.default.title" . }}' ]

# Message body template.
[ message: <tmpl_string> | default = '{{ template "discord.default.message" . }}' ]

# Message content template. Limited to 2000 characters.
[ content: <tmpl_string> | default = '{{ template "discord.default.content" . }}' ]

# Message username.
[ username: <string> | default = '' ]

# Message avatar URL.
[ avatar_url: <string> | default = '' ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

### `<email_config>`

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = false ]

# The email address to send notifications to.
# Allows a comma separated list of rfc5322 compliant email addresses.
to: <tmpl_string>

# The sender's address.
[ from: <tmpl_string> | default = global.smtp_from ]

# The SMTP host through which emails are sent.
[ smarthost: <string> | default = global.smtp_smarthost ]

# The hostname to identify to the SMTP server.
[ hello: <string> | default = global.smtp_hello ]

# SMTP authentication information.
# auth_password and auth_password_file are mutually exclusive.
# auth_secret and auth_secret_file are mutually exclusive.
[ auth_username: <string> | default = global.smtp_auth_username ]
[ auth_password: <secret> | default = global.smtp_auth_password ]
[ auth_password_file: <string> | default = global.smtp_auth_password_file ]
[ auth_secret: <secret> | default = global.smtp_auth_secret ]
[ auth_secret_file: <secret> | default = global.smtp_auth_secret_file ]
[ auth_identity: <string> | default = global.smtp_auth_identity ]

# The SMTP TLS requirement.
# Note that Go does not support unencrypted connections to remote SMTP endpoints.
[ require_tls: <bool> | default = global.smtp_require_tls ]

# Force use of implicit TLS (direct TLS connection) for better security.
# true: force use of implicit TLS (direct TLS connection on any port)
# nil (default): auto-detect based on port (465=implicit, other=explicit) for backward compatibility
[ force_implicit_tls: <bool> | default = nil ]

# TLS configuration.
tls_config:
  [ <tls_config> | default = global.smtp_tls_config ]

# The HTML body of the email notification.
[ html: <tmpl_string> | default = '{{ template "email.default.html" . }}' ]
# The text body of the email notification.
[ text: <tmpl_string> ]

# Further headers email header key/value pairs. Overrides any headers
# previously set by the notification implementation.
[ headers: { <string>: <tmpl_string>, ... } ]

# Email threading configuration.
threading:
  # Whether to enable threading, which makes alert notifications in the same
  # alert group show up in the same email thread.
  [ enabled: <boolean> | default = false ]
  # What granularity of current date to thread by. Accepted values: daily, none.
  # (none means group by alert group key, no date).
  [ thread_by_date: <string> | default = daily ]
```

#### 이메일 TLS 설정 예제

```yaml
# Example 1: Force implicit TLS on any port (recommended for security)
receivers:
  - name: email-implicit-tls
    email_configs:
      - to: alerts@example.com
        smarthost: smtp.example.com:8465
        force_implicit_tls: true  # Use direct TLS connection on port 8465

# Example 2: Backward compatible (no force_implicit_tls specified)
receivers:
  - name: email-default
    email_configs:
      - to: alerts@example.com
        smarthost: smtp.example.com:465  # Auto-detects implicit TLS
      - to: alerts@example.com
        smarthost: smtp.example.com:587  # Auto-detects explicit TLS
```

### `<mattermost_config>`

Mattermost 알림은 [Mattermost 웹훅 API](https://developers.mattermost.com/integrate/webhooks/incoming/)를 통해 전송됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The Mattermost webhook URL.
# webhook_url and webhook_url_file are mutually exclusive.
webhook_url: <secret>
webhook_url_file: <filepath>

# Overrides the channel the message posts in. Use the channel’s name and not the display name, e.g. use town-square, not Town Square.
[ channel: <string> | default = '' ]

# Overrides the username the message posts as.
# Defaults to the username set during webhook creation; if no username was set during creation, webhook is used.
[ username: <string> | default = '' ]

# Overrides the profile picture the message posts with.
[ icon_url: <string> | default = '' ]

# Overrides the profile picture and icon_url parameter.
[ icon_emoji: <string> | default = '' ]

# Message attachments used for richer formatting options.
# It is for compatibility with Slack.
[ fallback: <tmpl_string> | default = '{{ template "mattermost.default.fallback" . }}' ]
[ color: <tmpl_string> | default = '{{ template "mattermost.default.color" . }}' ]
[ title: <tmpl_string> | default = '{{ template "mattermost.default.title" . }}' ]
[ title_link: <tmpl_string> | default = '{{ template "mattermost.default.titlelink" . }}' ]
[ text: <tmpl_string> | default = '{{ template "mattermost.default.text" . }}' ]
[ pretext: <string> | default = '' ]
[ author_name: <string> | default = '' ]
[ author_link: <string> | default = '' ]
[ author_icon: <string> | default = '' ]
[ fields: <string> | default = '' ]
  [ <field_config> ... ]
[ thumb_url: <string> | default = '' ]
[ footer: <string> | default = '' ]
[ footer_icon: <string> | default = '' ]
[ image_url: <string> | default = '' ]
# Deprecated: use top-level fields instead; `attachments` will be removed in a future.
[ attachments: ]
  [ <attachment_config> ... ]

[ props: <prop_config> ]

[ priority: <priority_config> ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

#### `<attachment_config>`

자세한 내용은 [Mattermost 문서](https://developers.mattermost.com/integrate/reference/message-attachments/)를 참고하세요.

```yaml
[ fallback: <string> | default = '' ]
[ color: <string> | default = '' ]
[ pretext: <string> | default = '' ]
[ text: <string> | default = '' ]
[ author_name: <string> | default = '' ]
[ author_link: <string> | default = '' ]
[ author_icon: <string> | default = '' ]
[ title: <string> | default = '' ]
[ title_link: <string> | default = '' ]
# Same as Slack fields.
[ fields: <string> | default = '' ]
  [ <field_config> ... ]
[ thumb_url: <string> | default = '' ]
[ footer: <string> | default = '' ]
[ footer_icon: <string> | default = '' ]
[ image_url: <string> | default = '' ]
```

#### `<prop_config>`

```yaml
# Props card allows for extra information (Markdown-formatted text) to be sent to Mattermost that will only be displayed in the RHS panel after a user selects the info icon displayed alongside the post.
[ card: <string> | default = '' ]
```

#### `<priority_config>`

```yaml
# priority adds label to the message. Possible values are "urgent", "important" and "standard".
[ priority: <string> | default = '' ]

# If set to true, the message will be marked as requiring an acknowledgment from the users by displaying a checkmark icon next to the message. Keep in mind that this requires the message priority to be set to Important or Urgent.
# Only for enterprise version of Mattermost.
[ requested_ack: <bool> | default = false ]

# Only for Urgent messages. If set to true recipients will receive a persistent notification every five minutes until they acknowledge the message.
# Only for enterprise version of Mattermost.
[ persistent_notifications: <bool> | default = false ]
```

### `<msteams_config>`

Microsoft Teams 알림은 [수신 웹훅](https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/what-are-webhooks-and-connectors) API 엔드포인트를 통해 전송됩니다.

사용 중단 안내: Microsoft는 [Microsoft Teams를 통한 Microsoft 365 커넥터](https://devblogs.microsoft.com/microsoft365dev/retirement-of-office-365-connectors-within-microsoft-teams/)의 생성과 사용을 중단하고 있습니다. msteamsv2 설정으로 [Workflows](https://learn.microsoft.com/en-us/power-automate/teams/send-a-message-in-teams)를 사용하도록 마이그레이션하는 것을 고려하세요.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The incoming webhook URL.
# webhook_url and webhook_url_file are mutually exclusive.
[ webhook_url: <secret> ]
[ webhook_url_file: <filepath> ]

# Message title template.
[ title: <tmpl_string> | default = '{{ template "msteams.default.title" . }}' ]

# Message summary template.
[ summary: <tmpl_string> | default = '{{ template "msteams.default.summary" . }}' ]

# Message body template.
[ text: <tmpl_string> | default = '{{ template "msteams.default.text" . }}' ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

### `<msteamsv2_config>`

[플로](https://learn.microsoft.com/en-us/power-automate/teams/overview)가 요구하는 적응형 카드가 있는 새 메시지 형식을 사용하는 Microsoft Teams v2 알림입니다. 이 통합을 설정하는 방법에 대한 자세한 내용은 [문서](https://support.microsoft.com/en-gb/office/create-incoming-webhooks-with-workflows-for-microsoft-teams-8ae491c7-0394-4861-ba59-055e33f75498)를 따르세요.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The incoming webhook URL.
# webhook_url and webhook_url_file are mutually exclusive.
[ webhook_url: <secret> ]
[ webhook_url_file: <filepath> ]

# Message title template.
[ title: <tmpl_string> | default = '{{ template "msteamsv2.default.title" . }}' ]

# Message body template.
[ text: <tmpl_string> | default = '{{ template "msteamsv2.default.text" . }}' ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

### `<jira_config>`

JIRA 알림은 [JIRA Rest API v2](https://developer.atlassian.com/cloud/jira/platform/rest/v2/intro/) 또는 [JIRA REST API v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/#version)를 통해 전송됩니다.

참고: 이 통합은 Jira Cloud 인스턴스에 대해서만 테스트되었습니다. Jira Data Center(온프레미스 인스턴스)도 작동할 수 있지만 보장되지는 않습니다.

두 API의 기능 집합은 같습니다. 차이점은 이슈 설명에 V2는 [위키 마크업](https://jira.atlassian.com/secure/WikiRendererHelpAction.jspa?section=all)을 지원하고 V3는 [Atlassian Document Format(ADF)](https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/)을 지원한다는 것입니다. 기본 `jira.default.description` 템플릿은 V2에서만 작동합니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The URL to send API requests to. The full API path must be included.
# Example: https://company.atlassian.net/rest/api/2/
[ api_url: <string> | default = global.jira_api_url ]

# The API Type to use for search requests, can be either auto, cloud or datacenter
# Example: cloud
[ api_type: <string> | default = auto ]

# The project key where issues are created.
project: <tmpl_string>

# Issue summary configuration.
[ summary:
    # Template for the issue summary.
    [ template: <tmpl_string> | default = '{{ template "jira.default.summary" . }}' ]

    # If set to false, the summary will not be updated when updating an existing issue.
    [ enable_update: <boolean> | default = true ]
]

# Issue description configuration.
[ description:
    # Template for the issue description.
    [ template: <tmpl_string> | default = '{{ template "jira.default.description" . }}' ]

    # If set to false, the description will not be updated when updating an existing issue.
    [ enable_update: <boolean> | default = true ]
]

# Labels to be added to the issue.
labels:
  [ - <tmpl_string> ... ]

# Priority of the issue.
[ priority: <tmpl_string> | default = '{{ template "jira.default.priority" . }}' ]

# Type of the issue (e.g. Bug).
[ issue_type: <tmpl_string> ]

# Name of the workflow transition to resolve an issue. The target status must have the category "done".
# NOTE: The name of the transition can be localized and depends on the language setting of the service account.
[ resolve_transition: <string> ]

# Name of the workflow transition to reopen an issue. The target status should not have the category "done".
# NOTE: The name of the transition can be localized and depends on the language setting of the service account.
[ reopen_transition: <string> ]

# If reopen_transition is defined, ignore issues with that resolution.
[ wont_fix_resolution: <string> ]

# If reopen_transition is defined, reopen the issue when it is not older than this value (rounded down to the nearest minute).
# The resolutiondate field is used to determine the age of the issue.
[ reopen_duration: <duration> ]

# Other issue and custom fields.
fields:
  [ <string>: <jira_field> ... ]


# The HTTP client's configuration. Personal access tokens (PAT) are supported
# via basic_auth (Jira Cloud: email address as the username, PAT as the
# password) or the 'authorization' field (Jira Data Center: 'credentials:
# <PAT value>'). OAuth2 client_credentials against an external identity
# provider is also supported via the standard http_config above; Jira's own
# OAuth2 requires interactive browser consent and cannot be used for
# Alertmanager's automated notifications.
[ http_config: <http_config> | default = global.http_config ]
```

`labels` 필드는 이슈에 추가되는 레이블의 목록입니다. 템플릿 표현식이 지원됩니다. 예를 들면 다음과 같습니다.

```yaml
labels:
  - 'alertmanager'
  - '{{ .CommonLabels.severity }}'
```

#### `<jira_field>`

Jira 이슈 필드는 여러 타입을 가질 수 있습니다. 필드 타입에 따라 값을 다르게 제공해야 합니다. 추가 예제는 https://developer.atlassian.com/server/jira/platform/jira-rest-api-examples/#setting-custom-field-data-for-other-field-types 를 참고하세요.

```yaml
fields:
    # Components
    components: { name: "Monitoring" }
    # Custom Field TextField
    customfield_10001: "Random text"
    # Custom Field SelectList
    customfield_10002: {"value": "red"}
    # Custom Field MultiSelect
    customfield_10003: [{"value": "red"}, {"value": "blue"}, {"value": "green"}]
```

### `<opsgenie_config>`

OpsGenie 알림은 [OpsGenie API](https://docs.opsgenie.com/docs/alert-api)를 통해 전송됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The API key to use when talking to the OpsGenie API.
[ api_key: <secret> | default = global.opsgenie_api_key ]

# The filepath to API key to use when talking to the OpsGenie API. Conflicts with api_key.
[ api_key_file: <filepath> | default = global.opsgenie_api_key_file ]

# The base URL for OpsGenie API requests.
[ api_url: <string> | default = global.opsgenie_api_url ]

# Alert text limited to 130 characters.
[ message: <tmpl_string> | default = '{{ template "opsgenie.default.message" . }}' ]

# A description of the alert.
[ description: <tmpl_string> | default = '{{ template "opsgenie.default.description" . }}' ]

# A backlink to the sender of the notification.
[ source: <tmpl_string> | default = '{{ template "opsgenie.default.source" . }}' ]

# A set of arbitrary key/value pairs that provide further detail
# about the alert.
# All common labels are included as details by default.
[ details: { <string>: <tmpl_string>, ... } ]

# List of responders responsible for notifications.
responders:
  [ - <responder> ... ]

# Comma separated list of tags attached to the notifications.
[ tags: <tmpl_string> ]

# Additional alert note.
[ note: <tmpl_string> ]

# Priority level of alert. Possible values are P1, P2, P3, P4, and P5.
[ priority: <tmpl_string> ]

# Whether to update message and description of the alert in OpsGenie if it already exists
# By default, the alert is never updated in OpsGenie, the new message only appears in activity log.
[ update_alerts: <boolean> | default = false ]

# Optional field that can be used to specify which domain alert is related to.
[ entity: <tmpl_string> ]

# Comma separated list of actions that will be available for the alert.
[ actions: <tmpl_string> ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

#### `<responder>`

```yaml
# Exactly one of these fields should be defined.
[ id: <tmpl_string> ]
[ name: <tmpl_string> ]
[ username: <tmpl_string> ]

# One of `team`, `teams`, `user`, `escalation` or `schedule`.
#
# The `teams` responder is configured using the `name` field above.
# This field can contain a comma-separated list of team names.
# If the list is empty, no responders are configured.
type: <tmpl_string>
```

### `<pagerduty_config>`

PagerDuty 알림은 [PagerDuty API](https://developer.pagerduty.com/documentation/integration/events)를 통해 전송됩니다. PagerDuty는 통합 방법에 대한 [문서](https://www.pagerduty.com/docs/guides/prometheus-integration-guide/)를 제공합니다. Alertmanager v0.11과 PagerDuty의 Events API v2에 대한 확대된 지원에는 중요한 차이점이 있습니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The routing and service keys are mutually exclusive.
# The PagerDuty integration key (when using PagerDuty integration type `Events API v2`).
# It is mutually exclusive with `routing_key_file`.
routing_key: <tmpl_secret>
# Read the Pager Duty routing key from a file.
# It is mutually exclusive with `routing_key`.
routing_key_file: <filepath>
# The PagerDuty integration key (when using PagerDuty integration type `Prometheus`).
# It is mutually exclusive with `service_key_file`.
service_key: <tmpl_secret>
# Read the Pager Duty service key from a file.
# It is mutually exclusive with `service_key`.
service_key_file: <filepath>

# The URL to send API requests to
[ url: <string> | default = global.pagerduty_url ]

# The client identification of the Alertmanager.
[ client:  <tmpl_string> | default = '{{ template "pagerduty.default.client" . }}' ]
# A backlink to the sender of the notification.
[ client_url:  <tmpl_string> | default = '{{ template "pagerduty.default.clientURL" . }}' ]

# A description of the incident.
[ description: <tmpl_string> | default = '{{ template "pagerduty.default.description" .}}' ]

# Severity of the incident.
[ severity: <tmpl_string> | default = 'error' ]

# Unique location of the affected system.
[ source: <tmpl_string> | default = client ]

# A set of arbitrary key/value pairs that provide further detail about the incident.
# Nested key/value pairs are accepted when using PagerDuty integration type `Events API v2`.
[ details: { <string>: <tmpl_string>, ... } | default = {
  firing:       '{{ .Alerts.Firing | toJson }}'
  resolved:     '{{ .Alerts.Resolved | toJson }}'
  num_firing:   '{{ .Alerts.Firing | len }}'
  num_resolved: '{{ .Alerts.Resolved | len }}'
} ]

# Images to attach to the incident.
images:
  [ <image_config> ... ]

# Links to attach to the incident.
links:
  [ <link_config> ... ]

# The part or component of the affected system that is broken.
[ component: <tmpl_string> ]

# A cluster or grouping of sources.
[ group: <tmpl_string> ]

# The class/type of the event.
[ class: <tmpl_string> ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# The maximum time to wait for a pagerduty request to complete, before failing the
# request and allowing it to be retried. The default value of 0s indicates that
# no timeout should be applied.
# NOTE: This will have no effect if set higher than the group_interval.
[ timeout: <duration> | default = 0s ]
```

#### `<image_config>` (PagerDuty)

필드는 [PagerDuty API 문서](https://developer.pagerduty.com/docs/events-api-v2/trigger-events/#the-images-property)에 문서화되어 있습니다.

```yaml
href: <tmpl_string>
src: <tmpl_string>
alt: <tmpl_string>
```

#### `<link_config>` (PagerDuty)

필드는 [PagerDuty API 문서](https://developer.pagerduty.com/docs/events-api-v2/trigger-events/#the-links-property)에 문서화되어 있습니다.

```yaml
href: <tmpl_string>
text: <tmpl_string>
```

### `<pushover_config>`

Pushover 알림은 [Pushover API](https://pushover.net/api)를 통해 전송됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The recipient user's key.
# user_key and user_key_file are mutually exclusive.
user_key: <secret>
user_key_file: <filepath>

# Your registered application's API token, see https://pushover.net/apps
# You can also register a token by cloning this Prometheus app:
# https://pushover.net/apps/clone/prometheus
# token and token_file are mutually exclusive.
token: <secret>
token_file: <filepath>

# Notification title.
[ title: <tmpl_string> | default = '{{ template "pushover.default.title" . }}' ]

# Notification message.
[ message: <tmpl_string> | default = '{{ template "pushover.default.message" . }}' ]

# A supplementary URL shown alongside the message.
[ url: <tmpl_string> | default = '{{ template "pushover.default.url" . }}' ]

# Optional device to send notification to, see https://pushover.net/api#device
[ device: <string> ]

# Optional sound to use for notification, see https://pushover.net/api#sound
[ sound: <string> ]

# Priority, see https://pushover.net/api#priority
[ priority: <tmpl_string> | default = '{{ if eq .Status "firing" }}2{{ else }}0{{ end }}' ]

# How often the Pushover servers will send the same notification to the user.
# Must be at least 30 seconds.
[ retry: <duration> | default = 1m ]

# How long your notification will continue to be retried for, unless the user
# acknowledges the notification.
[ expire: <duration> | default = 1h ]

# Optional time to live (TTL) to use for notification, see https://pushover.net/api#ttl
[ ttl: <duration> ]

# Optional HTML/monospace formatting for the message, see https://pushover.net/api#html
# html and monospace formatting are mutually exclusive.
[ html: <boolean> | default = false ]
[ monospace: <boolean> | default = false ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

### `<rocketchat_config>`

Rocketchat 알림은 [Rocketchat REST API](https://developer.rocket.chat/reference/api/rest-api/endpoints/messaging/chat-endpoints/postmessage)를 통해 전송됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = false ]
[ api_url: <string> | default = global.rocketchat_api_url ]
[ channel: <tmpl_string> ]

# The sender token and token_id
# See https://docs.rocket.chat/use-rocket.chat/user-guides/user-panel/my-account#personal-access-tokens
# token and token_file are mutually exclusive.
# token_id and token_id_file are mutually exclusive.
token: <secret>
token_file: <filepath>
token_id: <secret>
token_id_file: <filepath>


[ color: <tmpl_string | default '{{ if eq .Status "firing" }}red{{ else }}green{{ end }}' ]
[ emoji: <tmpl_string | default = '{{ template "rocketchat.default.emoji" . }}' ]
[ icon_url: <tmpl_string | default = '{{ template "rocketchat.default.iconurl" . }}' ]
# Top-level message text, shown above the attachment and used in desktop
# and push notifications. If unset, notifications show only a generic placeholder.
[ message_text: <tmpl_string> ]
# The text of the attachment used to display the main notification content.
[ text: <tmpl_string | default = '{{ template "rocketchat.default.text" . }}' ]
[ title_link: <tmpl_string | default = '{{ template "rocketchat.default.titlelink" . }}' ]
[ title: <tmpl_string | default = '{{ template "rocketchat.default.title" . }}' ]
fields:
  [ <rocketchat_field_config> ... ]
[ image_url: <tmpl_string> ]
[ thumb_url: <tmpl_string> ]
[ link_names: <boolean> | default = false ]
[ short_fields: <boolean> | default = false ]
actions:
  [ <rocketchat_action_config> ... ]
```

#### `<rocketchat_field_config>`

필드는 [Rocketchat API 문서](https://developer.rocket.chat/reference/api/rest-api/endpoints/messaging/chat-endpoints/postmessage#attachment-field-objects)에 문서화되어 있습니다.

```yaml
[ title: <tmpl_string> ]
[ value: <tmpl_string> ]
[ short: <boolean> | default = rocketchat_config.short_fields ]
```

#### `<rocketchat_action_config>`

필드는 [Rocketchat API의 api 모델](https://github.com/RocketChat/Rocket.Chat.Go.SDK/blob/master/models/message.go)에 문서화되어 있습니다.

```yaml
[ type: <tmpl_string> | ignored, only "button" is supported ]
[ text: <tmpl_string> ]
[ url: <tmpl_string> ]
[ msg: <tmpl_string> ]
```

### `<slack_config>`

Slack 알림은 [수신 웹훅](https://api.slack.com/messaging/webhooks) 또는 [봇 토큰](https://api.slack.com/authentication/token-types)을 통해 전송할 수 있습니다.

수신 웹훅을 사용하는 경우 `api_url`을 수신 웹훅의 URL로 설정하거나, `api_url_file`에서 참조하는 파일에 기록해야 합니다.

봇 토큰을 사용하는 경우 `api_url`을 [`https://slack.com/api/chat.postMessage`](https://api.slack.com/methods/chat.postMessage)로 설정하고, 봇 토큰을 `http_config`의 인증 자격 증명으로 설정해야 하며, `channel`에는 알림을 보낼 채널의 이름이나 채널 ID가 있어야 합니다. 채널 이름을 사용하는 경우 #은 선택 사항입니다.

알림에는 [첨부](https://docs.slack.dev/legacy/legacy-messaging/legacy-secondary-message-attachments/)가 포함됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = false ]
# The Slack webhook URL. Either api_url/api_url_file OR app_token/app_token_file should be set, but not both.
# Defaults to global settings if none are set here.
[ api_url: <secret> | default = global.slack_api_url ]
[ api_url_file: <filepath> | default = global.slack_api_url_file ]

# Slack App token for OAuth authentication. Mutually exclusive with api_url/api_url_file.
# Defaults to global settings if no local authorization or webhook URL is configured.
[ app_token: <secret> | default = global.slack_app_token ]
[ app_token_file: <filepath> | default = global.slack_app_token_file ]

# The Slack App URL. Required when using app_token authentication.
[ app_url: <string> | default = global.slack_app_url ]

# The channel or user to send notifications to.
channel: <tmpl_string>

# API request data as defined by the Slack webhook API.
[ icon_emoji: <tmpl_string> | default = '{{ template "slack.default.iconemoji" . }}' ]
[ icon_url: <tmpl_string> | default = '{{ template "slack.default.iconurl" . }}' ]
[ link_names: <boolean> | default = false ]
# The text content of the Slack message.
# If set, this is sent as the top-level 'text' field in the Slack payload.
# This is useful for simple notifications or compatibility with Slack Workflow Webhooks.
[ message_text: <tmpl_string> ]
[ username: <tmpl_string> | default = '{{ template "slack.default.username" . }}' ]
# The following parameters define the attachment.
actions:
  [ <action_config> ... ]
[ callback_id: <tmpl_string> | default = '{{ template "slack.default.callbackid" . }}' ]
[ color: <tmpl_string> | default = '{{ template "slack.default.color" . }}' ]
[ fallback: <tmpl_string> | default = '{{ template "slack.default.fallback" . }}' ]
fields:
  [ <field_config> ... ]
[ footer: <tmpl_string> | default = '{{ template "slack.default.footer" . }}' ]
[ mrkdwn_in: [ <string>, ... ] | default = ["fallback", "pretext", "text"] ]
[ pretext: <tmpl_string> | default = '{{ template "slack.default.pretext" . }}' ]
[ short_fields: <boolean> | default = false ]
[ text: <tmpl_string> | default = '{{ template "slack.default.text" . }}' ]
[ title: <tmpl_string> | default = '{{ template "slack.default.title" . }}' ]
[ title_link: <tmpl_string> | default = '{{ template "slack.default.titlelink" . }}' ]
[ image_url: <tmpl_string> ]
[ thumb_url: <tmpl_string> ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# The maximum time to wait for a slack request to complete, before failing the
# request and allowing it to be retried. The default value of 0s indicates that
# no timeout should be applied.
# NOTE: This will have no effect if set higher than the group_interval.
[ timeout: <duration> | default = 0s ]

# Enables updating existing Slack messages instead of creating new ones on alert state change.
# Webhook URLs do not support updates.
[ update_message: <boolean> | default = false ]

# Posts subsequent notifications for an alert group as replies in the thread of the
# initial message instead of new channel messages. When combined with update_message,
# the initial message is updated in place and a reply is also posted to its thread.
# Webhook URLs do not support threads.
[ post_updates_to_thread: <boolean> | default = false ]
```

#### `<action_config>` (Slack)

필드는 Slack API 문서의 [메시지 첨부](https://docs.slack.dev/legacy/legacy-messaging/legacy-secondary-message-attachments/)와 [대화형 메시지](https://docs.slack.dev/legacy/legacy-messaging/legacy-interactive-message-field-guide/#action_fields)에 문서화되어 있습니다.

```yaml
text: <tmpl_string>
type: <tmpl_string>
# Either url or name and value are mandatory.
[ url: <tmpl_string> ]
[ name: <tmpl_string> ]
[ value: <tmpl_string> ]

[ confirm: <action_confirm_field_config> ]
[ style: <tmpl_string> | default = '' ]
```

##### `<action_confirm_field_config>` (Slack)

필드는 [Slack API 문서](https://api.slack.com/legacy/interactive-message-field-guide#confirmation_fields)에 문서화되어 있습니다.

```yaml
text: <tmpl_string>
[ dismiss_text: <tmpl_string> | default '' ]
[ ok_text: <tmpl_string> | default '' ]
[ title: <tmpl_string> | default '' ]
```

#### `<field_config>` (Slack)

필드는 [Slack API 문서](https://docs.slack.dev/legacy/legacy-messaging/legacy-secondary-message-attachments/)에 문서화되어 있습니다.

```yaml
title: <tmpl_string>
value: <tmpl_string>
[ short: <boolean> | default = slack_config.short_fields ]
```

### `<sns_config>`

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The SNS API URL i.e. https://sns.us-east-2.amazonaws.com.
#  If not specified, the SNS API URL from the SNS SDK will be used.
[ api_url: <tmpl_string> ]

# Configures AWS's Signature Verification 4 signing process to sign requests.
sigv4:
  [ <sigv4_config> ]

# SNS topic ARN, i.e. arn:aws:sns:us-east-2:698519295917:My-Topic
# If you don't specify this value, you must specify a value for the phone_number or target_arn.
# If you are using a FIFO SNS topic you should set a message group interval longer than 5 minutes
# to prevent messages with the same group key being deduplicated by the SNS default deduplication window
[ topic_arn: <tmpl_string> ]

# Subject line when the message is delivered to email endpoints.
[ subject: <tmpl_string> | default = '{{ template "sns.default.subject" .}}' ]

# Phone number if message is delivered via SMS in E.164 format.
# If you don't specify this value, you must specify a value for the topic_arn or target_arn.
[ phone_number: <tmpl_string> ]

# The  mobile platform endpoint ARN if message is delivered via mobile notifications.
# If you don't specify this value, you must specify a value for the topic_arn or phone_number.
[ target_arn: <tmpl_string> ]

# The message content of the SNS notification.
[ message: <tmpl_string> | default = '{{ template "sns.default.message" .}}' ]

# SNS message attributes.
attributes:
  [ <string>: <string> ... ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# Force the AWS SDK's HTTP client (BuildableClient) instead of the default
# tracing-wrapped client. Required when the AWS SDK needs to inject a custom
# CA bundle (e.g. via `ca_bundle` in the AWS shared config). Auto-enabled
# when the AWS_CA_BUNDLE environment variable is set.
#
# When this flag is set tracing is disabled for SNS requests, and only the
# `tls_config` and proxy fields of `http_config` are honored. Other
# `http_config` knobs (basic_auth, oauth2, authorization, follow_redirects,
# enable_http2, http_headers) are silently ignored — most are irrelevant for
# AWS calls (which use SigV4) but if you depend on them for SNS, do not enable
# this.
[ use_aws_http_client: <boolean> | default = false ]
```

#### `<sigv4_config>` (SNS)

```yaml
# The AWS region. If blank, the region from the default credentials chain is used.
[ region: <string> ]

# The AWS API keys. Both access_key and secret_key must be supplied or both must be blank.
# If blank the environment variables `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are used.
[ access_key: <string> ]
[ secret_key: <secret> ]

# Named AWS profile used to authenticate.
[ profile: <string> ]

# AWS Role ARN, an alternative to using AWS API keys.
[ role_arn: <string> ]

# AWS External ID used when assuming a role.
# Can only be used with role_arn.
[ external_id: <string> ]
```

### `<telegram_config>`

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The Telegram API URL i.e. https://api.telegram.org.
# If not specified, default API URL will be used.
[ api_url: <string> | default = global.telegram_api_url ]

# Telegram bot token. It is mutually exclusive with `bot_token_file`.
[ bot_token: <secret> ]

# Read the Telegram bot token from a file. It is mutually exclusive with `bot_token`.
[ bot_token_file: <filepath> ]

# ID of the chat where to send the messages. It is mutually exclusive with `chat_id_file`.
[ chat_id: <int> ]

# Read the chat ID from a file. It is mutually exclusive with `chat_id`.
[ chat_id_file: <filepath> ]

# Optional ID of the message thread where to send the messages.
[ message_thread_id: <int> ]

# Message template.
[ message: <tmpl_string> default = '{{ template "telegram.default.message" .}}' ]

# Disable telegram notifications
[ disable_notifications: <boolean> | default = false ]

# Parse mode for telegram message, supported values are MarkdownV2, Markdown, HTML and empty string for plain text.
# If the message exceeds Telegram's character limit, it will be truncated or replaced with a fallback message if parse_mode is set to HTML.
[ parse_mode: <string> | default = "HTML" ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# The maximum time to wait for a telegram request to complete, before failing the
# request and allowing it to be retried. The default value of 0s indicates that
# no timeout should be applied.
# NOTE: This will have no effect if set higher than the group_interval.
[ timeout: <duration> | default = 0s ]
```

### `<victorops_config>`

Splunk On-Call(이전의 VictorOps) 알림은 [Splunk On-Call REST 엔드포인트 통합](https://help.victorops.com/knowledge-base/rest-endpoint-integration-guide/)을 통해 전송됩니다. `victorops_config` 이름과 관련 `victorops_*` 전역 필드는 이전 버전과의 호환성을 위해 유지됩니다. 기존 통합이 안정적으로 유지되도록 메트릭, 로그, 트레이스, 유효성 검사 오류도 계속 VictorOps 식별자를 사용합니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The API key to use when talking to the Splunk On-Call API.
# It is mutually exclusive with `api_key_file`.
[ api_key: <secret> | default = global.victorops_api_key ]

# Reads the API key to use when talking to the Splunk On-Call API from a file.
# It is mutually exclusive with `api_key`.
[ api_key_file: <filepath> | default = global.victorops_api_key_file ]

# The Splunk On-Call API URL.
[ api_url: <string> | default = global.victorops_api_url ]

# A key used to map the alert to a team.
routing_key: <tmpl_string>

# Describes the behavior of the alert (CRITICAL, WARNING, INFO).
[ message_type: <tmpl_string> | default = 'CRITICAL' ]

# Contains summary of the alerted problem.
[ entity_display_name: <tmpl_string> | default = '{{ template "victorops.default.entity_display_name" . }}' ]

# Contains long explanation of the alerted problem.
[ state_message: <tmpl_string> | default = '{{ template "victorops.default.state_message" . }}' ]

# The monitoring tool the state message is from.
[ monitoring_tool: <tmpl_string> | default = '{{ template "victorops.default.monitoring_tool" . }}' ]

# Optional custom fields sent with the notification. The names `routing_key`,
# `message_type`, `state_message`, `entity_display_name`, `monitoring_tool`,
# `entity_id`, and `entity_state` are reserved and cannot be used as keys.
[ custom_fields: { <string>: <tmpl_string>, ... } ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]
```

### `<webhook_config>`

웹훅 수신자를 사용하면 범용 수신자를 설정할 수 있습니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The endpoint to send HTTP POST requests to.
# url and url_file are mutually exclusive.
url: <secret>
url_file: <filepath>

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# The maximum number of alerts to include in a single webhook message. Alerts
# above this threshold are truncated. When leaving this at its default value of
# 0, all alerts are included.
[ max_alerts: <int> | default = 0 ]

# The maximum time to wait for a webhook request to complete, before failing the
# request and allowing it to be retried. The default value of 0s indicates that
# no timeout should be applied.
# NOTE: This will have no effect if set higher than the group_interval.
[ timeout: <duration> | default = 0s ]

# Define custom payload to be sent to the webhook endpoint.
# USE AT YOUR OWN RISK: This is an advanced configuration option that allows you
# to define a custom payload using Go templates. Be aware that the Alertmanager does not
# perform any validation on the resulting payload, and it is your responsibility to
# ensure that the generated payload is in the desired format expected by the receiving endpoint.
# The payload has to be valid JSON. You can use the `toJson` function to help with this.
# THE ALERTMANAGER TEAM WILL NOT PROVIDE ANY SUPPORT FOR ISSUES ARISING FROM THE USE OF THIS OPTION.
[ payload: { <string>: <tmpl_string>, ... } ]
```

Alertmanager는 설정된 엔드포인트로 다음 JSON 형식의 HTTP POST 요청을 보냅니다.

```
{
  "version": "4",
  "groupKey": <string>,              // key identifying the group of alerts (e.g. to deduplicate)
  "truncatedAlerts": <int>,          // how many alerts have been truncated due to "max_alerts"
  "status": "<resolved|firing>",
  "receiver": <string>,
  "groupLabels": <object>,
  "commonLabels": <object>,
  "commonAnnotations": <object>,
  "externalURL": <string>,           // backlink to the Alertmanager.
  "notification_reason": <string>,   // string represent the reason this notification was generated
  "alerts": [
    {
      "status": "<resolved|firing>",
      "labels": <object>,
      "annotations": <object>,
      "startsAt": "<rfc3339>",
      "endsAt": "<rfc3339>",
      "generatorURL": <string>,      // identifies the entity that caused the alert
      "fingerprint": <string>        // fingerprint to identify the alert
    },
    ...
  ]
}
```

이 기능을 사용하는 [통합](../operating/integrations.md#alertmanager-webhook-receiver) 목록이 있습니다.

[Gotify](https://gotify.net)처럼 전용 수신자가 없는 서비스에 `payload`를 사용해 알림을 보내는 예제는 [`examples/webhook/gotify.yml`](https://github.com/prometheus/alertmanager/blob/main/examples/webhook/gotify.yml)을 참고하세요. Microsoft Teams용 웹훅 페이로드의 또 다른 예제는 [`examples/webhook`](https://github.com/prometheus/alertmanager/tree/main/examples/webhook)에서 볼 수 있습니다.

### `<incidentio_config>`

incident.io 알림은 [incident.io Alert Sources API](https://api-docs.incident.io/tag/Alert-Sources-V2#operation/Alert%20Sources%20V2_Create)를 통해 전송됩니다.

이 통합을 설정할 때는 `http_config`에서 `authorization`을 직접 설정하거나, `alert_source_token` 또는 `alert_source_token_file` 중 하나를 사용할 수 있습니다. `alert_source_token` 또는 `alert_source_token_file`의 설정이 `http_config`보다 우선합니다.

페이로드가 incident.io의 API 제한(512KB)을 초과하면 통합이 첫 번째 경보를 제외한 모든 경보를 자동으로 잘라 낸다는 점을 알아 두세요.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The HTTP client's configuration.
[ http_config: <http_config> | default = global.http_config ]

# The URL to send the incident.io alert. This would typically be provided by the
# incident.io team when setting up an alert source.
# URL and URL_file are mutually exclusive.
url: <string>
url_file: <filepath>

# The alert source token is used to authenticate with incident.io.
# alert_source_token and alert_source_token_file are mutually exclusive.
[ alert_source_token: <secret> ]
[ alert_source_token_file: <filepath> ]

# The maximum number of alerts to be sent per incident.io message.
# Alerts exceeding this threshold will be truncated. Setting this to 0
# allows an unlimited number of alerts. Note that if the payload exceeds
# incident.io's size limits (512KB), the notifier will automatically drop
# all alerts except the first one. If the payload is still too
# large after this truncation, you will receive a 429 response and alerts
# will not be ingested.
[ max_alerts: <int> | default = 0 ]

# Timeout is the maximum time allowed to invoke incident.io. Setting this to 0
# does not impose a timeout.
[ timeout: <duration> | default = 0s ]

# A set of arbitrary key/value pairs to include with alerts.
# Values support Go template syntax.
[ metadata: { <string>: <tmpl_string>, ... } ]
```

### `<wechat_config>`

WeChat 알림은 [WeChat API](https://developers.weixin.qq.com/doc/offiaccount/en/Message_Management/Service_Center_messages.html)를 통해 전송됩니다.

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = false ]

# The API key to use when talking to the WeChat API. Either api_secret or api_secret_file should be set.
[ api_secret: <secret> | default = global.wechat_api_secret ]
[ api_secret_file: <string> | default = global.wechat_api_secret_file ]

# The WeChat API URL.
[ api_url: <string> | default = global.wechat_api_url ]

# The corp id for authentication.
[ corp_id: <string> | default = global.wechat_api_corp_id ]

# API request data as defined by the WeChat API.
[ message: <tmpl_string> | default = '{{ template "wechat.default.message" . }}' ]
# Type of the message type, supported values are `text` and `markdown`.
[ message_type: <string> | default = 'text' ]
[ agent_id: <string> | default = '{{ template "wechat.default.agent_id" . }}' ]
[ to_user: <string> | default = '{{ template "wechat.default.to_user" . }}' ]
[ to_party: <string> | default = '{{ template "wechat.default.to_party" . }}' ]
[ to_tag: <string> | default = '{{ template "wechat.default.to_tag" . }}' ]
```

### `<webex_config>`

```yaml
# Whether to notify about resolved alerts.
[ send_resolved: <boolean> | default = true ]

# The Webex Teams API URL i.e. https://webexapis.com/v1/messages
# If not specified, default API URL will be used.
[ api_url: <string> | default = global.webex_api_url ]

# ID of the Webex Teams room where to send the messages.
room_id: <tmpl_string>

# Message template.
[ message: <tmpl_string> default = '{{ template "webex.default.message" .}}' ]

# The HTTP client's configuration. You must use this configuration to supply the bot token as part of the HTTP `Authorization` header.
[ http_config: <http_config> | default = global.http_config ]
```

## 트레이싱 설정
### `<tracing_config>`

```yaml
# The tracing client type, supported values are `http` and `grpc`.
[ client_type: <tracing_client_type> | default = "grpc" ]

# The tracing endpoint.
[ endpoint: <string> | default = "" ]

# The sampling fraction.
[ sampling_fraction: <float> | default = 0.0 ]

# Whether to disable TLS.
[ insecure: <boolean> | default = false ]

# The HTTP client's configuration.
[ tls_config: <tls_config> ]

# Custom HTTP headers.
[ http_headers:
  [ <http_header> ] ]

# The tracing compression.
[ compression: <string> | default = "gzip" ]

# The tracing timeout.
[ timeout: <duration> | default = 0s ]
```

## 이벤트 레코더

이벤트 레코더는 중요한 Alertmanager 이벤트(프로세스 시작과 종료, 경보 수명 주기 전환, 사일런스 생성, 알림 전달, 음소거/억제)를 캡처하여 하나 이상의 대상으로 펼쳐 보냅니다. 각 이벤트는 타임스탬프, 이벤트를 만든 인스턴스의 호스트 이름, 클러스터 위치(HA 클러스터링이 활성화된 경우), 이벤트별 데이터를 포함하는 구조화된 페이로드로 인코딩됩니다.

레코더는 `event-recorder` 기능 플래그로 제한됩니다. 활성화하려면 명령줄에 `--enable-feature=event-recorder`를 전달하세요. 플래그가 설정되지 않으면 레코더는 모든 이벤트를 조용히 버립니다.

이벤트 기록은 최상위 `event_recorder` 키 아래에서 설정합니다.

### `<event_recorder_config>`

출력은 유형별로 그룹화되며, 대상 종류마다 목록이 하나씩 있습니다(수신자가 통합을 그룹화하는 방식과 같음). 기록된 모든 이벤트는 모든 목록의 모든 출력으로 전송됩니다. 모든 출력에는 이름이 필요하며, 이는 유형과 함께 메트릭과 로그에서 출력 식별자로 사용됩니다(예: `webhook:primary`). 경로, URL, 브로커, 토픽 같은 대상 설정은 메트릭 레이블에 포함되지 않습니다. URL, 브로커, 토픽은 로그에서도 생략되며, 파일 경로는 문제 해결을 위해 파일 출력 오류 로그에 남습니다. 이름은 비어 있지 않은 유효한 UTF-8이어야 하고 각 출력 유형 안에서 고유해야 합니다.

```yaml
# JSONL file outputs.
file_outputs:
  [ - <file_output> ... ]

# Webhook outputs.
webhook_outputs:
  [ - <webhook_output> ... ]

# Kafka outputs.
kafka_outputs:
  [ - <kafka_output> ... ]

# Stdout outputs.
stdout_outputs:
  [ - <stdout_output> ... ]
```

모든 출력은 `proto/eventrecorder/events/v2/events.proto`의 스키마를 사용합니다. 경보 레이블, 경보 어노테이션, 그룹 레이블, 사일런스 어노테이션, 음소거된 경보 레이블은 맵으로 인코딩됩니다. Protobuf 소비자는 Go 패키지 `github.com/prometheus/alertmanager/eventrecorder/events/v2` 또는 그 스키마에서 생성한 바인딩을 사용해야 합니다.

#### `<file_output>`

각 이벤트를 한 줄의 JSON으로 파일에 씁니다. 부모 디렉터리에서 대상 경로의 이름 변경/제거/생성이 관측되면 파일을 다시 엽니다(`logrotate`와 비슷한 도구와의 호환성을 위함).

```yaml
# Name used to identify this output in metrics and logs.
name: <string>

# Path to the JSONL output file.  Will be created if it does not exist.
path: <filepath>
```

#### `<webhook_output>`

각 이벤트를 JSON 본문으로 HTTP 엔드포인트에 POST합니다. 전달은 제한된 재시도와 지수 백오프를 사용하는 제한된 워커 풀이 수행합니다.

재시도는 이벤트나 배치 전체를 다시 보내므로, 수신자는 결과가 모호한 실패 후의 중복 이벤트를 허용해야 합니다. 워커가 여러 개이면 요청이 순서와 다르게 완료될 수 있습니다. 요청 순서가 중요하면 `workers: 1`로 설정하세요.

```yaml
# Name used to identify this output in metrics and logs.
name: <string>

# URL to POST events to.
url: <secret>

# HTTP client configuration (TLS, basic auth, OAuth, proxies, ...).
[ http_config: <http_config> ]

# HTTP request timeout.
[ timeout: <duration> | default = 10s ]

# Number of concurrent delivery workers.
[ workers: <int> | default = 4 ]

# Maximum number of delivery attempts per event or batch.
[ max_retries: <int> | default = 3 ]

# Base backoff between retries; subsequent attempts use exponential
# backoff (base * 2^attempt) capped at 30s.
[ retry_backoff: <duration> | default = 500ms ]

# Send events in JSON arrays instead of posting each event as an individual
# JSON object. This changes the webhook payload contract and must only be
# enabled when the receiving endpoint accepts arrays.
[ batch: <boolean> | default = false ]

# Maximum number of events in one request when batching is enabled.
[ batch_max_events: <int> | default = 100 ]

# Soft maximum encoded request size in bytes when batching is enabled. A
# single event larger than the limit is sent alone.
[ batch_max_bytes: <int> | default = 1048576 ]

# Maximum time an incomplete batch waits before delivery.
[ batch_flush_interval: <duration> | default = 100ms ]
```

예를 들어 [Cloudflare Pipelines 스트림](https://developers.cloudflare.com/pipelines/streams/writing-to-streams/)은 HTTP 수집 엔드포인트를 통해 JSON 배열을 받아들이며 배치 웹훅 출력으로 설정할 수 있습니다. 이벤트 타임스탬프 필드의 이름이 `@timestamp`이므로, 파이프라인 SQL에서 참조할 때는 따옴표로 묶으세요. 완전한 팬아웃 예제는 [`doc/examples/cloudflare-pipelines`](https://github.com/prometheus/alertmanager/blob/main/doc/examples/cloudflare-pipelines/README.md)에서 볼 수 있습니다.

```yaml
event_recorder:
  webhook_outputs:
  - name: pipelines
    url: https://<stream-id>.ingest.cloudflare.com
    batch: true
    http_config:
      # The token must have the "Workers Pipeline Send" permission when
      # authentication is enabled for the stream.
      authorization:
        credentials: <api_token>
```

#### `<kafka_output>`

각 이벤트를 Kafka 토픽으로 생산합니다. 레코드는 이벤트를 만든 Alertmanager 인스턴스의 호스트 이름을 메시지 키로 사용하므로, 단일 인스턴스의 모든 이벤트가 같은 파티션에 유지되고 상대적 순서가 보존됩니다. 전달은 비동기적이고 제한되어 있어 로컬 버퍼가 가득 차면 이벤트가 버려집니다.

시작할 때 Kafka 브로커에 연결하지 못하면 경고 수준으로 로그가 남지만 Alertmanager의 시작을 막지는 **않습니다**. 기반 클라이언트가 백그라운드에서 연결을 재시도합니다.

대상 토픽은 이미 존재해야 합니다(또는 브로커가 토픽을 자동 생성하도록 설정되어 있어야 함). Alertmanager는 토픽을 만들지 않습니다.

```yaml
# Name used to identify this output in metrics and logs.
name: <string>

# Seed broker list (host:port).  At least one entry is required.
brokers:
  [ - <string> ... ]

# Topic to produce events to.
topic: <string>

# Client identifier reported to the brokers.
[ client_id: <string> | default = "alertmanager" ]

# On-the-wire encoding for each record value: "json" (protojson) or
# "protobuf" (binary proto).  JSON is the default for symmetry with the
# file and webhook outputs; consumers that already use the
# selected event recorder protobuf schema may prefer protobuf for compactness.
[ format: <"json" | "protobuf"> | default = "json" ]

# Producer acknowledgement level.  "leader" matches the franz-go default
# and minimizes Alertmanager's exposure to Kafka latency.  "all" enables
# the idempotent producer for at-least-once durability at the cost of
# higher latency.
[ acks: <"none" | "leader" | "all"> | default = "leader" ]

# Compression codec for record batches.  When omitted, batches are sent
# uncompressed.
[ compression: <"none" | "gzip" | "snappy" | "lz4" | "zstd"> ]

# Capacity of the local buffer between the event recorder and franz-go.
# Events are dropped when this buffer is full.
[ buffer_size: <int> | default = 1024 ]

# TLS configuration for the broker connection.  When unset, the
# connection uses PLAINTEXT.
[ tls_config: <tls_config> ]
```

#### `<stdout_output>`

각 이벤트를 한 줄의 JSON으로 표준 출력에 씁니다. 이는 런타임 로그 드라이버(Docker, Kubernetes 등)가 표준 출력을 자동으로 캡처하는 컨테이너 배포에 권장되는 출력입니다.

> **참고:** `stdout_outputs`를 사용할 때는 Alertmanager에 `--log.format=json`도 전달하는 것을 고려하세요. 그렇지 않으면 Alertmanager 자체의 로그 줄은 logfmt를 사용하고 이벤트 기록은 JSON을 사용하여, 같은 스트림에 서로 다른 두 형식이 생기고 다운스트림 로그 파싱이 복잡해질 수 있습니다.

```yaml
# Name used to identify this output in metrics and logs.
name: <string>
```
