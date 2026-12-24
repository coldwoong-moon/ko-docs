<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/template_reference/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 템플릿 레퍼런스

Prometheus는 경보의 어노테이션과 레이블, 그리고 제공되는 콘솔 페이지에서 템플릿을 지원합니다. 템플릿은 로컬 데이터베이스에 쿼리를 실행하고, 데이터를 순회하고, 조건문을 사용하고, 데이터를 포맷하는 등의 기능을 갖추고 있습니다. Prometheus 템플릿 언어는 [Go 템플릿](https://golang.org/pkg/text/template/) 시스템을 기반으로 합니다.

## 데이터 구조

시계열 데이터를 다루는 기본 데이터 구조는 샘플이며, 다음과 같이 정의됩니다.

```go
type sample struct {
  Labels map[string]string
  Value  interface{}
}
```

샘플의 메트릭 이름은 `Labels` 맵의 특수한 `__name__` 레이블에 인코딩됩니다.

`[]sample`은 샘플의 리스트를 의미합니다.

Go의 `interface{}`는 C의 void 포인터와 비슷합니다.

## 함수

Go 템플릿이 제공하는 [기본 함수](https://golang.org/pkg/text/template/#hdr-Functions) 외에도, Prometheus는 템플릿에서 쿼리 결과를 더 쉽게 처리하기 위한 함수를 제공합니다.

함수를 파이프라인에서 사용하면 파이프라인 값이 마지막 인수로 전달됩니다.

### 쿼리

| 이름 | 인수 | 반환 | 비고 |
| ------------- | ------------- | -------- | -------- |
| query | query string | []sample | 데이터베이스를 쿼리합니다. 범위 벡터 반환은 지원하지 않습니다. |
| first | []sample | sample | `index a 0`과 동등합니다. |
| label | label, sample | string | `index sample.Labels label`과 동등합니다. |
| value | sample | interface{} | `sample.Value`와 동등합니다. |
| sortByLabel | label, []samples | []sample | 주어진 레이블로 샘플을 정렬합니다. 안정 정렬입니다. |

`first`, `label`, `value`는 파이프라인에서 쿼리 결과를 쉽게 사용할 수 있게 하기 위한 것입니다.

### 숫자

| 이름                | 인수        | 반환 |  비고    |
|---------------------| -----------------| --------| --------- |
| humanize            | number or string | string  | [미터법 접두사](https://en.wikipedia.org/wiki/Metric_prefix)를 사용해 숫자를 더 읽기 쉬운 형식으로 변환합니다. |
| humanize1024        | number or string | string  | `humanize`와 같지만 1000이 아니라 1024를 밑으로 사용합니다. |
| humanizeDuration    | number or string | string  | 초 단위 기간을 더 읽기 쉬운 형식으로 변환합니다. |
| humanizePercentage  | number or string | string  | 비율 값을 100분율로 변환합니다. |
| humanizeTimestamp   | number or string | string         | 초 단위 Unix 타임스탬프를 더 읽기 쉬운 형식으로 변환합니다. |
| toTime              | number or string | *time.Time     | 초 단위 Unix 타임스탬프를 time.Time으로 변환합니다.            |
| toDuration          | number or string | *time.Duration | 초 단위 기간을 time.Duration으로 변환합니다. |
| now                 | none             | float64        | 템플릿 평가 시점의 초 단위 Unix 타임스탬프를 반환합니다. |

humanize 계열 함수는 사람이 읽기에 적절한 출력을 만들기 위한 것이며, Prometheus 버전 간에 같은 결과를 반환한다고 보장되지 않습니다.

### 문자열

| 이름 | 인수 | 반환 | 비고 |
| ------------- | ------------- | ------- | ----------- |
| title | string | string | [cases.Title](https://pkg.go.dev/golang.org/x/text/cases#Title), 각 단어의 첫 글자를 대문자로 만듭니다. |
| toUpper | string | string | [strings.ToUpper](https://golang.org/pkg/strings/#ToUpper), 모든 문자를 대문자로 변환합니다. |
| toLower | string | string | [strings.ToLower](https://golang.org/pkg/strings/#ToLower), 모든 문자를 소문자로 변환합니다. |
| stripPort | string | string | [net.SplitHostPort](https://pkg.go.dev/net#SplitHostPort), 문자열을 호스트와 포트로 나눈 다음 호스트만 반환합니다. |
| match | pattern, text | boolean | [regexp.MatchString](https://golang.org/pkg/regexp/#MatchString) 고정되지 않은 정규식 매치를 테스트합니다. |
| reReplaceAll | pattern, replacement, text | string | [Regexp.ReplaceAllString](https://golang.org/pkg/regexp/#Regexp.ReplaceAllString) 고정되지 않은 정규식 치환입니다. |
| graphLink | expr | string | 표현식에 대한 [표현식 브라우저](../../visualization/browser.md)의 그래프 뷰 경로를 반환합니다. |
| tableLink | expr | string | 표현식에 대한 [표현식 브라우저](../../visualization/browser.md)의 표("Table") 뷰 경로를 반환합니다. |
| parseDuration | string | float | "1h" 같은 기간 문자열을 파싱해 그것이 나타내는 초 수로 변환합니다. |
| stripDomain | string | string | FQDN의 도메인 부분을 제거합니다. 포트는 그대로 둡니다. |
| urlQueryEscape | string | string | [url.QueryEscape](https://pkg.go.dev/net/url#QueryEscape) URL 쿼리 안에 안전하게 넣을 수 있도록 문자열을 이스케이프합니다. |

### 기타

| 이름 | 인수 | 반환 | 비고 |
| ------------- | ------------- | ------- | ----------- |
| args | []interface{} | map[string]interface{} | 객체의 리스트를 arg0, arg1 등의 키를 가진 맵으로 변환합니다. 템플릿에 여러 인수를 전달할 수 있게 하기 위한 것입니다. |
| tmpl | string, []interface{} | nothing | 내장 `template`과 같지만 템플릿 이름으로 리터럴이 아닌 값을 허용합니다. 결과는 안전하다고 가정되며 자동으로 이스케이프되지 않습니다. 콘솔에서만 사용할 수 있습니다. |
| safeHtml | string | string | 문자열을 자동 이스케이프가 필요 없는 HTML로 표시합니다. |
| externalURL | _none_ | string | Prometheus에 외부에서 접근할 수 있는 외부 URL입니다. |
| pathPrefix | _none_ | string | 콘솔 템플릿에서 사용하기 위한 외부 URL [경로](https://pkg.go.dev/net/url#URL)입니다. |

## 템플릿 유형별 차이

각 템플릿 유형은 템플릿을 매개변수화하는 데 사용할 수 있는 서로 다른 정보를 제공하며, 그 밖에도 몇 가지 차이가 있습니다.

### 경보 필드 템플릿

`.Value`, `.Labels`, `.ExternalLabels`, `.ExternalURL`에는 각각 경보 값, 경보 레이블, 전역으로 설정된 외부 레이블, 외부 URL(`--web.external-url`로 설정)이 들어 있습니다. 편의를 위해 `$value`, `$labels`, `$externalLabels`, `$externalURL` 변수로도 노출됩니다.

### 콘솔 템플릿

콘솔은 `/consoles/`에 노출되며, `-web.console.templates` 플래그가 가리키는 디렉터리에서 가져옵니다.

콘솔 템플릿은 자동 이스케이프를 제공하는 [html/template](https://golang.org/pkg/html/template/)으로 렌더링됩니다. 자동 이스케이프를 우회하려면 `safe*` 함수를 사용하세요.

URL 매개변수는 `.Params`에서 맵으로 사용할 수 있습니다. 이름이 같은 여러 URL 매개변수에 접근할 수 있도록, `.RawParams`는 각 매개변수에 대한 리스트 값의 맵입니다. URL 경로는 `/consoles/` 접두사를 제외하고 `.Path`에서 사용할 수 있습니다. 전역으로 설정된 외부 레이블은 `.ExternalLabels`로 사용할 수 있습니다. 네 가지 모두에 대한 편의 변수 `$rawParams`, `$params`, `$path`, `$externalLabels`도 있습니다.

콘솔은 `-web.console.libraries` 플래그가 가리키는 디렉터리의 `*.lib` 파일에 있는, `{{define "templateName"}}...{{end}}`로 정의된 모든 템플릿에도 접근할 수 있습니다. 이는 공유 네임스페이스이므로 다른 사용자와 충돌하지 않도록 주의하세요. `prom`, `_prom`, `__`로 시작하는 템플릿 이름은 위에 나열된 함수와 마찬가지로 Prometheus가 사용하도록 예약되어 있습니다.
