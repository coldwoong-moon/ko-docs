<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-reports/report-settings/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 보고서 설정

**Dashboards > Reporting**에서 조직 전체 보고서 설정과 브랜딩 옵션을 설정할 수 있습니다.
이러한 설정은 현재 조직의 모든 보고서에 적용됩니다.

설정에 접근하려면 **Dashboards > Reporting**으로 이동하여 **Report settings** 버튼을 클릭합니다.
그러면 변경할 수 있는 **Report template settings** 드로어가 열립니다.

!!! note

    보고서 설정 드로어를 포함하여 새롭게 디자인된 보고 환경은 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 정식 출시되었습니다.

    자체 관리형 Grafana에서는 Grafana 설정 파일에서 `newShareReportDrawer` [기능 토글](../../../../setup-grafana/configure-grafana/index.md#feature_toggles)을 활성화합니다.

대시보드에서 직접 보고서를 만들 때 열리는 **Schedule report** 드로어에서도 이러한 설정으로 이동할 수 있습니다.

## 첨부 파일 설정

이 섹션의 옵션은 보고서 첨부 파일의 브랜딩과 테마를 제어합니다.

### PDF

- **Company logo** - 보고서 PDF에 표시되는 회사 로고입니다.
    URL을 지정하거나 파일을 업로드하여 설정합니다.
    최대 파일 크기는 3 MB입니다.
    설정하지 않으면 기본값은 Grafana 로고입니다. 지정한 URL이 유효하지 않으면 로고 이미지가 깨진 것으로 표시됩니다.

- **Theme** - 보고서에 첨부되는 PDF의 테마입니다.
    선택한 테마는 보고서를 만드는 중에 **Preview PDF**를 클릭하거나 대시보드에서 **Export as PDF** 옵션을 선택할 때 생성되는 PDF에도 적용됩니다.

    **Current**를 선택하면 보고서의 PDF는 보고서 작성자의 인스턴스 테마를 따르지만, 미리 보기와 내보낸 PDF는 사용자의 인스턴스 테마를 따릅니다.
    기본값은 **Light**입니다.

### PDF 머리글

!!! note

    PDF 머리글 옵션은 [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

    자체 관리형 Grafana Enterprise에서는 Grafana 설정 파일에서 `reportingHeaderSettings` [기능 토글](../../../../setup-grafana/configure-grafana/index.md#feature_toggles)을 활성화합니다.

PDF 머리글은 보고서 PDF의 모든 페이지 상단에 반복됩니다.
**PDF** 섹션에서 다음 스위치를 사용하여 머리글에 포함할 내용을 선택합니다.

- **Show header** - 보고서 이름과 PDF가 생성된 날짜를 표시합니다.
    기본적으로 켜져 있습니다.
- **Show dashboard title** - 페이지가 렌더링된 대시보드의 제목을 표시합니다.
    기본적으로 켜져 있습니다.
- **Show data time range** - 보고서에 있는 데이터의 절대 시간 범위를 표시합니다.
    기본적으로 켜져 있습니다.

스위치를 끄면 해당 항목은 어떤 페이지에도 더 이상 나타나지 않고 패널이 대신 그 공간을 차지합니다.
세 가지를 모두 끄면 보고서에 **Show template variables**가 선택되어 있지 않은 한 Grafana가 머리글 영역을 제거합니다.

이러한 스위치는 보고서 PDF와 테이블 데이터의 별도 PDF에 적용됩니다.
보고서를 만드는 중에 **Preview PDF**로 생성하는 PDF와 대시보드에서 **Export as PDF**로 생성하는 PDF에도 적용됩니다.

### PDF 바닥글

!!! note

    PDF 바닥글 옵션은 [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)뿐만 아니라 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서도 사용할 수 있습니다.

    자체 관리형 Grafana Enterprise에서는 Grafana 설정 파일에서 `reportingFooterSettings` [기능 토글](../../../../setup-grafana/configure-grafana/index.md#feature_toggles)을 활성화합니다.

PDF 바닥글은 보고서 PDF의 모든 페이지 하단에 반복됩니다.
기본적으로 왼쪽에 페이지 번호, 오른쪽에 회사 로고를 표시합니다.

**Footer** 섹션에서 이 기본값을 직접 구성한 일련의 항목으로 바꿀 수 있습니다.
각 텍스트 항목의 스타일을 개별적으로 지정할 수도 있습니다.
예를 들어 페이지 번호 옆에 기밀 표시를 추가하거나 페이지 가운데에 저작권 문구를 배치할 수 있습니다.

- **Font family** - 바닥글의 모든 텍스트 항목에 사용할 글꼴입니다.
    **Inter (Default)**, **Helvetica**, **Arial**, **Times New Roman**, **Georgia**, **Verdana**, **Trebuchet MS**, **Courier New** 중에서 선택합니다.
    개별 항목에 다른 글꼴을 설정할 수는 없습니다.

#### 바닥글 항목

Grafana는 바닥글 항목을 목록에 나타나는 순서대로 왼쪽에서 오른쪽으로 출력합니다.
목록에는 페이지 번호, 유연한 여백, 로고라는 기본 항목이 이미 들어 있을 수 있습니다.
직접 항목을 추가하기 전에 원하지 않는 항목을 제거하세요.

최대 10개의 항목을 추가할 수 있으며 같은 유형의 항목을 두 번 이상 추가할 수 있습니다.
모든 항목을 제거하면 보고서는 페이지 번호와 회사 로고로 된 기본 바닥글로 돌아갑니다.

| 항목 | 설명 | 옵션 |
| ---- | ----------- | ------- |
| Page number | `Page 2/8`처럼 현재 페이지와 전체 페이지 수를 출력합니다. | [텍스트 스타일](#text-styling-options) |
| Date | PDF가 생성된 날짜를 출력합니다. | <ul><li>`dd/MM/yyyy`, `MM/dd/yyyy`, `MM/yyyy` 날짜 형식. 기본값은 `dd/MM/yyyy`</li><li>[텍스트 스타일](#text-styling-options)</li></ul> |
| Fixed text | 저작권 고지나 문서 분류처럼 입력한 텍스트를 출력합니다. 텍스트는 50자로 제한되며 `<`와 `>` 문자는 허용되지 않습니다. | [텍스트 스타일](#text-styling-options) |
| Logo | [PDF](#pdf) 섹션의 **Company logo** 설정에 있는 로고를 출력합니다. | **Small (24px)**, **Medium (36px)**, **Large (48px)**, **Extra large (64px)** 크기. 기본값은 **Medium (36px)** |
| Flex spacer | 아무것도 출력하지 않고 양쪽의 항목을 서로 밀어냅니다. 항목을 페이지의 왼쪽, 가운데, 오른쪽에 정렬하려면 여백을 사용합니다. | 없음 |

왼쪽에 날짜, 가운데에 레이블, 오른쪽에 페이지 번호를 배치하려면 다섯 개 항목을 다음 순서로 배열합니다.
**Date**, **Flex spacer**, **Fixed text**, **Flex spacer**, **Page number**.

#### 텍스트 스타일 옵션

페이지 번호, 날짜, 고정 텍스트 항목에는 각각 고유한 스타일 옵션이 있습니다.
옵션을 열려면 항목 옆의 톱니바퀴 아이콘을 클릭합니다.

- **Size** - 항목의 글꼴 크기(픽셀)입니다.
    8, 10, 12, 14, 16, 18 중에서 선택합니다.
- **Weight** - **Normal** 또는 **Bold**를 선택합니다.
- **Style** - **Normal** 또는 **Italic**을 선택합니다.
- **Color** - 색상 선택기에서 색상을 선택하거나 `#FF0000` 같은 16진수 색상 코드를 입력합니다.

옵션을 지우면 항목이 기본 스타일로 돌아갑니다.
기본 글꼴 크기는 보고서의 **Zoom** 설정에 따라 조정되므로 모든 확대/축소 수준에서 텍스트를 읽을 수 있습니다.

#### PDF 바닥글 사용자 지정하기

PDF 바닥글을 사용자 지정하려면 다음 단계를 따릅니다.

1. **Dashboards > Reporting**으로 이동하여 **Report settings**를 클릭합니다.
1. **Attachment settings** 아래에서 **Footer** 섹션으로 이동합니다.
1. 유지하지 않을 항목은 각 항목 옆의 휴지통 아이콘을 클릭하여 제거합니다.
1. **+ Add footer item**을 클릭하고 항목 유형을 선택합니다.
1. 항목을 설정합니다.

    고정 텍스트 항목의 경우 텍스트를 입력합니다.
    날짜 항목의 경우 날짜 형식을 선택합니다.
    로고 항목의 경우 크기를 선택합니다.

1. 바닥글에 넣을 각 항목에 대해 앞의 두 단계를 반복합니다.
1. **Save**를 클릭합니다.

바닥글을 편집하는 동안 다음도 수행할 수 있습니다.

- 페이지 번호, 날짜, 고정 텍스트 항목에 텍스트 스타일 옵션을 적용합니다. 자세한 내용은 [텍스트 스타일 옵션](#text-styling-options)을 참고하세요.
- 바닥글 순서를 변경합니다.
    각 항목 옆의 위쪽 및 아래쪽 화살표를 사용합니다.

Grafana가 생성하는 다음 보고서부터 업데이트된 바닥글을 사용합니다.
더 빨리 확인하려면 보고서를 만드는 중에 **Preview PDF**를 클릭합니다.

바닥글은 보고서 PDF, 그리고 보고서를 만드는 중에 **Preview PDF**로 생성하는 PDF와 대시보드에서 **Export as PDF**로 생성하는 PDF에 적용됩니다.
테이블 데이터의 별도 PDF는 이러한 설정의 영향을 받지 않습니다.
항상 페이지 번호와 회사 로고를 출력합니다.

### 포함된 이미지

- **Theme** - 이메일에 포함되는 대시보드 이미지의 테마입니다.
    **Current**를 선택하면 보고서의 이미지는 보고서 작성자의 인스턴스 테마를 따릅니다. 보고서 작성자가 테마를 설정하지 않았으면 팀, 조직, 서버 테마가 사용됩니다. 자세한 내용은 [Grafana UI 테마 변경하기](../../../../administration/organization-preferences/index.md#change-grafana-ui-theme)를 참고하세요.
    기본값은 **Dark**입니다.

## 이메일 브랜딩

- **Company logo** - 보고서 이메일에 표시되는 회사 로고입니다. URL을 지정하거나 파일을 업로드하여 설정합니다. 최대 파일 크기는 3 MB입니다. 설정하지 않으면 기본값은 Grafana 로고입니다. 지정한 URL이 유효하지 않으면 로고 이미지가 깨진 것으로 표시됩니다.
- **Email footer** - 보고서 이메일에 바닥글 링크를 추가하려면 **Sent by**를, 생략하려면 **None**을 선택합니다.
- **Footer link text** - 보고서 이메일 바닥글에 있는 링크의 텍스트입니다. 기본값은 `Grafana`입니다.
- **Footer link URL** - 보고서 이메일 바닥글의 링크입니다.

현재 API는 이메일 로고와 보고서 로고에 이름이 같은 파일을 동시에 업로드하는 것을 허용하지 않습니다.
그래도 두 단계로 나누어 각 로고에 같은 파일을 따로 업로드할 수 있습니다.
