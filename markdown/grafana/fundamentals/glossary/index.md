<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/glossary/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 용어집

이 주제에서는 Grafana 문서와 커뮤니티에서 흔히 사용되는 단어와 약어를 나열합니다.

<table>
<tr>
    <td style="vertical-align: top">앱 플러그인(app plugin)</td>
    <td>
      패널 및 데이터 소스 플러그인 모음과 사용자 지정 페이지를 포함하여 사용 경험을 향상하는 추가 기능을 제공할 수 있게 해 주는 Grafana의 확장입니다. <i>데이터 소스 플러그인</i>, <i>패널 플러그인</i>, <i>플러그인</i>도 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">대시보드(dashboard)</td>
    <td>
      하나 이상의 행으로 구성되고 배열되어 관련 정보를 한눈에 보여 주는 하나 이상의 패널 모음입니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">데이터 소스(data source)</td>
    <td>
      데이터를 제공하는 파일, 데이터베이스 또는 서비스입니다. Grafana는 기본적으로 여러 데이터 소스를 지원하며, 플러그인으로 확장하여 더 많은 데이터 소스를 지원할 수 있습니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">데이터 소스 플러그인(data source plugin)</td>
    <td>
      추가 데이터 소스를 지원하도록 Grafana를 확장합니다. <i>데이터 소스</i>, <i>앱 플러그인</i>, <i>패널 플러그인</i>, <i>플러그인</i>도 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">예시(exemplar)</td>
    <td>
      예시(exemplar)는 메트릭으로 집계된 관측 중 하나의 상세한 예가 되는 데이터입니다. 관측된 값과 함께 선택적 타임스탬프와 임의의 레이블을 포함하며, 레이블은 보통 트레이스를 참조하는 데 사용됩니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">Explore</td>
    <td>
      Explore를 사용하면 쿼리를 작성하는 데 집중할 수 있습니다. 대시보드를 만들기 전에 기대하는 메트릭을 반환하도록 쿼리를 다듬을 수 있습니다. 자세한 내용은 <a href="https://grafana.com/docs/grafana/latest/explore">Explore</a> 주제를 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">대시보드 내보내기 또는 가져오기(export or import dashboard)</td>
    <td>
      Grafana에는 대시보드를 JSON이 담긴 파일로 내보내는 기능이 있습니다. 커뮤니티 구성원은 자신이 만든 대시보드를 <a href="https://grafana.com/grafana/dashboards">Grafana Dashboards 페이지</a>에 공유하기도 합니다. 이전에 내보냈거나 이 사이트에서 찾은 대시보드는 다른 사용자가 가져올 수 있습니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">익스포터(exporter)</td>
    <td>
      익스포터는 데이터 소스에서 나오는 데이터를 Prometheus가 처리할 수 있는 형식으로 변환합니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top"><code>gcx</code></td>
    <td>
      사용자가 Grafana의 REST API를 통해 인증하고, 여러 환경을 관리하고, 관리 작업을 수행할 수 있게 해 주는 명령줄 도구입니다. AI 에이전트와 호환됩니다.
</tr>
<tr>
    <td style="vertical-align: top">통합(Integration, Grafana Cloud)</td>
    <td>
      Grafana Cloud의 각 통합은 클라우드 에이전트를 사용하여 시각화를 위해 데이터 소스를 Grafana Cloud에 연결합니다. 참고: Prometheus는 '통합(integrations)'이라는 단어를 익스포터 없이 Prometheus 메트릭을 노출하는 소프트웨어를 가리키는 데 사용하며, 이는 여기에서 같은 단어를 사용하는 방식과 다릅니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">그래프(graph)</td>
    <td>
      데이터를 점, 선 또는 막대로 표시하는 흔히 쓰이는 시각화입니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top"><code>grafanactl</code></td>
    <td>
      사용자가 Grafana의 REST API를 통해 인증하고, 여러 환경을 관리하고, 관리 작업을 수행할 수 있게 해 주는 명령줄 도구입니다. 
</tr>
<tr>
    <td style="vertical-align: top">믹스인(mixin)</td>
    <td>
      믹스인은 Jsonnet으로 작성되어 하나의 번들로 패키징된 Grafana 대시보드와 Prometheus 규칙 및 경보 모음입니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">패널(panel)</td>
    <td>
      쿼리와 시각화로 구성되는 Grafana의 기본 구성 요소입니다. 대시보드 안에서 이동하고 크기를 조절할 수 있습니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">패널 플러그인(panel plugin)</td>
    <td>
      추가 시각화 옵션으로 Grafana를 확장합니다. <i>패널</i>, <i>플러그인</i>, <i>앱 플러그인</i>, <i>데이터 소스 플러그인</i>도 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">플러그인(plugin)</td>
    <td>
      사용 경험을 향상하는 추가 기능을 제공할 수 있게 해 주는 Grafana의 확장입니다. <i>앱 플러그인</i>, <i>데이터 소스 플러그인</i>, <i>패널 플러그인</i>도 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">쿼리(query)</td>
    <td>
      데이터 소스에 데이터를 요청하는 데 사용됩니다. 쿼리의 구조와 형식은 데이터 소스에 따라 다릅니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">시계열(time series)</td>
    <td>
      시간순으로 정렬된 일련의 측정값입니다. 시계열은 데이터 소스에 저장되며 쿼리 결과로 반환됩니다.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">트레이스(trace)</td>
    <td>
      분산 시스템을 거치는 요청의 관측된 실행 경로입니다. 자세한 내용은 <a href="https://opentracing.io/docs/overview/what-is-tracing/">What is Distributed Tracing?</a>을 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">변환(transformation)</td>
    <td>
      변환은 쿼리의 결과 집합을 시각화로 전달하기 전에 처리합니다. 자세한 내용은 <a href="https://grafana.com/docs/grafana/latest/panels/transformations">변환 개요</a> 주제를 참고하세요.
    </td>
</tr>
<tr>
    <td style="vertical-align: top">시각화(visualization)</td>
    <td>쿼리 결과를 그래픽으로 표현한 것입니다.</td>
</tr>
</table>
