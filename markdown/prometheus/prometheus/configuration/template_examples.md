<!-- 원문: https://prometheus.io/docs/prometheus/latest/configuration/template_examples/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 템플릿 예제

Prometheus는 경보의 어노테이션과 레이블, 그리고 제공되는 콘솔 페이지에서 템플릿을 지원합니다. 템플릿은 로컬 데이터베이스에 쿼리를 실행하고, 데이터를 순회하고, 조건문을 사용하고, 데이터를 포맷하는 등의 기능을 갖추고 있습니다. Prometheus 템플릿 언어는 [Go 템플릿](https://golang.org/pkg/text/template/) 시스템을 기반으로 합니다.

## 간단한 경보 필드 템플릿

```yaml
alert: InstanceDown
expr: up == 0
for: 5m
labels:
  severity: page
annotations:
  summary: "Instance {{$labels.instance}} down"
  description: "{{$labels.instance}} of job {{$labels.job}} has been down for more than 5 minutes."
```

경보 필드 템플릿은 발생하는 각 경보에 대해 규칙이 반복될 때마다 실행되므로 쿼리와 템플릿을 가볍게 유지하세요. 경보에 더 복잡한 템플릿이 필요하다면 대신 콘솔로 링크하는 것이 좋습니다.

## 간단한 반복

다음은 인스턴스 목록과 각 인스턴스가 작동 중인지 여부를 표시합니다.

```
{{ range query "up" }}
  {{ .Labels.instance }} {{ .Value }}
{{ end }}
```

특수 변수 `.`에는 각 루프 반복의 현재 샘플 값이 들어 있습니다.

## 값 하나 표시하기

```
{{ with query "some_metric{instance='someinstance'}" }}
  {{ . | first | value | humanize }}
{{ end }}
```

Go와 Go의 템플릿 언어는 모두 강타입이므로, 실행 오류를 피하려면 샘플이 반환되었는지 확인해야 합니다. 예를 들어 스크레이프나 규칙 평가가 아직 실행되지 않았거나 호스트가 다운된 경우 이런 일이 생길 수 있습니다.

포함된 `prom_query_drilldown` 템플릿은 이를 처리하고, 결과 포맷과 [표현식 브라우저](../../visualization/browser.md) 링크도 지원합니다.

## 콘솔 URL 매개변수 사용하기

```
{{ with printf "node_memory_MemTotal{job='node',instance='%s'}" .Params.instance | query }}
  {{ . | first | value | humanize1024 }}B
{{ end }}
```

`console.html?instance=hostname`으로 접근하면 `.Params.instance`는 `hostname`으로 평가됩니다.

## 고급 반복

```html
<table>
{{ range printf "node_network_receive_bytes{job='node',instance='%s',device!='lo'}" .Params.instance | query | sortByLabel "device"}}
  <tr><th colspan=2>{{ .Labels.device }}</th></tr>
  <tr>
    <td>Received</td>
    <td>{{ with printf "rate(node_network_receive_bytes{job='node',instance='%s',device='%s'}[5m])" .Labels.instance .Labels.device | query }}{{ . | first | value | humanize }}B/s{{end}}</td>
  </tr>
  <tr>
    <td>Transmitted</td>
    <td>{{ with printf "rate(node_network_transmit_bytes{job='node',instance='%s',device='%s'}[5m])" .Labels.instance .Labels.device | query }}{{ . | first | value | humanize }}B/s{{end}}</td>
  </tr>{{ end }}
</table>
```

여기서는 모든 네트워크 장치를 순회하며 각각의 네트워크 트래픽을 표시합니다.

`range` 동작이 변수를 지정하지 않으므로, 루프 안에서는 `.`이 루프 변수가 되어 `.Params.instance`를 사용할 수 없습니다.

## 재사용할 수 있는 템플릿 정의하기

Prometheus는 재사용할 수 있는 템플릿 정의를 지원합니다. 이는 [콘솔 라이브러리](template_reference.md#console-templates) 지원과 결합하면 콘솔 간에 템플릿을 공유할 수 있어 특히 강력합니다.

```
{{/* Define the template */}}
{{define "myTemplate"}}
  do something
{{end}}

{{/* Use the template */}}
{{template "myTemplate"}}
```

템플릿은 인수 하나로 제한됩니다. 여러 인수를 묶으려면 `args` 함수를 사용할 수 있습니다.

```
{{define "myMultiArgTemplate"}}
  First argument: {{.arg0}}
  Second argument: {{.arg1}}
{{end}}
{{template "myMultiArgTemplate" (args 1 2)}}
```
