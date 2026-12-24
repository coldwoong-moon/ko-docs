<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v13/whats-new-in-v13-2/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v13.2의 새로운 기능

Grafana 13.2에 오신 것을 환영합니다!

이번 릴리스는 신뢰할 수 있는 쿼리를 공유하고 재사용하여 더 빠르게 답을 얻고 팀원이 더 쉽게 적응하도록 돕고, 대시보드를 벗어나지 않고도 복잡한 패널을 자세히 살펴보고, 관리해야 할 장기 비밀 정보를 줄이면서 데이터에 안전하게 연결할 수 있도록 도와줍니다.

저장된 쿼리가 이제 Grafana Enterprise와 Grafana Cloud에서 정식 출시되어, 개인의 지식을 모두가 활용할 수 있는 라이브러리로 만드는 데 도움이 됩니다. 명령 팔레트(cmd/ctrl+K)를 사용하여 어디서나 저장된 쿼리를 찾은 다음 빠르게 Explore로 이동하고, Terraform을 사용하여 코드로 안정적으로 관리할 수 있습니다.

패널 보기 모드에는 공개 프리뷰로 제어 사이드바가 추가되어, 편집 권한 없이도 시각화 옵션을 조정하고 복잡한 시계열을 계열별 또는 레이블별로 하나의 그래프로 펼쳐 실제로 움직이는 것이 무엇인지 확인할 수 있습니다. 쿼리 변수에는 새로 설계된 편집기가 적용되고, OpenSearch에는 설정과 쿼리 편집에 인덱스 선택기가 추가되며, BigQuery와 Google Cloud Monitoring은 이제 Grafana Cloud에서 서비스 계정 키 파일 대신 Google Workload Identity Federation으로 인증할 수 있습니다.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 이력](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)을 참고하세요. v13.2로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v13/upgrade-v13.2/index.md)를 확인하세요.

[이 릴리스의 새 기능 목록](https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v13/whats-new-in-v13-2/)
