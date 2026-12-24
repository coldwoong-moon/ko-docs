<!-- 원문: https://prometheus.io/docs/visualization/consoles/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콘솔 템플릿

!!! caution

    Prometheus 3.0부터 콘솔 템플릿과 라이브러리는 더 이상 Prometheus와 함께 제공되지 않습니다. 콘솔 템플릿을 사용하려면 `--web.console.templates`와 `--web.console.libraries` 명령줄 플래그를 지정하여 자체 템플릿과 라이브러리를 제공해야 합니다. 이 문서 페이지는 역사적 참고와 콘솔 템플릿의 기능을 보여 주기 위해 유지됩니다. Prometheus 2.x 브랜치에서 참조되는 콘솔 라이브러리는 더 이상 유지 관리되지 않으며 알려진 보안 취약점(CVE)이 있을 수 있다는 점을 알아 두세요.

콘솔 템플릿을 사용하면 [Go 템플릿 언어](http://golang.org/pkg/text/template/)로 임의의 콘솔을 만들 수 있습니다. 콘솔은 Prometheus 서버에서 제공됩니다.

콘솔 템플릿은 소스 관리에서 쉽게 관리할 수 있는 템플릿을 만드는 가장 강력한 방법입니다. 다만 학습 곡선이 있으므로, 이런 방식의 모니터링이 처음인 사용자는 먼저 [Grafana](grafana.md)를 사용해 보는 것이 좋습니다.

## 시작하기

Prometheus에는 시작을 돕는 예제 콘솔 집합이 함께 제공됩니다. 실행 중인 Prometheus의 `/consoles/index.html.example`에서 찾을 수 있으며, Prometheus가 `job="node"` 레이블로 Node Exporter를 스크레이프하고 있으면 Node Exporter 콘솔을 표시합니다.

예제 콘솔은 5개 부분으로 이루어집니다.

1. 위쪽의 탐색 모음
1. 왼쪽의 메뉴
1. 아래쪽의 시간 컨트롤
1. 가운데의 주요 콘텐츠(보통 그래프)
1. 오른쪽의 표

탐색 모음은 다른 Prometheis<sup>[1](../introduction/faq.md#what-is-the-plural-of-prometheus)</sup>, 문서, 그 밖에 필요한 것 등 다른 시스템으로 가는 링크를 위한 것입니다. 메뉴는 같은 Prometheus 서버 안에서 탐색하기 위한 것이며, 정보를 연관 지어 보기 위해 다른 탭에서 콘솔을 빠르게 열 수 있어 매우 유용합니다. 둘 다 `console_libraries/menu.lib`에서 설정합니다.

시간 컨트롤을 사용하면 그래프의 기간과 범위를 바꿀 수 있습니다. 콘솔 URL은 공유할 수 있으며 다른 사람에게도 같은 그래프를 표시합니다.

주요 콘텐츠는 보통 그래프입니다. Prometheus에 데이터를 요청하고 [Rickshaw](https://shutterstock.github.io/rickshaw/)를 통해 렌더링하는 설정 가능한 JavaScript 그래프 라이브러리가 제공됩니다.

마지막으로 오른쪽의 표는 그래프보다 더 간결한 형태로 통계를 표시하는 데 사용할 수 있습니다.

## 예제 콘솔

다음은 기본적인 콘솔입니다. 오른쪽 표에 태스크 수, 그중 작동 중인 수, 평균 CPU 사용량, 평균 메모리 사용량을 표시합니다. 주요 콘텐츠에는 초당 쿼리 수 그래프가 있습니다.

```
{{template "head" .}}

{{template "prom_right_table_head"}}
<tr>
  <th>MyJob</th>
  <th>{{ template "prom_query_drilldown" (args "sum(up{job='myjob'})") }}
      / {{ template "prom_query_drilldown" (args "count(up{job='myjob'})") }}
  </th>
</tr>
<tr>
  <td>CPU</td>
  <td>{{ template "prom_query_drilldown" (args
      "avg by(job)(rate(process_cpu_seconds_total{job='myjob'}[5m]))"
      "s/s" "humanizeNoSmallPrefix") }}
  </td>
</tr>
<tr>
  <td>Memory</td>
  <td>{{ template "prom_query_drilldown" (args
       "avg by(job)(process_resident_memory_bytes{job='myjob'})"
       "B" "humanize1024") }}
  </td>
</tr>
{{template "prom_right_table_tail"}}


{{template "prom_content_head" .}}
<h1>MyJob</h1>

<h3>Queries</h3>
<div id="queryGraph"></div>
<script>
new PromConsole.Graph({
  node: document.querySelector("#queryGraph"),
  expr: "sum(rate(http_query_count{job='myjob'}[5m]))",
  name: "Queries",
  yAxisFormatter: PromConsole.NumberFormatter.humanizeNoSmallPrefix,
  yHoverFormatter: PromConsole.NumberFormatter.humanizeNoSmallPrefix,
  yUnits: "/s",
  yTitle: "Queries"
})
</script>

{{template "prom_content_tail" .}}

{{template "tail"}}
```

`prom_right_table_head`와 `prom_right_table_tail` 템플릿에는 오른쪽 표가 들어 있습니다. 이는 선택 사항입니다.

`prom_query_drilldown`은 전달받은 표현식을 평가하고 형식화하며 [표현식 브라우저](browser.md)의 해당 표현식으로 링크하는 템플릿입니다. 첫 번째 인수는 표현식입니다. 두 번째 인수는 사용할 단위입니다. 세 번째 인수는 출력 형식을 지정하는 방법입니다. 첫 번째 인수만 필수입니다.

`prom_query_drilldown`의 세 번째 인수로 유효한 출력 형식은 다음과 같습니다.

* 지정하지 않음: 기본 Go 표시 출력입니다.
* `humanize`: [미터법 접두사](http://en.wikipedia.org/wiki/Metric_prefix)를 사용해 결과를 표시합니다.
* `humanizeNoSmallPrefix`: 절댓값이 1보다 크면 [미터법 접두사](http://en.wikipedia.org/wiki/Metric_prefix)를 사용해 결과를 표시합니다. 절댓값이 1보다 작으면 유효 숫자 3자리를 표시합니다. 이는 `humanize`에서 나올 수 있는 초당 밀리쿼리 같은 단위를 피하는 데 유용합니다.
* `humanize1024`: 1000 대신 1024를 밑으로 사용해 읽기 쉽게 변환한 결과를 표시합니다. 이는 보통 두 번째 인수로 `B`를 사용해 `KiB`와 `MiB` 같은 단위를 만드는 데 사용합니다.
* `printf.3g`: 유효 숫자 3자리를 표시합니다.

사용자 지정 형식을 정의할 수 있습니다. 예제는 [prom.lib](https://github.com/prometheus/prometheus/blob/release-2.55/console_libraries/prom.lib)를 참고하세요.

## 그래프 라이브러리

그래프 라이브러리는 다음과 같이 호출합니다.

```
<div id="queryGraph"></div>
<script>
new PromConsole.Graph({
  node: document.querySelector("#queryGraph"),
  expr: "sum(rate(http_query_count{job='myjob'}[5m]))"
})
</script>
```

`head` 템플릿은 필요한 JavaScript와 CSS를 로드합니다.

그래프 라이브러리의 매개변수는 다음과 같습니다.

| 이름          | 설명
| ------------- | -------------
| expr          | 필수. 그래프로 그릴 표현식입니다. 목록일 수 있습니다.
| node          | 필수. 렌더링할 DOM 노드입니다.
| duration      | 선택 사항. 그래프의 기간입니다. 기본값은 1시간입니다.
| endTime       | 선택 사항. 그래프가 끝나는 Unix 시간입니다. 기본값은 현재입니다.
| width         | 선택 사항. 제목을 제외한 그래프의 너비입니다. 기본적으로 자동 감지됩니다.
| height        | 선택 사항. 제목과 범례를 제외한 그래프의 높이입니다. 기본값은 200픽셀입니다.
| min           | 선택 사항. x축의 최솟값입니다. 기본값은 가장 작은 데이터 값입니다.
| max           | 선택 사항. y축의 최댓값입니다. 기본값은 가장 큰 데이터 값입니다.
| renderer      | 선택 사항. 그래프의 유형입니다. 옵션은 `line`과 `area`(누적 그래프)입니다. 기본값은 `line`입니다.
| name          | 선택 사항. 범례와 호버 세부 정보에 표시되는 플롯의 제목입니다. 문자열을 전달하면 `[[ label ]]`이 레이블 값으로 대체됩니다. 함수를 전달하면 레이블의 맵이 전달되며 이름을 문자열로 반환해야 합니다. 목록일 수 있습니다.
| xTitle        | 선택 사항. x축의 제목입니다. 기본값은 `Time`입니다.
| yUnits        | 선택 사항. y축의 단위입니다. 기본값은 비어 있습니다.
| yTitle        | 선택 사항. y축의 제목입니다. 기본값은 비어 있습니다.
| yAxisFormatter | 선택 사항. y축의 숫자 형식 지정자입니다. 기본값은 `PromConsole.NumberFormatter.humanize`입니다.
| yHoverFormatter | 선택 사항. 호버 세부 정보의 숫자 형식 지정자입니다. 기본값은 `PromConsole.NumberFormatter.humanizeExact`입니다.
| colorScheme   | 선택 사항. 플롯에 사용할 색 구성표입니다. 16진 색상 코드의 목록이거나 Rickshaw가 지원하는 [색 구성표 이름](https://github.com/shutterstock/rickshaw/blob/master/src/js/Rickshaw.Fixtures.Color.js) 중 하나일 수 있습니다. 기본값은 `'colorwheel'`입니다.

`expr`과 `name`이 모두 목록이면 길이가 같아야 합니다. 이름은 해당 표현식의 플롯에 적용됩니다.

`yAxisFormatter`와 `yHoverFormatter`에 유효한 옵션은 다음과 같습니다.

* `PromConsole.NumberFormatter.humanize`: [미터법 접두사](http://en.wikipedia.org/wiki/Metric_prefix)를 사용해 형식화합니다.
* `PromConsole.NumberFormatter.humanizeNoSmallPrefix`: 절댓값이 1보다 크면 [미터법 접두사](http://en.wikipedia.org/wiki/Metric_prefix)를 사용해 형식화합니다. 절댓값이 1보다 작으면 유효 숫자 3자리로 형식화합니다. 이는 `PromConsole.NumberFormatter.humanize`에서 나올 수 있는 초당 밀리쿼리 같은 단위를 피하는 데 유용합니다.
* `PromConsole.NumberFormatter.humanize1024`: 1000 대신 1024를 밑으로 사용해 읽기 쉽게 변환한 결과를 형식화합니다.
