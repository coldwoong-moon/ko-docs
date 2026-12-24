<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-data-links/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 링크와 액션 설정하기

*데이터 링크*를 사용하면 다른 패널, 대시보드, 외부 리소스로 연결할 수 있고, *액션*을 사용하면 인증되지 않은 기본 API 호출을 트리거할 수 있습니다.
두 경우 모두 원본 패널의 맥락을 유지하면서 이러한 작업을 수행할 수 있습니다.

## 데이터 링크

데이터 링크를 사용하면 시리즈 이름이나 커서 아래의 값까지 포함하는 링크를 만들 수 있습니다. 예를 들어 시각화에 서버 네 대가 표시되면 그중 한두 대에 데이터 링크를 추가할 수 있습니다.

링크 자체에 접근하는 방법은 시각화에 따라 다릅니다. 시계열 시각화에서는 데이터 포인트나 선을 클릭해야 합니다.

[그림: 데이터 링크가 표시된 시계열 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-time-series-data-link-v10.3.png)

통계, 게이지, 막대 게이지 같은 시각화에서는 시각화의 아무 곳이나 클릭하여 컨텍스트 메뉴를 열 수 있습니다.

[그림: 데이터 링크가 표시된 통계 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-stat-data-link-v10.3.png)

시각화에 데이터 링크가 하나만 있으면 시각화의 아무 곳이나 클릭해도 컨텍스트 메뉴가 아니라 링크가 열립니다.

### 지원되는 시각화

다음 시각화에 데이터 링크를 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [막대 게이지](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-gauge/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [캔버스](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/)
- [게이지](../visualizations/gauge/index.md)
- [지오맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/geomap/)
- [히트맵](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/heatmap/)
- [히스토그램](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/histogram/)
- [원형 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/pie-chart/)
- [통계](../visualizations/stat/index.md)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

## 액션

액션을 사용하면 서버 시작이나 종료 같은 프로세스를 대시보드 패널에서 직접 트리거할 수 있습니다. [API 설정](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/#button-api-options)은 **Add action** 대화 상자에서 지정합니다. API 편집기에서 변수를 전달할 수도 있습니다.

### 지원되는 시각화

다음 시각화에 액션을 설정할 수 있습니다.

- [막대 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/bar-chart/)
- [캔들스틱](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/candlestick/)
- [상태 타임라인](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/state-timeline/)
- [상태 이력](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/status-history/)
- [테이블](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/table/)
- [시계열](../visualizations/time-series/index.md)
- [추세](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/trend/)
- [XY 차트](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/xy-chart/)

## 데이터 링크와 액션 변수 {#data-link-variables}

데이터 링크와 액션의 변수를 사용하면 데이터 필터를 유지한 채 사람들을 상세 대시보드로 보내거나 API 호출을 트리거할 수 있습니다. 예를 들어 변수를 사용하여 레이블, 시간 범위, 시리즈 또는 변수 선택을 지정할 수 있습니다.

사용할 수 있는 변수 목록을 보려면 데이터 링크나 액션의 **URL** 필드에 `$`를 입력합니다.

!!! note

    이러한 변수는 6.4에서 변경되었으므로 이전 버전의 Grafana를 사용한다면 버전 선택기를 사용하여 이전 버전의 Grafana 문서를 선택하세요.

Azure Monitor, [CloudWatch](https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/query-editor/#deep-link-grafana-panels-to-the-cloudwatch-console-1), [Google Cloud Monitoring](https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/query-editor/#deep-link-from-grafana-panels-to-the-google-cloud-console-metrics-explorer)에는 *딥 링크*라는 미리 설정된 데이터 링크가 있습니다.

데이터 링크나 액션 URL에 템플릿 변수를 사용할 수도 있습니다. 자세한 내용은 [템플릿과 변수](../../dashboards/variables/index.md)를 참고하세요.

### 시간 범위 패널 변수

다음 변수를 사용하면 데이터 링크나 액션 URL에 현재 시간 범위를 포함할 수 있습니다.

| 변수 | 설명 |
| ------------------ | -------------------------------------------------------------------- |
| `__url_time_range` | 현재 대시보드의 시간 범위(예: `?from=now-6h&to=now`). |
| `__from` | 특정 시작 시간. |
| `__to` | 특정 종료 시간. |

URL에 `__url_time_range` 같은 시간 범위 변수를 사용하여 데이터 링크와 액션을 만들 때는 쿼리 매개변수 구문을 직접 구성해야 합니다. 즉 물음표(`?`)와 앰퍼샌드(`&`) 구문으로 쿼리 매개변수를 추가하여 URL 형식을 만들어야 합니다. 이러한 문자는 자동으로 생성되지 않습니다.

이러한 변수에 대한 자세한 내용은 [내장 변수 문서](../../dashboards/variables/built-in-variables.md#__from-and-__to)를 참고하세요.

### 시리즈 변수

시리즈별 변수는 `__series` 네임스페이스에서 사용할 수 있습니다.

| 변수 | 설명 |
| --------------- | ---------------------- |
| `__series.name` | URL에 넣을 시리즈 이름 |

### 필드 변수

필드별 변수는 `__field` 네임스페이스에서 사용할 수 있습니다.

| 변수 | 설명 |
| ------------------------ | --------------------------------------------------------------------------------------------------- |
| `__field.name` | 필드의 이름 |
| `__field.displayName` | 필드의 표시 이름. 이름이 변경된 필드에 사용합니다. |
| `__field.labels.<LABEL>` | URL에 넣을 레이블의 값. 레이블에 점이 포함되어 있으면 `__field.labels["<LABEL>"]` 구문을 사용합니다. |

### 값 변수

값별 변수는 `__value` 네임스페이스에서 사용할 수 있습니다.

| 변수 | 설명 |
| ----------------- | --------------------------------------------------------------------------------- |
| `__value.time` | URL에 넣을 값의 타임스탬프(Unix ms epoch)(예: `?time=1560268814105`) |
| `__value.raw` | 원시 값 |
| `__value.numeric` | 값의 숫자 표현 |
| `__value.text` | 값의 텍스트 표현 |
| `__value.calc` | 값이 계산 결과인 경우 계산 이름 |

데이터 링크와 액션에서 값별 변수를 사용하면 Tooltip mode에 설정한 옵션에 따라 다른 결과가 표시될 수 있습니다.

URL에 `__value.time` 같은 시간 범위 변수를 사용하여 데이터 링크와 액션을 만들 때는 쿼리 매개변수 구문을 직접 구성해야 합니다. 즉 물음표(`?`)와 앰퍼샌드(`&`)를 추가해야 합니다. 이러한 문자는 자동으로 생성되지 않습니다.

### 데이터 변수

다른 필드의 값과 레이블에 접근하려면 다음을 사용합니다.

| 변수 | 설명 |
| --------------------------------- | ------------------------------------------ |
| `__data.fields[i]` | 필드 `i`의 값(같은 행) |
| `__data.fields["NameOfField"]` | 인덱스 대신 이름을 사용한 필드의 값 |
| `__data.fields[1].labels.cluster` | 다른 필드의 레이블에 접근 |

### 대시보드 탭

데이터 링크가 같은 대시보드를 열 때 선택한 탭을 유지하려면 `${__url_tab_state}`를 사용합니다. 이 변수는 중첩된 탭을 포함하여 선택한 탭에 대한 URL 매개변수를 추가합니다. 예를 들어 `/d/<UID>?${__url_time_range}&${__url_tab_state}`는 시간 범위와 탭 선택을 모두 유지합니다.

### 템플릿 변수

템플릿 변수를 사용하는 다른 대시보드로 연결할 때 링크를 클릭하는 사람을 위해 변수 값을 선택합니다.

`${var-myvar:queryparam}` - 여기서 `var-myvar`는 사용하려는 현재 대시보드의 변수와 일치하는 템플릿 변수의 이름입니다.

| 변수 상태 | 만들어진 URL의 결과 |
| ------------------------ | ----------------------------------- |
| 값 하나를 선택함 | `var-myvar=value1` |
| 값 여러 개를 선택함 | `var-myvar=value1&var-myvar=value2` |
| `All`을 선택함 | `var-myvar=All` |

`queryparam` 형식은 앞의 표에서 보듯이 단일 다중 값 변수 *안에서* 앰퍼샌드(`&`)를 생성합니다.
하지만 서로 다른 템플릿 변수 *사이에는* 앰퍼샌드를 자동으로 삽입하지 않습니다.
하나의 URL에서 여러 템플릿 변수를 결합할 때는 앰퍼샌드를 직접 추가해야 합니다.

```text
/d/xxxx/dashboard-b?${var-server:queryparam}&${var-host:queryparam}
```

이 예제에서 `${var-server:queryparam}`과 `${var-host:queryparam}` 사이의 앰퍼샌드는 필수입니다.
없으면 결과 URL의 형식이 잘못됩니다.

현재 대시보드의 모든 변수를 URL에 추가하려면 `${__all_variables}`를 사용합니다.

다른 대시보드로 연결할 때는 다음을 확인하세요.

- 대상 대시보드에 같은 변수 이름이 있어야 합니다. 그렇지 않으면(예: 원본 대시보드에서는 `server`, 대상에서는 `host`) 이름을 맞추거나 값을 명시적으로 매핑해야 합니다(예: `&var-host=${server}`).
- 레이블이 아니라 변수 *이름*을 사용해야 합니다. 레이블은 표시 텍스트로만 사용되며 URL에서는 인식되지 않습니다.

예를 들어 이름이 `var-server`이고 레이블이 `ChooseYourServer`인 변수가 있으면 다음 표와 같이 URL에 `var-server`를 사용해야 합니다.

| 올바른 링크                                   | 잘못된 링크                                           |
| ---------------------------------------------- | -------------------------------------------------------- |
| `/d/xxxx/dashboard-b?orgId=1&var-server=web02` | `/d/xxxx/dashboard-b?orgId=1&var-ChooseYourServer=web02` |

## 데이터 링크 또는 액션 추가하기 {#add-a-data-link}

다음 작업은 데이터 링크와 액션을 설정하는 방법을 설명합니다.

=== "Add data links"

    데이터 링크를 추가하려면 다음 단계를 따르세요.

    1. 데이터 링크를 추가하려는 패널로 이동합니다.
    1. 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴 아이콘을 표시합니다.
    1. 메뉴 아이콘을 클릭하고 **Edit**를 선택하여 패널 편집기를 엽니다.
    1. **Data links and actions** 섹션으로 스크롤하여 펼칩니다.
    1. **+ Add link**를 클릭합니다.
    1. 열리는 대화 상자에서 **Title**을 입력합니다.

        UI에 표시되는 사람이 읽을 수 있는 링크 레이블입니다. 필수 필드입니다.

    1. 연결하려는 **URL**을 입력합니다.
    1. (선택 사항) 데이터 링크 변수를 추가하려면 **URL** 필드를 클릭하고 `$`를 입력하거나 Ctrl+Space 또는 Cmd+Space를 눌러 사용할 수 있는 변수 목록을 봅니다.
    1. 링크를 새 탭에서 열려면 **Open in a new tab** 스위치를 토글합니다.
    1. 시각화를 한 번 클릭하여 데이터 링크를 열려면 **One click** 스위치를 토글합니다.

        한 번에 하나의 데이터 링크만 **One click**을 활성화할 수 있습니다. **One click**은 일부 시각화에서만 지원됩니다.

    1. **Save**를 클릭하여 변경 사항을 저장하고 대화 상자를 닫습니다.
    1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
    1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
    1. **Back**을 클릭합니다.
    1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

=== "Add actions"

    !!! note

        액션이 모든 시각화에서 지원되는 것은 아닙니다. 지원되는 시각화 목록은 [지원되는 시각화](#supported-visualizations-1)를 참고하세요.

    액션을 추가하려면 다음 단계를 따르세요.

    1. 액션을 추가하려는 패널로 이동합니다.
    1. 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 메뉴 아이콘을 표시합니다.
    1. 메뉴 아이콘을 클릭하고 **Edit**를 선택하여 패널 편집기를 엽니다.
    1. **Data links and actions** 섹션으로 스크롤하여 펼칩니다.
    1. **+ Add action**을 클릭합니다.
    1. 열리는 대화 상자에서 API 호출 설정을 정의합니다.

        | 옵션 | 설명 |
        | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
        | Title | UI에 표시되는 사람이 읽을 수 있는 액션 레이블입니다. |
        | Confirmation message | 액션을 확인하거나 취소하는 설명 메시지입니다. |
        | Connection | 액션의 HTTP 요청이 전송되는 방법을 지정합니다. **Direct from browser** 또는 설정된 데이터 소스를 통한 라우팅 중에서 선택합니다. |
        | Method | **POST** 또는 **GET** 중에서 선택합니다. |
        | URL | 요청 URL입니다.</p><p>변수를 추가하려면 **URL** 필드를 클릭하고 `$`를 입력하거나 Ctrl+Space 또는 Cmd+Space를 눌러 사용할 수 있는 변수 목록을 봅니다. |
        | Variables | 유형 선택이 있는 **Key**와 **Name** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 변수를 추가합니다. 요청에 변수를 추가하려면 키 앞에 `$`를 붙입니다. 액션을 수행할 때 변수의 값을 설정할 수 있습니다. |
        | Query parameters | **Key**와 **Value** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
        | Headers | **Key**와 **Value** 쌍 및 **Content-Type**으로 구성됩니다.</p><p>**+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
        | Content-Type | **application/json**, **text/plain**, **application/XML**, **application/x-www-form-urlencoded** 중에서 선택합니다. |
        | Body | 요청의 본문입니다. |

    1. **Save**를 클릭하여 변경 사항을 저장하고 대화 상자를 닫습니다.
    1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
    1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
    1. **Back**을 클릭합니다.
    1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

여러 데이터 링크나 액션을 추가하면 시각화에 나타나는 순서를 제어할 수 있습니다. 항목의 순서를 변경하려면 데이터 링크나 액션을 원하는 위치로 끕니다.

## 패널 간 필터링

데이터 링크를 사용하여 현재 있는 대시보드로 다시 연결할 수 있습니다. 이를 통해 한 패널의 데이터 포인트를 클릭하면 대시보드 변수가 업데이트되고 대시보드의 나머지 부분이 필터링되는 "패널 간 필터링"을 사용할 수 있습니다.

현재 대시보드의 맥락을 유지하려면 다음과 같이 합니다.

- **시간 범위:** 링크에 현재 시간 범위를 명시적으로 포함해야 합니다.
- **변수:** 현재 선택을 유지하려면 **Include all variables**를 활성화해야 합니다.
- **순서:** 링크에서 정의하는 특정 변수 앞에 **Include all variables**를 배치합니다.

현재 대시보드의 필터는 자동으로 유지됩니다.
[대시보드 URL 변수 만들기 > 필터](../../dashboards/build-dashboards/create-dashboard-url-variables/index.md#filters)에서 더 알아보세요.
