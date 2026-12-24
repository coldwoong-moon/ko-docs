<!-- 원문: https://grafana.com/docs/grafana/latest/administration/team-management/administering-grafana-teams/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Teams 관리하기

이 문서에서는 Grafana Teams를 관리하는 방법을 설명합니다.

## 팀 목록 보기

Grafana 조직에 있는 팀의 전체 목록을 확인합니다.

팀 목록을 보는 방법은 다음과 같습니다.

1. 조직 관리자 또는 팀 관리자로 Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration** 옆의 화살표를 클릭하고 **Users and access**를 클릭한 다음 **Teams**를 선택합니다.

Grafana에 로그인할 때 사용하는 역할에 따라 팀 목록이 표시되는 방식이 달라집니다.

### 조직 관리자 보기

다음 예제는 `organization` 관리자에게 표시되는 목록을 보여 줍니다.

[그림: 조직 관리자의 팀 목록 보기](https://grafana.com/media/docs/grafana/screenshot-org-admin-team-list.png)

### 팀 관리자 보기

다음 예제는 `team` 관리자에게 표시되는 목록을 보여 줍니다.

[그림: 팀 관리자의 팀 목록 보기](https://grafana.com/media/docs/grafana/screenshot-team-admin-team-list.png)

## 팀 모범 사례

Grafana는 대시보드와 경보 같은 Grafana의 핵심 리소스를 구성하고 접근을 관리하는 데 Teams를 사용할 것을 권장합니다. Teams는 관리하기 쉬운 구성 도구이며 팀 간에 유연하게 공유할 수 있게 합니다.

팀 간에 정보가 유출되지 않도록 진정한 격리를 원하는 경우 Grafana는 인스턴스나 스택을 사용하여 팀을 분리할 것을 권장합니다. 프로비저닝을 사용하여 인스턴스 간에 일부 리소스를 동기화할 수 있습니다.

## Grafana Teams 보호하기

팀을 보호할 때 가장 중요하게 고려할 점은 팀을 관리하도록 신뢰할 수 있는 사용자에게만 팀 관리자 권한을 부여하는 것입니다.
