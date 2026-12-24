<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/share-dashboards-panels/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드와 패널 공유하기

Grafana를 사용하면 조직 내 다른 사용자와, 특정 상황에서는 웹에 공개적으로 대시보드와 패널을 공유할 수 있습니다. 다음을 사용하여 공유할 수 있습니다.

- 조직 내부 및 외부 사용자와의 직접 링크
- 스냅숏
- 임베드
- PDF
- PNG 이미지 파일
- JSON 파일
- 보고서
- 라이브러리 패널

직접 링크로 렌더링된 이미지를 보려면 승인된 뷰어 권한이 있어야 합니다. Grafana 인스턴스에 익명 접근 권한이 활성화되어 있지 않으면 임베드된 링크를 볼 때도 같은 권한이 필요합니다.

!!! note

    익명 접근 권한은 Grafana Cloud에서 사용할 수 없습니다. 이 기능은 Grafana Enterprise와 Grafana 오픈 소스에서만 지원됩니다.

## 대시보드 공유하기

다음 방법으로 대시보드를 공유할 수 있습니다.

- [링크로 내부에 공유](#share-an-internal-link)
- [누구나 또는 특정 사용자와 외부로 공유](#share-an-external-link)
- [보고서로 공유](#schedule-a-report)
- [스냅숏으로 공유](#share-a-snapshot)
- [PDF 내보내기](#export-a-dashboard-as-pdf)
- [JSON 파일 내보내기](#export-a-dashboard-as-code)
- [이미지 내보내기](#export-a-dashboard-as-an-image)

링크나 이메일로 대시보드를 외부에 공유하면 해당 대시보드가 공유 대시보드 목록에 포함됩니다. 목록을 보고 이러한 대시보드를 관리하려면 **Dashboards > Shared dashboards**로 이동합니다.

!!! note

    대시보드를 변경했다면 공유하기 전에 변경 사항을 저장했는지 확인하세요.

### 내부 링크 공유하기

조직 내에서 맞춤 설정된 대시보드 직접 링크를 공유하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share internally**를 선택합니다.
1. (선택 사항) 열리는 **Share internally** 서랍에서 다음 옵션을 설정합니다.
    - **Lock time range** - 현재 상대 시간 범위를 절대 시간 범위로 변경합니다. 이 옵션은 기본적으로 활성화되어 있습니다.
    - **Shorten link** - 대시보드 링크를 단축합니다. 이 옵션은 기본적으로 활성화되어 있습니다.
1. 대시보드의 테마를 선택합니다. **Current**, **Dark** 또는 **Light** 중에서 선택합니다.
1. **Copy link**를 클릭합니다.
1. 링크를 볼 권한이 있는 Grafana 사용자에게 복사한 링크를 보냅니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

#### 내부 링크 빠르게 공유하기

내부 링크를 맞춤 설정한 후에는 다음 단계를 따라 빠르게 공유할 수 있습니다.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 드롭다운 목록 아이콘이 아니라 **Share** 버튼을 클릭하여 단축 링크를 복사합니다.

이 링크에는 시간 범위 잠금이나 테마처럼 이전에 설정한 모든 맞춤 설정이 포함됩니다. 맞춤 설정은 브라우저 범위에 저장됩니다.

### 외부 링크 공유하기

외부 공유 대시보드를 사용하면 누구와나 Grafana 대시보드를 공유할 수 있습니다. Grafana 조직에 대한 접근 권한 없이도 대시보드를 모두에게 공개하려는 경우에 유용합니다.

외부 공유 대시보드를 설정하고 관리하는 방법은 [외부 공유 대시보드](shared-dashboards.md)에서 알아보세요.

### 보고서 예약하기

!!! note

    이 기능은 Grafana Enterprise에서만 사용할 수 있습니다.

대시보드를 보고서로 공유하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Schedule a report**를 선택합니다.
1. [보고서를 설정](https://grafana.com/docs/grafana/latest/visualizations/dashboards/create-reports/#create-a-report)합니다.
1. 일정 설정에 따라 이 단계에서 표시되는 옵션이 다릅니다. **Schedule send** 또는 **Send now**를 클릭합니다.

보고서를 초안으로 저장할 수도 있습니다.

보고서를 관리하려면 **Dashboards > Reporting > Reports**로 이동합니다.

### 스냅숏 공유하기

대시보드 스냅숏은 쿼리와 패널 링크 같은 민감한 데이터를 제거하고 보이는 메트릭과 시리즈 이름만 남긴 채 대시보드를 공개적으로 공유합니다. 링크가 있는 사람은 누구나 스냅숏에 접근할 수 있습니다.

로컬 인스턴스나 [snapshots.raintank.io](http://snapshots.raintank.io)에 스냅숏을 게시할 수 있습니다. 후자는 외부 Grafana 인스턴스에 대시보드 스냅숏을 게시할 수 있게 해 주는 Grafana Labs의 무료 서비스입니다. 링크가 있는 사람은 누구나 볼 수 있습니다. 일정 기간이 지난 후 스냅숏을 제거하려면 만료 시간을 설정할 수 있습니다.

!!! note

    snapshots.raintank.io 옵션은 Grafana Cloud에서 기본적으로 비활성화되어 있습니다. [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#external_enabled)을 업데이트하여 이 기능을 활성화할 수 있습니다.

조직에서 공유한 다른 스냅숏을 보려면 기본 메뉴에서 **Dashboards > Snapshots**로 이동합니다.

대시보드를 누구와나 스냅숏으로 공유하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share snapshot**을 선택합니다.
1. 열리는 **Share snapshot** 서랍의 **Snapshot name** 필드에 스냅숏을 설명하는 제목을 입력합니다.
1. 스냅숏의 만료 옵션으로 다음 중 하나를 선택합니다.
    - **1 Hour**
    - **1 Day**
    - **1 Week**
    - **Never**
1. **Publish snapshot** 또는 **Publish to snapshots.raintank.io**를 클릭합니다.

    Grafana가 스냅숏의 링크를 생성합니다. 사용자 지정 패널이 포함된 대시보드 스냅숏은 snapshot.raintank.io에 게시할 수 없습니다.

1. **Copy link**를 클릭하고 조직 내에서 또는 웹에 공개적으로 공유합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

#### 대시보드 스냅숏 삭제하기

대시보드 스냅숏을 삭제하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards > Snapshots**로 이동합니다.
1. 삭제하려는 스냅숏이 맞는지 확인하려면 스냅숏 행에서 **View**를 클릭합니다.

    같은 대시보드의 패널 스냅숏과 대시보드 스냅숏은 URL이 비슷해 보이므로 먼저 확인하면 구분하는 데 도움이 됩니다.

1. 삭제하려는 스냅숏 옆의 빨간색 **x**를 클릭합니다.

스냅숏이 즉시 삭제됩니다. 이를 확인하려면 브라우저 캐시를 지우거나 비공개 또는 시크릿 브라우저를 사용해야 할 수 있습니다.

## 대시보드 내보내기

대시보드를 링크, 보고서, 스냅숏으로 공유하는 것 외에도 PDF나 JSON 파일로 내보낼 수 있습니다.

### 대시보드를 PDF로 내보내기

!!! note

    이 기능은 Grafana Enterprise에서만 사용할 수 있습니다.

현재 상태의 대시보드를 PDF로 내보내려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 내보내려는 대시보드를 엽니다.
1. 도구 모음에서 **Export** 드롭다운을 클릭하고 **Export as PDF**를 선택합니다.
1. 열리는 **Export dashboard PDF** 서랍에서 PDF 방향으로 **Landscape** 또는 **Portrait**를 선택합니다.
1. PDF 레이아웃으로 **Grid** 또는 **Simple**을 선택합니다.
1. **Zoom** 수준을 설정합니다. 확대하면 텍스트가 커지고, 축소하면 패널마다 더 많은 데이터(테이블 열 등)를 볼 수 있습니다.
1. **Generate PDF**를 클릭합니다.

    PDF가 다른 탭에서 열리며 여기에서 다운로드할 수 있습니다.

1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

### 대시보드를 코드로 내보내기

나중에 대시보드를 가져올 수 있도록 레이아웃, 변수, 스타일, 데이터 소스, 쿼리 등 필요한 모든 것이 포함된 Grafana JSON 파일을 내보냅니다.
JSON 파일을 내보내려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 내보내려는 대시보드를 엽니다.
1. 도구 모음에서 **Export** 아이콘을 클릭하고 **Export as code**를 선택합니다.

    **Export dashboard** 서랍이 열립니다.

1. (선택 사항) **Advanced options**를 클릭하여 섹션을 펼친 다음 아래 항목을 선택합니다.
    - **Model**: **Classic** 또는 **V2 Resource** 중에서 선택합니다
    - **Format**: V2 Resource에만 해당하며, **JSON** 또는 **YAML** 중에서 선택합니다

1. (선택 사항) Grafana 인스턴스에만 해당하는 세부 정보를 제거하려면 **Share dashboard with another instance** 스위치를 토글합니다.
1. **Download file** 또는 **Copy to clipboard**를 클릭합니다.
1. JSON을 다른 위치에 붙여 넣습니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

!!! note

    대시보드를 Grafana 커뮤니티 카탈로그에 게시하려면 **Classic** 모델을 사용하여 내보내야 합니다.
    Grafana 커뮤니티 카탈로그에 대시보드를 추가하는 단계는 [커뮤니티 대시보드 게시하기](#publish-a-community-dashboard)를 참고하세요.

### 대시보드를 이미지로 내보내기

!!! note

    대시보드를 이미지로 내보내려면 [Grafana Image Renderer 서비스](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)가 설정되어 있어야 합니다.

현재 상태의 대시보드를 PNG 이미지 파일로 내보내려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 내보내려는 대시보드를 엽니다.
1. 도구 모음에서 **Export** 드롭다운 목록을 클릭하고 **Export as image**를 선택합니다.

    **Export as image** 서랍이 열립니다.

1. **Generate image**를 클릭합니다.

    이미지 미리 보기가 표시됩니다.

1. **Download image**를 클릭합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

생성된 이미지는 대시보드가 브라우저에 표시되는 모습을 반영합니다.
이미지를 변경하려면 확대, 축소, 크기 조절처럼 대시보드나 브라우저를 변경하세요.

## 커뮤니티 대시보드 게시하기

[Grafana 커뮤니티 카탈로그](https://grafana.com/grafana/dashboards/)에 게시하여 대시보드를 공개적으로 공유할 수 있습니다.
게시된 대시보드는 누구나 찾아 가져올 수 있습니다.

커뮤니티 카탈로그에 대시보드를 게시하려면 다음 단계를 따르세요.

1. **Classic** 모델을 사용하여 [대시보드를 내보냅니다](#export-a-dashboard-as-code).
1. [Grafana](https://grafana.com/auth/sign-in)로 이동하여 Grafana Cloud 계정에 로그인합니다.
1. **My dashboards**로 이동하여 **Upload dashboard**를 클릭합니다.
1. Grafana에서 내보낸 Classic JSON 파일을 업로드합니다.
1. 필수 메타데이터 필드를 채운 다음 **Save and Publish**를 클릭합니다.

!!! note

    **Save and Publish**를 선택한 후 공개 대시보드 페이지를 사용할 수 있을 때까지 몇 시간이 걸릴 수 있습니다.
    이 시간 동안 대시보드 링크가 404 오류를 일으킬 수 있습니다.
    다음 날에도 대시보드를 사용할 수 없으면 Grafana 지원팀에 문의하세요.

### 게시된 대시보드의 메타데이터 업데이트

대시보드를 게시한 후에는 카탈로그에 **Save and Publish** 대신 **Submit** 버튼이 표시됩니다.
**Submit**을 클릭하면 스크린샷, 로고, README 내용을 포함한 메타데이터 변경 사항이 저장되고 게시됩니다.

## 패널 공유하기 {#share-a-panel}

다음 방법으로 패널을 공유할 수 있습니다.

- [링크로 내부에 공유](#share-an-internal-link)
- [임베드로 공유](#share-an-embed)
- [스냅숏으로 공유](#share-a-snapshot)

!!! note

    패널을 변경했다면 공유하기 전에 변경 사항을 저장했는지 확인하세요.

### 내부 링크 공유하기

조직 내에서 개인화된 패널 직접 링크를 공유하려면 다음 단계를 따르세요.

1. 공유하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 작업 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Share link**를 선택합니다.
1. (선택 사항) 열리는 **Link settings** 서랍에서 다음 옵션을 설정합니다.
    - **Lock time range** - 현재 상대 시간 범위를 절대 시간 범위로 변경합니다. 이 옵션은 기본적으로 활성화되어 있습니다.
    - **Shorten link** - 패널 링크를 단축합니다. 이 옵션은 기본적으로 비활성화되어 있습니다.
1. 대시보드의 테마를 선택합니다. **Current**, **Dark** 또는 **Light** 중에서 선택합니다.
1. **Copy link**를 클릭합니다.
1. 링크를 볼 권한이 있는 Grafana 사용자에게 복사한 링크를 보냅니다.
1. (선택 사항) [패널의 이미지를 PNG 파일로 생성](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/)하려면 이미지 설정을 맞춤 설정합니다.
    - **Width** - 픽셀 단위입니다. 기본값과 최솟값은 1000입니다.
    - **Height** - 픽셀 단위입니다. 기본값과 최솟값은 500입니다.
    - **Scale factor** - 기본값은 1입니다.

    이미지 렌더러의 [설정 옵션](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/troubleshooting/#available-configuration-options)에는 너비, 높이, 배율의 최솟값과 최댓값이 있으며 필요하면 맞춤 설정할 수 있습니다.

1. (선택 사항) **Generate image**를 클릭하여 패널 이미지의 미리 보기를 봅니다.
1. (선택 사항) **Download image**를 클릭합니다.
1. 이미지를 볼 권한이 있는 Grafana 사용자에게 복사한 이미지를 보냅니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

#### 서버 측 렌더링 이미지의 쿼리 문자열 매개변수

패널 링크 설정에서 **Generate image**를 클릭하면 Grafana는 다음 기본 매개변수로 패널의 PNG 이미지를 생성합니다.

| 매개변수 | 설명 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| width | 픽셀 단위 너비. 기본값과 최솟값은 1000입니다. |
| height | 픽셀 단위 높이. 기본값과 최솟값은 500입니다. |
| tz | `UTC%2BHH%3AMM` 형식의 시간대. 여기서 HH와 MM은 UTC 이후의 시간 및 분 오프셋입니다. |
| timeout | 초 수. 패널의 쿼리에 기본값인 30초보다 더 많은 시간이 필요하면 타임아웃을 늘릴 수 있습니다. |
| scale | 장치 배율을 설정하는 숫자 값. 기본값은 1입니다. 더 큰 값을 사용하면 더 세밀한(DPI가 더 높은) 이미지를 만듭니다. |

!!! note

    이미지 렌더러는 너비 1000px, 높이 500px의 최소 크기를 적용합니다. 자체 관리형 Grafana 설치에서는 [이미지 렌더러 설정](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/#configuration)을 통해 이러한 최솟값을 맞춤 설정할 수 있습니다. Grafana Cloud에서는 Grafana가 설정을 관리하며 수정할 수 없습니다. API를 사용하여 이미지를 렌더링할 때 크기 관련 오류가 발생하면 크기가 최소 요구 사항을 충족하는지 확인하세요.

[이미지 렌더링 설정](https://grafana.com/docs/grafana/latest/setup-grafana/image-rendering/#configuration)에서도 이러한 매개변수를 업데이트할 수 있습니다.

다음 예제는 서버 측에서 렌더링된 PNG의 링크를 보여 줍니다.

```bash
https://play.grafana.org/render/d-solo/ktMs4D6Mk?from=2024-09-03T11:55:44.442Z&to=2024-09-03T17:55:44.442Z&panelId=panel-13&width=1000&height=500&tz=UTC
```

### 임베드 공유하기

iframe을 사용하여 다른 웹사이트에 패널을 임베드하여 공유할 수 있습니다. Grafana 인스턴스에 익명 접근 권한이 활성화되어 있지 않으면 사용자가 패널을 보기 위해 Grafana에 로그인해야 합니다.

!!! note

    패널 임베드와 익명 접근 권한은 [외부 공유 대시보드](shared-dashboards.md)의 패널을 포함하여 Grafana Cloud에서 사용할 수 없습니다. 이러한 기능은 Grafana Enterprise와 Grafana 오픈 소스에서만 지원됩니다.

임베드할 수 있는 패널을 만들려면 다음 단계를 따르세요.

1. 공유하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 작업 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Share embed**를 선택합니다.

    **Share embed** 서랍이 열립니다.

1. (선택 사항) **Lock time range** 스위치를 토글하여 패널이 현재 상대 시간 범위를 사용할지 절대 시간 범위를 사용할지 설정합니다. 이 옵션은 기본적으로 활성화되어 있습니다.
1. 대시보드의 테마를 선택합니다. **Current**, **Dark** 또는 **Light** 중에서 선택합니다.
1. (선택 사항) 필요에 따라 HTML을 변경합니다.
1. **Copy to clipboard**를 클릭합니다.
1. HTML 코드를 웹사이트 코드에 붙여 넣습니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

HTML 코드의 예는 다음과 같습니다.

```html
<iframe
  src="https://snapshots.raintank.io/dashboard-solo/snapshot/y7zwi2bZ7FcoTlB93WN7yWO4aMiz3pZb?from=1493369923321&to=1493377123321&panelId=4"
  width="650"
  height="300"
  frameborder="0"
></iframe>
```

결과는 iframe에 임베드된 대화형 Grafana 시각화입니다.

### 스냅숏 공유하기

패널 스냅숏은 쿼리와 패널 링크 같은 민감한 데이터를 제거하고 보이는 메트릭과 시리즈 이름만 남긴 채 대화형 패널을 공개적으로 공유합니다. 링크가 있는 사람은 누구나 스냅숏에 접근할 수 있습니다.

로컬 인스턴스나 [snapshots.raintank.io](http://snapshots.raintank.io)에 스냅숏을 게시할 수 있습니다. 후자는 외부 Grafana 인스턴스에 대시보드 스냅숏을 게시할 수 있게 해 주는 Grafana Labs의 무료 서비스입니다. 링크가 있는 사람은 누구나 볼 수 있습니다. 일정 기간이 지난 후 스냅숏을 제거하려면 만료 시간을 설정할 수 있습니다.

!!! note

    snapshots.raintank.io 옵션은 Grafana Cloud에서 기본적으로 비활성화되어 있습니다. [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#external_enabled)을 업데이트하여 이 기능을 활성화할 수 있습니다.

조직에서 공유한 다른 스냅숏을 보려면 기본 메뉴에서 **Dashboards > Snapshots**로 이동합니다.

패널을 누구와나 스냅숏으로 공유하려면 다음 단계를 따르세요.

1. 공유하려는 패널의 아무 부분에나 커서를 올려 오른쪽 위 모서리에 작업 메뉴를 표시합니다.
1. 메뉴를 클릭하고 **Share snapshot**을 선택합니다.
1. 열리는 **Share snapshot** 서랍의 **Snapshot name** 필드에 스냅숏을 설명하는 제목을 입력합니다.
1. 스냅숏의 만료 옵션으로 다음 중 하나를 선택합니다.
    - **1 Hour**
    - **1 Day**
    - **1 Week**
    - **Never**
1. **Publish snapshot** 또는 **Publish to snapshots.raintank.io**를 클릭합니다.

    Grafana가 스냅숏의 링크를 생성합니다. 사용자 지정 패널이 포함된 스냅숏은 snapshot.raintank.io에 게시할 수 없습니다.

1. **Copy link**를 클릭하고 조직 내에서 또는 웹에 공개적으로 공유합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

#### 패널 스냅숏 삭제하기

패널 스냅숏을 삭제하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards > Snapshots**로 이동합니다.
1. 삭제하려는 스냅숏이 맞는지 확인하려면 스냅숏 행에서 **View**를 클릭합니다.

    같은 대시보드의 패널 스냅숏과 대시보드 스냅숏은 URL이 비슷해 보이므로 먼저 확인하면 구분하는 데 도움이 됩니다.

1. 삭제하려는 스냅숏 URL 옆의 빨간색 **x**를 클릭합니다.

스냅숏이 즉시 삭제됩니다. 이를 확인하려면 브라우저 캐시를 지우거나 비공개 또는 시크릿 브라우저를 사용해야 할 수 있습니다.
