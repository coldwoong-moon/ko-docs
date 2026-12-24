<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/canvas/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 캔버스

캔버스는 Grafana의 기능과 사용자 지정 요소의 유연성을 결합합니다. 캔버스는 구조화되지 않은 정적 및 동적 레이아웃 안에서 원하는 곳에 요소를 추가하고 배열할 수 있는 확장 가능한 시각화입니다. 이를 통해 표준 Grafana 시각화로는 불가능한 방식으로 사용자 지정 시각화를 설계하고 데이터를 겹쳐 놓는 작업을 모두 Grafana UI 안에서 할 수 있습니다.

[동영상](https://grafana.com/static/img/docs/canvas-panel/canvas-beta-overview-9-2-0.mp4)

널리 쓰이는 UI 및 웹 디자인 도구를 사용해 보았다면 캔버스 설계가 매우 친숙하게 느껴질 것입니다. 이러한 모든 동적 요소 덕분에 캔버스가 표시할 수 있는 것에는 거의 제한이 없습니다.

!!! note

    캔버스 시각화에 대한 의견을 기다립니다. 필요에 따라 [열려 있는 GitHub 이슈](https://github.com/grafana/grafana/issues?page=1&q=is%3Aopen+is%3Aissue+label%3Aarea%2Fpanel%2Fcanvas)를 확인하고 [새 기능 요청을 제출](https://github.com/grafana/grafana/issues/new?assignees=&labels=type%2Ffeature-request,area%2Fpanel%2Fcanvas&title=Canvas:&projects=grafana-dataviz&template=1-feature_requests.md)해 주세요.

## 플러그인 정보

Grafana 13.3부터 캔버스 시각화는 기본적으로 코어 플러그인이 아니라 독립형 플러그인으로 로드됩니다. 독립형 플러그인은 Grafana 릴리스 사이에도 업데이트를 받을 수 있습니다. 캔버스를 사용하는 기존 대시보드는 계속 작동합니다.

Grafana에 독립형 플러그인이 번들로 포함되어 있으므로 설치할 필요가 없습니다. slim Docker 이미지를 사용하는 경우 먼저 **Administration > Plugins and data > Plugins**에서 플러그인을 설치하세요.

Grafana 13.3 이상의 13.x 릴리스에서는 코어 플러그인으로 되돌릴 수 있습니다. 그렇게 하려면 [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에 다음을 추가하고 Grafana를 다시 시작하세요.

```ini
[plugin.canvas]
as_external = false
```

Grafana 14.0에서는 코어 플러그인이 제거됩니다. Grafana 14.0으로 업그레이드하면 독립형 플러그인이 유일한 캔버스 플러그인이 되며 `as_external` 설정은 효과가 없습니다.

!!! note

    Grafana Cloud에서는 캔버스 플러그인을 Grafana가 관리하며 자동으로 업데이트됩니다.

## 캔버스 시각화 설정하기

다음 동영상은 캔버스 시각화를 만들고 설정하는 방법을 보여 줍니다.

[동영상](https://www.youtube.com/watch?v=b7AYKoFcPpY)

## 지원되는 데이터 형식

캔버스 시각화는 특정 데이터 요구 사항이 없다는 점에서 독특합니다. 데이터를 전혀 제공하지 않고도 시각적 요소를 추가하고 설정하기 시작할 수 있습니다. 하지만 사용하려는 데이터는 지원되는 Grafana 데이터 소스를 통해 접근할 수 있어야 하고 사용자 지정 요소와 원활하게 통합되도록 구조화되어 있어야 합니다.

캔버스를 실시간으로 업데이트하려면 데이터가 사용자 경험을 저하시키지 않으면서 원하는 간격으로 새로 고침을 지원해야 합니다.

캔버스 시각화에서 제공하는 텍스트, 색, 배경 패턴 이미지 등의 옵션을 통해 [요소](#elements)와 [연결](#connections)을 데이터에 연동할 수 있습니다.

## 요소

요소는 캔버스의 기본 구성 단위이며 다양한 모양과 옵션으로 데이터를 시각화하는 데 도움이 됩니다. 캔버스에서 요소를 회전하고 이동할 수 있습니다. 요소를 이동할 때 스냅 및 정렬 안내선이 더 정밀한 레이아웃을 만드는 데 도움이 됩니다.

캔버스 옵션의 [Layer](#layer-options) 섹션에서 요소를 추가합니다.

!!! note

    요소 스냅 및 정렬은 캔버스가 확대되지 않은 상태에서만 작동합니다.

### 요소 유형

캔버스에 추가한 요소를 선택하면 요소 유형에 따라 달라지는 [설정 옵션](#selected-element-options)에 접근할 수 있습니다.

다음 섹션에서는 사용할 수 있는 여러 요소를 설명합니다.

- [메트릭 값](#metric-value)
- [텍스트](#text)
- [타원](#basic-shapes)
- [직사각형](#basic-shapes)
- [아이콘](#icon)
- [서버](#server)
- [삼각형](#basic-shapes)
- [구름](#basic-shapes)
- [평행사변형](#basic-shapes)
- [버튼](#button)

#### 기본 도형

기본 도형 요소는 텍스트(고정 데이터와 필드 데이터 모두)를 표시할 수 있으며 데이터 임계값에 따라 배경색을 변경할 수 있습니다. 캔버스에 다음 기본 도형을 추가할 수 있습니다.

- 구름
- 타원
- 평행사변형
- 직사각형
- 삼각형

#### 메트릭 값

메트릭 값 요소를 사용하면 캔버스에 표시할 데이터를 선택할 수 있습니다. 이 요소에는 컨텍스트 메뉴의 "Edit" 옵션이나 두 번 클릭으로 트리거할 수 있는 고유한 "편집" 모드가 있습니다. 편집 모드에서는 표시할 필드 데이터를 선택할 수 있습니다.

#### 텍스트

텍스트 요소를 사용하면 캔버스에 텍스트를 추가할 수 있습니다. 이 요소도 두 번 클릭하거나 컨텍스트 메뉴의 편집 메뉴 옵션으로 트리거되는 편집 모드를 지원합니다.

#### 아이콘

아이콘 요소를 사용하면 지원되는 아이콘을 캔버스에 추가할 수 있습니다. 아이콘의 색은 임계값이나 값 매핑을 기준으로 설정할 수 있습니다.

##### 사용자 지정 아이콘 추가하기

SVG 파일을 참조하여 사용자 지정 아이콘을 추가할 수 있습니다. 사용자 지정 아이콘을 추가하려면 다음 단계를 따르세요.

1. **Icon > SVG Path**에서 아직 선택되어 있지 않으면 파일 소스로 **Fixed**를 선택합니다.
1. 아래 필드에서 **Select a value**를 클릭합니다.
1. 열리는 대화 상자에서 **URL** 탭을 클릭합니다.
1. **URL** 탭 아래의 필드에 URL을 입력합니다.

    [그림: 사용자 지정 이미지 URL 추가](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-canvas-custom-image-v11.3.png)

1. **Select**를 클릭합니다.
1. (선택 사항) [사용자 지정 이미지 추가](#add-custom-images-to-elements) 단계에 따라 **Background (icon)** 옵션으로 아이콘에 배경 이미지를 추가합니다.

SVG 파일이 없으면 아이콘 대신 직사각형 요소를 사용하고 배경 이미지를 이미지 파일 유형으로 설정할 수 있습니다. 다른 요소 유형에 사용자 지정 이미지를 추가하려면 [사용자 지정 이미지 추가](#add-custom-images-to-elements) 단계를 따르세요.

#### 서버

서버 요소를 사용하면 단일 서버, 서버 스택, 데이터베이스 또는 터미널을 쉽게 표현할 수 있습니다. 서버 요소는 상태 색, 전구 색, 전구 깜박임 속도를 지원하며 모두 고정 값이나 필드 값으로 설정할 수 있습니다.

[그림: 캔버스 서버 요소](https://grafana.com/media/docs/grafana/canvas-server-element-9-4-0.png)

#### 버튼

버튼 요소를 사용하면 캔버스에 기본 버튼을 추가할 수 있습니다. 버튼 요소는 **Experimental element types**가 활성화된 경우 사용할 수 있습니다. 버튼 요소는 기본적인 비인증 API 호출의 트리거를 지원합니다. [API 설정](#button-api-options)은 버튼 요소 편집기에 있습니다. API 편집기에서 템플릿 변수를 전달할 수도 있습니다.

!!! note

    버튼을 클릭하면 [인라인 편집](#inline-editing)이 비활성화된 경우에만 API 호출이 트리거됩니다.

[동영상](https://grafana.com/media/docs/grafana/2023-20-10-Canvas-Button-Element-Enablement-Video.mp4)

[Grafana Play: 캔버스 시각화: 버튼](https://play.grafana.org/d/c9ea65f5-ed5a-45cf-8fb7-f82af7c3afdf/)

##### Button API options

다음 옵션을 사용하면 기본적인 비인증 API 호출을 설정할 수 있습니다.

| 옵션 | 설명 |
| ------- | ------------ |
| Endpoint | 엔드포인트 URL을 입력합니다. |
| Method | **GET**, **POST**, **PUT** 중에서 선택합니다. |
| Content-Type | 드롭다운 목록에서 옵션을 선택합니다. JSON, Text, JavaScript, HTML, XML, x-www-form-urlencoded 중에서 선택합니다. |
| Query parameters | 필요한 만큼 **Key**, **Value** 쌍을 입력합니다. |
| Header parameters | 필요한 만큼 **Key**, **Value** 쌍을 입력합니다. |
| Success message | API 호출이 성공하면 나타날 메시지를 입력합니다. 필드를 비워 두면 기본 메시지 "API call was successful"이 나타납니다. |
| Payload | API 호출의 본문을 입력합니다. |

### 요소에 사용자 지정 이미지 추가하기

이미지 URL을 참조하여 **Button**을 제외한 모든 요소에 사용자 지정 배경 이미지를 추가할 수 있습니다. 이미지는 Grafana 인스턴스의 요청을 허용하는 URL에서 호스팅되어야 합니다.

사용자 지정 이미지를 업로드하려면 다음 단계를 따르세요.

1. **Background (\<ELEMENT TYPE\>)** 에서 아직 선택되어 있지 않으면 이미지 소스로 **Fixed**를 선택합니다.

    [그림: 사용자 지정 이미지 소스 선택](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-canvas-custom-image-src-v11.3.png)

1. 아래 필드에서 **Select a value**를 클릭합니다.
1. 열리는 대화 상자에서 **URL** 탭을 클릭합니다.
1. **URL** 탭 아래의 필드에 URL을 입력합니다.

    [그림: 사용자 지정 이미지 URL 추가](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-canvas-custom-image-v11.3.png)

1. **Select**를 클릭합니다.

## 연결

캔버스를 만들 때 요소를 서로 연결하여 더 복잡한 시각화를 만들 수 있습니다. 캔버스 배경에 대한 연결도 만들 수 있습니다.

연결을 만들려면 다음 단계를 따르세요.

1. 패널 편집 창에서 **Canvas** 옵션 섹션을 펼칩니다.
1. **Inline editing** 스위치를 켭니다.
1. 연결할 요소 위에 커서를 올려 연결 앵커를 표시합니다.

    [그림: 연결 앵커가 표시된 요소](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-connection-anchors-v11.3.png)

1. 해당 요소의 연결 앵커에서 다른 요소의 연결 앵커로 커서를 끕니다.

연결을 제거하려면 연결을 클릭한 다음 `Delete` 또는 `Backspace` 키를 누릅니다.

### 연결 조정

작업 중인 캔버스에 맞게 연결에 각도를 추가하여 조정할 수 있습니다. 연결된 요소를 이동하면 연결의 크기가 공간에 맞게 조정됩니다.

- 연결을 조정하려면 연결을 클릭하여 중간점 컨트롤을 표시하고 필요에 따라 이동합니다.
- 연결을 다시 직선으로 만들려면 중간점 컨트롤이 사라질 때까지 중간점을 원래대로 이동합니다.

연결을 거의 직각이나 직선이 되도록 이동하면 연결이 해당 각도나 직선에 맞춰집니다.

### 연결 스타일

고정 값이나 필드 값을 기준으로 연결의 크기, 색, 방향, 스타일을 설정할 수 있습니다. 그렇게 하려면 패널 편집 모드로 들어가 연결을 선택하고 패널 편집기에서 연결의 프로퍼티를 수정합니다. 연결 스타일에 대한 자세한 내용은 [Selected connection options](#selected-connection-options)를 참고하세요.

[동영상](https://www.youtube.com/watch?v=0iO2gqv0XNA)

## 캔버스 편집

대시보드의 맥락, 즉 대시보드 모드에서 캔버스 시각화를 변경할 수 있습니다. 다음 섹션에서는 대시보드 모드에서 사용할 수 있는 편집 옵션을 설명합니다.

### 인라인 편집기

대시보드 모드에서 캔버스를 인라인으로 편집할 수 있습니다. 인라인 편집기 메뉴는 캔버스에서 선택한 부분과 관련된 옵션을 표시합니다. 편집기 창을 이동할 수도 있습니다.

[동영상](https://grafana.com/static/img/docs/canvas-panel/canvas-inline-editor-9-2-0.mp4)

### 컨텍스트 메뉴

컨텍스트 메뉴를 사용하면 일반적인 작업을 빠르고 효율적으로 수행할 수 있습니다. 지원되는 기능에는 인라인 편집기 열기 및 닫기, 요소 복제, 요소 삭제 등이 있습니다.

컨텍스트 메뉴는 패널이나 특정 캔버스 요소를 마우스 오른쪽 버튼으로 클릭하면 트리거됩니다. 패널을 마우스 오른쪽 버튼으로 클릭하면 배경 이미지를 설정하고 캔버스에 요소를 쉽게 추가할 수 있습니다.

[그림: 캔버스 패널 컨텍스트 메뉴](https://grafana.com/static/img/docs/canvas-panel/canvas-panel-context-menu-9-3-0.png)

요소를 마우스 오른쪽 버튼으로 클릭하면 요소를 편집, 삭제, 복제하고 요소의 레이어 위치를 수정할 수 있습니다.

[그림: 캔버스 요소 컨텍스트 메뉴](https://grafana.com/static/img/docs/canvas-panel/canvas-context-menu-9-2-0.png)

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

### Canvas options

#### Inline editing

인라인 편집 토글을 사용하면 캔버스를 잠그거나 잠금 해제할 수 있습니다. 끄면 캔버스가 "잠긴" 상태가 되어 요소가 제자리에 고정되고 의도하지 않은 수정을 방지합니다.

[동영상](https://grafana.com/static/img/docs/canvas-panel/canvas-inline-editing-toggle-9-2-0.mp4)

#### Experimental Element types

스위치를 전환하면 **Button**, **Wind Turbine**, **Drone Top**, **Drone Front**, **Drone Side**를 포함한 실험적 요소 유형을 사용 가능한 선택 항목에 포함합니다. 이 옵션은 기본적으로 켜져 있습니다.

### Tooltip options

**Tooltip mode** 설정은 데이터, 데이터 링크 또는 액션에 연결된 캔버스 요소 위에 마우스를 올렸을 때 툴팁의 표시를 제어합니다. 옵션은 다음과 같습니다.

- **Enabled** - 커서를 요소 위에 올리면 툴팁을 표시합니다.
- **Disabled** - 마우스를 올려도 툴팁이 표시되지 않습니다.

**Disable for one-click elements** 설정을 사용하면 원클릭 기능이 활성화된 요소에서 툴팁을 숨길 수 있습니다. 이렇게 하면 다른 요소의 툴팁은 허용하면서 툴팁이 원클릭 상호 작용을 방해하지 않게 됩니다.

### Layer options

**Layer** 옵션을 사용하면 캔버스에 요소를 추가하고 모양을 제어할 수 있습니다.

- [Elements](#elements-layer)
- [Background](#background-canvas)
- [Border](#border-canvas)

#### Elements (layer)

**Add item** 버튼을 사용하여 [요소 유형](#element-types) 드롭다운 목록을 엽니다. 요소는 캔버스에 추가한 순서의 역순으로 나열됩니다.

[그림: Layer options에 추가된 캔버스 요소](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-canvas-elements-v11.3.png)

기본적으로 요소에는 "Element 1"처럼 번호가 붙은 이름이 있으며 이 번호는 요소를 추가한 순서에 해당합니다. 하지만 [기본 이름을 변경](#rename-an-element)할 수 있습니다.

요소에 대해 다음 작업도 수행할 수 있습니다.

- 요소의 행을 클릭한 상태로 요소 목록에서 위아래로 이동하여 요소의 순서를 변경합니다.
- 요소 행의 아이콘을 클릭하여 요소를 복제하거나 제거합니다.
- 요소 행을 클릭하여 요소 편집 옵션에 접근합니다. 그러면 옵션의 [Selected element](#selected-element-options) 섹션이 표시됩니다. 요소의 포커스를 해제하고 해당 옵션 섹션의 표시를 중지하려면 **Clear selection**을 클릭합니다.

##### 요소 이름 바꾸기

요소의 이름을 업데이트하려면 다음 단계를 따르세요.

1. 요소 이름 위에 커서를 올려 **Edit layer name**(연필) 아이콘을 표시합니다.
1. **Edit layer name** 아이콘을 클릭합니다.
1. 새 이름을 입력합니다.
1. 이름 필드의 바깥쪽을 클릭합니다.

#### Background (canvas)

다음 옵션을 사용하여 캔버스의 배경을 제어합니다.

| 옵션 | 설명 |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Color | 배경색을 설정합니다. |
| Image | 제공된 배경 이미지 중 하나를 사용하거나 [사용자 지정 이미지를 추가](#add-custom-images-to-elements)합니다. |
| Image size | 이미지의 크기를 제어하거나 타일로 설정합니다. |

#### Border (canvas)

다음 옵션을 사용하여 캔버스의 테두리를 제어합니다.

| 옵션 | 설명 |
| ------ | ----------------------------------------------------------------------------------------------- |
| Width | 테두리 너비를 픽셀 단위로 설정합니다. |
| Color | 테두리 색을 설정합니다. 이 옵션은 테두리 너비가 0보다 클 때만 표시됩니다. |
| Radius | 테두리에 둥근 모서리를 추가하고 곡선의 정도를 제어합니다. |

### Selected element options

다음 옵션을 사용하면 선택한 요소의 모양을 제어할 수 있습니다. 편집할 요소에 접근하려면 **Layer** 섹션을 펼치고 원하는 요소를 선택합니다.

| 옵션 | 설명 |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [Element type](#element-type) | 선택한 요소의 유형을 변경합니다. |
| [Element](#element) | 요소의 텍스트 모양을 제어합니다. 이 섹션의 이름은 요소 유형에 따라 정해집니다. |
| [Layout](#layout) | 캔버스에서 요소의 배치를 제어합니다. |
| [Background (element)](#background-element) | 요소의 배경을 설정합니다. |
| [Border (element)](#border-element) | 요소의 테두리를 설정합니다. |
| [Data links and actions](#data-links-and-actions) | 요소의 데이터 링크와 액션을 설정합니다. |

#### Element type

드롭다운 목록에서 새로 선택하여 요소 유형을 변경할 수 있습니다.

[그림: 요소 유형 선택 드롭다운 위의 커서](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-element-type-select-v11.3.png)

#### Element

이 섹션의 이름은 요소 유형에 따라 정해집니다. 다음 옵션으로 요소의 텍스트 모양을 제어합니다.

| 옵션 | 설명 |
| -------------- | --------------------------------------------------------- |
| Style | 버튼 전용입니다. **Variant** 드롭다운 목록에서 옵션을 선택하여 버튼이 시작하는 작업의 종류를 나타냅니다. **primary**, **secondary**, **success**, **destructive** 중에서 선택합니다. |
| Text | **Source**를 선택합니다. **Fixed** 또는 **Field** 중에서 선택합니다. **Fixed**를 선택했다면 **Value** 필드에 텍스트를 입력합니다. **Field**를 선택했다면 필드를 선택합니다. |
| Text color | 텍스트 색을 선택합니다. |
| Align text | 요소 안에서 텍스트의 가로 정렬을 설정합니다. **Left**, **Center**, **Right** 중에서 선택합니다. |
| Vertical align | 요소 안에서 텍스트의 세로 정렬을 설정합니다. **Top**, **Middle**, **Bottom** 중에서 선택합니다. |
| Text size | 텍스트 크기를 설정합니다. Grafana가 텍스트 크기를 자동으로 설정하게 하려면 필드를 비워 둡니다. |
| API | 버튼 전용입니다. API 옵션을 설정합니다. 자세한 내용은 [Button API options](#button-api-options)를 참고하세요. |

아이콘에는 텍스트가 없으므로 옵션이 다릅니다.

| 옵션 | 설명 |
| -------------- | --------------------------------------------------------- |
| SVG Path | 아이콘 SVG 파일 소스를 **Fixed**로 할지 **Field**로 할지 선택합니다. **Fixed**를 선택했다면 제공된 옵션을 선택하거나 [사용자 지정 아이콘을 추가](#add-a-custom-icon)합니다. **Field**를 선택했다면 필드를 선택합니다. |
| Fill color | 아이콘의 채우기 색을 선택합니다. |

#### Layout

다음 옵션으로 캔버스에서 요소의 배치를 제어합니다.

| 옵션 | 설명 |
| --------------- | --------------- |
| Quick placement | 요소를 자동으로 배치할 정렬 옵션을 선택합니다. 다음 중에서 선택합니다.<ul><li>Align left</li><li>Align horizontal centers</li><li>Align right</li><li>Align top</li><li>Align vertical centers</li><li>Align bottom</li></ul> |
| Constraints | 요소 제약 조건을 설정합니다. **Left**, **Right**, **Left & Right**, **Center**, **Scale** 중에서 선택합니다.<br></br>패널 크기가 변경될 때 요소의 크기가 자동으로 조정되도록 하려면 **Scale** 옵션을 사용합니다. |
| Position | 이 설정을 사용하여 요소의 위치를 직접 설정합니다. **top**, **left**, **width**, **height**, **rotation** 옵션 중 일부 또는 전체를 설정합니다. |

#### Background (element)

다음 옵션을 사용하여 요소의 배경을 설정합니다.

- **Color** - 배경색을 설정합니다.
- **Image** - 제공된 배경 이미지 중 하나를 사용하거나 [사용자 지정 이미지를 추가](#add-custom-images-to-elements)합니다.

이 옵션은 버튼 요소에는 적용되지 않습니다.

#### Border (element)

다음 옵션을 사용하여 요소의 테두리를 설정합니다.

- **Width** - 테두리 너비를 픽셀 단위로 설정합니다.
- **Color** - 테두리 색을 설정합니다. 이 옵션은 테두리 너비가 0보다 클 때만 표시됩니다.
- **Radius** - 요소 테두리에 둥근 모서리를 추가하고 곡선의 정도를 제어합니다.

#### Data links and actions

캔버스는 모든 요소에 대해 [데이터 링크](../../configure-data-links/index.md)와 액션을 지원합니다.

요소에 여러 데이터 링크나 액션을 추가하면 요소 툴팁에 나타나는 순서를 제어할 수 있습니다. 그렇게 하려면 링크나 액션을 클릭하여 원하는 위치로 끕니다.

다음 작업은 데이터 링크와 액션을 설정하는 방법을 설명합니다.

=== "Add data links"

    데이터 링크를 추가하려면 다음 단계를 따르세요.

    1. 인라인 편집을 활성화합니다.
    1. 데이터 링크를 추가할 요소를 클릭합니다.
    1. 인라인 편집기나 패널 편집기에서 **Selected element** 편집기를 펼칩니다.
    1. **Data links and actions** 섹션으로 스크롤하여 펼칩니다.
    1. **+ Add link**를 클릭합니다.
    1. 열리는 대화 상자에서 **Title**을 입력합니다.

        UI에 표시되는 사람이 읽을 수 있는 링크 레이블입니다. 필수 필드입니다.

    1. 연결할 **URL** 또는 변수를 입력합니다.

        데이터 링크 변수를 추가하려면 **URL** 필드를 클릭하고 `$`를 입력하거나 Ctrl+Space 또는 Cmd+Space를 눌러 사용 가능한 변수 목록을 확인합니다. 이 필드는 필수입니다.

    1. 링크를 새 탭에서 열려면 **Open in a new tab** 스위치를 토글합니다.
    1. 요소를 한 번 클릭하여 데이터 링크를 열려면 **One click** 스위치를 전환합니다.

        한 번에 하나의 데이터 링크 또는 액션에만 **One click**을 활성화할 수 있습니다.

    1. **Save**를 클릭하여 변경 사항을 저장하고 대화 상자를 닫습니다.
    1. 인라인 편집을 비활성화합니다.

=== "Add actions"

    액션을 추가하려면 다음 단계를 따르세요.

    1. 인라인 편집을 활성화합니다.
    1. 데이터 링크를 추가할 요소를 클릭합니다.
    1. 인라인 편집기나 패널 편집기에서 **Selected element** 편집기를 펼칩니다.
    1. **Data links and actions** 섹션까지 아래로 스크롤하여 펼칩니다.
    1. **+ Add action**을 클릭합니다.
        열리는 대화 상자에서 액션 옵션을 설정합니다.

        | 옵션 | 설명 |
        | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
        | Title | UI에 표시되는 사람이 읽을 수 있는 액션 레이블입니다. |
        | Confirmation message | 액션을 확인하거나 취소하는 설명 메시지입니다. |
        | One click | 요소를 한 번 클릭하여 액션을 트리거하려면 스위치를 전환합니다.</p><p>한 번에 하나의 데이터 링크 또는 액션에만 **One click**을 활성화할 수 있습니다. |
        | Connection | 액션의 HTTP 요청이 전송되는 방법을 지정합니다. **Direct from browser** 또는 설정된 데이터 소스를 통한 라우팅 중에서 선택합니다. |
        | Method | **POST** 또는 **GET** 중에서 선택합니다. |
        | URL | 연결할 요청 URL 또는 변수입니다.</p><p>변수를 추가하려면 **URL** 필드를 클릭하고 `$`를 입력하거나 Ctrl+Space 또는 Cmd+Space를 눌러 사용 가능한 변수 목록을 확인합니다. |
        | Variables | 유형 선택이 있는 **Key**와 **Name** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 변수를 추가합니다. 요청에 변수를 추가하려면 키 앞에 `$`를 붙입니다. 액션을 수행할 때 변수의 값을 설정할 수 있습니다. |
        | Query parameters | **Key**와 **Value** 쌍입니다. **+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
        | Headers | **Key**와 **Value** 쌍 및 **Content-Type**으로 구성됩니다.</p><p>**+** 아이콘을 클릭하여 필요한 만큼 키/값 쌍을 추가합니다. |
        | Content-Type | **application/json**, **text/plain**, **application/xml**, **application/x-www-form-urlencoded** 중에서 선택합니다. |
        | Body | 요청의 본문입니다. |

    1. **Save**를 클릭하여 변경 사항을 저장하고 대화 상자를 닫습니다.
    1. 인라인 편집을 비활성화합니다.

### Selected connection options

다음 옵션을 사용하여 선택한 연결의 스타일을 지정할 수 있습니다.

- **Color** - 연결 색을 설정합니다.
- **Size** - **Value** 필드에 숫자를 입력하여 연결의 크기를 제어합니다.
- **Radius** - 정도를 나타내는 값을 입력하여 연결에 곡선을 추가합니다.
- **Direction** - 화살촉의 모양을 제어합니다. 소스를 **Fixed** 또는 **Field** 중에서 선택합니다. 소스 유형과 관계없이 기본값은 **Forward**입니다.

    방향 소스가 **Fixed**이면 다음 중에서 선택합니다.

    - **Forward** - 화살촉이 연결을 그린 방향을 가리킵니다.
    - **Reverse** - 화살촉이 연결을 그린 방향의 반대 방향을 가리킵니다.
    - **Both** - 연결의 양쪽 끝에 화살촉을 추가합니다.
    - **None** - 화살촉을 제거합니다.

    방향 소스가 **Field**이면 숫자 값이 포함된 필드를 선택합니다.

    - **양수 값** - 정방향 화살표를 표시합니다.
    - **음수 값** - 역방향 화살표를 표시합니다.
    - **0** - 화살촉을 표시하지 않습니다.

- **Line style** - 선 스타일로 **Solid**, **Dashed**, **Dotted** 중에서 선택합니다.

### Standard options

패널 편집기 창의 **Standard options**를 사용하면 시각화에서 필드 데이터가 표시되는 방식을 변경할 수 있습니다. 표준 옵션을 설정하면 변경 사항이 모든 필드나 시리즈에 적용됩니다. 필드 표시를 더 세밀하게 제어하려면 [재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

| 옵션 | 설명 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit | 필드가 사용할 단위를 선택합니다. |
| Min/Max | 백분율 임계값 계산에 사용되는 최솟값과 최댓값을 설정하거나, 자동으로 계산되도록 이 필드를 비워 둡니다. |
| Field min/max | 필드의 최솟값이나 최댓값에 따라 Grafana가 각 필드의 최소 또는 최대를 개별적으로 계산하게 하려면 **Field min/max**를 활성화합니다. |
| Decimals | Grafana가 렌더링된 값에 포함하는 소수 자릿수를 지정합니다. |
| Display name | 모든 필드의 표시 제목을 설정합니다. 필드 제목에 변수를 사용할 수 있습니다. |
| Color scheme | 전체 시각화의 단일 색 또는 여러 색을 설정합니다. |
| No value | 필드 값이 비어 있거나 null일 때 Grafana가 표시할 내용을 입력합니다. 기본값은 하이픈(-)입니다. |

더 알아보려면 [표준 옵션 설정하기](../../configure-standard-options/index.md)를 참고하세요.

### Value mappings

값 매핑은 시각화에 데이터가 표시되는 방식을 변경하는 데 사용할 수 있는 기법입니다.

값 매핑마다 다음 옵션을 설정합니다.

- **Condition** - 표시 텍스트와 (선택적으로) 색에 매핑할 대상을 선택합니다.
    - **Value** - 특정 값
    - **Range** - 숫자 범위
    - **Regex** - 정규 표현식
    - **Special** - `Null`, `NaN`(숫자가 아님) 같은 특수 값이나 `true`, `false` 같은 불리언 값
- **Display text**
- **Color**(선택 사항)
- **Icon**(캔버스 전용)

더 알아보려면 [값 매핑 설정하기](../../configure-value-mappings/index.md)를 참고하세요.

### Field overrides

재정의를 사용하면 특정 필드나 시리즈의 시각화 설정을 맞춤 설정할 수 있습니다. 재정의 규칙을 추가하면 특정 필드 집합을 대상으로 하며 해당 필드가 표시되는 방식에 대한 여러 옵션을 정의할 수 있습니다.

다음 재정의 옵션 중에서 선택합니다.

| 옵션 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Fields with name | 사용할 수 있는 모든 필드의 목록에서 필드를 선택합니다. |
| Field with name matching regex | 정규 표현식으로 재정의할 필드를 지정합니다. |
| Fields with type | 문자열, 숫자, 시간 같은 유형으로 필드를 선택합니다. |
| Fields returned by query | A, B, C 같은 특정 쿼리가 반환한 모든 필드를 선택합니다. |
| Fields with values | **Min**, **Max**, **Count**, **Total** 같은 정의된 리듀서 조건이 반환한 모든 필드를 선택합니다. |

더 알아보려면 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

### Thresholds

임계값은 메트릭에 설정하는 값이나 제한으로, 이를 충족하거나 초과하면 시각적으로 반영됩니다. 임계값은 쿼리 결과에 따라 시각화의 스타일과 색을 조건부로 지정하는 한 가지 방법입니다.

임계값마다 다음 옵션을 설정합니다.

| 옵션 | 설명 |
| --------------- | -------------------------------------------- |
| Value | 각 임계값의 값을 설정합니다. |
| Thresholds mode | **Absolute**와 **Percentage** 중에서 선택합니다. |

더 알아보려면 [임계값 설정하기](../../configure-thresholds/index.md)를 참고하세요.
