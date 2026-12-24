<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-reports/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 보고서 만들고 관리하기

!!! note

    새롭게 설계된 보고 경험은 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 정식으로 사용할 수 있습니다.

    자체 관리형 Grafana에서는 Grafana 설정 파일에서 `newShareReportDrawer` [기능 토글](../../../setup-grafana/configure-grafana/index.md#feature_toggles)을 활성화합니다.

**Reporting**을 사용하면 모든 대시보드에서 자동화된 예약 이메일을 보낼 수 있습니다.
이러한 보고서의 여러 요소를 설정하고 PDF 및 CSV 파일을 생성할 수 있습니다.
보고서에 사용되는 대시보드를 변경하면 다음에 보고서를 보낼 때 반영됩니다.

[Image: 보고서 설정 화면](https://grafana.com/media/docs/grafana/dashboards/screenshot-report-config-v12.0.png)

## 요구 사항

Grafana Enterprise의 경우 Reporting 기능에는 다음 요구 사항이 있습니다.

- 보고서를 보내려면 SMTP가 설정되어 있어야 합니다. 자세한 내용은 [SMTP 설정 문서](../../../setup-grafana/configure-grafana/index.md#smtp)를 참고하세요.
- [Grafana 이미지 렌더러 서비스](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)가 설정되어 있어야 합니다. 자세한 내용은 [이미지 렌더링](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)을 참고하세요.

### 렌더링 설정

기본적으로 10MB보다 큰 첨부 파일(PDF, CSV 파일, 포함된 이미지)은 전송되지 않으며, 이를 통해 이메일 서버가 이메일을 거부하는 것을 방지합니다.
[보고 설정](../../../setup-grafana/configure-grafana/enterprise-configuration/index.md#max_attachment_size_mb)에서 이 제한을 늘리거나 줄일 수 있습니다.

보고서 파일이 생성되면 Grafana `data` 폴더의 해당 폴더(`csv`, `pdf`, `png`)에 임시로 기록됩니다.
백그라운드 작업이 10분마다 실행되어 임시 파일을 제거합니다.
`ini` 파일에서 [`temp_data_lifetime`](../../../setup-grafana/configure-grafana/index.md#temp_data_lifetime) 설정을 구성하여 파일을 제거하기 전까지 보관하는 기간을 설정할 수 있습니다.

## 접근 제어

기본적으로 조직 관리자만 보고서를 만들 수 있습니다.
[역할 기반 접근 제어(RBAC)](../../../administration/roles-and-permissions/access-control/index.md)를 사용하여 보고서를 만들 수 있는 사람을 사용자 지정할 수 있습니다.

[RBAC](../../../administration/roles-and-permissions/access-control/index.md)가 활성화되면 보고서를 만들고 관리하는 데 관련 [권한](../../../administration/roles-and-permissions/index.md)이 있어야 합니다.
어떤 권한이 필요한지 알아보려면 해당 가이드를 참고하세요.

## 보고서 생성하기

보고서 만들기 과정은 여러 단계로 이루어져 있지만 이러한 단계를 순서대로 완료할 필요는 없습니다.

처음 만드는 과정의 어느 시점에서든 보고서를 초안으로 저장할 수도 있습니다.

대시보드에서 직접 만들거나 **Reporting** 페이지에서 만들 수 있습니다.
각 옵션에 대한 안내를 보려면 다음 탭 중 하나를 선택하세요.

보고서를 만들려면 다음 단계를 따릅니다.

=== "Create a report directly from a dashboard"

    1. 메인 메뉴에서 **Dashboards**를 클릭합니다.
    1. 보고서를 만들려는 대시보드로 이동합니다.
    1. 대시보드 오른쪽 위 모서리에 있는 **Share** 드롭다운 목록을 클릭합니다.
    1. **Schedule report**를 클릭합니다.

        **Schedule report** 서랍이 열립니다. 이 대시보드를 사용하는 다른 보고서가 서랍에 나열됩니다. **See all reports**를 클릭하여 모든 대시보드에서 생성된 보고서의 전체 목록이 있는 **Reporting**으로 이동할 수도 있습니다.

    1. **+ Create a new report**를 클릭합니다.
    1. 필요하면 보고서 이름을 업데이트합니다.

        기본적으로 보고서 이름은 대시보드의 이름입니다.

    1. 필요에 따라 보고서의 각 섹션을 펼치고 작성합니다.
        - [대시보드](#1-dashboards)
        - [일정](#2-schedule)
        - [이메일 설정](#3-email-settings)
        - [수신자](#4-recipients)
        - [첨부 파일](#5-attachments)
    1. **Schedule report** 서랍 아래쪽에 있는 다음 버튼 중 하나를 클릭합니다.
        - 다음 옵션에 접근하는 메뉴 아이콘:
            - **Download CSV**
            - **Preview PDF**
            - **[Report settings](report-settings/index.md)** - 새 브라우저 탭에서 **Reporting**으로 이동하고, 조직 수준 보고서 설정을 구성할 수 있는 **Report template settings** 서랍을 엽니다.
        - **Send preview** - 원하는 수신자에게 보고서 미리 보기를 보냅니다. 보고서 수신자를 사용하도록 선택할 수 있습니다.

            [Image: Send preview 모달](https://grafana.com/media/docs/grafana/dashboards/screenshot-send-preview-v12.0.png)

        - **Schedule report** - 설정한 일정에 따라 보고서가 전송됩니다.
        - **Save draft** - 필수 필드가 누락되어 있더라도 보고서를 처음 만드는 과정의 어느 시점에서든 초안을 저장할 수 있습니다. 초안인 동안에는 보고서가 일정에 따라 전송되지 않습니다.

        보고서를 예약하거나 초안으로 저장하지 않고 서랍 위쪽의 **x**를 클릭하면 보고서가 삭제됩니다. 이 작업은 되돌릴 수 없습니다.

    1. 보고서 설정을 마치면 **Schedule report** 서랍 위쪽의 **x**를 클릭하여 닫습니다.

=== "Create a report from Reporting"

    1. 메인 메뉴에서 **Dashboards > Reporting**을 클릭합니다.
    1. **+ Create a new report**를 클릭합니다.

        **Schedule report** 서랍이 열립니다.

    1. 보고서의 이름을 입력합니다.
    1. 필요에 따라 보고서의 각 섹션을 펼치고 작성합니다.
        - [대시보드](#1-dashboards)
        - [일정](#2-schedule)
        - [이메일 설정](#3-email-settings)
        - [수신자](#4-recipients)
        - [첨부 파일](#5-attachments)
    1. **Schedule report** 서랍 아래쪽에 있는 다음 버튼 중 하나를 클릭합니다.
        - 다음 옵션에 접근하는 메뉴 아이콘:
            - **Download CSV**
            - **Preview PDF**
            - **[Report settings](report-settings/index.md)** - 조직 수준 보고서 설정을 구성할 수 있는 **Report template settings** 서랍을 엽니다.
        - **Send preview** - 원하는 수신자에게 보고서 미리 보기를 보냅니다. 보고서 수신자를 사용하도록 선택할 수 있습니다.

            [Image: Send preview 모달](https://grafana.com/media/docs/grafana/dashboards/screenshot-send-preview-v12.0.png)

        - **Schedule report** - 설정한 일정에 따라 보고서가 전송됩니다.
        - **Save draft** - 필수 필드가 누락되어 있더라도 보고서를 처음 만드는 과정의 어느 시점에서든 초안을 저장합니다. 초안인 동안에는 보고서가 일정에 따라 전송되지 않습니다.

        보고서를 예약하거나 초안으로 저장하지 않고 서랍 위쪽의 **x**를 클릭하면 보고서가 삭제됩니다. 이 작업은 되돌릴 수 없습니다.

    1. 보고서 설정을 마치면 **Schedule report** 서랍 위쪽의 **x**를 클릭하여 닫습니다.

### 1. 대시보드

이 단계에서는 보고서의 기반이 되는 대시보드와 해당 대시보드의 변수 및 시간 범위를 선택합니다.
옵션은 다음과 같습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Source dashboard(필수) | 보고서를 생성할 대시보드를 선택하거나 업데이트합니다. 대시보드에서 직접 보고서를 만든 경우 이 필드에는 현재 대시보드의 이름이 이미 채워져 있습니다. |
| [Time range](#time-range) | 보고서 시간 범위를 업데이트합니다. 대시보드에서 직접 보고서를 만든 경우 기본 시간 범위는 대시보드의 시간 범위입니다. 그렇지 않으면 기본 시간 범위는 **Last 6 hours**입니다. |
| [Customize template variables](#customize-template-variables) | 선택한 대시보드의 변수 값을 선택하고 사용자 지정합니다. 이 섹션은 대시보드에 변수가 있는 경우에만 표시됩니다. |
| + Add dashboard | 보고서에 대시보드를 더 추가합니다. |

#### Time range

**Time range** 필드를 비워 두면 보고서는 대시보드에 저장된 시간 범위를 사용합니다.
선택적으로 **Time range** 필드에서 설정하여 보고서의 시간 범위를 변경할 수 있습니다.
지정하면 사용자 지정 시간 범위가 보고서 대시보드의 시간 범위를 재정의합니다.

#### 템플릿 변수 사용자 지정하기

대시보드에 대한 보고서별 템플릿 변수를 설정합니다.
선택한 변수는 대시보드의 변수를 재정의합니다.
템플릿 변수 사용에 대한 자세한 내용은 [변수](../variables/index.md)를 참고하세요.

보고서와 함께 저장된 쿼리 변수는 해당 쿼리의 결과가 바뀌면 최신 상태가 아닐 수 있습니다.
예를 들어 템플릿 변수가 호스트 이름 목록을 쿼리하는데 새 호스트 이름이 추가되면 보고서에 포함되지 않습니다.
이런 경우 보고서에서 선택한 변수를 수동으로 업데이트해야 합니다.
템플릿 변수에 **All** 값을 선택하거나 대시보드의 원래 변수 선택을 유지하면 새 값이 추가될 때 보고서가 최신 상태로 유지됩니다.

이 옵션은 대시보드에 변수가 있는 경우에만 표시됩니다.

### 2. 일정

이 단계에서는 일정 정보를 설정합니다.
옵션은 선택한 빈도에 따라 다릅니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Schedule | 다음 중 하나를 선택합니다.<ul><li>**Send now**는 보고서를 저장한 직후 전송합니다. 이후 특정 시점에 보고서 전송을 중지하려면 종료 날짜를 추가합니다.</li><li>**Send later**는 나중 날짜로 보고서를 예약합니다. 이 옵션을 선택하면 필수 옵션인 **Start date**, **Start time**, **Time zone**이 표시됩니다.</li></ul> |
| Frequency | 보고서를 한 번만 보내거나, 매시간, 매일, 매주, 매월 반복하거나, 사용자 지정 간격으로 보내도록 예약할 수 있습니다. |
| Start date | 보고서 전송을 시작할 날짜를 설정합니다. |
| Start time | 보고서 전송을 시작할 시간을 설정합니다. |
| [Time zone](#time-zone) | 보고서의 시간대를 설정합니다. |
| End date | 보고서 전송을 중지할 날짜를 설정합니다. 이 필드를 비워 두면 보고서가 무기한 전송됩니다. |
| Send only from Monday to Friday | 빈도가 매시간 또는 매일인 보고서의 경우 월요일부터 금요일까지만 전송하도록 선택할 수 있습니다. |
| Send on the last day of the month | 월간 빈도로 보고서를 예약하고 시작 날짜를 29일에서 31일 사이로 설정하면 해당 날짜가 있는 달에만 보고서가 전송됩니다. 매월 보고서를 보내려면 **Send on the last day of the month** 옵션을 선택합니다. 그러면 그 달의 일수와 관계없이 매월 마지막 날에 보고서가 전송됩니다. |

#### 시간대

보고서는 생성의 기반이 되는 대시보드의 시간대를 사용합니다.
대시보드를 특정 시간대로 설정하여 보고서의 시간대를 제어할 수 있습니다.
이는 모든 사용자에 대한 대시보드 표시에 영향을 준다는 점에 유의하세요.

대시보드에 **Browser Time** 설정이 있으면 해당 대시보드에서 생성된 보고서는 Grafana 서버의 시간대를 사용합니다.
따라서 이 시간대는 보고서를 만들거나 받는 사용자의 시간대와 일치하지 않을 수 있습니다.
특정 시간대를 사용하려면 **Browser Time** 대신 고정된 시간대로 대시보드를 저장하세요.

각 대시보드의 시간대 설정은 [시간 범위 컨트롤](../use-dashboards/index.md#set-dashboard-time-range)에서 볼 수 있습니다.

### 3. 이메일 설정

이 단계에서는 보고서 이메일을 설정합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Email subject | 이 필드를 비워 두면 보고서 이름이 이메일 제목으로 사용됩니다. |
| Message | 보고서 이메일의 메시지 본문입니다. |
| Reply-to-email address | 이메일의 **Reply to** 필드에 나타나는 주소입니다. |
| Include a dashboard link | 보고서 이메일에 대시보드 링크를 포함합니다. |
| Embed dashboard image | 수신자가 한눈에 볼 수 있도록 대시보드 이미지가 포함된 보고서 이메일을 보냅니다. |

### 4. 수신자

보고서를 받을 사람이나 팀의 이메일 주소를 쉼표나 세미콜론으로 구분하여 입력합니다.

### 5. 첨부 파일

이 단계에서는 하나 이상의 보고서 첨부 옵션을 선택합니다.
여러 옵션을 선택할 수 있지만 _최소 하나_ 는 선택해야 합니다.

- **Attach the report as a PDF** - 보고서를 하나의 PDF 파일로 첨부합니다.
- **[Attach a separate PDF of table data](#table-data-in-pdf)** - 선택한 대시보드의 각 테이블 패널에 대해 별도의 PDF 파일을 보고서 이메일에 첨부합니다. 공개 미리 보기 전용입니다.
- **Attach a CSV file of table panel data** - 선택한 대시보드의 각 테이블 패널에 대해 CSV 파일을 보고서 이메일에 첨부합니다.

#### PDF 형식

PDF 첨부 파일을 선택한 경우 다음 서식 옵션을 설정합니다.

| 옵션 | 설명 |
|---------------------------------|-------------------------------------------------------------------------------------------------|
| Orientation | 보고서 방향을 **Portrait** 또는 **Landscape**로 설정합니다. 예를 보려면 [레이아웃 및 방향 표](#layout-and-orientation)를 참고하세요. |
| Layout | 다음 중 하나를 선택합니다.<ul><li>**Simple** - 각 패널을 PDF 전체 너비로 렌더링합니다.</li><li>**Grid** - 소스 대시보드와 같은 패널 배치와 너비로 PDF를 렌더링합니다.</li></ul>예를 보려면 [레이아웃 및 방향 표](#layout-and-orientation)를 참고하세요. |
| Zoom | 확대하여 PDF의 텍스트를 크게 하거나 축소하여 패널당 더 많은 데이터(테이블 열 등)를 봅니다. |
| Combine all dashboard PDFs in one file | 보고서에 포함된 모든 대시보드에 대해 하나의 PDF 파일을 생성하려면 체크박스를 클릭합니다. 이 옵션은 보고서에 대시보드가 여러 개 있는 경우에만 표시됩니다. |
| Show template variables | 대시보드 변수를 표시하려면 체크박스를 클릭합니다. 이 옵션은 보고서에 변수가 있는 경우에만 표시됩니다. |
| [Include table data as PDF appendix](#table-data-in-pdf) | 보고서 PDF에 대시보드 테이블 데이터의 부록을 추가합니다. 대시보드 PDF에 표시할 수 있는 것보다 많은 데이터가 테이블 시각화에 있을 때 유용합니다. _공개 미리 보기 전용입니다._ |

이러한 옵션은 하나의 보고서에 적용됩니다.
조직의 모든 보고서에 대해 PDF 머리글과 바닥글에 나타날 항목을 선택하려면 [보고 설정](report-settings/index.md)을 참고하세요.

##### 레이아웃 및 방향

| 레이아웃 | 방향 | 설명 | 미리 보기 |
| ------ | ----------- | --------------------------------------------------------------------------------------------------------- | ------------ |
| Simple | Portrait | 페이지당 패널 세 개가 있는 세로 모드 A4 페이지를 생성합니다. | [Image: 세로 방향의 Simple 레이아웃](https://grafana.com/static/img/docs/enterprise/reports_portrait_preview.png) |
| Simple | Landscape | 페이지당 패널 하나가 있는 가로 모드 A4 페이지를 생성합니다. | [Image: 가로 방향의 Simple 레이아웃](https://grafana.com/static/img/docs/enterprise/reports_landscape_preview.png) |
| Grid | Portrait | 원본 대시보드와 같은 방식으로 패널이 배치된 세로 모드 A4 페이지를 생성합니다. | [Image: 세로 방향의 Grid 레이아웃](https://grafana.com/static/img/docs/enterprise/reports_grid_portrait_preview.png) |
| Grid | Landscape | 원본 대시보드와 같은 방식으로 패널이 배치된 가로 모드 A4 페이지를 생성합니다. | [Image: 가로 방향의 Grid 레이아웃](https://grafana.com/static/img/docs/enterprise/reports_grid_landscape_preview.png) |

#### PDF의 테이블 데이터

!!! note

    [Grafana 이미지 렌더러 서비스](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)를 사용하는 [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 공개 미리 보기(`pdfTables` 기능 토글)로 사용할 수 있습니다.

대시보드 PDF에 표시할 수 있는 것보다 많은 데이터가 테이블 시각화에 있을 때 다음 두 옵션 중 하나를 선택하여 보고서에서 모든 테이블 시각화 데이터를 PDF로 볼 수 있습니다.

- **Include table data as PDF appendix** - 대시보드 PDF에 부록을 추가합니다.
- **Attach a separate PDF of table data** - 별도의 PDF 파일을 생성합니다.

## API를 사용하여 보고서 보내기

HTTP API의 [보고서 보내기](../../../developer-resources/api-reference/http-api/api-legacy/reporting.md#send-a-report) 엔드포인트를 사용하여 프로그래밍 방식으로 보고서를 보낼 수 있습니다.

## 보고서 관리하기

**Reporting** 페이지에서 모든 보고서를 보고 관리하며 새 보고서를 만들 수 있습니다.

[Image: Reporting 페이지](https://grafana.com/media/docs/grafana/dashboards/screenshot-reporting-page-v12.0.png)

또는 어떤 대시보드에서든 해당 대시보드에서 생성된 보고서를 보고 관리하며 새 보고서를 만들 수 있습니다.
대시보드별 목록에서 모든 보고서 목록으로 이동할 수도 있습니다.

[Image: 기존 보고서가 있는 열린 Report schedule 서랍](https://grafana.com/media/docs/grafana/dashboards/screenshot-report-drawer-v12.0.png)

### 보고서 편집하기

보고서를 편집하려면 다음 단계를 따릅니다.

1. 다음 중 하나를 수행합니다.
    - 메인 메뉴에서 **Dashboards > Reporting**을 클릭합니다.
    - 보고서가 생성된 대시보드로 이동하여 **Share > Schedule report**를 클릭합니다.

1. 업데이트하려는 보고서의 행을 클릭합니다.
1. 필요한 사항을 변경합니다.
1. **Update report**를 클릭합니다.
1. 서랍 위쪽의 **x**를 클릭하여 닫습니다.

### 보고서 일시 중지 또는 재개하기

보고서 목록 뷰에서 보고서 전송을 일시 중지하고 재개할 수 있습니다.
이렇게 하려면 다음 단계를 따릅니다.

1. 다음 중 하나를 수행합니다.
    - 메인 메뉴에서 **Dashboards > Reporting**을 클릭합니다.
    - 보고서가 생성된 대시보드로 이동하여 **Share > Schedule report**를 클릭합니다.

1. 업데이트하려는 보고서의 행에서 다음 중 하나를 수행합니다.
    - 일시 중지 아이콘을 클릭합니다 - 재개할 때까지 보고서가 일정에 따라 전송되지 않습니다.
    - 재개 아이콘을 클릭합니다 - 보고서가 이전 일정대로 재개됩니다.

**Update report** 서랍에서도 보고서를 일시 중지하거나 재개할 수 있습니다.

### 보고서 삭제하기

보고서를 삭제하려면 다음 단계를 따릅니다.

1. 다음 중 하나를 수행합니다.
    - 메인 메뉴에서 **Dashboards > Reporting**을 클릭합니다.
    - 보고서가 생성된 대시보드로 이동하여 **Share > Schedule report**를 클릭합니다.

1. 업데이트하려는 보고서의 행에서 휴지통 아이콘을 클릭합니다.
1. **Delete**를 클릭하여 확인합니다.

**Update report** 서랍에서도 보고서를 삭제할 수 있습니다.

보고서 삭제는 되돌릴 수 없습니다.

## Reporting 문제 해결하기

문제를 해결하고 더 많은 로그 정보를 얻으려면 설정 파일에서 디버그 로깅을 활성화합니다.
자세한 내용은 [로그 필터 설정 문서](../../../setup-grafana/configure-grafana/index.md#filters)를 참고하세요.

```bash
[log]
filters = rendering:debug,report.api:debug,report.render:debug,report.scheduler:debug,report.sender:debug,report.service:debug
```

### 예약된 보고서의 실행이 중지됨

마지막으로 편집한 사용자의 계정을 비활성화하거나 삭제하면 예약된 보고서의 실행이 중지됩니다.

예약 실행을 복원하려면 활성 사용자가 [보고서를 편집하고](#edit-reports) **Update report**를 클릭하도록 합니다.
