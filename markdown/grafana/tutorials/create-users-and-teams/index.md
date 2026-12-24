<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/create-users-and-teams/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자와 팀 만들기

## 소개

이 튜토리얼은 관리자나 Grafana에서 사용자를 관리하는 방법을 배우려는 모든 사람을 위한 것입니다. 여러 로컬 사용자를 추가하고, 팀으로 구성하고, 필요한 리소스에만 접근할 수 있도록 합니다.

### 시나리오

가상의 텔레마케팅 회사인 *Graphona*가 팀을 위해 Grafana를 설정해 달라고 요청했습니다.

이 시나리오에서는 다음을 수행합니다.

- 사용자를 만들고 팀으로 구성합니다.
- 역할과 폴더를 통해 각 사용자와 팀의 리소스 접근을 관리합니다.

### 사전 요구 사항

- Grafana 7.0 이상. 이 튜토리얼은 Grafana 8.5에서 테스트되었습니다.
- Admin 또는 Server Admin 역할이 있는 사용자.

## 사용자 추가하기

Grafana에서 모든 사용자에게는 접근할 수 있는 리소스를 결정하는 *조직 역할*이 부여됩니다.

Grafana에는 세 가지 유형의 조직 역할이 있습니다. **Grafana Admin**은 전역 역할이며 기본 `admin` 사용자에게 이 역할이 있습니다.

- **Grafana Admin -** 조직과 사용자를 관리하고 서버 전체 설정을 봅니다.
- **Organization Administrator -** 조직 안의 데이터 소스, 팀, 사용자를 관리합니다.
- **Editor -** 대시보드를 만들고 편집합니다.
- **Viewer -** 대시보드를 봅니다.

!!! note

    Grafana가 [익명 접근](../../setup-grafana/configure-access/configure-authentication/index.md#anonymous-authentication)을 허용하도록 설정하여 Grafana 사용자 계정이 없는 사람도 대시보드를 이용할 수 있게 할 수도 있습니다. Grafana Labs는 이 방법으로 https://play.grafana.org 를 공개했습니다.

### 연습

Graphona가 Marketing 팀과 Engineering 팀에서 일하는 얼리 어답터 그룹을 추가해 달라고 요청했습니다. 이들은 자신의 팀 대시보드를 편집할 수 있어야 하지만 다른 팀에 속한 대시보드에는 보기 접근 권한이 있기를 원합니다.

| 이름 | 이메일 | 사용자 이름 |
| ----------------- | ----------------------------- | ----------------- |
| Almaz Russom | almaz.russom@example.com | almaz.russom |
| Brenda Tilman | brenda.tilman@example.com | brenda.tilman |
| Mada Rawdha Tahan | mada.rawdha.tahan@example.com | mada.rawdha.tahan |
| Yuan Yang | yuan.yang@example.com | yuan.yang |

#### 사용자 추가하기

위 표에 있는 각 직원에 대해 다음 단계를 반복하여 새 사용자 계정을 만듭니다.

1. **Server Admin** 역할이 있는 사용자로 로그인합니다.
1. 사이드바에서 **Server Admin**(방패) 아이콘을 클릭합니다.
1. 메뉴 드롭다운에서 **Users**를 선택한 다음 **New User**를 클릭합니다.
1. 위 표의 **Name**, **Email**, **Username**과 **Password**를 입력합니다.
1. **Create User** 버튼을 클릭하여 계정을 만듭니다.

사용자를 만들면 기본적으로 Viewer 역할이 부여되므로 Grafana의 어떤 리소스도 변경할 수 없습니다. 지금은 괜찮습니다. 다음 단계에서 사용자를 *팀*에 추가하여 더 많은 사용자 권한을 부여합니다.

## 사용자를 팀에 할당하기

팀을 사용하면 개별 사용자에게 한 명씩 권한을 부여하는 대신 사용자 그룹에 권한을 부여할 수 있습니다.

팀은 새 동료를 온보딩할 때 유용합니다. 사용자를 팀에 추가하면 해당 팀에 할당된 모든 리소스에 접근할 수 있습니다.

### 연습

이 단계에서는 두 개의 팀을 만들고 사용자를 할당합니다.

| 사용자 이름 | 팀 |
| ----------------- | ----------- |
| brenda.tilman | Marketing |
| mada.rawdha.tahan | Marketing |
| almaz.russom | Engineering |
| yuan.yang | Engineering |

#### 팀 만들기

*Marketing* 팀과 *Engineering* 팀을 만듭니다.

1. 사이드바에서 **Configuration**(톱니바퀴) 아이콘 위에 마우스를 올린 다음
    **Teams**를 클릭합니다.
1. **New team**을 클릭합니다.
1. **Name**에 팀의 이름인 *Marketing* 또는 *Engineering*을 입력합니다.
    이메일은 입력할 필요가 없습니다.
1. **Create**를 클릭합니다.
1. 페이지 상단의 **Teams** 링크를 클릭하여 팀 페이지로 돌아가 두 번째 팀을 만듭니다.

#### 팀에 사용자 추가하기

각 사용자에 대해 다음 단계를 반복하여 팀에 할당합니다. 팀 할당은 위 표를 참고하세요.

1. 팀 이름 *Marketing* 또는 *Engineering*을 클릭하여 해당 팀에 구성원을 추가합니다.
1. **Add member**를 클릭합니다.
1. **Add team member** 상자에서 드롭다운 화살표를 클릭하여 팀에 추가할 사용자를 선택합니다.
1. **Add to team**을 클릭합니다.

완료하면 각각 두 명의 사용자가 할당된 두 개의 팀이 생깁니다.

## 폴더로 리소스 접근 관리하기

폴더를 사용하여 관련 대시보드 모음을 구성하는 것이 좋습니다. 폴더 수준에서 개별 사용자나 팀에 권한을 할당할 수 있습니다.

### 연습

Marketing 팀은 분석에 Grafana를 사용할 예정이고, Engineering 팀은 구축 중인 애플리케이션을 모니터링하려고 합니다.

각 팀이 자체 대시보드를 추가할 수 있는 *Analytics*와 *Application*이라는 두 개의 폴더를 만듭니다. 팀들은 여전히 서로의 대시보드를 볼 수 있기를 원합니다.

| 폴더 | 팀 | 권한 |
| ----------- | ----------- | ----------- |
| Analytics | Marketing | Edit |
| | Engineering | View |
| Application | Marketing | View |
| | Engineering | Edit |

각 폴더에 대해 다음 단계를 반복합니다. 다음 폴더로 넘어가기 전에 각 폴더에 대해 세 단계를 모두 진행합니다.

#### 각 팀의 폴더 추가하기

1. 사이드바에서 **Dashboards**(사각형 네 개) 아이콘 위에 커서를 올린 다음 **Browse**를 클릭합니다.
1. 폴더를 만들려면 **New Folder**를 클릭합니다.
1. **Name**에 폴더 이름을 입력합니다.
1. **Create**를 클릭합니다.
1. 폴더 보기에 머물면서 다음 절로 이동하여 이 폴더의 권한을 편집합니다.

#### 폴더 권한에서 뷰어 역할 제거하기

기본적으로 폴더를 만들면 Viewer 역할이 있는 모든 사용자에게 폴더를 볼 권한이 부여됩니다.

이 예제에서 Graphona는 팀에 폴더 접근 권한을 명시적으로 부여하려고 합니다. 이를 지원하려면 권한 목록에서 Viewer 역할을 제거해야 합니다.

1. **Permissions** 탭으로 이동합니다.
1. 오른쪽의 빨간색 버튼을 클릭하여 목록에서 Viewer 역할을 제거합니다.
1. 권한 탭에 머물면서 다음 절로 이동하여 각 팀에 폴더 권한을 부여합니다.

#### 팀에 폴더 권한 부여하기

1. **Add Permission**을 클릭합니다.
1. **Add Permission For** 대화 상자에서 첫 번째 상자에 "Team"이 선택되어 있는지 확인합니다.
1. 두 번째 상자에서 접근 권한을 부여할 팀을 선택합니다.
1. 세 번째 상자에서 부여할 접근 권한을 선택합니다.
1. **Save**를 클릭합니다.
1. 다른 팀에 대해서도 반복합니다.
1. 페이지 상단의 **Dashboards** 링크를 클릭하여 대시보드 목록으로 돌아갑니다.

완료하면 Marketing 팀이나 Engineering 팀의 구성원만 내용을 볼 수 있는 두 개의 빈 폴더가 생깁니다. Marketing 팀 구성원만 Analytics 폴더의 내용을 편집할 수 있고, Engineering 팀 구성원만 Application 폴더의 내용을 편집할 수 있습니다.

## 세밀한 권한 정의하기

폴더와 팀을 사용하면 개별 사용자의 권한을 관리할 필요가 없습니다.

하지만 더 세밀한 수준에서 권한을 설정해야 하는 경우가 있습니다. 이러한 경우 Grafana에서는 특정 대시보드의 권한을 재정의할 수 있습니다.

### 연습

Graphona가 Marketing 팀을 도울 컨설턴트를 고용했습니다. 이 컨설턴트는 Analytics 폴더의 SEO 대시보드에만 접근할 수 있어야 합니다.

| 이름 | 이메일 | 사용자 이름 |
| ---------- | -------------------------------- | ---------- |
| Luc Masson | luc.masson@exampleconsulting.com | luc.masson |

#### 새 사용자 추가하기

1. 사이드바에서 **Server Admin**(방패) 아이콘을 클릭합니다.
1. Users 탭에서 **New user**를 클릭합니다.
1. **Name**에 사용자의 이름을 입력합니다.
1. **E-mail**에 사용자의 이메일을 입력합니다.
1. **Username**에 사용자가 로그인할 때 사용할 사용자 이름을 입력합니다.
1. **Password**에 비밀번호를 입력합니다. 사용자는 로그인한 뒤 비밀번호를 변경할 수 있습니다.
1. **Create user**를 클릭하여 사용자 계정을 만듭니다.

#### 대시보드 만들기

1. 사이드바에서 **Create**(더하기) 아이콘을 클릭하여 새 대시보드를 만듭니다.
1. 오른쪽 상단에서 톱니바퀴 아이콘을 클릭하여 **Dashboard settings**로 이동합니다.
1. **Name**에 **SEO**를 입력합니다.
1. **Save Dashboard**를 클릭합니다.
1. **Save dashboard as...** 팝업의 드롭다운에서 **Analytics** 폴더를 선택하고 **Save**를 클릭합니다.

#### 사용자에게 대시보드 보기 권한 부여하기

1. 대시보드의 오른쪽 상단에서 톱니바퀴 아이콘을 클릭하여 **Dashboard settings**로 이동합니다.
1. **Permissions** 탭으로 이동하여 **Add Permission**을 클릭합니다.
1. **Add Permission For** 대화 상자의 첫 번째 상자에서 **User**를 선택합니다.
1. 두 번째 상자에서 접근 권한을 부여할 사용자인 Luc Masson을 선택합니다.
1. 세 번째 상자에서 **View**를 선택합니다.
1. **Save**를 클릭합니다.
1. **Save dashboard**를 클릭합니다.
1. Luc Masson에게 대시보드의 Viewer 권한을 부여한다는 메모를 추가한 다음 **Save**를 클릭합니다.

새 사용자를 만들고 폴더 안의 단일 대시보드를 볼 수 있는 고유한 권한을 부여했습니다.

#### 작업 확인하기

이 단계를 반복하여 앞에서 만든 다른 사용자로 로그인하고 뷰어 역할과 편집자 역할의 차이점을 확인할 수 있습니다.

이 예제에서는 사용자 `luc.masson`으로 로그인하여 SEO 대시보드에만 접근할 수 있는지 확인할 수 있습니다.

1. 왼쪽 하단의 프로필(아바타) 버튼을 클릭하고 **Sign out**을 선택합니다.
1. 사용자 이름으로 `luc.masson`을 입력합니다.
1. Luc을 위해 만든 비밀번호를 입력합니다.
1. **Log in**을 클릭합니다.
1. 사이드바에서 **Dashboards**(사각형 네 개) 아이콘 위에 커서를 올린 다음 **Browse**를 클릭합니다.
1. Luc에게 폴더 권한을 부여하지 않았으므로 폴더 보기에 **Analytics** 폴더가 보이지 않습니다.
1. 목록 아이콘(선 3개)을 클릭하여 대시보드 목록을 봅니다.
1. **SEO dashboard**를 클릭합니다. Luc에게 뷰어 역할을 할당했으므로 편집 권한이 없어야 합니다.

## 요약

이 튜토리얼에서는 조직에 맞게 Grafana를 설정했습니다.

- 조직에 사용자를 추가했습니다.
- 사용자 그룹의 권한을 관리하기 위해 팀을 만들었습니다.
- 폴더와 대시보드의 권한을 설정했습니다.

### 더 알아보기

- [조직 역할](../../administration/roles-and-permissions/index.md#organization-roles)
- [권한 개요](../../administration/roles-and-permissions/index.md#about-users-and-permissions)
