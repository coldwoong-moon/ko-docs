<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/news/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 뉴스

뉴스 시각화는 RSS 피드를 표시합니다. 기본적으로 Grafana Labs 블로그의 글을 표시하지만, 다른 RSS 피드 URL을 입력하여 변경할 수 있습니다.

[그림: 최신 Grafana 뉴스 피드를 보여 주는 뉴스 시각화](https://grafana.com/static/img/docs/news/news-visualization.png)

!!! note

    8.5 버전에서 Grafana 뉴스 시각화의 "Use Proxy" 옵션이 중단되었습니다. 그 결과 (적절한 [CORS 헤더](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)를 사용하여) Grafana 프런트엔드가 요청할 수 있도록 설정되지 않은 RSS 피드는 로드되지 않을 수 있습니다.

뉴스 시각화를 사용하여 사용자에게 정기적인 뉴스와 업데이트를 제공할 수 있습니다.

[Grafana Play: 뉴스 패널](https://play.grafana.org/d/cdodkwspaaa68b/)

## 뉴스 피드 새로 고침하기

뉴스 시각화에는 자체 새로 고침 간격이 없습니다.
대시보드가 처음 로드될 때와 대시보드가 새로 고쳐질 때마다 피드를 요청합니다.

글을 업데이트하려면 다음 중 하나를 수행합니다.

- **대시보드를 직접 새로 고침:** **Refresh dashboard** 아이콘을 클릭합니다.
- **자동 새로 고침 간격 설정:** **Refresh dashboard** 아이콘 옆의 드롭다운을 클릭하고 간격을 선택합니다. 이 간격을 설정하는 방법에 대한 자세한 내용은 [대시보드 새로 고침](../../../dashboards/use-dashboards/index.md#refresh-dashboard)을 참고하세요.

새로 고침 간격은 전체 대시보드에 적용되므로 피드뿐만 아니라 다른 시각화에도 적합한 간격을 선택하세요.

## 뉴스 시각화 설정하기

[대시보드](../../../dashboards/build-dashboards/create-dashboard/index.md)를 만든 후 **News** 섹션의 **URL** 필드에 RSS의 URL을 입력합니다. 이 시각화 유형은 다른 쿼리를 받지 않으며, 이 시각화를 사용하여 RSS 피드 데이터를 필터링하거나 쿼리할 수는 없습니다.

RSS 피드를 로드하는 데 문제가 있으면 다른 서버에 피드를 다시 호스팅하거나 CORS 프록시를 사용해 볼 수 있습니다. CORS 프록시는 사용자를 대신하여 RSS 피드에 요청을 보내 CORS 제한을 우회할 수 있게 해 주는 도구입니다. CORS 프록시 사용에 대한 자세한 내용은 온라인에서 찾을 수 있습니다.

뉴스 시각화를 사용하여 RSS 피드를 표시할 수 없으면 커뮤니티 RSS/Atom 데이터 소스 플러그인 [RSS/Atom 데이터 소스](https://grafana.com/grafana/plugins/volkovlabs-rss-datasource/)를 Dynamic text 커뮤니티 패널 [Dynamic text](https://grafana.com/grafana/plugins/marcusolsson-dynamictext-panel/)와 함께 사용해 볼 수 있습니다. 이렇게 하면 RSS 피드를 다른 방식으로 표시할 수 있습니다.

## 지원되는 데이터 형식

뉴스 시각화는 RSS와 Atom 피드를 지원합니다.

## 설정 옵션

다음 절에서는 이 시각화의 패널 편집기 창에서 사용할 수 있는 설정 옵션을 설명합니다. 이러한 옵션은 가능한 한 Grafana에 나타나는 순서대로 나열되어 있습니다.

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 상단에 나타납니다. [정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 여부를 제어합니다. |
| Panel links | 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만들려면 [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가합니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

### News options

뉴스 시각화를 조정하려면 다음 옵션을 사용합니다.

- **URL** - RSS 또는 Atom 피드의 URL입니다. 필드를 비워 두면 Grafana Labs 블로그가 사용됩니다.
- **Show image** - 뉴스 소셜 이미지를 텍스트 내용 옆에 표시할지 여부를 제어합니다.
