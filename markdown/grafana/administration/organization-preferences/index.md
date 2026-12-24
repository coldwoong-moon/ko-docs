<!-- 원문: https://grafana.com/docs/grafana/latest/administration/organization-preferences/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 조직 환경설정

Grafana 환경설정은 기본적인 설정입니다. Grafana UI 테마, 홈 대시보드, 시간대 등을 제어합니다.

환경설정은 네 가지 수준에서 설정할 수 있어 때때로 혼란스러울 수 있습니다. 가장 높은 수준부터 가장 낮은 수준까지 나열하면 다음과 같습니다.

- **서버 -** Grafana 서버의 모든 사용자에게 영향을 줍니다. [Grafana 서버 관리자](../roles-and-permissions/index.md#grafana-server-administrators)가 설정합니다.
- **조직 -** 조직의 모든 사용자에게 영향을 줍니다. [조직 관리자](../roles-and-permissions/index.md#organization-roles)가 설정합니다.
- **팀 -** 팀에 할당된 모든 사용자에게 영향을 줍니다. 조직 관리자 또는 팀 관리자가 설정합니다. 이러한 역할에 대해 자세히 알아보려면 [팀과 권한](../roles-and-permissions/index.md#teams-and-permissions)을 참고하세요.
- **사용자 계정 -** 개별 사용자에게 영향을 줍니다. 사용자가 자신의 계정에서 설정합니다.

항상 가장 낮은 수준이 우선합니다. 예를 들어 사용자가 테마를 **Light**로 설정하면 해당 사용자의 Grafana 화면은 라이트 테마로 표시됩니다. 더 높은 수준의 어떤 설정도 이를 재정의할 수 없습니다.

사용자가 변경 사항을 알고 있고 의도한 것이라면 좋습니다! 하지만 사용자가 오래전에 자신의 사용자 환경설정을 변경한 Server Admin이라면 그 사실을 잊었을 수 있습니다. 그런 다음 이 Server Admin이 서버 수준에서 테마를 변경하려고 하면 자신이 볼 수 있는 어떤 변경 효과도 나타나지 않아 답답할 것입니다. (또한 서버의 사용자들도 혼란스러울 수 있습니다. *사용자들은* 서버 수준의 변경 사항을 볼 수 있기 때문입니다!)

## Grafana 이름과 이메일 변경하기

Grafana에서는 Settings 또는 Preferences에서 그룹이나 계정과 연결된 이름과 이메일을 변경할 수 있습니다. 이 주제에서는 각 작업의 지침을 제공합니다.

일부 작업에는 특정 권한이 필요합니다. 역할에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md)을 참고하세요.

### 조직 이름 변경하기

Grafana 서버 관리자와 조직 관리자는 조직 이름을 변경할 수 있습니다.

#### Grafana 서버 관리자가 조직 이름 변경하기

Grafana Server Admin인 경우 다음 지침을 따르세요.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Organizations**를 클릭합니다.
1. 조직 목록에서 변경할 조직의 이름을 클릭합니다.
1. **Name**에 새 조직 이름을 입력합니다.
1. **Update**를 클릭합니다.

#### 조직 관리자가 조직 이름 변경하기

Organization Admin인 경우 다음 단계를 따르세요.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Default preferences**를 클릭합니다.
1. **Organization name**에 새 이름을 입력합니다.
1. **Update organization name**을 클릭합니다.

### 팀 이름 또는 이메일 변경하기

조직 관리자와 팀 관리자는 팀 이름과 이메일 주소를 변경할 수 있습니다.
팀 이름이나 이메일을 변경하려면 다음 단계를 따르세요.

1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **Team**을 선택합니다.
1. 팀 목록에서 변경할 팀의 이름을 클릭합니다.
1. **Settings** 탭을 클릭합니다.
1. Team details 섹션에서 다음을 편집할 수 있습니다.
    - **Name -** 팀과 연결된 표시 이름을 변경하려면 이 필드를 편집합니다.
    - **Email -** 팀과 연결된 이메일 주소를 변경하려면 이 필드를 편집합니다.
1. **Update**를 클릭합니다.

### 사용자 이름 또는 이메일 변경하기

사용자 정보를 편집하는 방법을 알아보려면 [프로필 편집하기](../user-management/user-preferences/index.md#edit-your-profile)를 참고하세요.

## Grafana UI 테마 변경하기

Grafana에서는 Settings 또는 Preferences에서 설정된 UI 테마를 수정할 수 있습니다. 이 주제의 지침을 사용하여 서버, 조직, 팀 또는 개인 사용자 계정의 UI 테마를 설정하세요.

일부 작업에는 특정 권한이 필요합니다. 역할에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md)을 참고하세요.

### 테마 옵션

테마는 Grafana가 그래프, 메뉴, 기타 UI 요소를 표시하는 방식에 영향을 줍니다.

#### Default

**Default**는 다크 테마 또는 더 높은 수준에서 선택한 테마입니다. 예를 들어 조직 관리자가 **Light** 테마를 설정하면 해당 조직의 모든 팀에서 이 테마가 기본값이 됩니다.

#### Dark

다음은 다크 테마의 예입니다.

[그림: 다크 테마 예제](https://grafana.com/static/img/docs/preferences/dark-theme-7-4.png)

#### Light

다음은 라이트 테마의 예입니다.

[그림: 라이트 테마 예제](https://grafana.com/static/img/docs/preferences/light-theme-7-4.png)

#### 실험적 테마

선택할 수 있는 여러 실험적 테마도 있습니다.
조직에 사용할 테마를 선택하기 전에 색 구성표를 보려면 페이지 오른쪽 상단의 사용자 아이콘을 클릭하고 **Change theme**을 선택하세요.
그러면 모든 테마를 볼 수 있는 **Change theme** 드로어가 열립니다.

### 서버 UI 테마 변경하기

Grafana 서버 관리자는 Grafana 설정 파일에서 [default_theme](../../setup-grafana/configure-grafana/index.md#default_theme) 옵션을 설정하여 서버의 모든 사용자에 대한 기본 Grafana UI 테마를 변경할 수 있습니다.

현재 설정을 확인하려면 [서버 설정 보기](../stats-and-license/index.md#view-server-settings)를 참고하세요.

### 조직 UI 테마 변경하기

조직 관리자는 조직의 모든 사용자에 대한 UI 테마를 변경할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Default preferences**를 클릭합니다.
1. Preferences 섹션에서 UI 테마를 선택합니다.
1. **Save**를 클릭합니다.

### 팀 UI 테마 변경하기

조직 관리자와 팀 관리자는 팀의 모든 사용자에 대한 UI 테마를 변경할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **Teams**를 선택합니다.
1. UI 테마를 변경할 팀을 클릭합니다.
1. **Settings** 탭을 클릭합니다.
1. Preferences 섹션에서 UI 테마를 선택합니다.
1. **Save**를 클릭합니다.

### 개인 UI 테마 변경하기

자신의 사용자 계정에 대한 UI 테마를 변경할 수 있습니다. 이 설정은 더 높은 수준의 UI 테마 설정을 재정의합니다.

1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. Preferences 섹션에서 UI 테마를 선택합니다.
1. **Save**를 클릭합니다.

## Grafana 기본 시간대 변경하기

기본적으로 Grafana는 웹 브라우저의 시간대를 사용합니다. 하지만 서버, 조직, 팀 또는 개별 사용자 수준에서 이 설정을 재정의할 수 있습니다. 이 주제에서는 각 작업의 지침을 제공합니다.

일부 작업에는 특정 권한이 필요합니다. 역할에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md)을 참고하세요.

### 서버 시간대 설정하기

Grafana 서버 관리자는 Grafana 설정 파일에서 [default_timezone](../../setup-grafana/configure-grafana/index.md#default_timezone) 옵션을 설정하여 서버의 모든 사용자에 대한 기본 시간대를 선택할 수 있습니다.

### 조직 시간대 설정하기

조직 관리자는 조직의 기본 시간대를 선택할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Default preferences**를 클릭합니다.
1. **Timezone** 목록을 클릭하여 옵션을 선택합니다. **Default**는 브라우저의 로컬 시간대 또는 더 높은 수준에서 선택한 시간대입니다.
1. **Save**를 클릭합니다.

### 팀 시간대 설정하기

조직 관리자와 팀 관리자는 팀의 모든 사용자에 대한 기본 시간대를 선택할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **Teams**를 선택합니다.
1. 시간대를 변경할 팀을 클릭합니다.
1. **Settings** 탭을 클릭합니다.
1. **Timezone** 목록을 클릭하여 옵션을 선택합니다. **Default**는 브라우저의 로컬 시간대 또는 더 높은 수준에서 선택한 시간대입니다.
1. **Save**를 클릭합니다.

### 개인 시간대 설정하기

자신의 사용자 계정에 대한 시간대를 변경할 수 있습니다. 이 설정은 더 높은 수준의 시간대 설정을 재정의합니다.

1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. **Timezone** 목록을 클릭하여 옵션을 선택합니다. **Default**는 브라우저의 로컬 시간대 또는 더 높은 수준에서 선택한 시간대입니다.
1. **Save**를 클릭합니다.

## 기본 홈 페이지 변경하기

Grafana에 로그인하면 Grafana 홈 페이지가 표시됩니다. 홈 페이지로 돌아가려면 Grafana 아이콘 또는 이동 경로의 **Home**을 클릭하세요. 서버, 조직, 팀 또는 개인 사용자 계정에 대해 홈 페이지를 대시보드로 바꿀 수 있습니다. 이 주제에서는 Grafana가 홈 페이지를 선택하는 방식을 설명하고 각 작업의 지침을 제공합니다.

일부 작업에는 특정 권한이 필요합니다. 역할에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md)을 참고하세요.

### Grafana가 홈 페이지를 선택하는 방식

Grafana는 다음 소스를 순서대로 확인하고 처음으로 설정된 것을 사용합니다.

1. **Home Dashboard** 환경설정. Grafana는 먼저 사용자 수준, 다음으로 팀 수준, 그다음 조직 수준을 확인하고 대시보드가 설정된 첫 번째 수준을 사용합니다.
1. [`home_page`](../../setup-grafana/configure-grafana/index.md#home_page) 설정 옵션. Grafana가 이 경로로 리디렉션합니다.
1. [`default_home_dashboard_path`](../../setup-grafana/configure-grafana/index.md#default_home_dashboard_path) 설정 옵션. Grafana가 이 JSON 파일의 대시보드를 표시합니다.
1. Grafana 홈 페이지.

모든 수준의 **Home Dashboard** 필드에는 **Grafana home**도 있습니다. 이 옵션을 선택하면 더 높은 수준에서 설정된 대시보드를 무시하고 인스턴스 기본값인 `home_page`, `default_home_dashboard_path` 또는 Grafana 홈 페이지를 표시합니다. 예를 들어 조직에서 대시보드를 설정했는데 프로필에서 **Grafana home**을 선택하면 조직의 대시보드 대신 인스턴스 기본값이 표시됩니다. 조직 수준에서는 바로 위 수준이 서버 설정이므로 **Grafana home**과 빈 필드의 효과가 같습니다.

다음 수준에서 홈 페이지를 상속하려면 필드를 지웁니다. 예를 들어 필드가 비어 있는 사용자에게는 팀의 대시보드가 표시되고, 팀에서 설정하지 않았으면 조직의 대시보드가 표시됩니다.

### 서버의 홈 페이지 설정하기

계정에 Grafana Server Admin 플래그가 있거나 설정 파일에 접근할 수 있는 사용자는 다음 두 가지 방법으로 서버의 모든 사용자에 대한 홈 페이지를 설정할 수 있습니다.

- `[users]` 섹션의 [`home_page`](../../setup-grafana/configure-grafana/index.md#home_page)는 앱 플러그인 페이지 같은 Grafana의 경로로 사용자를 리디렉션합니다.
- `[dashboards]` 섹션의 [`default_home_dashboard_path`](../../setup-grafana/configure-grafana/index.md#default_home_dashboard_path)는 JSON 파일의 대시보드를 표시합니다.

둘 다 설정하면 `home_page`가 우선합니다. 두 설정 모두 홈 대시보드 환경설정을 지정하지 않은 사용자와 **Grafana home**을 선택한 사용자에게 적용됩니다. 사용자, 팀 또는 조직 환경설정에서 설정한 대시보드는 두 설정을 모두 재정의합니다.

#### 사용자를 페이지로 리디렉션하기

`home_page`를 프런트엔드 라우트와 일치하는 경로로 설정합니다. 경로는 슬래시로 시작해야 합니다.

```ini
[users]
home_page = /a/my-app/home
```

#### [선택 사항] 기존 대시보드를 JSON 파일로 변환하기

1. 홈 대시보드로 사용할 대시보드의 페이지로 이동합니다.
1. 화면 오른쪽 상단의 **Share** 버튼을 클릭합니다.
1. Export 탭에서 **Save to file**을 클릭합니다. Grafana가 대시보드를 JSON 파일로 변환하여 로컬에 저장합니다.

#### JSON 파일을 홈 대시보드로 사용하기

1. Grafana가 접근할 수 있는 위치에 JSON 파일을 저장합니다. 예를 들어 Grafana의 `data` 폴더에 저장합니다.
1. 설정 파일을 업데이트하여 JSON 파일의 경로를 설정합니다. Grafana 설정 파일 수정에 대한 자세한 내용은 [default_home_dashboard_path](../../setup-grafana/configure-grafana/index.md#default_home_dashboard_path)를 참고하세요.

```ini
[dashboards]
# Path to a custom default home dashboard. If empty, Grafana shows the Grafana home page.
default_home_dashboard_path = data/main-dashboard.json
```

디스크의 `public/dashboards/home.json`을 교체하는 방법은 지원되지 않습니다. 이전에 이 방법으로 홈을 맞춤 설정했다면 파일을 옮기고 `default_home_dashboard_path`를 해당 경로로 설정하세요.

### 조직의 홈 대시보드 설정하기

조직 관리자는 조직의 기본 홈 대시보드를 선택할 수 있습니다. 팀과 사용자는 자체 대시보드를 설정하거나 **Grafana home**을 선택하지 않는 한 이를 상속합니다.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Default preferences**를 클릭합니다.
1. **Home Dashboard** 필드에서 사용할 대시보드를 검색하여 선택하거나, 인스턴스 기본값을 표시하려면 **Grafana home**을 선택합니다.
1. **Save**를 클릭합니다.

### 팀의 홈 대시보드 설정하기

조직 관리자와 팀 관리자는 팀의 모든 사용자에 대한 기본 홈 대시보드를 설정할 수 있습니다. 자신의 대시보드를 설정하지 않은 팀 구성원에게는 팀의 대시보드가 조직의 대시보드를 재정의합니다.

1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **Teams**를 선택합니다.
1. 홈 대시보드를 변경할 팀을 클릭합니다.
1. **Settings** 탭을 클릭합니다.
1. **Home Dashboard** 필드에서 사용할 대시보드를 검색하여 선택합니다. 팀에서 조직의 대시보드를 사용하지 않고 대신 인스턴스 기본값을 표시하려면 **Grafana home**을 선택합니다.
1. **Save**를 클릭합니다.

### 개인 홈 대시보드 설정하기

자신만의 개인 홈 대시보드를 선택할 수 있습니다. 이 설정은 팀과 조직 수준에서 설정된 홈 대시보드를 재정의합니다.

1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. **Home Dashboard** 필드에서 사용할 대시보드를 검색하여 선택합니다. 팀이나 조직의 대시보드를 사용하지 않고 대신 인스턴스 기본값을 표시하려면 **Grafana home**을 선택합니다.
1. **Save**를 클릭합니다.

## Grafana 언어 변경하기

### 서버 언어 변경하기

Grafana 서버 관리자는 Grafana 설정 파일에서 [default_language](../../setup-grafana/configure-grafana/index.md#default_language) 옵션을 설정하여 서버의 모든 사용자에 대한 기본 Grafana UI 언어를 변경할 수 있습니다.

### 조직 언어 변경하기

조직 관리자는 조직의 모든 사용자에 대한 언어를 변경할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**을 클릭합니다.
1. **General**을 클릭합니다.
1. **Default preferences**를 클릭합니다.
1. Preferences 섹션의 **Language** 드롭다운에서 옵션을 선택합니다.
1. **Save**를 클릭합니다.

### 팀 언어 변경하기

조직 관리자와 팀 관리자는 팀의 모든 사용자에 대한 기본 언어를 설정할 수 있습니다.

1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **Teams**를 선택합니다.
1. 언어를 변경할 팀을 클릭합니다.
1. **Settings** 탭을 클릭합니다.
1. Preferences 섹션의 **Language** 드롭다운에서 옵션을 선택합니다.
1. **Save**를 클릭합니다.

### 개인 언어 변경하기

자신의 사용자 계정에 대한 언어를 변경할 수 있습니다. 이 설정은 더 높은 수준의 언어 설정을 재정의합니다.

1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. Preferences 섹션의 **Language** 드롭다운에서 옵션을 선택합니다.
1. **Save**를 클릭합니다.
