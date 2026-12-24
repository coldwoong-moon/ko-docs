<!-- 원문: https://prometheus.io/docs/alerting/latest/notifications/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 알림 템플릿 레퍼런스

Prometheus는 경보를 만들어 Alertmanager로 보내고, Alertmanager는 레이블을 기준으로 여러 수신자에게 알림을 보냅니다. 수신자는 Slack, PagerDuty, 이메일 또는 범용 웹훅 인터페이스를 통한 사용자 지정 통합 등 많은 통합 중 하나일 수 있습니다.

수신자에게 보내는 알림은 템플릿으로 구성됩니다. Alertmanager에는 [기본 템플릿](https://github.com/prometheus/alertmanager/blob/main/template/default.tmpl)이 함께 제공되지만 사용자 지정할 수도 있습니다. 혼동을 피하기 위해, Alertmanager 템플릿은 [Prometheus의 템플릿](https://prometheus.io/docs/visualization/template_reference/)과 다르다는 점을 유념해야 합니다. Prometheus 템플릿에는 경보 규칙의 레이블/어노테이션 템플릿도 포함됩니다.

Alertmanager의 알림 템플릿은 [Go 템플릿](http://golang.org/pkg/text/template) 시스템을 기반으로 합니다. 일부 필드는 텍스트로, 다른 필드는 HTML로 평가되며 이는 이스케이프에 영향을 준다는 점에 유의하세요.

# 데이터 구조

## Data

`Data`는 알림 템플릿과 웹훅 푸시에 전달되는 구조입니다.

| 이름          | 타입     | 참고    |
| ------------- | ------------- | -------- |
| Receiver | string | 알림을 보낼 수신자의 이름(slack, email 등)을 정의합니다. |
| Status | string | 경보가 하나라도 발생 중이면 firing으로, 그렇지 않으면 resolved로 정의됩니다. |
| Alerts | [Alert](#alert) | 이 그룹에 있는 모든 경보 객체의 목록입니다([아래 참고](#alert)). |
| GroupLabels | [KV](#kv) | 이 경보들을 그룹화한 레이블입니다. |
| CommonLabels | [KV](#kv) | 모든 경보에 공통인 레이블입니다. |
| CommonAnnotations | [KV](#kv) | 모든 경보에 공통인 어노테이션의 집합입니다. 경보에 대한 더 긴 추가 정보 문자열에 사용됩니다. |
| RouteLabels | [KV](#kv) | 이 경보 그룹에 붙은 라우트 [`labels`](configuration.md#route)입니다. 보통 아래의 `routeLabels` 함수로 접근합니다. |
| ExternalURL | string | 알림을 보낸 Alertmanager로 돌아가는 링크입니다. |

`Alerts` 타입은 경보를 필터링하는 함수를 노출합니다.

- `Alerts.Firing`은 이 그룹에서 현재 발생 중인 경보 객체의 목록을 반환합니다.
- `Alerts.Resolved`는 이 그룹에서 해결된 경보 객체의 목록을 반환합니다.

## Alert

`Alert`는 알림 템플릿에 사용할 경보 하나를 담습니다.

| 이름          | 타입     | 참고    |
| ------------- | ------------- | -------- |
| Status | string | 경보가 해결되었는지 현재 발생 중인지를 정의합니다. |
| Labels | [KV](#kv) | 경보에 붙일 레이블의 집합입니다. |
| Annotations | [KV](#kv) | 경보의 어노테이션 집합입니다. |
| StartsAt | time.Time | 경보가 발생하기 시작한 시간입니다. 생략하면 Alertmanager가 현재 시간을 할당합니다. |
| EndsAt | time.Time | 경보의 종료 시간을 알고 있는 경우에만 설정됩니다. 그렇지 않으면 마지막 경보를 받은 시간으로부터 설정 가능한 타임아웃 기간으로 설정됩니다. |
| GeneratorURL | string | 이 경보의 원인이 된 엔터티를 식별하는 링크입니다. |
| Fingerprint | string | 경보를 식별하는 데 사용할 수 있는 핑거프린트입니다. |

## KV

`KV`는 레이블과 어노테이션을 나타내는 데 사용하는 키/값 문자열 쌍의 집합입니다.

```
type KV map[string]string
```

어노테이션 두 개가 들어 있는 어노테이션 예제:

```
{
  summary: "alert summary",
  description: "alert description",
}
```

KV로 저장된 데이터(레이블과 어노테이션)에 직접 접근하는 것 외에도, LabelSet을 정렬하고 제거하고 보기 위한 메서드가 있습니다.

### KV 메서드
| 이름          | 인수     | 반환값  | 참고    |
| ------------- | ------------- | -------- | -------- |
| SortedPairs | - | Pairs(키/값 문자열 쌍의 목록) | 정렬된 키/값 쌍의 목록을 반환합니다. |
| Remove | []string | KV | 주어진 키를 제외한 키/값 맵의 사본을 반환합니다. |
| Names | - | []string | LabelSet에 있는 레이블 이름을 반환합니다. |
| Values | - | []string | LabelSet에 있는 값의 목록을 반환합니다. |

`Remove`는 문자열 슬라이스를 받습니다. 템플릿에서 리터럴 키를 제거하려면 `stringSlice` 함수를 사용합니다.

```
{{ .Annotations.Remove (stringSlice "summary" "description" "runbook_url") }}
```

# 함수

Go 템플릿이 제공하는 [기본 함수](http://golang.org/pkg/text/template/#hdr-Functions)도 있다는 점에 유의하세요.

## 문자열

| 이름 | 인수 | 설명 |
| ---------------- | -------------------------- | ----------- |
| append | slice []any, args ...any | 제공된 슬라이스에 제공된 인수를 덧붙인 새 슬라이스를 반환합니다. |
| base64decode | text string | [base64.URLEncoding.DecodeString](https://pkg.go.dev/encoding/base64#Encoding.DecodeString). URL 안전 base64로 인코딩된 문자열을 디코딩하고, 오류가 발생했다면 오류도 반환합니다. |
| base64encode | text string | [base64.URLEncoding.EncodeToString](https://pkg.go.dev/encoding/base64#Encoding.EncodeToString). 문자열의 URL 안전 base64 인코딩을 반환합니다. 예를 들어 쿼리 매개변수에 사용합니다. |
| date | string, time.Time | 지정된 형식으로 시간의 텍스트 표현을 반환합니다. 형식에 대한 문서는 [pkg.go.dev/time](https://pkg.go.dev/time#pkg-constants)을 참고하세요. |
| dict | values ...any | 가변 인수로 받은 키-값 쌍 목록으로 구성한 string에서 any로의 맵을 반환합니다. 인수의 개수는 짝수여야 하고 키는 문자열이어야 합니다. |
| humanizeDuration | number or string | 기간을 나타내는 사람이 읽을 수 있는 문자열을 반환하고, 오류가 발생했다면 오류도 반환합니다. |
| join | sep string, v any | `sep`를 사용해 슬라이스나 배열의 요소를 결합합니다. 슬라이스나 배열은 `string`, `int`, `any`를 포함한 어떤 요소 타입이든 가질 수 있으며, 각 요소는 기본 문자열 표현을 사용해 텍스트로 변환됩니다. 두 번째 인수가 슬라이스나 배열이 아니면 오류를 반환합니다. 템플릿 파이프라인을 지원하기 위해 인수 순서가 `strings.Join`과 반대입니다. |
| list | ...any | 전달된 인수를 인터페이스의 슬라이스로 반환합니다. |
| match | pattern, string | [Regexp.MatchString](https://golang.org/pkg/regexp/#MatchString). Regexp를 사용해 문자열을 매칭합니다. |
| now |  | [time.Now](https://pkg.go.dev/time#Now). 현재 로컬 시간을 반환합니다. |
| reReplaceAll | pattern, replacement, text | [Regexp.ReplaceAllString](http://golang.org/pkg/regexp/#Regexp.ReplaceAllString) Regexp 치환이며 양끝이 고정되지 않습니다. |
| routeLabels | name string | 이 경보 그룹에 대해 지정한 이름의 라우트 [레이블](configuration.md#route) 값을 반환하며, 설정되지 않았으면 ""를 반환합니다. |
| safeHtml | text string | [html/template.HTML](https://golang.org/pkg/html/template/#HTML). 문자열을 자동 이스케이프가 필요 없는 HTML로 표시합니다. |
| safeUrl | text string | [html/template.URL](https://golang.org/pkg/html/template/#URL). 문자열을 자동 이스케이프가 필요 없는 URL로 표시합니다. |
| since | time.Time | [time.Since](https://pkg.go.dev/time#Since). 제공된 시간부터 현재 시스템 시간까지 경과한 기간을 반환합니다. |
| stringSlice | ...string | 전달된 문자열을 문자열 슬라이스로 반환합니다. |
| title | string | [strings.Title](http://golang.org/pkg/strings/#Title). 각 단어의 첫 문자를 대문자로 바꿉니다. |
| toJson | any | [json.Marshal](https://pkg.go.dev/encoding/json#Marshal). 값의 JSON 인코딩을 반환합니다. |
| toLower | string | [strings.ToLower](http://golang.org/pkg/strings/#ToLower). 모든 문자를 소문자로 변환합니다. |
| toUpper | string | [strings.ToUpper](http://golang.org/pkg/strings/#ToUpper). 모든 문자를 대문자로 변환합니다. |
| trimSpace | string | [strings.TrimSpace](https://pkg.go.dev/strings#TrimSpace). 앞뒤 공백을 제거합니다. |
| tz | string, time.Time | 해당 시간대의 시간을 반환합니다. 예: Europe/Paris. |
| urlUnescape | text string | [url.QueryUnescape](https://pkg.go.dev/net/url#QueryUnescape). % 인코딩된 URL의 이스케이프를 해제합니다. |
