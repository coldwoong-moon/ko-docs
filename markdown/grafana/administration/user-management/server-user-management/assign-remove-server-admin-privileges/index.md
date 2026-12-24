<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/server-user-management/assign-remove-server-admin-privileges/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 서버 관리자 권한 할당 또는 제거하기

Grafana 서버 관리자는 사용자와 조직을 만들고 권한을 관리하는 일을 담당합니다. 서버 관리 역할에 대한 자세한 내용은 [Grafana 서버 관리자](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#grafana-server-administrators)를 참고하세요.

!!! note

    서버 관리자는 모든 조직의 모든 리소스와 사용자를 만들고 읽고 업데이트하고 삭제할 수 있는 전체 권한과, 라이선스 같은 전역 설정을 업데이트할 수 있는 권한을 가진 "슈퍼 관리자"입니다. 신뢰할 수 있는 사용자에게만 이 권한을 부여하세요.

## 시작하기 전에

- [사용자 추가하기](https://grafana.com/docs/grafana/latest/administration/user-management/server-user-management/#add-a-user)
- Grafana 서버 관리자 권한이 있는지 확인합니다

**Grafana 관리자 권한을 할당하거나 제거하는 방법**:

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Permissions 섹션에서 Grafana Admin 옆의 **Change**를 클릭합니다.
1. 이 사용자에게 Grafana 서버 관리자 역할을 부여할지 여부에 따라 **Yes** 또는 **No**를 클릭합니다.
1. **Change**를 클릭합니다.

시스템은 사용자가 다음에 Grafana에서 페이지를 불러올 때 사용자의 권한을 업데이트합니다.
