<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/folder-access-control/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 폴더 접근 제어

폴더는 Grafana에서 리소스를 구성하고 접근을 제어하는 기본적인 방법입니다. 폴더에 권한을 할당하면 대시보드, 경보 규칙, SLO 등을 포함하여 해당 폴더 안의 모든 리소스에 권한이 적용됩니다.

이 페이지에서는 폴더 권한의 작동 방식과 이를 효과적으로 사용하여 팀과 사용자의 접근을 관리하는 방법을 설명합니다.

## 시작하기 전에

- 폴더의 권한을 관리하려면 해당 폴더에 대한 Admin 권한이 필요합니다.
- 폴더를 만들려면 Folder Creator 역할 또는 적절한 조직 권한이 필요합니다.
- 폴더 권한은 모든 Grafana 에디션(OSS, Enterprise, Cloud)에서 사용할 수 있습니다.

!!! caution

    **폴더 제한 사항:**

    - 폴더는 최대 **4단계 깊이**까지 중첩할 수 있습니다.
    - 폴더 이름에는 밑줄(`_`)이나 퍼센트 기호(`%`)를 포함할 수 없습니다.

## 새 폴더의 기본 권한

폴더를 만드는 방법에 따라 초기 권한이 결정됩니다.

- **UI에서 만든 폴더**에는 자동으로 다음 권한이 부여됩니다. Admin 역할은 Admin 권한, Editor 역할은 Edit 권한, Viewer 역할은 View 권한을 받습니다.
- **코드로 만든 폴더**(Terraform, API, 프로비저닝)에는 설정에 명시적으로 정의된 권한만 있으며, 여기에 더해 기본적으로 Admin 역할이 Admin 권한을 받습니다.

## 폴더 권한의 작동 방식

폴더 권한은 간단한 원칙을 따릅니다. **리소스에 대한 사용자의 유효 접근 권한은 폴더 권한 수준에 따라 결정됩니다**.

사용자나 팀에 폴더 권한을 부여하면 다음과 같이 적용됩니다.

- 권한이 폴더 자체에 적용됩니다.
- 권한이 모든 하위 폴더로 이어집니다.
- 권한이 해당 폴더의 모든 리소스(대시보드, 경보 규칙 등)에 적용됩니다.

### 권한 수준

폴더는 세 가지 권한 수준을 지원합니다. 각 수준에는 그 아래 수준의 모든 기능이 포함됩니다.

| 권한 | 폴더 기능 | 리소스 기능 |
| ---------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **View** | 폴더 보기 및 내용 탐색 | 대시보드 보기, 경보 규칙 읽기, 무음 읽기, 어노테이션 읽기, 라이브러리 패널 읽기 |
| **Edit** | 하위 폴더 만들기, 폴더 속성 수정, 폴더 삭제 | 대시보드 만들기 및 편집, 경보 규칙 만들기 및 쓰기, 무음 만들기 및 쓰기, 어노테이션 만들기 및 쓰기, 라이브러리 패널 만들기 및 관리 |
| **Admin** | 폴더 권한 관리 | 모든 Edit 기능과 대시보드 권한 관리 |

#### 상세 작업 분류

**View 권한은 다음을 부여합니다.**

- `folders:read` - 탐색에서 폴더 보기
- `dashboards:read` - 폴더의 대시보드 보기
- `alert.rules:read` - 폴더의 경보 규칙 보기
- `alert.silences:read` - 경보 무음 보기
- `annotations:read` - 어노테이션 보기
- `library.panels:read` - 라이브러리 패널 보기

**Edit 권한은 (View에 더해) 다음을 부여합니다.**

- `folders:write` - 폴더 이름과 속성 수정
- `folders:delete` - 폴더 삭제
- `folders:create` - 하위 폴더 만들기
- `dashboards:create` - 새 대시보드 만들기
- `dashboards:write` - 기존 대시보드 편집
- `dashboards:delete` - 대시보드 삭제
- `alert.rules:create` - 새 경보 규칙 만들기
- `alert.rules:write` - 경보 규칙 편집
- `alert.rules:delete` - 경보 규칙 삭제
- `alert.silences:create` - 무음 만들기
- `alert.silences:write` - 무음 편집
- `annotations:create` - 어노테이션 만들기
- `annotations:write` - 어노테이션 편집
- `annotations:delete` - 어노테이션 삭제
- `library.panels:create` - 라이브러리 패널 만들기
- `library.panels:write` - 라이브러리 패널 편집
- `library.panels:delete` - 라이브러리 패널 삭제

**Admin 권한은 (Edit에 더해) 다음을 부여합니다.**

- `folders.permissions:read` - 폴더 권한 보기
- `folders.permissions:write` - 폴더 권한 수정
- `dashboards.permissions:read` - 대시보드 권한 보기
- `dashboards.permissions:write` - 대시보드 권한 수정

### 권한 상속

권한은 상위 폴더에서 하위 폴더로 이어집니다. 상위 폴더에 대한 Edit 권한이 있는 사용자는 자동으로 모든 하위 폴더에 대한 Edit 권한을 가집니다.

```
Production/                    # User has Edit permission here
├── Team A Dashboards/         # User inherits Edit permission
│   └── Service Metrics/       # User inherits Edit permission
└── Team B Dashboards/         # User inherits Edit permission
```

!!! note

    상위 폴더에서 가진 권한보다 낮은 권한을 하위 폴더에서 사용자에게 부여할 수 없습니다. 권한 상속은 항상 아래로 흐릅니다.

## 폴더 권한을 사용하는 리소스

다음 리소스는 폴더에 저장되며 폴더 권한을 따릅니다.

| 리소스 | 폴더 권한이 적용되는 방식 |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| **대시보드** | View/Edit/Admin이 폴더 권한으로 직접 제어됨 |
| **하위 폴더** | 상위 폴더 권한을 상속하며 추가 권한을 더할 수 있음 |
| **경보 규칙** | View/Edit가 폴더 권한으로 제어됨 |
| **경보 무음** | View/Create/Edit가 폴더 권한으로 제어됨 |
| **라이브러리 패널** | View/Create/Edit/Delete가 폴더 권한으로 제어됨 |
| **SLO** | 폴더 권한 + SLO 역할이 유효 접근 권한을 결정함([플러그인 권한](#plugin-permissions) 참고) |
| **어노테이션** | 대시보드에 저장되며 대시보드의 상위 폴더에서 권한을 상속함 |

### 플러그인 권한

일부 Grafana Cloud 플러그인은 폴더 권한과 플러그인별 역할이 함께 유효 접근 권한을 결정하는 2계층 권한 모델을 사용합니다.

```
Effective plugin access = minimum(folder permission, plugin role)
```

예를 들어 SLO의 경우는 다음과 같습니다.

- 폴더 **Edit** 권한과 **SLO Writer** 역할이 있는 사용자는 해당 폴더에서 SLO를 만들고 편집할 수 있습니다.
- 폴더 **View** 권한과 **SLO Writer** 역할이 있는 사용자는 SLO를 볼 수만 있습니다(폴더로 제한됨).
- 폴더 **Edit** 권한과 **SLO Reader** 역할이 있는 사용자는 SLO를 볼 수만 있습니다(플러그인 역할로 제한됨).

자세한 내용은 [SLO 접근 제어](https://grafana.com/docs/grafana-cloud/alerting-and-irm/slo/set-up/rbac/)를 참고하세요.

## 폴더 권한 관리하기

폴더는 Grafana의 **Dashboards** 섹션을 통해 접근합니다. 폴더의 컨텍스트 메뉴 또는 폴더 보기 안에서 권한을 관리할 수 있습니다.

### 현재 권한 보기

1. 왼쪽 탐색에서 **Dashboards**를 클릭합니다.
1. 확인하려는 폴더로 이동합니다.
1. 폴더 이름을 클릭하여 열거나 폴더 옆의 **⋮** 메뉴를 클릭합니다.
1. **Manage permissions**를 선택합니다.

권한 대화 상자에는 이 폴더에 접근할 수 있는 모든 사용자, 팀, 역할이 표시됩니다.

### 권한 추가하기

1. 폴더의 **Manage permissions** 대화 상자를 엽니다.
1. **Add a permission**을 클릭합니다.
1. 접근 권한을 부여할 대상을 선택합니다.
    - **User** - 특정 사용자 계정
    - **Team** - 팀의 모든 구성원
    - **Service Account** - API 또는 자동화 접근을 위한 서비스 계정
    - **Role** - 특정 조직 역할(Viewer, Editor, Admin)을 가진 사용자
1. 권한 수준(View, Edit 또는 Admin)을 선택합니다.
1. **Save**를 클릭합니다.

### 권한 변경하기

1. 폴더의 **Manage permissions** 대화 상자를 엽니다.
1. 목록에서 사용자, 팀 또는 역할을 찾습니다.
1. 권한 드롭다운을 사용하여 새 수준을 선택합니다.
1. 변경 사항은 자동으로 저장됩니다.

### 권한 제거하기

1. 폴더의 **Manage permissions** 대화 상자를 엽니다.
1. 목록에서 사용자, 팀 또는 역할을 찾습니다.
1. **×** 버튼을 클릭하여 접근 권한을 제거합니다.
1. 제거를 확인합니다.

!!! warning

    권한을 제거하면 폴더와 폴더의 모든 내용에 대한 접근 권한이 제거됩니다. 해당 사용자나 팀은 그 폴더의 대시보드, 경보 규칙, 기타 리소스를 더 이상 볼 수 없습니다.

## 권한 관리를 위한 폴더 구조 설계하기

잘 설계된 폴더 구조는 권한 관리를 더 간단하게 만듭니다. 권장되는 패턴은 각 팀에 대한 최상위 폴더를 만들고 하위 폴더로 콘텐츠를 구성하는 것입니다.

```
SRE Team/                      # SRE team has Admin
├── Production Monitoring/     # Inherited Admin
├── On-Call Dashboards/        # Inherited Admin
└── Runbooks/                  # Inherited Admin

Platform Team/                 # Platform team has Admin
├── Infrastructure/            # Inherited Admin
└── Cost Tracking/             # Inherited Admin

Shared/                        # Everyone has View, specific teams have Edit
├── Company KPIs/              # Marketing team has Edit
└── Executive Dashboards/      # Leadership has View
```

이 패턴은 다음을 제공합니다.

- **팀 소유권**: 각 팀이 자신의 폴더와 내용을 관리합니다.
- **명확한 경계**: 리소스가 책임별로 구성됩니다.
- **협업**: 공유 폴더를 통해 팀 간 가시성을 확보할 수 있습니다.

Terraform과 SCIM 프로비저닝을 사용한 자동화를 포함하여 폴더 구성 패턴에 대한 자세한 안내는 다음을 참고하세요.

- [여러 팀의 접근 설정하기](../../../setup-grafana/configure-access/multi-team-access.md)
- [Grafana의 접근 관리: 팀, 역할, 실제 패턴으로 살펴보는 단일 스택 여정](https://grafana.com/blog/managing-access-in-grafana-a-single-stack-journey-with-teams-roles-and-real-world-patterns/)

## 관련 문서

- [대시보드 권한 관리하기](../../user-management/manage-dashboard-permissions/index.md) - 대시보드 수준 권한 관리
- [여러 팀의 접근 설정하기](../../../setup-grafana/configure-access/multi-team-access.md) - 조직에 권장되는 폴더 구조
- [RBAC 고정 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/folder-access-control/access-control/rbac-fixed-basic-role-definitions/) - Enterprise의 폴더 관련 RBAC 역할
- [Alerting 폴더 권한](../../../alerting/set-up/configure-rbac/access-folders/index.md) - 폴더가 경보 규칙 접근을 제어하는 방식
- [팀 관리](../../team-management/index.md) - 폴더 접근을 위한 팀 만들기 및 관리
