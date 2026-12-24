<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/use-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 사용하기

이 주제에서는 대시보드 기능과 단축키를 개괄하고 대시보드 검색을 사용하는 방법을 설명합니다.

[동영상](https://www.youtube.com/watch?v=vTiIkdDwT-0)

## 대시보드 기능 개요

대시보드 사용자 인터페이스는 데이터 표시를 맞춤 설정하는 데 사용할 수 있는 여러 기능을 제공합니다.

다음 이미지와 설명은 모든 대시보드 기능을 보여 줍니다.
숫자 위에 커서를 올리면 대시보드 요소에 대한 정보가 표시됩니다.

[그림: 주석이 달린 Grafana 대시보드 이미지](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-imagemap-v13.3.png)

1. **대시보드 폴더**

    대시보드 폴더 이름을 클릭하면 폴더에 접근하고 그 밖의 [폴더 관리 작업](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/)을 수행할 수 있습니다.

1. **대시보드 제목**

    대시보드 제목을 직접 만들거나 [생성형 AI 기능](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 만들게 합니다.

1. **즐겨찾기로 표시**

    대시보드를 즐겨찾기로 표시하여 기본 메뉴의 **Starred** 대시보드 목록에 포함합니다.

1. **Public 레이블**

    [외부에 공유된 대시보드](../share-dashboards-panels/shared-dashboards.md)인 경우 **Public** 레이블로 표시됩니다.

1. **Grafana Assistant**

    [Grafana Assistant](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/introduction/)는 대규모 언어 모델과 Grafana 통합 도구를 결합합니다.

1. **새 사용자 초대**

    Grafana 조직에 참여하도록 새 사용자를 초대합니다.

1. **변수와 필터**

    [변수](../variables/index.md)와 [필터](../build-dashboards/filter-group-by/index.md)를 사용하여 상호작용이 더 풍부한 동적 대시보드를 만듭니다.

1. **대시보드 링크**

    다른 대시보드, 패널, 외부 웹사이트로 연결합니다. [대시보드 링크](../build-dashboards/manage-dashboard-links/index.md)에 대해 더 알아보세요.

1. **현재 대시보드 시간 범위와 시간 선택기**

    [상대 시간 범위](#relative-time-range) 옵션을 선택하거나 사용자 지정 [절대 시간 범위](#absolute-time-range)를 설정합니다.
    **Change time settings** 버튼을 클릭하여 **Timezone**과 **Fiscal year** 설정을 변경할 수도 있습니다.

1. **시간 범위 축소**

    클릭하면 시간 범위를 축소하여 더 넓게 봅니다. [공통 시간 범위 제어](#common-time-range-controls)에 대해 더 알아보세요.

1. **대시보드 새로 고침**

    쿼리를 트리거하고 대시보드 데이터를 새로 고칩니다.

1. **자동 새로 고침 제어**

    대시보드 자동 새로 고침 시간 간격을 선택합니다.

1. **대시보드 공유**

    [대시보드 공유](../share-dashboards-panels/index.md) 옵션에 접근합니다.

1. **대시보드 모드 선택기**

    클릭하여 대시보드 모드 **Viewing** 또는 **Editing**을 선택합니다.

1. **내보내기**

    [대시보드 내보내기](../share-dashboards-panels/index.md#export-dashboards) 옵션에 접근합니다.

1. **콘텐츠 개요**

    개요는 대시보드를 빠르게 탐색할 수 있는 트리와 같은 구조를 제공합니다.

1. **필터 개요**

    [필터](../build-dashboards/filter-group-by/index.md) 개요 서랍을 엽니다.

1. **대시보드 인사이트**

    사용자, 활동, 쿼리 수에 대한 정보를 포함한 [대시보드 분석](https://grafana.com/docs/grafana/latest/visualizations/dashboards/assess-dashboard-usage/)을 봅니다.

1. **숨기기**

    클릭하면 사이드바와 도구 모음을 숨깁니다.

1. **도구 모음**

    대시보드 도구 모음입니다.

1. **행 제목**

    행은 대시보드에서 [패널을 그룹화](../build-dashboards/create-dashboard/index.md#panel-groupings)하는 한 가지 방법입니다.

1. **탭 제목**

    탭은 대시보드에서 [패널을 그룹화](../build-dashboards/create-dashboard/index.md#panel-groupings)하는 한 가지 방법입니다.

1. **패널 제목**

    패널 제목을 직접 만들거나 [생성형 AI 기능](https://grafana.com/docs/grafana/latest/visualizations/dashboards/manage-dashboards/#set-up-generative-ai-features-for-dashboards)을 사용하여 Grafana가 만들게 합니다.

1. **대시보드 패널**

    [패널](../../panels-visualizations/panel-overview/index.md)은 대시보드의 주요 구성 요소입니다.

1. **패널 범례**

    범례에서 직접 시리즈 색과 y축 및 시리즈 표시 여부를 변경합니다.

## 키보드 단축키

Grafana에는 여러 키보드 단축키가 있습니다. 키보드에서 `?`를 누르면 사용 중인 Grafana 버전에서 사용할 수 있는 모든 키보드 단축키가 표시됩니다.

- `Ctrl+S`: 현재 대시보드를 저장합니다.
- `f`: 대시보드 찾기/검색을 엽니다.
- `d+k`: 키오스크 모드를 토글합니다(메뉴를 숨김).
- `d+e`: 모든 행을 펼칩니다.
- `d+s`: 대시보드 설정.
- `Ctrl+K`: 명령 팔레트를 엽니다.
- `Esc`: 전체 화면 뷰나 편집 모드에서 패널을 종료합니다. 대시보드 설정에서 대시보드로 돌아가기도 합니다.

### 포커스된 패널

패널 위에 마우스를 올리면 해당 패널을 대상으로 하는 몇 가지 단축키를 사용할 수 있습니다.

- `e`: 패널 편집 뷰 토글
- `v`: 패널 전체 화면 뷰 토글
- `pu`: 패널 공유 링크 복사
- `pe`: 패널 공유 임베드 설정 열기
- `ps`: 패널 공유 스냅숏 설정 열기
- `pd`: 패널 복제
- `pr`: 패널 제거

## 키오스크 모드

키오스크 모드에서는 대시보드의 기본 메뉴와 위쪽 탐색 모음이 숨겨집니다.
화면에 최대한 많은 정보를 표시하거나 대시보드를 사용하여 더 많은 사람에게 정보를 발표하려는 경우에 유용합니다.

- **키오스크 모드 켜기**: 사용자 아이콘을 클릭하고 **Enable kiosk mode**를 선택합니다.
- **키오스크 모드 끄기**: `Esc`를 누릅니다.

## 대시보드 시간 범위 설정하기

Grafana는 대시보드, 패널, 경보에서 시각화되는 데이터의 시간 범위를 관리하는 여러 방법을 제공합니다.

이 절에서는 지원되는 시간 단위와 상대 범위, 공통 시간 제어, 대시보드 전체 시간 설정, 패널별 시간 설정을 설명합니다.

### 시간 단위와 상대 범위

Grafana는 `s (seconds)`, `m (minutes)`, `h (hours)`, `d (days)`, `w (weeks)`, `M (months)`, `Q (quarters)`, `y (years)` 시간 단위를 지원합니다.

빼기 연산자를 사용하면 현재 날짜와 시간, 즉 `now`를 기준으로 시간을 거슬러 갈 수 있습니다. 단위(일, 주, 월 등)의 전체 기간을 표시하려면 끝에 `/<time unit>`을 추가합니다. 회계 기간을 보려면 `fQ (fiscal quarter)`와 `fy (fiscal year)` 시간 단위를 사용합니다.

더하기 연산자를 사용하면 now를 기준으로 앞으로 이동할 수 있습니다. 예를 들어 이 기능을 사용하여 미래의 예측 데이터를 볼 수 있습니다.

다음 표는 상대 범위의 예입니다.

| 상대 범위 예 | 시작:       | 끝:          |
| ---------------------- | ----------- | ----------- |
| 최근 5분         | `now-5m`    | `now`       |
| 오늘 지금까지         | `now/d`     | `now`       |
| 이번 주              | `now/w`     | `now/w`     |
| 이번 주 지금까지       | `now/w`     | `now`       |
| 이번 달             | `now/M`     | `now/M`     |
| 이번 달 지금까지      | `now/M`     | `now`       |
| 지난달         | `now-1M/M`  | `now-1M/M`  |
| 올해 지금까지       | `now/Y`     | `now`       |
| 올해              | `now/Y`     | `now/Y`     |
| 지난 회계 연도   | `now-1y/fy` | `now-1y/fy` |

!!! note

    현재 Grafana Alerting은 다음 구문을 지원하지 않습니다.

    - 미래 타임스탬프를 위한 now+n.
    - "n의 시작부터 n의 끝까지"를 위한 now-1n/n. 이는 절대 타임스탬프이기 때문입니다.

### 공통 시간 범위 제어

대시보드와 패널의 시간 제어는 공통 UI를 사용합니다.

[그림: 공통 시간 제어](https://grafana.com/media/docs/grafana/dashboards/screenshot-common-time-controls-11.2.png)

다음 절에서는 공통 시간 범위 제어를 정의합니다.

#### 현재 시간 범위

*시간 선택기(time picker)*라고도 하는 현재 시간 범위는 보고 있는 대시보드나 패널에 현재 표시된 시간 범위를 보여 줍니다.

필드 위에 커서를 올리면 범위의 정확한 타임스탬프와 그 출처(예: 로컬 브라우저)를 볼 수 있습니다.

[그림: 시간 선택기](https://grafana.com/media/docs/grafana/dashboards/screenshot-time-picker-11.2.png)

현재 시간 범위를 변경하려면 클릭합니다. 최근 15분 같은 *상대 시간 범위*나 `2020-05-14 00:00:00 to 2020-05-15 23:59:59` 같은 *절대 시간 범위*를 사용하여 현재 시간을 변경할 수 있습니다.

[그림: 현재 시간 범위](https://grafana.com/media/docs/grafana/dashboards/screenshot-current-time-range-11.2.png)

#### 상대 시간 범위

**Relative time ranges** 목록에서 상대 시간 범위를 선택합니다. 위쪽의 입력 필드를 사용하여 목록을 필터링할 수 있습니다. 시간 범위의 예는 다음과 같습니다.

- 최근 30분
- 최근 12시간
- 최근 7일
- 최근 2년
- 어제
- 그저께
- 지난주 같은 요일
- 오늘 지금까지
- 이번 주 지금까지
- 이번 달 지금까지

위쪽 검색에 사용자 지정 상대 시간 범위를 입력하여 빠르게 선택할 수 있습니다. 예를 들어 `13h`를 입력하면 최근 13시간의 시간 범위를 선택합니다.

#### 절대 시간 범위

절대 시간 범위는 다음 방법으로 설정할 수 있습니다.

- **From**과 **To** 필드에 값을 입력합니다. 정확한 시간 값이나 `now-24h` 같은 상대 값을 입력한 다음 **Apply time range**를 클릭합니다.
- **From** 또는 **To** 필드를 클릭합니다. Grafana가 달력을 표시합니다. 현재 시간 범위로 사용할 날짜를 클릭한 다음 **Apply time range**를 클릭합니다.

정밀한 범위를 지정하려면 초 뒤에 밀리초를 포함합니다(예: `2020-05-14 00:00:00.123`). **From**과 **To** 필드 및 시간 선택기 툴팁에는 0이 아닌 밀리초가 표시됩니다. 도구 모음과 최근 사용한 범위 레이블에는 1분보다 짧은 범위에만 밀리초가 표시됩니다.

#### 반상대 시간 범위

!!! note

    Grafana Alerting은 반상대 시간 범위를 지원하지 않습니다.

절대 시간 범위 설정을 사용하여 반상대 시간 범위를 설정할 수도 있습니다. 반상대 시간 범위 대시보드는 시간에 따른 진행 상황을 모니터링하면서 시작점부터의 전체 이력도 보려는 경우에 유용합니다.

시작 시간을 절대 타임스탬프로, 종료 시간을 현재 시간을 기준으로 하는 'now'로 설정하여 반상대 시간 범위를 설정합니다. 예를 들면 다음과 같습니다.

**시작 시간:** `2023-05-01 00:00:00`

**종료 시간:** `now`

업무 시간 동안의 진행 상황을 추적하려면 다음과 같이 오늘 하루를 포함하되 오전 8시에 시작하는 시간 범위를 설정할 수 있습니다.

**시작 시간:** `now/d+8h`

**종료 시간:** `now`

이는 **Today so far** 시간 범위 프리셋과 같지만, 주기의 시작 시간에 +8h를 추가하여 오전 12:00 대신 오전 8:00에 시작합니다.

반상대 시간 범위를 사용하면 시간이 지남에 따라 대시보드가 자동으로 점차 축소되어 더 많은 이력과 더 적은 세부 정보를 보여 줍니다. 높은 데이터 해상도가 줄어드는 만큼 전체 기간에 걸친 과거 추세는 더 명확해집니다.

#### 시간 범위 복사 및 붙여넣기

대시보드에서 **Explore**로 또는 그 반대로, 또는 한 대시보드에서 다른 대시보드로 시간 범위를 복사하여 붙여 넣을 수 있습니다.
**Copy time range to clipboard** 아이콘을 클릭하여 현재 시간 범위를 클립보드에 복사합니다. 그런 다음 시간 범위를 **Explore**나 다른 대시보드에 붙여 넣습니다.

<img class="no-shadow" src="/media/docs/grafana/dashboards/screenshot-copy-paste-time-range.png" max-width="900">

키보드 단축키 `t+c`와 `t+v`를 각각 사용하여 시간 범위를 복사하고 붙여 넣을 수도 있습니다.

#### 축소

- 대시보드나 패널 시각화에서 더 큰 시간 범위를 보려면 **Zoom out** 아이콘을 클릭합니다.
- 패널 그래프 영역을 두 번 클릭합니다(시계열 계열 시각화만 해당).
- `t-` 키보드 단축키를 입력합니다.

#### 확대

- 패널 그래프 영역에서 가로로 클릭하여 끌어 시간 범위를 선택합니다(시계열 계열 시각화만 해당).
- `t+` 키보드 단축키를 입력합니다.

#### 대시보드 새로 고침

**Refresh dashboard** 아이콘을 클릭하면 대시보드의 모든 쿼리를 즉시 실행하고 시각화를 새로 고칩니다. 새로 고침을 트리거하면 Grafana는 대기 중인 요청을 취소합니다.

기본적으로 Grafana는 대시보드를 자동으로 새로 고치지 않습니다. 쿼리는 패널 설정에 따라 자체 일정으로 실행됩니다. 하지만 대시보드를 정기적으로 새로 고치려면 **Refresh dashboard** 아이콘 옆의 아래쪽 화살표를 클릭한 다음 새로 고침 간격을 선택합니다.

**Auto** 간격을 선택하면 쿼리 시간 범위와 브라우저 창 너비에 따라 새로 고침을 예약합니다. 짧은 시간 범위는 자주 업데이트되고 긴 범위는 드물게 업데이트됩니다. 업데이트를 그릴 수 있는 픽셀보다 더 자주 새로 고칠 필요는 없습니다.

### URL을 사용하여 시간 범위 제어하기

대시보드 URL에 다음 쿼리 매개변수를 제공하여 대시보드의 시간 범위를 제어할 수 있습니다.

- `from` - 시간 범위의 하한을 ms, epoch 또는 상대 시간으로 정의합니다.
- `to` - 시간 범위의 상한을 ms, epoch 또는 상대 시간으로 정의합니다.
- `time`과 `time.window` - `time-time.window/2`부터 `time+time.window/2`까지의 시간 범위를 정의합니다. 두 매개변수 모두 `ms`로 지정해야 합니다. 예를 들어 `?time=1500000000000&time.window=10000`은 1499999995000부터 1500000005000까지의 10초 시간 범위가 됩니다`.
- `timezone` - 시간대를 정의합니다. 예: `timezone=Europe/Madrid`.

이들은 변수가 아니므로 `var-` 접두사가 필요하지 않습니다.

다음 예제는 최근 5분의 시간 범위를 가진 대시보드를 보여 줍니다.

```
https://${your-domain}/path/to/your/dashboard?from=now-5m&to=now
```

## 대시보드 데이터 필터링하기

필터는 대시보드에 표시되는 데이터를 좁히는 데 도움이 됩니다.

대시보드 설정에서 필터를 추가한 후 대시보드에서 레이블/값 필터 쌍을 만들 수 있습니다.
이러한 필터는 지정한 데이터 소스를 사용하는 모든 메트릭 쿼리와 대시보드의 모든 패널에 적용됩니다.

더 알아보려면 [Filter and Group by 문서](../build-dashboards/filter-group-by/index.md)를 참고하세요.
