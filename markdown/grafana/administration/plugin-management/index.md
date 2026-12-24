<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플러그인 관리

플러그인은 데이터에 연결하고 데이터를 시각화하는 새로운 방법으로 Grafana 환경을 향상합니다.

플러그인을 시작하는 방법에 대한 개요는 다음과 같습니다.

- 플러그인은 [플러그인 카탈로그](#access-the-plugin-catalog)에서 사용할 수 있습니다. Grafana Labs, 상용 파트너, 커뮤니티가 만든 것일 수도 있고, [직접 플러그인을 만들](https://grafana.com/developers/plugin-tools) 수도 있습니다.
- [플러그인 유형](#types-of-plugins)은 패널, 데이터 소스, 앱 플러그인 세 가지입니다.
- 플러그인을 [설치](#install-a-plugin), [업데이트](#update-a-plugin), [검증](#verify-your-plugins)하는 방법을 알아보세요.

[고급 옵션](#advanced-options)을 사용하면 다음을 수행할 수 있습니다.

- 탐색 메뉴에서 앱 플러그인 페이지가 나타나는 위치를 사용자 지정합니다.
- 설치된 플러그인 간의 백엔드 통신을 설정합니다.
- Plugins Frontend Sandbox로 보안을 강화합니다.

## 플러그인 유형

Grafana는 세 가지 유형의 플러그인을 지원합니다.

- [패널](https://grafana.com/grafana/plugins/panel-plugins) - 이 플러그인을 사용하면 모든 종류의 시각화를 쉽게 만들고 추가하여 데이터를 표시하거나 즐겨 쓰는 대시보드를 개선할 수 있습니다.
- [데이터 소스](https://grafana.com/grafana/plugins/data-source-plugins) - 이 플러그인을 사용하면 데이터베이스, API, 로그 파일 등 다양한 데이터 소스에서 데이터를 가져와 Grafana에서 그래프, 차트, 대시보드 형태로 표시할 수 있습니다.
- [앱](https://grafana.com/grafana/plugins/app-plugins) - 이 플러그인을 사용하면 데이터 소스, 패널, 대시보드, Grafana 페이지를 하나의 일관된 환경으로 묶을 수 있습니다.

[플러그인 유형](plugin-types.md)에서 자세히 알아보세요.

## 플러그인 카탈로그에 접근하기

Grafana 안에서 플러그인을 설치하고 관리할 수 있습니다. 플러그인 카탈로그에 접근하고 사용하려면 Grafana 서버 관리자 또는 조직 관리자 역할이 있어야 합니다. Grafana 역할과 권한에 대한 자세한 내용은 [역할과 권한](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/)을 참고하세요.

앱 플러그인에는 다음 접근 규칙이 적용됩니다.

- **Org Admin**은 앱 플러그인을 설정할 수 있지만 설치, 제거, 업데이트할 수는 없습니다.
- **Server Admin**은 앱 플러그인을 설정할 수 없지만 설치, 제거, 업데이트할 수 있습니다.
- **Org Admin**이면서 **Server Admin**이면 앱 플러그인을 설정할 수 있고 설치, 제거, 업데이트할 수도 있습니다.

### 플러그인 둘러보기

사용 가능한 플러그인을 둘러보는 방법은 다음과 같습니다.

1. Grafana에 관리자로 로그인한 상태에서 사이드 메뉴의 **Administration > Plugins and data > Plugins**를 클릭하여 설치된 플러그인과 사용 가능한 플러그인을 봅니다.
1. 검색 상자를 사용하여 이름, 키워드, 조직 및 기타 메타데이터를 기준으로 필터링합니다.
1. **Data sources**, **Panels** 또는 **Applications** 버튼을 클릭하여 플러그인 유형으로 필터링합니다.

로그인하지 않은 경우에도 [플러그인 카탈로그](https://grafana.com/grafana/plugins/)에서 사용 가능한 플러그인 목록에 접근할 수 있습니다.

## 플러그인 관리하기

최신 플러그인 버전을 실행하는 것을 강력히 권장합니다. [Grafana Advisor](https://grafana.com/grafana/plugins/grafana-advisor-app/docs/)를 사용하여 데이터 소스와 플러그인의 상태를 확인하세요.

### 플러그인 설치하기

플러그인을 설치하는 기본 방법은 Grafana UI를 사용하는 것입니다.

1. Grafana의 사이드 탐색 메뉴에서 **Administration > Plugins and data > Plugins**로 이동하여 모든 플러그인을 봅니다.
1. 설치할 플러그인을 둘러보고 찾습니다.
1. 플러그인의 로고를 클릭합니다.
1. **Install**을 클릭합니다.

!!! note

    플러그인을 설치하는 다른 방법은 [플러그인 설치하기](plugin-install.md)를 참고하세요.

### 플러그인 업데이트하기

플러그인을 업데이트하는 방법은 다음과 같습니다.

1. Grafana의 사이드 탐색 메뉴에서 **Administration > Plugins and data > Plugins**를 클릭하여 모든 플러그인을 봅니다.
1. **Installed** 필터를 클릭하여 설치된 플러그인만 표시합니다.
1. 플러그인의 로고를 클릭합니다.
1. **Update**를 클릭합니다.

업데이트가 완료되면 설치가 성공했음을 나타내는 확인 메시지가 표시됩니다.

#### Grafana 관리형 플러그인 업데이트하기

!!! note

    [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

Grafana Cloud에서는 대부분의 플러그인이 자동으로 최신 상태로 유지됩니다. 새 버전이 제공되면 대신 업데이트되므로 별도의 조치를 취할 필요가 없습니다. 자세한 내용과 예외는 Grafana Cloud 문서의 [Grafana 관리형 플러그인 업데이트](https://grafana.com/docs/grafana-cloud/introduction/find-and-use-plugins/#updates-to-grafana-managed-plugins)를 참고하세요.

### 플러그인 제거하기

플러그인을 제거하는 방법은 다음과 같습니다.

1. Grafana의 사이드 탐색 메뉴에서 **Administration > Plugins and data > Plugins**를 클릭하여 모든 플러그인을 봅니다.
1. 플러그인의 로고를 클릭합니다.
1. **Installed** 필터를 클릭하여 설치된 플러그인만 표시합니다.
1. **Uninstall**을 클릭합니다.

업데이트가 완료되면 설치가 성공했음을 나타내는 확인 메시지가 표시됩니다.

### 플러그인 검증하기

*서명*이라고도 하는 플러그인 서명 검증은 플러그인이 변조되지 않았는지 확인하는 보안 조치입니다. 로드할 때 Grafana는 플러그인이 서명되었는지 확인합니다. [플러그인 서명](plugin-sign.md)에서 자세히 알아보세요.

## 고급 옵션

### 플러그인 페이지의 탐색 위치 사용자 지정하기

[플러그인 페이지의 탐색 위치 사용자 지정하기](customize-nav-bar.md)에 설명된 대로 앱 플러그인 페이지를 옮겨 탐색 메뉴 구조를 사용자 지정할 수 있습니다.

### 플러그인 백엔드 통신 허용하기

설치된 플러그인의 프런트엔드가 설치된 다른 플러그인의 백엔드와 로컬에서 직접 통신하도록 Grafana 인스턴스를 설정할 수 있습니다. 방법은 [설치된 플러그인 간의 백엔드 통신 설정하기](plugin-integrate.md)를 참고하세요.

### Plugins Frontend Sandbox로 보안 강화하기

표준 플러그인 신뢰 및 검토 관행과 함께 추가 계층으로 [Plugins Frontend Sandbox](plugin-frontend-sandbox.md)를 사용할 수 있습니다.

### 더 알아보기

- [사용 가능한 플러그인 둘러보기](https://grafana.com/grafana/plugins)
- [자체 플러그인 개발하기](https://grafana.com/developers/plugin-tools)
- [플러그인 개발 커뮤니티에 문의하기](https://community.grafana.com/c/plugin-development/30)

플러그인을 관리, 업데이트, 삭제하거나 새 플러그인을 제출하려면 [플러그인 관리 페이지](https://grafana.com/orgs/grafana/plugins)에 로그인하세요. 플러그인을 게시하는 데 사용되는 Grafana Cloud 조직의 관리자여야 합니다.
