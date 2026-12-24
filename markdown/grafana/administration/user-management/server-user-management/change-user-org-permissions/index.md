<!-- 원문: https://grafana.com/docs/grafana/latest/administration/user-management/server-user-management/change-user-org-permissions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 사용자의 조직 권한 변경하기

조직 리소스에 대한 사용자의 접근 권한을 강화하거나 제한하려면 조직 권한을 업데이트하세요. 조직 권한에 대한 자세한 내용은 [조직 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-roles)을 참고하세요.

## 시작하기 전에

- [조직에 사용자 추가하기](../add-remove-user-to-org/index.md)
- Grafana 서버 관리자 권한이 있는지 확인합니다

**사용자의 조직 권한을 변경하는 방법**:

1. Grafana에 서버 관리자로 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**, **Users**를 차례로 클릭합니다.
1. 사용자를 클릭합니다.
1. Organizations 섹션에서 변경할 역할의 **Change role**을 클릭합니다
1. 다른 역할을 선택합니다.
1. **Save**를 클릭합니다.

!!! note

    변경 사항이 적용되고 인스턴스에 반영되려면 권한이 변경된 계정이 완전히 로그아웃한 후 다시 로그인해야 합니다. 역할 할당은 로그인할 때 평가되므로 역할이 조정된 후 사용자가 다시 로그인하지 않았다면 인스턴스는 계속 이전 역할을 반영합니다.
