<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/language/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 템플릿 언어

알림 템플릿과 경보 규칙 템플릿(예: 어노테이션과 레이블)은 모두 Go 템플릿 언어인 [text/template](https://pkg.go.dev/text/template)을 사용합니다.

두 유형의 템플릿은 `range`, `if`, `and`, `index`, `eq` 등 Go 템플릿 언어의 동일한 키워드, 함수, 비교 연산자를 사용할 수 있습니다.

그러나 알림과 경보 규칙은 서로 다른 컨텍스트에서 작동하므로, 일부 추가 변수와 함수는 알림 템플릿이나 경보 규칙 템플릿 중 하나에서만 사용할 수 있다는 점에 유의하세요. 다음을 참고하세요.

- [어노테이션 및 레이블 템플릿 레퍼런스](reference.md)
- [알림 템플릿 레퍼런스](../../configure-notifications/template-notifications/reference.md)

이 문서에서는 알림 템플릿과 경보 규칙 템플릿 모두에서 사용할 수 있는 Go 템플릿 언어의 함수와 연산자를 개괄적으로 설명합니다.

## 출력

어떤 값을 출력하려면 `{{`와 `}}`를 사용합니다. [변수](#variables)의 값, 변수의 필드, 함수의 결과 또는 점(dot)의 값을 출력할 수 있습니다.

```go
{{ $values }}
{{ $values.A.Value }}
{{ humanize 1000.0 }}
{{ .Alerts }}
```

## 점(Dot)

`text/template`에는 점(dot)이라고 하는 특별한 커서가 있으며 `.`으로 씁니다. 이 커서는 템플릿에서 사용되는 위치에 따라 값이 바뀌는 변수로 생각할 수 있습니다.

알림 템플릿의 시작 부분에서 점(`.`)은 [알림 데이터](../../configure-notifications/template-notifications/reference.md#notification-data)를 가리킵니다.

```go
{{ .Alerts }}
```

어노테이션과 레이블 템플릿에서 점(`.`)은 모든 경보 데이터로 초기화됩니다. 경보 레이블과 쿼리 값에 직접 접근하려면 대신 [`$labels`와 `$values` 변수](reference.md#variables)를 사용하는 것이 좋습니다.

!!! note

    점(`.`)은 [range](#range), [with](#with)에서 사용하거나 다른 템플릿에서 사용되는 [템플릿](#templates)을 작성할 때 다른 것을 가리킬 수 있습니다.

## If

템플릿에서 `if` 문을 사용할 수 있습니다. 예를 들어 변수가 비어 있을 때 `Variable empty`를 출력할 수 있습니다.

```go
{{ if $element }}
Element value: {{$element}}
{{ else }}
Element is empty
{{ end }}
```

## With

`with`는 `if` 문과 비슷하지만, `if`와 달리 점(`.`)이 `with`에 있는 표현식의 값을 가리키도록 업데이트합니다.

```go
{{ with $array }}
There are {{ len . }} item(s)
{{ else }}
There are no alerts
{{ end }}
```

## Range

`range`는 배열이나 맵을 반복하며, 점(`.`)은 배열의 현재 요소로 설정됩니다.

```go
{{ range $array }}
{{ .itemPropertyName }}
{{ end }}
```

선택적으로 `else`를 사용하여 빈 객체를 처리할 수 있습니다.

```go
{{ range $array }}
  {{ .itemPropertyName }}
{{ else }}
  Empty array
{{ end }}
```

range의 시작 부분에 인덱스와 값 변수를 정의하여 range 안에서 각 항목의 인덱스를 가져올 수도 있습니다.

```go
{{ $num_items := len $array }}
{{ range $index, $item := $array }}
This is item {{ $index }} out of {{ $num_items }}
{{ end }}
```

또한 `{{break}}`를 사용하여 남은 반복을 중지하거나 `{{continue}}`를 사용하여 현재 반복을 중지하고 다음 반복으로 넘어갈 수 있습니다.

## 함수

`text/template`에서 사용할 수 있는 전역 함수는 다음과 같습니다.

| 함수 | 설명 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `and` | 첫 번째 빈 인수나 마지막 인수를 반환하여 인수들의 불리언 AND를 반환합니다. |
| `call` | 함수여야 하는 첫 번째 인수를 나머지 인수를 매개변수로 하여 호출한 결과를 반환합니다. |
| `html` | 인수의 텍스트 표현을 HTML로 이스케이프한 값을 반환합니다. |
| `index` | 첫 번째 인수를 뒤따르는 인수로 인덱싱한 결과를 반환합니다. 예를 들어 `{{ index $labels "instance" }}`는 `$labels` 맵 변수의 `instance` 키를 반환합니다. |
| `slice` | 첫 번째 인수를 나머지 인수로 슬라이싱한 결과를 반환합니다. |
| `js` | 인수의 텍스트 표현을 JavaScript로 이스케이프한 값을 반환합니다. |
| `len` | 인수의 정수 길이를 반환합니다. 예: `{{ len $array }}` |
| `not` | 단일 인수의 불리언 부정을 반환합니다. |
| `or` | 첫 번째 비어 있지 않은 인수나 마지막 인수를 반환하여 인수들의 불리언 OR를 반환합니다. |
| `print` | fmt.Sprint의 별칭 |
| `printf` | fmt.Sprintf의 별칭 |
| `println` | fmt.Sprintln의 별칭 |
| `urlquery` | 인수의 텍스트 표현을 URL 쿼리에 포함하기에 적합한 형식으로 이스케이프한 값을 반환합니다 |

자세한 내용은 [`text/template`의 함수](https://pkg.go.dev/text/template#hdr-Functions)에 대한 공식 문서를 참고하세요.

## 비교 연산자

`text/template`에서는 불리언 비교 연산자도 사용할 수 있습니다.

| 함수 | 설명 |
| -------- | ----------------------------------------- |
| `eq` | arg1 == arg2의 불리언 참 여부를 반환합니다 |
| `ne` | arg1 != arg2의 불리언 참 여부를 반환합니다 |
| `lt` | arg1 < arg2의 불리언 참 여부를 반환합니다 |
| `le` | arg1 <= arg2의 불리언 참 여부를 반환합니다 |
| `gt` | arg1 > arg2의 불리언 참 여부를 반환합니다 |
| `ge` | arg1 >= arg2의 불리언 참 여부를 반환합니다 |

## 변수

`text/template`의 변수는 템플릿 안에서 만들어야 합니다. 예를 들어 점(`.`)의 현재 값으로 변수를 만들고 다음과 같이 문자열이나 다른 객체를 변수에 할당할 수 있습니다.

```go
{{ $variable := . }}
{{ $variable := "This is a test" }}
{{ $variable }}
```

이 템플릿은 다음을 출력합니다.

```
This is a test
```

## 템플릿

다른 템플릿에서 또는 같은 템플릿 안에서 실행할 수 있는 재사용 가능한 템플릿을 만들 수 있습니다.

`define`과 큰따옴표로 묶은 템플릿 이름을 사용하여 템플릿을 정의합니다.

```go
{{ define "print_labels" }}
{{ end }}
```

`__subject`, `__text_values_list`, `__text_alert_list`, `default.title`, `default.message` 같은 기본 템플릿을 포함하여 다른 템플릿과 같은 이름으로 템플릿을 정의해서는 안 됩니다. 기본 템플릿이나 다른 알림 템플릿에 있는 템플릿과 같은 이름으로 템플릿이 만들어진 경우 Grafana는 둘 중 어느 템플릿이든 사용할 수 있습니다. Grafana는 같은 이름의 템플릿이 두 개 이상 있어도 이를 막거나 오류 메시지를 표시하지 않습니다.

### 템플릿 실행하기

`template`, 큰따옴표로 묶은 템플릿 이름, 템플릿에 전달할 커서를 사용하여 정의된 템플릿을 실행할 수 있습니다.

```go
{{ template "print_labels" . }}
```

템플릿 안에서 점은 템플릿에 전달된 값을 가리킵니다.

예를 들어 템플릿에 발생 중인 경보 목록이 전달되면 점은 해당 발생 중인 경보 목록을 가리킵니다.

```go
{{ template "print_alerts" .Alerts }}
```

템플릿에 경보의 정렬된 레이블이 전달되면 점은 정렬된 레이블 목록을 가리킵니다.

```go
{{ template "print_labels" .SortedLabels }}
```

이는 재사용 가능한 템플릿을 작성할 때 유용합니다. 예를 들어 모든 경보를 출력하려면 다음과 같이 작성할 수 있습니다.

```go
{{ template "print_alerts" .Alerts }}
```

그런 다음 발생 중인 경보만 출력하려면 다음과 같이 작성할 수 있습니다.

```go
{{ template "print_alerts" .Alerts.Firing }}
```

`.Alerts`와 `.Alerts.Firing`이 모두 경보 목록이므로 이렇게 할 수 있습니다.

```go
{{ define "print_alerts" }}
{{ range . }}
{{ template "print_labels" .SortedLabels }}
{{ end }}
{{ end }}
```

!!! note

    알림 템플릿과 달리 레이블과 어노테이션에는 독립적이고 재사용 가능한 템플릿을 만들 수 없습니다. 경보 규칙 템플릿에서는 레이블이나 어노테이션 필드 안에 각 템플릿을 인라인으로 작성해야 합니다.

## 주석

`{{/*`와 `*/}}`로 주석을 추가할 수 있습니다.

```go
{{/* This is a comment */}}
```

줄바꿈이 추가되지 않게 하려면 다음을 사용합니다.

```go
{{- /* This is a comment with no leading or trailing line breaks */ -}}
```

## 들여쓰기

탭과 공백을 사용한 들여쓰기와 줄바꿈을 사용하여 템플릿을 더 읽기 쉽게 만들 수 있습니다.

```go
{{ range .Alerts }}
  {{ range .Labels.SortedPairs }}
    {{ .Name }} = {{ .Value }}
  {{ end }}
{{ end }}
```

그러나 템플릿의 들여쓰기는 텍스트에도 나타납니다.

### 공백과 줄바꿈 제거하기

text/template에서는 `{{-`와 `-}}`를 사용하여 앞뒤의 공백과 줄바꿈을 제거합니다.

예를 들어 템플릿을 더 읽기 쉽게 만들기 위해 들여쓰기와 줄바꿈을 사용하는 경우입니다.

```go
{{ range .Alerts }}
  {{ range .Labels.SortedPairs }}
    {{ .Name }} = {{ .Value }}
  {{ end }}
{{ end }}
```

들여쓰기와 줄바꿈이 텍스트에도 나타납니다.

```
    alertname = "Test"

    grafana_folder = "Test alerts"
```

각 range의 시작 부분에서 `}}`를 `-}}`로 변경하여 텍스트에서 들여쓰기와 줄바꿈을 제거할 수 있습니다.

```go
{{ range .Alerts -}}
  {{ range .Labels.SortedPairs -}}
    {{ .Name }} = {{ .Value }}
  {{ end }}
{{ end }}
```

이제 템플릿의 들여쓰기와 줄바꿈이 텍스트에 나타나지 않습니다.

```
alertname = "Test"
grafana_folder = "Test alerts"
```
