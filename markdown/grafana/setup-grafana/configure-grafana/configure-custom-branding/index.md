<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-custom-branding/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자 지정 브랜딩 설정하기

사용자 지정 브랜딩을 사용하면 Grafana Labs 브랜드와 로고를 회사의 브랜드와 로고로 바꿀 수 있습니다.

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 Grafana Cloud 유료 계정에서 사용할 수 있습니다. Grafana Cloud Free 요금제는 로그인 제목과 바닥글 링크의 사용자 지정만 지원합니다. Cloud 사용자는 Cloud Portal에서 **Open a Support Ticket**을 클릭하여 사용자 지정 브랜딩을 설정하기 위한 티켓을 만드세요.

`grafana.ini` 파일에는 Grafana Enterprise 사용자 지정 브랜딩이 포함되어 있습니다. 모든 설정 옵션과 마찬가지로 환경 변수를 사용하여 사용자 지정 브랜딩을 설정할 수 있습니다.

사용자 지정 브랜딩을 사용하면 다음 요소를 수정할 수 있습니다. 각 요소에 대해 자세히 알아보려면 숫자 위에 커서를 올려놓으세요.

[그림: 사용자 지정할 수 있는 브랜딩 요소를 강조하는 대화형 설명선이 있는 Grafana 로그인 페이지](https://grafana.com/media/docs/grafana/screenshot-grafana-13.0-custom-branding-login-page.png)

1. **로그인 배경**(`login_background`)

    로그인 카드 뒤의 전체 페이지 배경입니다. 이미지를 위한 `url()`을 포함하여 유효한 모든 CSS `background` 값을 사용할 수 있습니다.

1. **로그인 상자 배경**(`login_box_background`)

    로그인 양식 카드의 배경입니다. 유효한 모든 CSS `background` 표현식을 사용할 수 있습니다.

1. **로그인 로고**(`login_logo`)

    로그인 카드 상단의 로고입니다. Grafana는 48x48픽셀 이하의 SVG 파일을 권장합니다. 설정하면 로그인 제목과 부제목이 표시되지 않습니다.

1. **로그인 제목**(`login_title`)

    로그인 페이지의 주 제목입니다. 기본값은 "Welcome to Grafana"입니다. 로그인 로고를 설정하면 표시되지 않습니다.

1. **로그인 부제목**(`login_subtitle`)

    로그인 제목 아래의 보조 텍스트입니다. 기본적으로 비어 있습니다. 로그인 로고를 설정하면 표시되지 않습니다.

1. **바닥글 및 도움말 메뉴 링크**(`footer_links`)

    로그인 페이지 하단에 표시되는 링크입니다. 로그인하면 같은 링크가 **Help** 메뉴에도 표시됩니다. 기본값은 Documentation, Support, Community입니다.

[그림: 파비콘, 애플리케이션 제목, 사이드 메뉴 로고를 강조하는 대화형 설명선이 있는 Grafana 홈 페이지](https://grafana.com/media/docs/grafana/screenshot-grafana-13.0-custom-branding-home-page.png)

1. **파비콘**(`fav_icon`)

    브라우저 탭에 있는 작은 아이콘입니다. 기본값은 Grafana 선버스트 아이콘입니다.

1. **애플리케이션 제목**(`app_title`)

    브라우저 탭의 모든 페이지 제목에 덧붙는 텍스트입니다. 기본값은 "Grafana"입니다. 이 설정은 브라우저 탭과 주 메뉴 머리글 모두의 이름을 제어합니다.

1. **사이드 메뉴 상단 로고**(`menu_logo`)

    애플리케이션 왼쪽 상단 모서리에 있는 로고로, 주 메뉴 머리글에도 표시됩니다.

1. **애플리케이션 제목**(`app_title`)

    주 메뉴 머리글에서 사이드 메뉴 로고 옆에 있는 애플리케이션 이름입니다. 이 설정은 주 메뉴 머리글과 브라우저 탭 모두의 이름을 제어합니다.

초기 페이지를 로드하는 동안 스플래시 화면에 나타나는 **로딩 로고**(`loading_logo`)도 사용자 지정할 수 있습니다.

> 사용자 지정 브랜딩 기능에서 사용하는 로고와 기타 이미지는 별도로 호스팅해야 합니다. 자산이 저장된 URL에 Grafana가 접근할 수 있는지 확인하세요.

Grafana Enterprise의 설정 파일에는 다음 옵션이 있습니다. Grafana 설정에 대한 자세한 내용은 [Grafana 설정하기](../index.md)를 참고하세요.

```ini
# Enterprise only
[white_labeling]
# Set to your company name to override application title
;app_title =

# Set to main title on the login page (Will not appear if a login logo is set)
;login_title =

# Set to login subtitle (Will not appear if a login logo is set)
;login_subtitle =

# Set to complete URL to override login logo
;login_logo =

# Set to complete CSS background expression to override login background
# example: login_background = url(http://www.bhmpics.com/wallpapers/starfield-1920x1080.jpg)
;login_background =

# Set to complete CSS background expression to override login box background
;login_box_background =

# Set to complete URL to override menu logo
;menu_logo =

# Set to complete URL to override fav icon (icon shown in browser tab)
;fav_icon =

# Set to complete URL to override apple/ios icon
;apple_touch_icon =

# Set to complete URL to override loading logo
;loading_logo =

# Set to `true` to remove the Grafana edition from appearing in the footer
;hide_edition =
```

!!! note

    `login_logo` 옵션에는 48픽셀 x 48픽셀 이하의 SVG 파일을 사용하는 것이 좋습니다. 또한 `login_logo`에는 `url()` 함수를 사용할 필요가 없습니다.

    또한 로컬 Grafana 이미지 디렉터리인 `/usr/share/grafana/public/img/`에 이미지를 복사하고 `login_logo`를 저장된 이미지로 설정할 수 있습니다. 예를 들면 다음과 같습니다.

    ```ini
    login_logo = /public/img/<YOUR_LOGO.svg>
    ```

기본 바닥글 링크(Documentation, Support, Community) 대신 사용자 지정 링크를 추가할 수 있습니다. 다음은 기본 바닥글 및 도움말 링크를 사용자 지정 링크로 바꾸는 방법의 예시입니다.

```ini
footer_links = support guides extracustom
footer_links_support_text = Support
footer_links_support_url = http://your.support.site
footer_links_guides_text = Guides
footer_links_guides_url = http://your.guides.site
footer_links_extracustom_text = Custom text
footer_links_extracustom_url = http://your.custom.site
```

다음 예시는 `custom.ini` 또는 `grafana.ini` 파일 대신 환경 변수를 사용하여 사용자 지정 브랜딩을 설정하는 방법을 보여 줍니다.

```
GF_WHITE_LABELING_FOOTER_LINKS=support guides extracustom
GF_WHITE_LABELING_FOOTER_LINKS_SUPPORT_TEXT=Support
GF_WHITE_LABELING_FOOTER_LINKS_SUPPORT_URL=http://your.support.site
GF_WHITE_LABELING_FOOTER_LINKS_GUIDES_TEXT=Guides
GF_WHITE_LABELING_FOOTER_LINKS_GUIDES_URL=http://your.guides.site
GF_WHITE_LABELING_FOOTER_LINKS_EXTRACUSTOM_TEXT=Custom Text
GF_WHITE_LABELING_FOOTER_LINKS_EXTRACUSTOM_URL=http://your.custom.site
```

!!! note

    다음 두 링크는 항상 바닥글에 표시됩니다.

- Grafana 에디션
- 빌드 번호가 포함된 Grafana 버전

`footer_links` 또는 `GF_WHITE_LABELING_FOOTER_LINKS`를 지정하면 다른 모든 기본 링크가 바닥글에서 제거되고 지정한 항목만 포함됩니다.

## 공유 대시보드의 사용자 지정 브랜딩

아래에 설명된 사용자 지정 외에도 공유 대시보드의 바닥글을 사용자 지정할 수 있습니다.
공유 대시보드의 바닥글을 사용자 지정하려면 `grafana.ini` 파일에 다음 섹션을 추가합니다.

```ini
[white_labeling.public_dashboards]

# Hides the footer for the shared dashboards if set to `true`.
# example: footer_hide = "true"
;footer_hide =

# Set to text shown in the footer
;footer_text =

# Set to complete url to override shared dashboard footer logo. Default is `grafana-logo` and will display the Grafana logo.
# An empty value will hide the footer logo.
;footer_logo =

# Set to link for the footer
;footer_link =

# Set to `true` to hide the Grafana logo next to the title
;header_logo_hide =
```

`footer_hide`를 `true`로 지정하면 바닥글이 표시되지 않으므로 다른 모든 값은 무시됩니다.
