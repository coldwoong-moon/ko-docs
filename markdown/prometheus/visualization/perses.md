<!-- 원문: https://prometheus.io/docs/visualization/perses/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus를 위한 Perses 지원

[Perses](https://perses.dev)는 관측 가능성을 위해 설계된 오픈 소스 대시보드 및 시각화 플랫폼으로, Prometheus를 데이터 소스로 기본 지원합니다. 사용자는 메트릭을 모니터링하고 데이터를 시각화하는 대시보드를 만들고 관리하고 공유할 수 있습니다. Perses는 사용 편의성, 커뮤니티 주도 개발, GitOps 기능, 코드형 대시보드 접근 방식에 초점을 맞추어, 다른 대시보드 도구에 대한 단순하고 유연하며 확장 가능한 대안을 제공하는 것을 목표로 합니다.

다음은 Prometheus에서 데이터를 쿼리하는 Perses 대시보드의 예입니다.

[![Perses 스크린샷](../../../prometheus/img/perses_prometheus.png.webp)](../../../prometheus/img/perses_prometheus.png.webp)

## 설치하기

Perses를 설치하려면 공식 [Perses 문서](https://perses.dev/perses/docs/installation/in-a-container/)를 참고하세요.

## 사용하기

기본적으로 Perses는 포트 `8080`에서 수신 대기합니다. 웹 UI는 `http://localhost:8080`에서 접근할 수 있습니다. 기본적으로 로그인은 없습니다.

### Prometheus 데이터 소스 만들기

Perses에서 데이터 소스를 설정하는 방법은 [Perses 문서](https://perses.dev/perses/docs/concepts/datasource/)를 참고하세요. Prometheus 인스턴스에 대한 이 연결을 설정하면 대시보드 뷰와 탐색 뷰에서 쿼리할 수 있습니다.

### 미리 만들어진 대시보드 가져오기

Perses는 인스턴스로 가져올 수 있는 미리 만들어진 대시보드 집합을 제공합니다. 이 대시보드들은 커뮤니티가 유지 관리하며 [Perses 대시보드 저장소](https://github.com/perses/community-dashboards)에서 찾을 수 있습니다.
