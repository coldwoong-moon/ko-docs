<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 변수

변수는 대시보드 쿼리, 패널 제목, 링크, 그 밖의 대시보드 요소에서 사용할 수 있는 값의 자리표시자입니다.
변수의 값을 변경하면 Grafana는 해당 변수를 사용하는 모든 대시보드 요소를 업데이트합니다.

변수는 대시보드 위쪽에 드롭다운 목록으로, 경우에 따라 텍스트 필드로 표시됩니다.
이러한 제어를 사용하면 보는 사람이 대시보드를 편집하지 않고도 대시보드에 표시되는 내용을 변경할 수 있습니다.

예를 들어 여러 서버를 모니터링해야 한다면 서버마다 대시보드를 만들 *수도* 있습니다.
또는 대시보드 하나를 만들고, 변수 선택기로 서버를 변경할 수 있는 다음과 같은 변수가 있는 패널을 사용할 수 있습니다.

[그림: 변수 드롭다운이 열려 있고 두 개의 값이 선택됨](https://grafana.com/media/docs/grafana/dashboards/screenshot-selected-variables-v12.png)

변수를 사용하면 다양한 상황에 맞춰 바뀌는 대화형 대시보드를 만들 수 있습니다.
서버, 애플리케이션, 지역, 센서 이름 같은 값을 하드코딩하는 대신 변수를 한 번 정의하고 대시보드 전체에서 재사용할 수 있습니다.

변수를 사용하면 대시보드를 단일 소스로 관리할 수도 있습니다.
동일한 데이터 소스나 서버가 여러 개 있으면 대시보드 하나를 만들고 변수를 사용하여 보는 대상을 변경할 수 있습니다.
이렇게 하면 대시보드 중복과 유지 관리가 줄어듭니다.

변수는 다음에서 사용할 수 있습니다.

- 데이터 소스 쿼리
- [패널 반복 옵션](../../panels-visualizations/configure-panel-options/index.md#configure-repeating-panels)
- [대시보드 및 패널 링크](../build-dashboards/manage-dashboard-links/index.md)
- 제목
- 설명
- **Min**, **Max**, **Unit**, 임계값 같은 [일부 패널 옵션](#variables-in-panel-options)
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)

변수를 사용할 때는 일반적으로 다음과 같이 합니다.

1. 보는 사람이 제어하게 하려는 값에 맞는 변수 유형을 선택합니다.
1. 대시보드에 변수를 추가합니다.
1. 쿼리, 제목, 링크, 패널 옵션, 그 밖의 대시보드 필드에서 변수를 사용합니다.
1. 대시보드가 커지면 변수의 순서, 종속성, URL 동작을 관리합니다.

변수 설정을 보려면 대시보드 모드 드롭다운 목록에서 **Editing**을 선택하고, 도구 모음에서 **Dashboard options** 아이콘을 클릭하고, **Variables** 섹션을 펼칩니다.

[Grafana Play: 템플릿 - 대화형 대시보드](https://play.grafana.org/goto/B9Xog68Hg?orgId=1)

## 직접 만드는 변수와 내장 변수

Grafana는 크게 두 종류의 변수를 지원합니다.

- **사용자 정의 변수**: 직접 정의하고 설정하는 변수입니다. 보는 사람이 서버, 데이터 소스, 지역, 환경, 간격 같은 값을 선택해야 할 때 이러한 변수를 사용합니다. 다음 두 범주로 나뉩니다.
    - **대시보드 범위 변수**: 대시보드 안에서 만드는 변수입니다. 설정 단계는 [변수 추가하기](add-template-variables.md)를 참고하세요.
    - **대시보드 간 변수**: 조직에서 이미 정의했으며 전역으로 또는 폴더별로 여러 대시보드에서 사용할 수 있는 변수입니다. 설정 단계는 [대시보드 간 변수](cross-dashboard-variables.md)를 참고하세요.

- **내장 변수**: 현재 시간 범위, 대시보드 이름, 조직, 로그인한 사용자처럼 Grafana가 자동으로 제공하는 내장 변수입니다. 전체 레퍼런스는 [내장 변수](built-in-variables.md)를 참고하세요.

## 변수 유형

Grafana가 값을 가져오는 방식과 사용자가 값과 상호작용하는 방식에 따라 변수 유형을 선택합니다.

| 변수 유형 | 사용하는 경우 |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| Query | 서버 이름, 메트릭 이름, 레이블 값, 데이터 센터처럼 값의 목록을 데이터 소스 쿼리에서 가져옵니다. |
| Custom | 고정된 값 목록을 수동으로 정의하려고 합니다. |
| Text box | 보는 사람이 자유 형식 값을 입력해야 합니다. |
| Constant | 보는 사람이 변경하지 않는 재사용 가능한 값이 대시보드에 필요합니다. |
| Data source | 보는 사람이 대시보드나 쿼리를 데이터 소스 인스턴스 간에 전환해야 합니다. |
| Interval | 보는 사람이 쿼리의 시간 그룹화나 집계 간격을 변경해야 합니다. |
| Filters | 보는 사람에게 지원되는 데이터 소스에 대한 대시보드 전체 키/값 필터가 필요합니다. |
| Switch | 보는 사람이 설정된 두 값 사이를 전환해야 합니다. |

변수 설정의 전체 목록과 유형별 단계는 [변수 추가하기](add-template-variables.md)를 참고하세요.

## 패널 옵션의 변수

!!! note

    패널 옵션의 변수는 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다. 기능 토글: `grafana.panelOptionInterpolation`

숫자 필드가 있는 필드 옵션과 이 절에 나열된 텍스트 옵션에서 변수를 사용할 수 있습니다.
필드 옵션은 **Standard options**의 옵션과 축 설정처럼 시각화가 각 필드에 적용하는 옵션입니다.
범례, 툴팁, 텍스트 크기 설정 같은 대부분의 패널 전체 옵션은 숫자 필드가 있더라도 변수를 받지 않습니다.
일부 시각화는 특정 옵션에서 변수를 지원하며, 이는 해당 문서에서 설명합니다.
드롭다운 목록, 라디오 버튼, 스위치, 슬라이더로 설정하는 옵션도 변수를 받지 않습니다.

다음 패널 옵션은 변수를 받습니다.

- **숫자 필드 옵션:** **Min**, **Max**, **Decimals**, 축의 **Soft min**과 **Soft max**처럼 숫자 필드가 있는 필드 옵션.
- **단위:** 사용자 지정 단위를 포함한 필드의 단위.
- **임계값:** 각 임계값 단계의 값.
- **값 매핑:** 각 매핑의 표시 텍스트. 매핑이 일치시키는 값, 범위, 정규 표현식은 변수를 받지 않습니다.
- **표시 이름:** 범례, 툴팁, 테이블 헤더, 통계 제목에 나타나는 필드나 시리즈의 이름.
- **축 레이블:** 차트 축 옆의 텍스트.

필드 재정의에서도 이러한 옵션에 변수를 사용할 수 있으므로 변수로 특정 필드나 시리즈의 옵션을 제어할 수 있습니다.

!!! note

    숫자 필드 옵션과 **Unit**의 변수 입력은 [v2 스키마](../build-dashboards/view-dashboard-json-model/index.md)를 사용하는 대시보드에서만 사용할 수 있습니다.

## 템플릿 변수 {#templates}

*템플릿*은 변수가 포함된 모든 쿼리입니다.
텍스트가 `$`로 시작하는 쿼리는 템플릿입니다.
예를 들어 여러 서버를 모니터링하는 대시보드를 관리한다면 다음과 같은 템플릿 쿼리를 사용하는 패널이 있을 수 있습니다.

```text
groupByNode(movingAverage(apps.$app.$server.counters.requests.count, 10), 2, 'sum')
```

다음 이미지는 이 쿼리를 사용하는 편집 모드의 패널을 보여 줍니다.

[그림: 템플릿 쿼리를 사용하는 패널](https://grafana.com/media/docs/grafana/dashboards/screenshot-template-query-v12.1.png)

!!! note

    Grafana 문서와 애플리케이션에서는 일반적으로 *템플릿 쿼리*를 *쿼리*라고 부르지만, *변수*와 *템플릿 변수*라는 용어는 흔히 서로 바꿔 사용합니다.

### URL의 변수

기본적으로 Grafana는 [쿼리 매개변수 구문](variable-syntax.md#query-parameters) `var-<varname>=value`를 사용하여 변수 값을 URL과 동기화합니다.
예를 들면 다음과 같습니다.

```text
https://play.grafana.org/d/HYaGDGIMk/templating-global-variables-and-interpolation?orgId=1&from=now-6h&to=now&timezone=utc&var-Server=CCC&var-MyCustomDashboardVariable=Hello%20World%21
```

앞의 예제에서 변수와 값은 `var-Server=CCC`와 `var-MyCustomDashboardVariable=Hello%20World%21`입니다.

대시보드 JSON 모델의 변수 정의에서 `skipUrlSync`를 `true`로 설정하면 변수가 URL과 동기화되지 않게 할 수 있습니다. 설정하면 변수 값이 URL에 `var-` 쿼리 매개변수로 나타나지 않습니다.

URL을 깔끔하게 유지하거나, 사용자가 URL을 통해 변수 값을 재정의하지 못하게 하거나, 공유 링크에 민감한 값이 노출되지 않게 하려는 경우에 유용합니다.

!!! note

    상수 변수는 값이 고정되어 있고 URL을 통해 변경되어서는 안 되므로 `skipUrlSync`가 기본적으로 `true`로 설정됩니다.

URL 변수, 공유 링크, 시간 범위, 필터에 대한 자세한 내용은 [대시보드 URL 변수 만들기](../build-dashboards/create-dashboard-url-variables/index.md)를 참고하세요.

## 추가 예제

Grafana Play의 다음 대시보드는 템플릿 변수의 예를 제공합니다.

- [템플릿 - 반복 패널](https://play.grafana.org/goto/yfZOReUNR?orgId=1) - 쿼리 변수를 사용하여 대시보드에 나타나는 패널 수를 제어합니다.
- [템플릿 - 중첩 변수 드릴다운](https://play.grafana.org/d/testdata-nested-variables-drilldown/) - 한 변수의 값을 변경하면 중첩된 변수에서 사용할 수 있는 값이 어떻게 바뀌는지 보여 줍니다.
- [템플릿 - 내장 변수와 보간](https://play.grafana.org/d/HYaGDGIMk/) - Grafana 변수의 구문이 동작하는 방식을 보여 줍니다.

## 다음 단계

다음에 하려는 작업에 따라 아래 주제를 참고하세요.

- 대시보드별 변수를 만들려면 [변수 추가하기](add-template-variables.md)를 참고하세요.
- 시간 범위, 사용자, 조직, 쿼리 간격에 내장 변수를 사용하려면 [내장 변수](built-in-variables.md)를 참고하세요.
- 연쇄 변수, 다중 프로퍼티 변수, 정규 표현식 필터링을 설정하려면 [고급 변수 사용](advanced-variables.md)을 참고하세요.
- Grafana가 변수 값을 보간하는 방식을 제어하려면 [변수 구문](variable-syntax.md)을 참고하세요.
- 변수의 순서를 변경하거나, 복제하거나, 삭제하거나, 종속성을 검사하려면 [변수 관리 및 검사하기](inspect-variable.md)를 참고하세요.

다음 페이지에 전체 변수 문서가 있습니다.

- [변수 추가하기](add-template-variables.md)
- [대시보드 간 변수](cross-dashboard-variables.md)
- [내장 변수](built-in-variables.md)
- [고급 변수 설정](advanced-variables.md)
- [변수 구문](variable-syntax.md)
- [변수 검사하기](inspect-variable.md)
