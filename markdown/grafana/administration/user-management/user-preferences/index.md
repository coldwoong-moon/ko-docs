<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/user-preferences/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자 환경설정 관리하기

Grafana에서는 사용자 이름, 이메일, 비밀번호를 포함하여 사용자 계정의 특정 항목을 관리할 수 있습니다.

할당된 조직과 역할, 계정과 연결된 Grafana 세션 등 계정에 대한 중요한 정보도 볼 수 있습니다.

## Grafana 비밀번호 변경하기

Grafana 비밀번호는 언제든지 변경할 수 있습니다.

!!! note

    Grafana 인스턴스가 외부 인증 제공자를 사용하는 경우 Grafana에서 비밀번호를 변경하지 못할 수 있습니다. 자세한 내용은 Grafana 관리자에게 문의하세요.

**비밀번호를 변경하는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Change Password**를 선택합니다.
1. 이전 비밀번호와 새 비밀번호를 입력합니다.
1. 새 비밀번호를 확인합니다.
1. **Change Password**를 클릭합니다.

## 프로필 편집하기

프로필에는 이름, 사용자 이름, 이메일 주소가 포함되며 이를 업데이트할 수 있습니다.

**프로필을 편집하는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. **Profile** 섹션에서 세부 정보를 업데이트하고 **Save**를 클릭합니다.

## 환경설정 편집하기

사용자 인터페이스 테마, 홈 대시보드, 시간대, 한 주의 첫 번째 요일을 포함하여 Grafana에 데이터가 표시되는 방식을 선택할 수 있습니다. 이러한 환경설정은 자신의 계정, 팀, 조직에 대해 설정하거나 설정 파일의 설정을 사용하여 Grafana 전체에 대해 설정할 수 있습니다. 사용자 환경설정은 팀, 조직 및 Grafana 기본 환경설정보다 우선합니다. 자세한 내용은 [Grafana 환경설정](https://grafana.com/docs/grafana/latest/administration/organization-preferences/)을 참고하세요.

- **Interface theme**은 Grafana가 라이트 모드로 표시될지 다크 모드로 표시될지를 결정합니다. 여러 실험적 모드 중에서 선택할 수도 있습니다. 기본적으로 인터페이스 테마는 다크 모드로 설정됩니다. **Change theme** 옵션을 사용하여 [테마를 빠르게 확인하고 변경](#view-and-change-themes)할 수도 있습니다.
- **Home dashboard**는 Grafana 홈 페이지를 선택한 대시보드로 바꿉니다. 선택하지 않으면 팀이나 조직에서 설정한 대시보드 또는 인스턴스 기본값이 표시됩니다. 팀과 조직 대시보드를 건너뛰고 인스턴스 기본값을 보려면 **Grafana home**을 선택하세요. 전체 순서는 [Grafana가 홈 페이지를 선택하는 방법](https://grafana.com/docs/grafana/latest/administration/organization-preferences/#how-grafana-picks-the-home-page)을 참고하세요.
- **Timezone**은 시간 범위를 설정할 때 대시보드에서 사용되며, 데이터를 UTC 대신 자신의 시간대로 볼 수 있게 합니다.
- **Week start**는 대시보드 시간 범위(예: `This week`)에서 사용할 한 주의 첫 번째 요일입니다.
- **Language**는 Grafana 인터페이스의 일부에 사용되는 언어를 결정합니다.

**환경설정을 편집하는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. Preferences 섹션에서 원하는 값을 업데이트합니다.
1. 섹션 하단의 **Save**를 클릭합니다.

### 테마 확인 및 변경하기

!!! note

    **Change theme** 드로어는 실험적 기능입니다. 엔지니어링 및 온콜 지원은 제공되지 않습니다. 문서는 제한적이거나 코드 주석 외에는 제공되지 않습니다. SLA는 제공되지 않습니다. 이 기능을 사용하려면 Grafana에서 `grafanaconThemes` 기능 토글을 활성화하세요. 이 기능은 Grafana Cloud에서 자동으로 활성화됩니다.

**Change theme** 드로어를 사용하면 테마를 먼저 선택하지 않고도 테마의 색 구성표를 볼 수 있습니다.
또한 먼저 프로필로 이동하지 않고도 Grafana 어디에서나 색 구성표를 빠르게 변경할 수 있습니다.

**Change theme** 드로어에 접근하려면 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Change theme**을 선택하세요.

[그림: 열린 Change theme 드로어](https://grafana.com/media/docs/grafana/screenshot-themes-drawer-v11.6.png)

## 조직 전환하기

Grafana에 로그인하면 시스템이 기본 조직으로 로그인합니다. 여러 조직에 할당되어 있으면 조직을 전환해야 할 수 있습니다. 예를 들어 현재 조직과 연결되지 않은 대시보드를 봐야 하는 경우 조직을 전환하여 연결된 대시보드를 확인해야 합니다.

**조직을 전환하는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Switch organization**을 선택합니다.
1. 로그인하려는 조직 옆의 **Switch to**를 클릭합니다.

## 할당된 조직 보기

모든 사용자는 하나 이상의 조직의 구성원입니다. 구성원으로 속한 조직마다 다른 역할을 가질 수 있습니다.

**할당된 조직을 보는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. Organizations 섹션까지 아래로 스크롤하여 다음 정보를 확인합니다.
    - **Name**: 구성원으로 속한 조직의 이름입니다.
    - **Role**: 조직에서 할당된 역할입니다. 역할과 권한에 대한 자세한 내용은 [조직 사용자 및 권한](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-users-and-permissions)을 참고하세요.
    - **Current**: Grafana는 현재 로그인한 조직을 *Current*로 표시합니다. 여러 조직의 구성원인 경우 **Select**를 클릭하여 해당 조직으로 전환할 수 있습니다.

## Grafana 세션 보기

Grafana는 각 Grafana 인스턴스에서 사용자의 세션을 기록합니다. 누군가 자신의 Grafana 자격 증명을 악용했다고 의심되면 이 섹션을 검토할 수 있습니다.

**Grafana 세션을 보는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. **Sessions** 섹션까지 아래로 스크롤합니다.

## 사용자 세션 로그아웃하기

다른 사람이 자신의 자격 증명으로 Grafana에 접근하지 못하도록 자신의 계정을 사용하는 다른 세션을 로그아웃할 수 있습니다.

**Grafana 세션 중 하나를 로그아웃하는 방법**:

1. Grafana에 로그인합니다.
1. 페이지 오른쪽 위의 사용자 아이콘을 클릭하고 **Profile**을 선택합니다.
1. **Sessions** 섹션까지 아래로 스크롤합니다.
1. 로그아웃하려는 세션 옆의 빨간색 "sign out" 아이콘을 클릭합니다.
