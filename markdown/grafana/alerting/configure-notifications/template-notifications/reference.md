<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/reference/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 템플릿 레퍼런스

기본적으로 Grafana는 알림 메시지의 형식을 지정하는 미리 정의된 템플릿을 제공합니다.

[Go 템플릿 언어](language.md)를 기반으로 하는 사용자 지정 템플릿으로 알림을 사용자 지정할 수도 있습니다.

이 문서에서는 알림 템플릿에서 사용할 수 있는 데이터를 나열합니다.

## 알림 데이터

알림 템플릿에서 dot(`.`)은 다음 데이터로 초기화됩니다.

| 이름 | 유형 | 설명 |
| ------------------- | ----------------- | ------------------------------------------------------------------------------------------------------- |
| `Receiver` | 문자열 | 알림을 보내는 수신 지점의 이름입니다 |
| `Status` | 문자열 | 경보가 하나 이상 발생 중이면 상태는 `firing`이고 그렇지 않으면 `resolved`입니다. |
| `Alerts` | [][Alert](#alert) | 이 알림에 있는 모든 발생 중인 경보와 해결된 경보의 목록입니다. |
| `Alerts.Firing` | [][Alert](#alert) | 이 알림에 있는 모든 발생 중인 경보의 목록입니다. |
| `Alerts.Resolved` | [][Alert](#alert) | 이 알림에 있는 모든 해결된 경보의 목록입니다. |
| `GroupLabels` | [KV](#kv) | `Group by` 옵션에 따라 이 알림의 경보를 그룹화하는 레이블입니다. |
| `CommonLabels` | [KV](#kv) | 이 알림의 모든 경보에 공통된 레이블입니다. |
| `CommonAnnotations` | [KV](#kv) | 이 알림의 모든 경보에 공통된 어노테이션입니다. |
| `ExternalURL` | 문자열 | Grafana로 연결되는 링크입니다. 외부 Alertmanager를 사용하는 경우 이 알림을 보낸 Alertmanager로 연결됩니다. |
| `GroupKey` | 문자열 | 이 경보 그룹을 식별하는 데 사용되는 키입니다. |
| `TruncatedAlerts` | 정수 | 알림에서 잘린 경보가 있는 경우 그 수입니다. Webhook과 OnCall에서 지원됩니다. |

받는 경보의 수를 줄이기 위해 [단일 알림이 여러 경보를 그룹화](../../fundamentals/notifications/group-alert-notifications.md)할 수 있다는 점을 기억하는 것이 중요합니다. `Alerts`는 알림에 있는 모든 경보를 포함하는 배열입니다.

다음은 dot(`.`)에서 사용할 수 있는 모든 알림 데이터를 출력하는 예입니다.

```go
{{ define "custom_template" }}
  {{ .Receiver }}
  {{ .Status }}
  There are {{ len .Alerts }} alerts
  There are {{ len .Alerts.Firing }} firing alerts
  There are {{ len .Alerts.Resolved }} resolved alerts
  {{ .GroupLabels }}
  {{ .CommonLabels }}
  {{ .CommonAnnotations }}
  {{ .ExternalURL }}
{{ end }}
```

dot(`.`)을 전달하여 이 템플릿을 실행할 수 있습니다.

```go
{{ template "custom_template" . }}
```

## Alert

`Alert`에는 개별 경보의 데이터가 포함됩니다.

| 이름 | 유형 | 설명 |
| -------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Status` | 문자열 | 발생 중 또는 해결됨입니다. |
| `Labels` | [KV](#kv) | 이 경보와 연결된 레이블입니다. <br/> 모든 [유형의 레이블](../../fundamentals/alert-rules/annotation-label.md#label-types)을 포함하지만, 쿼리 레이블은 경보 조건에 사용된 것만 포함합니다. |
| `Annotations` | [KV](#kv) | 이 경보의 어노테이션입니다. |
| `StartsAt` | [Time](#time) | 경보가 발생한 시간입니다 |
| `EndsAt` | [Time](#time) | 경보의 종료 시간을 아는 경우에만 설정됩니다. 그렇지 않으면 마지막 경보를 받은 시간부터 설정 가능한 타임아웃 기간으로 설정됩니다. |
| `GeneratorURL` | 문자열 | Grafana로 연결되는 링크입니다. 외부 경보 생성기를 사용하는 경우 경보의 소스로 연결됩니다. |
| `Fingerprint` | 문자열 | 경보를 식별하는 고유한 문자열입니다. |

Grafana 관리형 경보에는 다음 추가 프로퍼티가 포함됩니다.

| 이름 | 유형 | 설명 |
| -------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DashboardURL` | 문자열 | 경보에 Dashboard UID 어노테이션이 있는 경우 Grafana 대시보드로 연결되는 링크이며, 시간 범위는 경보 시작 `1h` 전부터 종료까지(발생 중이면 현재까지)입니다. |
| `PanelURL` | 문자열 | 경보에 Panel ID 어노테이션이 있는 경우 패널로 연결되는 링크이며, 시간 범위는 경보 시작 `1h` 전부터 종료까지(발생 중이면 현재까지)입니다. |
| `SilenceURL` | 문자열 | 경보를 사일런스하는 링크입니다. |
| `Values` | [KV](#kv) | 경보 조건을 평가하는 데 사용된 표현식의 값입니다. 관련 있는 값만 포함됩니다. |
| `ValueString` | 문자열 | 경보에 있는 각 축소된 표현식의 레이블과 값을 포함하는 문자열입니다. |
| `OrgID` | 정수 | 경보를 소유한 조직의 ID입니다. |

다음 예제는 알림에 있는 발생 중인 경보와 해결된 경보의 목록(`.Alerts`)을 순회하며 각 경보의 데이터를 출력합니다.

```go
{{ define "custom_template" }}
{{ range .Alerts }}
  {{ .Status }}
  {{ .Labels }}
  {{ .Annotations }}
  {{ .StartsAt }}
  {{ .EndsAt }}
  {{ .GeneratorURL }}
  {{ .Fingerprint }}

  {{/* Only available for Grafana-managed alerts */}}
  {{ .DashboardURL }}
  {{ .PanelURL }}
  {{ .SilenceURL }}
  {{ .Values }}
  {{ .ValueString }}
{{ end }}
{{ end }}
```

dot(`.`)을 전달하여 이 템플릿을 실행할 수 있습니다.

```go
{{ template "custom_template" . }}
```

## KV

`KV`는 키-값 쌍의 집합이며 각 키와 값은 문자열입니다.

변수 프로퍼티에 접근하는 것과 비슷하게 `.`을 사용하여 값을 가져올 수 있습니다. 예를 들면 다음과 같습니다.

```go
{{ define "custom_template" }}
  {{ .CommonLabels.grafana_folder }}
{{ end }}
```

KV에 숫자나 불리언이 포함된 경우 이는 숫자 값이나 불리언 값의 문자열 표현입니다.

또한 KV는 쌍을 정렬하고, 키를 제거하고, 키나 값만 순회하는 메서드를 제공합니다.

| 메서드 이름 | 설명 | 인수 | 반환값 |
| ----------- | ---------------------------------------------- | --------- | --------- |
| SortedPairs | 정렬된 키/값 쌍의 목록을 반환합니다. | | Pairs |
| Remove | 키가 제거된 KV의 사본을 반환합니다 | []string | [KV](#kv) |
| Names | 레이블 이름의 이름들을 반환합니다 | | []string |
| Values | 값의 목록을 반환합니다 | | []string |

다음은 이러한 메서드를 사용하는 예입니다.

```go
{{ define "custom_template" }}
  {{ .CommonLabels.SortedPairs }}
  {{ .CommonLabels.Names }}
  {{ .CommonLabels.Values }}
  {{ .CommonLabels.Remove (stringSlice "grafana_folder") }}
{{ end }}
```

## Time

일부 템플릿 함수와 프로퍼티는 `Time` 객체를 반환하며, 이는 Go의 time 패키지에 있는 [`Time` 유형](https://pkg.go.dev/time#Time)을 가리킵니다.

`Time` 객체에 접근할 때 다음과 같이 템플릿에서 다양한 [`Time` 함수](https://pkg.go.dev/time#Time)를 사용할 수 있습니다.

```go
{{ define "custom_template" }}
  {{ range .Alerts }}
    {{ .StartsAt  }}
    {{ .StartsAt.Add 6000000000000  }}
    {{ .StartsAt.Add -6000000000000  }}
    {{ .StartsAt.AddDate 1 0 0  }}
    {{ .StartsAt.Year   }}/{{ .StartsAt.Month   }}/{{ .StartsAt.Day   }}
    {{ .StartsAt.Hour   }}:{{ .StartsAt.Minute   }}:{{ .StartsAt.Second   }}
    {{ .StartsAt.YearDay   }}-{{ .StartsAt.Weekday   }}
    {{ .StartsAt.Unix }} {{ .StartsAt.UnixMilli }}
  {{ end}}
{{ end }}
```

## 함수

함수는 템플릿에서 데이터를 변환하거나 형식을 지정하는 것 같은 작업을 수행할 수 있습니다.

`index`, `and`, `printf`, `len`을 비롯하여 [Go 템플릿 언어가 제공하는 함수](language.md#functions)도 사용할 수 있습니다.

또한 알림을 템플릿으로 만들 때 다음 함수도 사용할 수 있습니다.

| 이름 | 인수 | 반환값 | 설명 |
| -------------- | -------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title` | 문자열 | 문자열 | 각 단어의 첫 글자를 대문자로 만듭니다. |
| `toUpper` | 문자열 | 문자열 | 모든 텍스트를 대문자로 반환합니다. |
| `toLower` | 문자열 | 문자열 | 모든 텍스트를 소문자로 반환합니다. |
| `trimSpace` | 문자열 | 문자열 | 앞뒤 공백을 제거합니다. |
| `match` | 패턴, 텍스트 | 불리언 | 텍스트를 정규 표현식 패턴과 일치시킵니다. |
| `reReplaceAll` | 패턴, 대체 문자열, 텍스트 | 문자열 | 정규 표현식과 일치하는 텍스트를 바꿉니다. |
| `join` | sep string, s []string | 문자열 | s의 요소를 연결하여 단일 문자열을 만듭니다. 결과 문자열의 요소 사이에 구분자 문자열 sep이 들어갑니다. |
| `safeHtml` | 문자열 | 문자열 | 문자열을 자동 이스케이프가 필요 없는 HTML로 표시합니다. |
| `stringSlice` | ...string | 문자열 | 전달된 문자열을 문자열 슬라이스로 반환합니다. 자동 이스케이프. |
| `date` | 문자열, [Time](#time) | 문자열 | 지정된 형식으로 시간의 형식을 지정합니다. 형식 옵션은 [Go의 시간 형식 문서](https://pkg.go.dev/time#pkg-constants)를 참고하세요. |
| `tz` | 문자열, [Time](#time) | [Time](#time) | `Europe/Paris` 같은 지정된 시간대의 시간을 반환합니다. 사용할 수 있는 시간대 옵션은 [tz database 시간대 목록](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)을 참고하세요. |

다음은 일부 함수를 사용하여 텍스트의 형식을 지정하는 예입니다.

```go
{{ define "custom_template" }}
  {{ title "hello, world!" }}
  {{ toUpper "Hello, world!" }}
  {{ toLower "Hello, world!" }}
  {{ trimSpace "Hello, world!" }}
  {{ match "a.*" "abc" }}
  {{ reReplaceAll "localhost:(.*)" "example.com:$1" "localhost:8080" }}
  {{ join "-" (stringSlice "a" "b" "c") }}
  {{ safeHtml "<b>Text</b>"}}
  {{ stringSlice "a" "b" "c" }}
{{ end }}
```

`date`와 `tz`는 시간의 형식을 지정할 수 있습니다. 예를 들어 경보가 발생한 시간을 `15:04:05 MST` 형식으로 출력하려면 다음과 같이 합니다.

```go
{{ define "custom_template" }}
  {{ range .Alerts }}
    {{ .StartsAt | date "15:04:05 MST" }}
  {{ end}}
{{ end }}
```

그런 다음 `tz`를 사용하여 시간대를 UTC에서 `Europe/Paris` 같은 현지 시간으로 변경할 수 있습니다.

```go
{{ define "custom_template" }}
  {{ range .Alerts }}
    {{ .StartsAt | tz "Europe/Paris" }}
    {{ .StartsAt | tz "Europe/Paris" | date "15:04:05 MST" }}
  {{ end}}
{{ end }}
```

```template-output
2024-10-30 21:01:45.227 +0100 CET
21:01:45 CET
```

## 네임스페이스 함수

!!! note

    네임스페이스 함수는 아직 Grafana Cloud에서 [정식 출시](https://grafana.com/docs/release-life-cycle/#general-availability)되지 않았습니다.

최상위 함수 외에 다음 네임스페이스 함수도 사용할 수 있습니다.

### 컬렉션 함수

| 이름 | 인수 | 반환값 | 설명 |
| ------------- | -------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `coll.Dict` | key string, value any, ... | map | 키/값 쌍에서 문자열 키가 있는 맵을 만듭니다. 모든 키는 문자열로 변환됩니다. 홀수 개의 인수를 제공하면 마지막 키의 값은 빈 문자열이 됩니다. |
| `coll.Slice` | ...any | []any | 제공된 인수에서 슬라이스(배열/목록)를 만듭니다. `range`로 순회할 수 있는 목록을 만드는 데 유용합니다. |
| `coll.Append` | value any, list []any | []any | 기존 목록의 끝에 값을 추가하여 새 목록을 만듭니다. 원래 목록은 수정하지 않습니다. |

컬렉션 함수를 사용하는 예:

```go
{{ define "collection.example" }}
{{- /* Create a dictionary of alert metadata */ -}}
{{- $metadata := coll.Dict
    "severity" "critical"
    "team" "infrastructure"
    "environment" "production"
-}}

{{- /* Create a slice of affected services */ -}}
{{- $services := coll.Slice "database" "cache" "api" -}}

{{- /* Append a new service to the list */ -}}
{{- $services = coll.Append "web" $services -}}

{{- /* Use the collections in a template */ -}}
Affected Services: {{ range $services }}{{ . }},{{ end }}

Alert Metadata:
{{- range $k, $v := $metadata }}
  {{ $k }}: {{ $v }}
{{- end }}
{{ end }}
```

출력:

```
Affected Services: database,cache,api,web,

Alert Metadata:
  environment: production
  severity: critical
  team: infrastructure
```

### 데이터 함수

| 이름 | 인수 | 반환값 | 설명 |
| ------------------- | ---------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `data.JSON` | jsonString string | any | JSON 문자열을 템플릿에서 조작할 수 있는 객체로 파싱합니다. JSON 객체와 배열 모두에서 동작합니다. |
| `data.ToJSON` | obj any | string | 모든 객체(맵, 배열 등)를 JSON 문자열로 직렬화합니다. 웹훅 페이로드를 만드는 데 유용합니다. |
| `data.ToJSONPretty` | indent string, obj any | string | 객체의 들여쓰기된 JSON 문자열 표현을 만듭니다. 첫 번째 인수는 들여쓰기 문자열(예: 공백)을 지정합니다. |

데이터 함수를 사용하는 예:

```go
{{ define "data.example" }}
{{- /* First, let's create some alert data as a JSON string */ -}}
{{ $jsonString := `{
  "service": {
    "name": "payment-api",
    "environment": "production",
    "thresholds": {
      "error_rate": 5,
      "latency_ms": 100
    }
  }
}` }}

{{- /* Parse the JSON string into an object we can work with */ -}}
{{ $config := $jsonString | data.JSON }}

{{- /* Create a new alert payload */ -}}
{{ $payload := coll.Dict
    "service" $config.service.name
    "environment" $config.service.environment
    "status" .Status
    "errorThreshold" $config.service.thresholds.error_rate
}}

{{- /* Output the payload in different JSON formats */ -}}
Compact JSON: {{ $payload | data.ToJSON }}

Pretty JSON with 2-space indent:
{{ $payload | data.ToJSONPretty "  " }}
{{ end }}
```

출력:

```
Compact JSON: {"environment":"production","errorThreshold":5,"service":"payment-api","status":"resolved"}

Pretty JSON with 2-space indent:
{
  "environment": "production",
  "errorThreshold": 5,
  "service": "payment-api",
  "status": "resolved"
}
```

### 템플릿 함수

| 이름 | 인수 | 반환값 | 설명 |
| ------------- | ---------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `tmpl.Exec` | name string, [context any] | string | 이름이 지정된 템플릿을 실행하고 결과를 문자열로 반환합니다. `template` 액션과 비슷하지만 결과를 후처리할 수 있습니다. |
| `tmpl.Inline` | template string, context any | string | 문자열을 템플릿으로 렌더링합니다. |

```go
{{ define "template.example" -}}
{{ coll.Dict
    "info" (tmpl.Exec `info` . | data.JSON)
    "severity" (tmpl.Inline `{{ print "critical" | toUpper }}` . )
    | data.ToJSONPretty " "}}
{{- end }}

{{- /* Define a sub-template */ -}}
{{ define "info" -}}
{{coll.Dict
    "team" "infrastructure"
    "environment" "production" | data.ToJSON }}
{{- end }}
```

출력:

```json
{
  "info": {
    "environment": "production",
    "team": "infrastructure"
  },
  "severity": "CRITICAL"
}
```

### 시간 함수

| 이름 | 인수 | 반환값 | 설명 |
| ---------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| `time.Now` | | Time | 현재 현지 시간을 time.Time 객체로 반환합니다. Go의 시간 형식 지정 함수를 사용하여 형식을 지정할 수 있습니다. |

시간 함수를 사용하는 예:

```go
{{ define "time.example" }}
{{- /* Get current time in different formats */ -}}
Current Time (UTC): {{ (time.Now).UTC.Format "2006-01-02 15:04:05 MST" }}
Current Time (Local): {{ (time.Now).Format "Monday, January 2, 2006 at 15:04:05" }}

{{- /* Compare alert time with current time */ -}}
{{ $timeAgo := (time.Now).Sub .StartsAt }}
Alert fired: {{ $timeAgo }} ago
{{ end }}
```

출력:

```
Current Time (UTC): 2025-03-08 18:14:27 UTC
Current Time (Local): Saturday, March 8, 2025 at 14:14:27
Alert fired: 25h49m32.78574723s ago
```

## 어노테이션 및 레이블 템플릿과의 차이점

경보 규칙에서 어노테이션과 레이블을 템플릿으로 만들어 추가 정보를 포함할 수도 있습니다. 예를 들어 경보를 트리거하는 쿼리 값을 표시하는 `summary` 어노테이션을 추가할 수 있습니다.

어노테이션 및 레이블 템플릿은 개별 경보 인스턴스에 관련 정보를 추가하고, 알림 템플릿은 경보 인스턴스 그룹에 대해 알립니다.

두 유형의 템플릿은 서로 다른 컨텍스트에서 동작하므로 [어노테이션 및 레이블 템플릿에서 사용할 수 있는 함수와 변수](../../alerting-rules/templates/reference.md)는 알림 템플릿에서 사용되는 것과 다릅니다.
