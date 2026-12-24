<!-- 원문: https://grafana.com/docs/grafana/latest/administration/stats-and-license/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 서버 통계와 라이선스 보기

이 설정에는 Grafana Server Admin이 자신의 Grafana 서버에 대해 자세히 알아보는 데 사용할 수 있는 도구에 대한 정보가 포함되어 있습니다.

## Grafana 서버 설정 보기

> RBAC 권한으로 접근을 제어하는 방법을 이해하려면 Grafana Enterprise의 [역할 기반 접근 제어](../roles-and-permissions/access-control/index.md)를 참고하세요.

Grafana 서버 관리자인 경우 Settings 탭을 사용하여 [설정](../../setup-grafana/configure-grafana/index.md#configuration-file-location) 파일과 환경 변수를 통해 Grafana 서버에 적용된 설정을 볼 수 있습니다.

> **참고:** Grafana 서버 관리자만 **Server Admin** 메뉴에 접근할 수 있습니다. 관리 권한에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md#grafana-server-administrators)을 참고하세요.

### 서버 설정 보기

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**을 클릭하고 **General**, **Settings**를 차례로 클릭합니다.

### 사용할 수 있는 설정

서버 설정의 전체 목록은 [설정](../../setup-grafana/configure-grafana/index.md#server)을 참고하세요.

## Grafana 서버 통계 보기

> RBAC 권한으로 접근을 제어하는 방법을 이해하려면 Grafana Enterprise의 [역할 기반 접근 제어](../roles-and-permissions/access-control/index.md)를 참고하세요.

Grafana 서버 관리자인 경우 Stats & Licensing 탭에서 Grafana 서버에 대한 유용한 통계를 볼 수 있습니다.

> **참고:** Grafana 서버 관리자만 **Server Admin** 메뉴에 접근할 수 있습니다. 관리 권한에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md#grafana-server-administrators)을 참고하세요.

### 서버 통계 보기

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**을 클릭하고 **General**, **Stats and license**를 차례로 클릭합니다.

### 사용할 수 있는 통계

Stats 탭에는 다음 통계가 표시됩니다.

- 총 사용자 수
    **참고:** 총 사용자 수 = 총 관리자 수 + 총 편집자 수 + 총 뷰어 수
- 총 관리자 수
- 총 편집자 수
- 총 뷰어 수
- 활성 사용자 수(최근 30일 이내 접속)
    **참고:** 활성 사용자 수 = 활성 관리자 수 + 활성 편집자 수 + 활성 뷰어 수
- 활성 관리자 수(최근 30일 이내 접속)
- 활성 편집자 수(최근 30일 이내 접속)
- 활성 뷰어 수(최근 30일 이내 접속)
- 활성 세션 수
- 총 대시보드 수
- 총 조직 수
- 총 재생 목록 수
- 총 스냅샷 수
- 총 대시보드 태그 수
- 총 별표 표시 대시보드 수
- 총 경보 수

### 사용자 수 계산

사용자가 여러 조직에 속하는 경우, 속한 조직의 수와 관계없이 할당된 가장 높은 조직 역할의 사용자로 한 번만 계산됩니다.

예를 들어 Sofia가 조직 두 곳에서 Viewer, 두 곳에서 Editor, 세 곳에서 Admin이라면 통계에 다음과 같이 반영됩니다.

- 총 사용자 수 1
- 총 관리자 수 1
