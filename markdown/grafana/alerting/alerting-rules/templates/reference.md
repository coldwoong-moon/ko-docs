<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/reference/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 어노테이션 및 레이블 템플릿 레퍼런스

경보 규칙의 어노테이션과 레이블은 일반 텍스트로 정의할 수 있습니다. 하지만 템플릿을 정의하여 경보 규칙 쿼리의 동적 데이터로 값을 사용자 지정할 수도 있습니다.

예를 들어 `summary` 어노테이션을 템플릿으로 만들어 쿼리 값의 정보를 포함하면 대응자에게 관련 경보 컨텍스트를 제공할 수 있습니다. 다양한 사용 사례는 [어노테이션과 레이블을 템플릿으로 만들기](index.md)를 참고하세요.

템플릿에서 변수는 쿼리의 동적 값을 나타내고 함수는 이 데이터를 변환하거나 형식을 지정하는 작업을 수행합니다.

## 변수

변수는 템플릿에서 표시하거나 접근할 수 있는 경보 규칙 쿼리의 동적 값을 나타냅니다.

`$`와 `.` 기호는 변수와 그 프로퍼티를 참조하는 데 사용됩니다. 경보 규칙 정의에서 `$` 기호 뒤에 변수 이름을 써서 변수를 직접 참조할 수 있습니다. 마찬가지로 경보 규칙 템플릿에서 점(`.`) 표기법을 사용하여 변수의 프로퍼티에 접근할 수 있습니다.

```
{{ $values.A.Value }}
```

템플릿은 **Go 템플릿 시스템**을 기반으로 합니다. 추가 정보는 [템플릿 언어](language.md)를 참고하세요.

어노테이션과 레이블을 템플릿으로 만들 때 다음 변수를 사용할 수 있습니다.

| 변수 | 설명 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [$labels](#labels) | 쿼리의 모든 레이블을 포함하며, 쿼리 레이블만 포함합니다. |
| [$values](#values) | Ref ID로 인덱싱된 모든 인스턴트 쿼리와 표현식의 레이블과 부동 소수점 값을 포함합니다. |
| [$value](#value) | 경보 규칙에 있는 모든 인스턴트 쿼리, threshold, reduce 및 math 표현식, 클래식 조건의 레이블과 값을 포함하는 문자열입니다. 단일 데이터 소스를 사용하는 경우 쿼리의 값을 반환합니다. 일반적으로 [$values](#values)를 사용하는 것을 권장합니다. |

### $labels

`$labels` 변수는 쿼리의 모든 레이블을 포함합니다. [사용자 설정 레이블과 예약된 레이블](../../fundamentals/alert-rules/annotation-label.md#label-types)은 제외하고 쿼리 레이블만 포함합니다.

[그림: 쿼리의 레이블과 값을 표시하는 경보 규칙.](https://grafana.com/media/docs/alerting/query-labels-and-values.png)

예를 들어 모든 서버의 CPU 사용량을 반환하는 쿼리와, 최근 5분 동안 서버 중 하나라도 CPU 사용량이 80%를 초과하면 발생하는 경보 규칙이 있다고 가정해 보겠습니다. 어떤 서버의 CPU 사용량이 높은지 알려 주는 summary 어노테이션을 경보에 추가하려고 합니다. `$labels` 변수를 사용하면 다음과 같이 사람이 읽을 수 있는 문장을 출력하는 템플릿을 작성할 수 있습니다.

```
CPU usage for {{ $labels.instance }} has exceeded 80% for the last 5 minutes
```

이 템플릿의 결과는 다음과 같습니다.

```
CPU usage for server1 has exceeded 80% for the last 5 minutes
```

> 클래식 조건을 사용하는 경우 `$labels`에는 쿼리의 레이블이 포함되지 않습니다. 클래식 조건은 단일 차원 동작(경보 규칙당 최대 하나의 경보)을 강제하기 위해 이러한 레이블을 버립니다. 템플릿에서 쿼리의 레이블을 사용하려면 [여기](examples.md#print-all-labels-from-a-classic-condition)의 예제를 사용하세요.

### $values

`$values` 변수는 Ref ID(예: `A`, `B`, `C` 등)로 인덱싱된 모든 인스턴트 쿼리와 표현식의 레이블과 부동 소수점 값을 포함하는 테이블입니다. 범위 쿼리는 수백 또는 수천 개의 행을 반환할 수 있으므로 그 결과는 포함하지 않습니다.

`$values.A` 같은 각 Ref ID에는 다음 프로퍼티가 있습니다.

| 프로퍼티 | 유형 | 설명 |
| -------- | --------------- | ----------------------------------------------------------- |
| `Value` | Float | 인스턴트 쿼리나 표현식이 반환한 값입니다. |
| `Labels` | 키/값 쌍 | 인스턴트 쿼리나 표현식과 연결된 레이블입니다. |

특정 쿼리나 표현식의 레이블을 출력하려면 해당 Ref ID와 `Labels` 프로퍼티를 사용합니다.

```
{{ $values.A.Labels.instance }}
```

`$values`는 경보 이름이 아니라 Ref ID(`A`, `B`, `C`)로 인덱싱됩니다.

대부분의 경보 메시지에는 대신 [`$labels`](#labels)를 사용하세요. `$labels`에는 경보 인스턴스의 쿼리 레이블이 포함되므로 Ref ID가 필요하지 않습니다.

```
{{ $labels.instance }}
```

다음은 Ref ID가 `A`인 인스턴트 쿼리의 값을 출력하도록 바꾼 앞의 예입니다.

```
{{ $values.A.Value }} CPU usage for {{ $labels.instance }} over the last 5 minutes.
```

경보에 레이블 `instance=server1`이 있고 쿼리가 `81.2345`를 반환하면 템플릿은 다음과 같이 출력합니다.

```
81.2345 CPU usage for instance1 over the last 5 minutes.
```

Ref ID `A`의 쿼리가 인스턴트 쿼리가 아니라 범위 쿼리이면 Ref ID가 `B`인 reduce 표현식을 추가하고 `$values.A.Value`를 `$values.B.Value`로 바꿉니다.

```
{{ $values.B.Value }} CPU usage for {{ $labels.instance }} over the last 5 minutes.
```

또는 `index()` 함수를 사용하여 쿼리 값을 가져올 수 있습니다.

```
{{ index $values "B" }} CPU usage for {{ index $labels "instance" }} over the last 5 minutes.
```

!!! note

    숫자로 시작하는 변수 이름(예: `1B`)은 [Go 템플릿에서 유효한 식별자](https://go.dev/ref/spec#Identifiers)가 아닙니다.

    키가 숫자로 시작하는 값이나 레이블에 접근하려면 `index` 함수를 사용합니다.

    ```
    {{ index $values "1B" }} CPU usage for {{ index $labels "1instance" }} over the last 5 minutes.
    ```

    `{{ $values.1B.Value }}`를 사용하는 것은 유효하지 않으며 템플릿 코드가 일반 텍스트로 렌더링됩니다.

#### $value

`$value` 변수는 경보 규칙에 있는 모든 인스턴트 쿼리, threshold, reduce 및 math 표현식, 클래식 조건의 레이블과 값을 포함하는 문자열입니다.

경보 규칙에서 단일 데이터 소스를 사용하면 `$value`는 쿼리 값을 직접 반환합니다.

다음 예제는 `$value` 변수를 출력합니다.

```
{{ $value }}: CPU usage has exceeded 80% for the last 5 minutes.
```

여러 데이터 소스를 사용하면 다음과 같이 표시됩니다.

```
[ var='A' labels={instance=instance1} value=81.234, , [ var='B' labels={instance=instance2} value=1 ] ]: CPU usage has exceeded 80% for the last 5 minutes.
```

하지만 단일 데이터 소스에서는 쿼리의 값만 표시됩니다.

```
81.234: CPU usage has exceeded 80% for the last 5 minutes.
```

대신 `$value`와 같은 정보를 포함하지만 더 사용하기 쉬운 테이블 형식으로 구조화된 [$values](#values)를 사용하는 것을 권장합니다.

## 함수

함수는 템플릿에서 데이터를 변환하거나 형식을 지정하는 것 같은 작업을 수행할 수 있습니다.

`index`, `and`, `printf`, `len`을 비롯하여 [Go 템플릿 언어가 제공하는 함수](language.md#functions)도 사용할 수 있습니다.

또한 어노테이션과 레이블을 템플릿으로 만들 때 다음 함수도 사용할 수 있습니다.

**숫자**

| 이름 | 인수 | 반환값 | 설명 |
| ----------------------------------------- | ---------------- | ------- | ------------------------------------------------------------ |
| [humanize](#humanize) | 숫자 또는 문자열 | 문자열 | 십진수를 읽기 쉽게 만듭니다. |
| [humanize1024](#humanize1024) | 숫자 또는 문자열 | 문자열 | `humanize`와 같지만 1000이 아니라 1024를 밑으로 사용합니다. |
| [humanizeDuration](#humanizeduration) | 숫자 또는 문자열 | 문자열 | 초 단위 기간을 읽기 쉽게 만듭니다. |
| [humanizePercentage](#humanizepercentage) | 숫자 또는 문자열 | 문자열 | 비율 값을 읽기 쉬운 백분율로 만듭니다. |
| [humanizeTimestamp](#humanizetimestamp) | 숫자 또는 문자열 | 문자열 | Unix 타임스탬프를 읽기 쉽게 만듭니다. |
| [toTime](#totime) | 숫자 또는 문자열 | 시간 | 초 단위 Unix 타임스탬프를 시간으로 변환합니다. |

**문자열**

| 이름 | 인수 | 반환값 | 설명 |
| ------------------------------- | -------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| [title](#title) | 문자열 | 문자열 | 각 단어의 첫 글자를 대문자로 만듭니다. |
| [toUpper](#toupper) | 문자열 | 문자열 | 모든 텍스트를 대문자로 반환합니다. |
| [toLower](#tolower) | 문자열 | 문자열 | 모든 텍스트를 소문자로 반환합니다. |
| [stripPort](#stripport) | 문자열 | 문자열 | 호스트만 반환합니다. |
| [match](#match) | 패턴, 텍스트 | 불리언 | 텍스트를 정규 표현식 패턴과 일치시킵니다. |
| [reReplaceAll](#rereplaceall) | 패턴, 대체 문자열, 텍스트 | 문자열 | 정규 표현식과 일치하는 텍스트를 바꿉니다. |
| [graphLink](#graphlink) | 표현식 | 문자열 | 주어진 표현식과 데이터 소스에 대한 `Explore`의 그래프 보기 경로를 반환합니다. |
| [tableLink](#tablelink) | 표현식 | 문자열 | 주어진 표현식과 데이터 소스에 대한 `Explore`의 표 보기 경로를 반환합니다. |
| [parseDuration](#parseduration) | 문자열 | 실수 | "1h" 같은 기간 문자열을 해당하는 초 수로 파싱합니다. |
| [stripDomain](#stripdomain) | 문자열 | 문자열 | FQDN의 도메인 부분을 제거한 결과를 반환합니다. |

**기타**

| 이름 | 인수 | 반환값 | 설명 |
| --------------------------- | ------------- | ---------------------- | -------------------------------------------------------------------------------- |
| [args](#args) | []interface{} | map[string]interface{} | 객체 목록을 arg0, arg1 등의 키가 있는 맵으로 변환합니다. |
| [safeHtml](#safehtml) | 문자열 | 문자열 | 문자열을 자동 이스케이프가 필요 없는 HTML로 표시합니다. |
| [externalURL](#externalurl) | 없음 | 문자열 | ini 파일에 설정된 Grafana 서버의 외부 URL을 반환합니다. |
| [pathPrefix](#pathprefix) | 없음 | 문자열 | ini 파일에 설정된 Grafana 서버의 경로를 반환합니다. |

이 함수들의 배경을 더 설명하자면, Grafana의 템플릿은 [Prometheus 템플릿 구현](https://prometheus.io/docs/prometheus/latest/configuration/template_reference/)을 기반으로 하므로 이러한 함수와 Prometheus와 유사한 템플릿을 사용하여 Grafana 안에서 경보 메시지의 형식을 지정할 수 있습니다.

#### humanize

`humanize` 함수는 십진수를 읽기 쉽게 만듭니다.

```
{{ humanize 1000.0 }}
```

```
1k
```

#### humanize1024

`humanize1024` 함수는 `humanize`와 비슷하게 동작하지만 1000이 아니라 1024를 밑으로 사용합니다.

```
{{ humanize1024 1024.0 }}
```

```
1ki
```

#### humanizeDuration

`humanizeDuration` 함수는 초 단위 기간을 읽기 쉽게 만듭니다.

```
{{ humanizeDuration 60.0 }}
```

```
1m 0s
```

#### humanizePercentage

`humanizePercentage` 함수는 0과 1 사이의 비율 값을 읽기 쉬운 백분율로 만듭니다.

```
{{ humanizePercentage 0.2 }}
```

```
20%
```

#### humanizeTimestamp

`humanizeTimestamp` 함수는 Unix 타임스탬프를 읽기 쉽게 만듭니다.

```
{{ humanizeTimestamp 1577836800.0 }}
```

```
2020-01-01 00:00:00 +0000 UTC
```

#### toTime

`toTime` 함수는 초 단위 Unix 타임스탬프를 시간으로 변환합니다.

```
{{ toTime 1727802106 }}
```

```
2024-10-01 17:01:46 +0000 UTC
```

#### title

`title` 함수는 각 단어의 첫 글자를 대문자로 만듭니다.

```
{{ title "hello, world!" }}
```

```
Hello, World!
```

#### toUpper

`toUpper` 함수는 모든 텍스트를 대문자로 반환합니다.

```
{{ toUpper "Hello, world!" }}
```

```
HELLO, WORLD!
```

#### toLower

`toLower` 함수는 모든 텍스트를 소문자로 반환합니다.

```
{{ toLower "Hello, world!" }}
```

```
hello, world!
```

#### stripPort

`stripPort`는 문자열을 호스트와 포트로 나눈 다음 호스트만 반환합니다.

```
{{ stripPort "example.com:8080" }}
```

```
example.com
```

#### match

`match` 함수는 텍스트를 정규 표현식 패턴과 일치시킵니다.

```
{{ match "a.*" "abc" }}
```

```
true
```

#### reReplaceAll

`reReplaceAll` 함수는 정규 표현식과 일치하는 텍스트를 바꿉니다.

```
{{ reReplaceAll "localhost:(.*)" "example.com:$1" "localhost:8080" }}
```

```
example.com:8080
```

#### graphLink

`graphLink` 함수는 주어진 표현식과 데이터 소스에 대한 [Explore](../../../visualizations/explore/index.md)의 그래프 보기 경로를 반환합니다.

```
{{ graphLink "{\"expr\": \"up\", \"datasource\": \"gdev-prometheus\"}" }}
```

```
/explore?left=["now-1h","now","gdev-prometheus",{"datasource":"gdev-prometheus","expr":"up","instant":false,"range":true}]
```

#### parseDuration

`parseDuration` 함수는 "1h" 같은 기간 문자열을 해당하는 초 수로 파싱합니다.

```
{{ parseDuration "1h" }}
```

```
3600
```

#### stripDomain

`stripDomain`은 포트는 그대로 두고 FQDN의 도메인 부분을 제거합니다.

```
{{ stripDomain "example.com:8080" }}
```

```
example:8080
```

#### tableLink

`tableLink` 함수는 주어진 표현식과 데이터 소스에 대한 [Explore](../../../visualizations/explore/index.md)의 표 보기 경로를 반환합니다.

```
{{ tableLink "{\"expr\": \"up\", \"datasource\": \"gdev-prometheus\"}" }}
```

```
/explore?left=["now-1h","now","gdev-prometheus",{"datasource":"gdev-prometheus","expr":"up","instant":true,"range":false}]
```

#### args

`args` 함수는 객체 목록을 arg0, arg1 등의 키가 있는 맵으로 변환합니다. 이는 템플릿에 여러 인수를 전달할 수 있게 하기 위한 것입니다.

```
{{define "x"}}{{.arg0}} {{.arg1}}{{end}}{{template "x" (args 1 "2")}}
```

```
1 2
```

#### safeHtml

`safeHtml` 함수는 문자열을 자동 이스케이프가 필요 없는 HTML로 표시합니다.

```
{{ safeHtml "<b>Text</b>"}}
```

```
<b>Text</b>
```

#### externalURL

`externalURL` 함수는 ini 파일에 설정된 Grafana 서버의 외부 URL을 반환합니다.

```
{{ externalURL }}
```

```
https://example.com/grafana
```

#### pathPrefix

`pathPrefix` 함수는 ini 파일에 설정된 Grafana 서버의 경로를 반환합니다.

```
{{ pathPrefix }}
```

```
/grafana
```

## 알림 템플릿과의 차이점

알림 템플릿과 경보 규칙 템플릿은 모두 Go 템플릿 시스템을 사용합니다. 하지만 [알림 템플릿에서 사용할 수 있는 함수와 변수](../../configure-notifications/template-notifications/reference.md)는 이 문서에서 설명하는 어노테이션 및 레이블 템플릿에 사용되는 것과 다릅니다.

어노테이션 및 레이블 템플릿은 개별 경보 인스턴스의 컨텍스트에서 동작하지만 알림 템플릿은 경보 그룹을 포함하는 알림에 적용됩니다.

예를 들어 알림 템플릿은 알림에 있는 모든 발생 중인 경보와 해결된 경보의 목록을 포함하는 `.Alerts` 변수를 제공합니다. 이 변수는 단일 경보 인스턴스의 컨텍스트 안에서 동작하는 경보 규칙 템플릿에서는 사용할 수 없습니다.

또한 알림 템플릿과 달리 레이블과 어노테이션의 템플릿은 재사용할 수 없습니다. 대신 레이블이나 어노테이션 필드 안에 각 템플릿을 인라인으로 작성하고 템플릿을 재사용하려는 곳마다 수동으로 복사해야 합니다.
