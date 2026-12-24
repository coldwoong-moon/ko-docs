<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v12/whats-new-in-v12-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v12.1의 새로운 기능

12.1이 나왔습니다! 필요한 것을 더 쉽고 빠르게 찾을 수 있는 새로운 경보 규칙 페이지와, 미래의 데이터 값을 예측하거나 원본 데이터셋에 정확히 나타나지 않을 수 있는 누락된 데이터 포인트를 추정하는 데 도움이 되는 회귀 분석 변환의 정식 출시에 큰 기대를 걸고 있습니다. 또한 이제 시각화 액션이 사용자 지정 변수를 지원합니다. 액션이 트리거되면 정의된 사용자 지정 변수를 입력하라는 메시지가 표시되므로 대시보드 설정을 수정하지 않고도 요청을 실시간으로 조정할 수 있습니다. 이는 경보를 트리거하거나, API 호출을 필터링하거나, 사용자 정의 매개변수를 외부 시스템으로 보낼 때 매우 유용합니다. 그리고 플러그인, 데이터 소스, SSO 문제를 자동으로 감지하여 Grafana 인스턴스를 건강하고 안전하게 유지해 주는 Grafana Advisor를 사용해 볼 수 있습니다.

보안 이야기가 나온 김에, 이제 Grafana는 Entra Workload Identity를 지원하여 Microsoft Azure를 사용하는 인스턴스의 OAuth를 간소화하고 보안을 강화합니다. 이 기능을 만들어 주신 커뮤니티 기여자 [mehighlow](https://github.com/mehighlow) 님께 감사드립니다!

이번 릴리스에서 감사드릴 커뮤니티 기여자가 한 분 더 있습니다. [Chris Hodges](https://github.com/chodges15) 님은 서버에서 설정할 수 있는 대시보드용 빠른 시간 범위를 제공해 주셨습니다. 이제 대시보드의 시간 선택기에 사용자 지정 시간 범위 프리셋을 정의할 수 있으며, 상황에 따른 특정 시간 구간을 일상적으로 분석하는 팀에 안성맞춤입니다.

12.1에 준비된 다른 기능도 계속 읽으며 알아보세요.

[동영상](https://www.youtube.com/watch?v=GOflMq8nSwg)

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v12.1로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v12/upgrade-v12.1/index.md)를 확인하세요.

[이 릴리스의 새 기능 목록](https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v12/whats-new-in-v12-1/)
